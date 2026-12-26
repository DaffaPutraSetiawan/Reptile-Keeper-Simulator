-- =====================================================================
-- Morph Lab — KONTES (v67; putaran 2 hari sejak v81)
-- * Tiap putaran ada 4 kontes bersamaan: 2 Kontes Morph + 2 Kontes Line-bred, beda spesies kecuali diatur admin.
--   v81 (keputusan pemilik game): sejak Rabu 23 Des 2026 00.00 WIB (v86: dimajukan dari 28 Des) satu putaran = 2 hari (00.00 WIB ke 00.00 WIB, terus
--   bergulir tanpa ikut hari dalam minggu). Sebelumnya satu putaran = 1 minggu (Senin 00.00 WIB ke Senin berikutnya).
--   Kolom week_start tetap bernama begitu (= awal putaran), supaya data & fungsi lama tidak perlu diubah.
-- * Pergantian putaran dijalankan oleh _ct_tick(): terjadwal lewat pg_cron (tiap hari 00.00–00.55 WIB tiap 5 menit, v81) dan
--   juga dipanggil setiap kali pemain membuka tab Kontes atau mendaftar (get_contests, _contest_enter, dll.). Saat itu kontes yang sudah lewat waktunya ditutup: peserta diurutkan, hadiah
--   dikirim ke save lewat deliveries (uang + reputasi), lalu 4 tema minggu ini dipilih.
-- * Pemilihan tema: antrean admin untuk minggu itu lebih dulu, sisa slot diundi (Line-bred dulu, karena kura-kura tidak
--   punya sifat line-bred), spesies tidak dobel (24 Des 2026: spesies yang sama hanya boleh dobel kalau admin sendiri
--   yang mengantrekan / mengganti temanya; undian otomatis tetap memilih spesies yang belum ada), tema yang dipakai 6 minggu terakhir dilewati, dan tema yang lebih lama
--   tidak muncul lebih berpeluang (bobot = minggu sejak terakhir dipakai, maks. 20).
-- * Pendaftaran lewat Edge Function "game" (aksi contest_enter): logika game memeriksa hewan & menghitung skornya
--   (core.js contestCheck / contestScore), lalu _contest_enter menyimpan salinan data hewan + skornya. 1 hewan per pemain
--   per kontes; mendaftar lagi = mengganti hewan. Selama kontes berjalan, pemain lain hanya melihat daftar pendaftar.
-- * Hewan yang terdaftar dikunci di save (s.ct, core.js ctLocked) sampai kontes berakhir, diganti, atau dibatalkan:
--   tidak bisa di-trade (_tradeable, social.sql) atau dijual. Pendaftaran yang hewannya sudah tidak ada di save pemiliknya
--   (mati karena tua, dsb.) gugur: dihapus oleh _ct_sweep setiap kali daftar dibuka dan sebelum peringkat dihitung.
--   Satu hewan (seed) hanya bisa terdaftar sekali per kontes.
-- * Urutan: nilai utama (Kontes Morph = total kartu; Line-bred = nilai sifat) ↓, total kartu Kontes Morph ↓, waktu daftar ↑.
-- * Hadiah (sama dengan CT_PRIZE di core.js), v81 putaran 2 hari: juara 1 $2,000 +4 reputasi · juara 2 $1,200 +3 ·
--   juara 3 $500 +2 · peserta lain +1 reputasi. Putaran mingguan lama (sebelum 23 Des 2026; putaran 21 Des dipercepat selesai 23 Des tapi tetap hadiah lama): $5,000 +5 · $3,000 +3 · $1,000 +2.
-- Jalankan SETELAH schema.sql, social.sql dan bugs.sql (is_admin). Aman dijalankan ulang.
-- =====================================================================

