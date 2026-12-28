# Reptile Keeper Simulator — Morph Lab

![Morph Lab — Exotic Breeder Sim](assets/logo.png)

Game simulasi breeding hewan eksotis berbasis web: **ball python, leopard gecko, axolotl, kura-kura brazil (red-eared slider), corn snake, bearded dragon, hognose, dan fat-tailed gecko**, dengan genetika morph yang mengikuti pola pewarisan di dunia nyata.

## Cara main

Buka game lewat GitHub Pages, lalu daftar gratis dengan email dan pilih username.

1. Kamu mulai dengan **$5.000**, **2 rak (20 space)**, dan sepasang ball python: jantan Normal het Albino dan betina Albino yang langsung bisa dikawinkan.
2. **Kawinkan** pasangan di tab Kawinkan. Tabel peluang menunjukkan morph apa saja yang mungkin keluar.
3. Tekan **Lanjut bulan**. Betina bisa ovulasi, bertelur, lalu telurnya menetas di **Inkubator**. Suhu inkubasi mengatur peluang anak jantan/betina.
4. **Jual** hewan lewat iklan, jual cepat, kirim ke **pembeli** di tab Pesanan (paling untung), atau pasang di **Pasar Pemain** untuk dijual ke pemain lain dengan harga pilihanmu.
5. Kumpulkan morph di **Morph Dex**, beli gen baru di **Pasar** (toko NPC atau hewan milik pemain lain), buka spesies lain, dan beli rak tambahan ($5.000, lalu naik $5.000 setiap pembelian: $5.000, $10.000, $15.000, $20.000, …). Rak tambahan bisa dijual lagi dengan uang kembali 50% dari harga rak terakhir; 2 rak awal tidak bisa dijual, dan kalau hewan jadi melebihi kapasitas, kelebihannya kena biaya space darurat $15/ekor/bulan.
6. Ikuti **Misi pemula** di samping layar untuk panduan langkah demi langkah.

Game **wajib login**. Setiap aksi dikirim ke server (Edge Function `game`), yang menghitung hasil breeding, pasar, dan uang. Save tidak bisa diubah dari browser, jadi aman dari kecurangan, bisa dilanjutkan dari perangkat mana pun, dan dipakai untuk trading serta papan peringkat.

**Hosting:** game ini berupa halaman statis, jadi bisa dijalankan lewat GitHub Pages (**Settings → Pages → Deploy from a branch → `main` / root**). Domain game: **https://morphlab.my.id** (file `CNAME`; DNS di IDCloudHost: 4 record A @ ke IP GitHub Pages 185.199.108–111.153 dan CNAME `www` ke `daffaputrasetiawan.github.io`). Panduan menyiapkan server Supabase ada di [SETUP-SUPABASE.md](SETUP-SUPABASE.md).

## Fitur

