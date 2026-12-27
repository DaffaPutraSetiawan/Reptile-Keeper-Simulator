// Edge Function "game": satu-satunya jalan untuk mengubah save online.
// Browser hanya mengirim aksi; hasil acak (telur, gen, pasar) dan uang dihitung di sini.
import { gzipSync } from 'node:zlib';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { handle, openSave, saveHash } from './handler.js';

const url = Deno.env.get('SUPABASE_URL')!;
function secretKey(): string {
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
    if (keys && keys.default) return keys.default;
  } catch (_) { /* pakai kunci lama */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
}
const admin = createClient(url, secretKey(), { auth: { persistSession: false, autoRefreshToken: false } });

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '7200',   // v93: browser mengingat izin ini 2 jam (dulu bertanya sebelum hampir setiap aksi)
};
// v99: balasan dikompres (gzip) kalau browser memintanya (body.gz = 1). Dulu selalu mentah: ±42 MB per hari. Browser hanya meminta setelah
// uji coba {ping:'gz'} terbaca di perangkat itu, jadi web lama dan perangkat yang bermasalah tetap mendapat balasan biasa.
const GZ_MIN = 700;   // balasan kecil tidak dikompres (tidak ada untungnya)
const PING = { ok: 1, pad: 'morphlab '.repeat(120) };
const json = (obj: unknown, gz = false) => {
  const s = JSON.stringify(obj), headers: Record<string, string> = { ...CORS, 'Content-Type': 'application/json' };
  if (!gz || s.length < GZ_MIN) return new Response(s, { headers });
  return new Response(gzipSync(s), { headers: { ...headers, 'Content-Encoding': 'gzip' } });
};
// v93: di paket Free satu proses Edge Function hanya menerima aksi ±75 detik (diukur dari log 23 Des 2026). Sisa umurnya dikirim ke
// browser (k, detik): kalau aksi berikutnya datang setelah itu, browser langsung menyertakan save-nya tanpa menunggu diminta.
const BOOT = Date.now(), LIFE = 75;

// v89: hemat egress. Save terbaru tiap pemain diingat di memori Edge Function (selama instance-nya hidup). Setiap aksi cukup
// membaca kolom rev (kecil); save lengkap hanya diambil dari database kalau rev-nya berbeda (diubah trade, Pasar Pemain,
// kiriman, perangkat lain, dll.). SEMUA yang mengubah saves.data wajib menaikkan rev (fungsi database sudah begitu; perubahan
// manual lewat SQL juga harus menaikkan rev), kalau tidak Edge Function bisa memakai save lama.
const CACHE = new Map<string, { rev: number; json: string; rank: unknown }>();
const CACHE_MAX_CHARS = 20_000_000, CACHE_MAX_N = 300;   // batas memori Edge Function 150 MB
let cacheChars = 0;
function remember(uid: string, rev: number, json: string, rank: unknown) {
  const old = CACHE.get(uid);
  if (old) { cacheChars -= old.json.length; CACHE.delete(uid); }
  CACHE.set(uid, { rev, json, rank });
  cacheChars += json.length;
  while (cacheChars > CACHE_MAX_CHARS || CACHE.size > CACHE_MAX_N) {
    const first = CACHE.keys().next().value as string;
    cacheChars -= CACHE.get(first)!.json.length;
    CACHE.delete(first);
  }
}

