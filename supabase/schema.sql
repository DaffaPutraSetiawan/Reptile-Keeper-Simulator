-- =====================================================================
-- MorphLab / Reptile Keeper Simulator — skema database Supabase
-- Jalankan sekali di Supabase Dashboard → SQL Editor → New query → Run.
-- Aman dijalankan ulang (idempoten).
-- =====================================================================

-- ---------- PROFIL PEMAIN ----------
-- Username publik, nanti dipakai untuk trading antar pemain.
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  username   text not null unique
             check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  created_at timestamptz not null default now()
);

-- Profil publik: bio singkat & showcase (maks. 6 id ular dari save pemiliknya, urutan dipilih pemain).
-- Diubah lewat fungsi update_profile (lihat social.sql), tidak langsung dari browser.
alter table public.profiles add column if not exists bio text not null default '' check (char_length(bio) <= 160);
alter table public.profiles add column if not exists showcase integer[] not null default '{}' check (cardinality(showcase) <= 6);
-- database lama: batas showcase dinaikkan dari 5 ke 6
alter table public.profiles drop constraint if exists profiles_showcase_check;
alter table public.profiles add constraint profiles_showcase_check check (cardinality(showcase) <= 6);

alter table public.profiles enable row level security;

drop policy if exists "profiles: semua pemain login boleh lihat" on public.profiles;
create policy "profiles: semua pemain login boleh lihat"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "profiles: buat milik sendiri" on public.profiles;
create policy "profiles: buat milik sendiri"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

-- Username tidak bisa diganti dari browser (tidak ada policy UPDATE),
-- supaya riwayat trading nanti tetap konsisten.

-- Username unik tanpa membedakan huruf besar/kecil (Daffa = daffa).
create unique index if not exists profiles_username_lower_idx
  on public.profiles (lower(username));


-- ---------- SAVE GAME ----------
-- Satu baris per pemain. Kolom rev naik setiap kali save berubah, dipakai
-- server untuk mencegah dua perubahan bersamaan saling menimpa.
create table if not exists public.saves (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null,
  game_turn  integer not null default 0,
  rev        bigint not null default 1,
  updated_at timestamptz not null default now(),
  constraint saves_data_size check (octet_length(data::text) < 2000000)
);

alter table public.saves enable row level security;

drop policy if exists "saves: baca milik sendiri" on public.saves;
create policy "saves: baca milik sendiri"
  on public.saves for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Mode online "server-authoritative": browser TIDAK boleh menulis save.
-- Semua perubahan lewat Edge Function "game" (pakai kunci server) dan fungsi
-- trading di social.sql. Browser hanya boleh membaca save miliknya sendiri.
drop policy if exists "saves: buat milik sendiri" on public.saves;
drop policy if exists "saves: ubah milik sendiri" on public.saves;
drop policy if exists "saves: hapus milik sendiri" on public.saves;
revoke insert, update, delete on public.saves from anon, authenticated;
grant select on public.saves to authenticated;

-- updated_at diisi otomatis oleh server
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists saves_touch_updated_at on public.saves;
create trigger saves_touch_updated_at
  before update on public.saves
  for each row execute function public.touch_updated_at();

-- v68: batas kecepatan aksi game per akun. Dipanggil Edge Function "game" sebelum setiap aksi.
-- Jendela tetap per menit, jam, dan hari. Pemain paling aktif saat ini ±150 aksi/hari, jadi batas ini
-- tidak terasa saat main normal, tapi menghentikan script yang mengirim aksi terus-menerus.
create table if not exists public.action_rate (
  user_id uuid primary key references auth.users(id) on delete cascade,
  m_start timestamptz not null default now(), m_n integer not null default 0,
  h_start timestamptz not null default now(), h_n integer not null default 0,
  d_start timestamptz not null default now(), d_n integer not null default 0
);
alter table public.action_rate enable row level security;
revoke all on public.action_rate from anon, authenticated;

