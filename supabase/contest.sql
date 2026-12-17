-- =====================================================================
-- Morph Lab — KONTES MINGGUAN (v67)
-- * Tiap minggu waktu nyata ada 4 kontes bersamaan: 2 Kontes Morph + 2 Kontes Line-bred, keempatnya beda spesies.
--   Minggu kontes mulai Senin 00.00 WIB (Asia/Jakarta) dan berakhir Senin berikutnya 00.00 WIB.
-- * Pergantian minggu dijalankan oleh _ct_tick(): terjadwal lewat pg_cron (Senin 00.00–00.55 WIB tiap 5 menit, v67) dan
--   juga dipanggil setiap kali pemain membuka tab Kontes, mendaftar, atau membuka game (contest_tick). Saat itu kontes yang sudah lewat waktunya ditutup: peserta diurutkan, hadiah
--   dikirim ke save lewat deliveries (uang + reputasi), lalu 4 tema minggu ini dipilih.
-- * Pemilihan tema: antrean admin untuk minggu itu lebih dulu, sisa slot diundi (Line-bred dulu, karena kura-kura tidak
--   punya sifat line-bred), spesies tidak dobel, tema yang dipakai 6 minggu terakhir dilewati, dan tema yang lebih lama
--   tidak muncul lebih berpeluang (bobot = minggu sejak terakhir dipakai, maks. 20).
-- * Pendaftaran lewat Edge Function "game" (aksi contest_enter): logika game memeriksa hewan & menghitung skornya
--   (core.js contestCheck / contestScore), lalu _contest_enter menyimpan salinan data hewan + skornya. 1 hewan per pemain
--   per kontes; mendaftar lagi = mengganti hewan. Selama kontes berjalan, pemain lain hanya melihat daftar pendaftar.
-- * Hewan yang terdaftar dikunci di save (s.ct, core.js ctLocked) sampai kontes berakhir, diganti, atau dibatalkan:
--   tidak bisa di-trade (_tradeable, social.sql) atau dijual. Pendaftaran yang hewannya sudah tidak ada di save pemiliknya
--   (mati karena tua, dsb.) gugur: dihapus oleh _ct_sweep setiap kali daftar dibuka dan sebelum peringkat dihitung.
--   Satu hewan (seed) hanya bisa terdaftar sekali per kontes.
-- * Urutan: nilai utama (Kontes Morph = total kartu; Line-bred = nilai sifat) ↓, total kartu Kontes Morph ↓, waktu daftar ↑.
-- * Hadiah (sama dengan CT_PRIZE di core.js): juara 1 $5,000 +5 reputasi · juara 2 $3,000 +3 · juara 3 $1,000 +2 ·
--   peserta lain +1 reputasi.
-- Jalankan SETELAH schema.sql, social.sql dan bugs.sql (is_admin). Aman dijalankan ulang.
-- =====================================================================

create table if not exists public.contest_themes (
  id         bigint generated always as identity primary key,
  kind       text not null check (kind in ('morph', 'lb')),
  sp         text not null check (sp in ('ball', 'leo', 'axo', 'rs', 'cs', 'bd')),
  spec       jsonb not null,                  -- morph: {"tr": [gen]} · lb: {"lb": nama sifat (CT_LB di core.js)}
  name       text not null check (char_length(name) between 1 and 60),   -- tanpa nama spesies, mis. "Ultramel"
  active     boolean not null default true,
  created_at timestamptz not null default now(),
  unique (kind, sp, name),
  check (not (kind = 'lb' and sp = 'rs'))     -- kura-kura brazil tidak punya sifat line-bred
);

create table if not exists public.contests (
  id         bigint generated always as identity primary key,
  week_start timestamptz not null,            -- Senin 00.00 WIB
  ends_at    timestamptz not null,
  theme_id   bigint references public.contest_themes (id) on delete set null,
  kind       text not null check (kind in ('morph', 'lb')),
  sp         text not null check (sp in ('ball', 'leo', 'axo', 'rs', 'cs', 'bd')),
  spec       jsonb not null,
  name       text not null,
  status     text not null default 'open' check (status in ('open', 'closed')),
  closed_at  timestamptz,
  unique (week_start, sp)
);
create index if not exists contests_week_idx on public.contests (week_start desc);

