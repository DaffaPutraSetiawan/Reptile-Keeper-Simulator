# Changelog Morph Lab — Exotic Breeder Sim

Semua perubahan penting, dari yang terbaru. Nomor versi = versi logika game (`core.js` → `VERSION`), sama dengan versi Edge Function `game` di Supabase. Baris bertanda *(web)* hanya mengubah tampilan, tanpa deploy server.

Catatan pembaruan untuk pemain (bahasa yang lebih sederhana, ID & EN) ada di `patchnotes.js` dan tampil di game: **Pengaturan → Tentang → Catatan pembaruan**.

---

## v102 (web) — 2026-12-29 · lencana Morph Legend & kilau di chat

- Profil: Morph Legend jadi kartu lebar di atas keenam lencana lain (`.bgc.lgd`).
- Chat Global: lencana Emas berkilau, Morph Legend bercahaya ungu (`badgeChat`, hanya 12 pesan terakhir; mati di animasi Ringan/Mati).
- Panduan: kotak "Baru di v…" diambil otomatis dari `patchnotes.js` (sebelumnya masih v69); + jual sekaligus, planner di Koleksi, lencana.
- Kawinkan ke beberapa betina (saran pemain): titik line-bred & kualitas C/W/B untuk jantan dan tiap betina (`pmTraits`); yang belum jelas tetap bertanda ?.

## v102 (web) — 2026-12-27 · jari bearded dragon , noda Wero, penjelasan Kontes Line-bred

- Kaki belakang jauh (kanan) bearded dragon dirapikan: jari terbawah dipanjangkan, semua jari punya cakar seragam, sambungannya tanpa celah (`scripts/bd-jari.py`).
- Wero (`bd-foto.js`, `WR`): noda bahu digeser ke belakang dan dihitung dari garis punggung; 4 bentuk noda bahu × 4 bentuk noda pangkal ekor, ukuran & pekatnya dari seed hewan.
- Kontes Line-bred: penjelasan nilai 0–100 di balik tingkat di jendela pilih hewan (`ct_lb_why`), hasil akhir (`ct_res_note_lb`), dan Panduan. Penilaian tidak berubah.

## v102 — 2026-12-27 · jual sekaligus & gambar baru

- **Jual sekaligus di Pasar Pemain**: aksi `market_bulk` (maks. `MKT_BULK` = 10 hewan, satu harga), fungsi database `_market_list_many`; semua terpasang dalam satu transaksi dan satu kali simpan.
- *(web)* Tab spesies dikelompokkan di semua menu: ular, gecko & kadal, lalu axolotl & kura-kura (`SPECIES_LIST` di `index.html`).
- *(web)* Planner breeding juga ada di Koleksi, dengan tombol Kawinkan langsung; di HP tabel pasangan menjadi kartu.
- *(web)* Fat-tailed gecko: garis punggung mengikuti sudut pandang foto (`AF_MID`), belang simetris, tonjolan sisik lebih terasa, Zulu & Super Stinger digambar ulang, garis Stripe mulai dari moncong.
- *(web)* Hognose: peta sisik baru dan aturan corak baru (`hfPola`); bercak mulai di belakang tengkuk, makin rapat ke ekor, dua baris bintik samping.
- *(web)* Bearded dragon: jari kaki belakang dilengkapi (`scripts/bd-jari.py`). Bayangan semua spesies dihaluskan (`scripts/bayang-halus.py`).
- *(web)* Simulator admin: semua tab spesies terlihat, dua kolom di PC, satu bilah gulir.
- **Hemat egress**: `get_social` / `get_status` menerima `p_th`, `get_my_listings` menerima `p_ah`, `p_hh` (sidik md5; bagian yang sama tidak dikirim lagi), dan `get_studs` menerima `p_have` {id: sidik} (hanya baris baru/berubah; spesies & urutan dihitung di browser, disimpan di `ml_std_v1`). Tanpa parameter = balasan lama, jadi web versi lama tetap jalan. Simpanan daftar Pasar Pemain berlaku 3 hari (dulu 1). Uji: `eg102` 34 PASS (Postgres lokal, dibandingkan dengan fungsi v101) + 19 PASS (browser).
- *(server)* **Save utuh tidak dikirim lagi** setelah beli, kiriman, trade, pasang jualan, sewa, atau kontes: fungsi-fungsi itu menaikkan `rev` tanpa sidik (`chk`), jadi aksi berikutnya dulu mengunduh save penuh dari database. Sekarang `_game_load` membalas `need` / `cmp`, dan `_save_same` mencocokkan save kiriman browser dengan isi database (perbandingan jsonb). Beda sedikit pun = isi database yang dipakai. Balasan database ±39 KB → ±0,1 KB (gzip, save uji). Uji: `run102` 307 PASS, `same102` 91 PASS.

## v101 — 2026-12-27 · spesies baru: African fat-tailed gecko

- Spesies baru **African fat-tailed gecko** (`af`, kode FT): 9 gen di 8 lokus, 5 kombinasi bernama, 4 sifat line-bred, 20 kartu Morph Dex.
- Dua jenis lokus baru di `core.js`: `cr` (satu alel resesif + satu alel co-dominan: Patternless / Stinger, `alHid`) dan `lt` (dominan yang mati di telur kalau dua salinan: White Out, `isLethal`, `lethalP`). Peluang di Kawinkan dan planner dihitung dari bayi yang menetas, dan ada peringatan untuk White Out × White Out.
- Super Stinger yang membawa Patternless ditulis "pos het Patternless". Di data untuk pemain lain, alel tersembunyinya tidak ikut dikirim.
- Biologi: betina siap 10 bulan, jantan 8 bulan, ovulasi 70%, 3–5 clutch isi 1–2 telur, istirahat 4 bulan, telur menetas 2 bulan, simpan 1 bayi. Suhu ≤ 28 °C 80% betina, 30 °C 50:50, ≥ 32 °C 80% jantan.
- Gambar dari foto berlapis (`af-foto.js`, `assets/fattail/`, `scripts/af-lapisan/`) dan latar habitat sendiri. Gambar cadangan memakai bentuk leopard gecko.
- Kontes, Pasar Pemain, sewa pejantan, trade, papan peringkat, dan misi mendukung fat-tailed gecko. SQL: daftar spesies di 5 fungsi dan 4 constraint, `_public_snake` untuk lokus baru, 14 tema kontes baru.
- **Lencana Spesies**: syarat Emas 6 → 8 spesies (semua spesies). Emas yang sudah didapat tidak dicabut (`checkBadges` hanya menaikkan tingkat).

## v100 (web) — 2026-12-27 · lencana digambar ulang, latar hognose

- **Lencana** (`badgeSvg`, `bgGlyph`): bingkai logam bersegi dengan arah cahaya, lambang timbul, dan hiasan yang bertambah per tingkat: Perunggu polos + 1 permata, Perak + laurel & 2 permata, Emas + mahkota, laurel penuh, sinar & 3 permata, Morph Legend + sayap, bingkai pelangi & permata ungu. Lambang Spesies kini siluet gecko (dulu telapak kaki). Ukuran ≤ 30 px memakai versi sederhana. Gambarnya jadi `blob:` (alamat pendek di HTML), kilau pelan di Emas & Legend (mati di animasi Sedikit/Mati).
- **Latar hognose** (`scripts/latar.py hg`): pasir cokelat muda, kerikil, dan rumput kering (dulu hasil ubah warna latar bearded dragon, jadi tampak cokelat keunguan).
- Aturan, syarat, dan hadiah lencana tidak berubah.

## v100 — 2026-12-27 · spesies baru: Hognose, skala titik & tebakan bintang

- Spesies baru **Hognose** (`hg`): 11 gen, 32 kombinasi bernama, 4 sifat line-bred, 52 kartu Morph Dex. Kombinasi yang gennya tertutup gen lain tidak diberi nama (Albino menutup Evans Hypo, Caramel, Pink Pastel; Leucistic menutup semuanya).
- Biologi: betina siap 24 bulan, jantan 12 bulan, peluang bertelur 65%, 4–22 telur, kadang clutch kedua, telur menetas 2 bulan, istirahat 6 bulan, simpan 2 bayi, suhu tidak memengaruhi jenis kelamin.
- Gambar dari foto berlapis (`hg-foto.js`, `hg-peta.js`, `assets/hognose/`, `scripts/hg-lapisan.py`) dengan latar habitat sendiri; gambar cadangan memakai bentuk corn snake berwarna hognose.
- **Daftar kontes** (`ctEnterAsk`): keterangan "Sudah diurutkan dari yang terbaik", nomor urut & tanda Terbaik, hewan yang belum bisa ikut dipisah, kolom sifat line-bred disorot (juga di hasil lengkap), dan di layar ≤ 640 px tiap hewan tampil sebagai kartu. Urutannya sendiri tidak berubah.
- **Sewa pejantan tayang maksimal 7 hari** (`STUD_DAYS`, kolom `expires_at`, status `expired`; keputusan pemilik game). Penawaran yang sudah ada mendapat 7 hari sejak pembaruan. Kartu pejantan menampilkan sisa waktunya.
- Kontes, Pasar Pemain, sewa pejantan, trade, papan peringkat, dan misi mendukung hognose. SQL: daftar spesies di 6 fungsi dan 4 constraint, 18 tema kontes baru.
- Detail hewan, "Lihat sifat" di Pasar Pemain & trade, dan perbandingan induk di planner Kawinkan kini memakai skala titik di samping tulisannya (`lbPips`), sama dengan layar pilih bayi. Titik = tingkat yang sudah terlihat, angka aslinya tetap tersembunyi. Saran pemain.
- Layar pilih bayi menampilkan tebakan bintang kualitas (Corak, Warna, Bentuk) untuk semua spesies, bertanda "?" dan bisa meleset satu bintang (25/50/25%, tetap dari seed hewan, `qShown`/`qBars`). Bayi dipisah per tebakan supaya bisa dipilih. Detail bayi menampilkan tebakan yang sama. Kontes, filter, dan urutan Koleksi tetap menunggu bintang asli.
- Perbaikan: di HP, halaman pesan teman melebar keluar layar saat membalas pesan panjang atau ada tautan panjang (`.social` memakai `minmax(0,1fr)`). Tabel peluang di Kawinkan juga tidak lagi melebar di layar 320–350 px.

## v99 — 2026-12-26 · balasan server game dikompres (hemat egress)

- **Edge Function `game`:** balasan JSON ≥ 700 huruf dikirim gzip (`Content-Encoding: gzip`) kalau browser meminta `body.gz = 1`. Dulu selalu mentah: ±16.000 balasan / ±42 MB per hari (25 Des), sama dengan angka Functions Egress. Balasan asli mengecil jadi ±1/3; perkiraan ±15 MB per hari.
- **Web (`Gz`):** tiap perangkat mencoba dulu sekali (`{ping:'gz'}`, 6 detik setelah masuk) dan baru memintanya kalau terbaca (`ml_gz_v1`). Tidak terbaca = tetap balasan biasa, dicoba lagi seminggu kemudian; dua balasan rusak berturut-turut = dimatikan, aksinya diulang (id kelompok sama, tidak dobel). Gangguan jaringan / server (error `Functions*`) tidak dihitung.
- Web lama tidak terpengaruh. Database dan aturan main tidak berubah.

## v99 (web) — 2026-12-26 · tampilan HP lebih ringkas, tanda BARU saat pilih bayi, suara & kilau lencana

- **HP:** pilihan spesies jadi satu baris yang bisa digeser (posisi diingat), kotak cari sejajar dengan Filter, jantan & betina di Kawinkan berdampingan dengan tombol "Pasangkan" selebar layar, Morph Dex dua kolom. Tata letak PC tidak berubah.
- Ikon tab "Pasar Pemain" tidak dobel lagi (emoji gabungan 🧑‍🤝‍🧑 dulu hanya terbaca sebagian).
- **Suara baru:** beli di Pasar Pemain (`pbuy`, disusul suara khas spesies; gagal = bunyi error) dan lencana baru (`badge1`–`badge3`, makin megah per tingkat).
- **Jendela lencana baru:** lencana berputar masuk, sinar dan kilau sesuai tingkat (perunggu/perak/emas, ungu untuk Morph Legend), warna dan jumlah konfeti mengikuti tingkat. Animasi Sedikit/Mati tetap dihormati.
- Hati saat kawin muncul tepat di tengah pasangan di HP.
- **Pilih bayi:** morph (atau label line-bred) yang pertama kali didapat diberi tanda BARU (`S.dex[..].wt === S.turn`), barisnya paling atas, kelompok clutch-nya juga naik ke atas, dan ada pengingat kalau belum dipilih. Saran pemain (id 8). Tanpa perubahan server.

## v99 (web) — 2026-12-26 · nama lengkap di Admin → Pasar Pemain
- Baris jualan & jendela turunkan jualan memakai `dispName` (gen + label line-bred, mis. "Black Night Mack Snow"), sama seperti yang dilihat pembeli; dulu hanya nama gen (`market_listings.name`). Riwayat harga tetap memakai nama gen + label.

## v98 (web) — 2026-12-25 · chat teman tidak langsung membuka keyboard di HP
- `Social.openChat`: di layar sentuh (`isTouch`) kotak pesan tidak difokuskan otomatis; di PC tetap. `Social.showChat` menggeser layar ke panel chat (≤760 px, panelnya di bawah daftar teman); dulu yang terlihat malah daftar teman karena tertutup keyboard. Balas (↩) & setelah mengirim pesan tetap membuka keyboard.

## v98 (web) — 2026-12-25 · perbaikan filter Koleksi yang tersangkut
- Laporan pemain: Koleksi "0 dari 39 hewan" dengan "Filter (1)", padahal semua pilihan filter tampil "Semua". Penyebab: `COL.pj` (disimpan per perangkat, bukan per akun) menunjuk project yang sudah tidak ada, jadi pilihannya tampil "Semua project" tapi tetap menyaring. `vKoleksi` kini mengosongkannya.
- `col_reset` tidak mereset `pj` & `qm`, jadi tombol Reset filter tidak menolong. Diperbaiki.

## v98 (web) — 2026-12-25 · hasil putaran kontes lama disimpan di browser
- Latar belakang: log 24 Des: `get_contests` dipanggil 903 kali (setiap game dibuka, untuk jendela hasil kontes, dan setiap tab Kontes dibuka); ±70% isinya hasil 3 putaran terakhir yang tidak berubah.
- *(database)* `get_contests(p_past)` (contest.sql, migration `contests_past_v98`): balasan membawa `psig`, sidik hasil 3 putaran terakhir (kontes, waktu tutup, nama, jumlah peserta). Kalau `p_past` sama, bagian `past` tidak dihitung & tidak dikirim. Tanpa parameter (halaman lama) isinya sama seperti dulu.
- *(web)* `CT.past` (localStorage `ml_ctp_v1`): dibuang kalau akun atau versi game berbeda, atau lebih dari 1 hari.
- Uji: Postgres lokal (isi sama dengan fungsi lama, sidik berubah saat putaran ditutup atau akun dihapus), browser `ct99.py`.

## v98 — 2026-12-25 · satu panggilan database per aksi, beli & klaim berupa perubahan saja
- *(server)* **`_game_save`** (schema.sql, migration `game_save_v98`): batas kecepatan + cek rev + simpan dalam satu panggilan; dulu `_game_load` lalu `update` (2 panggilan, 2 catatan log gateway). `handler.js` menjalankan aksi lebih dulu (`db.ahead` → `plain` → `db.commit`) di save yang diingat Edge Function atau save bersegel kiriman browser. Rev berubah = hasilnya dibuang, isi terbaru ikut dalam balasan, aksi diulang lewat jalur biasa. Aksi yang ditolak juga diulang lewat jalur biasa (bisa jadi hanya karena ingatannya usang). `market_list`, `stud_*`, `contest_*`, `init`, `reset` tetap jalur lama.
- *(server)* **Segel save** (`sg` = HMAC-SHA-256 dengan kunci server atas pemain + rev + sidik): Edge Function bisa memastikan save kiriman browser buatannya sendiri tanpa bertanya ke database, dan membalas `need` tanpa panggilan database. Segel tidak membuktikan save itu terbaru; itu selalu dicek `_game_save` (rev + `chk`). Halaman versi lama (tanpa `sg`) tetap jalan.
- *(database)* **`_save_diff`** + `p_pv` di `buy_listing` & `claim_deliveries`: halaman baru menerima patch (format `mlPatch`) + `from`, halaman lama tetap save penuh. Trade tetap penuh (jarang).
- *(web)* `Online.base.sg`, disimpan juga di `SaveCache`; `Cloud.rpcSave` menerapkan patch hanya kalau `from` = rev salinannya, selain itu ambil ulang.
- Uji: server asli di Deno dengan database palsu 481 PASS (save dipalsukan, segel pemain/rev lain, `__proto__`, dua perangkat, 3 aksi bersamaan, batas kecepatan, kelompok dobel) + 200 PASS uji lama; Postgres lokal 82 PASS (termasuk 3.000 patch acak); halaman game melawan server lokal 13 PASS.

## v97 (web) — 2026-12-25 · hemat egress (Pasar Pemain, riwayat harga, gambar masukan)
- Latar belakang: egress 24 Des ±239 MB (sampai 03.27 WIB), sedangkan sisa kuota sampai 17 Jan ±88 MB/hari. Storage 28 MB berasal dari 2 gambar laporan bug (827 + 754 KB) yang diunduh penuh setiap kali laporannya dibuka.
- **Pasar Pemain** (`PM.cached` / `PM.cache`, localStorage `ml_pml_v1`): daftar terakhir disimpan di browser dan dipakai sebagai `p_ids` untuk `get_market_sync` setelah game dibuka ulang (±30 KB → ±2 KB gzip). Baru tampil setelah server memastikan id yang masih aktif. Dibuang kalau versi game / akun berbeda atau isinya diunduh lebih dari 1 hari lalu.
- **Riwayat harga**: fungsi baru `get_market_prices_of(p_q)` (market.sql, migration `market_prices_of_v97`) hanya untuk morph yang ditanyakan (jualan sendiri, hewan di form jual); dulu semua morph (996 baris, ±11 KB gzip). `get_market_prices` tetap ada untuk halaman lama.
- **Gambar masukan**: `bugShrink` memperkecil gambar sebelum diunggah (sisi terpanjang 1600 px, WebP 0,8; browser tanpa enkoder WebP: JPEG 0,82), berkas asli sampai 20 MB diterima; `cacheControl` 1 tahun; di detail laporan gambar baru diunduh setelah tombolnya diketuk, alamat bertanda tangan (1 hari) diingat di `ml_bimg_v1` supaya cache browser terpakai.
- Uji: `eg98.py` 22 PASS (browser), hasil `get_market_prices_of` sama dengan `get_market_prices` untuk 96 baris acak (Postgres lokal), test-weekly 13 PASS.

## v97 — 2026-12-25 · Super RADAR, Super Typhoon, BEE, Black Hole, Crystal, Aurora, Tangelo, Hybino, Snowglow, Firewater, Creamsicle & Red Panda dari semua strain albino
- *(server)* `nameLeo`: Super RADAR (Bell + Eclipse + Super Snow) & Super Typhoon (Rainwater + Eclipse + Super Snow), BEE (Eclipse + Enigma tanpa albino), Black Hole (BEE + Mack Snow), Crystal (Rainwater + Eclipse + Mack Snow + Enigma) & Aurora (Bell + White & Yellow tanpa Eclipse). Blizzard / Murphy Patternless tetap didahulukan. Semuanya target Morph Dex (leopard gecko 55 → 65 bersama label di bawah); catatan Dex lama ikut lewat `dexRename` (sekali per save, `fx.dex97`).
- *(server)* `lbTangelo`: Tangerine yang terlihat + albino strain apa saja = label Tangelo (satu kartu Dex); nama tampilan Tangelo / Bell Tangelo / Rainwater Tangelo, dengan kombinasi: "Tangelo RAPTOR". SHTCT, Sunglow & Red Stripe didahulukan. Sifat, harga, gambar & kontes Tangerine tidak berubah.
- *(server)* Hybino = Super Hypo + albino strain apa saja, tanpa Tangerine (Hybino / Bell Hybino / Rainwater Hybino, satu kartu Dex).
- *(server)* Snowglow = Sunglow + Mack Snow (Snowglow / Bell Snowglow / Rainwater Snowglow, satu kartu Dex), Firewater = Rainwater Sunglow (ganti nama, kartu sendiri), Creamsicle = SHTCT + Mack Snow tanpa albino (kartu sendiri). Bonus harga & gambar tidak berubah.
- *(server)* Morph Dex: Bell Sunglow masuk kartu Sunglow (`dexLb`); catatan lama dipindah lewat `dexRename`.
- *(server)* `lbPanda`: Super Snow + Eclipse + Black Night + Bell / Rainwater juga berlabel Red Panda (dulu Choco). Label, kunci Dex & kontes tetap satu ("Red Panda"); `displayName` menambahkan strain: Bell Red Panda, Rainwater Red Panda. Tidak berlaku dengan Murphy Patternless. Harga & gambar tidak berubah.
- *(database, sudah berlaku)* Tema kontes "Gecko Jungle" berganti nama jadi "Gecko Pattern" (satu sifat: Jungle, Stripe, Reverse Stripe) dan "Axolotl Dirty Leucistic" jadi "Axolotl Dark Spots" (Dirty Leucistic, Piebald). Hanya `contest_themes.name`; `spec.lb` & penilaian tidak berubah. *(web)* Syaratnya menyebut semua tingkat sifat itu.
- *(server)* Ejaan Dreamsicle → Dreamsickle (seperti MorphMarket & Leopard Gecko Wiki); kartu Dex lama ikut lewat `dexRename`.
- *(server)* Extreme Bold (bintik 0–14, bonus tingkat tertinggi) & Bold 15–39 (dulu 0–19): kebalikan persis dari Hypo / Super Hypo. Stripe + Extreme Bold tampil "Extreme Bold Stripe" dan mengisi kartu Extreme Bold & Bold Stripe. Sunglow corn snake tetap ≤19 (`LB_NOBORD`).
- *(server)* Stripe mulai dari nilai pola 80 (`LB_STRIPE`, dulu 85): Jungle 60–79, Stripe 80–94, Reverse Stripe 95+. Label, tingkat perkiraan & bonus harga ikut. Belum ada gecko pemain dengan pola 60+ saat diubah.
- *(web)* Gambar Reverse Stripe (`gecko-foto.js`, `GF_REV`): garis digambar mengikuti satu kurva mulus di tulang punggung seperti terlihat pada foto, tidak lagi menekuk tajam di pangkal ekor. Pola lain tidak berubah.
- *(web)* Panduan diperbarui; resep lengkap kartu Choco, Panda & Red Panda di tampilan admin "Lihat semua".

## v96 (web) — 2026-12-24 · Admin: lihat semua Morph Dex
- *(web)* Tab Morph Dex: tombol "Lihat semua" (hanya admin) menampilkan gambar, nama & resep gen kartu yang belum ditemukan. Hanya tampilan (`DEXALL`, tidak disimpan); hitungan Dex, lencana & papan peringkat tidak berubah.