- **6 spesies**, masing-masing dengan genetika, siklus breeding, dan panduan sendiri
- **Halaman depan** untuk pengunjung yang belum masuk (galeri morph, fitur, cara main) dan **preview link** (Open Graph) saat link game dibagikan
- **Tab Panduan**: 📖 Cara bermain (semua dasar permainan), 🏆 Kontes & Kualitas, dan panduan tiap spesies. Tab Kontes punya tombol pintas 📖 Cara kerja kontes
  - **Ball python** (17 gen, v71): resesif Albino, Piebald, Clown, Axanthic, Ghost · co-dominan dengan bentuk super Pastel, Enchi, Yellow Belly (→ Ivory), Banana, Fire, Orange Dream · dominan Spider, Pinstripe, Leopard · kompleks BEL (Mojave + Lesser) · Cinnamon & Black Pastel satu lokus (Cinnamon + Black Pastel = 8-Ball)
  - **Leopard gecko** (12 gen): tiga strain albino (Tremper, Bell, Rainwater; gecko yang membawa strain albino berbeda tidak bisa dikawinkan, termasuk het & possible het, v94), Eclipse, Blizzard, Murphy Patternless, Marble Eye, Mack Snow, Giant, Lemon Frost, Enigma, White & Yellow · 4–6 clutch dari sekali kawin · suhu inkubasi menentukan jenis kelamin (termasuk pola "hot female")
    - Kombinasi bernama: RAPTOR, Dreamsickle, Diablo Blanco, Ember, Nova, Super RAPTOR, RADAR, Super RADAR, Super Typhoon, BEE, Black Hole, Crystal, Aurora, White Knight, Predator, Stealth, Calcite, Typhoon, Cyclone, Snowflake, Super Platinum, Total Eclipse, Blazing Blizzard, Banana Blizzard, Banana Blazing Blizzard
    - Toko NPC: 2 hewan hasil undian (termasuk Normal). Peluang tiap gen mengikuti kelangkaan di dunia nyata: umum (Tremper, Mack Snow), sedang (Bell, Eclipse, Giant, Enigma, Blizzard, White & Yellow, Murphy), agak langka (Rainwater), langka (Marble Eye, Lemon Frost); harga gen co-dominan & dominan selalu di bawah gen resesif termurah (v83), jadi Lemon Frost tidak lagi termahal
  - **Axolotl** (7 gen): Leucistic, Albino, Melanoid, Axanthic, Copper, GFP, RFP · sampai 100 telur per clutch; pilih maksimal 3 bayi, sisanya otomatis dijual · GFP/RFP berpendar hanya di bawah 💡 Lampu UV (detail hewan); di cahaya biasa ditandai lencana GFP/RFP
  - **Tanda BARU (v98 web)**: saat memilih bayi, morph yang pertama kali didapat ditandai, tampil paling atas, dan diingatkan kalau belum dipilih
  - **Pilih bayi (v61)**: ball python juga memilih maksimal 3 bayi per clutch dan kura-kura brazil 1 bayi per clutch; sisanya dijual otomatis 60% nilainya. Sejak v63 leopard gecko juga 1 bayi per clutch, dan bayi wajib dipilih sebelum lanjut bulan (tidak ada pilihan otomatis)
  - **Corn snake** (16 gen, v72): resesif Amel, Anery, Charcoal, Caramel, Hypo, Lava, Lavender, Diffused, Motley, Stripe, Ultra, Cinder, Sunkissed, Dilute · dominan Tessera · co-dominan Palmetto (satu salinan = Het Palmetto, sudah terlihat) · alel ganda Amel/Ultra (→ Ultramel) dan Motley/Stripe · 29 kombinasi bernama seperti Snow, Blizzard, Peppermint, Honey, Avalanche, Snopal, Whiteout, Lavalanche · line-bred Okeetee, Reverse Okeetee, Extreme Reverse Okeetee, Sunglow, Miami, Candy Cane · 1–2 clutch, 6–24 telur, simpan 2 bayi per clutch (v66), jenis kelamin 50:50
  - **Bearded dragon** (7 gen, v70): resesif Hypo, Translucent, Witblits, Zero, American Smoothie · co-dominan Leatherback (→ Silkback) · dominan Dunner · kombinasi Wero (Witblits + Zero) dan Microscale (Leatherback + American Smoothie) · line-bred Red, Blood Red, Citrus, Sandfire, Tiger, Genetic Stripe, Blue (khusus Translucent) · 3–4 clutch, 8–30 telur, simpan 2 bayi per clutch · jenis kelamin ZZ/ZW, tapi inkubasi mulai 32 °C membalik calon jantan jadi betina (betina ZZ menghasilkan anak jantan semua di suhu normal)
  - **Hognose** (11 gen, v100): resesif Albino, Axanthic, Lavender, Toffee Belly, Evans Hypo, Caramel, Pink Pastel, Sable, Leucistic · co-dominan Conda (→ Superconda) dan Arctic (→ Super Arctic) · 32 kombinasi bernama (Snow, Yeti, Toxic, Pink Panther, Moonstone, …) · line-bred Red Line, Extreme Red, Purple Line, Lemon Ghost, Tiger, Twinspot · 1–2 clutch, 4–22 telur, simpan 2 bayi per clutch · jenis kelamin selalu 50:50
  - **African fat-tailed gecko** (9 gen di 8 lokus, v101): resesif Amel, Caramel, Ghost, Oreo, Zulu, Patternless · co-dominan Stinger (selokus dengan Patternless; dua salinan atau Stinger + Patternless = Super Stinger) dan White Out (dua salinan tidak menetas) · dominan Stripe · 5 kombinasi bernama (Snow, Caramel Snow, Zero, Super Zero, Purple Haze) · line-bred Tangerine, Jungle, Granite, Starburst · 3–5 clutch isi 1–2 telur, simpan 1 bayi per clutch · suhu menentukan jenis kelamin
  - **Kura-kura brazil / red-eared slider** (6 gen, v60): resesif Albino, Caramel Pink, Hypo, Charcoal, Leucistic · co-dominan Golden Flame (→ Super Golden Flame) · kombinasi Snow, Lubino, Hybino · 2–4 clutch dari sekali kawin, 6–20 telur per clutch · suhu inkubasi kebalikan ball python (dingin = jantan, panas = betina) · tanpa sifat line-bred
