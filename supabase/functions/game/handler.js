// Logika Edge Function "game": terima AKSI dari pemain, jalankan di server, simpan hasilnya.
// Dipisah dari index.ts supaya bisa diuji tanpa Supabase (db disuntikkan).
import './core.js';

const C = globalThis.MorphCore;
const MAX_RETRY = 4;

/**
 * @param {object} body  isi request: { action: { type, ... } }
 * @param {string} uid   id pemain yang sudah diverifikasi
 * @param {object} db    { load(uid) -> {data, rev, rank} | null, insert(uid, data, rank) -> bool, update(uid, data, oldRev, rank) -> bool,
 *                         (rank = angka papan peringkat dari C.rankStats, disimpan di kolom saves.rank)
 *                         beforeReset(uid) -> void,
 *                         marketList(uid, data, oldRev, rank, {snake, price, value, name, code, lbl}) -> id listing | null (save berubah),
 *                         studPeek(uid, listingId) -> {id, sp, fee, owner, left, snake} (jantan asli dari save pemilik),
 *                         studList(uid, data, oldRev, rank, {snake, fee, value, name, code}) -> id penawaran | null (save berubah),
 *                         studBook(uid, data, oldRev, rank, {lid, fee, f}) -> true | null (save berubah),
 *                         contestPeek(uid, contestId) -> {cid, kind, sp, tr, lb, e} (kontes yang masih berjalan),
 *                         contestEnter(uid, data, oldRev, rank, entry) -> true | null (save berubah),
 *                         contestCancel(uid, data, oldRev, rank, contestId) -> true | null (save berubah),
 *                         rate(uid) -> 0 (boleh) | detik tunggu (opsional; v68) }
 * @returns {Promise<object>} { state, rev, head?, toast? }  (melempar Error(kode) kalau gagal)
 */
export async function handle(body, uid, db) {
  // Setiap balasan menyertakan versi server supaya browser bisa menampilkannya di Pengaturan.
  return { ...(await run(body, uid, db)), server: C.VERSION };
}