## v96 — 2026-12-24 · Lima nama kombinasi leopard gecko
- `nameLeo`: + White Knight, Stealth, Predator, Snowflake, Super Platinum (sumber: MorphMarket Morphpedia & masterlist komunitas). Hanya nama; harga & gambar tidak berubah. Calcite tetap didahulukan dari Stealth, Banana Blizzard dari Super Platinum, Total Eclipse dari Super Platinum.
- Vortex tidak dipakai karena Murphy Patternless menutup Enigma (sama dengan Cyclone).
- Kontes Morph (`CT_HIDE`): Blizzard tidak lagi menutup Murphy Patternless, dan Albino ball python tidak lagi menutup Axanthic (warnanya menyatu jadi Banana Blizzard & Snow, bukan hilang). Axolotl: Albino hanya menutup Copper; Melanoid & Axanthic tertutup kalau ada Leucistic juga, dan Melanoid tertutup kalau ada Axanthic juga (kunci gabungan `a+b`). Penutup baru: Blizzard → Super Snow, BEL & Super Fire → Albino, Ivory → semua gen kecuali Piebald. Pendaftaran yang sudah masuk tidak dihitung ulang.
- Label **Choco** = Black Night 60+ pada gecko albino (Tremper, Bell, Rainwater), menggantikan label Black Night (`lbChoco`; Red Panda didahulukan). Tanpa bonus harga; gambar cokelatnya sudah ada sejak v95.
- `dexKey`: Blazing Blizzard & Banana Blazing Blizzard masing-masing satu kartu Dex untuk ketiga strain albino (dulu 3 + 3 kartu). Nama hewan, harga & riwayat pasar tetap per strain.
- Morph Dex leopard gecko 53 → 55. `dexRename`: catatan Dex lama dengan nama lama (mis. "Blizzard RADAR") ikut tercatat dengan nama baru, sekali per save (`S.fx.dex96`).

## v95 (web) — 2026-12-24 · Corak hewan rusak di Opera Mini, ujung ekor Eclipse
- *(web)* `peta.webp` menyimpan angka posisi sisik (16 bit di kanal R & G). Browser hemat data mengompres ulang gambar, jadi angkanya rusak dan corak jadi bintik acak (ball python, leopard gecko, corn snake, bearded dragon). `petaPx` (gecko-foto.js) mencocokkan hasil bacanya dengan 40 titik contoh; kalau rusak, `peta.bin` diunduh (isi sama, tidak dikenali sebagai gambar). Kalau itu juga gagal, dipakai gambar kode lama. Browser biasa tidak mengunduh apa pun tambahan.
- *(web)* Ujung ekor putih Eclipse + Super Snow (`gfPutih`): batas .92 → ±.95 panjang badan, zona campur lebih lebar, bercak campur mengikuti sisik (bukan garis memanjang), dan tidak ada pecahan belang / bintik di area putih.
- Skrip baru `scripts/peta-bin.py`: membuat `peta.bin` & `PETA_CEK`. Jalankan setiap kali `peta.webp` berubah.

## v95 (web) — 2026-12-24 · Simulator admin: gambar bayi
- *(web)* Simulator visual (admin): pilihan Bayi sekarang digambar seperti di game (30% lebih kecil & sedikit lebih cerah). Kodenya dipisah dari `thumb` ke `juvFit` dan dipakai bersama; gambar di game tidak berubah.

## v95 — 2026-12-24 · Black Night pada albino & Super Snow, Panda, ciri putih Eclipse
- Masukan pemain: Black Night + albino digambar hitam pekat; sekarang cokelat per strain (`leoLook`: `st.bnA`).
- `LB_MASK.supersnow` tidak lagi memuat `dark`: Black Night terlihat pada Super Snow (`st.bnS`, badan abu tua), jadi label, bonus harga ($150 / 85+ $300), dan Kontes Line-bred berlaku. Seperti biasa Black Night menutup sifat lain (bintik & pola).
- `lbPanda`: Black Night + Total Eclipse = label **Panda**, Black Night + Super RAPTOR = **Red Panda** (menggantikan label Black Night & nama gennya di `displayName`, tanpa bonus tambahan). Morph Dex leopard gecko 51 → 53.
- Ciri putih gen Eclipse (`st.pied`, `gfPutih` di gecko-foto.js): penuh untuk Super Snow + Eclipse, sedikit untuk Black Night + Eclipse. Warna dasar memudar mengikuti sisik; bintik & belang utuh, makin jarang ke arah putih.

## v94 — 2026-12-24 · umur menyusul di Pasar Pemain, tayang 3 hari, albino beda strain tidak bisa dikawinkan
- **Umur menyusul:** aksi `market_list` menyimpan `mt = {t, mx, k, r}` di escrow (turn saat dipasang, umur maksimal, batas & laju tumbuh berat). Saat hewan kembali (dibatalkan, tidak laku, diturunkan admin), `_add_snakes` memanggil `_market_age`: umur + turn yang lewat, paling tua `mx − 1`, berat memakai rumus `growW`. Masa istirahat betina tidak berjalan. Dibeli = `mt` dibuang, umur tetap. Jualan yang sudah terpasang diberi `mt` dengan turn penjual saat v94 dipasang (`supabase/market.sql`, bagian v94), jadi umurnya dihitung mulai update ini.
- `get_my_listings` mengirim `mt` ke penjual (umur kalau kembali sekarang); `preview.lf` = sisa hidup, hanya untuk hewan yang sisa hidupnya ≤ 12 bulan. Catatan `l_mkt_back` menyebut `ag` (tambahan umur) dan `lf`.
- **Tayang 3 hari** (`MKT_DAYS`, default `expires_at`). Jualan yang sudah terpasang: paling lama 3 hari sejak v94 dipasang.
- **Gen albino beda strain dilarang** (`albMix` / `albClash` di core.js, error `alb_clash`) untuk aksi `pair` dan `stud_book`, termasuk 100% het dan possible het (keputusan pemilik game). Memakai sifat yang terlihat dan persen het yang tertulis (≥ 1%, sama dengan yang tampil di kartu), jadi gen tersembunyi tidak bocor. Berlaku di tab Breeding, planner, kawin sekaligus banyak, dan sewa pejantan. Pasangan yang sudah dibuat tetap diteruskan. Data 24 Des: 52% dari pasangan gecko yang mungkin jadi tertutup, 227 dari 589 gecko tercatat membawa dua strain.
- Teks lama diperbaiki: "tidak laku dalam 14 hari" dan "minimal 50% nilai" di Panduan.
- Migration `market_age_3_days_v94`.

## v93 (web) — 2026-12-24 · alasan tombol jual sesuai keadaan hewan
- Teks umum `pm_blocked` (menyebut bunting, iklan, dan dipasangkan sekaligus, juga untuk jantan) diganti `pmWhy(s)`: jantan/betina dikawinkan, bunting (dengan nomor clutch kalau semusim beberapa clutch), atau diiklankan di toko NPC.

## v93 (web) — 2026-12-24 · pemain baru tidak tertahan di layar username
- Log 23 Des: profil berhasil dibuat (201) tapi balasannya tidak sampai ke browser, lalu 6 percobaan username ditolak `profiles_pkey` (409) dan tampil "sudah dipakai". Sekarang setiap penolakan diikuti pengecekan profil sendiri (`Cloud.ownProfile`); kalau sudah ada, langsung dipakai. Gangguan jaringan tidak lagi dianggap username terpakai (halaman menampilkan tombol coba lagi).
- `Cloud.fail` tidak menggambar ulang halaman masuk, jadi kegagalan memuat berhenti di "Memuat game dari server…" tanpa tombol. Sekarang tombol "Coba lagi" tampil.

## v93 (web) — 2026-12-24 · bilah "Ada versi baru"
Dari log 23 Des 17.00–22.00 WIB: satu halaman lama (sebelum v89, tidak pernah dimuat ulang) memakai 33% egress balasan server.
- `Upd` (index.html): versi server di balasan aksi, atau nomor teratas patchnotes.js (GitHub Pages, 1,5 KB pertama; saat kembali setelah ≥5 menit & tiap 30 menit) lebih baru → bilah di bawah header. Muat ulang: antrean aksi dikirim dulu, cache berkas disegarkan, lalu kembali ke tab yang sama. ✕ = sembunyi 30 menit.
- Otomatis hanya kalau tab ditinggal ≥5 menit, tidak ada antrean, jendela, atau tulisan, dan pemain belum menyentuh layar; sekali per versi.
- Supaya bilah ini bekerja untuk perubahan web, setiap perubahan harus punya entri baru di patchnotes.js.

## v93 (web) — 2026-12-24 · Pasar Pemain: unduh yang baru saja
Hasil ukur log (23 Des, 19.00–22.00 WIB): get_market dipanggil 150 kali oleh 22 pemain, ±26 KB (gzip) sekali panggil untuk 253 jualan.
- Fungsi baru `get_market_sync(p_ids)` (migration `market_sync_v93`): browser mengirim id jualan yang sudah dimiliki; balasan = id semua jualan aktif (maks. 600) + isi jualan yang belum dimiliki. Tanpa perubahan: ±1,3 KB mentah.
- Web: `PM.load` menggabungkan hasilnya; memasang jualan tidak lagi mengosongkan daftar. Mode `full` (get_market per spesies & urutan) baru dipakai mulai 600 jualan aktif (dulu 300), dan kembali di bawah 300. `get_market` tetap ada untuk mode itu & halaman lama.

## v93 — 2026-12-24 · hemat egress & log (dari pembacaan log 23 Des)
Hasil ukur (21.00–22.00 WIB, 945 aksi): 36% aksi mengambil save penuh dari database karena proses Edge Function berganti-ganti (±75 detik per proses, berhenti karena menganggur), dan 836 permintaan OPTIONS.
- **Save dibawa browser**: kolom baru `saves.chk` ("rev:sha256", `saveHash` di handler.js, ditulis bersama data). Kalau Edge Function tidak ingat save-nya dan rev browser = rev database, `_game_load(p_user, p_rev, p_have, p_sv)` membalas `need` (aksi belum dijalankan & belum dihitung di batas kecepatan) lalu browser mengirim ulang aksinya + `sv` (gzip + base64). Save itu hanya dipakai kalau sidiknya cocok; kalau tidak, save diambil dari database dan balasannya penuh. Balasan membawa `k` (sisa umur proses, detik): lewat dari itu browser langsung menyertakan `sv` tanpa menunggu diminta.
- **Patch lebih kecil** (hanya untuk browser dengan `pv: 2`): `['^', baru, sisa]` untuk catatan breeder, `['>', buang, baru]` untuk riwayat bulanan. `S.mm` dibulatkan 4 angka di belakang koma. Balasan Lanjut bulan untuk save besar: 5,9 → 2,4 KB (gzip).
- **CORS**: `Access-Control-Max-Age` 7200.
- Web versi lama tetap jalan (tanpa `pv`, cara lama). Migration: `save_hash_v93`.

## v92 (web) — 2026-12-24 · kontes: spesies boleh dobel lewat admin
- Migration `contest_same_species_by_admin`: `contests` unik per (putaran, tema), dulu (putaran, spesies). Antrean tema & tombol Ganti di tab Admin boleh memakai spesies yang sama; tema yang sama tetap ditolak (`ct_queue_dup`). Undian otomatis (`_ct_draw`) tidak berubah: hanya spesies yang belum ada di putaran itu. Tetap 2 Morph + 2 Line-bred.
- Web: hewan yang sudah terdaftar di kontes lain ditandai "Sedang ikut kontes lain" saat memilih (dulu tidak mungkin terjadi); teks admin & panduan disesuaikan.

## v92 — 2026-12-24 · lencana breeder & harga minimal Pasar Pemain 1× nilai
- **Lencana** (`core.js` BADGES, `checkBadges` setelah setiap aksi; save: `S.bdg = {g: tingkat, p: yang dipasang}`): Morph Dex 15/40/100, generasi hasil sendiri 15/30/50, spesies ditetaskan 2/4/6, bintang kualitas hasil sendiri ★3/★4/★5, pesanan 5/50/200, kontes (ikut 1 / 3 besar mengalahkan minimal 1 peserta / juara 1 tiga kali dengan minimal 3 peserta). Reputasi +1/+2/+5 per tingkat, sekali saja, tidak pernah turun. Keenam Emas = lencana rahasia Morph Legend. Aksi baru `badge_pick`.
- Hitungan kontes di `stats.ct`, ditambah `claim_deliveries` saat hasil kontes diterima; hasil lama diisi sekali lewat migration `badges_ct_backfill_v92`.
- `saves.rank` menyimpan `b` (lencana terpasang) & `bg` (tingkat), dipakai `get_profile`, `get_leaderboard`, `get_global_chat` (`bdg`), dan siaran chat realtime (`b`). Migration `badges_v92`.
- Web: gambar SVG buatan kode (`badgeSvg` → `<img>`), bagian Lencana di profil, daftar lencana + pasang/lepas, jendela lencana baru, lencana di samping nama (chat Global, profil, papan peringkat).
- **Pasar Pemain**: `MKT_MIN` .5 → 1 (nilai yang tertulis, termasuk het & possible het); sewa pejantan memakai `STUD_MIN` .5. Jualan lama tidak berubah.

## v91 — 2026-12-24 · pemain baru sampai ke bayi pertama
Data 24 Des: 76 dari 188 pemain belum pernah menetaskan bayi; 29 belum mengawinkan, 16 sudah kawin tapi belum Lanjut bulan, 30 sudah lanjut tapi belum punya telur, hanya 1 yang berhenti setelah punya telur.
- **Server** (`core.js` `advance`): perkawinan pertama per save pasti berhasil (selama `stats.fert`, `clutches`, `hatched` masih 0; hanya satu pasangan, bukan pejantan sewaan). Sebelumnya 43% pemain baru gagal di percobaan pertama.
- **Web**: bilah perjalanan `jrnBar` di Koleksi (Kawin → Bunting → Telur → Bayi) untuk pemain yang tidak memakai tutorial; jendela `pairedModal` setelah kawin pertama dengan tombol Lanjut bulan; `firstBabies` saat bayi pertama dipilih (konfeti + 3 saran), sekaligus menutup tutorial. Semuanya hilang setelah bayi pertama.

## v90 (web) — 2026-12-23 · kolom chat di HP
- Kolom chat Global & pesan pribadi memakai `<textarea>` satu baris, bukan `<input>`: Chrome Android memunculkan bilah kata sandi/kartu/alamat untuk setiap `<input>` walaupun `autocomplete="off"`. Tampilan sama; Enter mengirim (`chatSend`), baris baru dari keyboard tanpa tombol Enter juga mengirim, baris baru dari tempelan jadi spasi (`chatOneLine`).
- `chatStick`: daftar pesan tetap di pesan terbaru saat keyboard dibuka/ditutup, kecuali pemain sedang membaca pesan lama.

## v90 (web) — 2026-12-23 · Emerine: hijau rata di badan
- `gecko-foto.js` (dan gambar cadangan `leoColor` di index.html): Emerine tanpa Tangerine memakai hijau yang sama ([134,156,58], ±40%) dari kepala sampai pangkal ekor, bukan hanya kepala & sisi. Emerine + Tangerine (termasuk SHTCT, Sunglow, Red Stripe) tetap seperti v80. Hanya gambar; keputusan pemilik game.

## v90 (web) — 2026-12-23 · cek berkala lebih jarang (log ingestion)
- Cek cadangan (`get_status`) tiap 10 menit (dulu 5), atau 5 menit (dulu 2,5) saat tab Teman/Global terbuka atau sambungan realtime sedang putus. Kabar chat, trade, dan kiriman tetap lewat realtime; muat ulang saat tersambung lagi / tab dibuka lagi tidak berubah.

## v90 (web) — 2026-12-23 · salinan save di browser (hemat egress saat membuka game)
- `SaveCache` (index.html): save terakhir yang sudah dipastikan server (`Online.base`) disimpan di localStorage `ml_save_v1` (5 detik setelah berubah, dan saat tab disembunyikan/ditutup). Saat masuk, browser hanya menanyakan `rev` (±50 byte); kalau sama, salinan dipakai dan aksi `init` ke Edge Function dilewati. Kalau beda, unduh penuh seperti biasa.
- Salinan tidak dipakai kalau: akun lain, versi game (`Core.VERSION.v`) berubah, panjang/isi rusak, atau save belum memenuhi syarat `init` (pasar, inbreeding, line-bred, kualitas). Dihapus saat keluar akun. Penyimpanan penuh/diblokir = seperti sebelumnya.
- Aksi yang masih antre tidak ikut disimpan. Browser tetap tidak pernah mengirim isi save ke server.
- **Penting:** perubahan `saves.data` lewat SQL manual wajib menaikkan `rev`, kalau tidak pemain bisa melihat salinan lama.
- Versi server di Pengaturan baru tampil setelah aksi pertama kalau game dibuka dari salinan.

## v90 (web) — 2026-12-23 · Pasar Pemain, chat Global & cek berkala lebih hemat; perbaikan filter pasar
- **Perbaikan**: fungsi "kawinkan ke beberapa betina" bernama sama (`paintPM`) dengan fungsi penyegar daftar Pasar Pemain, sehingga pencarian/harga/filter dewasa di pasar tidak memperbarui daftar. Fungsi baru diganti nama jadi `paintMF`.
- **Pasar Pemain** (`PM.load`): daftar penuh diambil sekali dan disimpan 90 detik; spesies & urutan dihitung di browser (`pmList`, urutan sama dengan `get_market`). `get_my_listings` hanya untuk tab Jualanku; riwayat harga hanya kalau punya jualan / membuka form jual (disimpan 10 menit). Beli/batal menghapus hewan dari daftar tanpa unduh ulang. Kalau jualan aktif mencapai 300 (batas server), daftar diminta per spesies & urutan seperti dulu.
- **Chat Global**: fungsi database baru `get_global_chat` (social.sql, migration `chat_delta_status_v90`): buka = 50 pesan (±21 KB, dulu ±72 KB), kembali ke tab = hanya pesan baru + id yang masih ada / dihapus (±0,4 KB). Pesan lama dimuat saat digulir ke atas; sebutan lama yang belum dilihat dan lompat ke kutipan tetap jalan.
- **Cek berkala**: fungsi baru `get_status` (moderation.sql) menggantikan 3 permintaan (4 untuk admin, 5 saat mulai) dengan 1.
- Fungsi database lama tetap ada untuk web versi lama yang masih terbuka. Edge Function tidak berubah.

## v90 (web) — 2026-12-23 · kotak tutorial tidak menutupi tombol (saran pemain)
- Di HP (≤640 px) kotak tutorial menempel di bawah layar (CSS `bottom:12px`), jadi menutupi target yang juga di bawah (bar Lanjut bulan, tab navigasi bawah). Sekarang `Tut.paint` mengatur `bottom` kotak ke atas target kalau target ada di separuh bawah layar.

## v90 — 2026-12-23 · lebih sedikit permintaan per aksi (log ingestion)
- Latar belakang: Log Ingestion ±200 MB/hari (kuota Free 1 GB/periode); volume log mengikuti jumlah permintaan, ±6 catatan per aksi.
- Fungsi database baru `_game_load(p_user, p_rev)` (schema.sql, migration `game_load_v90`): batas kecepatan (`_rate_hit`) + baca save dalam satu permintaan; data save hanya dikirim kalau rev beda dari yang diingat Edge Function. Hanya `service_role`.
- Edge Function: `db` dibuat per request (`makeDb()`); `rate()` memanggil `_game_load` dan hasilnya dipakai `load()` pertama. Login dicek dengan `auth.getClaims` (tanda tangan token diperiksa di Edge Function lewat JWKS, tanpa memanggil Auth tiap aksi); kalau gagal kembali ke `getUser`.
- Akibatnya: token yang sudah logout tetap diterima sampai kedaluwarsa (±1 jam).

## v89 — 2026-12-23 · hemat egress (kuota Free 5 GB/bulan)
- Latar belakang: egress 22 Des ±1,1 GB/hari (PostgREST 50% = Edge Function membaca seluruh save tiap aksi; Functions 46% = seluruh save dikirim balik tiap aksi), sedangkan sisa kuota periode 17 Des–17 Jan hanya ±115 MB/hari.
- **Balasan berisi perubahan saja**: browser mengirim `rev` save terakhir dari server (`Online.base`); kalau sama, Edge Function membalas `patch` (diff save sebelum→sesudah) + `from` + `n` (panjang JSON, dicek browser; kalau tidak cocok browser memuat ulang save). Dipakai kalau patch < 70% ukuran save. Format diff: `handler.js` `diff/patch`, browser `mlPatch`. Uji pada 6 save terbesar: data terkirim −76,5%, 144 cek patch == hasil server.
- **Edge Function mengingat save** (Map di memori, maks. 20 juta karakter / 300 pemain): setiap aksi cukup membaca kolom `rev`; save lengkap hanya diambil kalau rev berubah (trade, Pasar Pemain, kiriman, perangkat lain). Semua fungsi database yang mengubah `saves.data` sudah menaikkan `rev`; **perubahan manual lewat SQL juga wajib menaikkan rev**.
- Kiriman keepalive saat halaman ditutup memakai `quiet:1` (balasan tanpa save). Browser lama (tanpa `rev`) tetap menerima save penuh.
- Kompresi gzip buatan sendiri tidak dipakai: ukuran egress yang tercatat sudah sesuai respons terkompres, jadi tidak akan menghemat.

## v88 (web) — 2026-12-23 · kawinkan ke beberapa betina
- Tab Kawinkan: tombol **💞 Kawinkan ke beberapa betina** (muncul kalau jantan siap kawin & ada ≥2 betina siap kawin). Jendela berisi betina spesies yang sama yang siap kawin & belum berpasangan (ikut filter project), dicentang maks. sisa jatah jantan (4 − pairs); kerabat diberi tanda ⚠️ + persen, dan tombol berubah jadi "Tetap pasangkan".
- Tiap pasangan tetap aksi `pair` biasa (dicek core.js), dijalankan berurutan lewat `game(a,{quiet:1})` (tanpa toast/animasi per aksi), lalu satu toast & satu animasi hati. Dikirim berkelompok (v87), tanpa deploy server.

## v88 — 2026-12-23 · save lebih ramping
- `LOG_MAX` 100 → 50 dan `MP_MAX` 150 → 60 (dipangkas otomatis lewat `trimLog()` / `ps()` di aksi berikutnya). Dicoba pada 6 save terbesar: total 1.861 KB → 1.803 KB (−3,1%); angka inbreeding tidak berubah.
- `MKT_DAYS` 14 → 7 (teks "tayang … hari" di form jual Pasar Pemain ikut 7 hari, sesuai perubahan database v87).
- `rankStats` tidak lagi mengirim `hatched` (papan peringkat & profil sudah tidak memakainya sejak v86).
- Dipertimbangkan tapi tidak dipakai: silsilah 5 → 4 generasi (−15%), karena di garis keturunan yang banyak kawin sedarah inbreeding anak berikutnya turun rata-rata 0,7 poin (maks. 6,2 poin). Keputusan pemilik game: tetap 5 generasi.

## v87 (web) — 2026-12-23 · hadiah uang kontes kembali ke angka lama
- `_ct_close` (migration `contest_prize_money_old_v87`): uang juara 1–3 jadi $5,000 / $3,000 / $1,000 untuk semua putaran (termasuk yang sedang berjalan). Reputasi tidak berubah (+4/+3/+2, peserta +1; putaran mingguan lama tetap +5 untuk juara 1).
- Pasar Pemain: masa tayang 14 → 7 hari (migration `market_listing_7_days_v87`: default `expires_at` + 114 jualan aktif dipendekkan jadi `created_at + 7 hari`; yang tertua berakhir 28 Des). Panduan ID/EN & README ikut diperbarui.
- Riwayat hanya yang berhasil (migration `history_success_only_v87`): `get_social` mengirim tawaran menunggu (maks. 40) + 30 trade `accepted` terakhir; `get_my_listings` riwayatnya hanya `sold` (30 terakhir). Web menampilkan 30 trade berhasil (sebelumnya 10 trade selesai apa pun statusnya); judul jadi "Riwayat trade berhasil" / "Riwayat terjual".
- core `CT_PRIZE=[[5000,4],[3000,3],[1000,2]]` (hanya dipakai tampilan web; server tidak memakainya, jadi tidak perlu deploy Edge Function). Tabel hadiah di Panduan ID/EN & README ikut diperbarui.