- **Sistem het & pos het**: peluang het dihitung otomatis saat menetas dan tidak bisa diubah pemain. Contoh untuk anak yang tidak visual: induk visual × normal → 100% het, het × het → 66% pos het, het × normal → 50% pos het, 50% pos het × normal → 25% pos het. Hewan pos het "terbukti het" (naik jadi 100%) begitu menghasilkan anak visual. Nilai hewan ikut naik sesuai peluang het-nya. Hewan milik pemain lain (profil, trade, Pasar Pemain) hanya menampilkan catatan het ini, sedangkan gen resesif yang tidak terlihat disembunyikan server; pembeli baru tahu gen aslinya lewat breeding
- **Tabel peluang keturunan** untuk setiap pasangan
- **Planner breeding** (di tab Kawinkan): centang gen target, lalu planner menunjukkan hewan pembawa tiap gen dan 5 pasangan terbaik di koleksimu (peluang per bayi, perkiraan bayi target per musim, status siap kawin, dan inbreeding)
- **Siklus breeding bulanan**: umur minimal kawin, ovulasi, jumlah telur dipengaruhi berat, telur tidak subur, inkubasi dengan pengaturan suhu, masa pemulihan betina, batas umur
- **Koleksi yang mudah diatur**: cari berdasarkan ID, nama panggilan, morph, atau gen; filter spesies, kelamin, status (siap kawin, dipasangkan, bunting, bayi, tua, inbred, diiklankan), asal, dan gen (visual / visual + het / semua pembawa); urutkan berdasarkan nilai, umur, terbaru, ID, berat, sisa umur, inbreeding, atau nama dengan tombol ↑↓. Ada tampilan kartu & tampilan daftar, dan dari tampilan daftar banyak hewan bisa diiklankan atau dijual cepat sekaligus (dengan konfirmasi & peringatan). Pilihan filter diingat di perangkat. Tiga hewan termahal (mulai 10 hewan) mendapat bingkai emas #1–#3, dan hewan ★5 di ketiga nilai kualitas mendapat bingkai toska "★5 Sempurna".
- **Silsilah 3 generasi** di setiap hewan (ikut pindah saat trade)
- **Sifat line-bred (poligenik), leopard gecko**: selain gen, tiap gecko punya 7 nilai sifat yang berubah pelan-pelan lewat seleksi. Nilai anak kira-kira rata-rata kedua induk ± sedikit acak. Pemain hanya melihat perkiraan tingkatnya, bukan angka.
  - Bayi di bawah 6 bulan belum jelas warnanya: tingkatnya hanya tebakan bertanda ? (bisa meleset satu tingkat), belum ada label, dan bonus harga line-bred baru dihitung saat umur 6 bulan. Saat umur 6 bulan, gecko yang ternyata punya label dicatat di catatan breeder (mis. "✨ LG-0012 sudah 6 bulan dan ternyata Tangerine!")
  - Breeding planner hanya menampilkan sifat kedua induk, tanpa perkiraan anak: pemain menebak sendiri
  - Warna (5): High Yellow, Tangerine (sudah termasuk Carrot Tail), Lavender, Emerine, Black Night. Label muncul di tingkat Tinggi. Black Night tinggi menutupi semua sifat lain (warna, bintik, pola) (labelnya hilang dan tidak menambah harga, tapi tetap diwariskan)
  - Gen penutup (seperti di dunia nyata): Blizzard menutup semua 7 sifat, Murphy Patternless menutup bintik & pola, Super Snow menutup 4 warna (Black Night tetap terlihat sejak v95: badan abu tua), Enigma menutup pola. Mack Snow tidak menutup. Sifat yang tertutup (termasuk oleh Black Night) tampil "Tidak terlihat" di detail hewan dan breeding planner, tanpa label & bonus harga, tapi nilainya tetap diwariskan. Kombinasi yang memakai sifat tertutup (Sunglow, SHTCT, Red/Bold Stripe) ikut hilang
  - Nama tampilan (v54): label yang terlihat digabung ke depan nama morph gen, mis. "Tangerine Jungle Tremper Albino", "Sunglow RAPTOR"; gecko tanpa gen cukup labelnya ("Emerine"). Dipakai di koleksi, detail, breeding, Pasar Pemain, trade, showcase, papan peringkat, dan catatan breeder. Morph Dex, pesanan pembeli, dan riwayat harga Pasar Pemain tetap memakai nama gen. Bayi di bawah 6 bulan memakai nama gen + "✨ Sifat belum jelas"
  - Gambar gecko ikut label yang terlihat: warna (kuning, oranye, ungu muda, hijau zaitun, hitam), bintik (Bold lebih besar, Extreme Bold lebih besar & rapat lagi, Hypo berkurang, Super Hypo badan bersih), dan pola (Jungle, Stripe, Reverse Stripe). Bayi dan sifat yang tertutup bergambar biasa. Kartu label di Morph Dex memakai contoh gecko sesuai labelnya. Gambar berlapis: warna dasar dan bintik dari gen, label bintik (Bold/Hypo/Super Hypo) mengganti bintik bawaan gen, label pola (Jungle/Stripe/Reverse Stripe) mengganti cincin ekor dan memanjang sampai ujung ekor, Tangerine punya carrot tail
  - Pasar Pemain & trade (v50): kartu jualan dan daftar hewan trade menampilkan nama dengan label dan tombol "Lihat sifat" (tabel 7 sifat), pencarian Pasar Pemain mengenali label, dan riwayat harga dipisah per morph gen + kelamin + label. Kalau kombinasi label itu belum pernah terjual, yang tampil riwayat morph gen secara umum dengan catatan. Showcase profil juga menampilkan label
  - Bintik (1 sumbu): Extreme Bold (0–14) ← Bold (15–39) ↔ Normal ↔ Hypo (60–84) → Super Hypo (85+). Semua gecko mulai di Normal
  - Pola (1 sumbu): belang → Jungle → Stripe → Reverse Stripe (varian langka)
  - Super Hypo + Tangerine = SHTCT; kalau gecko itu juga albino jadi Sunglow (Tremper), Bell Sunglow, atau Firewater (Rainwater) (bonus harga tambahan). Stripe + Tangerine = Red Stripe, Stripe + Bold = Bold Stripe (bonus tambahan). Sifat berlabel menaikkan harga hewan