create table if not exists public.contest_themes (
  id         bigint generated always as identity primary key,
  kind       text not null check (kind in ('morph', 'lb')),
  sp         text not null check (sp in ('ball', 'leo', 'axo', 'rs', 'cs', 'bd', 'hg', 'af')),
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
  sp         text not null check (sp in ('ball', 'leo', 'axo', 'rs', 'cs', 'bd', 'hg', 'af')),
  spec       jsonb not null,
  name       text not null,
  status     text not null default 'open' check (status in ('open', 'closed')),
  closed_at  timestamptz,
  unique (week_start, theme_id)               -- sejak 24 Des 2026 (dulu week_start, sp): spesies boleh dobel lewat admin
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

-- Tema awal (v86: tanpa kombinasi). Nama morph = nama Morph Dex (core.js ctName).
insert into public.contest_themes (kind, sp, spec, name) values
  ('morph','ball','{"tr":["pastel"]}','Pastel'),
  ('morph','ball','{"tr":["spider"]}','Spider'),
  ('morph','ball','{"tr":["albino"]}','Albino'),
  ('morph','ball','{"tr":["piebald"]}','Piebald'),
  ('morph','leo','{"tr":["tremper"]}','Tremper Albino'),
  ('morph','leo','{"tr":["macksnow"]}','Mack Snow'),
  ('morph','leo','{"tr":["murphy"]}','Murphy Patternless'),
  ('morph','leo','{"tr":["enigma"]}','Enigma'),
  ('morph','axo','{"tr":["axleu"]}','Leucistic'),
  ('morph','axo','{"tr":["axalb"]}','Golden Albino'),
  ('morph','axo','{"tr":["axmel"]}','Melanoid'),
  ('morph','axo','{"tr":["axcop"]}','Copper'),
  ('morph','rs','{"tr":["realb"]}','Albino'),
  ('morph','rs','{"tr":["recar"]}','Caramel Pink'),
  ('morph','rs','{"tr":["rehyp"]}','Hypo'),
  ('morph','rs','{"tr":["releu"]}','Leucistic'),
  ('morph','rs','{"tr":["regf"]}','Golden Flame'),
  ('morph','cs','{"tr":["csamel"]}','Amel'),
  ('morph','cs','{"tr":["csanery"]}','Anery'),
  ('morph','cs','{"tr":["csultramel"]}','Ultramel'),
  ('morph','cs','{"tr":["csmotley"]}','Motley'),
  ('lb','ball','{"lb":"Fader"}','Fader'),
  ('lb','ball','{"lb":"High Intensity"}','High Intensity'),
  ('lb','ball','{"lb":"Dark Line"}','Dark Line'),
  ('lb','leo','{"lb":"Tangerine"}','Tangerine'),
  ('lb','leo','{"lb":"High Yellow"}','High Yellow'),
  ('lb','leo','{"lb":"Hypo"}','Hypo'),
  ('lb','leo','{"lb":"Bold"}','Bold'),
  ('lb','axo','{"lb":"High Iridophore"}','High Iridophore'),
  ('lb','axo','{"lb":"Dirty Leucistic"}','Dark Spots'),   -- sifat bintik gelap: Dirty Leucistic & Piebald (diganti 25 Des 2026)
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
  ('lb','leo','{"lb":"Jungle"}','Pattern'),   -- sifat pola: Jungle, Stripe & Reverse Stripe (dulu bernama Jungle, diganti 25 Des 2026)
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
  ('lb','bd','{"lb":"Blue"}','Blue'),
  -- v100: hognose
  ('morph','hg','{"tr":["hgalb"]}','Albino'),
  ('morph','hg','{"tr":["hgaxa"]}','Axanthic'),
  ('morph','hg','{"tr":["hglav"]}','Lavender'),
  ('morph','hg','{"tr":["hgtof"]}','Toffee Belly'),
  ('morph','hg','{"tr":["hghyp"]}','Evans Hypo'),
  ('morph','hg','{"tr":["hgcar"]}','Caramel'),
  ('morph','hg','{"tr":["hgpink"]}','Pink Pastel'),
  ('morph','hg','{"tr":["hgsab"]}','Sable'),
  ('morph','hg','{"tr":["hgleu"]}','Leucistic'),
  ('morph','hg','{"tr":["hgconda"]}','Conda'),
  ('morph','hg','{"tr":["hgsconda"]}','Superconda'),
  ('morph','hg','{"tr":["hgarc"]}','Arctic'),
  ('morph','hg','{"tr":["hgsarc"]}','Super Arctic'),
  ('lb','hg','{"lb":"Red Line"}','Red Line'),
  ('lb','hg','{"lb":"Purple Line"}','Purple Line'),
  ('lb','hg','{"lb":"Lemon Ghost"}','Lemon Ghost'),
  ('lb','hg','{"lb":"Tiger"}','Tiger'),
  ('lb','hg','{"lb":"Twinspot"}','Twinspot'),
  ('morph','af','{"tr":["afamel"]}','Amel'),
  ('morph','af','{"tr":["afcar"]}','Caramel'),
  ('morph','af','{"tr":["afgho"]}','Ghost'),
  ('morph','af','{"tr":["aforeo"]}','Oreo'),
  ('morph','af','{"tr":["afzul"]}','Zulu'),
  ('morph','af','{"tr":["afpat"]}','Patternless'),
  ('morph','af','{"tr":["afstg"]}','Stinger'),
  ('morph','af','{"tr":["afsstg"]}','Super Stinger'),
  ('morph','af','{"tr":["afwo"]}','White Out'),
  ('morph','af','{"tr":["afstr"]}','Stripe'),
  ('lb','af','{"lb":"Tangerine"}','Tangerine'),
  ('lb','af','{"lb":"Jungle"}','Jungle'),
  ('lb','af','{"lb":"Granite"}','Granite'),
  ('lb','af','{"lb":"Starburst"}','Starburst')
on conflict (kind, sp, name) do nothing;
-- v86 (keputusan pemilik game): tidak ada tema kombinasi; Kontes Morph hanya untuk satu gen (termasuk bentuk super).
delete from public.contest_themes where kind = 'morph' and jsonb_array_length(spec -> 'tr') > 1;

-- ---------------------------------------------------------------------
-- FUNGSI BANTU
-- ---------------------------------------------------------------------
-- v81: awal putaran 2 hari pertama. v86 (keputusan pemilik game): dimajukan dari Senin 28 Des ke Rabu 23 Des 2026 00.00 WIB.
-- Sebelum ini putarannya mingguan.
create or replace function public._ct_anchor()
returns timestamptz language sql immutable set search_path = '' as $$
  select timestamptz '2026-12-23 00:00:00+07';
$$;
-- Awal putaran kontes yang memuat p_ts: sebelum _ct_anchor = Senin 00.00 WIB minggu itu; sesudahnya tiap 2 hari dari _ct_anchor.
create or replace function public._ct_week(p_ts timestamptz default now())
returns timestamptz language sql stable set search_path = '' as $$
  select case when p_ts < public._ct_anchor()
    then (date_trunc('week', p_ts at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta')
    else public._ct_anchor() + floor(extract(epoch from p_ts - public._ct_anchor()) / 172800) * interval '2 days' end;
$$;
-- Akhir putaran yang mulai p_start (v81): 7 hari untuk putaran mingguan lama (v86: paling lambat _ct_anchor, jadi putaran
-- 21 Des selesai 23 Des), 2 hari sesudahnya.
create or replace function public._ct_end(p_start timestamptz)
returns timestamptz language sql stable set search_path = '' as $$
  select case when p_start < public._ct_anchor() then least(p_start + interval '7 days', public._ct_anchor()) else p_start + interval '2 days' end;
$$;
-- Nomor minggu ISO (dipakai untuk "Minggu 49").
create or replace function public._ct_wk(p_week timestamptz)
returns integer language sql stable set search_path = '' as $$
  select extract(week from p_week at time zone 'Asia/Jakarta')::int;
$$;

create or replace function public._ct_new(p_week timestamptz, t public.contest_themes)
returns void language sql security definer set search_path = '' as $$
  insert into public.contests (week_start, ends_at, theme_id, kind, sp, spec, name)
  values (p_week, public._ct_end(p_week), t.id, t.kind, t.sp, t.spec, t.name)
  on conflict (week_start, theme_id) do nothing;
$$;

-- Undi satu tema: jenis p_kind, spesies belum dipakai putaran itu. p_fresh = lewati tema 6 putaran terakhir
-- (putaran 2 hari: 12 hari; mingguan lama: 42 hari). Bobot = jumlah putaran sejak terakhir dipakai, maks. 20.
create or replace function public._ct_draw(p_week timestamptz, p_kind text, p_fresh boolean)
returns public.contest_themes language plpgsql security definer set search_path = '' as $$
declare t public.contest_themes;
begin
  select th.* into t from public.contest_themes th
    left join lateral (select max(c.week_start) as last from public.contests c where c.theme_id = th.id and c.week_start < p_week) u on true
   where th.active and th.kind = p_kind
     and th.sp not in (select c.sp from public.contests c where c.week_start = p_week)
     and (not p_fresh or u.last is null or u.last <= p_week - case when p_week >= public._ct_anchor() then interval '12 days' else interval '42 days' end)
   order by -ln(1 - random()) / least(20, greatest(1, coalesce(extract(epoch from p_week - u.last)
                                      / case when p_week >= public._ct_anchor() then 172800 else 604800 end, 20)))
   limit 1;
  return t;
end $$;

-- Pilih 4 tema untuk putaran p_week (dipanggil sekali per putaran oleh _ct_tick).
create or replace function public._ct_pick(p_week timestamptz)
returns void language plpgsql security definer set search_path = '' as $$
declare t public.contest_themes; k text; n int;
begin
  for t in select th.* from public.contest_queue q join public.contest_themes th on th.id = q.theme_id
            where q.week_start = p_week and th.active order by q.id loop
    if exists (select 1 from public.contests c where c.week_start = p_week and c.theme_id = t.id) then continue; end if;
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
declare c public.contests; e record; n int; v_old boolean;
begin
  select * into c from public.contests where id = p_contest for update;
  if not found or c.status <> 'open' then return; end if;
  perform public._ct_sweep(c.id);
  select count(*) into n from public.contest_entries where contest_id = c.id;
  v_old := c.week_start < public._ct_anchor();   -- v81: putaran mingguan lama memakai hadiah lama (v86: dilihat dari awal putaran)
  with r as (select user_id, row_number() over (order by main desc, tot desc, entered_at asc) as rk
               from public.contest_entries where contest_id = c.id)
  update public.contest_entries x set rank = r.rk,
         prize = case r.rk when 1 then 5000 when 2 then 3000 when 3 then 1000 else 0 end,   -- v87: uang kembali ke angka lama untuk semua putaran
         rep   = case r.rk when 1 then (case when v_old then 5 else 4 end) when 2 then 3 when 3 then 2 else 1 end
    from r where x.contest_id = c.id and x.user_id = r.user_id;
  for e in select * from public.contest_entries where contest_id = c.id loop
    insert into public.deliveries (user_id, snakes, money, rep, log)
    values (e.user_id, '[]'::jsonb, e.prize, e.rep,
            jsonb_build_object('m', 'l_ct_result', 'p', jsonb_build_object('t', c.name, 'sp', c.sp, 'k', c.kind,
              'r', e.rank, 'of', n, 'c', e.code, 'v', e.prize, 'rp', e.rep)));
  end loop;
  update public.contests set status = 'closed', closed_at = now() where id = c.id;
end $$;

-- Pergantian putaran (malas). Cepat kalau tidak ada yang perlu dikerjakan.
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
-- v86: contest_tick() dihapus (tidak pernah dipanggil; cron & fungsi kontes memanggil _ct_tick langsung).
drop function if exists public.contest_tick();

-- Tab Kontes: kontes putaran ini (+ 3 pendaftar terbaru & pendaftaran sendiri) dan pemenang 3 putaran terakhir.
-- v98 (web, 25 Des): psig = sidik hasil 3 putaran terakhir (kontes, waktu tutup, nama, jumlah peserta). Browser menyimpan hasil lama dan
-- mengirim sidiknya (p_past); kalau masih sama, bagian 'past' tidak dihitung & tidak dikirim (hemat egress).
drop function if exists public.get_contests();
create or replace function public.get_contests(p_past text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := public._me(); v_week timestamptz; v_sig text;
begin
  perform public._ct_tick();
  v_week := public._ct_week();
  perform public._ct_sweep(c.id) from public.contests c where c.week_start = v_week and c.status = 'open';
  select md5(coalesce(string_agg(concat_ws('|', c.id, c.closed_at, c.name, (select count(*) from public.contest_entries e where e.contest_id = c.id)), ';' order by c.id), '')) into v_sig
    from public.contests c where c.status = 'closed'
     and c.week_start in (select distinct x.week_start from public.contests x where x.status = 'closed' order by x.week_start desc limit 3);
  return jsonb_build_object('now', now(), 'week_start', v_week, 'wk', public._ct_wk(v_week), 'ends_at', public._ct_end(v_week), 'psig', v_sig,
    'current', coalesce((select jsonb_agg(public._ct_row(c) || jsonb_build_object(
        'recent', coalesce((select jsonb_agg(public._ct_entry(e, me, false) order by e.entered_at desc)
                     from (select * from public.contest_entries x where x.contest_id = c.id order by x.entered_at desc limit 3) e), '[]'::jsonb),
        'mine', (select public._ct_entry(e, me, true) from public.contest_entries e where e.contest_id = c.id and e.user_id = me))
      order by case c.kind when 'morph' then 0 else 1 end, c.id)
      from public.contests c where c.week_start = v_week), '[]'::jsonb))
    || case when p_past = v_sig then '{}'::jsonb else jsonb_build_object('past', coalesce((select jsonb_agg(jsonb_build_object('week_start', w.week_start, 'wk', public._ct_wk(w.week_start), 'ends_at', public._ct_end(w.week_start),
        'contests', (select jsonb_agg(public._ct_row(c) || jsonb_build_object(
            'top', coalesce((select jsonb_agg(public._ct_entry(e, me, true) order by e.rank)
                       from public.contest_entries e where e.contest_id = c.id and e.rank <= 3), '[]'::jsonb),
            'mine', (select public._ct_entry(e, me, true) from public.contest_entries e where e.contest_id = c.id and e.user_id = me))
          order by case c.kind when 'morph' then 0 else 1 end, c.id)
          from public.contests c where c.week_start = w.week_start and c.status = 'closed')) order by w.week_start desc)
      from (select distinct week_start from public.contests where status = 'closed' order by week_start desc limit 3) w), '[]'::jsonb)) end;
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
  return jsonb_build_object('week_start', v_week, 'wk', public._ct_wk(v_week), 'ends_at', public._ct_end(v_week),
    -- v81: 8 putaran berikutnya (pilihan antrean tema)
    'next', (select jsonb_agg(jsonb_build_object('start', x.s, 'end', public._ct_end(x.s)) order by x.s)
               from (with recursive r(s, i) as (select public._ct_end(v_week), 1 union all select public._ct_end(r.s), r.i + 1 from r where r.i < 8)
                     select s from r) x),
    'current', coalesce((select jsonb_agg(public._ct_row(c) || jsonb_build_object('theme_id', c.theme_id)
        order by case c.kind when 'morph' then 0 else 1 end, c.id) from public.contests c where c.week_start = v_week), '[]'::jsonb),
    'queue', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'week_start', q.week_start, 'wk', public._ct_wk(q.week_start), 'ends_at', public._ct_end(q.week_start),
        'theme_id', t.id, 'kind', t.kind, 'sp', t.sp, 'spec', t.spec, 'name', t.name, 'active', t.active) order by q.week_start, q.id)
      from public.contest_queue q join public.contest_themes t on t.id = q.theme_id where q.week_start > v_week), '[]'::jsonb),
    'themes', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'kind', t.kind, 'sp', t.sp, 'spec', t.spec, 'name', t.name,
        'active', t.active, 'last', u.last, 'last_wk', case when u.last is null then null else public._ct_wk(u.last) end, 'uses', u.n)
        order by t.sp, t.kind desc, t.name)
      from public.contest_themes t
      left join lateral (select max(c.week_start) as last, count(*) as n from public.contests c where c.theme_id = t.id) u on true), '[]'::jsonb));