## v87 (web) — 2026-12-23 · simulator visual (khusus admin)
- Tab Admin → tombol 🧪 **Simulator visual**: pilih spesies, genotipe per lokus (het, satu salinan, super/visual), geser sifat line-bred 0–100, kelamin & umur, lalu lihat gambar foto yang sama persis dengan di game, plus nama morph, het, label line-bred, dan perkiraan nilai. Tombol 🔀 Pola lain mengganti seed pola. Hanya tampilan: tidak menyentuh save atau server. Pemain non-admin tidak bisa membukanya.
- Tata letak dirapikan: judul + gambar menempel di atas saat digulir, spesies & kelamin/umur berupa tombol pilihan, gen dikelompokkan (Dominan & ko-dominan / Resesif) dalam grid 2–3 kolom dengan penanda gen aktif, slider line-bred satu kolom di HP.

## v87 — 2026-12-22 · aksi berkelompok (beban database turun)
- Latar: 22 Des malam database Nano macet (jatah Disk IO habis). Pengukuran 4,5 jam: 6.245 kali simpan save dari 23 pemain, hanya 23% dari "Lanjut bulan"; 77% dari aksi kecil (kawinkan, pilih bayi, suhu, dll.), dan setiap aksi menulis ulang seluruh save (±290 MB terkompres).
- Server (`handler.js`): body `{actions:[...], bid}` (maks. 60, hanya tipe `BATCH`) dijalankan berurutan lalu disimpan sekali, sendirian atau bersama `action`. `state.bid` mencegah kelompok yang dikirim ulang dijalankan dua kali. Aksi yang ditolak dilewati (`batch.errs`); kalau aksi utama ditolak, kelompoknya tetap disimpan dan balasannya berisi `state` + `error`. Format lama (`{action}`) tetap diterima.
- Web: aksi `BATCH_T` dijalankan langsung di browser (core.js yang sama) lalu antre (`Online.q`); dikirim setelah 10 detik tanpa aksi (maks. 30 detik), bersama aksi server berikutnya, sebelum `rpcSave` (trade, klaim kiriman) & bagikan hewan, saat halaman disembunyikan, atau lewat `fetch keepalive` saat halaman ditutup. Kiriman gagal dicoba ulang dengan id yang sama. State baru dari server menjalankan ulang aksi yang masih antre (`Online.replay`). Kiriman di latar tidak memblokir tombol.
- Dites: handler dengan database tiruan (17 PASS: 1x simpan, kirim ulang tidak dobel, error di tengah, aksi utama ditolak, whitelist, bentrok rev, 60 putaran acak hasil browser == server) dan Playwright memakai handler asli (antrean, jaringan putus, balasan hilang, muat ulang, aksi ditolak).

## v86 (web) — 2026-12-22 · dropdown suhu inkubator
- Saran pemain #5 (hansbrq): tombol − / + suhu inkubator diganti dropdown berisi semua suhu (min–maks, langkah 0,5 °C) beserta peluang ♀/♂ dan tanda "(bawaan)". Handler `temp_step` & CSS `.tstep` dihapus; dropdown memakai handler `data-temp` yang sudah ada.
- Perbaikan: toast suhu memakai `sexOdds(temp, sp)` sesuai spesies clutch (sebelumnya selalu ball python).

## v86 (server) — 2026-12-22 · `contest_tick()` dihapus
- Migration `drop_contest_tick_v86`: fungsi `contest_tick()` dihapus (tidak pernah dipanggil web; cron `morphlab-contest-tick` dan fungsi kontes memanggil `_ct_tick()` langsung).

## v86 (server) — 2026-12-22 · kategori `hatched` dihapus
- Migration `drop_hatched_rank_profile_v86`: `get_leaderboard` tidak lagi menerima kategori `hatched` (diganti `fert` sejak v82), `get_profile` tidak lagi mengirim `stats.hatched`. Grant tetap.
- Penghitung `S.stats.hatched` di save tetap dipakai (misi & tutorial, pengaman mulai ulang, Morph Dex, panel statistik). `rankStats` (core.js) masih menulis `hatched` ke `saves.rank`; tidak dibaca lagi, dibuang saat core berikutnya di-deploy.

## v86 (web) — 2026-12-22 · form "Tambah tema" dihapus
- Semua gen (83) & sifat line-bred kontes (26) sudah punya tema, jadi form admin "Tambah tema" tidak terpakai lagi. Dihapus dari menu admin Kontes (UI, teks, handler). Tema untuk gen baru nanti ditambahkan lewat seed `contest.sql`.
- Migration `drop_admin_ct_theme_add_v86`: fungsi `admin_ct_theme_add` dihapus.

## v86 (web) — 2026-12-22 · tanpa tema kombinasi di kontes
- Keputusan pemilik game: Kontes Morph hanya untuk satu gen (termasuk bentuk super). 7 tema kombinasi dihapus (Bumblebee, RAPTOR, White Albino, Snow kura-kura, Hybino, Snow corn snake, Wero); riwayat kontes lama tetap menyimpan namanya.
- Migration `contest_no_combo_themes_v86`: `admin_ct_theme_add` menolak tema Morph lebih dari satu gen. `contest.sql`: seed kombinasi dibuang + `delete` kombinasi (aman dijalankan ulang).
- Form admin "Tambah tema" hanya menampilkan gen tunggal.
- Dicek: semua gen tiap spesies (83) dan semua sifat line-bred kontes (26) punya tema aktif.

## v86 (web) — 2026-12-22 · putaran kontes 2 hari dimajukan ke 23 Des
- Keputusan pemilik game: putaran mingguan 21 Des selesai malam ini (Rabu 23 Des 2026 00.00 WIB), lalu putaran 2 hari langsung mulai (23–24, 25–26 Des, dst.).
- Migration `contest_anchor_23des_v86`: `_ct_anchor()` 28 Des → 23 Des; `_ct_end()` putaran mingguan paling lambat sampai anchor; `_ct_close()` memilih hadiah mingguan lama dari awal putaran (`week_start < anchor`), jadi juara putaran 21 Des tetap dapat $5,000/$3,000/$1,000. `ends_at` 4 kontes yang berjalan diubah ke 23 Des, dan kunci `s.ct.e` hewan peserta di save ikut diubah ke 23 Des 00.10 WIB (rev dinaikkan).
- Web: `CT_ANCHOR` & `ctEndOf` disesuaikan.

## v86 — 2026-12-22 · perapian kode tak terpakai
- `core.js`: data `wBonus` di keenam spesies (tidak dipakai sejak v84), konstanta `LB_COLORS`, dan ekspor `ACTION_TYPES` dihapus.
- `index.html`: teks `rk_hatched`, `rk_d_hatched`, `rk_score_hatched`, `rk_u_hatched` (papan Breeder produktif lama) dan `e_sync_timeout`, `e_sync_failed` (sistem simpan lama) dihapus, ID & EN.
- Database: fungsi `bug_unread_count()` dihapus (web memakai `feedback_unread()`); migrasi `drop_bug_unread_count_v86`.
- Catatan pembaruan sebelum v75 dipindah ke `patchnotes-arsip.js` (`window.PATCH_NOTES_OLD`), diunduh hanya saat daftar lengkap dibuka (`PN.loadOld`). `patchnotes.js` yang dimuat tiap kali game dibuka turun dari ±107 KB ke ±17 KB.

## v85 — 2026-12-22 · tanpa pengali kombinasi, semua gen +30%
- Keputusan pemilik game: pengali kombinasi di `baseValue` (× (1 + 0,35 × (jumlah gen − 1))) dihapus; nilai = harga dasar spesies + jumlah `TV` × harga pasar. Sebagai gantinya semua `TV` dinaikkan +30% (dibulatkan); aturan v83–v84 tetap terpenuhi.
- Contoh (harga pasar 1): Pastel betina dewasa $150 → $175, Clown betina dewasa $805 → $1.030, Bumblebee jantan dewasa $255 → $245, Pastel Albino bayi $480 → $465, betina 5 gen $3.860 → $2.125.
- Uji: test-weekly 13 PASS; simulasi 60 game hampir sama dengan v84 (rak ke-4 ±74 bulan, rak ke-5 ±122 bulan).

## v84 — 2026-12-22 · harga tanpa berat, bonus siap kawin, bentuk super di bawah resesif
- Keputusan pemilik game: berat tidak lagi jadi pengali nilai (dulu 1 + min(1,6, (w − wBonus[0]) / wBonus[1]), sampai ×2,6). Gantinya `READY_MULT` ×1,3 untuk hewan yang umurnya ≥ fAge/mAge, dan `FEMALE_MULT` ×1,35 hanya untuk betina yang siap kawin (dulu semua betina). Panduan ball python & leopard gecko disesuaikan.
- Simulasi 60 game (jual anakan 6 bulan): rak ke-4 ±61 → ±76 bulan, rak ke-5 ±98 → ±128 bulan, uang tahun ke-20 ±$19k → ±$11k (pemilik game memilih ekonomi lebih lambat ini, tanpa kompensasi).
- Pilihan pemilik game (opsi A): bentuk super (termasuk BEL) harus lebih murah dari gen resesif termurah spesiesnya, tapi tetap di atas gen tunggalnya.
- Ball python: Super Banana 250→215, Super Orange Dream 230→210, BEL 220→205. Leopard gecko: Super Lemon Frost 150→54, Super Giant 145→53, Super Snow 140→52. Corn snake: Het Palmetto 13→11, Palmetto 39→13. Kura-kura brazil: Super Golden Flame 90→34. Bearded dragon: Silkback 70→29.
- Uji: test-weekly 13 PASS; cek aturan harga semua spesies OK. Saat diubah: 102 hewan BEL (18 pemain), 49 Super Snow, 32 Super Lemon Frost, 25 Super Banana, 14 Super Giant, 13 Super Orange Dream, 7 Super Golden Flame, 7 Silkback.

## v83 — 2026-12-22 · harga gen co-dominan & dominan di bawah resesif
- Aturan pemilik game: gen co-dominan & dominan tunggal lebih murah dari gen resesif termurah spesiesnya; bentuk super ikut turun ±3× gen tunggalnya (`TV` di core.js).
- Leopard gecko: Lemon Frost 215→50 (super 330→150), Giant 55→48 (super 150→145), W&Y 55→48, Enigma 50→45. Corn snake: Het Palmetto 60→13 (Palmetto 180→39), Tessera 45→12. Axolotl: GFP 5→2, RFP 8→3. Bearded dragon: Dunner 35→28. Ball python & kura-kura brazil sudah sesuai.
- Uji: test-weekly 13 PASS; simulasi ekonomi 60 game hampir sama dengan v82. Saat diubah: 77 hewan Lemon Frost (7 pemain), 78 Enigma, 53 Giant, 45 W&Y, 26 GFP/RFP, 9 Dunner; belum ada corn Palmetto/Tessera.

## v82 (web) — 2026-12-22 · profil: perkawinan berhasil
- Kotak profil "Menetas" diganti "Perkawinan berhasil" (`stats.fert`, dihitung sejak v82). `get_profile` (supabase/social.sql) kini juga mengirim `fert`; `hatched` tetap dikirim untuk web lama. Migrasi `profile_fert_v82`, tanpa deploy Edge Function.

## v82 (web) — 22 Des 2026 · bilah chat menempel di menu bawah
- HP: tinggi `#bnav` diukur langsung (ResizeObserver → `--bnh`), dipakai `#fab`, `#gdock`, `#gsheet`, toast & recap. Dulu angka tetap 58px, jadi di HP dengan font/tinggi menu berbeda ada celah tipis antara bilah chat dan menu bawah.

## v82 — 22 Des 2026 · Breeder produktif = perkawinan berhasil
- core: `S.stats.fert` bertambah 1 setiap betina ovulasi setelah dikawinkan (termasuk pejantan sewaan); `rankStats` menyimpan `fert`. Dicatat sejak v82, semua pemain mulai dari 0.
- `get_leaderboard`: kategori baru `fert` (nilai 0 tidak masuk papan); `hatched` tetap diterima untuk tab lama.
- *(web)* Papan "Breeder produktif" memakai `fert` (kolom "Perkawinan berhasil", mis. "14 perkawinan"), menggantikan bayi menetas yang didominasi axolotl (puluhan telur per clutch). Statistik pribadi menampilkan "Perkawinan berhasil membuahi".

## v81 — 22 Des 2026 · kontes tiap 2 hari
- **Kontes berganti tiap 2 hari** mulai Senin 28 Des 2026 00.00 WIB (`_ct_anchor()`); kontes mingguan 21–28 Des selesai seperti biasa. `_ct_week(ts)`: sebelum anchor = Senin 00.00 WIB, sesudahnya anchor + kelipatan 2 hari. `_ct_end(start)` baru: 7 hari (lama) / 2 hari. `_ct_new` & `get_contests`/`admin_contests` memakai `_ct_end`.
- **Hadiah baru** (putaran 2 hari): juara 1 $2,000 +4 reputasi, juara 2 $1,200 +3, juara 3 $500 +2, peserta lain +1. `_ct_close` memakai hadiah lama ($5,000/$3,000/$1,000, +5/+3/+2) untuk putaran lebih dari 3 hari. core `CT_PRIZE=[[2000,4],[1200,3],[500,2]]`, `CT_PRIZE_WEEK` (lama) baru; web `ctPrize(c)` memilih sesuai panjang putaran.
- `_ct_draw`: tema "segar" = tidak dipakai 12 hari terakhir (6 putaran; dulu 42 hari), bobot per putaran.
- pg_cron `morphlab-contest-tick`: `*/5 17 * * *` (tiap hari 00.00–00.55 WIB; dulu hanya Minggu).
- `get_contests`: `past[].ends_at`; `admin_contests`: `ends_at`, `next` (8 putaran berikutnya) & `queue[].ends_at`.
- *(web)* Label "Minggu 51" diganti rentang tanggal ("Putaran 28–29 Des"); teks "minggu ini/lalu" → "putaran"; panduan, landing, & tabel hadiah diperbarui. Pilihan antrean admin memakai `next` dari server. `ctIsoWk` dihapus.

## v80 (web) — 22 Des 2026 · foto profil utuh
- `.avatar img`: `object-fit:contain` 100% (dulu `cover` 150%, memotong kepala & badan).

## v80 — 22 Des 2026 · Black Night menutup semua sifat, nama Sunglow, warna Lavender/Emerine
- `lbCover` (leopard gecko): Black Night 60+ menutup semua sifat lain (dulu hanya 4 warna) → bintik & pola tidak berlabel, tidak menambah harga, kontes sifat itu `ct_cover`; tetap diwariskan. `LB_PRICE.bnLabel` 150 / `bnSup` 300 (dulu 50 / 110). Saat rilis belum ada gecko Black Night di database.
- `displayName`: label Sunglow / Bell Sunglow / Rainwater Sunglow menghapus "Tremper/Bell/Rainwater Albino" dari nama gen (kombinasi seperti RAPTOR tetap).
- Web: `leoLook` / `gfLook` / `gfRender`: Lavender + Tangerine (`st.lav=2`) tidak mencuci badan ungu, ungu muda di sisi badan; hijau Emerine 0,4 → 0,58 kalau ada Tangerine; mata Bell Sunglow `[200,84,104]`. Panduan & README: Black Night menutup semua sifat lain.

## v79 (web) — 22 Des 2026 · bilah chat Global (usulan pemain)
- `GDock` + `#gdock` / `#gsheet`: HP (≤640 px) bilah 38 px di atas navigasi bawah (tombol Lanjut bulan naik), lembar chat naik dari bawah (top 20vh), tutup dengan bilah / ✕ / geser ke bawah / Back (`history.pushState`); keyboard: `visualViewport` → `--kb`/`--vvt`, `body.kb-on`. PC: kotak 360 px di pojok kanan bawah, tinggi ≤560 px, Esc menutup. Tidak tampil di tab Global & halaman login; ⤢ Buka penuh → tab Global.
- Panel chat Global dipisah jadi `gChatPanel()` (tab Global & lembar chat; id `glog`/`gchatin` sama karena hanya satu yang tampil). `Global.viewing()`, hitungan pesan baru, mute, balasan dihapus, daftar online & muat ulang chat ikut memperhitungkan lembar chat.
- Dihapus: ringkasan chat di panel samping (`#gpeek`) & strip mengambang HP (`#gstrip`, aksi `gpeek_go`/`gpeek_x`); `Global.paintPeek()` kini hanya memanggil `GDock.paint()`.

## v79 (web) — 22 Des 2026 · urutan misi mingguan & mata Bell
- Panel misi mingguan diurutkan menurut hadiah (`Core.WQ` diurut `m` naik): clutch → kawin → pesanan. Server tidak berubah.
- `leoLook`: mata Bell Albino `[214,92,104]` → `[208,112,124]`; Bell Blizzard `[176,28,52]` → `[200,84,104]` (dulu jauh lebih pekat dari Bell biasa padahal gen albinonya sama). RADAR tidak berubah.

## v79 (web) — 22 Des 2026 · polling tinggal cadangan
- `supabase/realtime.sql` tahap 2: `_rt_friend` & `_rt_trade` mengabari kedua pihak; trigger baru `_rt_mute` (`chat_mutes` → `u:<id>` event `mute`), `_rt_bug` (`bug_reports.admin_at` berubah → pelapor + pendukung saran, event `fb`), `_rt_bug_comment` (komentar orang lain → pelapor, `fb`), `_rt_chat_report` (`chat_reports` baru / status berubah → topik `admin`, event `rep`). Kebijakan `morph_rt_read`: topik `admin` hanya untuk `is_admin()`.
- `index.html` `Social`: event `mute` → `Global.loadMute`, `fb` → `Bugs.count`, channel `admin` (`subAdmin`, dipanggil juga dari `Bugs.init`) → `Mod.count`. Polling 45/90 dtk → 2,5/5 menit (`catchUp(true)`; chat Global hanya dimuat saat tab Global terbuka). `catchUp()` (maks. sekali per menit) saat channel tersambung lagi setelah error/timeout/tertutup dan saat tab dibuka lagi.

## v79 (web) — 22 Des 2026 · Realtime lewat Broadcast dari database
- Insiden 22 Des 00.20–00.57 WIB: memori database penuh (memory commitment 1,52 GB, swap ±470 MB di RAM ±0,5 GB), semua login/REST 504. Pulih setelah restart project.
- `supabase/realtime.sql`: trigger `_rt_messages`, `_rt_global`, `_rt_friend`, `_rt_trade`, `_rt_delivery` memanggil `realtime.send` (lewat `_rt_send`, gagal kirim tidak membatalkan transaksi) ke topik private `u:<id>` (event `msg`, `soc`, `claim`) dan `global` (event `g`). Pesan yang hanya ditandai dibaca tidak dikirim. Kebijakan `morph_rt_read` di `realtime.messages`: pemain login hanya bisa mendengar topiknya sendiri + `global`; tanpa kebijakan insert, jadi browser tidak bisa mengirim broadcast.
- `index.html` `Social.subRt`: 2 channel private (`u:<id>`, `global`) menggantikan 6 pendengar Postgres Changes; `sb.realtime.setAuth()` sebelum berlangganan.
- Tabel `messages`, `global_messages`, `friendships`, `trades`, `deliveries`, `chat_mutes` dikeluarkan dari publikasi `supabase_realtime`, jadi `realtime.list_changes` berhenti. Browser lama (belum dimuat ulang) tetap jalan lewat polling.

## v79 — 22 Des 2026 · hadiah misi mingguan kawin & clutch ditukar
- `WQ`: `pair` $1,000 + 1 → $2,000 + 2 reputasi, `clutch` $2,000 + 2 → $1,000 + 1 (keputusan pemilik game). Satu perkawinan leopard gecko (4–6 clutch), bearded dragon (3–4) & kura-kura (2–4) menghasilkan beberapa clutch, jadi 30 clutch lebih cepat dari 30 kawin untuk banyak pemain. Target tetap 30/30/6. Hadiah yang sudah diterima minggu ini tidak berubah.
- `scripts/test-weekly.cjs` disesuaikan (13 PASS).

## v78 — 22 Des 2026 · sifat line-bred dari tengah lebih pelan
- `lbChild`: sifat dengan nilai awal 44–55 (`spots`, `tone`, `btone`, `bord`, `bpat`) memakai simpangan baku 3 (`LB_SD_MID`), sifat lain tetap 6. Simulasi (pilih 2 bayi terbaik): Hypo/Okeetee 2 → 3 generasi, muncul di clutch pertama ±40% → ±5%; Light/Dark & Genetic Stripe/Tiger 2–4 → 3–7 generasi; Super Hypo, Bold, Sunglow, Extreme Reverse Okeetee ±2× lebih lama. Batas label tidak berubah.

## v77 (web) (2026-12-21) · header HP tidak melebihi kotak
- Layar ≤440px: label Space memakai `hdr_tubs_s` ("Space"), logo 26px, padding kotak lebih kecil; ≤370px logo 21px & angka 12,5px. `.stat b` tidak turun baris. Dites 360/393/412px, saldo sampai $1.234.567.

## v77 — 21 Des 2026 · harga bentuk super ball python
- `TV`: BEL 450→220, Super Banana 500→250, Super Fire 400→200, Ivory 280→150, Super Cinnamon / Super Black Pastel / 8-Ball 260→170, Super Enchi 260→200, Super Orange Dream 320→230 (±3–4× gen tunggal). Nilai rata-rata bayi per $1.000 untuk sepasang co-dominan dari toko turun dari 42–47 ke 30–32 (gen resesif 25).

## v76 (web) (2026-12-21) · papan peringkat HP & teks "+{n}"
- Papan peringkat kategori `top` di layar ≤640px: kolom Turn (`.rkturn`) disembunyikan, `.rkan` jadi kolom (gambar di atas nama), nama pemain `overflow-wrap:anywhere`. Sebelumnya tabel ±420px di layar 360px.
- `pn_more` (id & en) jadi fungsi; dulu string biasa berisi `{n}` sehingga tampil apa adanya di jendela "Yang baru".

## v76 (web) (2026-12-21) · Toko NPC: dua spesies berdampingan
- Tiap spesies dibungkus `section.mksp` di dalam grid `.mkspg` (`auto-fit, minmax(min(100%,430px),1fr)`): layar lebar 2 spesies per baris, HP tetap 1 kolom.

## v76 — 21 Des 2026 · toko NPC 2 hewan per spesies
- `MARKET_SIZE` 3 → 2. Save lama: `ensureMarket` mempertahankan 2 listing pertama yang masih sah per spesies (tidak diundi ulang). Teks Pasar & Panduan ikut diubah.

## v75 — 21 Des 2026 · harga & tiket toko mengikuti dunia nyata
- `TV` (nilai dasar): leopard gecko `lemonfrost` 110→215, `superlemonfrost` 190→330, `marble` 110→75, `murphy` 85→55; corn snake `cslava` 40→20, `csdilute` 28→15; axolotl `axleu` 6→4, `axmel` 6→4, `axalb` 9→5, `gfp` 10→5, `axcop` 13→8, `rfp` 15→8, `axaxa` 18→10.
- Harga bayi di toko (sebelum harga pasar): Lemon Frost $1.450→$2.500, Marble Eye $1.450→$1.100, Murphy $1.200→$900, Lava $500→$300, Dilute $400→$250, axolotl $50/$100–250 → $50/$100–150.
- Tiket undian toko: Murphy 4→6, corn Lava 3→5, Tessera 3→4, Dilute 3→6, axolotl GFP 5→7, Copper 5→4. Stok toko yang sedang berjalan tidak diundi ulang.
- Nilai hewan yang sudah dimiliki ikut berubah (dihitung dari `TV`).