- **Kawinkan ke beberapa betina (v88)**: di tab Kawinkan, satu jantan bisa dipasangkan dengan sampai 4 betina siap kawin sekaligus (sesuai sisa jatahnya bulan itu); betina yang berkerabat diberi tanda ⚠️. Sifat line-bred dan kualitas jantan serta tiap betina tampil di jendela yang sama.
- **Kawin sedarah (inbreeding)**: koefisien inbreeding dihitung dari leluhur 5 generasi. Ada peringatan sebelum memasangkan kerabat, dan efeknya nyata: telur tidak subur dan gagal menetas masing-masing naik 0,6 × F (versi realistis, sejak v74), hewan inbred tumbuh (1 − F/2)×, umur maksimalnya (1 − F/2)× batas spesies (hewan yang menetas dari telur sejak v74), dan betinanya berovulasi (1 − F)× dari biasanya (F 25% untuk saudara kandung atau induk × anak). Nilai inbreeding terbawa di setiap clutch dari sekali kawin
- **Ekonomi**: biaya pakan & rak, harga pasar yang naik turun dan bisa jenuh, pasar tiap spesies (bayi 10× / siap kawin 20× harga dasar), iklan, jual cepat, event, pesanan pembeli (membayar hadiah atau 200% nilai hewan), dan **pratinjau saldo bulan depan**. Sejak v83, gen co-dominan & dominan tunggal selalu lebih murah dari gen resesif termurah spesiesnya; sejak v84 bentuk super (termasuk BEL) juga, tapi tetap sedikit di atas gen tunggalnya. Sejak v84 berat tidak lagi memengaruhi harga: hewan yang sudah cukup umur kawin ×1,3, betina siap kawin ×1,35 lagi. Sejak v85 tidak ada pengali kombinasi: nilai hewan = harga dasar spesies + jumlah harga gen-gennya. Keseimbangannya diuji dengan simulasi ratusan game.
- **Statistik pribadi** (tombol 📊 Statistik saya di profil sendiri, hanya terlihat oleh pemiliknya): ringkasan kekayaan bersih, uang, nilai koleksi, hewan & kapasitas, bulan dimainkan, dan reputasi; **grafik uang & kekayaan bersih** per bulan (12 bulan / 5 tahun / semua, dengan tooltip, tanda event, dan tampilan tabel; data bulanan disimpan untuk 10 tahun game terakhir, yang lebih lama diringkas per tahun); breeding (bayi menetas, clutch, rata-rata telur, telur tidak subur, gagal menetas, menetas per spesies, morph baru per tahun); **penjualan per saluran** (pesanan, pembeli besar, iklan, jual cepat, brood axolotl, Pasar Pemain); 5 morph paling menguntungkan; dan pengeluaran (pakan, listrik & rak, space darurat, beli hewan, beli rak). Rinciannya dicatat server mulai v36
- **Catatan breeder** di samping layar: 50 kejadian terakhir (100 sebelum v88) (kawin, bertelur, menetas, penjualan, trade, Pasar Pemain, event), ikut berganti bahasa
- **Misi pemula** sebagai tutorial (9 misi, hadiah total $2.000)
- **Tutorial terpandu** untuk pemain baru (layar dikunci, bisa dilewati) dari kawin pertama sampai memilih bayi pertama
- **Project** (v64): tandai hewan dengan project buatan sendiri (nama + warna, maks. 10); bayi otomatis masuk semua project milik kedua induknya. Project bersifat pribadi dan hilang saat hewan dijual di Pasar Pemain atau di-trade
- **Konfirmasi Lanjut bulan** kalau masih ada betina yang bisa dikawinkan atau space bulan depan melebihi kapasitas rak (v63). Bayi dari clutch yang menetas wajib dipilih dulu sebelum lanjut bulan
- **Halaman masuk** dengan logo Morph Lab
- **Sifat line-bred ball python (v57)**: 3 nilai yang berubah lewat seleksi; sifat bayi **belum jelas sampai umur 12 bulan** (tingkat bertanda ?, lalu catatan breeder saat terungkap)
  - Pudar: Fader (pola memudar)
  - Intensitas: High Intensity (warna gen lebih pekat). Hanya pada ular dengan gen warna (Pastel, Banana, Enchi, Yellow Belly, Cinnamon, Black Pastel, Fire, Orange Dream)
  - Nada warna (1 sumbu, nilai awal 44–55): Light Line di bawah 30, Dark Line 70+. Ditutup Albino; BEL & Super Fire menutup semua sifat
  - Kombinasi gen baru: Pewter, Super Blast, Silver Bullet, Queen Bee, Sterling, Bumble Belly, Killer Pied, Pumpkin Pied, Savannah. Gambar Mojave, Lesser, Enchi, Yellow Belly, Cinnamon, dan Spinner dibedakan lebih jelas
- **Sifat line-bred axolotl (v56)**: 3 nilai yang berubah lewat seleksi dan **langsung terlihat sejak menetas** (pilihan bayi di inkubator dikelompokkan per tingkat sifat)
  - Kilau: High Iridophore (Golden Albino + High Iridophore = Sunburst, Copper + High Iridophore = Moonburst). Ditutup Melanoid
  - Bintik gelap: Dirty Leucistic, lalu Piebald. Hanya terlihat pada Leucistic yang tidak albino
  - Nada warna: Light Wild atau Dark Wild. Hanya terlihat pada Wild Type
  - Kombinasi gen baru: Mac (Axanthic + Copper + Melanoid). Label ikut nama tampilan, gambar, harga, dan Morph Dex