end $$;

-- v86: form "Tambah tema" dihapus (semua gen & sifat line-bred sudah punya tema; gen baru ditambahkan lewat seed di atas).
drop function if exists public.admin_ct_theme_add(text, text, jsonb, text);

create or replace function public.admin_ct_theme_active(p_theme bigint, p_active boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public._ct_admin();
  update public.contest_themes set active = coalesce(p_active, true) where id = p_theme;
  if not found then raise exception 'ct_not_found'; end if;
end $$;

-- Antrekan tema untuk putaran p_week (putaran berikutnya atau sesudahnya). Maks. 2 tema sejenis per putaran; spesies boleh sama, tema tidak.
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
  if exists (select 1 from public.contest_queue q where q.week_start = v_week and q.theme_id = t.id) then
    raise exception 'ct_queue_dup'; end if;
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

-- Ganti tema kontes putaran ini: hanya kalau belum ada peserta; jenisnya sama dan temanya belum dipakai kontes lain (spesies boleh sama).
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
  if exists (select 1 from public.contests x where x.week_start = c.week_start and x.id <> c.id and x.theme_id = t.id) then raise exception 'ct_queue_dup'; end if;
  update public.contests set theme_id = t.id, sp = t.sp, spec = t.spec, name = t.name where id = c.id;
end $$;

-- ---------------------------------------------------------------------
-- JADWAL (pg_cron): pergantian putaran tepat 00.00 WIB (= 17.00 UTC). v81: dicek tiap hari (dulu hanya Minggu 17.00 UTC),
-- diulang tiap 5 menit sampai 00.55 supaya hadiah keluar walaupun tidak ada pemain online. Di hari tanpa pergantian, _ct_tick
-- langsung selesai. Dilewati kalau pg_cron tidak tersedia (mis. Postgres lokal).
-- Menjalankan ulang file ini memperbarui jadwal yang sama (nama job tetap).
-- ---------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron with schema pg_catalog;
    execute 'grant usage on schema cron to postgres';
    execute 'grant all privileges on all tables in schema cron to postgres';
    execute $q$select cron.schedule('morphlab-contest-tick', '*/5 17 * * *', 'select public._ct_tick()')$q$;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- HAK AKSES
-- ---------------------------------------------------------------------
do $$
declare f text;
begin
  foreach f in array array['_ct_anchor()', '_ct_end(timestamptz)', '_ct_week(timestamptz)', '_ct_wk(timestamptz)', '_ct_new(timestamptz, public.contest_themes)',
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
  foreach f in array array['get_contests(text)', 'get_contest_entries(bigint)', 'admin_contests()',
                           'admin_ct_theme_active(bigint, boolean)',
                           'admin_ct_queue_add(bigint, timestamptz)', 'admin_ct_queue_del(bigint)', 'admin_ct_replace(bigint, bigint)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