## v74 (web) (2026-12-21) · Realtime lebih hemat (peringatan Disk IO Supabase)
- Pendengar `postgres_changes` per pemain 11 → 6: `messages` 2 (recipient/sender, event `*` = INSERT+UPDATE), `global_messages` 1 (event `*`), `friendships` hanya `addressee=eq.uid`, `trades` hanya `to_user=eq.uid` (dulu tanpa filter → dicek untuk semua pemain online), `deliveries` 1, `chat_mutes` dihapus (cukup polling).
- Polling cadangan: tiap 45 dtk hanya saat tab Teman/Global terbuka, selain itu 90 dtk.
- Tab tersembunyi > 2 menit: channel social & polling dijeda (`Social.pause`); saat terlihat lagi `Social.resume` berlangganan ulang dan memuat get_social, chat Global, mute, feedback, laporan, & chat DM yang sedang dibuka. Presence tetap jalan.
- Penyebab: statistik DB menunjukkan `realtime.list_changes` ±1,76 jt panggilan & ±4,7 jt penulisan WAL sejak 18 Nov.

## v74 (web) (2026-12-21) · panel Pilih bayi di HP tidak melebihi layar
- Layar ≤640px: kolom Nilai/ekor disembunyikan dan nilainya tampil di bawah nama (`.bvm`, "$25 / ekor"); `.qbars` C/W/B boleh turun baris; kolom Simpan selebar isinya. Sebelumnya tabel bayi axolotl ±411px di layar 360px sehingga kolom Simpan terpotong dan halaman ikut melebar.