- **Morph Dex** per spesies, hanya berisi gen tunggal dan kombinasi yang punya nama sendiri (v62), ditambah label line-bred: ball python 54 (28 gen tunggal + 22 combo bernama seperti Bumblebee, Pewter, Queen Bee, Firefly, 8-Ball + 4 label line-bred), leopard gecko 65 (16 gen tunggal + 25 combo bernama seperti RAPTOR, Super RADAR, Super Typhoon, Calcite, Cyclone; Blazing Blizzard & Banana Blazing Blizzard satu kartu untuk ketiga strain albino + 24 label line-bred seperti Emerine, Extreme Bold, Tangelo, Hybino & Snowglow (masing-masing satu kartu untuk ketiga strain), SHTCT, Creamsicle, Sunglow (Tremper & Bell), Firewater, Choco, Panda & Red Panda), axolotl 17 (8 gen tunggal + White Albino & MAC + 7 label line-bred), kura-kura brazil 11 (8 gen tunggal + Snow, Lubino, Hybino), corn snake 54 (19 gen tunggal termasuk Ultramel & Het Palmetto + 29 combo bernama + 6 label line-bred), bearded dragon 18 (9 gen tunggal termasuk Silkback + Wero & Microscale + 7 label line-bred), hognose 52 (13 gen tunggal termasuk Superconda & Super Arctic + 32 combo bernama + 6 label line-bred), fat-tailed gecko 20 (10 gen tunggal termasuk Super Stinger + 5 combo bernama + 4 label line-bred) (termasuk Normal / Wild Type). Gabungan yang namanya hanya nama gen-gennya (mis. Pastel Albino, Copper Leucistic) tidak punya kartu. Label line-bred tercatat saat labelnya terlihat pada gecko milikmu (umur 6 bulan ke atas). Misi Morph Dex dan papan peringkat hanya menghitung morph target ini. Saat Morph Dex satu spesies lengkap ada perayaan (banner emas, fanfare) dan cincinnya berubah jadi emas
- **Gambar hewan 2D** yang dibuat dari genetika tiap hewan: keenam spesies memakai foto berlapis yang diwarnai menurut gen (v70–v73). Gambar besar juga tampil di detail hewan (dengan gerakan halus untuk insang axolotl dan kepala kura-kura), saat memilih bayi di Inkubator & saat membuka kartu Morph Dex. Tampilan 3D sudah dihapus
- **Tampilan HP**: navigasi bawah (Koleksi, Kawinkan, Inkubator, Pasar, Lainnya) dengan bar **Lanjut bulan** di atasnya, Koleksi 2 kolom, dan penjelasan tiap tab dilipat di bawah "Cara kerja"; misi & catatan breeder ada di Lainnya → Misi & catatan
- **Teman, chat & trading**: tambah teman lewat username, chat real-time & global chat (bisa membalas pesan tertentu dengan tombol ↩: kutipan disimpan bersama balasan, klik kutipan untuk melompat ke pesan asli, kutipan pesan yang dihapus admin atau milik akun yang dihapus jadi "pesan dihapus"; pesan sendiri bisa dihapus dalam 15 menit setelah dikirim dan tampil "Pesan dihapus"; tag `@nama` dengan saran nama, dan tanda @ kalau kamu disebut atau dibalas), profil dengan etalase, dan tukar hewan/uang dengan sistem escrow yang dijalankan server. Menu trade menampilkan ID hewan, dan setiap tawaran maupun penerimaan trade punya langkah konfirmasi dengan peringatan (nilai timpang, hadiah, hewan terakhir satu spesies, kapasitas rak penuh, uang besar). Riwayat pemilik hewan (origin keeper) ikut tercatat.
- **Pamer hewan & chat Global yang lebih hidup** (v73 web): dari menu 📤 Bagikan, hewan bisa dikirim sebagai kartu ke chat Global atau ke teman (server mengambil hewannya dari save pengirim; het tersembunyi tidak terlihat; maks. 1 kartu ke Global tiap 2 menit, 10 kartu/menit ke teman). Kartu di Global menampilkan tombol "Dijual $X" kalau hewannya sedang di Pasar Pemain; kartu dari teman punya tombol "Ajak trade". Chat Global menyimpan 200 pesan terakhir, menampilkan jumlah & daftar pemain online, dan cuplikan 3 pesan terakhir tampil di panel kanan (HP: satu baris di atas Lanjut bulan saat ada pesan baru). Teman yang online ditandai titik hijau.
- **Pasar Pemain** (di tab Pasar): jual hewan ke pemain lain dengan harga pas, tanpa biaya. Harga minimal sama dengan nilai hewan, termasuk het & possible het (dicek server), tanpa batas atas, dan tidak ada batas jumlah jualan. Jualan tayang 3 hari (7 hari sebelum v94); kalau tidak laku atau dibatalkan, hewannya kembali otomatis dan **umurnya menyusul** sesuai jumlah bulan yang dilewati penjual selama hewan itu dijual (sisa hidup minimal 1 bulan, v94). Pembeli menerima umur yang tertulis, dan hewan yang sisa hidupnya ≤ 12 bulan diberi tanda. Pembeli bisa menyaring spesies, kelamin, gen (termasuk het), rentang harga, dan hewan dewasa, lalu mengurutkan berdasarkan terbaru, termurah, segera berakhir, atau nilai. Setiap jualan menampilkan ID, het, penjual + level reputasi, sisa waktu, dan **riwayat harga** 30 hari untuk morph & kelamin yang sama: **median** (harga tengah), **rentang tengah** (harga yang paling sering terjadi, yaitu kuartil 25%–75%; seperempat termurah & termahal tidak dihitung, tampil mulai 5 penjualan), dan **penjualan termahal**. Sebelum membeli ada konfirmasi "Yakin beli?" (dengan peringatan kalau rak jadi penuh). Saat memasang jualan, kolom harga dibiarkan kosong supaya penjual menentukan harganya sendiri (harga minimum dan riwayat harga tampil sebagai panduan). Bagian **Jualan saya** berisi jualan aktif dan riwayatnya.
- **Sewa pejantan** (di tab Pasar → 🧬 Pejantan): tawarkan jantan dewasa untuk disewa pemain lain dengan biaya per kawin (minimal 50% nilai jantan, tanpa batas atas). Satu penawaran bisa disewa sampai 5 kali dan tayang maksimal 7 hari (v100); jantan tetap di koleksi pemilik dan tetap bisa dikawinkan sendiri. Penyewa memilih betinanya, melihat peluang anak & peringatan kawin sedarah, lalu membayar di muka (tidak kembali kalau gagal ovulasi). Anaknya milik penyewa, silsilahnya mencatat jantan & pemiliknya. Uang sewa masuk ke pemilik lewat kiriman.
- **Kontes (v67; putaran 2 hari sejak v81)** (tab 🏆 Kontes): tiap putaran ada 4 kontes bersamaan (2 Kontes Morph + 2 Kontes Line-bred; undian otomatis beda spesies, tapi admin boleh mengantrekan spesies yang sama lebih dari sekali). Sejak v81 (mulai 23 Des 2026, v86) satu putaran = 2 hari, berganti pukul 00.00 WIB (28–29 Des, 30–31 Des, dst., tidak terikat hari dalam minggu); sebelumnya mingguan (Senin 00.00 WIB). Label putaran berupa rentang tanggal, bukan nomor minggu. Tema bergiliran otomatis dari 116 tema: 90 tema Kontes Morph (semua gen tunggal termasuk bentuk super, ditambah kombinasi bernama) dan 26 tema Kontes Line-bred (semua sifat line-bred), sejak v73 (antrean admin didahulukan, tema 6 putaran terakhir (12 hari) dilewati). Daftarkan 1 hewan per kontes; yang dikirim salinan datanya dan skornya dikunci saat mendaftar.
  - **Kontes Morph** (100 poin): Corak 30, Warna 30, Bentuk 15, silsilah bersih 10 (inbreeding 0% penuh, 25% separuh, 50%+ nol), hasil breeding sendiri 10, umur 5. Gen tema hanya syarat ikut, tidak menambah poin. Sejak v73 gen tema harus terlihat: hewan yang gen temanya tertutup gen lain tidak bisa ikut (mis. Pastel BEL di kontes Pastel, Enigma Blizzard di kontes Enigma).
  - **Kontes Line-bred**: peringkat dari satu sifat line-bred (ada tema yang makin rendah makin bagus, mis. Gecko Bold); kalau seri dipakai kartu Kontes Morph. Hasil hanya menampilkan tingkat sifat, bukan angkanya
  - Selama kontes berjalan hanya daftar pendaftar yang terlihat. Peringkat & rincian poin diumumkan setelah ditutup; pemenang 3 putaran terakhir tampil di tab Kontes
  - Hewan yang terdaftar dikunci (tidak bisa di-trade, dijual, diiklankan, atau dikirim ke pesanan) sampai kontes berakhir, kecuali pendaftarannya dibatalkan atau diganti. Kalau hewannya mati, pendaftarannya gugur. Satu hewan hanya bisa terdaftar sekali per kontes
  - Hadiah otomatis ke save tepat saat putaran berakhir, 00.00 WIB (pg_cron dicek tiap hari): juara 1 $5,000 +4 reputasi, juara 2 $3,000 +3, juara 3 $1,000 +2, peserta lain +1 reputasi (v81, uang dikembalikan ke angka lama sejak v87; kontes mingguan terakhir 21–27 Des 2026 masih $5,000 +5 / $3,000 +3 / $1,000 +2)
  - Admin (tab Admin → 🏆 Kontes): ganti tema putaran ini (selama belum ada peserta), antrean tema per putaran (8 putaran berikutnya), tambah tema (morph dari Morph Dex atau sifat line-bred), matikan/aktifkan tema