create table if not exists public.contest_entries (
  contest_id bigint not null references public.contests (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  snake      jsonb not null,                  -- salinan data hewan saat didaftarkan
  code       text not null default '',
  name       text not null default '',
  main       numeric(5,1) not null,
  tot        numeric(5,1) not null,
  pts        jsonb not null,                  -- rincian poin kartu Kontes Morph {c, w, b, p, o, a}
  tier       integer,                         -- Kontes Line-bred: tingkat sifat
  entered_at timestamptz not null default now(),
  rank       integer,
  prize      integer,
  rep        integer,
  primary key (contest_id, user_id)
);
create index if not exists contest_entries_user_idx on public.contest_entries (user_id);

create table if not exists public.contest_queue (
  id         bigint generated always as identity primary key,
  week_start timestamptz not null,
  theme_id   bigint not null references public.contest_themes (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (week_start, theme_id)
);

alter table public.contest_themes  enable row level security;
alter table public.contests        enable row level security;
alter table public.contest_entries enable row level security;
alter table public.contest_queue   enable row level security;
revoke all on public.contest_themes, public.contests, public.contest_entries, public.contest_queue from anon, authenticated;

-- Tema awal (41). Nama morph = nama Morph Dex (core.js ctName).
insert into public.contest_themes (kind, sp, spec, name) values
  ('morph','ball','{"tr":["pastel"]}','Pastel'),
  ('morph','ball','{"tr":["spider"]}','Spider'),
  ('morph','ball','{"tr":["albino"]}','Albino'),
  ('morph','ball','{"tr":["pastel","spider"]}','Bumblebee'),
  ('morph','ball','{"tr":["piebald"]}','Piebald'),
  ('morph','leo','{"tr":["tremper"]}','Tremper Albino'),
  ('morph','leo','{"tr":["macksnow"]}','Mack Snow'),
  ('morph','leo','{"tr":["tremper","eclipse"]}','RAPTOR'),
  ('morph','leo','{"tr":["murphy"]}','Murphy Patternless'),
  ('morph','leo','{"tr":["enigma"]}','Enigma'),
  ('morph','axo','{"tr":["axleu"]}','Leucistic'),
  ('morph','axo','{"tr":["axalb"]}','Golden Albino'),
  ('morph','axo','{"tr":["axmel"]}','Melanoid'),
  ('morph','axo','{"tr":["axcop"]}','Copper'),
  ('morph','axo','{"tr":["axalb","axleu"]}','White Albino'),
  ('morph','rs','{"tr":["realb"]}','Albino'),
  ('morph','rs','{"tr":["recar"]}','Caramel Pink'),
  ('morph','rs','{"tr":["rehyp"]}','Hypo'),
  ('morph','rs','{"tr":["releu"]}','Leucistic'),
  ('morph','rs','{"tr":["regf"]}','Golden Flame'),
  ('morph','rs','{"tr":["realb","recar"]}','Snow'),
  ('morph','rs','{"tr":["rehyp","realb"]}','Hybino'),
  ('morph','cs','{"tr":["csamel"]}','Amel'),
  ('morph','cs','{"tr":["csanery"]}','Anery'),
  ('morph','cs','{"tr":["csultramel"]}','Ultramel'),
  ('morph','cs','{"tr":["csamel","csanery"]}','Snow'),
  ('morph','cs','{"tr":["csmotley"]}','Motley'),
  ('lb','ball','{"lb":"Fader"}','Fader'),
  ('lb','ball','{"lb":"High Intensity"}','High Intensity'),
  ('lb','ball','{"lb":"Dark Line"}','Dark Line'),
  ('lb','leo','{"lb":"Tangerine"}','Tangerine'),
  ('lb','leo','{"lb":"High Yellow"}','High Yellow'),
  ('lb','leo','{"lb":"Hypo"}','Hypo'),
  ('lb','leo','{"lb":"Bold"}','Bold'),
  ('lb','axo','{"lb":"High Iridophore"}','High Iridophore'),
  ('lb','axo','{"lb":"Dirty Leucistic"}','Dirty Leucistic'),
  ('lb','axo','{"lb":"Dark Wild"}','Dark Wild'),
  ('lb','cs','{"lb":"Okeetee"}','Okeetee'),
  ('lb','cs','{"lb":"Reverse Okeetee"}','Reverse Okeetee'),
  ('lb','cs','{"lb":"Miami"}','Miami'),
  ('lb','cs','{"lb":"Sunglow"}','Sunglow'),
  -- v70: bearded dragon
  ('morph','bd','{"tr":["bdhypo"]}','Hypo'),
  ('morph','bd','{"tr":["bdtrans"]}','Translucent'),
  ('morph','bd','{"tr":["bdleather"]}','Leatherback'),
  ('morph','bd','{"tr":["bdzero"]}','Zero'),
  ('morph','bd','{"tr":["bdwit","bdzero"]}','Wero'),
  ('lb','bd','{"lb":"Red"}','Red'),
  ('lb','bd','{"lb":"Citrus"}','Citrus'),
  ('lb','bd','{"lb":"Tiger"}','Tiger'),
  ('lb','bd','{"lb":"Genetic Stripe"}','Genetic Stripe'),
  -- v73: semua gen tunggal (termasuk bentuk super) & semua sifat line-bred yang didukung CT_LB jadi tema (tanpa kombinasi baru)
  ('morph','ball','{"tr":["superpastel"]}','Super Pastel'),
  ('morph','ball','{"tr":["mojave"]}','Mojave'),
  ('morph','ball','{"tr":["lesser"]}','Lesser'),
  ('morph','ball','{"tr":["bel"]}','BEL'),
  ('morph','ball','{"tr":["enchi"]}','Enchi'),
  ('morph','ball','{"tr":["superenchi"]}','Super Enchi'),
  ('morph','ball','{"tr":["yb"]}','Yellow Belly'),
  ('morph','ball','{"tr":["ivory"]}','Ivory'),
  ('morph','ball','{"tr":["cinnamon"]}','Cinnamon'),
  ('morph','ball','{"tr":["supercinnamon"]}','Super Cinnamon'),
  ('morph','ball','{"tr":["banana"]}','Banana'),
  ('morph','ball','{"tr":["superbanana"]}','Super Banana'),
  ('morph','ball','{"tr":["pinstripe"]}','Pinstripe'),
  ('morph','ball','{"tr":["clown"]}','Clown'),
  ('morph','ball','{"tr":["axanthic"]}','Axanthic'),
  ('morph','ball','{"tr":["fire"]}','Fire'),
  ('morph','ball','{"tr":["superfire"]}','Super Fire'),
  ('morph','ball','{"tr":["ghost"]}','Ghost'),
  ('morph','ball','{"tr":["blackpastel"]}','Black Pastel'),
  ('morph','ball','{"tr":["superblackpastel"]}','Super Black Pastel'),
  ('morph','ball','{"tr":["orangedream"]}','Orange Dream'),
  ('morph','ball','{"tr":["superorangedream"]}','Super Orange Dream'),
  ('morph','ball','{"tr":["leopard"]}','Leopard'),
  ('morph','ball','{"tr":["eightball"]}','8-Ball'),
  ('lb','ball','{"lb":"Light Line"}','Light Line'),
  ('morph','leo','{"tr":["bell"]}','Bell Albino'),
  ('morph','leo','{"tr":["rainwater"]}','Rainwater Albino'),
  ('morph','leo','{"tr":["eclipse"]}','Eclipse'),
  ('morph','leo','{"tr":["blizzard"]}','Blizzard'),
  ('morph','leo','{"tr":["marble"]}','Marble Eye'),
  ('morph','leo','{"tr":["supersnow"]}','Super Snow'),
  ('morph','leo','{"tr":["giant"]}','Giant'),
  ('morph','leo','{"tr":["supergiant"]}','Super Giant'),
  ('morph','leo','{"tr":["lemonfrost"]}','Lemon Frost'),
  ('morph','leo','{"tr":["superlemonfrost"]}','Super Lemon Frost'),
  ('morph','leo','{"tr":["wy"]}','White & Yellow'),
  ('lb','leo','{"lb":"Lavender"}','Lavender'),
  ('lb','leo','{"lb":"Emerine"}','Emerine'),
  ('lb','leo','{"lb":"Black Night"}','Black Night'),
  ('lb','leo','{"lb":"Jungle"}','Jungle'),
  ('morph','axo','{"tr":["axaxa"]}','Axanthic'),
  ('morph','axo','{"tr":["gfp"]}','GFP'),
  ('morph','axo','{"tr":["rfp"]}','RFP'),
  ('lb','axo','{"lb":"Light Wild"}','Light Wild'),
  ('morph','rs','{"tr":["rechar"]}','Charcoal'),
  ('morph','rs','{"tr":["resgf"]}','Super Golden Flame'),
  ('morph','cs','{"tr":["csultra"]}','Ultra'),
  ('morph','cs','{"tr":["cschar"]}','Charcoal'),
  ('morph','cs','{"tr":["cscar"]}','Caramel'),
  ('morph','cs','{"tr":["cshypo"]}','Hypo'),
  ('morph','cs','{"tr":["cslava"]}','Lava'),
  ('morph','cs','{"tr":["cslav"]}','Lavender'),
  ('morph','cs','{"tr":["csdif"]}','Diffused'),
  ('morph','cs','{"tr":["csstripe"]}','Stripe'),
  ('morph','cs','{"tr":["cstess"]}','Tessera'),
  ('morph','cs','{"tr":["cshetpalm"]}','Het Palmetto'),
  ('morph','cs','{"tr":["cspalm"]}','Palmetto'),
  ('morph','cs','{"tr":["cscinder"]}','Cinder'),
  ('morph','cs','{"tr":["cssunk"]}','Sunkissed'),
  ('morph','cs','{"tr":["csdilute"]}','Dilute'),
  ('lb','cs','{"lb":"Candy Cane"}','Candy Cane'),
  ('morph','bd','{"tr":["bdwit"]}','Witblits'),
  ('morph','bd','{"tr":["bdsilk"]}','Silkback'),
  ('morph','bd','{"tr":["bdsmooth"]}','American Smoothie'),
  ('morph','bd','{"tr":["bddunner"]}','Dunner'),
  ('lb','bd','{"lb":"Blue"}','Blue')
on conflict (kind, sp, name) do nothing;

-- ---------------------------------------------------------------------
-- FUNGSI BANTU
-- ---------------------------------------------------------------------
-- Awal minggu kontes (Senin 00.00 WIB) yang memuat p_ts.
create or replace function public._ct_week(p_ts timestamptz default now())
returns timestamptz language sql stable set search_path = '' as $$
  select (date_trunc('week', p_ts at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta');
$$;
-- Nomor minggu ISO (dipakai untuk "Minggu 49").
create or replace function public._ct_wk(p_week timestamptz)
returns integer language sql stable set search_path = '' as $$
  select extract(week from p_week at time zone 'Asia/Jakarta')::int;
$$;

create or replace function public._ct_new(p_week timestamptz, t public.contest_themes)
returns void language sql security definer set search_path = '' as $$
  insert into public.contests (week_start, ends_at, theme_id, kind, sp, spec, name)
  values (p_week, p_week + interval '7 days', t.id, t.kind, t.sp, t.spec, t.name)
  on conflict (week_start, sp) do nothing;
$$;

-- Undi satu tema: jenis p_kind, spesies belum dipakai minggu itu. p_fresh = lewati tema 6 minggu terakhir.
create or replace function public._ct_draw(p_week timestamptz, p_kind text, p_fresh boolean)
returns public.contest_themes language plpgsql security definer set search_path = '' as $$
declare t public.contest_themes;
begin
  select th.* into t from public.contest_themes th
    left join lateral (select max(c.week_start) as last from public.contests c where c.theme_id = th.id and c.week_start < p_week) u on true
   where th.active and th.kind = p_kind
     and th.sp not in (select c.sp from public.contests c where c.week_start = p_week)
     and (not p_fresh or u.last is null or u.last <= p_week - interval '42 days')
   order by -ln(1 - random()) / least(20, greatest(1, coalesce(extract(epoch from p_week - u.last) / 604800, 20)))
   limit 1;
  return t;
end $$;

-- Pilih 4 tema untuk minggu p_week (dipanggil sekali per minggu oleh _ct_tick).
create or replace function public._ct_pick(p_week timestamptz)
returns void language plpgsql security definer set search_path = '' as $$
declare t public.contest_themes; k text; n int;
begin
  for t in select th.* from public.contest_queue q join public.contest_themes th on th.id = q.theme_id
            where q.week_start = p_week and th.active order by q.id loop
    if exists (select 1 from public.contests c where c.week_start = p_week and c.sp = t.sp) then continue; end if;
    if (select count(*) from public.contests c where c.week_start = p_week and c.kind = t.kind) >= 2 then continue; end if;
    perform public._ct_new(p_week, t);
  end loop;
  foreach k in array array['lb', 'morph'] loop
    loop
      select count(*) into n from public.contests c where c.week_start = p_week and c.kind = k;
      exit when n >= 2;
      t := public._ct_draw(p_week, k, true);
      if t.id is null then t := public._ct_draw(p_week, k, false); end if;
      exit when t.id is null;
      perform public._ct_new(p_week, t);
    end loop;
  end loop;
end $$;

-- Tutup satu kontes: peringkat, hadiah ke save (deliveries), status closed.
create or replace function public._ct_close(p_contest bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare c public.contests; e record; n int;
begin
  select * into c from public.contests where id = p_contest for update;
  if not found or c.status <> 'open' then return; end if;
  perform public._ct_sweep(c.id);
  select count(*) into n from public.contest_entries where contest_id = c.id;
  with r as (select user_id, row_number() over (order by main desc, tot desc, entered_at asc) as rk
               from public.contest_entries where contest_id = c.id)
  update public.contest_entries x set rank = r.rk,
         prize = case r.rk when 1 then 5000 when 2 then 3000 when 3 then 1000 else 0 end,
         rep   = case r.rk when 1 then 5 when 2 then 3 when 3 then 2 else 1 end
    from r where x.contest_id = c.id and x.user_id = r.user_id;
  for e in select * from public.contest_entries where contest_id = c.id loop
    insert into public.deliveries (user_id, snakes, money, rep, log)
    values (e.user_id, '[]'::jsonb, e.prize, e.rep,
            jsonb_build_object('m', 'l_ct_result', 'p', jsonb_build_object('t', c.name, 'sp', c.sp, 'k', c.kind,
              'r', e.rank, 'of', n, 'c', e.code, 'v', e.prize, 'rp', e.rep)));
  end loop;
  update public.contests set status = 'closed', closed_at = now() where id = c.id;
end $$;

-- Pergantian minggu (malas). Cepat kalau tidak ada yang perlu dikerjakan.
create or replace function public._ct_tick()
returns void language plpgsql security definer set search_path = '' as $$
declare v_week timestamptz := public._ct_week(); c record;
begin
  if exists (select 1 from public.contests where week_start = v_week)
     and not exists (select 1 from public.contests where status = 'open' and ends_at <= now()) then return; end if;
  perform pg_advisory_xact_lock(76767676);    -- satu pergantian dalam satu waktu
  for c in select id from public.contests where status = 'open' and ends_at <= now() order by id loop
    perform public._ct_close(c.id);
  end loop;
  if not exists (select 1 from public.contests where week_start = v_week) then perform public._ct_pick(v_week); end if;
end $$;

-- Pendaftaran gugur kalau hewannya (seed) sudah tidak ada di save pemiliknya.
create or replace function public._ct_sweep(p_contest bigint)
returns void language sql security definer set search_path = '' as $$
  delete from public.contest_entries e
   where e.contest_id = p_contest
     and not exists (select 1 from public.saves s, jsonb_array_elements(coalesce(s.data -> 'snakes', '[]'::jsonb)) x
                      where s.user_id = e.user_id and (x ->> 'seed')::bigint = (e.snake ->> 'seed')::bigint);
$$;

-- Akun dimulai ulang: pendaftaran di kontes yang masih berjalan dibuang (dipanggil _reset_account di social.sql).
create or replace function public._contest_reset(p_user uuid)
returns void language sql security definer set search_path = '' as $$
  delete from public.contest_entries e using public.contests c
   where e.contest_id = c.id and c.status = 'open' and e.user_id = p_user;
$$;

create or replace function public._ct_row(c public.contests)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', c.id, 'kind', c.kind, 'sp', c.sp, 'spec', c.spec, 'name', c.name, 'status', c.status,
    'week_start', c.week_start, 'wk', public._ct_wk(c.week_start), 'ends_at', c.ends_at,
    'n', (select count(*) from public.contest_entries e where e.contest_id = c.id));
$$;

-- Satu peserta untuk browser. p_full = rincian skor (kontes sudah ditutup, atau pendaftaran sendiri).
-- Nilai utama Kontes Line-bred (angka sifat) tidak ditampilkan, hanya tingkatnya.
create or replace function public._ct_entry(e public.contest_entries, me uuid, p_full boolean)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('u', coalesce(public._username(e.user_id), '?'), 'me', e.user_id = me,
    'code', e.code, 'name', e.name, 'at', e.entered_at, 'snake', public._public_snake(e.snake))
    || case when p_full then jsonb_build_object('rank', e.rank, 'tot', e.tot, 'pts', e.pts, 'tier', e.tier,
                                                'prize', e.prize, 'rep', e.rep) else '{}'::jsonb end;
$$;

-- ---------------------------------------------------------------------
-- UNTUK EDGE FUNCTION "game" (kunci server)
-- ---------------------------------------------------------------------
-- Tema kontes yang masih berjalan, untuk logika game (core.js contestCheck).
create or replace function public._contest_peek(p_user uuid, p_contest bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare c public.contests;
begin
  if public._username(p_user) is null then raise exception 'no_profile'; end if;
  perform public._ct_tick();
  select * into c from public.contests where id = p_contest;
  if not found then raise exception 'ct_not_found'; end if;
  if c.status <> 'open' or c.ends_at <= now() then raise exception 'ct_closed'; end if;
  return jsonb_build_object('cid', c.id, 'kind', c.kind, 'sp', c.sp, 'tr', c.spec -> 'tr', 'lb', c.spec ->> 'lb',
    -- kunci hewan di save (ms): sampai 10 menit setelah kontes berakhir, supaya hewan tidak bisa dijual sebelum
    -- penutupan (pg_cron, di bawah) sempat mencatat peringkatnya
    'e', floor(extract(epoch from c.ends_at + interval '10 minutes') * 1000)::bigint);
end $$;

-- Simpan pendaftaran (+ save, yang hanya berisi perbaikan data lama; rev = p_old_rev + 1). Mengembalikan true, atau null
-- kalau save berubah di tengah jalan (Edge Function lalu mengulang). Mendaftar lagi = mengganti hewan & waktu daftar.
create or replace function public._contest_enter(p_user uuid, p_data jsonb, p_old_rev bigint, p_rank jsonb, p_entry jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare c public.contests; s jsonb := p_entry -> 'snake';
begin
  if public._username(p_user) is null then raise exception 'no_profile'; end if;
  select * into c from public.contests where id = (p_entry ->> 'cid')::bigint for share;
  if not found then raise exception 'ct_not_found'; end if;
  if c.status <> 'open' or c.ends_at <= now() then raise exception 'ct_closed'; end if;
  if jsonb_typeof(s) <> 'object' or coalesce(s ->> 'sp', 'ball') <> c.sp or not public._valid_snake(s) then raise exception 'snake_invalid'; end if;
  if jsonb_typeof(p_entry -> 'pts') <> 'object' or jsonb_typeof(p_entry -> 'main') <> 'number' or jsonb_typeof(p_entry -> 'tot') <> 'number'
     or (p_entry ->> 'main')::numeric not between 0 and 100 or (p_entry ->> 'tot')::numeric not between 0 and 100 then
    raise exception 'bad_action'; end if;
  if not exists (select 1 from jsonb_array_elements(coalesce(p_data -> 'snakes', '[]'::jsonb)) e
                  where (e ->> 'id')::int = (s ->> 'id')::int and (e ->> 'seed')::bigint = (s ->> 'seed')::bigint) then
    raise exception 'bad_action'; end if;
  if exists (select 1 from public.contest_entries x where x.contest_id = c.id and x.user_id <> p_user
              and (x.snake ->> 'seed')::bigint = (s ->> 'seed')::bigint) then
    raise exception 'ct_dup_animal'; end if;    -- hewan yang sama sudah didaftarkan pemain lain
  update public.saves set data = p_data, rev = p_old_rev + 1, game_turn = coalesce((p_data ->> 'turn')::int, game_turn), rank = p_rank
   where user_id = p_user and rev = p_old_rev;
  if not found then return null; end if;
  insert into public.contest_entries (contest_id, user_id, snake, code, name, main, tot, pts, tier, entered_at)
  values (c.id, p_user, s, left(coalesce(p_entry ->> 'code', ''), 20), left(coalesce(p_entry ->> 'name', ''), 80),
          (p_entry ->> 'main')::numeric, (p_entry ->> 'tot')::numeric, p_entry -> 'pts', (p_entry ->> 'tier')::int, now())
  on conflict (contest_id, user_id) do update set snake = excluded.snake, code = excluded.code, name = excluded.name,
     main = excluded.main, tot = excluded.tot, pts = excluded.pts, tier = excluded.tier, entered_at = excluded.entered_at;
  return true;
end $$;

-- Batalkan pendaftaran: save (kunci hewan sudah dilepas logika game; rev = p_old_rev + 1) + hapus pendaftaran.
create or replace function public._contest_cancel(p_user uuid, p_data jsonb, p_old_rev bigint, p_rank jsonb, p_contest bigint)
returns boolean language plpgsql security definer set search_path = '' as $$
declare c public.contests;
begin
  select * into c from public.contests where id = p_contest for share;
  if not found then raise exception 'ct_not_found'; end if;
  if c.status <> 'open' or c.ends_at <= now() then raise exception 'ct_closed'; end if;
  if not exists (select 1 from public.contest_entries where contest_id = c.id and user_id = p_user) then raise exception 'ct_not_entered'; end if;
  update public.saves set data = p_data, rev = p_old_rev + 1, game_turn = coalesce((p_data ->> 'turn')::int, game_turn), rank = p_rank
   where user_id = p_user and rev = p_old_rev;
  if not found then return null; end if;
  delete from public.contest_entries where contest_id = c.id and user_id = p_user;
  return true;
end $$;

-- ---------------------------------------------------------------------
-- UNTUK PEMAIN
-- ---------------------------------------------------------------------
create or replace function public.contest_tick()
returns void language plpgsql security definer set search_path = '' as $$
begin perform public._ct_tick(); end $$;

-- Tab Kontes: kontes minggu ini (+ 3 pendaftar terbaru & pendaftaran sendiri) dan pemenang 3 minggu terakhir.
create or replace function public.get_contests()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := public._me(); v_week timestamptz;
begin
  perform public._ct_tick();
  v_week := public._ct_week();
  perform public._ct_sweep(c.id) from public.contests c where c.week_start = v_week and c.status = 'open';
  return jsonb_build_object('now', now(), 'week_start', v_week, 'wk', public._ct_wk(v_week), 'ends_at', v_week + interval '7 days',
    'current', coalesce((select jsonb_agg(public._ct_row(c) || jsonb_build_object(
        'recent', coalesce((select jsonb_agg(public._ct_entry(e, me, false) order by e.entered_at desc)
                     from (select * from public.contest_entries x where x.contest_id = c.id order by x.entered_at desc limit 3) e), '[]'::jsonb),
        'mine', (select public._ct_entry(e, me, true) from public.contest_entries e where e.contest_id = c.id and e.user_id = me))
      order by case c.kind when 'morph' then 0 else 1 end, c.id)
      from public.contests c where c.week_start = v_week), '[]'::jsonb),
    'past', coalesce((select jsonb_agg(jsonb_build_object('week_start', w.week_start, 'wk', public._ct_wk(w.week_start),
        'contests', (select jsonb_agg(public._ct_row(c) || jsonb_build_object(
            'top', coalesce((select jsonb_agg(public._ct_entry(e, me, true) order by e.rank)
                       from public.contest_entries e where e.contest_id = c.id and e.rank <= 3), '[]'::jsonb),
            'mine', (select public._ct_entry(e, me, true) from public.contest_entries e where e.contest_id = c.id and e.user_id = me))
          order by case c.kind when 'morph' then 0 else 1 end, c.id)
          from public.contests c where c.week_start = w.week_start and c.status = 'closed')) order by w.week_start desc)
      from (select distinct week_start from public.contests where status = 'closed' order by week_start desc limit 3) w), '[]'::jsonb));
end $$;

-- Semua pendaftar satu kontes. Berjalan: hanya pemain, hewan & waktu daftar (terbaru dulu), skor sendiri ikut.
-- Ditutup: peringkat & rincian poin semua peserta.
create or replace function public.get_contest_entries(p_contest bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := public._me(); c public.contests;
begin
  select * into c from public.contests where id = p_contest;
  if not found then raise exception 'ct_not_found'; end if;
  if c.status = 'open' then perform public._ct_sweep(c.id); end if;
  return jsonb_build_object('contest', public._ct_row(c),
    'entries', coalesce((select jsonb_agg(public._ct_entry(e, me, c.status = 'closed' or e.user_id = me)
        order by case when c.status = 'closed' then e.rank end, e.entered_at desc)
      from (select * from public.contest_entries x where x.contest_id = c.id
             order by case when c.status = 'closed' then x.rank end, x.entered_at desc limit 500) e), '[]'::jsonb));
end $$;

-- ---------------------------------------------------------------------
-- UNTUK ADMIN (is_admin(), bugs.sql)
-- ---------------------------------------------------------------------
create or replace function public._ct_admin()
returns void language plpgsql stable security definer set search_path = '' as $$
begin if not public.is_admin() then raise exception 'not_admin'; end if; end $$;

create or replace function public.admin_contests()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_week timestamptz;
begin
  perform public._ct_admin();
  perform public._ct_tick();
  v_week := public._ct_week();
  return jsonb_build_object('week_start', v_week, 'wk', public._ct_wk(v_week),
    'current', coalesce((select jsonb_agg(public._ct_row(c) || jsonb_build_object('theme_id', c.theme_id)
        order by case c.kind when 'morph' then 0 else 1 end, c.id) from public.contests c where c.week_start = v_week), '[]'::jsonb),
    'queue', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'week_start', q.week_start, 'wk', public._ct_wk(q.week_start),
        'theme_id', t.id, 'kind', t.kind, 'sp', t.sp, 'spec', t.spec, 'name', t.name, 'active', t.active) order by q.week_start, q.id)
      from public.contest_queue q join public.contest_themes t on t.id = q.theme_id where q.week_start > v_week), '[]'::jsonb),
    'themes', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'kind', t.kind, 'sp', t.sp, 'spec', t.spec, 'name', t.name,
        'active', t.active, 'last', u.last, 'last_wk', case when u.last is null then null else public._ct_wk(u.last) end, 'uses', u.n)
        order by t.sp, t.kind desc, t.name)
      from public.contest_themes t
      left join lateral (select max(c.week_start) as last, count(*) as n from public.contests c where c.theme_id = t.id) u on true), '[]'::jsonb));