## v74 (web) (2026-12-21) · Lampu UV untuk axolotl GFP/RFP
- Cahaya biasa: GFP/RFP tampil seperti morph dasar + semburat tipis, dengan lencana **GFP**/**RFP** di pojok kiri atas gambar (koleksi, pasar, chat, penetasan, Dex, profil).
- Tombol **💡 Lampu UV** di detail hewan & kartu hewan di chat: latar gelap, pendar penuh (mengikuti pigmen). Hanya tampilan, tidak disimpan.
- Galeri halaman depan tetap menampilkan versi UV.

## v74 (web) (2026-12-21) · pendar GFP/RFP axolotl mengikuti pigmen
- `axoLook`: `st.gk` = kuat pendar menurut morph dasar (Leucistic & albino 1, Copper .75, Axanthic .5, Wild Type .4, Melanoid .18; insang minimal .5). GFP + RFP: badan hijau, insang pink (`st.glow2`); dulu RFP menimpa GFP. `axo-foto.js`: campuran warna badan, kilau & halo memakai `st.gk`. Hanya gambar.

## v74 (web) (2026-12-21) · tag @nama di chat Global
- **Saran nama**: mengetik `@` di kolom chat Global memunculkan maks. 6 nama (online → yang baru chat → teman, tanpa diri sendiri), tersaring sesuai huruf; pilih dengan ketuk, ↑↓ + Enter/Tab, Esc menutup (Enter tidak mengirim saat daftar terbuka). Objek `Men`.
- **Tampilan**: `@nama` di pesan ditebalkan & bisa diklik ke profil (kalau namanya dikenal); pesan yang menyebut kamu atau membalas pesanmu berlatar kuning (`.bub.menhit`).
- **Pemberitahuan**: sebutan yang belum dilihat dicatat di `Global.men` (dicek di browser dari pesan realtime / `get_global_messages`; batas "sudah dilihat" per akun di localStorage `ml_gmen_<uid>`, jadi sebutan saat offline tetap muncul; pertama kali dipakai, sebutan lama tidak ditandai). Tab Global dapat tanda `@`, cuplikan PC "@ kamu disebut (n)", strip HP badge `@n`, bunyi + getar `msg`. Membuka chat Global menggulir & menyorot sebutan pertama lalu menghapus tandanya; ✕ di strip juga menghapusnya.
- Tanpa perubahan database / server.

## v74 — 21 Des 2026 · inbreeding versi realistis + umur maksimal
- **Server** (Edge Function `game` v74, `core.js` VERSION 74): `INB_SLUG` & `INB_DEAD` 0,4 → **0,6** (telur tidak subur & gagal menetas +0,6 × F; ±median data *lethal equivalents* mamalia kebun binatang). Clutch yang sudah ada ikut angka baru saat bertelur/menetas.
- **Umur maksimal hewan inbred**: `childAnc` memberi tanda `la` pada anak ber-F > 0 (dari telur yang dikeluarkan sejak v74); `maxAgeB(b,s)` = batas spesies × (1 − F/2) untuk hewan bertanda `la`. Hewan lama tidak berubah (tidak ada yang tiba-tiba mati). `ctAgeF` (poin umur Kontes Morph, 24 bulan terakhir sebelum batas umur) & label umur kontes memakai batas baru.
- **Web**: peringatan kawin sedarah, kotak 🧬 di detail hewan (menyebut umur maksimal kalau berlaku), dan panduan memakai angka baru.

## v73 (web) (2026-12-21) · profil memakai angka Morph Dex
- `get_profile` (migrasi `v73_profil_morph_dex`): statistik `morphs` kini dari `saves.rank->dex` (jumlah target Morph Dex, sama dengan leaderboard Morph Dex), bukan jumlah semua kunci `dex` (semua kombinasi yang pernah menetas, mis. 153 vs 31). Label kotak profil "Morph ditemukan"/"Morphs found" → "Morph Dex".

## v73 (web) (2026-12-21) · tombol Beli sejajar di Pasar Pemain
- `.card.pm` kini flex kolom; harga + tombol Beli/Batalkan dibungkus `.pmfoot` (`margin-top:auto`) sehingga selalu di dasar kartu dan sejajar antar kartu dalam satu baris, walau nama morph 2 baris / ada het / tombol "Lihat sifat" (`.lbv` tetap selebar isinya).

## v73 (web) (2026-12-21) · riwayat harga tidak terlihat pembeli
- `pmCard`: baris 📊 riwayat harga (median, rentang, termahal, jumlah terjual) kini hanya tampil di kartu jualan sendiri; pembeli tidak melihatnya. Form "Jual di Pasar Pemain" tetap menampilkannya untuk penjual.

## v73 (web) (2026-12-20) · hapus pesan sendiri (15 menit)
- **Database** (migrasi `v73_hapus_pesan_sendiri`, `social.sql`, `moderation.sql`): kolom `deleted_at` di `messages` & `global_messages` (check constraint isi pesan kini juga lolos kalau `deleted_at` terisi). Fungsi baru `delete_my_message(p_id)` & `delete_my_global_message(p_id)`: hanya pengirimnya, maks. 15 menit setelah dikirim (`delete_expired`), idempoten; isi, kartu hewan & kutipannya dikosongkan, `deleted_at = now()`, dan balasan yang mengutipnya jadi "pesan dihapus" (`reply_body = null`). `report_global_message` menolak pesan yang sudah dihapus (`msg_deleted`); laporan lama tetap menyimpan salinan isinya.
- **Web**: tombol 🗑️ di pesan sendiri yang belum 15 menit (chat Global & chat teman; klik sekali = "Yakin?" merah, klik lagi = hapus). Pesan terhapus tampil 🚫 *Pesan dihapus* tanpa tombol balas/lapor; cuplikan Global ikut. Realtime: event `UPDATE` di `messages` (penerima/pengirim) & `global_messages` → `Social.onUpd` / `Global.onUpd` (hanya menggambar ulang kalau `deleted_at` atau kutipan berubah, jadi tanda dibaca tidak memicu render).

## v73 (web) (2026-12-20) · nama panggilan di tab Kawinkan
- `snakeOpt`: pilihan jantan/betina menampilkan nama panggilan setelah kode (`BP-0001 “Si Kuning” — …`). Kartu pasangan (`vBreeding`): baris meta kini `nama panggilan (tebal) · kode · umur · berat`, sama seperti kartu Koleksi.

## v73 (web) (2026-12-20) · Blizzard tanpa flek gelap
- `gecko-foto.js`: `st.halus` kini juga untuk Blizzard (sebelumnya hanya Murphy Patternless). Bayangan foto di sela benjolan kulit badan samping tampak seperti bercak abu-abu/hitam di badan putih polos, terutama pada bayi; kini diredam seperti pada Murphy. Berlaku untuk semua kombinasi Blizzard (Blazing Blizzard, Diablo Blanco, dll.); Banana Blizzard sudah halus karena membawa Murphy.

## v73 (web) (2026-12-20) · tanda "Berteman" di profil
- Jendela profil pemain lain: tanda "✓ Berteman" kini `.tag.frok` (setinggi tombol Chat/Tutup, teks 14 px di tengah, latar hijau muda) menggantikan `.tag.g` kecil yang melar dengan teks menempel di atas.

## v73 (web) (2026-12-20) · warna Albino/Axanthic/Ivory/Ghost pada kombinasi Pewter
- `appearance()`: blok warna kombinasi bernama (Pewter, Silver Bullet, Sterling, Black Pewter, Silver Bullet Black Pastel) dipindah ke **sebelum** Ghost/Albino/Axanthic/Ivory. Dulu blok itu berjalan sesudahnya dan menimpa hasil Albino, jadi Black Pewter Albino (dicek pemain) tetap abu-abu dengan pola abu tua, hanya matanya merah. Kini gen tanpa pigmen bekerja di atas warna kombinasinya: versi Albino jadi kuning pucat dengan pola putih (`pewterLike` menggeser dasar sedikit ke kuning krem), Axanthic jadi abu, Ivory putih gading dengan garis punggung kuning, Ghost lebih pudar. Black Pewter/Pewter biasa tidak berubah. Hanya tampilan web, server tidak berubah.

## v73 (web) (2026-12-20) · perbaikan tombol pemain online & nama di chat Global
- Aturan umum `.linkbtn:hover:not(:disabled)` memberi `margin-left:auto`, jadi tombol "🟢 N pemain online", nama di daftar online, dan nama pengirim di chat Global melompat ke kanan saat disorot (berkedip, klik kadang tidak terhitung) dan nama pengirim tampil di tengah. Penggantinya kini juga berlaku untuk keadaan hover; nama pengirim rata kiri.
- `Presence.paint` hanya menggambar ulang kalau daftar pemain online berubah (`sig`), dan `paintOnl` memperbarui teks/daftar di tempat tanpa mengganti tombolnya.

## v73 (web) (2026-12-20) · pamer hewan di chat, pemain online, cuplikan chat Global, Global 200 pesan
- **Database** (migrasi `v73_chat_kartu_hewan_global200`, `social.sql`, `moderation.sql`): kolom `att jsonb` di `messages` & `global_messages` (kartu hewan; pesan dengan kartu boleh tanpa teks, check constraint disesuaikan). Fungsi baru `share_snake_global(p_snake, p_body)` (maks. 1 kartu/2 menit, 10 pesan/menit, `_chat_guard` tetap jalan) dan `share_snake_dm(p_to, p_snake, p_body)` (harus berteman, 30 pesan/menit, 10 kartu/menit). `_share_att` mengambil hewan dari `saves` pengirim dan menyimpan `_public_snake` (het tersembunyi dibuang) sebagai snapshot. `_global_trim()`: Global menyimpan **200** pesan (sebelumnya 50). `get_global_messages` kini `security definer` (tetap butuh login), 200 pesan, dan menambah `sale = {id, price}` untuk kartu yang hewannya sedang aktif di Pasar Pemain (lewat `market_escrow`). `report_global_message` menyalin `[📷 kartu hewan] …` untuk pesan kartu.
- **Web**: menu 📤 Bagikan → "Kirim ke chat Morph Lab" (komentar, Kirim ke Global, pilih teman + Kirim ke teman). `attCard`/`attView`: kartu di chat Global & teman (klik → detail hewan; Global: tombol Dijual → Pasar Pemain dengan pencarian kode lalu jendela beli; teman: "Ajak trade" membuka `openTradeBuilder(uid, sid)` dengan hewan itu terpilih). Balasan/notifikasi pesan kartu memakai "📷 kartu hewan".
- **Pemain online** (`Presence`; sempat bernama `Online` dan menimpa lapisan aksi server `Online` sehingga game macet di "Memuat game dari server…" ±10 menit, diperbaiki di commit berikutnya): Supabase Realtime Presence di channel `online` (kunci = id pemain, isi = username, tanpa opsi sembunyi). "🟢 N pemain online" di chat Global (ketuk → daftar nama/profil), titik hijau untuk teman online di tab Teman (diperbarui di tempat supaya ketikan chat tidak terganggu).
- **Cuplikan chat Global** (`Global.paintPeek`): `#gpeek` di panel kanan semua tab kecuali Global (3 pesan terakhir, jumlah pesan baru / pemain online, Buka chat). HP: `#gstrip` satu baris di atas Lanjut bulan hanya saat ada pesan baru (✕ = tandai dibaca).

## v73 (web) (2026-12-20) · tombol Profil saya di header & tab Teman
- Header (`renderAcct`): tombol akun dipisah jadi dua. `.pbtn` (ikon `user` + username) → `profile_me` (belum punya username → `pickname`); `.gear` (ikon ⚙️ + titik status simpan) → `settings`. HP: nama disembunyikan seperti sebelumnya, kedua tombol ringkas (`#acct{gap:4px}`), titik status di pojok ⚙️ supaya kotak Saldo & Space tidak terdesak.
- Tab Teman (`vTeman`): kartu `.mecard` di atas kolom kiri: nama, ⭐ level reputasi, jumlah teman (`me_friends`), tombol Profil saya. Tombol Profil saya di Pengaturan tetap ada.

## v73 (web) (2026-12-20) · gambar preview link baru
- `assets/og-image.jpg` (1200×630) dibuat ulang: 6 spesies termasuk bearded dragon, memakai gambar foto berlapis dari game (Ball python Banana Piebald, Leopard gecko Sunglow, Axolotl GFP Leucistic, Corn snake Snow, Bearded dragon Blood Red Hypo, Kura-kura Snow); daftar spesies ditambah Bearded dragon. Tata letak tetap (logo & teks di kiri, hewan di kanan). `og:image` dinaikkan ke `?v=3` supaya WhatsApp/Facebook mengambil gambar baru.

## v73 (web) (2026-12-20) · pesan batas email & cek salah ketik email
- **Batas email konfirmasi** (Supabase `over_email_send_rate_limit`, 429): `AUTH_ERR(m,code)` kini membedakannya dari "terlalu banyak percobaan": `e_mail_busy` (batas kirim email project penuh → coba lagi ±1 jam) atau `e_mail_wait` ("request this after N seconds" → tunggu N detik). Dipakai di daftar & lupa password. Latar: 20 Des 2026 beberapa pendaftar baru tertahan karena layanan email bawaan Supabase hanya 2 email/jam untuk seluruh project; solusi permanennya SMTP sendiri (di Dashboard).
- **Cek salah ketik domain email** (`emailFix`, `MAIL_DOM`, `lev`): daftar & lupa password menanyakan "Maksudmu …?" (jarak edit ≤1 untuk domain pendek, ≤2 untuk yang panjang, atau TLD .con/.cm/.cmo/… → .com) dengan tombol Ganti (`email_fix`, masuk `GATE_ACTS` & `FREE_ACTS`). Hanya sekali per alamat: tekan lagi = lanjut apa adanya.

## v73 (web) (2026-12-20) · badan corn snake & Murphy Patternless
- **Corn snake:** lengkungan tinggi di atas badan dihapus. Badan sekarang melengkung landai dari lilitan kiri, lewat di belakang lilitan tengah & kepala, menyambung jadi satu lengkungan ke belokan kanan. Titik 88–114 di `PQ` (`scripts/corn-lapisan.py`) tidak lagi dari foto; `CF_META` & semua lapisan `assets/corn/` dibuat ulang. Badan sedikit lebih pendek, jadi letak bercak dari bagian itu sampai ekor bergeser. Ular sedikit lebih besar di kartu.
- **Murphy Patternless** (termasuk Ember, Cyclone, Banana Blizzard): bayangan di sela benjolan kulit diredam di badan (`st.halus` di `gecko-foto.js`), karena di badan polos terlihat seperti flek hitam. Morph lain tidak berubah.

## v73 (web) (2026-12-18) · lantai bearded dragon dilihat dari atas
- Latar bearded dragon dilukis ulang dari sudut atas (`bd()` di `scripts/latar.py`), tanpa langit: sebelumnya ujung ekor menimpa langit. Pasir merah, kerikil, ranting, rumput kering; batu besar hanya di pinggir.
- Bayangan lantai lebih tebal & berpinggiran (`assets/bearded/bayang.webp`, `pb` di `bd-foto.js`). Hewan sedikit lebih kecil di kartu.

## v73 (web) (2026-12-18) · lantai ular dilihat dari atas
- Latar ball python & corn snake dilukis ulang dari sudut atas (`atas()` di `scripts/latar.py`), tanpa cakrawala & hutan kabur: kedua ular difoto dari atas, jadi di lantai miring tampak melayang. Ball: tanah hutan, serpihan kayu, daun, lumut. Corn: tanah, jarum pinus, daun kering.
- Bayangan lantai kedua ular lebih tebal & menempel di bawah badan (`assets/{ball,corn}/bayang.webp`, sekarang berpinggiran 120 px supaya tidak terpotong). Ular sedikit lebih kecil di kartu (`.93` tinggi kartu).

## v73 (web) (2026-12-18) · latar habitat di balik gambar hewan
- **Latar habitat per spesies** menggantikan gradasi gelap polos di semua gambar hewan (Koleksi, Pasar, Pesanan, Kawinkan, Inkubator, Kontes, Morph Dex, profil, detail, kartu bagikan): lantai hutan (ball), hutan pinus (cs), pasir & batu (leo), gurun merah (bd), dasar air (axo), tepi kolam (rs). Belakang kabur, tengah lebih terang, jadi hewan gelap (Black Night, Melanoid) kini terlihat.
- 3 variasi per spesies dari seed hewan. Gambar jadi di `assets/latar/{sp}{0-2}.webp` (640×296) dan `…b.webp` (1280×592, detail & kartu bagikan), total ±570 KB, hanya yang tampil yang diunduh. Dibuat `scripts/latar.py`.
- Dipasang lewat variabel CSS `--lt` (`ltUrl`, `ltv`, `ltA`, `ltS`); gradasi lama tetap jadi cadangan kalau gambar gagal dimuat. Kartu Morph Dex yang belum ditemukan tetap polos. `terrBg` & `TBG` (latar terrarium v69) dihapus.

## v73 (web) (2026-12-18) · tepi atas tempurung kura-kura
- Tepi atas (sisi jauh) tempurung dirapikan: takik di dekat kaki belakang & benjolan di tengah atas (tumpang tindih keping dari foto dasar) dihilangkan, lebar pinggiran berubah pelan, keping sisi itu dibagi ulang jadi hampir sama panjang (35 → 37 keping). `rapikan()` di `scripts/rs-lapisan.py`; nomor keping lama dipertahankan (`LAMA`) supaya corak keping lain tidak berubah. `TF_META` di `rs-foto.js` & lapisan `assets/turtle/` dibuat ulang.

## v73 (web) (2026-12-18) · bingkai kelangkaan, Morph Dex lengkap & suasana Inkubator
- **Bingkai kelangkaan** (`rrMap`, `RR`, kelas `.rr`/`.rr-top`/`.rr-q5`, `.rbadge`): hanya di Koleksi milik sendiri (`colResults` mengisi `RR` lalu mengosongkannya, jadi kartu di tempat lain tidak berubah). Emas #1–#3 = 3 hewan dengan `value()` tertinggi bila koleksi ≥ 10 ekor; toska "★5 Sempurna" = `qOf` terungkap & ketiga `qStars` = 5 (didahulukan dari emas). Kilau lewat tiap ±5 dtk (`rrshine`, mati bila Animasi Mati). Tampilan Daftar: garis 3 px di kiri baris.
- **Morph Dex lengkap** (`dexProg`, `FX.dexCheck` dipanggil tiap `render`, `FX.dexDone`): spesies yang baru lengkap (dari jalur apa pun) dirayakan sekali; yang sudah lengkap saat game dimuat tidak. Animasi Penuh: banner emas 5,2 dtk (`FX.banner(…,ms)`, kelas `.gold`) + konfeti 2×, menunggu ringkasan bulan tertutup (maks. ±10 dtk); Sedikit/Mati: toast `t_dex_done`. Suara `dexdone` (akor tiup C–F–G–C, tepuk tangan, kilau; `DUCK`, getar, `lift`). Tab Morph Dex: cincin emas & tanda 🏆 Lengkap!.
- **Suasana Inkubator**: bed suara lingkungan `inc` (kipas berdesir 17 Hz, dengung 100/300 Hz, klik relai termostat tiap 7–15 dtk, detik logam). `Snd.setAmbBase` dipanggil di `render` (Inkubator → `inc`); `ambSet(null)` kini kembali ke suara dasar tab, detail hewan tetap memakai habitat spesies.

## v73 (web) (2026-12-18) · suara kontes, suara bearded dragon & momen "ternyata…!"
- **Momen "ternyata…!"**: setelah Lanjut bulan, hewan line-bred yang umurnya tepat sama dengan `lbRevealAge` dan punya label (`lbLabels`, sama dengan catatan `l_lbreveal` di server) tampil paling atas di ringkasan bulan (`FX.recap(head,qs,rv)`, baris `.rlb` dengan gambar; maks. 2 baris + "+N lainnya"). Animasi Sedikit: satu baris di toast bulan. Suara baru `reveal` (desir naik + "ta-daa" + kilau, getar, musik `sparkle`); urutan suara bulan: jackpot/morph baru → bayi istimewa → `reveal` → menetas. Dihitung di browser, server tidak berubah.
- **Suara kontes**: `ct_enter` (cap + denting) menggantikan bunyi kawin saat `contest_enter`; `ct_pod` (denting tiap medali 3 → 2 → 1, tiupan pendek, tepuk tangan) menggantikan bunyi misi di podium hasil; `ct_win` (fanfare "ta-ta-ta-taaa" + tepuk tangan panjang) di jendela hasil mingguan untuk juara 1–3, musik tetap dicerahkan (`lift`). Bahan baru `Snd.brass` (gergaji + segitiga) & `Snd.claps` (ledakan derau pendek acak). Ketiganya punya `DUCK`; `ct_enter` & `ct_win` punya pola getar.
- **Suara khas bearded dragon** `sp_bd` (tarikan napas + desis berat yang lebih rendah dari desis ular). Sebelumnya `Snd.spec('bd')` diam karena `FX.sp_bd` belum ada.

## v73 (web) (2026-12-18) · kaki kiri kura-kura
- Dua kaki sisi kiri (jauh) ditambahkan di gambar kura-kura: keluar dari balik tepi tempurung, telapak depan di atas leher & telapak belakang di atas ekor, lebih kecil & lebih gelap. Dilukis di `scripts/rs-lapisan.py` (`KDJ`, `JDJ`, `KBJ`, `JBJ`); lapisan `assets/turtle/` dibuat ulang (±232 KB). Kode penggambar tidak berubah.

## v73 (web) (2026-12-18) · gerakan axolotl & kura-kura, buntut kura-kura
- **Gerakan di detail hewan untuk gambar dari foto** (`foto-gerak.js`, `cv._fx` jenis `warp`): sebagian gambar dibengkokkan per piksel di kanvas, jadi corak & bayangannya ikut bergerak. Axolotl: tiap tangkai insang berayun, bulunya beriak, sesekali mengibas (lapisan baru `assets/axolotl/alas.webp`, kulit di bawah insang). Kura-kura: leher memanjang/memendek, kepala menoleh, sesekali ditarik ke tempurung.
- Perbaikan: sejak gambar axolotl & kura-kura dari foto dipasang, badan keduanya juga berhenti bernapas di detail hewan (`FX.idle` dilewati kalau `cv._fx` kosong). Sekarang bernapas lagi.
- **Buntut kura-kura** dipindah ke garis tengah tempurung (sambungan keping tepi nomor 11); lapisan `assets/turtle/` dibuat ulang dengan ruang lebih di kiri.
- Di mesin uji ±1–3 ms per bingkai, 30 bingkai per detik. Dengan animasi dimatikan atau gambar cadangan, perilakunya seperti sebelumnya.

## v73 (2026-12-18) · tema kontes lengkap & gen tema harus terlihat
- **Tema kontes 50 → 116** (migrasi `v73_contest_all_themes`, juga di `contest.sql`): semua gen tunggal termasuk bentuk super jadi tema Kontes Morph (90 = 83 gen + 7 kombinasi bernama lama), semua sifat di `CT_LB` jadi tema Kontes Line-bred (26). Kombinasi bernama baru tidak ditambahkan (keputusan pemilik game). Undian tema tidak diubah.
- **Gen tertutup di Kontes Morph** (`CT_HIDE`, `ctHiddenBy`, alasan `ct_hidden`): gen tema yang tertutup gen lain di luar tema membuat hewan tidak bisa ikut. Ball python: BEL & Super Fire menutup semua gen warna & pola, Albino menutup Axanthic · gecko: Blizzard menutup Enigma, Murphy, Mack Snow, W&Y; Murphy menutup Enigma; Eclipse menutup Marble Eye · axolotl: Albino menutup Copper, Melanoid, Axanthic · kura-kura: Leucistic menutup Hypo, Caramel Pink, Charcoal, Golden Flame · corn: Palmetto menutup gen pola · bearded dragon: Zero & Witblits menutup Dunner. Daftar hewan di kontes menulis "Gen tema tertutup …" dengan nama penutupnya. Pendaftaran lama tetap sah.
- Edge Function `game` v73 (3 file sama persis dengan repo). E2E: tes tema, daftar kontes, server (handler) menolak `ct_hidden` — 514 PASS.

## v72 (web) (2026-12-18) · gambar kura-kura dari foto
- **Gambar kura-kura brazil dari foto berlapis** (`rs-foto.js`, `drawTurtleFoto`, tanda tangan sama dengan `drawTurtle`): tampak samping, kepala ke kanan. Garis tepi & susunan keping dari foto; kulit & bayangan digambar ulang. Lapisan di `assets/turtle/` (±205 KB), dibuat `scripts/rs-lapisan.py`. Warna tetap dari `rsLook`; corak tiap keping digambar kode dari seed. Cadangan tetap `drawTurtle`.
- Animasi kepala keluar-masuk di detail hewan hanya ada di gambar cadangan; pada gambar baru belum dibuat ulang (badannya juga tidak bernapas; diperbaiki di pembaruan berikutnya).
- Semua spesies kini memakai gambar dari foto.
- Di mesin uji ±19 ms per kartu (gambar lama 4 ms), ±112 ms untuk gambar besar (lama 41 ms).

## v72 (web) (2026-12-18) · mata Black Night melanistik
- Iris Black Night abu arang gelap dengan rona perunggu tipis di tepi pupil, kelopak ikut hitam (`st.eyeBn` di `leoLook`, digambar di `gfEye`). Pupil tetap terlihat, jadi beda dari Eclipse yang hitam polos. Eclipse, Marble Eye, dan albino tetap mengikuti gennya.

## v72 (web) (2026-12-18) · gambar axolotl dari foto, perbaikan gecko & bearded dragon
- **Gambar axolotl dari foto berlapis** (`axo-foto.js`, `drawAxoFoto`, tanda tangan sama dengan `drawAxo`): tampak samping, kepala ke kanan. Pose & garis tepi dari foto; kulit, sirip, insang, jari, dan dua kaki sisi jauh digambar ulang. Lapisan di `assets/axolotl/` (±93 KB), dibuat `scripts/axo-lapisan.py`. Warna tetap dari `axoLook` (gen & label line-bred); bintik, bercak Piebald, dan kilau digambar kode dari seed. Wild Type, Axanthic, MAC & Melanoid sedikit dicerahkan supaya terbaca di kartu gelap. Cadangan tetap `drawAxo`.
- Animasi insang bergoyang di detail hewan hanya ada di gambar cadangan; pada gambar baru belum dibuat ulang (badannya juga tidak bernapas; diperbaiki di pembaruan berikutnya).
- **Leopard gecko:** jempol kaki belakang kiri dibentuk ulang (dulu terpotong saat dipisahkan dari ekor, tersisa bulatan). **Black Night** hitam pekat: warna di `leoLook` digelapkan dan pencerahan di `gecko-foto.js` dihapus.
- **Bearded dragon:** cakar ditambahkan di dua jari kaki depan kiri & jempol kaki belakang kanan, dan cakar jari dalam kaki belakang kiri kini berwarna cakar.
- Di mesin uji ±22 ms per kartu axolotl (gambar lama 11 ms), ±137 ms untuk gambar besar (lama 36 ms).

## v72 (web) (2026-12-18) · judul planner lebih singkat
- Judul "Pasangan terbaik (1 generasi)" → "Pasangan terbaik" (EN "Best pairs"). Keterangan 1 generasi tetap ada di teks penjelasan planner.

## v72 (web) (2026-12-18) · gambar tab Kawinkan tajam
- Gambar kedua induk di tab Kawinkan memakai ukuran besar (640 px, 1280 px di layar retina) seperti detail hewan. Sebelumnya ukuran kartu (320 px) yang ditarik sampai ±650 px, jadi buram.

## v72 (2026-12-18) · empat gen baru corn snake
- **Empat gen baru corn snake:** Palmetto (co-dominan: `cshetpalm` = "Het Palmetto" yang sudah terlihat → `cspalm` = Palmetto), Cinder (`cscinder`), Sunkissed (`cssunk`), dan Dilute (`csdilute`), ketiganya resesif.
- **Kombinasi bernama:** Peppermint (Amel + Cinder), Blue (Anery + Dilute), Honey (Caramel + Sunkissed), Orchid (Lavender + Sunkissed), Shatter (Cinder + Sunkissed). Ditaruh di akhir `CS_COMBOS`, jadi nama kombinasi lama tidak berubah. Palmetto ditulis di belakang seperti gen pola ("Amel Palmetto"). Morph Dex corn snake 44 → **54** kartu.
- **Harga:** Het Palmetto $60, Palmetto $180, Cinder $26, Sunkissed $24, Dilute $28. Tiket toko 2, 4, 5, 3. Pesanan acak tidak meminta Palmetto dua salinan.
- Cinder & Palmetto menutup sifat line-bred seperti Anery/Charcoal; Het Palmetto & Sunkissed tidak.
- Gambar: warna di `cornLook` (dipakai gambar foto & cadangan); sadel Cinder bertepi gelombang, sadel Sunkissed membulat, Palmetto putih dengan bercak seukuran sisik.
- Save lama tetap berlaku: 60.000 genotipe corn snake acak (dan 8.000 tiap spesies lain) sama nama, sifat & harganya dengan v71. Simulasi ekonomi hampir sama dengan v71.
- Database: `_valid_snake` (4 lokus baru) & `_public_snake` (het Cinder, Sunkissed & Dilute disembunyikan), migrasi `v72_corn_genes`.

## v71 (web) (2026-12-18) · gambar corn snake dari foto
- **Gambar corn snake dari foto berlapis** (`corn-foto.js`, `drawCornFoto`, tanda tangan sama dengan `drawCorn`): pose dari foto, sisik & bayangan digambar ulang, peta badan empat halaman karena lilitannya bertumpuk. Lapisan di `assets/corn/` (±285 KB), dibuat `scripts/corn-lapisan.py`. Warna tetap dari `cornLook`; cadangan tetap `drawCorn`.
- Pola kepala menyambung dengan pola badan: bercak seperti sadel pada corn bersadel; Motley, Stripe & Tessera berlanjut sampai ke atas kepala dengan garis tipis di belakang mata.
- **Pola Tessera dibetulkan** (gambar foto & cadangan): pita gelap lebar, garis punggung terang beroutline di tengahnya (kadang terputus), mozaik hanya di sisi badan. Sebelumnya garis punggungnya gelap.
- Perbaikan Morph Dex: kartu Reverse Okeetee, Extreme Reverse Okeetee, Sunglow & Candy Cane digambar dengan Amel (batas putih); sebelumnya tanpa Amel (batas hitam).
- Di mesin uji 9 ms per kartu (gambar lama 9 ms), ±110 ms untuk gambar besar (lama 36 ms).

## v71 (2026-12-18) · lima gen baru & gambar ball python dari foto
- **Lima gen baru ball python:** Fire (`fire` → `superfire`), Orange Dream (`orangedream` → `superorangedream`), Leopard (`leopard`, dominan, tanpa bentuk super), Ghost (`ghost`, resesif), dan Black Pastel (alel 2 di lokus `cinnamon`).
- **Jenis lokus baru `co`**: co-dominan dengan dua alel mutan (`al`) dan tiga bentuk super (`sup`). Cinnamon/Black Pastel = `eightball` (8-Ball), Black Pastel ×2 = `superblackpastel`. Save lama tetap berlaku karena hanya berisi 0/1; dites 60.000 genotipe acak, nama, sifat & harganya sama dengan v70.
- **Kombinasi bernama:** 8-Ball, Firefly, Super Fly, Black Pewter, Black Bee, Honey Bee, Humble Bee; Silver Bullet juga dari 8-Ball / Super Black Pastel + Pastel. Morph Dex ball python 39 → **54** kartu.
- **Harga:** Fire $60 / $400, Black Pastel $55 / $260, 8-Ball $260, Orange Dream $75 / $320, Leopard $65, Ghost $220. Tiket toko 6, 6, 5, 5, 5. Simulasi 60 game: uang & rak hampir sama dengan v70.
- Super Fire menutup semua sifat line-bred seperti BEL; Black Pastel, Fire & Orange Dream termasuk gen warna (High Intensity). Pesanan Cinnamon/Black Pastel bisa dipenuhi 8-Ball.
- **Gambar ball python dari foto berlapis** (`ball-foto.js`, `drawSnakeFoto`): ular melingkar, pola mengikuti lilitan & sisik lewat peta badan dua halaman. Lapisan di `assets/ball/` (±300 KB), dibuat `scripts/ball-lapisan.py`. Cadangan tetap `drawSnake`. Di mesin uji 8–14 ms per kartu (gambar lama 14–20 ms).
- Database: `_valid_snake` (gen baru, alel 2 di `cinnamon`) & `_public_snake` (het Ghost disembunyikan), migrasi `v71_ball_genes`.

## v70 (web) (2026-12-17) · ekor Murphy Patternless putih
- Ekor Murphy Patternless kini polos pucat (sebelumnya kuning seperti badan), sesuai keterangan pemelihara & breeder: putih keabu-abuan, dan putih bersih kalau juga albino (termasuk Ember & Cyclone). Murphy + Tangerine tetap berekor oranye (Carrot Tail); Banana Blizzard tidak berubah. Diatur di `leoLook`, jadi gambar foto & gambar cadangan sama.

## v70 (web) (2026-12-17) · gambar bearded dragon dari foto
- **Gambar 2D bearded dragon dari foto berlapis** (`bd-foto.js`, `drawBeardieFoto`, tanda tangan sama dengan `drawBeardie`). Lapisan di `assets/bearded/` (±340 KB), dibuat `scripts/bd-lapisan.py`. Selain lapisan yang sama dengan gecko, ada siluet tanpa duri + kulit halus (Leatherback, American Smoothie, Silkback, Microscale), letak duri, posisi sepanjang kaki (belang kaki), dan cakar (bening di Hypo).
- Warna tetap dari `bdLook`, disesuaikan di `bfLook`; pola (bercak, Tiger, Genetic Stripe, Dunner, Wero, cincin ekor) digambar kode dari seed hewan.
- Perbaikan: tepi bawah perut & paha belakang bearded dragon dihaluskan (sebelumnya ada undakan kecil dan sisa bayangan).
- `GFT` diganti `FOTO` (satu pemuat per spesies, `fotoSp`): lapisan foto baru diunduh saat spesies itu pertama kali digambar. Cadangan tetap gambar kode lama.

## v70 (web) (2026-12-17) · bersih-bersih kode tak terpakai
- **Pose cadangan dihapus:** `poseOf` (selalu 0 sejak v69), `poseSide`, `snakePath` beserta pose lengkung C & melingkar di gambar ular, corn snake, gecko (gambar cadangan) & axolotl; parameter `p0` di `thumb()` & pemanggilnya.
- **Mode warna `flat`** (dulu untuk tekstur 3D) dihapus dari `colorAt`, `leoColor` & `cornColor`.
- **33 teks terjemahan tak terpakai** (ID & EN) dihapus: daftar fitur layar login lama (`gate_f1–4`, `gate_note`, `gate_title`) + CSS `.gate-f`, dialog bentrok akun/perangkat lama (`cf_*`, `ac_conflict`), teks login lama (`au_note`, `au_signup_h`, `au_sub`), musim kawin & syarat berat lama (`season_on/off`, `hdr_season`, `l_seasonend`, `r_fweight`, `r_mweight`), teks Pasar/Kawinkan versi panjang (`mk_adult_f/m`, `mk_baby_d`, `mk_sub`, `br_sub`), `l_cloud`, `t_cloudload`, `st_ev`, `tr_h`.
- Gambar tak terpakai dihapus: `assets/favicon.png` (ikon lama 64 px) & `assets/favicon-48.png` (bahan `favicon.ico`).
- Sisa kecil: `showAccount`, `sleep`; di `core.js` nama lama `POOL`/`MARKET_POOL` (Edge Function tidak di-deploy ulang untuk ini karena perilakunya sama; ikut terpasang di deploy server berikutnya).
- Gambar tidak berubah: 104 gambar (6 spesies, kecil/besar, dewasa/bayi) dibandingkan sebelum & sesudah, semuanya identik. E2E: tes 3D diganti tes gambar 2D — 509 PASS.

## v70 (web) (2026-12-17) · tampilan 3D dihapus
- **3D dihapus untuk semua spesies** (keputusan pemilik game): objek `B3` (WebGL), `rsShell3`, tombol 2D | 3D, gaya & teksnya, dan suara kecil hewan 3D (`cr_*`). `index.html` ±87 KB lebih kecil. Kode lamanya ada di riwayat git (commit `0ac9ebb`).
- Detail hewan, lihat bayi (`broodView`), dan kartu Morph Dex (`dexView`) selalu memakai gambar 2D + animasi `FX.idle`.
- Perbaikan: di Morph Dex, animasi 2D membuang label line-bred contoh hewan (mis. kartu Tangerine tampil Normal); kini labelnya dipertahankan (`s._lb`).

## v70 (web) (2026-12-17) · gambar leopard gecko dari foto
- **Gambar 2D gecko dari foto berlapis** (`gecko-foto.js`, `drawGeckoFoto`, tanda tangan sama dengan `drawGecko`): satu foto dasar dipisah jadi kulit (bayangan + tekstur), area (kaki, kepala, lubang telinga/hidung), mata, bayangan lantai, dan peta tubuh (posisi sepanjang badan + sudut dari punggung ke perut). Lapisan di `assets/gecko/` (±200 KB), dibuat `scripts/gecko-lapisan.py`.
- Warna tetap dari `leoLook` (gen + label), disesuaikan di `gfLook` (kuning Normal lebih kalem, Black Night sedikit lebih terang supaya terbaca di kartu). Bintik, cincin ekor, Jungle, Stripe, Reverse Stripe, Enigma & bercak Lemon Frost digambar kode dari seed hewan, jadi tiap gecko unik; aturan mata & gen penutup tidak berubah.
- Pemuatan (`GFT`): selama lapisan dimuat kartu gecko kosong lalu diganti; kalau gagal atau lebih dari 5 detik dipakai `drawGecko` lama, dan diganti lagi kalau lapisannya menyusul.
- Kecepatan di ukuran kartu setara gambar lama (petak pola mengikuti ukuran gambar). Kedip mata memakai bentuk elips (`E.ry`).
- Model 3D gecko tidak berubah.

## v70 (web) (2026-12-17) · judul sifat bearded dragon
- Judul sifat line-bred: "Merah (Red ↔ Blood Red)" → "Merah (Red → Blood Red)" (sifat satu arah, bukan dua arah); "Biru (Blue)" → "Biru (khusus Translucent)" (EN: "Red (Red → Blood Red)", "Blue (Translucent only)").

## v70 (web) (2026-12-17) · jenggot bearded dragon 3D lebih lebat
- `bdSpikes`: jenggot dari 2 baris jadi 5 baris (sisi rahang → bawah dagu) + 1 baris tengah tenggorokan, berselang-seling, + 3 baris pendek di bawah leher (`sB`, t .155–.2). Baris paling luar tetap panjang, baris bawah makin pendek (×.6 → ×.26). Ujung duri yang mengarah ke bawah dipotong supaya tidak menembus tanah.

## v70 (web) (2026-12-17) · bearded dragon 3D
- **Model 3D bearded dragon** (`B3`, mode `M.bd` di `buildLeo`): badan dari `bdRad`/`bdColor` (tekstur sama dengan kartu), berdiri lebih tinggi; kepala segitiga sendiri (lebar di rahang, menyempit ke moncong), mata kecil berpupil bulat (Translucent hitam pekat), kelopak berkedip, lubang telinga.
- Kaki lebih tebal & siku lebih rendah, jari pendek dengan cakar (`A.claw`, Hypo terang). Duri berbentuk kerucut (`bdSpikes`, mesh `M.xtra`): jenggot 2 baris di bawah rahang, gugus duri belakang kepala, pinggiran duri sisi badan 2 baris (Dunner tidak rapi), 2 baris duri kecil di punggung; Leatherback/American Smoothie lebih kecil, Microscale tanpa duri sisi, Silkback mulus & jenggot pendek. Sisik shader mengikuti `st.scale`.
- Tanpa jilat mata & tanpa suara ketuk (khas gecko). Juga tampil di pilih bayi & kartu Morph Dex. Model 3D spesies lain tidak berubah.
- E2E: tes 3D bearded dragon (4 kaki, cakar, duri; Silkback jauh lebih sedikit duri) — 529 PASS.

## v70 (2026-12-17) · spesies baru bearded dragon
- **Bearded dragon (`bd`, kode BD):** 7 gen — resesif Hypo, Translucent, Witblits, Zero, American Smoothie; co-dominan Leatherback (`bdleather`, 2 salinan = Silkback `bdsilk`); dominan Dunner. Kombinasi bernama Wero (Witblits + Zero) & Microscale (Leatherback + American Smoothie). Urutan nama `nameBd`: Dunner → Hypo → Translucent → sisik → pola.
- **Line-bred (`BD_KEYS` red/yel/bpat/blue, terlihat di umur 6 bulan):** Red 60+ / Blood Red 85+, Citrus 60+, Sandfire (Merah & Kuning 60+), Tiger 70+ / Genetic Stripe di bawah 30 (sumbu dua arah, tingkat `lbg_`), Blue 60+ (hanya Translucent). Penutup `bdCover`: Zero semua; Witblits & Dunner menutup pola. Bonus: label $15, Blood Red $30, Sandfire $50.
- **Biologi:** dewasa ♀ 18 / ♂ 12 bulan, ovulasi 70%, 3–4 clutch dari sekali kawin, 8–30 telur (berat betina), inkubasi 2 bulan, istirahat 4 bulan, simpan 2 bayi per clutch, umur 12 tahun, harga dasar $30.
- **Jenis kelamin ZZ/ZW + balik kelamin:** suhu inkubator 27–34 °C; embrio ZZ berbalik jadi betina dengan peluang `bdRev` (32 °C 20%, 33 °C 60%, 34 °C 100%). Betina hasil balik ditandai `s.zz` (tersembunyi, ikut pindah lewat Pasar Pemain/trade); clutch-nya (`c.zz`) semua ZZ. Catatan `l_zzhint` kalau clutch betina ZZ (≥4 bayi) menetas jantan semua.
- **Morph Dex +18** (total semua spesies 180), 9 tema kontes baru, Kontes Line-bred `CT_LB.bd`.
- **Database (migrasi `v70_bearded_dragon`):** `bd` diterima di `_valid_snake`, `market_listings`, `stud_listings`, `contest_themes`, `contests`, `get_market`, `get_studs`, `get_leaderboard`, `admin_ct_theme_add`, label riwayat harga `_market_list`; het resesif bd disembunyikan di `_public_snake`.
- **Tampilan:** gambar 2D `drawBeardie` (duri jenggot, duri sisi, kaki tebal; Leatherback/Silkback/Microscale/Translucent/Hypo/Zero/Wero/Dunner dan label warna/pola), latar pasir, suara gurun, panduan spesies, teks ID/EN, galeri halaman depan 6 spesies. Gambar 3D belum ada.
- E2E: 13 tes bearded dragon (nama & label, suhu, pasar, breeding, brood 34 °C, Dex 18, panduan, detail, Pasar Pemain, betina ZZ) — 528 PASS.

## v69 (web) (2026-12-17) · Lanjut bulan jadi bar di HP
- HP: `#fab` diganti dari tombol di tengah navigasi bawah menjadi bar selebar layar tepat di atas `#bnav` (`bottom: 58px + safe-area`); celah tengah navigasi bawah dihapus, `main` padding bawah 130px (keputusan pemilik game).
- E2E: tes posisi tombol disesuaikan (bar selebar layar, menempel di atas navigasi bawah) — 515 PASS.

## v69 (web) (2026-12-17) · tab Misi & catatan di HP, kartu rata
- HP (≤640px): `aside` (misi mingguan, misi pemula, catatan breeder) disembunyikan kecuali di tab baru `misi` ("Misi & catatan", label navigasi bawah "Misi"), yang ada paling atas di lembar Lainnya. Di layar lebar tab ini tidak ada; kalau layar dilebarkan saat di tab `misi`, kembali ke Koleksi.
- Kartu hewan (`.grid>.card.click`): kolom flex, baris meta/tag/harga didorong ke bawah supaya harga sejajar; kualitas C/W/B (`.qline .qbars`) satu baris, pips lebih kecil di grid 2 kolom HP.
- E2E: panel misi tersembunyi di tab lain & tampil di tab Misi (HP), layar lebar tanpa tab Misi (515 PASS).

## v69 (web) (2026-12-17) · UI HP lebih lega
- HP (≤640px): `#fab` (Lanjut bulan) dipindah ke tengah navigasi bawah (2 tab kiri, 3 kanan; `#bnav button:nth-child(2)` diberi celah 92px), menonjol sedikit di atas bar; `main` padding bawah 150→110px. Sebelumnya mengambang di kanan bawah dan menutupi kartu/harga.
- HP: grid Koleksi (`.colgrid`) 2 kolom dengan kartu lebih ringkas. Laptop tidak berubah.
- Kawinkan, Pasar (Toko NPC), Pesanan, Kontes: teks pembuka satu kalimat (`br_short`, `mk_short`, `ord_short`, `ct_sub` dipotong); penjelasan lengkap dilipat lewat `howTo()` di bawah "Cara kerja" (Kontes: "Aturan pendaftaran", `ct_rule`).
- E2E: tombol Lanjut bulan di tengah navigasi bawah HP, Koleksi 2 kolom, penjelasan Pesanan dilipat; tes syarat umur Kawinkan membaca teks lipatan (513 PASS).

## v69 (web) (2026-12-17) · axolotl Leucistic bersih, mulut 3D lebih kecil
- `axoLook`: Leucistic biasa (bukan Axanthic/Copper/Melanoid/albino) tanpa bintik gelap (`sp=null`, `spots=0`); bintik tetap untuk label Dirty Leucistic & Piebald.
- `buildAxo`: garis mulut hanya di muka depan moncong selebar jarak antar mata (`|x| < R0·AE.lat`, memudar lembut), sebelumnya memanjang dari moncong sampai dekat insang.

## v69 (web) (2026-12-17) · hanya pose bawaan
- `poseOf(seed,n)` kini selalu 0 (keputusan pemilik game: pose lain dianggap jelek) → semua spesies, 2D & 3D, memakai pose bawaan. Kode pose lain dibiarkan; rumus lama ada di komentar untuk mengaktifkannya lagi. `poseSide` (arah hadap) tetap bervariasi. Merayap 3D ular (pose S) tetap.
- Catatan Morph Dex tidak lagi menyebut pose.
- E2E: tes ular melingkar diganti tes "semua hewan pose bawaan" dan "ular tetap merayap" (510 PASS).

## v69 (web) (2026-12-10) · Morph Dex 3D, musik malam & sorakan
- Morph Dex: kartu yang ditemukan bisa diklik (`dex_view`, `dexView`) → gambar besar 2D/3D contoh hewan dewasa (pose bawaan `_p0`, label line-bred lewat `_lb`), tanggal ditemukan, nilai dasar. `genoOfTraits(tr,sp)` menyusun genotipe dari sifat terlihat (dicek untuk semua target Dex kelima spesies).
- Musik: suasana `night` (calm diganti pada jam 21–05 perangkat; lebih lambat, rendah, jarang) dan `bright` (±8 dtk setelah `level`, `quest`, `jackpot`, atau jendela hasil kontes juara 1–3 → kini juga berbunyi `quest`). `Snd.curMood()` memilih suasana per bar.
- E2E: Morph Dex genotipe contoh & tampilan 3D, pilihan suasana musik.

## v69 (web) (2026-12-10) · bayi 3D di Inkubator, suara hewan 3D, leher ular melingkar
- Inkubator: gambar bayi di daftar pilih bayi bisa diklik (`brood_view`, `broodView`) → tampilan besar 2D/3D bayi sebenarnya (seed bayi), nama, het, sifat line-bred & kualitas, bunyi menetas + suara habitat. Kunci 3D memakai `b<bid>_<idx>`.
- Suara hewan 3D saat diam (`B3.critter`): desis lirih tiap 2 julur lidah (ular), cicit gecko 18–40 dtk, gelembung axolotl 10–22 dtk, riak air kura-kura 9–18 dtk (`cr_hiss`, `cr_chirp`, `cr_bub`, `cr_lap`), lewat Efek suara.
- Ular 3D pose 1 (`fC`) = busur C yang sama dengan 2D. Pose melingkar: leher (22% badan) melanjutkan spiral terluar sambil naik ke atas gulungan (sebelumnya Bezier yang menekuk balik ke tengah, jari-jari belok < tebal badan).
- 2D: kepala corn snake lebih besar & membulat, mata berpupil + kilau, lubang hidung; kepala axolotl membulat (`AXO_W`) + garis senyum.
- Dicoba lalu dibatalkan atas keputusan pemilik game: merayap "mengikuti jejak kepala" untuk pose C & melingkar (terlihat patah/tidak wajar); merayap tetap membuka jadi gelombang S lalu kembali.
- E2E: suara hewan 3D, tampilan bayi 3D di Inkubator.

## v69 (web) (2026-12-07) · pose 2D ular & ekor gecko
- `snakePath` (ball python & corn snake 2D): pose 1 = busur lingkaran sungguhan (2,3 rad; sebelumnya sinus yang hampir lurus). Pose 2 = spiral Archimedes bulat & rapat (jarak lilitan 1,8·R0, sedikit melebar ×1,22), panjang busur sama dengan pose S (±1,5 lilitan), ekor di tengah, leher (16% badan) melintang di atas gulungan sehingga kepala bersandar di atasnya. `R0` kini dikirim ke `snakePath`.
- Gecko 2D pose 2: ekor melingkar dengan kelengkungan yang naik bertahap (sudut arah diintegrasikan, 2,7 rad) — sebelumnya langsung busur tajam. Pose lain tidak berubah. 3D tidak berubah.

## v69 (web) (2026-12-07) · suara lingkungan per spesies
- `Snd.ambBed(kind,c,dst)`: suara lingkungan dibangun per "bed" (derau berfilter + bunyi pendek acak terjadwal, `B.tick`), bisa dipakai `OfflineAudioContext`. Jenis: `def` (bawaan, sama seperti sebelumnya), `ball` hutan hujan + katak, `cs` hutan pinus + burung, `leo` gurun malam + jangkrik, `axo` akuarium + gelembung, `rs` air mengalir + percikan. Kerasnya disamakan (RMS ±0,014–0,018).
- `Snd.ambSet(kind)`: dipanggil `openSnake` (spesies) dan `modal()`/`closeModal()` (null); ditunda 250 ms supaya buka-ulang detail tidak memicu pergantian; pergantian crossfade ±1,5 dtk (`ambSwap`). Tetap lewat `this.ag` → ikut tombol & volume Suara lingkungan.
- E2E: keenam jenis suara lingkungan berbunyi tanpa error.

## v69 (web) (2026-12-06) · kura-kura brazil 3D, ular merayap di semua pose
- Red-eared slider 3D (`buildRs`), dipasang di `openSnake` (`['ball','cs','leo','axo','rs']`). Pose berjemur: plastron terangkat (`LIFT` .085), kaki depan & belakang menopang dengan telapak pipih + cakar (5/4), ekor pendek ke bawah.
- Tempurung atas (kubah + marginal, tepi depan lebih tinggi `FR` untuk bukaan leher) terpisah dari plastron datar (depan & belakang terpotong); jembatan kuning di kedua sisi (`BW` .55 rad); badan lunak kulit gelap (`M.rsBody`) mengisi bukaan depan/belakang. Normal mesh plastron/jembatan diarahkan manual (`mk` + `ref`).
- Tekstur tempurung 3D `rsShell3` (sambungan sisik, cincin tumbuh halus, marginal gelap bergaris kuning, flame sama dengan 2D); `rsShell` dipisah dari `drawTurtle` (2D tidak berubah). Morph berwarna normal digelapkan (`dk`).
- Leher S (`M.neck`): keluar rendah dari bukaan depan, naik, lalu mendatar; mulus dengan bayangan lipatan kulit di pangkal. Kepala superellipse, garis-garis kuning tipis, garis merah memanjang di belakang mata, iris berpalang gelap. Animasi: kepala menoleh, leher memanjang-memendek, kedip.
- Kamera awal kura-kura miring dari samping depan (`M.cam0`), juga untuk klik ganda.
- Ular: pose C & melingkar kini merayap seperti pose S — `blendPath` mencampur jalur lewat sudut arah (bukan posisi, jangkar di tengah) sehingga gulungan terbuka tanpa saling menembus; `M.crawlD` 6 dtk, `b` naik-turun halus, kembali tepat ke pose. Batas kamera ikut memuat bentuk S.
- E2E: kura-kura tampil 3D (tempurung atas & bawah, kaki, kepala menoleh); ular melingkar membuka jadi S saat merayap lalu kembali.

## v69 (web) (2026-12-06) · leopard gecko 3D diperbaiki
- Kepala gecko = mesh sendiri (badan mulai `ta` .17): segitiga dari atas, dahi naik, bawah rata, moncong agak runcing (`tipF` pangkat 2,6); UV keliling seperti badan dan tekstur dari rumus warna badan (`M.colF`) → bintik sampai moncong; bintil shader di kepala memudar di ujung moncong (`hsc` < −1).
- Mata `es` .62, `er` .2·R0. Kelopak: dua kubah (atas/bawah) di luar bola mata, bukaan almond, tepi tebal krem pucat, bagian luar menurun ke kulit; kedip = kelopak menutup (mesh dinamis `lid.gen(k)`), bukan bola mata dipipihkan. Lubang telinga.
- Kaki lebih besar (k 1,65/1,85·R0), lengan & jari ramping; lutut belakang ke belakang, telapak ke depan-samping. Tonjolan (tubercle) shader lebih kecil & rapat. Ekor pipih (`ry` .56).
- Jilat mata: lidah pipih lebar (`ribbon`, penampang elips gepeng, ujung membulat) mengikuti jalur Catmull-Rom (`crS`) dari mulut ke satu mata, sisi bergantian tiap ±7,5 detik; mata yang dijilat menutup. `M.pushOut` menjaga lidah di luar kepala dan merebahkannya mengikuti kulit.
- Axolotl: `B3.axoEye` y .21 (mata sedikit lebih tinggi).

## v69 (web) (2026-12-06) · axolotl 3D
- `buildAxo`: badan = tabung mulai di leher (`ta` .16), jalur & pose sama dengan `drawAxo`, warna dari `axoLook` (bintik bulat lembut & kilau iridofor di tekstur, Piebald/Dirty Leucistic, perut). Kepala = mesh sendiri (superellips: atas membulat, bawah rata; moncong U dari atas), tekstur tampak atas, garis senyum lewat atribut `aM`, lubang hidung; mata kecil di muka depan (titik permukaan dicari dengan berjalan dari dalam kepala; `B3.axoEye`).
- Insang: 3 tangkai per sisi + filamen (helper `tubeInto`, juga dipakai kaki gecko), satu mesh per sisi, bergoyang lewat `uMod`. Kaki: depan 4 jari, belakang 5 jari dengan lutut ke belakang dan telapak menghadap ke depan.
- Sirip punggung & bawah ekor: pita tegak dinamis, digambar tembus pandang (`uAl`, blend, normal dua sisi). Ekor meliuk pelan terus (`M.sway`) saat animasi penuh; badan, sirip & bayangan diperbarui.
- Latar & warna kosong per spesies (`M.bgc`, vignette biru). `bodyGeo` mendukung `M.fb` (perut dipipihkan) untuk dipakai nanti.

## v69 (web) (2026-12-06) · leopard gecko 3D
- `B3.build` kini 3 spesies. Gecko: jalur & pose sama dengan `drawGecko` (lurus / C / ekor melingkar), jari-jari `leoRad` (moncong lebar membulat), penampang pipih `ry(t)`, pusat penampang moncong ditahan (`M.yc`) supaya tidak turun ke tanah, badan sedikit terangkat oleh kaki; tekstur `leoColor(..., flat)` + perut; garis mulut, lubang hidung & telinga dilukis di tekstur; ujung moncong polos dan sisik memudar di sana (tekstur menguncup).
- `buildLeo`: 4 kaki (tabung Catmull-Rom bahu → siku terangkat → pergelangan → telapak) + 5 jari, tekstur kaki berbintik; mata `eyeMesh(..., uv2d)` dengan iris berbintik, pupil celah (Eclipse hitam penuh, Marble kilau); lidah merah muda pendek tidak bercabang (`M.tk`).
- Animasi gecko: berkedip (bola mata dipipihkan di sumbu tegak lewat matriks), menjilat, napas; tanpa merayap. Bayangan: elips telapak kaki (`M.ell`) menggantikan elips kepala.
- Shader sisik: kekuatan negatif = bintil tanpa lempeng perut; sisik memudar di `vUV.x < .05`.

## v69 (web) (2026-12-06) · sisik ular 3D menonjol
- Fragment shader (dengan `OES_standard_derivatives`): grid sisik selang-seling di ruang UV (`uSc` = baris sepanjang badan, kolom keliling, kekuatan; ball 120×40, corn 150×34), tinggi kubah cos·cos → normal dibelokkan lewat rangka kotangen (`dFdx/dFdy`), celah lebih gelap, warna per sisik ±4%; perut (|v−0,5| > 0,38) = lempeng lebar. Memudar dengan `fwidth` saat sisik < ±3 piksel. Tanpa ekstensi: sisik dilewati.
- Garis sisik yang dilukis di tekstur 3D dihapus (`colorAt(..., flat)` dan warna corn 3D); gambar 2D tidak berubah.

## v69 (web) (2026-12-06) · ular 3D merayap, bayangan bergerak
- Pose S: `M.mkC(w)` = jalur S dengan fase gelombang `w`; tiap 12 detik ±4 detik fase bertambah (amplop sinus) → gelombang berjalan ke arah ekor (merayap di tempat). Badan memakai buffer dinamis (`bodyGeo` mengisi `M.bP`/`M.bN`, `bufferSubData`) — dihitung ulang hanya saat merayap.
- Kepala mengikuti badan: `headFrame(M)` dari jalur saat ini, matriks kepala = geser + putar dari rangka awal, lalu dikali tolehan di leher.
- Bayangan dipindah dari tekstur lantai ke program shader kedua (`P2`, alfa per titik, blend, tanpa tulis depth): 2 lapis pita sepanjang badan + elips kepala 2 cincin, digeser sebanding tinggi titik; diperbarui tiap frame saat animasi penuh.

## v69 (web) (2026-12-06) · corn snake 3D
- `B3.build` dipakai bersama ball python & corn snake: bagian per spesies = ukuran & lebar badan, jalur S, fungsi warna tekstur, bentuk kepala (`K`: hl/hw/hh/jaw/tip/sn/dome), lukisan kepala, gaya mata. Corn: `cornLook` + `cornColor(..., flat)` untuk punggung & sisi, perut kotak-kotak (`hash3`, polos pada Diffused/Motley/Stripe), sisik halus; kepala mata tombak + pita lewat mata; mata ber-iris dengan pupil bulat (tekstur pada bola mata yang kutubnya menghadap ke luar).
- Tekstur badan diambil di sudut texel lalu dirata-rata 4 sudut (anti-alias murah) — tepi pola ball python 3D juga ikut lebih halus.
- Pose melingkar: radius tengah minimal 0,15 supaya ekor tidak tertekuk tajam. Ketuk 3D memutar `Snd.spec` sesuai spesies. Patch note memakai v 69.991 (69.100 akan terbaca sama dengan 69.1).

## v69 (web) (2026-12-03) · kembalikan suara ke bawaan, suara lingkungan nyala
- `SND_DEF` (satu sumber nilai bawaan), `Snd.isDef()`, `Snd.reset()` lewat `Snd.set` (musik/lingkungan mulai-berhenti ikut); tombol `snd_reset` di Pengaturan → Suara (nonaktif kalau sudah bawaan), juga di halaman gerbang (`FREE_ACTS`, `GATE_ACTS`).
- Bawaan `amb` = nyala. Pemain yang sudah punya `ml_snd` tersimpan tidak berubah.

## v69 (web) (2026-12-03) · pose bawaan di Pasar, Kontes & Pesanan
- `sThumbP(s)` = `thumb(..., p0)`: Toko NPC, Pasar Pemain (kartu & riwayat), Pejantan (kartu, riwayat, tabel peluang anak), Kontes (`ctImg`, pilih hewan, daftar pendaftar, podium, hasil), Pesanan (kartu biasa & pembeli besar). Koleksi & detail hewan tetap memakai pose dari seed.

## v69 (web) (2026-12-02) · ball python 3D di detail, gambar ball python v2
- `B3`: WebGL 1 langsung tanpa library, satu konteks dipakai ulang. Badan = tabung sepanjang jalur panjang-busur (pose dari `poseOf`: S / C / melingkar), tekstur keliling dari `colorAt(..., flat)`; kepala parametrik dengan tekstur tampak atas, mata, lidah dinamis; lantai = `terrBg` diulang bolak-balik + bayangan lembut.
- Animasi (napas di vertex shader, lidah, kepala menoleh lewat `uMod`, kamera bergoyang) hanya saat `FX.full()`; level Ringan/Mati tetap 3D tapi diam.
- Kontrol: seret = putar, cubit / Ctrl+wheel = zoom, klik ganda = reset, ketuk = `Snd.spec`. Di HP `touch-action: pan-y` (geser atas-bawah tetap menggulir).
- Tombol `.b3tog` (2D | 3D) di `.bigw`, pilihan di `localStorage` `ml_3d` (bawaan 3D). Tanpa WebGL atau saat konteks hilang: gambar 2D, tanpa tombol. Model di-cache per hewan (`B3.key`).
- `FX.grab` memakai kotak 3D bila gambar 2D disembunyikan.
- Gambar 2D ball python diganti versi 2 (`drawSnake` / `colorAt` lama dihapus): pola "alien head" (bercak samping berkubah dengan titik gelap, bercak punggung, tepi area gelap lebih hitam), resolusi melintang mengikuti lebar badan, bayangan bulat + kilau, sisik, kepala baru (head stamp, garis terang di atas mata, garis gelap lewat mata, mata di tepi kepala).

## v69 (web) (2026-12-02) · telur per spesies, variasi musik, jingle
- Ikon telur `.eggs.sp-*` di kartu clutch & efek retak `.hegg.sp-*` per spesies (axolotl: jeli melebur, `@keyframes jelly`).
- `Snd.VAR`: tiap 180 detik transposisi (0 / +2 / −3 / +5 semiton) & pola petik (acak / arpeggio / jarang).
- `Snd.jingle()` saat render pertama setelah `renderGate` (jalur efek suara, hanya kalau musik nyala), dengan `duck`.

## v69 (web) (2026-12-01) · Morph Dex tanpa variasi pose
- `thumb(..., p0)`: pose bawaan (0) untuk kartu Morph Dex, galeri halaman depan (`LP_GAL`) & login (`authGal`); hewan di koleksi tetap berpose sesuai seed.

## v69 (web) (2026-12-01) · latar terrarium, gambar retina, grafik, cincin Dex, musik depan
- `terrBg(sp, seed, W, H)` (cache `TBG`, JPEG): kulit kayu (ball, cs), pasir & batu (leo), air, kerikil & pantulan (axo), kolam & batu (rs); dipakai di detail hewan (`FX.idle` memindahkan latar ke pembungkus) dan kartu bagikan.
- `TH_Q`: di layar ≥ 1,5 dpr, gambar detail 2× dan kartu 1,25×.
- `stChart`: garis tergambar (`pathLength`), area kekayaan, ringkasan `.stsum`, warna event per jenis + legenda.
- Morph Dex: cincin progres spesies & total (`.dexring`).
- Musik suasana `intro` di halaman depan & login, tombol bisu di header gerbang (juga di HP).

## v69 (web) (2026-12-01) · gambar hewan: umur, pose, gerak; suara sosial
- `thumb(..., juv, anim)`: `juvOf` (bayi < 30% umur dewasa, remaja < 70%) menggambar hewan lebih kecil, lebih cerah & jenuh, kepala/mata lebih besar (ular, corn, gecko, axolotl).
- Pose dari seed (`poseOf`): ular & corn gelombang / lengkung C / melingkar (`snakePath`), gecko lurus / melengkung / ekor melingkar, axolotl lurus / melengkung / miring.
- `FX.idle` di detail hewan: lidah (ular & corn), kedip (gecko), insang bergoyang (axolotl, `cv._fx.draw`), kepala keluar-masuk di belakang cangkang (kura-kura), badan bernapas; hanya Animasi Penuh.
- Suara `msg` / `friend` / `trade` dari perubahan `Social.data`, `coin` saat kiriman diklaim; chat Global tanpa suara.

## v69 (web) (2026-12-01) · Panduan
- `guide_play` (ID & EN): kotak `.gnew` "Baru di v69" + tombol catatan pembaruan; ringkasan bulan & tombol HP (bagian 2); kartu clutch, suhu − / +, bar line-bred & ⭐ (bagian 4); rincian misi mingguan (bagian 8); bagian 10 baru Tampilan, suara & animasi.
- `guide_contest`: bar C/W/B (P/C/B), podium di Hasil lengkap.

## v69 (web) (2026-12-01) · suara spesies, suasana musik, suara lingkungan
- `Snd.FX`: `sp_ball` / `sp_cs` / `sp_leo` / `sp_axo` / `sp_rs` (detail hewan, `Snd.spec`) dan `jackpot` (morph baru menetas, atau bayi ≥ 2× nilai induk termahal, `bigBaby`).
- Musik dua suasana `MOODS` (`calm` 8 detik/bar; `up` 4 detik/bar + hi-hat) dipilih dari tab; `sparkle` setelah morph baru; `duck` mengecilkan jalur musik & lingkungan (`db`) saat efek penting.
- Suara lingkungan (`ambStart`: hujan berulang + LFO, dengung 100/200 Hz, jangkrik acak), pilihan `clk` (suara klik), `vib` (getar, hanya perangkat sentuh).
- `#view.fxview` saat pindah tab; `SKEL()` menggantikan teks "Memuat…" (12 tempat).

## v69 (web) (2026-12-01) · animasi terjual, podium, hati, denyut tab
- `FX.grab`/`FX.sold`: gambar hewan (kartu, baris daftar, atau detail) terbang ke Saldo + koin (Web Animations); pesanan memakai cap `fx_shipped`.
- Podium juara 1–3 di `ctList` (hasil akhir), naik bergantian & medali jatuh, fanfare.
- `FX.heart` setelah `pair` / `stud_book`; angka tab Inkubator `.fxbump` saat bertambah (tahan render ulang), kartu clutch baru `.fxpop`.

## v69 (web) (2026-12-01) · musik nyala
- `Snd.cfg.mus` bawaan `true`: musik mulai saat interaksi pertama. Pemain yang sudah pernah mengubah pengaturan suara tetap memakai pilihannya.

## v69 (web) (2026-12-01) · animasi tambahan
- `FX.recap`: ringkasan Lanjut bulan (kejadian `head` + misi, masuk bergantian, hilang sendiri); `FX.banner`: morph baru (dari aksi selain Lanjut bulan) & naik level; `FX.confetti` saat misi selesai / naik level; `FX.bars` bar misi terisi dari nilai sebelumnya.
- Telur retak di brood baru (`.fxcrack`, `.hegg`), kartu Morph Dex baru berputar (`.fxflip`, `data-dex`).
- Tingkat animasi `FX.lvl()` (Penuh / Sedikit / Mati, `localStorage` `ml_anim`, bawaan mengikuti `prefers-reduced-motion`) lewat kelas `html.anim-lite` / `html.anim-off`; efek besar tidak tampil selama tutorial; membuka jendela menutup ringkasan & banner.

## v69 (web) (2026-12-01) · suara & musik
- Modul `Snd` (Web Audio, tanpa file): efek suara sintetis (`tick`, `pair`, `laid`, `hatch`, `coin`, `buy`, `quest`, `level`, `morph`, `err`, `adv`) dan musik ambient generatif (4 akor 8 detik + nada petik pentatonik acak + gema konvolusi).
- `Snd.after` memilih satu suara utama per aksi (Lanjut bulan: whoosh + kejadian terpenting); error memutar `err`.
- AudioContext dibuat saat interaksi pertama; berhenti saat tab disembunyikan. Pengaturan → Suara (nyala/mati & volume, `localStorage` `ml_snd`), musik mati secara bawaan; tombol bisu di header desktop.

## v69 (web) (2026-12-01) · Google
- Favicon untuk Google: `favicon.ico` (16/32/48) di root + `assets/favicon-96.png` & `assets/favicon-192.png` (kelipatan 48 px), dari ikon apple-touch tanpa latar.
- Data terstruktur `WebSite` (JSON-LD) supaya Google menampilkan nama situs "Morph Lab".
- Kalimat pembuka halaman depan (`gate_sub`, dipakai Google sebagai cuplikan) tidak lagi diakhiri ajakan masuk/daftar.

## v69 (web) (2026-12-01) · Masuk / Daftar
- `showAuth`: modal dua sisi (`.mauth`): panel gambar (galeri `LP_GAL` berganti tiap 3,2 detik, logo mata SVG `AUTH_EYE` berkedip & pupil mengikuti kursor, 3 poin) + form; HP layar penuh dengan strip gambar.
- Tab Masuk | Daftar dengan penanda bergeser; ganti tab lewat `authMode` tanpa menggambar ulang (isian tetap, kolom username `inert` saat Masuk).
- Cek langsung `authCheck` (username 3–20 karakter & huruf/angka/_, password ≥ 6); `authShake` saat error; tombol `busy` dengan putaran loading.
- Label "Verifikasi keamanan" di kotak Turnstile; "Lupa password?" jadi link; Batal jadi ✕.
- Tutorial langkah sambutan menampilkan dua ular awal (`.tutpair`).

## v69 (web) (2026-12-01) · animasi & ikon
- `FX`: saldo beranimasi + label +$/−$ (`FX.bal`, tahan terhadap render ulang), hewan baru `.fxpop`, brood baru `.fxhatch`, telur `soon` bergoyang, toast membesar; semua mati dengan `prefers-reduced-motion`.
- Set ikon garis `IC_P` (60 ikon) + peta emoji `IC_E`; MutationObserver mengganti emoji di awal teks tombol/judul/tag/chip/label (`FX.SEL`), emoji di dalam kalimat tetap.
- HP: toast dinaikkan di atas navigasi bawah.

## v69 (web) (2026-12-01) · panel samping & bar kualitas
- `qMini`: bintang kualitas jadi 3 bar berlabel (huruf pertama Corak/Warna/Bentuk, 5 kotak); di kartu tersusun 3 baris, di daftar/tabel satu baris; teks lengkap di `title`.
- Misi mingguan ringkas: rincian hadiah & bonus dibuka lewat judul (`wq_tog`, disimpan di `localStorage` `ml_ui_wq`).
- Misi pemula dilipat jadi satu baris setelah 3 misi selesai kecuali pemain membukanya (`qp_tog`, `ml_ui_qp`).
- Header tetap "Turn dimainkan" (tanggal game tidak dikembalikan; keputusan 19 Nov).

## v69 (web) (2026-12-01) · Inkubator
- Ringkasan (kelompok bayi, clutch & telur, telur menetas bulan depan, betina bunting); penjelasan `inc_sub` dilipat di `<details>`.
- Clutch sebagai kartu (`clutchCard`), urut `hatchIn`: ikon telur subur/slug (maks. 30 + "+N"), bar progres, label Menetas bulan depan.
- Pengatur suhu − / + (`temp_step` → aksi `incubate`) dengan bar ♀/♂ (`sexBar`); dropdown `select[data-temp]` diganti `[data-tempctl]` (tutorial ikut).
- Betina bunting sebagai baris ringkas; tampilan kosong dengan tombol Ke Kawinkan.
- Pilih bayi: sifat line-bred sebagai bar (`lbBars`), tanda ⭐ Nilai tertinggi; di HP kolom Jumlah diganti "×N".
- Perbaikan: `main` di layar ≤920 px memakai `minmax(0,1fr)` supaya tabel lebar tidak melebarkan halaman.

## v69 (web) (2026-12-01) · tampilan HP
- Layar ≤640 px: header satu baris (logo kecil, Saldo, Space, ⚙️; kotak Turn & nama akun disembunyikan), header menempel di atas.
- Navigasi bawah `#bnav`: Koleksi, Kawinkan, Inkubator, Pasar + Lainnya (lembar pilihan tab lain, angka merah untuk chat/tawaran baru); `#tabs` disembunyikan di HP.
- Tombol Lanjut bulan mengambang `#fab` dengan perkiraan saldo bulan depan; tutorial menyorot tombol yang terlihat.
- Filter Koleksi dilipat di tombol ⚙️ Filter (jumlah filter aktif), termasuk urutan & Kartu/Daftar.
- Semua layar: chip aktif tetap kuning saat disorot kursor.

## v69 (2026-12-01)
**Misi mingguan**
- `core.js`: 3 misi tetap untuk semua pemain (`WQ`), direset tiap Senin 00.00 WIB (`wqWeek`, sama dengan minggu kontes). Progres di `S.wq = {w, p, d}`:
  - `pair` 30: perkawinan yang bertahan sampai Lanjut bulan (dihitung di langkah ovulasi `advance`, termasuk pejantan sewaan; pasangkan lalu batalkan tidak dihitung). $1,000 + 1 reputasi.
  - `clutch` 30: clutch yang menetas dengan minimal 1 bayi hidup. $2,000 + 2 reputasi.
  - `order` 6: pesanan dipenuhi, pembeli besar dihitung 2. $3,000 + 3 reputasi.
  - Bonus selesai semua +2 reputasi. Hadiah otomatis sekali per minggu (`checkWeekly`), catatan `l_wq` / `l_wq_all`, dikirim lewat `quests` (`w_pair`, `w_clutch`, `w_order`, `w_all`).
  - Target dari simulasi bot (60 game × 600 bulan): breeder kecil ±50 bulan game untuk 30 kawin, ±90 untuk 30 clutch, ±90–100 untuk 6 pesanan.
- Web: panel 🗓️ Misi mingguan di atas Misi pemula (progres, hadiah, sisa waktu, bonus), notifikasi, poin di Panduan → Cara bermain (ID & EN).
- Edge Function `game` v69 (hanya `core.js` berubah). Tanpa perubahan database.

## v68 (web) (2026-12-01) · kartu bagikan
- Kartu **Bagikan hewan** (`Share`): tombol 📤 di detail hewan membuat PNG 1080×1080 di browser (canvas): logo, spesies & kode, gambar hewan, kelamin + nama (nama panggilan + nama morph), het (maks. 2 baris), chip label line-bred, bintang kualitas (kalau sudah terlihat), nilai · umur · berat, breeder + medali kontes (`get_profile`), dan `morphlab.my.id`. Gambar hewan mengecil kalau teksnya panjang. Warna kartu tetap (tidak ikut tema).
- Bagikan lewat Web Share API (file) di perangkat yang mendukung, unduh PNG, atau salin link. Teks `sh_*` (ID & EN).

## v68 (server) (2026-12-01)
- Medali kontes di profil: `get_profile` (`social.sql`, migrasi `v68_profile_medals`) menambah `stats.medals = {g, s, b}`, jumlah juara 1/2/3 dari `contest_entries` di kontes berstatus `closed`. Profil menampilkannya di bawah reputasi (`pf_medals`, ID & EN), juga saat semuanya 0.

## v68 (web) (2026-12-01)
- Verifikasi keamanan Cloudflare Turnstile (`Captcha`) di form Masuk, Daftar & Lupa password. Aktif kalau `config.js` punya `turnstileSiteKey` (kunci publik); token dikirim sebagai `captchaToken` ke `signInWithPassword`, `signUp`, dan `resetPasswordForEmail`, lalu widget di-reset (token sekali pakai). Tanpa token, tombol ditolak di browser (`e_captcha`); gagal memuat (`e_captcha_load`) dan ditolak Supabase (`e_captcha_fail`), ID & EN.
- Supabase Auth baru memeriksa token setelah CAPTCHA dinyalakan di Dashboard (Authentication → Attack Protection, provider Turnstile, Secret Key). Urutan wajib: web dulu, baru Dashboard.

## v68 (2026-11-30)
**Keamanan: batas kecepatan aksi**
- Tabel baru `action_rate` (RLS aktif, tanpa akses pemain) dan fungsi `_rate_hit(p_user)` (`schema.sql`, migrasi `v68_action_rate`, hanya `service_role`): jendela tetap per menit, jam, dan hari. Hasil 0 = boleh, angka > 0 = detik tunggu.
- Edge Function `game` memanggil `db.rate(uid)` sebelum setiap aksi (`handler.js`); kalau melewati 60 aksi/menit, 1.000/jam, atau 5.000/hari, aksi ditolak dengan `rate_limited` + `wait` (detik). Pemain paling aktif saat ini ±150 aksi/hari. Aksi yang ditolak tetap dihitung.
- Browser: pesan `e_rate_limited` (ID & EN).
- Catatan: batas ini per akun dan menghentikan script/bot pada satu akun; panggilan yang ditolak tetap dihitung sebagai pemanggilan Edge Function.

## v67 (web) (2026-11-30)
- Domain sendiri `morphlab.my.id` (file `CNAME`, DNS di IDCloudHost). Halaman depan (`vLanding`, menggantikan kartu sambutan untuk pengunjung yang belum masuk): hero dengan tombol Daftar gratis / Masuk, galeri satu morph per spesies (`LP_GAL`, gambar dari `thumb`), 4 fitur, 3 langkah cara main, ajakan daftar. Meta tag `description`, `canonical`, Open Graph & Twitter card dengan gambar `assets/og-image.jpg` (1200×630). Teks preview link, gambar, dan deskripsi pencarian dalam bahasa Inggris (`og:locale` en_US, alternatif id_ID).
- Pilih bayi: `broodGroups` ikut memisah kelompok berdasarkan bintang kualitas yang sudah terlihat (`qRevealed`; saat menetas hanya axolotl) dan menampilkan `qMini` di tiap baris. Kelompok morph & kelamin yang sama diurutkan dari jumlah bintang tertinggi.
- Tab Panduan (`tab_panduan` "Panduan spesies" → "Panduan" / "Guide"): chip baru 📖 Cara bermain (`guide_play`, 9 bagian: awal, waktu & biaya bulanan, kawin, inkubator & brood, genetika, menjual, membeli & rak, reputasi/Dex/kontes, teman & fitur lain) dan 🏆 Kontes & Kualitas (`guide_contest`, 6 bagian dengan tabel kartu nilai & hadiah) di depan chip spesies. `GUIDESP` bawaan `'play'`. Tombol 📖 Cara kerja kontes di tab Kontes (aksi `guide_go`). Teks ID & EN.
- Jendela hasil kontes (`ctResultsCheck`): muncul sekali per minggu per perangkat (`localStorage` `ml_ctseen_<user>`) kalau pemain ikut kontes minggu terakhir yang ditutup; menunggu jendela lain/tutorial tertutup. Dipicu saat login (`get_contests` menggantikan `contest_tick`) dan setelah kiriman hadiah kontes diklaim.
- Bintang kualitas: `qMini`/`qLine` di kartu & daftar Koleksi, filter `colqm` (minimal satu nilai ≥ ★N) dan urutan `qual` (jumlah bintang yang terlihat; belum terlihat paling akhir), tabel Kualitas induk (`qPlan`) di Kawinkan, bintang induk di pasangan terbaik planner. Tidak ada perkiraan bintang anak (sama seperti line-bred).
- Migrasi `v67_contest_cron` (tanpa deploy Edge Function): pg_cron dinyalakan dan job `morphlab-contest-tick` menjalankan `_ct_tick` tiap 5 menit pada Senin 00.00–00.55 WIB (`*/5 17 * * 0` UTC), jadi kontes ditutup & hadiah dikirim tepat waktu walau tidak ada pemain online. `_contest_peek` mengunci hewan sampai 10 menit setelah kontes berakhir (sebelumnya tepat saat berakhir), menutup celah hewan dijual/di-trade/mati setelah 00.00 sebelum penutupan berjalan (pendaftarannya akan gugur).
## v67 (2026-11-30)
**Kontes mingguan & nilai kualitas hewan**
- Nilai kualitas `s.q = [corak, warna, bentuk]` (0–100) untuk semua spesies: anak = rata-rata kedua induk + acak normal SD 6 (`qChild`, sama seperti line-bred), nilai awal 0–15 (`qInit`) untuk ular awal, hewan toko, dan hewan/bayi brood lama (`addQ` saat `init` dan di setiap aksi). Ikut ke telur (`c.q`), brood, hewan menetas, snapshot jantan (`snap`), dan `_public_snake`. Tampil ★1–5 (`Q_TIERS` 20/40/60/85) setelah `Q_REVEAL_SP` (gecko 6, ball/corn/kura-kura 12, axolotl 0). Tidak memengaruhi harga & gambar.
- Kontes (`contest.sql`, baru): 4 kontes per minggu waktu nyata (2 Morph + 2 Line-bred, beda spesies), minggu mulai Senin 00.00 WIB. Pergantian "malas" `_ct_tick` (tutup → peringkat → hadiah lewat `deliveries` → pilih tema). Pemilihan tema: antrean admin, lalu undian berbobot (Line-bred dulu), tanpa spesies dobel, tema 6 minggu terakhir dilewati. 41 tema awal.
- Skor dihitung server (`contestCheck`, `contestScore`): Kontes Morph = Corak 30 + Warna 30 + Bentuk 15 + silsilah 10 × maks(0, 1 − 2F) + breeding sendiri 10 + umur 5 (dibulatkan 0,1). Kontes Line-bred = nilai sifat (`CT_LB`: sifat, arah, gen wajib/dilarang), seri → total kartu Morph, lalu waktu daftar. Skor dikunci saat mendaftar.
- Aksi baru `contest_enter` (tema dari `_contest_peek`, data tema dari browser dibuang) dan `contest_cancel`. Hewan terdaftar dikunci (`s.ct = {cid, e}`, `ctLocked`): ditolak `ct_locked` untuk jual cepat, iklan, aksi sekaligus, Pasar Pemain, dan pesanan; `_tradeable` menolak trade. Kunci lepas saat kontes berakhir, diganti, atau dibatalkan. Pendaftaran yang hewannya hilang dari save gugur (`_ct_sweep`); satu seed hanya sekali per kontes (`ct_dup_animal`).
- Hadiah (`CT_PRIZE`): juara 1 $5,000 +5 reputasi, juara 2 $3,000 +3, juara 3 $1,000 +2, peserta lain +1. Kolom baru `deliveries.rep` + `_add_rep`, diklaim oleh `claim_deliveries`. Mulai ulang akun membuang pendaftaran yang berjalan (`_contest_reset`).
- Tampilan: tab 🏆 Kontes (kartu kontes, pendaftar terbaru, pemenang 3 minggu terakhir, hasil lengkap), jendela daftar dengan perkiraan skor & peringatan sisa umur, tombol Batalkan pendaftaran, bagian 🏅 Kualitas di detail hewan, tanda 🏆 Ikut kontes, chip 🏆 Kontes di tab Admin (ganti tema, antrean, tambah tema, matikan/aktifkan). Teks ID & EN.
## v66 (2026-11-29)
- `SPECIES.cs.brood` 3 → 2: corn snake simpan maks. 2 bayi per clutch (keputusan pemilik game). Brood corn yang belum dipilih saat update juga memakai batas baru (dicek saat aksi `brood`). Teks Kawinkan & Panduan corn diperbarui.
## v65 (server) (2026-11-29)
- Perbaikan privasi (migrasi `v65_hide_rs_hets`, tanpa deploy Edge Function): `_public_snake` sekarang juga menyembunyikan gen resesif kura-kura brazil yang tidak tampil (`realb`, `recar`, `rehyp`, `rechar`, `releu` → `[0, 0]`). Sejak v60 genotipe aslinya ikut terkirim di trade, profil, dan Pasar Pemain. `s.hp` (het yang diketahui pemilik) tetap dikirim seperti spesies lain. Belum ada jualan atau penawaran pejantan kura-kura di database, jadi tidak ada data lama yang perlu diperbaiki.
## v65 (2026-11-29)
**Spesies baru: corn snake (`cs`)**
- `SPECIES.cs`: kode CS, dewasa ♀ 24 / ♂ 18 bulan, umur maks. 252 bulan (21 tahun), ovulasi ±70%, bertelur 1 bulan setelah kawin, 6–24 telur (`8 + (berat − 400)/40 ± 3`), 1–2 clutch dari sekali kawin (clutch kedua kalau berat setelah bertelur ≥ 330 g), inkubasi 2 bulan, istirahat 6 bulan, `temp: null` (50:50), brood simpan maks. 3. Harga dasar 10 (spesies murah), gen termahal Tessera & Ultramel 45, Lava 40, Lavender 35.
- Gen (`CS_LOCI`): resesif Anery, Charcoal, Caramel, Hypo, Lava, Lavender, Diffused; dominan Tessera; dua lokus tipe baru `'ra'` (resesif dengan dua alel mutan): `csamel` = Amel/Ultra (`al: [csamel, csultra]`, campuran = `csultramel` Ultramel) dan `csmotley` = Motley/Stripe (campuran tampil Motley).
- Het lokus `'ra'` dicatat per alel (`s.hp.csamel`, `s.hp.csultra`, `s.hp.csmotley`, `s.hp.csstripe`); hewan yang tampil Motley memakai `s.hp.csstripe` untuk peluang Motley/Stripe. Fungsi baru `raHid`, `raPass`, `raPairs`, `settleHp` (merapikan het bayi sesuai tampilannya; kunci sementara `csmotley~` di clutch), `raProve` (bayi Amel/Ultra/Stripe membuktikan kedua induk; bayi Ultramel membuktikan induk lain kalau satu induk tampil Amel/Ultra). `odds`, `childHp`, `hetText`, `value`, pesanan & `listingGeno` mendukung lokus ini. `isRec` sekarang ikut alel `'ra'`; `isRec1` untuk lokus resesif biasa.
- Nama (`nameCorn`): 24 kombinasi bernama (`CS_COMBOS`, dari 4 gen ke 2 gen, boleh lebih dari satu), gen warna sisa di depan, gen pola (Motley, Stripe, Tessera) di belakang. Kombinasi hanya memakai Amel asli.
- Line-bred (`CS_KEYS = [bord, gnd]`, terlihat umur 12 bulan): Okeetee / Reverse Okeetee / Extreme Reverse Okeetee / Sunglow (batas sadel) dan Miami / Candy Cane (warna dasar), ditutup Anery, Charcoal, Lavender, Caramel, Stripe, Tessera (`CS_MASK`). Bonus $12 per label, $25 untuk Extreme Reverse Okeetee & Okeetee 85+, +10% kalau dua label. Label khusus Amel membuang kata "Amel" dari nama tampilan.
- Morph Dex corn: Normal + 12 gen + Ultramel + 24 kombinasi + 6 label = 44.
- Database (migrasi `v65_corn_snake`): `cs` diterima di `_valid_snake` (gen corn, nilai alel 0–2 untuk `csamel` & `csmotley`), `market_listings` / `stud_listings` (constraint & filter), papan peringkat hewan termahal, dan label line-bred riwayat harga Pasar Pemain. `_public_snake` menyembunyikan het corn (termasuk satu alel Amel/Ultra dan Stripe di balik Motley).
- Tampilan: gambar corn snake berlapis (warna → melanin → pola → line-bred), panduan, filter gen & breeding planner mendukung alel ganda (Ultramel butuh pembawa Amel atau Ultra), perkiraan bayi per musim corn, teks ID & EN.






## v64 (web) (2026-11-29)
- Tutorial terpandu (`Tut`) untuk akun yang belum pernah menetaskan bayi: sambutan, buka Kawinkan, pasangkan, lanjut bulan (kembali ke Pasangkan dengan penjelasan kalau gagal ovulasi), bunting, inkubator & suhu, menetas, pilih bayi, selesai. Langkah ditentukan dari keadaan game, bukan urutan tetap.
- Layar dikunci (keputusan pemilik game): event klik/sentuh/keyboard di luar elemen yang disorot ditahan di fase capture; tombol Lewati selalu ada; jendela modal menghentikan tutorial sementara. Kemajuan di `localStorage` `ml_tut_<user id>`; `window.ML_TUT_OFF` / `ml_tut_off` mematikan tutorial (uji otomatis). Tombol "Tampilkan tutorial lagi" di Pengaturan setelah Lewati.
- Selama tutorial aktif, toast pindah ke atas layar; di layar ≤640px kotak penjelasan menempel di bawah.
## v64 (web) (2026-11-25)
- Dropdown ♂/♀ di tab Kawinkan dikelompokkan dengan `<optgroup>` (`snakeOpts`): siap kawin di atas, belum siap (termasuk betina yang sudah dipasangkan, sekarang bertanda ⏳) di bawah. Tiap pilihan menyebut project hewannya (`· 🏷️ nama`).
- Tab Kawinkan: baris filter project (`BRPJ`, disimpan di `localStorage` `ml_brpj`, aksi `brpj`). Dropdown ♂/♀ dan breeding planner hanya memakai hewan di project terpilih (`brIn`). Filter dibuang otomatis kalau project-nya dihapus, dan dikembalikan ke Semua saat "Rencanakan kawin" dibuka untuk hewan di luar project.
## v64 (2026-11-25)
- Project: `S.projects = [{pid, n, c}]` (maks. 10, nama maks. 24 huruf & tidak kembar, 8 warna), hewan menyimpan `s.pj = [pid, ...]`. Aksi baru `project_new` (boleh langsung dengan `ids`), `project_edit`, `project_del`, `project_tag` (`ids`, `on`; maks. 200).
- Pewarisan: clutch menyimpan gabungan project induk betina + snapshot jantan saat bertelur (`c.pj`); saat menetas digabung lagi dengan project induk yang masih dimiliki (`brood.pj`), lalu bayi yang disimpan mendapat `pj` lewat `broodSnake`. Pejantan sewaan tidak membawa project.
- Pribadi: `market_list` dan `stud_list` membuang `pj` dari salinan hewan; `syncProjects()` di setiap aksi membuang pid yang tidak dikenal (hewan hasil trade). Catatan: hewan yang kembali dari Pasar Pemain (batal/kedaluwarsa) juga tanpa tanda.
- Tampilan: tombol 🏷️ Project & filter project di Koleksi, label berwarna di kartu/daftar, bagian Project di detail hewan, tombol Project di aksi sekaligus, label di clutch Inkubator dan layar pilih bayi.
## v63 (web) (2026-11-25)
- Breeding planner: filter jenis kelamin (`PLAN.sex`, aksi `pl_sex`, teks `pl_sex*`, `pl_f`, `pl_m`) dihapus. Peluangnya selalu 50:50 (suhu inkubator belum diketahui), jadi hanya membagi dua semua angka tanpa mengubah urutan pasangan.
## v63 (2026-11-25)
- `advance()` menolak dengan `brood_pending` kalau masih ada brood yang belum dipilih; brood tidak lagi diproses otomatis (`autoBrood` tetap diekspor untuk skrip simulasi & pengujian). Brood boleh dipilih dengan 0 bayi disimpan ("Jual semua").
- Tombol "Lanjut bulan" memakai `advFlow()`: kalau ada brood (juga dari tombol di jendela perkiraan saldo, yang tetap tanpa konfirmasi lain karena sudah menampilkan biaya space), muncul jendela "Pilih bayi dulu" dengan tombol ke tab Inkubator. Kalau `previewNext().overN > 0` (hewan bulan depan, termasuk bayi gecko yang menetas dan tanpa hewan yang mati karena tua, melebihi kapasitas), muncul konfirmasi dengan biaya space darurat + tombol beli rak / buka Koleksi, digabung dengan peringatan betina siap kawin yang sudah ada.
- `SPECIES.leo.brood = 1`: bayi leopard gecko juga menetas sebagai brood, simpan 1 per clutch (clutch berisi 1–2 telur), sisanya dijual otomatis 60% nilainya. Sekarang semua spesies memakai brood.
- Teks Inkubator, Kawinkan, dan Panduan spesies (semua spesies) diperbarui.
- Gambar gecko Super Hypo: bintik ekor tinggal ±separuh (`st.hypoTail`), cincin ekor tetap. Nama singkat sifat gecko (`lbn_yellow` dst.) ditambahkan untuk daftar pilih bayi.
## v62 — 23 Nov 2026
**Morph Dex: hanya gen tunggal & combo bernama; MAC**
- `DEX_TARGETS` hanya berisi gen tunggal (termasuk bentuk super, Normal / Wild Type) dan kombinasi yang punya nama sendiri (keputusan pemilik game). Label line-bred tetap jadi target.
- Dihapus 21 kartu gabungan yang namanya hanya nama gen-gennya — ball python (7): Pastel Albino, Spider Albino, Pastel Enchi, Pastel Clown, Banana Clown, Piebald Albino, Enchi Yellow Belly; axolotl (11): Axanthic Albino, Melanoid Albino, Leucistic Melanoid, Leucistic Axanthic, Axanthic Melanoid, GFP Leucistic, GFP Golden Albino, RFP Leucistic, Copper Axanthic, Copper Melanoid, Copper Leucistic; kura-kura (3): Hypo Caramel Pink, Golden Flame Albino, Charcoal Hypo.
- Jumlah kartu: ball python 46 → 39, leopard gecko 51, axolotl 28 → 17, kura-kura 14 → 11. Morph yang sudah ditemukan tetap tercatat di `S.dex`, hanya tidak ditampilkan & tidak dihitung (misi Morph Dex, papan peringkat).
- Axolotl `Mac` → **MAC** (singkatan Melanoid + Axanthic + Copper); target Dex & panduan menulis urutan M-A-C. Belum ada save, jualan, atau penawaran pejantan bernama "Mac" di database, jadi tidak perlu perbaikan data.
- Panduan axolotl & kura-kura diperbarui: bagian "Kombinasi bernama" hanya berisi combo bernama.

## v61 (web) — 23 Nov 2026
**6 tema warna baru**
- Salju (`snow`, terang), Obsidian (`obsidian`, hitam pekat dengan aksen perak), Lavender (`lavender`, ungu redup).
- Tema terang tambahan: Daun Mint (`mint`, aksen hijau daun), Langit Pagi (`sky`, aksen biru), Sakura (`sakura`, aksen pink). Total 9 tema (5 gelap, 4 terang).
- Warna yang dulu tetap di CSS (warna catatan breeder, garis tag, teks panduan, kotak peringatan, latar jendela, dll.) dijadikan variabel CSS dengan nilai bawaan yang sama, jadi tema lama tidak berubah dan tema terang bisa mengaturnya sendiri.
- Tema terang memakai logo versi terang (`assets/logo-light.png`, `assets/logo-full-light.png`): tulisan coklat tua, ikon mata & "LAB" tetap amber. Dipasang otomatis oleh `applyTheme()` (logo header & halaman masuk); filter penggelap sebelumnya dihapus.
- Halaman sambutan: jumlah spesies, nama spesies, dan jumlah gen sekarang dihitung dari `SPECIES` (sebelumnya tertulis "3 spesies, 31 gen" dan belum menyebut kura-kura brazil).
- **Pasar Pemain: riwayat harga per label untuk ball python & axolotl.** `_market_list` sekarang menyimpan `lbl` (label line-bred yang terlihat, dihitung Edge Function) untuk leopard gecko, ball python, dan axolotl; sebelumnya hanya gecko, sehingga ball python & axolotl selalu `''`. Catatan "riwayat cadangan" di browser ikut tampil untuk ketiga spesies itu. Kura-kura brazil tetap `''`. Penjualan ball python/axolotl lama tetap di riwayat tanpa label (belum ada satu pun di database saat diubah).

## v61 — 23 Nov 2026
**Pilih bayi untuk ball python & kura-kura brazil**
- `SPECIES.ball.brood = 3` dan `SPECIES.rs.brood = 1`: bayi kedua spesies ini menetas sebagai satu kelompok (brood) seperti axolotl. Ball python: simpan maks. 3 per clutch; kura-kura: 1 per clutch. Sisanya dijual otomatis 60% nilainya. Brood yang belum dipilih saat "Lanjut bulan" disimpan otomatis yang paling bernilai. Leopard gecko tidak berubah.
- Tiap bayi brood sekarang menyimpan `seed` dan berat sendiri (`it.seed`, `it.w`), jadi tebakan sifat line-bred ball python yang belum jelas tetap sama di layar pilih bayi, dan berat bayi yang disimpan acak seperti biasa (sebelumnya selalu berat minimum). Bayi ball python yang disimpan tetap tanpa `sp` (format lama).
- Teks UI dibuat umum (bukan "axolotl" saja): judul "Pilih bayi", catatan menetas, toast, dan saluran statistik "Bayi tidak dipilih (otomatis)". Panduan ball python & kura-kura, keterangan Kawinkan, dan Inkubator ikut diperbarui.
- Simulasi ekonomi (`scripts/sim-economy.cjs`, 120 game): tanpa utang; uang median tahun ke-20 sedikit lebih rendah dari v60 ($14.950 vs $17.993), rak ke-4/5 sedikit lebih cepat.

## v60 — 23 Nov 2026
**Spesies baru: kura-kura brazil (red-eared slider)**
- `SPECIES.rs` (kode RS): 6 lokus (`RS_LOCI`) — resesif Albino (`realb`), Caramel Pink (`recar`), Hypo (`rehyp`), Charcoal (`rechar`), Leucistic (`releu`); co-dominan Golden Flame (`regf`, dua salinan = Super Golden Flame `resgf`). Status gen mengikuti catatan komunitas MorphMarket; Golden Flame sumbernya paling lemah. Pastel, Clown & Black (hasil suhu inkubasi) dan Pied (belum terbukti) tidak dimasukkan. **Tanpa sifat line-bred** (tidak ada sifat poligenik RES yang terbukti; keputusan pemilik game).
- Nilai: dasar $10; Albino 40, Caramel Pink 60, Hypo 35, Charcoal 45, Leucistic 200, Golden Flame 30, Super Golden Flame 90. Tiket toko: Normal 8, Albino 10, Hypo 8, Caramel Pink 7, Golden Flame 7, Charcoal 6, Leucistic 2.
- Kombinasi bernama (`nameRs`): Lubino = Leucistic + Albino, Snow = Albino + Caramel Pink, Hybino = Hypo + Albino (urutan prioritas itu); gabungan lain memakai nama gabungan biasa, mis. "Golden Flame Charcoal".
- Morph Dex 14: Normal + 7 gen + Snow, Lubino, Hybino + Hypo Caramel Pink, Golden Flame Albino, Charcoal Hypo.
- Biologi: betina siap kawin 36 bulan, jantan 24 bulan, batas umur 30 tahun; ovulasi ±65%; 2–4 clutch dari sekali kawin, 6–20 telur per clutch tergantung berat (berat turun 8% per clutch, musim berhenti di bawah 900 g); inkubasi 2 bulan; istirahat 6 bulan. Berat dewasa ♀ ±1,3 kg, ♂ ±550 g.
- Suhu inkubator 26–32 °C, kebalikan ball python: `femaleChance` = 50% + 10%/°C di atas 29 °C (26 °C ♀ 20%, 32 °C ♀ 80%).
- Toko NPC sekarang 12 hewan (3 per spesies); save lama otomatis mendapat 3 kura-kura tanpa mengganti stok lain.
- Gambar: kura-kura dari atas (`drawTurtle`) dengan sisik cangkang, garis kuning, garis merah telinga, mata, 4 kaki dayung; warna per gen, corak api Golden Flame, pembeda Snow / Lubino / Hybino / Leucistic.
- UI: chip & ikon 🐢, panduan spesies (termasuk catatan spesies invasif dan "jangan melepas ke alam"), perkiraan telur di planner, filter papan peringkat per spesies.
- Database: `_valid_snake` menerima `sp = 'rs'` dan gen kura-kura; `market_listings` & `stud_listings` menerima `rs`; `get_market`, `get_studs`, `get_leaderboard` menerima filter `rs`.

## v59 — 22 Nov 2026
**Penyeimbangan gen ball python & axolotl, bayaran pesanan naik**
- Nilai gen (`TV`) mengikuti kelangkaan dunia nyata. Ball python: Banana 140 → 80, Clown 520 → 420, Axanthic 300 → 360, BEL 600 → 450. Axolotl: Axanthic 12 → 18 (gen alami termahal), Copper 15 → 13.
- Tiket undian toko NPC: ball python Banana 4 → 7, Albino 5 → 6; axolotl Axanthic 5 → 3, Copper 4 → 5.
- Pesanan: `ORDER_PREMIUM` 1,25 → 2 (dibayar hadiah atau 200% nilai hewan), pembeli besar `ORDER_PREMIUM_BIG` 1,5 → 2,5 (250%).
- Simulasi ekonomi (`scripts/sim-economy.cjs`, 120 game): tanpa utang, waktu beli rak ke-3/4/5 hampir sama dengan v58.

## v58 — 22 Nov 2026
**Sewa pejantan (stud service)**
- Aksi baru `stud_list`: pemilik menawarkan jantan siap kawin dengan biaya per kawin (minimal 50% nilai jantan, maks. $100.000.000). Jantan tetap di save pemilik dan tetap bisa dikawinkan sendiri.
- Satu penawaran bisa disewa total 5 kali (`STUD_MAX`), tanpa batas waktu. Satu penawaran aktif per jantan. Penawaran otomatis batal kalau jantannya dijual, di-trade, diiklankan, mati, atau akunnya di-reset.
- Aksi baru `stud_book`: Edge Function membaca jantan asli dari save pemilik (`_stud_peek`). Betina penyewa dipasangkan dengan salinan data jantan itu (`f.stud`, `pairedWith` negatif). Uang terpotong langsung dan tidak kembali kalau gagal ovulasi.
- `_stud_book` menyimpan save penyewa, menambah hitungan sewa (dikunci, tidak bisa lewat 5), mencatat penyewa, dan mengirim uang ke pemilik lewat kiriman, semuanya dalam satu transaksi.
- Ovulasi dari pejantan sewaan memakai peluang biasa. Silsilah anak memakai jantan pemilik (tidak menunjuk hewan penyewa); kawin sedarah dihitung dari data leluhurnya.
- Betina yang sedang kawin sewaan tidak bisa dibatalkan, diiklankan, dijual di Pasar Pemain, atau di-trade.
- `supabase/stud.sql` baru: `stud_listings`, `stud_bookings`, `get_studs`, `get_my_studs`, `cancel_stud`. `claim_deliveries` mencatat uang sewa di statistik pribadi pemilik.
- UI: Pasar → 🧬 Pejantan, layar sewa (pilih betina, peluang anak, inbreeding, biaya), tombol "Tawarkan sebagai pejantan" di detail jantan, penawaran & daftar penyewa di Jualan saya, pasangan sewaan di tab Kawinkan, statistik "Sewa pejantan".

## v57 — 22 Nov 2026
**Ball python: sifat line-bred, kombinasi baru, Morph Dex 46**
- 3 nilai line-bred ball python (`fade`, `inten`, `btone`), belum jelas sampai umur 12 bulan (`LB_REVEAL_SP`):
  - Pudar → **Fader** (60+), ditutup BEL.
  - Intensitas → **High Intensity** (60+), hanya pada ular dengan gen warna (Pastel, Banana, Enchi, Yellow Belly, Cinnamon + bentuk super); ditutup BEL.
  - Nada warna (1 sumbu, nilai awal 44–55) → **Light Line** (< 30) / **Dark Line** (≥ 70); ditutup BEL & Albino.
  - Bonus harga: label $30, tingkat tertinggi $60, ×(1 + 10% per label tambahan, maks. +20%).
- 9 kombinasi baru: Pewter, Super Blast, Silver Bullet, Queen Bee, Sterling, Bumble Belly, Killer Pied, Pumpkin Pied, Savannah. Urutan nama: pola → Pied → warna, jadi nama kombinasi lama tidak berubah.
- Morph Dex ball python: 42 morph gen + 4 label = 46.
- Catatan "sudah N bulan dan ternyata …" memakai umur per spesies; ular awal & ball python lama diberi nilai awal.
- Gambar: lapisan line-bred, pembeda Mojave/Lesser/Enchi/Yellow Belly/Cinnamon/Spinner, tampilan Pewter/Silver Bullet/Sterling. Panduan spesies diperbarui.
- *(web)* Pengaturan bahasa tanpa emoji bendera (tampil sebagai huruf GB/ID di Windows).
- *(web)* Catatan pembaruan di game & `CHANGELOG.md` ini.
- *(web + database)* Tab Laporan bug jadi **Masukan**: laporan bug & **saran** dalam satu tab (`bug_reports.kind`).
  - Saran: kategori sendiri (Spesies & gen baru, Gameplay, Ekonomi, Tampilan, Sosial, Lainnya), gambar opsional, maks. 3 saran per 24 jam.
  - Dukungan 👍 (`idea_votes`, `vote_idea`), urutan dukungan terbanyak, filter "Saya dukung".
  - Masukan mirip saat menulis judul (`similar_reports`).
  - Status saran: Direncanakan, Sedang dikerjakan, Selesai di vXX; admin bisa mengisi versi & ID masukan asli untuk Duplikat.
  - Notifikasi untuk pengirim & pendukung (`feedback_unread`); saran Selesai tampil di catatan pembaruan sebagai "Saran dari …" (`done_ideas`).
  - Sensor kata kasar di judul, deskripsi, dan komentar masukan; ringkasan admin memisahkan bug & saran.

## v56 — 22 Nov 2026
**Axolotl: sifat line-bred, Mac & Copper, Morph Dex 28**
- 3 nilai line-bred axolotl (`iri`, `dspot`, `tone`), **langsung terlihat sejak menetas**:
  - Kilau → **High Iridophore**; Golden Albino + HI = **Sunburst**, Copper + HI = **Moonburst**. Ditutup Melanoid.
  - Bintik gelap → **Dirty Leucistic** (60+), **Piebald** (85+); hanya pada Leucistic non-albino.
  - Nada warna → **Light Wild** / **Dark Wild**; hanya pada Wild Type.
  - Bonus harga: label $8, tertinggi $15, Sunburst/Moonburst +$10.
- Brood menyimpan nilai per bayi; layar pilih bayi dikelompokkan per tingkat sifat.
- Kombinasi **Mac** (Axanthic + Copper + Melanoid); Dex axolotl + Copper Axanthic, Copper Melanoid, Copper Leucistic, Mac, RFP Leucistic + 7 label.
- Gambar axolotl berlapis + pembeda kombinasi Copper; panduan spesies diperbarui.
- Perbaikan: jendela jual Pasar Pemain mencari riwayat harga dengan nama gen (sempat memakai nama tampilan sejak v54).

## v55 — 22 Nov 2026
- `rankStats` menyimpan label line-bred yang terlihat (`top[sp].l`), jadi gambar hewan termahal di papan peringkat ikut berwarna.
- *(web)* Gambar gecko berlapis: Hypo/Super Hypo/Bold mengganti bintik gen, Jungle/Stripe/Reverse Stripe mengganti cincin ekor dan memanjang sampai ujung ekor, carrot tail untuk Tangerine.
- *(web)* Mata: Super Snow memakai mata biasa (solid hanya kalau juga Eclipse); Eclipse albino per strain (RAPTOR, RADAR, Typhoon).

## v54 — 22 Nov 2026
**Label line-bred masuk Morph Dex & nama tampilan**
- 17 label leopard gecko jadi target Morph Dex (51), dihitung di misi & papan peringkat.
- Nama tampilan = label terlihat + nama gen (mis. "Tangerine Jungle Tremper Albino", "Emerine"); Dex, pesanan & riwayat harga tetap memakai nama gen.
- Hapus akun: kutipan pesan global akun itu di balasan pemain lain jadi "pesan dihapus" (migrasi `_on_user_deleted`).
- *(web)* Gambar gecko menampilkan label line-bred; kartu label Dex memakai contoh gecko.
- *(web)* Pembeda gambar keluarga Blizzard, Leucistic axolotl, tiga Sunglow.

## v53 — 22 Nov 2026
- Morph Dex: Normal / Wild Type jadi target di setiap spesies.

## v52 — 22 Nov 2026
- Morph Dex: target leopard gecko ditambah kombinasi v46; bagian "morph lain" dihapus; hitungan Dex hanya morph target (`DEX_TARGETS`, `dexCount`).

## v51 — 22 Nov 2026
- Jual rak: uang kembali 50% harga rak terakhir; 2 rak awal tidak bisa dijual; boleh melebihi kapasitas (biaya space darurat).
- *(web)* Balas pesan (reply) di chat teman & global chat (migrasi `chat_reply`).

## v50 — 22 Nov 2026
- Sifat line-bred tampil di Pasar Pemain & trade (tombol "✨ Lihat sifat"); `_public_snake` menyertakan `lb`.
- Riwayat harga Pasar Pemain per label (`market_listings.lbl`) dengan cadangan riwayat per morph gen.
- *(web)* Showcase profil menampilkan label; hewan awal ditampilkan & difilter sebagai "dibeli dari pasar".

## v49 — 22 Nov 2026
- Gen penutup sifat line-bred (seperti dunia nyata): Blizzard (semua), Murphy (bintik & pola), Super Snow (warna), Enigma (pola), Black Night (warna lain). Sifat tertutup tampil "Tidak terlihat", tetap diwariskan.

## v48 — 22 Nov 2026
- Catatan breeder saat sifat line-bred bayi gecko terungkap di umur 6 bulan.

## v47 — 22 Nov 2026
- Sifat line-bred bayi gecko belum jelas sampai 6 bulan (tebakan bertanda ?, tanpa label & bonus harga).
- Breeding planner menampilkan tabel sifat line-bred kedua induk (tanpa perkiraan anak).

## v46 — 22 Nov 2026
- Kombinasi leopard gecko baru: Calcite, Cyclone, Banana Blizzard, Banana Blazing Blizzard.
- Label line-bred Red Stripe (Stripe + Tangerine) & Bold Stripe (Stripe + Bold), bonus +$50.

## v45 — 22 Nov 2026
- Label Sunglow / Bell Sunglow / Rainwater Sunglow untuk SHTCT albino, bonus +$110.

## v44 — 22 Nov 2026
- Nilai awal sumbu bintik leopard gecko jadi 44–55.

## v43 — 22 Nov 2026
- Nilai awal sumbu bintik leopard gecko jadi 45–55.

## v42 — 22 Nov 2026
- Sifat line-bred leopard gecko disusun ulang: 5 warna (High Yellow, Tangerine, Lavender, Emerine, Black Night) + sumbu bintik (Bold – Hypo – Super Hypo) + sumbu pola (Jungle – Stripe – Reverse Stripe). SHTCT = Super Hypo + Tangerine. Carrot Head, Baldy, Bandit dihapus; nilai susunan v41 diganti.

## v41 — 22 Nov 2026
- Sifat line-bred (poligenik) pertama untuk leopard gecko: nilai 0–100, anak = rata-rata induk ± acak, perkiraan 5 tingkat, label & bonus harga.

## v40 — 21 Nov 2026
- Hapus kode "hewan selalu tersedia" di toko NPC yang tidak dipakai lagi.

## v39 — 21 Nov 2026
- Toko leopard gecko kembali 3 slot undian; Normal masuk undian lagi.

## v38 — 21 Nov 2026
- Penyeimbangan leopard gecko: harga dasar $35, nilai gen mengikuti kelangkaan dunia nyata, tiket undian toko per kelangkaan.

## v37 — 21 Nov 2026
- Harga rak naik $5.000 per pembelian ($5.000, $10.000, $15.000, …).

## v36 — 20 Nov 2026
- Statistik pribadi di profil sendiri: grafik uang/kekayaan/jumlah hewan, saluran penjualan, top morph, pengeluaran, data breeding.

## v35 — 20 Nov 2026
- Catatan breeder maksimal 100 entri.
- Riwayat harga Pasar Pemain: median, rentang tengah (kuartil 25–75%), penjualan termahal.
- Alat admin Pasar Pemain (jualan mencurigakan, turunkan jualan, kelola riwayat harga).

## v34 — 20 Nov 2026
- **Pasar Pemain**: jual-beli hewan antarpemain dengan harga pas (min. 50% nilai), escrow, tayang 14 hari, riwayat harga 30 hari.

## v33 — 20 Nov 2026
- Koleksi: pencarian, filter lengkap, urutan, tampilan daftar, dan aksi sekaligus (`bulk`: iklankan / batalkan / jual cepat).

## v32 — 20 Nov 2026
- Inbreeding: efek telur lebih ringan (+0,4×F).
- Trade: ID hewan, konfirmasi & peringatan saat menawarkan/menerima.
- *(web)* Breeding planner 1 generasi di tab Kawinkan.

## v31 — 20 Nov 2026
- Perbaikan: inbreeding clutch ke-2 dst. leopard gecko tercatat 0%; save lama diperbaiki sekali.

## v30 — 20 Nov 2026
- Pembeli besar dibuka di level reputasi 2; reputasi & level tampil di profil.

## v29 — 20 Nov 2026
- Reputasi breeder (+1 pesanan, +3 pembeli besar), level, pembeli besar (2 hewan, 150% nilai), kategori Reputasi di papan peringkat.

## v28 — 20 Nov 2026
- Papan peringkat global (Kekayaan, Morph Dex, Hewan termahal, Breeder produktif, Pesanan).
- Moderasi chat global (laporan pesan, sensor kata, bisukan) & tab Admin.
- *(web)* Logo Morph Lab di halaman masuk.

## v27 — 19–20 Nov 2026
- Misi pemula (9 misi, hadiah total $2.000).
- Laporan bug: formulir dengan gambar, komentar, status, notifikasi, panel admin.

## v26 — 19 Nov 2026
- Ekonomi: uang awal $5.000; rak mulai $10.000 lalu naik 2× (diuji dengan simulasi ekonomi `scripts/sim-economy.cjs`).
- *(web)* Konfirmasi Lanjut bulan kalau masih ada betina yang bisa dikawinkan.

## v25 — 19 Nov 2026
- Kawin sedarah: koefisien inbreeding (kinship 5 generasi), peringatan, efek telur/pertumbuhan/ovulasi.

## v24 — 19 Nov 2026
- Silsilah 3 generasi yang ikut pindah saat trade.

## v23 — 19 Nov 2026
- Harga toko: bayi 10×, siap kawin 20× harga dasar.

## v22 — 19 Nov 2026
- Harga rak mulai $25.000, naik 2× tiap pembelian.

## v21 — 19 Nov 2026
- Harga toko: bayi 5×, siap kawin 10×; bayaran pesanan dibulatkan ke atas (selalu ≥ 125% nilai).

## v20 — 19 Nov 2026
- Pesanan selalu lebih untung: dibayar hadiah atau 125% nilai hewan.

## v19 — 19 Nov 2026
- Pesanan: bentuk super memenuhi gen aslinya (Ivory untuk Yellow Belly, BEL untuk Mojave/Lesser, dst.), 60 nama pemesan.

## v18 — 19 Nov 2026
- Harga rak naik 8× tiap pembelian; event harga pakan berlaku untuk semua spesies.

## v17 — 19 Nov 2026
- **Axolotl** sebagai spesies ketiga (5 gen resesif + GFP & RFP), bayi menetas berkelompok (pilih 3). "Tub" jadi "space"; judul jadi "Exotic Breeder Sim".

## v16 — 19 Nov 2026
- Leopard gecko: sekali kawin menghasilkan 4–6 clutch berturut-turut. Teks umum memakai "hewan".

## v15 — 19 Nov 2026
- **Leopard gecko** sebagai spesies kedua (12 gen, 10 kombinasi bernama); panduan genetika jadi Panduan spesies.

## v14 — 19 Nov 2026
- Harga rak naik 4× tiap pembelian.

## v13 — 19 Nov 2026
- Batas umur ball python 30 tahun; label Tua & sisa umur.

## v12 — 19 Nov 2026
- Harga rak naik 2× tiap pembelian + konfirmasi beli rak; game baru otomatis setelah save di-reset admin.

## v11 — 19 Nov 2026
- Pengaturan → Tentang menampilkan versi server & versi web (nomor versi mulai dicatat di `core.js`).

## Versi awal (sebelum v11) — 18–19 Nov 2026
- Game breeding ball python berbasis web: genetika resesif / co-dominan / dominan / kompleks BEL, het & pos het, siklus bulanan, ekonomi, pesanan pembeli, Morph Dex.
- Login & cloud save Supabase; logo Morph Lab; bahasa Indonesia & Inggris.
- Teman, chat, dan trading dengan escrow; global chat; profil pemain dengan bio & showcase; asal-usul hewan (origin keeper).
- Mode online server-authoritative (logika dihitung Edge Function `game`), wajib login, mode offline dihapus.
- Breeding kapan saja (tanpa musim kawin); suhu inkubator mengatur peluang jenis kelamin; pasar 3 hewan bergen tunggal.
- Reset & hapus akun dengan 2 verifikasi; pratinjau saldo bulan depan; ular awal sepasang siap kawin; Pengaturan dengan 3 tema warna.