- **Nilai kualitas (v67)**: setiap hewan semua spesies punya Corak, Warna, dan Bentuk (0–100, tampil ★1–5 setelah umur 6–12 bulan; axolotl langsung). Diturunkan seperti sifat line-bred (rata-rata kedua induk ± acak SD 6), mulai ★1 untuk hewan toko & hewan lama, tidak memengaruhi harga & gambar, dipakai di Kontes Morph. Bintangnya tampil di kartu Koleksi (dengan filter & urutan Kualitas), tabel Kualitas induk di Kawinkan, dan planner breeding, serta saat memilih bayi axolotl (bayi dipisah per bintang)
- **Jendela hasil kontes**: muncul sekali setelah kontes yang kamu ikuti ditutup (peringkat, hadiah, juara 1)
- **Lencana breeder** (v92, di profil): 6 lencana × 3 tingkat (Morph Dex, generasi, spesies, kualitas, pesanan, kontes) + 1 rahasia. Memberi reputasi +1/+2/+5, tidak pernah hilang, dan satu bisa dipasang di samping nama.
- **Reputasi breeder**: setiap pesanan yang dipenuhi memberi ⭐ +1 reputasi (uang tetap dibayar). Reputasi & level tampil di profil setiap pemain, di bawah namanya. Level naik di 10, 30, 60, 100 … reputasi (kebutuhan tiap level bertambah 10). Mulai level 2 datang **pembeli besar**: pesanan 2 hewan berbeda yang dikirim sekaligus, dibayar hadiah atau 250% nilai kedua hewan, dan memberi ⭐ +3. Maksimal 3 pesanan biasa + 1 pesanan pembeli besar.
- **Papan peringkat global** (di tab Global): kekayaan, Morph Dex, hewan termahal (per spesies), breeder produktif (sejak v82: jumlah perkawinan yang berhasil membuahi, dicatat mulai 22 Des 2026; dulu bayi menetas), pesanan, dan reputasi. Ada top 50, posisi kamu, dan filter teman saja.
- **Moderasi chat global**: pemain bisa melaporkan pesan (spam, kasar, penipuan trade, lainnya). Kata kasar otomatis disensor jadi ★★★ dan pesan yang sama tidak bisa dikirim lebih dari 3× dalam 5 menit. Admin bisa menghapus pesan dan membisukan pemain di chat global (1 jam, 24 jam, 7 hari, atau selamanya, dengan alasan yang terlihat oleh pemain).
- **Tab Admin** (hanya untuk admin): ringkasan angka pemain, chat, trade & laporan, antrean laporan chat, daftar pemain yang dibisukan, log tindakan admin, dan **moderasi Pasar Pemain**: daftar jualan aktif & penjualan terbaru dengan tanda mencurigakan (harga > 5× nilai, pasangan penjual–pembeli berulang, penjual & pembeli berteman), tombol **turunkan jualan** (hewan kembali ke penjual dengan alasan yang tampil di catatan breeder-nya), dan tombol **keluarkan dari riwayat harga** untuk transaksi palsu (bisa dimasukkan lagi). Ada juga **🧪 Simulator visual** untuk mencoba kombinasi gen & sifat line-bred dan langsung melihat gambar serta perkiraan nilainya (tidak mengubah save). Di tab Morph Dex, admin punya tombol **Lihat semua** untuk menampilkan kartu yang belum ditemukan (hanya tampilan, hitungan Dex tidak berubah).
- **Masukan (laporan bug & saran)**: pemain melaporkan bug (judul, deskripsi, kategori, 1–3 screenshot wajib, diperkecil otomatis di perangkat sebelum diunggah) atau mengirim saran (gambar opsional). Semua pemain bisa membaca & berkomentar, dan mendukung saran dengan 👍 (sekali per saran, tidak bisa untuk saran sendiri); saran bisa diurutkan dari dukungan terbanyak. Saat menulis judul, muncul masukan yang mirip supaya tidak dobel. Admin mengubah status (saran: Baru, Ditinjau, Direncanakan, Sedang dikerjakan, Selesai di vXX, Ditolak, Duplikat), membalas, dan menghapus. Pengirim & pendukung mendapat notifikasi saat status berubah; saran yang Selesai tampil di catatan pembaruan sebagai "Saran dari …". Kata kasar di judul, deskripsi, dan komentar disensor. Batas: 3 laporan bug + 3 saran per 24 jam.
- **Dua bahasa: Indonesia & Inggris**, bisa diganti kapan saja. Bahasa awal mengikuti bahasa browser, lalu pilihan pemain diingat.
- **3 tema warna** (Terrarium, Hutan Hujan, Samudra Malam) di Pengaturan
- **Suara & musik** yang dibuat langsung di browser (tanpa file): efek suara (termasuk suara khas tiap spesies, fanfare kontes, dan bunyi "ternyata…!" saat label line-bred terungkap), musik ambient, dan suara lingkungan yang berganti ke habitat spesiesnya saat detail hewan dibuka (hutan hujan, hutan pinus, gurun malam, akuarium, tangki air), dan suara mesin inkubator di tab Inkubator. Semua bisa diatur di Pengaturan
- **Catatan pembaruan** di Pengaturan → Tentang (semua versi, ID & EN), plus popup sekali saat ada versi baru. Riwayat teknis per versi ada di [`CHANGELOG.md`](CHANGELOG.md)