-- Catat satu aksi. Hasil 0 = boleh; angka > 0 = ditolak, tunggu sekian detik.
create or replace function public._rate_hit(p_user uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare r public.action_rate; t timestamptz := clock_timestamp();
begin
  insert into public.action_rate as a (user_id, m_start, m_n, h_start, h_n, d_start, d_n)
  values (p_user, t, 1, t, 1, t, 1)
  on conflict (user_id) do update set
    m_n     = case when a.m_start > t - interval '1 minute' then a.m_n + 1 else 1 end,
    m_start = case when a.m_start > t - interval '1 minute' then a.m_start else t end,
    h_n     = case when a.h_start > t - interval '1 hour' then a.h_n + 1 else 1 end,
    h_start = case when a.h_start > t - interval '1 hour' then a.h_start else t end,
    d_n     = case when a.d_start > t - interval '1 day' then a.d_n + 1 else 1 end,
    d_start = case when a.d_start > t - interval '1 day' then a.d_start else t end
  returning * into r;
  if r.d_n > 5000 then return greatest(1, ceil(extract(epoch from r.d_start + interval '1 day' - t)))::integer; end if;
  if r.h_n > 1000 then return greatest(1, ceil(extract(epoch from r.h_start + interval '1 hour' - t)))::integer; end if;
  if r.m_n > 60 then return greatest(1, ceil(extract(epoch from r.m_start + interval '1 minute' - t)))::integer; end if;
  return 0;
end $$;
revoke all on function public._rate_hit(uuid) from public, anon, authenticated;
grant execute on function public._rate_hit(uuid) to service_role;

-- v93: sidik save ("rev:sha256", ditulis Edge Function bersama data; saveHash di handler.js). Dipakai untuk memeriksa save yang dikirim
-- balik oleh browser, supaya save penuh tidak perlu diunduh lagi dari database. Fungsi database yang mengubah data menaikkan rev tanpa
-- mengubah chk, jadi sidik lama otomatis tidak berlaku.
alter table public.saves add column if not exists chk text;

-- v90: hemat permintaan (log ingestion). Satu panggilan dari Edge Function "game" di awal setiap aksi: catat batas kecepatan
-- (_rate_hit) lalu baca save. p_rev = rev save yang diingat Edge Function; kalau sama, data save tidak dikirim (hemat egress).
-- v93: p_have = rev save yang dipegang browser, p_sv = browser sudah menyertakan isi save-nya.
-- Hasil: {need: true} kalau Edge Function tidak ingat save-nya tapi browser punya yang terbaru dan belum menyertakannya (belum dihitung
-- sebagai aksi) · {wait} kalau terlalu cepat · {none: true} kalau belum punya save · {rev} kalau sama dengan p_rev · {rev, chk: sidik}
-- kalau save dari browser bisa diperiksa · {rev, data, rank} selain itu.
drop function if exists public._game_load(uuid, bigint);
create or replace function public._game_load(p_user uuid, p_rev bigint default null, p_have bigint default null, p_sv boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare w integer; r record; h text; c boolean := false;
begin
  select s.rev, s.chk into r from public.saves s where s.user_id = p_user;
  if found and p_have = r.rev and p_rev is distinct from r.rev and starts_with(r.chk, r.rev || ':') then
    h := split_part(r.chk, ':', 2);
    if not coalesce(p_sv, false) then return jsonb_build_object('need', true); end if;
  elsif found and p_have = r.rev and p_rev is distinct from r.rev then
    -- v102: save diubah fungsi database (beli, kiriman, trade, pasang jualan), jadi belum punya sidik, tapi rev browser sudah yang terbaru:
    -- minta save browser, lalu Edge Function mencocokkannya lewat _save_same. Dulu: save penuh dikirim (bisa ratusan KB).
    if not coalesce(p_sv, false) then return jsonb_build_object('need', true); end if;
    c := true;
  end if;
  w := public._rate_hit(p_user);
  if w > 0 then return jsonb_build_object('wait', w); end if;
  if c then return jsonb_build_object('wait', 0, 'rev', r.rev, 'cmp', true); end if;
  if h is not null then return jsonb_build_object('wait', 0, 'rev', r.rev, 'chk', h); end if;
  if r.rev is not null and p_rev = r.rev then return jsonb_build_object('wait', 0, 'rev', r.rev); end if;
  select s.rev, s.data, s.rank into r from public.saves s where s.user_id = p_user;
  if not found then return jsonb_build_object('wait', 0, 'none', true); end if;
  return jsonb_build_object('wait', 0, 'rev', r.rev, 'data', r.data, 'rank', r.rank);
end $$;
revoke all on function public._game_load(uuid, bigint, bigint, boolean) from public, anon, authenticated;
grant execute on function public._game_load(uuid, bigint, bigint, boolean) to service_role;

-- v102: hemat egress. Apakah save kiriman browser (p_data) sama persis dengan isi database di rev ini? {same: true}, atau save penuh kalau
-- beda sedikit pun / rev sudah maju. Perbandingan jsonb: urutan kunci tidak berpengaruh, isinya harus sama semua.
create or replace function public._save_same(p_user uuid, p_rev bigint, p_data jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r record;
begin
  select s.rev, s.data, s.rank into r from public.saves s where s.user_id = p_user;
  if not found then return jsonb_build_object('none', true); end if;
  if r.rev = p_rev and r.data = p_data then return jsonb_build_object('same', true); end if;
  return jsonb_build_object('rev', r.rev, 'data', r.data, 'rank', r.rank);
end $$;
revoke all on function public._save_same(uuid, bigint, jsonb) from public, anon, authenticated;
grant execute on function public._save_same(uuid, bigint, jsonb) to service_role;

-- v98: hemat egress & log. Batas kecepatan + cek rev + simpan dalam SATU panggilan. Edge Function menjalankan aksinya lebih dulu di save
-- yang ia ingat (atau save kiriman browser yang bersegel, lihat index.ts), lalu menyimpan di sini. Hanya disimpan kalau p_rev masih rev
-- terakhir (dan, untuk save kiriman browser, sidiknya p_hash sama dengan yang tercatat di chk). Dulu: _game_load + update = dua panggilan.
-- Hasil: {ok: true} tersimpan sebagai rev p_rev + 1 · {wait} terlalu cepat, tidak disimpan · selain itu save sudah berubah: isi yang
-- sama dengan _game_load (sudah dihitung satu aksi), supaya aksinya bisa dijalankan ulang tanpa panggilan tambahan.
create or replace function public._game_save(p_user uuid, p_rev bigint, p_hash text, p_data jsonb, p_rank jsonb, p_chk text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare w integer; r record;
begin
  select s.rev, s.chk into r from public.saves s where s.user_id = p_user for update;
  if found and r.rev = p_rev and (p_hash is null or r.chk is not distinct from p_rev || ':' || p_hash) then
    if (p_data ->> 'rev')::bigint is distinct from p_rev + 1 then raise exception 'bad_action'; end if;
    w := public._rate_hit(p_user);
    if w > 0 then return jsonb_build_object('wait', w); end if;
    update public.saves set data = p_data, game_turn = (p_data ->> 'turn')::integer, rev = p_rev + 1, rank = p_rank, chk = p_chk where user_id = p_user;
    return jsonb_build_object('ok', true);
  end if;
  return public._game_load(p_user);
end $$;
revoke all on function public._game_save(uuid, bigint, text, jsonb, jsonb, text) from public, anon, authenticated;
grant execute on function public._game_save(uuid, bigint, text, jsonb, jsonb, text) to service_role;