end $$;

create or replace function public.admin_ct_theme_add(p_kind text, p_sp text, p_spec jsonb, p_name text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_name text := btrim(coalesce(p_name, ''));
begin
  perform public._ct_admin();
  if p_kind not in ('morph', 'lb') or p_sp not in ('ball', 'leo', 'axo', 'rs', 'cs', 'bd') or (p_kind = 'lb' and p_sp = 'rs') then raise exception 'bad_action'; end if;
  if char_length(v_name) not between 1 and 60 or jsonb_typeof(p_spec) <> 'object' then raise exception 'bad_action'; end if;
  if p_kind = 'morph' then
    if jsonb_typeof(p_spec -> 'tr') <> 'array' or jsonb_array_length(p_spec -> 'tr') not between 1 and 8
       or exists (select 1 from jsonb_array_elements(p_spec -> 'tr') x where jsonb_typeof(x) <> 'string' or x #>> '{}' !~ '^[a-z]{2,16}$') then
      raise exception 'bad_action'; end if;
    p_spec := jsonb_build_object('tr', p_spec -> 'tr');
  else
    if jsonb_typeof(p_spec -> 'lb') <> 'string' or char_length(p_spec ->> 'lb') not between 1 and 40 then raise exception 'bad_action'; end if;
    p_spec := jsonb_build_object('lb', p_spec -> 'lb');
  end if;
  if exists (select 1 from public.contest_themes where kind = p_kind and sp = p_sp and (name = v_name or spec = p_spec)) then raise exception 'ct_theme_dup'; end if;
  insert into public.contest_themes (kind, sp, spec, name) values (p_kind, p_sp, p_spec, v_name) returning id into v_id;
  return v_id;
end $$;

create or replace function public.admin_ct_theme_active(p_theme bigint, p_active boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public._ct_admin();
  update public.contest_themes set active = coalesce(p_active, true) where id = p_theme;
  if not found then raise exception 'ct_not_found'; end if;
end $$;

-- Antrekan tema untuk minggu p_week (minggu depan atau sesudahnya). Satu spesies & maks. 2 tema sejenis per minggu.
create or replace function public.admin_ct_queue_add(p_theme bigint, p_week timestamptz)
returns bigint language plpgsql security definer set search_path = '' as $$
declare t public.contest_themes; v_week timestamptz := public._ct_week(p_week); v_id bigint;
begin
  perform public._ct_admin();
  select * into t from public.contest_themes where id = p_theme;
  if not found then raise exception 'ct_not_found'; end if;
  if not t.active then raise exception 'ct_theme_off'; end if;
  if v_week <= public._ct_week() then raise exception 'ct_week_past'; end if;
  if v_week > public._ct_week() + interval '52 weeks' then raise exception 'bad_action'; end if;
  if exists (select 1 from public.contest_queue q join public.contest_themes x on x.id = q.theme_id where q.week_start = v_week and x.sp = t.sp) then
    raise exception 'ct_queue_sp'; end if;
  if (select count(*) from public.contest_queue q join public.contest_themes x on x.id = q.theme_id where q.week_start = v_week and x.kind = t.kind) >= 2 then
    raise exception 'ct_queue_full'; end if;
  insert into public.contest_queue (week_start, theme_id) values (v_week, t.id) returning id into v_id;
  return v_id;
end $$;

create or replace function public.admin_ct_queue_del(p_queue bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public._ct_admin();
  delete from public.contest_queue where id = p_queue;
end $$;

-- Ganti tema kontes minggu ini: hanya kalau belum ada peserta; jenisnya sama dan spesiesnya belum dipakai kontes lain.
create or replace function public.admin_ct_replace(p_contest bigint, p_theme bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare c public.contests; t public.contest_themes;
begin
  perform public._ct_admin();
  select * into c from public.contests where id = p_contest for update;
  if not found then raise exception 'ct_not_found'; end if;
  if c.status <> 'open' or c.week_start <> public._ct_week() then raise exception 'ct_closed'; end if;
  if exists (select 1 from public.contest_entries where contest_id = c.id) then raise exception 'ct_has_entries'; end if;
  select * into t from public.contest_themes where id = p_theme;
  if not found then raise exception 'ct_not_found'; end if;
  if not t.active then raise exception 'ct_theme_off'; end if;
  if t.kind <> c.kind then raise exception 'ct_kind'; end if;
  if exists (select 1 from public.contests x where x.week_start = c.week_start and x.id <> c.id and x.sp = t.sp) then raise exception 'ct_queue_sp'; end if;
  update public.contests set theme_id = t.id, sp = t.sp, spec = t.spec, name = t.name where id = c.id;
end $$;

-- ---------------------------------------------------------------------
-- JADWAL (pg_cron): pergantian minggu tepat Senin 00.00 WIB (= Minggu 17.00 UTC), diulang tiap 5 menit sampai 00.55
-- supaya hadiah keluar walaupun tidak ada pemain online. Dilewati kalau pg_cron tidak tersedia (mis. Postgres lokal).
-- Menjalankan ulang file ini memperbarui jadwal yang sama (nama job tetap).
-- ---------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron with schema pg_catalog;
    execute 'grant usage on schema cron to postgres';
    execute 'grant all privileges on all tables in schema cron to postgres';
    execute $q$select cron.schedule('morphlab-contest-tick', '*/5 17 * * 0', 'select public._ct_tick()')$q$;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- HAK AKSES
-- ---------------------------------------------------------------------
do $$
declare f text;
begin
  foreach f in array array['_ct_week(timestamptz)', '_ct_wk(timestamptz)', '_ct_new(timestamptz, public.contest_themes)',
                           '_ct_draw(timestamptz, text, boolean)', '_ct_pick(timestamptz)', '_ct_close(bigint)', '_ct_tick()',
                           '_contest_reset(uuid)', '_ct_row(public.contests)', '_ct_entry(public.contest_entries, uuid, boolean)',
                           '_contest_peek(uuid, bigint)', '_contest_enter(uuid, jsonb, bigint, jsonb, jsonb)', '_ct_admin()',
                           '_ct_sweep(bigint)', '_contest_cancel(uuid, jsonb, bigint, jsonb, bigint)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array['_contest_peek(uuid, bigint)', '_contest_enter(uuid, jsonb, bigint, jsonb, jsonb)',
                           '_contest_cancel(uuid, jsonb, bigint, jsonb, bigint)'] loop
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
  foreach f in array array['contest_tick()', 'get_contests()', 'get_contest_entries(bigint)', 'admin_contests()',
                           'admin_ct_theme_add(text, text, jsonb, text)', 'admin_ct_theme_active(bigint, boolean)',
                           'admin_ct_queue_add(bigint, timestamptz)', 'admin_ct_queue_del(bigint)', 'admin_ct_replace(bigint, bigint)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