## Struktur

| File | Isi |
|---|---|
| `index.html` | Tampilan game (HTML + CSS + JavaScript) |
| `core.js` | Logika inti game (genetika, ekonomi, aksi, misi, angka peringkat); dihitung di server, dipakai browser untuk tampilan |
| `config.js` | URL & publishable key Supabase |
| `gecko-foto.js` | Gambar 2D leopard gecko dari foto berlapis (lapisan di `assets/gecko/`, dibuat `scripts/gecko-lapisan.py`) |
| `bd-foto.js` | Gambar 2D bearded dragon dari foto berlapis (lapisan di `assets/bearded/`, dibuat `scripts/bd-lapisan.py`) |
| `ball-foto.js` | Gambar 2D ball python dari foto berlapis (lapisan di `assets/ball/`, dibuat `scripts/ball-lapisan.py`) |
| `corn-foto.js` | Gambar 2D corn snake dari foto berlapis (lapisan di `assets/corn/`, dibuat `scripts/corn-lapisan.py`) |
| `hg-foto.js`, `hg-peta.js` | Gambar 2D hognose dari foto berlapis (lapisan di `assets/hognose/`, dibuat `scripts/hg-lapisan.py`; `hg-peta.js` berisi ukuran dan peta titik hasil skrip itu) |
| `af-foto.js` | Gambar 2D fat-tailed gecko dari foto berlapis (lapisan di `assets/fattail/`, dibuat skrip di `scripts/af-lapisan/`) |
| `scripts/peta-bin.py` | Membuat `assets/<spesies>/peta.bin` (cadangan peta sisik untuk browser yang mengompres ulang gambar, mis. Opera Mini) & `PETA_CEK` di `gecko-foto.js`. Jalankan setiap kali `peta.webp` berubah |
| `axo-foto.js` | Gambar 2D axolotl dari foto berlapis (lapisan di `assets/axolotl/`, dibuat `scripts/axo-lapisan.py`) |
| `rs-foto.js` | Gambar 2D kura-kura brazil dari foto berlapis (lapisan di `assets/turtle/`, dibuat `scripts/rs-lapisan.py`) |
| `foto-gerak.js` | Gerakan halus di detail hewan untuk gambar dari foto (insang axolotl, kepala kura-kura) |
| `patchnotes.js` | Catatan pembaruan untuk pemain (ID & EN), tampil di game |
| `patchnotes-arsip.js` | Catatan pembaruan lama (sebelum v75), dimuat hanya saat daftar lengkap dibuka |
| `CHANGELOG.md` | Riwayat perubahan per versi |
| `supabase/functions/game/` | Edge Function `game` (`index.ts`, `handler.js`, salinan `core.js`) |
| `supabase/schema.sql` | Tabel `profiles` & `saves` dengan Row Level Security |
| `supabase/social.sql` | Teman, chat, global chat, profil, trading (escrow) + fungsi server & realtime |
| `supabase/bugs.sql` | Masukan (laporan bug & saran), dukungan saran, komentar, admin, dan bucket Storage untuk screenshot |
| `supabase/leaderboard.sql` | Papan peringkat global (kolom `saves.rank` & fungsi `get_leaderboard`) |
| `supabase/moderation.sql` | Moderasi chat global (laporan, bisu, sensor kata), log & ringkasan admin |
| `supabase/market.sql` | Pasar Pemain: jualan harga pas, escrow, beli/batal, riwayat harga |
| `supabase/stud.sql` | Sewa pejantan: penawaran, sewa atomik, uang ke pemilik, riwayat penyewa |
| `supabase/contest.sql` | Kontes (putaran 2 hari sejak v81): tema, pergantian putaran, pendaftaran, hadiah, menu admin |
| `scripts/sync-core.sh` | Menyalin `core.js` ke Edge Function |
| `scripts/sim-economy.cjs` | Simulasi ekonomi: bot memainkan ratusan game untuk menguji keseimbangan harga |
| `assets/` | Logo, favicon, ikon aplikasi, gambar preview link, lapisan foto tiap spesies (`gecko/`, `bearded/`, `ball/`, `corn/`, `axolotl/`, `turtle/`, `hognose/`, `fattail/`), dan latar habitat (`latar/`, dibuat `scripts/latar.py`) |
| `SETUP-SUPABASE.md` | Panduan menyiapkan login, database, Storage, dan Edge Function |