async function run(body, uid, db) {
  const action = body && body.action;
  if (!action || typeof action !== 'object' || typeof action.type !== 'string') throw new Error('bad_action');
  // v68: batas kecepatan aksi per akun (action_rate di schema.sql): 60/menit, 1.000/jam, 5.000/hari
  if (db.rate) {
    const wait = await db.rate(uid);
    if (wait > 0) { const e = new Error('rate_limited'); e.wait = wait; throw e; }
  }
  // Data pejantan sewaan hanya boleh berasal dari database (diisi di bawah), bukan dari browser.
  delete action.studData;
  delete action.ctData;     // v67: tema kontes juga hanya dari database
  if (action.type === 'reset') {
    // Mulai ulang akun hanya kalau pemain mengetik RESET.
    if (action.confirm !== 'RESET') throw new Error('confirm_mismatch');
    // Batalkan tawaran trade yang belum dijawab & buang kiriman lama supaya tidak masuk ke game baru.
    if (db.beforeReset) await db.beforeReset(uid);
  }

  for (let attempt = 0; attempt < MAX_RETRY; attempt++) {
    const row = await db.load(uid);
    const valid = row && C.isState(row.data);

    // Buat game baru kalau pemain belum punya save (atau minta mulai ulang).
    if (action.type === 'init' || action.type === 'reset') {
      if (action.type === 'init' && valid) {
        // Save lama dengan format pasar lama: ubah sekali ke pasar baru lalu simpan.
        C.use(row.data);
        // save tanpa angka peringkat (pemain lama) ikut disimpan ulang supaya langsung masuk papan peringkat
        // save yang belum menjalankan perbaikan inbreeding v31 juga disimpan ulang sekali
        const inbOk = !!(row.data.fx && row.data.fx.inb);
        // leopard gecko tanpa nilai sifat line-bred (save sebelum v42, termasuk susunan lama v41) diberi nilai awal sekali, lalu disimpan
        // v67: hewan tanpa nilai kualitas (Corak/Warna/Bentuk) juga diberi nilai awal sekali
        if (C.marketOk() && row.rank && inbOk && C.lbOk() && C.qOk()) return { state: row.data, rev: row.rev };
        C.ensureMarket();
        C.addLb();
        C.addQ();
        if (!inbOk) { C.repairInb(); row.data.fx = Object.assign(row.data.fx || {}, { inb: 1 }); }
        row.data.rev = row.rev + 1;
        if (await db.update(uid, row.data, row.rev, C.rankStats(row.data))) return { state: row.data, rev: row.data.rev };
        continue;
      }
      const fresh = C.newGame();
      if (row) {
        fresh.rev = row.rev + 1;
        if (await db.update(uid, fresh, row.rev, C.rankStats(fresh))) return { state: fresh, rev: fresh.rev, toast: action.type === 'reset' ? 't_reset' : null };
      } else {
        fresh.rev = 1;
        if (await db.insert(uid, fresh, C.rankStats(fresh))) return { state: fresh, rev: 1 };
      }
      continue; // ada perubahan bersamaan, ulangi
    }

    if (!valid) throw new Error('no_save');
    const state = row.data;
    if (action.type === 'stud_book') {
      // Sewa pejantan: baca penawaran + jantan asli dari save pemiliknya (melempar stud_closed / own_stud / stud_not_found)
      if (!db.studPeek) throw new Error('bad_action');
      action.studData = await db.studPeek(uid, Number(action.lid));
    }
    if (action.type === 'contest_enter') {
      // Kontes (v67): baca tema kontes yang masih berjalan (melempar ct_closed / ct_not_found)
      if (!db.contestPeek) throw new Error('bad_action');
      action.ctData = await db.contestPeek(uid, Number(action.cid));
    }
    const result = C.applyAction(state, action);   // melempar Error(kode) kalau aksi tidak sah
    state.rev = row.rev + 1;
    if (result.market) {
      // Pasar Pemain: save baru + daftar jualan + escrow disimpan dalam satu transaksi database
      if (!db.marketList) throw new Error('bad_action');
      const id = await db.marketList(uid, state, row.rev, C.rankStats(state), result.market);
      if (id) return { state, rev: state.rev, toast: result.toast || null, quests: result.quests || null, listing: id };
      continue;
    }
    if (result.stud) {
      // Tawarkan pejantan: save + penawaran disimpan dalam satu transaksi database
      if (!db.studList) throw new Error('bad_action');
      const id = await db.studList(uid, state, row.rev, C.rankStats(state), result.stud);
      if (id) return { state, rev: state.rev, toast: result.toast || null, quests: result.quests || null, stud: id };
      continue;
    }
    if (result.studBook) {
      // Sewa pejantan: save penyewa + hitungan sewa + uang ke pemilik dalam satu transaksi database
      if (!db.studBook) throw new Error('bad_action');
      if (await db.studBook(uid, state, row.rev, C.rankStats(state), result.studBook)) return { state, rev: state.rev, toast: result.toast || null, quests: result.quests || null };
      continue;
    }
    if (result.contest) {
      // Kontes: save (kunci hewan) + pendaftaran disimpan dalam satu transaksi database
      if (!db.contestEnter) throw new Error('bad_action');
      if (await db.contestEnter(uid, state, row.rev, C.rankStats(state), result.contest)) return { state, rev: state.rev, toast: result.toast || null };
      continue;
    }
    if (result.contestCancel) {
      // Batalkan pendaftaran kontes: save (kunci hewan lepas) + hapus pendaftaran dalam satu transaksi database
      if (!db.contestCancel) throw new Error('bad_action');
      if (await db.contestCancel(uid, state, row.rev, C.rankStats(state), result.contestCancel.cid)) return { state, rev: state.rev, toast: result.toast || null };
      continue;
    }
    if (await db.update(uid, state, row.rev, C.rankStats(state))) return { state, rev: state.rev, head: result.head || null, toast: result.toast || null, quests: result.quests || null };
    // save berubah di tengah jalan (mis. trade diterima): baca ulang dan ulangi aksinya
  }
  throw new Error('busy_retry');
}