// v98: segel save. Balasan yang berisi save baru membawa sg = HMAC(kunci server, pemain + rev + sidik save). Browser mengirimnya kembali
// bersama save-nya, jadi Edge Function bisa memastikan save itu memang buatannya sendiri (bukan diubah pemain) tanpa bertanya ke database.
// Segel hanya membuktikan isinya asli; apakah masih yang TERBARU selalu dicek database saat menyimpan (_game_save: rev + sidik).
const SEAL = crypto.subtle.importKey('raw', new TextEncoder().encode('ml-save-v1|' + secretKey()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
async function sealOf(uid: string, rev: number, hash: string) {
  const b = new Uint8Array(await crypto.subtle.sign('HMAC', await SEAL, new TextEncoder().encode(uid + '|' + rev + '|' + hash)));
  return btoa(String.fromCharCode(...b));
}

// Akses database dengan kunci server. Hanya baris milik pemain yang memanggil yang disentuh.
// v90: dibuat per request. rate() memanggil _game_load (batas kecepatan + baca save sekaligus, satu permintaan); hasilnya
// dipakai load() pertama di request yang sama. load() berikutnya (ulang karena save berubah di tengah jalan) membaca biasa.
function makeDb() {
  let first: Record<string, unknown> | null = null;
  let saved: { rev: number; hash: string } | null = null;   // v98: save yang ditulis di request ini (untuk segel)
  return {
  // v98: save tepercaya tanpa membaca database: ingatan di sini, atau save kiriman browser yang segelnya benar. need = browser punya
  // segel tapi belum menyertakan save-nya (dijawab tanpa menyentuh database). null = lewat jalur biasa (rate + load).
  async ahead(uid: string, hint: { rev: number; sv: string | null; sg: string | null } | null) {
    const c = CACHE.get(uid);
    if (c && !(hint && hint.rev > c.rev)) return { data: JSON.parse(c.json), rev: c.rev, rank: c.rank, json: c.json };
    if (!hint || !hint.sg) return null;
    if (!hint.sv) return { need: true };
    const o = await openSave(hint.sv, async (h: string) => (await sealOf(uid, hint.rev, h)) === hint.sg);
    return o ? { data: o.data, rev: hint.rev, rank: true, json: o.json, hash: o.hash } : null;
  },
  async commit(uid: string, state: Record<string, unknown>, oldRev: number, rank: unknown, hash: string | null) {
    const h = await saveHash(state);
    const { data, error } = await admin.rpc('_game_save', { p_user: uid, p_rev: oldRev, p_hash: hash, p_data: state, p_rank: rank, p_chk: (oldRev + 1) + ':' + h });
    if (error || !data) throw new Error('db_error');
    if (data.ok) { saved = { rev: oldRev + 1, hash: h }; return true; }
    const wait = Number(data.wait) || 0;
    if (wait > 0) return wait;
    first = data;   // save sudah berubah: isi terbarunya langsung dipakai load()
    return false;
  },
  async seal(uid: string, rev: number) { return saved && saved.rev === rev ? await sealOf(uid, rev, saved.hash) : null; },
  // v93: hint = {rev, sv} dari browser. Kalau ingatan di sini kosong/usang dan rev browser = rev database, database membalas need
  // (browser belum menyertakan save; belum dihitung sebagai aksi) atau sidiknya saja (chk) untuk memeriksa save kiriman itu.
  async rate(uid: string, hint: { rev: number; sv: string | null } | null) {
    const c = CACHE.get(uid);
    const { data, error } = await admin.rpc('_game_load', { p_user: uid, p_rev: c ? c.rev : null, p_have: hint ? hint.rev : null, p_sv: !!(hint && hint.sv) });
    if (error || !data) throw new Error('db_error');
    if (data.need) return { need: true };
    const wait = Number(data.wait) || 0;
    if (wait > 0) return wait;
    if (typeof data.chk === 'string') {
      const o = await openSave(hint && hint.sv, data.chk);
      if (!o) return { wait: 0, bad: true };   // tidak cocok: load() mengambil save dari database
      first = { rev: data.rev, data: o.data, rank: true, json: o.json };
    } else if (data.cmp) {
      // v102: isi database baru saja diubah fungsi database (beli, kiriman, trade, jualan) dan belum punya sidik. Database sendiri yang
      // memastikan save kiriman browser sama persis dengan isinya; kalau beda, yang dipakai isi database.
      const o = await openSave(hint && hint.sv, () => true);
      if (!o) return { wait: 0, bad: true };
      const { data: q, error: e2 } = await admin.rpc('_save_same', { p_user: uid, p_rev: data.rev, p_data: o.data });
      if (e2 || !q) return { wait: 0, bad: true };
      if (q.same) first = { rev: data.rev, data: o.data, rank: true, json: JSON.stringify(o.data) };
      else { first = q; return { wait: 0, bad: true }; }
    } else first = data;
    return 0;
  },
  async load(uid: string) {
    const r = first;
    first = null;
    if (r) {
      const c = CACHE.get(uid);
      if (r.none) { if (c) { cacheChars -= c.json.length; CACHE.delete(uid); } return null; }
      if (r.data === undefined) {
        if (c && c.rev === r.rev) { remember(uid, c.rev, c.json, c.rank); return { data: JSON.parse(c.json), rev: c.rev, rank: c.rank, json: c.json }; }
      } else {
        const json = (r.json as string) || JSON.stringify(r.data);
        remember(uid, r.rev as number, json, r.rank);
        return { data: r.data, rev: r.rev, rank: r.rank, json };
      }
    }
    const c = CACHE.get(uid);
    if (c) {
      const { data, error } = await admin.from('saves').select('rev').eq('user_id', uid).maybeSingle();
      if (error) throw new Error('db_error');
      if (!data) { cacheChars -= c.json.length; CACHE.delete(uid); return null; }
      if (data.rev === c.rev) { remember(uid, c.rev, c.json, c.rank); return { data: JSON.parse(c.json), rev: c.rev, rank: c.rank, json: c.json }; }
    }
    const { data, error } = await admin.from('saves').select('data, rev, rank').eq('user_id', uid).maybeSingle();
    if (error) throw new Error('db_error');
    if (!data) return null;
    const json = JSON.stringify(data.data);
    remember(uid, data.rev, json, data.rank);
    return { ...data, json };
  },
  cache(uid: string, rev: number, json: string) { remember(uid, rev, json, true); },
  async insert(uid: string, state: Record<string, unknown>, rank: unknown) {
    const h = await saveHash(state);
    const { error } = await admin.from('saves').insert({ user_id: uid, data: state, game_turn: state.turn, rev: 1, rank, chk: '1:' + h });
    if (error) { if (error.code === '23505') return false; throw new Error('db_error'); }
    saved = { rev: 1, hash: h };
    return true;
  },
  async beforeReset(uid: string) {
    const { error } = await admin.rpc('_reset_account', { p_user: uid });
    if (error) throw new Error('db_error');
  },
  // Pasar Pemain: simpan save (cek rev) + buat jualan + escrow dalam satu fungsi database
  async marketList(uid: string, state: Record<string, unknown>, oldRev: number, rank: unknown, m: Record<string, unknown>) {
    const { data, error } = await admin.rpc('_market_list', { p_user: uid, p_data: state, p_old_rev: oldRev, p_rank: rank,
      p_snake: m.snake, p_price: m.price, p_value: m.value, p_name: m.name, p_code: m.code, p_lbl: m.lbl ?? null });
    if (error) { const c = (error.message || '').match(/^[a-z_]{2,40}$/); throw new Error(c ? c[0] : 'db_error'); }
    return data || null;
  },
  async marketMany(uid: string, state: Record<string, unknown>, oldRev: number, rank: unknown, list: Record<string, unknown>[]) {
    const { data, error } = await admin.rpc('_market_list_many', { p_user: uid, p_data: state, p_old_rev: oldRev, p_rank: rank, p_items: list });
    if (error) { const c = (error.message || '').match(/^[a-z_]{2,40}$/); throw new Error(c ? c[0] : 'db_error'); }
    return data || null;
  },
  // Sewa pejantan (stud.sql): baca penawaran + jantan asli dari save pemilik
  async studPeek(uid: string, lid: number) {
    const { data, error } = await admin.rpc('_stud_peek', { p_user: uid, p_listing: lid });
    if (error) { const c = (error.message || '').match(/^[a-z_]{2,40}$/); throw new Error(c ? c[0] : 'db_error'); }
    return data;
  },
  async studList(uid: string, state: Record<string, unknown>, oldRev: number, rank: unknown, m: Record<string, unknown>) {
    const { data, error } = await admin.rpc('_stud_list', { p_user: uid, p_data: state, p_old_rev: oldRev, p_rank: rank,
      p_snake: m.snake, p_fee: m.fee, p_value: m.value, p_name: m.name, p_code: m.code });
    if (error) { const c = (error.message || '').match(/^[a-z_]{2,40}$/); throw new Error(c ? c[0] : 'db_error'); }
    return data || null;
  },
  async studBook(uid: string, state: Record<string, unknown>, oldRev: number, rank: unknown, b: Record<string, unknown>) {
    const { data, error } = await admin.rpc('_stud_book', { p_user: uid, p_data: state, p_old_rev: oldRev, p_rank: rank,
      p_listing: b.lid, p_fee: b.fee, p_female: b.f });
    if (error) { const c = (error.message || '').match(/^[a-z_]{2,40}$/); throw new Error(c ? c[0] : 'db_error'); }
    return data || null;
  },
  // Kontes (contest.sql, v67): tema kontes yang masih berjalan, lalu simpan save + pendaftaran
  async contestPeek(uid: string, cid: number) {
    const { data, error } = await admin.rpc('_contest_peek', { p_user: uid, p_contest: cid });
    if (error) { const c = (error.message || '').match(/^[a-z_]{2,40}$/); throw new Error(c ? c[0] : 'db_error'); }
    return data;
  },
  async contestEnter(uid: string, state: Record<string, unknown>, oldRev: number, rank: unknown, e: Record<string, unknown>) {
    const { data, error } = await admin.rpc('_contest_enter', { p_user: uid, p_data: state, p_old_rev: oldRev, p_rank: rank, p_entry: e });
    if (error) { const c = (error.message || '').match(/^[a-z_]{2,40}$/); throw new Error(c ? c[0] : 'db_error'); }
    return data || null;
  },
  async contestCancel(uid: string, state: Record<string, unknown>, oldRev: number, rank: unknown, cid: number) {
    const { data, error } = await admin.rpc('_contest_cancel', { p_user: uid, p_data: state, p_old_rev: oldRev, p_rank: rank, p_contest: cid });
    if (error) { const c = (error.message || '').match(/^[a-z_]{2,40}$/); throw new Error(c ? c[0] : 'db_error'); }
    return data || null;
  },
  async update(uid: string, state: Record<string, unknown>, oldRev: number, rank: unknown) {
    const h = await saveHash(state);
    const { data, error } = await admin.from('saves')
      .update({ data: state, game_turn: state.turn, rev: oldRev + 1, rank, chk: (oldRev + 1) + ':' + h })
      .eq('user_id', uid).eq('rev', oldRev).select('rev');
    if (error) throw new Error('db_error');
    if (!data || !data.length) return false;
    saved = { rev: oldRev + 1, hash: h };
    return true;
  },
  };
}

// v90: id pemain dari token login. getClaims memeriksa tanda tangan token di Edge Function sendiri (kunci publik JWKS,
// disimpan sementara), jadi tidak perlu memanggil Auth di setiap aksi. Kalau gagal / token jenis lama, kembali ke getUser.
async function userId(jwt: string): Promise<string | null> {
  if (!jwt) return null;
  try {
    const { data, error } = await admin.auth.getClaims(jwt);
    const c = data?.claims as Record<string, unknown> | undefined;
    if (!error && c && typeof c.sub === 'string' && c.role === 'authenticated') return c.sub;
  } catch (_) { /* pakai getUser */ }
  const { data: auth, error } = await admin.auth.getUser(jwt);
  return error || !auth?.user ? null : auth.user.id;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'bad_request' });
  let gz = false;
  try {
    const jwt = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const uid = await userId(jwt);
    if (!uid) return json({ error: 'not_authenticated' });
    const body = await req.json().catch(() => null);
    if (body && body.ping === 'gz') return json(PING, true);
    gz = !!body && body.gz === 1;
    return json({ ...await handle(body, uid, makeDb()), k: Math.max(0, LIFE - Math.round((Date.now() - BOOT) / 1000)) }, gz);
  } catch (e) {
    const code = e instanceof Error ? e.message : String(e);
    const wait = Number((e as { wait?: number })?.wait) || 0;
    // Kode error dari game berupa huruf kecil + garis bawah; selain itu jangan bocorkan detail
    return json({ error: /^[a-z_]{2,40}$/.test(code) ? code : 'server_error', ...(wait > 0 ? { wait } : {}) });
  }
});