Urutan menjalankan SQL di Supabase: `schema.sql` → `social.sql` → `bugs.sql` → `leaderboard.sql` → `moderation.sql` → `market.sql` → `stud.sql` → `contest.sql`, lalu deploy Edge Function `game`.

## Rencana

Sudah selesai:

- [x] Login & cloud save (Supabase)
- [x] Teman, chat & trading antar teman (escrow, divalidasi server)
- [x] Mode online server-authoritative (breeding & ekonomi dihitung server)
- [x] Batas kecepatan aksi per akun: 60/menit, 1.000/jam, 5.000/hari (v68)
- [x] Medali kontes 🥇🥈🥉 di profil pemain (v68)
- [x] Misi mingguan: kawinkan 30 pasangan, tetaskan 30 clutch, penuhi 6 pesanan, reset tiap Senin (v69)
- [x] Kartu **Bagikan hewan** (gambar 1080×1080 untuk WhatsApp/Instagram/Discord) (v68 web)
- [x] Verifikasi keamanan Cloudflare Turnstile di form Masuk, Daftar & Lupa password (v68 web)
- [x] Spesies baru: leopard gecko, axolotl & kura-kura brazil (v60)
- [x] Silsilah 3 generasi & kawin sedarah
- [x] Penyeimbangan ekonomi dengan simulasi (`scripts/sim-economy.cjs`)
- [x] Misi pemula (tutorial)
- [x] Laporan bug dengan komentar & panel admin
- [x] Kotak saran dengan dukungan 👍 (tab Masukan)
- [x] Papan peringkat global (sepanjang masa)
- [x] Moderasi chat global & ringkasan admin
- [x] Pamer hewan di chat, pemain online, cuplikan chat Global (v73 web)
- [x] Reputasi breeder & pembeli besar
- [x] Planner breeding & alat koleksi (filter, urutkan, aksi sekaligus)
- [x] Pasar Pemain (jual-beli antarpemain, harga pas, riwayat harga)
- [x] Kontes mingguan & nilai kualitas hewan (v67), tema lengkap 116 (v73)
- [x] Gambar 2D dari foto berlapis untuk semua spesies (v70–v73)

Berikutnya:

- [ ] Achievement & gelar di profil
- [ ] Peringkat musiman
- [x] Kompetisi morph: kontes mingguan (v67)
- [ ] Event berkala lain (target breeding, kontes kecantikan dengan suara pemain)
- [x] Sifat line-bred (poligenik) untuk leopard gecko: 7 nilai (warna, bintik, pola), pewarisan, label & harga
- [x] Sifat line-bred di breeding planner (tampilan induk saja, pemain menebak)
- [x] Sifat line-bred tampil di Pasar Pemain & trade (label, tabel sifat, pencarian, riwayat harga per label)
- ~~Sifat line-bred di pesanan pembeli~~ (tidak jadi, keputusan pemilik game)
- [x] Sifat line-bred untuk ball python dan axolotl
- [x] Corn snake (v65)
- [x] Bearded dragon (v70)
- [x] Hognose (v100)
- [x] African fat-tailed gecko (v101)
- [ ] Spesies berikutnya
- [ ] Perawatan & kesehatan (suhu, kelembapan, shedding, mogok makan)
- [ ] Versi aplikasi (PWA)
