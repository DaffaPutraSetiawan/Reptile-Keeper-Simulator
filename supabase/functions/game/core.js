/* =====================================================================
   Morph Lab — logika inti game (dipakai bersama oleh browser & server)
   Browser memakainya untuk mode offline; Edge Function "game" memakainya
   untuk mode online sehingga hasil breeding, pasar, dan uang dihitung server.
   Tidak boleh bergantung pada DOM, bahasa, atau penyimpanan.
   ===================================================================== */
(function(root){
'use strict';
let S=null;               // state game yang sedang diproses
// Versi logika game. Naikkan setiap kali Edge Function "game" di-deploy ulang (sama dengan nomor versi di Supabase).
const VERSION={v:102,date:'2026-12-27'};
const BUYER_COUNT=60;     // jumlah nama pembeli di kamus bahasa (30 orang + 30 toko/komunitas)

/* ========= DATA GENETIKA ========= */
// Kunci gen dibuat unik untuk semua spesies, jadi spesies sebuah genotipe bisa dikenali dari kuncinya.
// t: 'id' = co-dominan (2 salinan = bentuk super sk) · 'dom' = dominan · 'rec' = resesif · 'bel' = kompleks BEL
//  'ra' (v65) = resesif dengan dua alel mutan di satu lokus: al = [alel 1, alel 2] (nilai 1 & 2 di genotipe), mx = sifat yang tampil
//  kalau alel 1 bertemu alel 2 (Amel/Ultra → Ultramel; Motley/Stripe → Motley, karena Motley dominan atas Stripe)
//  'co' (v71) = co-dominan dengan dua alel mutan di satu lokus: al = [alel 1, alel 2] (nilai 1 & 2 di genotipe), sup = bentuk super
//  per pasangan alel [1/1, 1/2, 2/2] (Cinnamon/Black Pastel → Super Cinnamon, 8-Ball, Super Black Pastel)
//  'cr' (v101) = satu lokus, alel 1 resesif & alel 2 co-dominan: 2/0 → al[1], 1/1 → al[0], 1/2 & 2/2 → sk (Patternless/Stinger → Super Stinger)
//  'lt' (v101) = seperti dominan, tapi telur dengan dua salinan tidak pernah menetas (White Out)
const BALL_LOCI=[
 {k:'pastel',t:'id',a:'Pastel',sk:'superpastel'},
 {k:'bel',t:'bel',a:'Mojave/Lesser'},
 {k:'enchi',t:'id',a:'Enchi',sk:'superenchi'},
 {k:'yb',t:'id',a:'Yellow Belly',sk:'ivory'},
 {k:'cinnamon',t:'co',a:'Cinnamon/Black Pastel',al:['cinnamon','blackpastel'],sup:['supercinnamon','eightball','superblackpastel']},   // v71: + Black Pastel (alel 2)
 {k:'banana',t:'id',a:'Banana',sk:'superbanana'},
 {k:'fire',t:'id',a:'Fire',sk:'superfire'},                          // v71
 {k:'orangedream',t:'id',a:'Orange Dream',sk:'superorangedream'},     // v71
 {k:'spider',t:'dom',a:'Spider'},
 {k:'pinstripe',t:'dom',a:'Pinstripe'},
 {k:'leopard',t:'dom',a:'Leopard'},   // v71: dominan (menurut Morphpedia), tanpa bentuk super
 {k:'albino',t:'rec',a:'Albino'},
 {k:'piebald',t:'rec',a:'Piebald'},
 {k:'clown',t:'rec',a:'Clown'},
 {k:'axanthic',t:'rec',a:'Axanthic'},
 {k:'ghost',t:'rec',a:'Ghost'},       // v71 (nama lain: Hypo)
];
// Leopard gecko. Tiga strain albino ada di lokus berbeda, jadi Tremper × Bell tidak menghasilkan albino.
const LEO_LOCI=[
 {k:'tremper',t:'rec',a:'Tremper Albino'},
 {k:'bell',t:'rec',a:'Bell Albino'},
 {k:'rainwater',t:'rec',a:'Rainwater Albino'},
 {k:'eclipse',t:'rec',a:'Eclipse'},
 {k:'blizzard',t:'rec',a:'Blizzard'},
 {k:'murphy',t:'rec',a:'Murphy Patternless'},
 {k:'marble',t:'rec',a:'Marble Eye'},
 {k:'macksnow',t:'id',a:'Mack Snow',sk:'supersnow'},
 {k:'giant',t:'id',a:'Giant',sk:'supergiant'},
 {k:'lemonfrost',t:'id',a:'Lemon Frost',sk:'superlemonfrost'},
 {k:'enigma',t:'dom',a:'Enigma'},
 {k:'wy',t:'dom',a:'White & Yellow'},
];
// Axolotl (amfibi). Gen warna alaminya resesif; GFP & RFP adalah gen hasil rekayasa (protein berpendar) yang dominan.
// Kuncinya diberi awalan ax supaya tidak bentrok dengan Albino/Axanthic milik ball python.
const AXO_LOCI=[
 {k:'axleu',t:'rec',a:'Leucistic'},
 {k:'axalb',t:'rec',a:'Albino'},
 {k:'axmel',t:'rec',a:'Melanoid'},
 {k:'axaxa',t:'rec',a:'Axanthic'},
 {k:'axcop',t:'rec',a:'Copper'},
 {k:'gfp',t:'dom',a:'GFP'},
 {k:'rfp',t:'dom',a:'RFP'},
];
// v60: Red-eared slider (kura-kura brazil). Gen yang dicatat resesif oleh komunitas MorphMarket, plus Golden Flame
// (co-dominan, sumbernya paling lemah). Pastel, Clown & Black tidak dimasukkan (hasil suhu inkubasi), Pied belum terbukti.
// Kuncinya diberi awalan re/rs supaya tidak bentrok dengan gen spesies lain.
const RS_LOCI=[
 {k:'realb',t:'rec',a:'Albino'},
 {k:'recar',t:'rec',a:'Caramel Pink'},
 {k:'rehyp',t:'rec',a:'Hypo'},
 {k:'rechar',t:'rec',a:'Charcoal'},
 {k:'releu',t:'rec',a:'Leucistic'},
 {k:'regf',t:'id',a:'Golden Flame',sk:'resgf'},
];
// v65: Corn snake. Semua gen resesif kecuali Tessera (dominan) dan Palmetto (v72, co-dominan). Amel & Ultra satu lokus (Amel/Ultra = Ultramel), begitu juga
// Motley & Stripe (Motley/Stripe tampil Motley). Kuncinya diberi awalan cs supaya tidak bentrok dengan gen spesies lain.
const CS_LOCI=[
 {k:'csamel',t:'ra',al:['csamel','csultra'],mx:'csultramel',a:'Amel/Ultra'},
 {k:'csanery',t:'rec',a:'Anery'},
 {k:'cschar',t:'rec',a:'Charcoal'},
 {k:'cscar',t:'rec',a:'Caramel'},
 {k:'cshypo',t:'rec',a:'Hypo'},
 {k:'cslava',t:'rec',a:'Lava'},
 {k:'cslav',t:'rec',a:'Lavender'},
 {k:'csdif',t:'rec',a:'Diffused'},
 {k:'csmotley',t:'ra',al:['csmotley','csstripe'],mx:'csmotley',a:'Motley/Stripe'},
 {k:'cstess',t:'dom',a:'Tessera'},
 {k:'cshetpalm',t:'id',a:'Palmetto',sk:'cspalm'},   // v72: satu salinan = "Het Palmetto" (nama aslinya; tetap terlihat), dua salinan = Palmetto
 {k:'cscinder',t:'rec',a:'Cinder'},      // v72
 {k:'cssunk',t:'rec',a:'Sunkissed'},     // v72
 {k:'csdilute',t:'rec',a:'Dilute'},      // v72
];
// v70: Bearded dragon. Resesif Hypo, Translucent, Witblits, Zero, American Smoothie; co-dominan Leatherback (2 salinan = Silkback);
// dominan Dunner. Genetic Stripe & warna (Red, Citrus, dll.) adalah sifat line-bred, bukan gen. Kunci diberi awalan bd.
const BD_LOCI=[
 {k:'bdhypo',t:'rec',a:'Hypo'},
 {k:'bdtrans',t:'rec',a:'Translucent'},
 {k:'bdwit',t:'rec',a:'Witblits'},
 {k:'bdzero',t:'rec',a:'Zero'},
 {k:'bdleather',t:'id',a:'Leatherback',sk:'bdsilk'},
 {k:'bdsmooth',t:'rec',a:'American Smoothie'},
 {k:'bddunner',t:'dom',a:'Dunner'},
];
// v101: African fat-tailed gecko. Resesif Amel, Caramel, Ghost, Oreo, Zulu, Patternless; co-dominan Stinger (satu lokus dengan
// Patternless) & White Out (dua salinan mati di telur); dominan Stripe. Kunci diberi awalan af.
const AF_LOCI=[
 {k:'afamel',t:'rec',a:'Amel'},
 {k:'afcar',t:'rec',a:'Caramel'},
 {k:'afgho',t:'rec',a:'Ghost'},
 {k:'aforeo',t:'rec',a:'Oreo'},
 {k:'afzul',t:'rec',a:'Zulu'},
 {k:'afpat',t:'cr',al:['afpat','afstg'],sk:'afsstg',a:'Patternless'},
 {k:'afwo',t:'lt',a:'White Out'},
 {k:'afstr',t:'dom',a:'Stripe'},
];
// v100: Western hognose. Resesif Albino, Axanthic, Lavender, Toffee Belly, Evans Hypo, Caramel, Pink Pastel, Sable, Leucistic; co-dominan
// Conda (2 salinan = Superconda) & Arctic (2 salinan = Super Arctic). Kunci diberi awalan hg.
const HG_LOCI=[
 {k:'hgalb',t:'rec',a:'Albino'},
 {k:'hgaxa',t:'rec',a:'Axanthic'},
 {k:'hglav',t:'rec',a:'Lavender'},
 {k:'hgtof',t:'rec',a:'Toffee Belly'},
 {k:'hghyp',t:'rec',a:'Evans Hypo'},
 {k:'hgcar',t:'rec',a:'Caramel'},
 {k:'hgpink',t:'rec',a:'Pink Pastel'},
 {k:'hgsab',t:'rec',a:'Sable'},
 {k:'hgleu',t:'rec',a:'Leucistic'},
 {k:'hgconda',t:'id',a:'Conda',sk:'hgsconda'},
 {k:'hgarc',t:'id',a:'Arctic',sk:'hgsarc'},
];
const LOCI=BALL_LOCI;     // nama lama, tetap dipakai untuk ball python
const TL={pastel:'Pastel',superpastel:'Super Pastel',mojave:'Mojave',lesser:'Lesser',bel:'BEL',enchi:'Enchi',superenchi:'Super Enchi',yb:'Yellow Belly',ivory:'Ivory',cinnamon:'Cinnamon',supercinnamon:'Super Cinnamon',banana:'Banana',superbanana:'Super Banana',spider:'Spider',pinstripe:'Pinstripe',albino:'Albino',piebald:'Piebald',clown:'Clown',axanthic:'Axanthic',
 blackpastel:'Black Pastel',superblackpastel:'Super Black Pastel',eightball:'8-Ball',fire:'Fire',superfire:'Super Fire',orangedream:'Orange Dream',superorangedream:'Super Orange Dream',leopard:'Leopard',ghost:'Ghost',
 tremper:'Tremper Albino',bell:'Bell Albino',rainwater:'Rainwater Albino',eclipse:'Eclipse',blizzard:'Blizzard',murphy:'Murphy Patternless',marble:'Marble Eye',macksnow:'Mack Snow',supersnow:'Super Snow',giant:'Giant',supergiant:'Super Giant',lemonfrost:'Lemon Frost',superlemonfrost:'Super Lemon Frost',enigma:'Enigma',wy:'White & Yellow',
 axleu:'Leucistic',axalb:'Albino',axmel:'Melanoid',axaxa:'Axanthic',axcop:'Copper',gfp:'GFP',rfp:'RFP',
 realb:'Albino',recar:'Caramel Pink',rehyp:'Hypo',rechar:'Charcoal',releu:'Leucistic',regf:'Golden Flame',resgf:'Super Golden Flame',
 csamel:'Amel',csultra:'Ultra',csultramel:'Ultramel',csanery:'Anery',cschar:'Charcoal',cscar:'Caramel',cshypo:'Hypo',cslava:'Lava',cslav:'Lavender',csdif:'Diffused',csmotley:'Motley',csstripe:'Stripe',cstess:'Tessera',cshetpalm:'Het Palmetto',cspalm:'Palmetto',cscinder:'Cinder',cssunk:'Sunkissed',csdilute:'Dilute',
 bdhypo:'Hypo',bdtrans:'Translucent',bdwit:'Witblits',bdzero:'Zero',bdleather:'Leatherback',bdsilk:'Silkback',bdsmooth:'American Smoothie',bddunner:'Dunner',
 hgalb:'Albino',hgaxa:'Axanthic',hglav:'Lavender',hgtof:'Toffee Belly',hghyp:'Evans Hypo',hgcar:'Caramel',hgpink:'Pink Pastel',hgsab:'Sable',hgleu:'Leucistic',hgconda:'Conda',hgsconda:'Superconda',hgarc:'Arctic',hgsarc:'Super Arctic',
 afamel:'Amel',afcar:'Caramel',afgho:'Ghost',aforeo:'Oreo',afzul:'Zulu',afpat:'Patternless',afstg:'Stinger',afsstg:'Super Stinger',afwo:'White Out',afstr:'Stripe'};
// v59: penyeimbangan mengikuti kelangkaan dunia nyata — ball python Banana 140→80, Clown 520→420, Axanthic 300→360, BEL 600→450;
// axolotl Axanthic 12→18 (gen alami termahal), Copper 15→13. Tiket toko: Banana 4→7, Albino 5→6, axolotl Axanthic 5→3, Copper 4→5.
// v75: harga & tiket toko disesuaikan lagi dengan dunia nyata — leopard gecko Lemon Frost 110→215 (super 190→330, hampir tidak dijual lagi),
// Marble Eye 110→75 (setara Eclipse), Murphy Patternless 85→55 (umum); corn snake Lava 40→20 & Dilute 28→15 (hampir semurah Normal);
// axolotl dirapatkan. Tiket: Murphy 4→6, Lava 3→5, Tessera 3→4, Dilute 3→6, axolotl GFP 5→7, Copper 5→4.
// v77: bentuk super ball python dari gen co-dominan diturunkan ke ±3–4× gen tunggalnya (dunia nyata ±2–4×; sebelumnya 4–8×,
// sehingga sepasang co-dominan dari toko jauh lebih untung daripada gen resesif): BEL 450→220, Super Banana 500→250,
// Super Fire 400→200, Ivory 280→150, Super Cinnamon / Super Black Pastel / 8-Ball 260→170, Super Enchi 260→200, Super Orange Dream 320→230.
// v83: aturan pemilik game: gen co-dominan & dominan tunggal lebih murah dari gen resesif termurah spesiesnya (resesif butuh
// dua generasi & tebakan het); bentuk super ikut turun ±3× gen tunggalnya. Leopard gecko: Lemon Frost 215→50 (super 330→150),
// Giant 55→48 (super 150→145), W&Y 55→48, Enigma 50→45 (resesif termurah Tremper/Murphy $55). Corn snake: Het Palmetto 60→13
// (Palmetto 180→39), Tessera 45→12 (resesif termurah Hypo $14). Axolotl: GFP 5→2, RFP 8→3 (Leucistic/Melanoid $4).
// Bearded dragon: Dunner 35→28 (Hypo $30). Ball python & kura-kura brazil sudah sesuai, tidak diubah.
// v84: aturan diperluas (pilihan pemilik game): bentuk super (2 salinan gen co-dominan, termasuk BEL) juga harus lebih murah dari
// gen resesif termurah spesiesnya, tapi tetap lebih mahal dari gen tunggalnya. Ball python (Ghost $220): Super Banana 250→215,
// Super Orange Dream 230→210, BEL 220→205. Leopard gecko (Tremper/Murphy $55): Super Lemon Frost 150→54, Super Giant 145→53,
// Super Snow 140→52. Corn snake (Hypo $14): Het Palmetto 13→11, Palmetto 39→13. Kura-kura (Hypo $35): Super Golden Flame 90→34.
// Bearded dragon (Hypo $30): Silkback 70→29.
// v85 (keputusan pemilik game): pengali kombinasi (+35% per gen tambahan) dihapus, jadi semua harga gen di bawah ini dinaikkan
// +30% (dibulatkan) untuk mengimbangi. Aturan v83–v84 tetap terpenuhi (co-dominan, dominan & bentuk super < resesif termurah).
const TV={pastel:59,superpastel:195,mojave:72,lesser:72,bel:267,enchi:78,superenchi:260,yb:52,ivory:195,cinnamon:65,supercinnamon:221,banana:104,superbanana:280,spider:91,pinstripe:78,albino:364,piebald:494,clown:546,axanthic:468,
 blackpastel:72,superblackpastel:221,eightball:221,fire:78,superfire:260,orangedream:98,superorangedream:273,leopard:85,ghost:286,
 tremper:72,bell:98,rainwater:111,eclipse:104,blizzard:98,murphy:72,marble:98,macksnow:59,supersnow:68,giant:62,supergiant:69,lemonfrost:65,superlemonfrost:70,enigma:59,wy:62,
 axleu:5,axalb:7,axmel:5,axaxa:13,axcop:10,gfp:3,rfp:4,   // v75: jarak harga axolotl dirapatkan (dunia nyata: morph umum ±1,3–2,5× Wild Type)
 realb:52,recar:78,rehyp:46,rechar:59,releu:260,regf:39,resgf:44,
 csamel:20,csultra:33,csultramel:59,csanery:20,cschar:29,cscar:23,cshypo:18,cslava:26,cslav:46,csdif:29,csmotley:23,csstripe:26,cstess:16,   // v65: corn snake (spesies murah)
 cshetpalm:14,cspalm:17,cscinder:34,cssunk:31,csdilute:20,   // v72 (v83–v84: Palmetto turun, lihat catatan v83 & v84)
 bdhypo:39,bdtrans:59,bdwit:91,bdzero:104,bdleather:33,bdsilk:38,bdsmooth:52,bddunner:36,
 hgalb:75,hgaxa:85,hglav:125,hgtof:85,hghyp:90,hgcar:100,hgpink:130,hgsab:110,hgleu:260,hgconda:45,hgsconda:60,hgarc:50,hgsarc:70,
 afamel:100,afcar:130,afgho:145,aforeo:105,afzul:135,afpat:110,afstg:60,afsstg:85,afwo:90,afstr:50};   // v70: bearded dragon (Zero, Witblits & Wero termahal) · v100: hognose (co-dominan & bentuk supernya < Albino, resesif termurah)
const TLOC={pastel:'pastel',superpastel:'pastel',mojave:'bel',lesser:'bel',bel:'bel',enchi:'enchi',superenchi:'enchi',yb:'yb',ivory:'yb',cinnamon:'cinnamon',supercinnamon:'cinnamon',banana:'banana',superbanana:'banana',spider:'spider',pinstripe:'pinstripe',albino:'albino',piebald:'piebald',clown:'clown',axanthic:'axanthic',
 blackpastel:'cinnamon',superblackpastel:'cinnamon',eightball:'cinnamon',fire:'fire',superfire:'fire',orangedream:'orangedream',superorangedream:'orangedream',leopard:'leopard',ghost:'ghost',
 tremper:'tremper',bell:'bell',rainwater:'rainwater',eclipse:'eclipse',blizzard:'blizzard',murphy:'murphy',marble:'marble',macksnow:'macksnow',supersnow:'macksnow',giant:'giant',supergiant:'giant',lemonfrost:'lemonfrost',superlemonfrost:'lemonfrost',enigma:'enigma',wy:'wy',
 axleu:'axleu',axalb:'axalb',axmel:'axmel',axaxa:'axaxa',axcop:'axcop',gfp:'gfp',rfp:'rfp',
 realb:'realb',recar:'recar',rehyp:'rehyp',rechar:'rechar',releu:'releu',regf:'regf',resgf:'regf',
 csamel:'csamel',csultra:'csamel',csultramel:'csamel',csanery:'csanery',cschar:'cschar',cscar:'cscar',cshypo:'cshypo',cslava:'cslava',cslav:'cslav',csdif:'csdif',csmotley:'csmotley',csstripe:'csmotley',cstess:'cstess',cshetpalm:'cshetpalm',cspalm:'cshetpalm',cscinder:'cscinder',cssunk:'cssunk',csdilute:'csdilute',
 bdhypo:'bdhypo',bdtrans:'bdtrans',bdwit:'bdwit',bdzero:'bdzero',bdleather:'bdleather',bdsilk:'bdleather',bdsmooth:'bdsmooth',bddunner:'bddunner',
 hgalb:'hgalb',hgaxa:'hgaxa',hglav:'hglav',hgtof:'hgtof',hghyp:'hghyp',hgcar:'hgcar',hgpink:'hgpink',hgsab:'hgsab',hgleu:'hgleu',hgconda:'hgconda',hgsconda:'hgconda',hgarc:'hgarc',hgsarc:'hgarc',
 afamel:'afamel',afcar:'afcar',afgho:'afgho',aforeo:'aforeo',afzul:'afzul',afpat:'afpat',afstg:'afpat',afsstg:'afpat',afwo:'afwo',afstr:'afstr'};
const ALLT=Object.keys(TL);

/* ========= SPESIES ========= */
// Semua angka yang berbeda antarspesies ada di sini. 1 turn = 1 bulan; berat dalam gram.
//  fAge/mAge: umur minimal kawin · recover: jeda bulan setelah bertelur · ovul: peluang ovulasi setelah kawin
//  layIn: bulan dari ovulasi sampai bertelur · K/r: pertumbuhan logistik (H = bayi yang belum diketahui kelaminnya)
//  inc: lama inkubasi · temp: pilihan suhu inkubator
//  clutches: jumlah clutch dari sekali kawin (betina menyimpan sperma) · minLayW: musim bertelur berhenti lebih awal
//  kalau berat betina turun di bawah angka ini · slugStep: tambahan peluang telur tidak subur di tiap clutch berikutnya
//  temp: null = suhu tidak menentukan jenis kelamin (50:50) · brood: bayi menetas sebagai satu kelompok, pemain memilih
//  maksimal sekian ekor untuk disimpan dan sisanya otomatis dijual cepat (60% nilai)
const SPECIES={
 ball:{name:'ball python',orderBonus:60,code:'BP',loci:BALL_LOCI,maxAge:360,base:40,fAge:24,mAge:10,recover:8,ovul:.55,layIn:2,slug:.12,layLoss:.72,gravidLoss:.99,clutches:[1,1],minLayW:0,slugStep:0,
  K:{F:2300,M:1400,H:1850},r:{F:.14,M:.18,H:.16},hatchW:[55,95],foodBase:2,inc:2,
  temp:{min:29,max:33,mid:31,step:.5},brood:3,   // v61: bayi menetas sebagai satu kelompok, simpan maks. 3 per clutch
  eggs:f=>clamp(Math.round(2+(f.w-1300)/170+R()*2.5-1),2,11),
  mk:{baby:{a:[1,3],w:[70,180]},F:{a:[24,30],w:[1500,1900]},M:{a:[10,16],w:[550,900]}},
  pool:[['normal',8],['pastel',10],['mojave',6],['lesser',6],['enchi',6],['yb',7],['cinnamon',6],['banana',7],['spider',6],['pinstripe',6],['albino',6],['piebald',4],['clown',3],['axanthic',4],['fire',6],['blackpastel',6],['orangedream',5],['leopard',5],['ghost',5]],
  orderBase:['pastel','spider','albino','enchi'],orderSkip:['bel','superbanana','supercinnamon','superblackpastel','eightball','superfire','superorangedream']},
 leo:{name:'leopard gecko',orderBonus:30,code:'LG',loci:LEO_LOCI,maxAge:240,base:35,fAge:10,mAge:9,recover:3,ovul:.7,layIn:1,slug:.1,layLoss:.94,gravidLoss:1,clutches:[4,6],minLayW:40,slugStep:.04,
  K:{F:65,M:75,H:70},r:{F:.4,M:.4,H:.4},hatchW:[3,5],foodBase:1,inc:2,
  temp:{min:26,max:34,mid:30,step:.5},brood:1,   // v63: simpan 1 bayi per clutch, sisanya dijual otomatis
  eggs:()=>R()<.1?1:2,
  mk:{baby:{a:[1,3],w:[6,15]},F:{a:[10,14],w:[50,62]},M:{a:[9,13],w:[55,70]}},
  // tiket undian toko (v39): Normal 8 · umum 10 · sedang 5–6 · agak langka 4 · langka 2 (2 slot sejak v76, semua lewat undian)
  pool:[['normal',8],['tremper',10],['macksnow',10],['bell',6],['eclipse',6],['giant',6],['enigma',6],['blizzard',5],['wy',5],['rainwater',4],['murphy',6],['marble',2],['lemonfrost',2]],
  orderBase:['macksnow','tremper','eclipse','giant'],orderSkip:['superlemonfrost','supergiant']},
 axo:{name:'axolotl',orderBonus:10,code:'AX',loci:AXO_LOCI,maxAge:180,base:5,fAge:18,mAge:12,recover:4,ovul:.6,layIn:1,slug:.15,layLoss:.9,gravidLoss:1,clutches:[1,1],minLayW:0,slugStep:0,
  K:{F:110,M:95,H:100},r:{F:.5,M:.5,H:.5},hatchW:[2,3],foodBase:1,inc:1,
  temp:null,brood:3,
  eggs:f=>clamp(Math.round(50+(f.w-70)*1.2+R()*20-10),30,100),
  mk:{baby:{a:[2,4],w:[6,15]},F:{a:[18,24],w:[85,110]},M:{a:[12,18],w:[70,95]}},
  pool:[['normal',8],['axleu',10],['axalb',8],['axmel',7],['axaxa',3],['axcop',4],['gfp',7],['rfp',3]],
  orderBase:['axleu','axalb','axmel','gfp'],orderSkip:[]},
 // v60: kura-kura brazil. Betina jauh lebih besar dari jantan; suhu inkubasi kebalikan ball python (dingin = jantan, panas = betina).
 rs:{name:'red-eared slider',orderBonus:15,code:'RS',loci:RS_LOCI,maxAge:360,base:10,fAge:36,mAge:24,recover:6,ovul:.65,layIn:1,slug:.15,layLoss:.92,gravidLoss:1,clutches:[2,4],minLayW:900,slugStep:.04,
  K:{F:1300,M:550,H:900},r:{F:.18,M:.22,H:.2},hatchW:[7,11],foodBase:1,inc:2,
  temp:{min:26,max:32,mid:29,step:.5},brood:1,   // v61: simpan 1 bayi per clutch, sisanya dijual otomatis
  eggs:f=>clamp(Math.round(6+(f.w-900)/60+R()*4-2),6,20),
  mk:{baby:{a:[1,3],w:[12,22]},F:{a:[36,44],w:[1100,1400]},M:{a:[24,30],w:[450,600]}},
  pool:[['normal',8],['realb',10],['recar',7],['rehyp',8],['rechar',6],['releu',2],['regf',7]],
  orderBase:['realb','rehyp','regf','rechar'],orderSkip:['resgf']},
 // v65: corn snake (v66: simpan maks. 2 bayi per clutch). Dewasa ±18–36 bulan, 5–34 telur per clutch (rata-rata ±12), inkubasi ±2 bulan, bisa bertelur clutch kedua
 // dari sekali kawin. Jenis kelamin ditentukan kromosom (ZZ/ZW), jadi suhu tidak berpengaruh (50:50). Umur di penangkaran ±21 tahun.
 cs:{name:'corn snake',orderBonus:12,code:'CS',loci:CS_LOCI,maxAge:252,base:10,fAge:24,mAge:18,recover:6,ovul:.7,layIn:1,slug:.1,layLoss:.8,gravidLoss:1,clutches:[1,2],minLayW:330,slugStep:.05,
  K:{F:560,M:620,H:590},r:{F:.21,M:.21,H:.21},hatchW:[7,12],foodBase:1,inc:2,
  temp:null,brood:2,   // v66: simpan maks. 2 bayi per clutch (keputusan pemilik game; v65: 3)
  eggs:f=>clamp(Math.round(8+(f.w-400)/40+R()*6-3),6,24),
  mk:{baby:{a:[1,3],w:[9,20]},F:{a:[24,30],w:[400,520]},M:{a:[18,24],w:[380,500]}},
  pool:[['normal',8],['csamel',10],['csanery',9],['cshypo',8],['cscar',6],['cschar',6],['csdif',5],['csmotley',7],['csstripe',6],['cslav',4],['cslava',5],['cstess',4],['csultra',4],['cssunk',5],['cscinder',4],['csdilute',6],['cshetpalm',2]],
  orderBase:['csamel','csanery','cshypo','csmotley'],orderSkip:['cspalm']},
 // v70: bearded dragon. Dewasa ±8–18 bulan (breeder menyarankan 18 untuk betina), 11–30 telur per clutch, 3–4 clutch dari sekali
 // kawin (selang 3–4 minggu), inkubasi 55–75 hari, berat dewasa ±300–550 g, menetas ±4 g, umur ±8–15 tahun.
 // Jenis kelamin: kromosom ZZ/ZW, tapi embrio ZZ berbalik jadi betina kalau diinkubasi di atas 32 °C (bdRev, lihat inkubator).
 bd:{name:'bearded dragon',orderBonus:15,code:'BD',loci:BD_LOCI,maxAge:144,base:30,fAge:18,mAge:12,recover:4,ovul:.7,layIn:1,slug:.12,layLoss:.9,gravidLoss:1,clutches:[3,4],minLayW:300,slugStep:.04,
  K:{F:430,M:480,H:455},r:{F:.45,M:.45,H:.45},hatchW:[3,5],foodBase:1,inc:2,
  temp:{min:27,max:34,mid:29,step:.5},brood:2,
  eggs:f=>clamp(Math.round(10+(f.w-320)/12+R()*6-3),8,30),
  mk:{baby:{a:[1,3],w:[6,25]},F:{a:[18,24],w:[380,460]},M:{a:[12,18],w:[400,480]}},
  pool:[['normal',8],['bdhypo',10],['bdleather',10],['bdtrans',7],['bddunner',6],['bdsmooth',4],['bdwit',3],['bdzero',3]],
  orderBase:['bdhypo','bdleather','bdtrans','bddunner'],orderSkip:['bdsilk']},
 // v100: western hognose. Betina jauh lebih besar dari jantan (±320 g / ±115 g); siap kawin ♀ 24 bulan (≥ ±230 g) / ♂ 12 bulan, 4–25 telur (rata-rata ±10),
 // 1–2 clutch dari sekali kawin, inkubasi 50–65 hari, menetas 5–9 g, umur 15–20 tahun. Kelamin ZZ/ZW, suhu tidak berpengaruh.
 hg:{name:'hognose',orderBonus:18,code:'HG',loci:HG_LOCI,maxAge:216,base:35,fAge:24,mAge:12,recover:6,ovul:.65,layIn:1,slug:.1,layLoss:.8,gravidLoss:1,clutches:[1,2],minLayW:240,slugStep:.05,
  K:{F:320,M:115,H:215},r:{F:.21,M:.27,H:.24},hatchW:[5,9],foodBase:1,inc:2,
  temp:null,brood:2,
  eggs:f=>clamp(Math.round(5+(f.w-230)/14+R()*6-2),4,22),
  mk:{baby:{a:[1,3],w:[7,14]},F:{a:[24,30],w:[240,300]},M:{a:[12,18],w:[70,100]}},
  pool:[['normal',8],['hgalb',8],['hgconda',8],['hgaxa',6],['hgarc',6],['hgtof',6],['hghyp',5],['hgcar',4],['hgsab',4],['hglav',3],['hgpink',3],['hgleu',1]],
  orderBase:['hgalb','hgconda','hgaxa','hgarc'],orderSkip:['hgsconda','hgsarc']},
 // v101: African fat-tailed gecko. Breeder: ♂ mulai 7 bulan (≥ 40 g), ♀ 8 bulan (≥ 45 g), 3–5 clutch × 2 telur setahun, inkubasi 43–70 hari,
 // menetas ±4 g, umur 15–20 tahun. Suhu menentukan kelamin: 28–29 °C kebanyakan betina, 31–32 °C kebanyakan jantan.
 af:{name:'fat-tailed gecko',orderBonus:30,code:'FT',loci:AF_LOCI,maxAge:216,base:45,fAge:10,mAge:8,recover:4,ovul:.7,layIn:1,slug:.1,layLoss:.94,gravidLoss:1,clutches:[3,5],minLayW:38,slugStep:.04,
  K:{F:60,M:75,H:67},r:{F:.4,M:.4,H:.4},hatchW:[3,5],foodBase:1,inc:2,
  temp:{min:26,max:33,mid:30,step:.5},brood:1,
  eggs:()=>R()<.1?1:2,
  mk:{baby:{a:[1,3],w:[6,14]},F:{a:[10,14],w:[45,57]},M:{a:[8,12],w:[48,66]}},
  pool:[['normal',8],['afstr',8],['afamel',8],['aforeo',8],['afpat',6],['afwo',6],['afstg',5],['afcar',4],['afzul',4],['afgho',3]],
  orderBase:['afstr','afamel','aforeo','afpat'],orderSkip:['afsstg']},
};
const SPECIES_LIST=Object.keys(SPECIES);
const TSP={};for(const sp of SPECIES_LIST)for(const l of SPECIES[sp].loci){TSP[l.k]=sp;if(l.sk)TSP[l.sk]=sp;if(l.al){for(const a of l.al)TSP[a]=sp;if(l.mx)TSP[l.mx]=sp}if(l.sup)for(const a of l.sup)TSP[a]=sp}
TSP.mojave=TSP.lesser='ball';
for(const sp of SPECIES_LIST)SPECIES[sp].traits=ALLT.filter(t=>TSP[t]===sp);
// spesies sebuah objek (ular, clutch, listing pasar, pesanan); data lama tanpa sp = ball python
const spOf=x=>(x&&x.sp&&SPECIES[x.sp])?x.sp:'ball';
const spOfG=g=>!g?'ball':g.tremper!==undefined?'leo':g.axalb!==undefined?'axo':g.realb!==undefined?'rs':g.csamel!==undefined?'cs':g.bdhypo!==undefined?'bd':g.hgalb!==undefined?'hg':g.afamel!==undefined?'af':'ball';
const spOfTr=tr=>{for(const t of tr||[])if(TSP[t]&&TSP[t]!=='ball')return TSP[t];return 'ball'};
const lociOf=g=>SPECIES[spOfG(g)].loci;
const ALL_LOCI=[...BALL_LOCI,...LEO_LOCI,...AXO_LOCI,...RS_LOCI,...CS_LOCI,...BD_LOCI,...HG_LOCI,...AF_LOCI];
// gen resesif (termasuk alel lokus 'ra', mis. Amel, Ultra, Motley, Stripe; Ultramel tidak, karena butuh dua alel berbeda)
const isRec=k=>ALL_LOCI.some(l=>(l.k===k&&l.t==='rec')||(l.t==='ra'&&l.al.includes(k))||(l.t==='cr'&&l.al[0]===k));
// hanya lokus resesif biasa: anak visual membuktikan kedua induk het (lokus 'ra' punya aturan sendiri, raProve)
const isRec1=k=>ALL_LOCI.some(l=>l.k===k&&l.t==='rec');
// label gen untuk pesan event pasar: gen spesies selain ball python diberi nama spesiesnya
const tlabel=t=>TL[t]+(TSP[t]&&TSP[t]!=='ball'?' ('+SPECIES[TSP[t]].name+')':'');

/* ========= UTIL ========= */
const R=Math.random;
const pick=a=>a[Math.floor(R()*a.length)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const money=n=>(n<0?'-$':'$')+Math.abs(Math.round(n)).toLocaleString('en-US');
const fmt=n=>Math.round(n).toLocaleString('en-US');
const rint=([a,b])=>a+Math.floor(R()*(b-a+1));

/* ========= STATE ========= */
const mi=()=>(8+S.turn)%12;
const yr=()=>1+Math.floor((8+S.turn)/12);
const cap=()=>S.racks*10;
// Harga rak naik $5.000 setiap pembelian: rak ke-3 $5.000, ke-4 $10.000, ke-5 $15.000, ke-6 $20.000, dst. (2 rak pertama gratis dari awal)
const RACK_BASE=5000,RACK_STEP=5000,START_RACKS=2;
const rackPrice=()=>RACK_BASE+RACK_STEP*Math.max(0,S.racks-START_RACKS);
// Jual rak: uang kembali 50% dari harga rak terakhir yang dibeli; 2 rak awal (gratis) tidak bisa dijual.
// Hewan boleh melebihi kapasitas baru (kena biaya space darurat seperti biasa).
const RACK_REFUND=.5;
const rackRefund=()=>S.racks>START_RACKS?Math.round((RACK_BASE+RACK_STEP*(S.racks-1-START_RACKS))*RACK_REFUND):0;
// Catatan disimpan sebagai kunci + parameter supaya ikut berganti bahasa.
// Catatan breeder maksimal LOG_MAX entri: entri baru masuk di atas, yang paling lama terhapus.
const LOG_MAX=50;   // v88: 100 → 50 (save lebih kecil)
function trimLog(){if(!Array.isArray(S.log))S.log=[];if(S.log.length>LOG_MAX)S.log.length=LOG_MAX}
function log(m,p,k){S.log.unshift({w:S.turn,m,p:p||{},k:k||'info'});trimLog()}

/* ========= GENETIKA ========= */
const emptyGeno=sp=>Object.fromEntries(SPECIES[sp||'ball'].loci.map(l=>[l.k,[0,0]]));
function G(spec,sp){const g=emptyGeno(sp);for(const k in spec)g[k]=spec[k].slice();return g}
function locusTraits(l,a){const n=(a[0]?1:0)+(a[1]?1:0);
 if(l.t==='id')return n===1?[l.k]:n===2?[l.sk]:[];
 if(l.t==='bel')return n===1?[(a[0]||a[1])===1?'mojave':'lesser']:n===2?['bel']:[];
 if(l.t==='co')return n===1?[l.al[(a[0]||a[1])-1]]:n===2?[l.sup[a[0]+a[1]-2]]:[];
 if(l.t==='dom'||l.t==='lt')return n?[l.k]:[];
 if(l.t==='cr')return n===2?[a[0]===1&&a[1]===1?l.al[0]:l.sk]:a[0]===2||a[1]===2?[l.al[1]]:[];
 if(l.t==='ra')return n===2?[a[0]===a[1]?l.al[a[0]-1]:l.mx]:[];
 return n===2?[l.k]:[]}
function traitsOf(g){const o=[];for(const l of lociOf(g))o.push(...locusTraits(l,g[l.k]||[0,0]));return o}
const INC_ORDER=['superpastel','pastel','superenchi','enchi','superorangedream','orangedream','superfire','fire','superbanana','banana','eightball','superblackpastel','blackpastel','supercinnamon','cinnamon','mojave','lesser','bel','yb','ivory'];
const BLABEL={'1,1':'Super Mojave','2,2':'Super Lesser','1,2':'Mojave Lesser','2,1':'Mojave Lesser'};
const LEO_ORDER=['supergiant','giant','supersnow','macksnow','superlemonfrost','lemonfrost','wy','enigma','murphy','blizzard','marble','eclipse','tremper','bell','rainwater'];
// v57: + Queen Bee (Lesser + Pastel + Spider), Bumble Belly (Pastel + Spider + Yellow Belly), Super Blast (Pinstripe + Super Pastel),
//  Killer Pied (Piebald + Super Pastel), Pumpkin Pied (Piebald + Yellow Belly), dan kombinasi warna Silver Bullet (Super Cinnamon + Pastel),
//  Sterling (Cinnamon + Super Pastel), Pewter (Cinnamon + Pastel), Savannah (Cinnamon + Mojave). Urutan: pola → Pied → warna,
//  jadi nama kombinasi lama tidak berubah.
// v71: + Humble Bee (Ghost + Pastel + Spider), Honey Bee (Ghost + Spider), Black Bee (Black Pastel + Spider), Firefly (Fire + Pastel),
//  Super Fly (Fire + Super Pastel), Black Pewter (Black Pastel + Pastel). Silver Bullet juga untuk 8-Ball / Super Black Pastel + Pastel.
function nameBall(tr,g){
 const s=new Set(tr);let combo='',pied='',col='';
 const take=(...k)=>{if(k.every(x=>s.has(x))){k.forEach(x=>s.delete(x));return true}return false};
 if(take('pastel','spider','pinstripe'))combo='Spinnerblast';
 else if(take('superpastel','spider'))combo='Killer Bee';
 else if(take('lesser','pastel','spider'))combo='Queen Bee';
 else if(take('pastel','spider','yb'))combo='Bumble Belly';
 else if(take('ghost','pastel','spider'))combo='Humble Bee';
 else if(take('pastel','spider'))combo='Bumblebee';
 else if(take('superpastel','pinstripe'))combo='Super Blast';
 else if(take('pastel','pinstripe'))combo='Lemon Blast';
 else if(take('spider','pinstripe'))combo='Spinner';
 else if(take('ghost','spider'))combo='Honey Bee';
 else if(take('blackpastel','spider'))combo='Black Bee';
 else if(take('fire','superpastel'))combo='Super Fly';
 else if(take('fire','pastel'))combo='Firefly';
 if(take('superpastel','piebald'))pied='Killer Pied';else if(take('piebald','yb'))pied='Pumpkin Pied';
 if(take('supercinnamon','pastel')||take('eightball','pastel')||take('superblackpastel','pastel'))col='Silver Bullet';else if(take('cinnamon','superpastel'))col='Sterling';
 else if(take('cinnamon','pastel'))col='Pewter';else if(take('blackpastel','pastel'))col='Black Pewter';else if(take('cinnamon','mojave'))col='Savannah';
 const out=[];if(col)out.push(col);
 for(const k of INC_ORDER)if(s.has(k))out.push(k==='bel'&&g?BLABEL[g.bel.join(',')]+' (BEL)':TL[k]);
 if(s.has('spider'))out.push('Spider');if(s.has('pinstripe'))out.push('Pinstripe');if(s.has('leopard'))out.push('Leopard');
 if(combo)out.push(combo);
 if(s.has('ghost'))out.push('Ghost');
 if(s.has('clown'))out.push('Clown');if(s.has('piebald'))out.push('Piebald');if(pied)out.push(pied);
 if(s.has('albino')&&s.has('axanthic'))out.push('Snow');else{if(s.has('axanthic'))out.push('Axanthic');if(s.has('albino'))out.push('Albino')}
 return out.length?out.join(' '):'Normal'}
// Nama kombinasi leopard gecko (RAPTOR = Tremper Albino + Eclipse, dst.).
// v46: Calcite = Bell + Eclipse + W&Y + Mack Snow + Enigma · Cyclone = Rainwater + Eclipse + Murphy · Banana (Blazing) Blizzard
// v96: White Knight = Bell + Eclipse + Blizzard · Stealth = Bell + Eclipse + Mack Snow + Enigma · Predator = Bell + Eclipse + Murphy ·
//  Snowflake = Tremper + Eclipse + Murphy + Mack Snow · Super Platinum = Super Snow + Murphy.
// v97: Super RADAR = RADAR + Super Snow · Super Typhoon = Typhoon + Super Snow (seperti Super RAPTOR) · Black Hole = Eclipse + Mack Snow + Enigma
//  (tanpa albino) · BEE = Eclipse + Enigma · Crystal = Rainwater + Eclipse + Mack Snow + Enigma · Aurora = Bell + White & Yellow (tanpa Eclipse & Blizzard).
//  Vortex (Rainwater + Eclipse + Murphy + Enigma) sengaja tidak ada: Murphy menutup Enigma (CT_HIDE), jadi tampak sama dengan Cyclone (keputusan pemilik game)
function nameLeo(tr){
 const s=new Set(tr);let combo='';
 const take=(...k)=>{if(k.every(x=>s.has(x))){k.forEach(x=>s.delete(x));return true}return false};
 if(take('tremper','eclipse')){
  if(take('macksnow','enigma'))combo='Dreamsickle';
  else if(take('blizzard'))combo='Diablo Blanco';
  else if(take('murphy','macksnow'))combo='Snowflake';
  else if(take('murphy'))combo='Ember';
  else if(take('enigma'))combo='Nova';
  else if(take('supersnow'))combo='Super RAPTOR';
  else combo='RAPTOR';
 }
 else if(take('bell','eclipse'))combo=take('wy','macksnow','enigma')?'Calcite':take('macksnow','enigma')?'Stealth':take('blizzard')?'White Knight':take('murphy')?'Predator':take('supersnow')?'Super RADAR':'RADAR';
 else if(take('rainwater','eclipse'))combo=take('murphy')?'Cyclone':s.has('blizzard')?'Typhoon':take('macksnow','enigma')?'Crystal':take('supersnow')?'Super Typhoon':'Typhoon';   // Blizzard menutup Super Snow
 else if(take('supersnow','eclipse'))combo='Total Eclipse';
 else if(!s.has('blizzard')&&!s.has('murphy')&&take('eclipse','macksnow','enigma'))combo='Black Hole';   // Blizzard & Murphy menutup Enigma
 else if(!s.has('blizzard')&&!s.has('murphy')&&take('eclipse','enigma'))combo='BEE';
 // Blizzard + albino = Blazing Blizzard; Blizzard + Murphy = Banana Blizzard; ketiganya = Banana Blazing Blizzard
 if(!combo&&s.has('blizzard')){const a=['tremper','bell','rainwater'].find(x=>s.has(x)),ban=s.has('murphy');
  const pre=a&&a!=='tremper'?TL[a].replace(' Albino','')+' ':'';
  if(a||ban){s.delete('blizzard');if(a)s.delete(a);if(ban)s.delete('murphy');combo=pre+(ban?'Banana ':'')+(a?'Blazing ':'')+'Blizzard'}}
 if(!combo&&take('supersnow','murphy'))combo='Super Platinum';
 if(!combo&&take('bell','wy'))combo='Aurora';
 const out=[];for(const k of LEO_ORDER)if(s.has(k))out.push(TL[k]);
 if(combo)out.push(combo);
 return out.length?out.join(' '):'Normal'}
// Nama axolotl: albino digabung dengan gen lain jadi White / Axanthic / Melanoid / Golden Albino; tanpa gen = Wild Type.
function nameAxo(tr){
 const s=new Set(tr);let alb='',mac=false;
 // v56: MAC = Melanoid + Axanthic + Copper (tanpa albino). v62: ditulis kapital karena singkatan dari ketiga gen itu
 if(!s.has('axalb')&&s.has('axaxa')&&s.has('axcop')&&s.has('axmel')){['axaxa','axcop','axmel'].forEach(k=>s.delete(k));mac=true}
 if(s.has('axalb')){s.delete('axalb');
  if(s.has('axleu')){s.delete('axleu');alb='White Albino'}
  else if(s.has('axaxa')){s.delete('axaxa');alb='Axanthic Albino'}
  else if(s.has('axmel')){s.delete('axmel');alb='Melanoid Albino'}
  else alb='Golden Albino'}
 const out=[];for(const k of ['gfp','rfp','axcop','axleu','axaxa','axmel'])if(s.has(k))out.push(TL[k]);
 if(mac)out.push('MAC');if(alb)out.push(alb);
 return out.length?out.join(' '):'Wild Type'}
// v60: nama kura-kura brazil. Kombinasi bernama: Lubino = Leucistic + Albino, Snow = Albino + Caramel Pink,
// Hybino = Hypo + Albino (urutan prioritas ini kalau albino bertemu lebih dari satu gen). Gen lain disebut di depannya.
function nameRs(tr){
 const s=new Set(tr);let combo='';
 if(s.has('realb')){
  if(s.has('releu')){s.delete('releu');combo='Lubino'}
  else if(s.has('recar')){s.delete('recar');combo='Snow'}
  else if(s.has('rehyp')){s.delete('rehyp');combo='Hybino'}
  if(combo)s.delete('realb')}
 const out=[];for(const k of ['resgf','regf','rechar','rehyp','recar','releu','realb'])if(s.has(k))out.push(TL[k]);
 if(combo)out.push(combo);
 return out.length?out.join(' '):'Normal'}
// v65: nama corn snake. Kombinasi warna bernama diambil dari yang paling besar (4 gen → 3 gen → 2 gen), boleh lebih dari satu
// (mis. Amber + Diamond). Gen warna sisanya disebut di depan, kombinasi di tengah, gen pola (Motley, Stripe, Tessera) di belakang:
// "Hypo Avalanche", "Snow Motley", "Fire Tessera", "Amel Palmetto". Kombinasi hanya memakai Amel asli (Ultra/Ultramel disebut sendiri).
// v72: + Peppermint, Blue, Honey, Orchid, Shatter (di akhir daftar, jadi nama kombinasi lama tidak berubah).
const CS_COMBOS=[
 [['csamel','csanery','csdif','cslava'],'Lavalanche'],[['csamel','csanery','cschar','cshypo'],'Powder'],[['csamel','csanery','cschar','csdif'],'Quartz'],
 [['csamel','csanery','csdif'],'Avalanche'],[['csamel','csanery','cslav'],'Snopal'],[['csamel','cschar','csdif'],'Whiteout'],[['csamel','cscar','csdif'],'Sulfur'],[['csamel','csanery','cscar'],'Xanthic Snow'],
 [['csamel','csanery'],'Snow'],[['csamel','cschar'],'Blizzard'],[['csamel','cscar'],'Butter'],[['csamel','csdif'],'Fire'],[['csamel','cslava'],'Lavamel'],[['csamel','cslav'],'Opal'],
 [['csanery','cshypo'],'Ghost'],[['csanery','csdif'],'Granite'],[['csanery','cslava'],'Ice'],[['csanery','cslav'],'Moonstone'],
 [['cschar','csdif'],'Pewter'],[['cschar','cshypo'],'Phantom'],[['cschar','cslava'],'Diamond'],[['cscar','cshypo'],'Amber'],[['cscar','cslava'],'Topaz'],[['csdif','cslav'],'Plasma'],
 [['csamel','cscinder'],'Peppermint'],[['csanery','csdilute'],'Blue'],[['cscar','cssunk'],'Honey'],[['cslav','cssunk'],'Orchid'],[['cscinder','cssunk'],'Shatter']];
const CS_COLOR=['csultramel','csultra','csamel','csanery','cschar','cscar','cshypo','cslava','cslav','csdif','cscinder','cssunk','csdilute'],CS_PATTERN=['csmotley','csstripe','cstess','cshetpalm','cspalm'];
function nameCorn(tr){const s=new Set(tr),combo=[];
 for(const [k,n] of CS_COMBOS)if(k.every(x=>s.has(x))){k.forEach(x=>s.delete(x));combo.push(n)}
 const out=[];for(const k of CS_COLOR)if(s.has(k))out.push(TL[k]);out.push(...combo);for(const k of CS_PATTERN)if(s.has(k))out.push(TL[k]);
 return out.length?out.join(' '):'Normal'}
// v70: nama bearded dragon. Urutan: Dunner → Hypo → Translucent → sisik (Silkback / Microscale / Leatherback / American Smoothie)
// → pola (Wero / Witblits / Zero). Kombinasi bernama: Wero = Witblits + Zero, Microscale = Leatherback + American Smoothie.
function nameBd(tr){const s=new Set(tr),out=[];
 if(s.has('bddunner'))out.push('Dunner');if(s.has('bdhypo'))out.push('Hypo');if(s.has('bdtrans'))out.push('Translucent');
 if(s.has('bdsilk'))out.push('Silkback');else if(s.has('bdleather')&&s.has('bdsmooth'))out.push('Microscale');else if(s.has('bdleather'))out.push('Leatherback');
 if(s.has('bdsmooth')&&!s.has('bdleather'))out.push('American Smoothie');
 if(s.has('bdwit')&&s.has('bdzero'))out.push('Wero');else{if(s.has('bdwit'))out.push('Witblits');if(s.has('bdzero'))out.push('Zero')}
 return out.length?out.join(' '):'Normal'}
// v100: nama hognose. Kombinasi bernama diambil dari yang paling besar, lalu gen warna sisanya. Urutan: Arctic → gen warna → kombinasi → Conda:
// "Sable Conda", "Arctic Yeti", "Super Arctic Sunburst". Gen yang tertutup Albino (Evans Hypo, Caramel, Pink Pastel) atau Leucistic (semua) tidak
// membentuk kombinasi (keputusan pemilik game).
const HG_COMBOS=[
 [['hgalb','hgaxa','hgsarc','hgconda'],'Summit'],
 [['hgalb','hgaxa','hgsconda'],'Super Yeti'],[['hgalb','hgaxa','hgconda'],'Yeti'],[['hgalb','hgaxa','hgsab'],'Snowburst'],[['hgaxa','hgcar','hghyp'],'Frost Bite'],[['hgcar','hghyp','hgsab'],'Permafrost'],
 [['hgalb','hgsab','hgconda'],'Solar Flare'],[['hgaxa','hgtof','hgconda'],'Thallium'],[['hgalb','hgsarc','hgconda'],"Bub's Daddy"],[['hgalb','hgarc','hgconda'],'AAA'],
 [['hgalb','hgaxa'],'Snow'],[['hgalb','hglav'],'Coral'],[['hgalb','hgsab'],'Sunburst'],[['hgalb','hgtof'],'Toffee Glow'],
 [['hgaxa','hglav'],'Mercury'],[['hgaxa','hgtof'],'Toxic'],[['hgaxa','hgsab'],'Stormcloud'],[['hgaxa','hghyp'],'Ghost'],[['hgaxa','hgcar'],'Caramel Snow'],
 [['hgsab','hgtof'],'Mai Tai'],[['hghyp','hglav'],'Purple Haze'],[['hghyp','hgtof'],'Ignition'],[['hgcar','hghyp'],'Frost'],[['hgpink','hgsab'],'Sunset'],[['hgpink','hghyp'],'Pink Glow'],
 [['hgalb','hgsarc'],'Sub Zero'],[['hgsarc','hglav'],'Moonstone'],[['hgarc','hglav'],'Moondust'],[['hgpink','hgconda'],'Pink Panther'],[['hgtof','hgsconda'],'Candy'],
 [['hgarc','hgsconda'],'Platinum'],[['hgarc','hgconda'],'Grey Fog']];
const HG_ALB_HIDE=['hghyp','hgcar','hgpink'];   // tertutup Albino: pigmen gelapnya sudah tidak ada
function nameHg(tr){const s=new Set(tr),combo=[],leu=s.has('hgleu'),alb=s.has('hgalb');
 if(!leu)for(const [k,n] of HG_COMBOS)if(k.every(x=>s.has(x))&&!(alb&&k.some(x=>HG_ALB_HIDE.includes(x)))){k.forEach(x=>s.delete(x));combo.push(n)}
 const out=[],add=L=>{for(const k of L)if(s.has(k)){s.delete(k);out.push(TL[k])}};
 add(['hgsarc','hgarc']);if(!alb)add(HG_ALB_HIDE);add(['hgtof','hgsab','hglav','hgaxa','hgalb']);
 out.push(...combo);add(HG_ALB_HIDE);add(['hgconda','hgsconda','hgleu']);   // gen yang tertutup Albino disebut di belakang: "Snow Caramel" (bukan Caramel Snow)
 return out.length?out.join(' '):'Normal'}
// v101: fat-tailed gecko. Amel menutup Caramel & Ghost (pigmen gelapnya sudah tidak ada)
const AF_COMBOS=[[['afgho','aforeo','afpat'],'Purple Haze'],[['afamel','aforeo'],'Snow'],[['afcar','aforeo'],'Caramel Snow'],[['afsstg','afstr'],'Super Zero'],[['afstg','afstr'],'Zero']];
const AF_AMEL_HIDE=['afcar','afgho'];
function nameAf(tr){const s=new Set(tr),col=[],zero=[],am=s.has('afamel');
 for(const [k,n] of AF_COMBOS)if(k.every(x=>s.has(x))&&!(am&&k.some(x=>AF_AMEL_HIDE.includes(x)))){k.forEach(x=>s.delete(x));(n.endsWith('Zero')?zero:col).push(n)}
 const out=[],add=ks=>{for(const k of ks)if(s.has(k)){out.push(TL[k]);s.delete(k)}};
 add(['afwo','afstr']);if(!am)add(AF_AMEL_HIDE);add(['afamel','aforeo']);out.push(...col);add(AF_AMEL_HIDE);add(['afzul']);out.push(...zero);add(['afpat','afstg','afsstg']);
 return out.length?out.join(' '):'Normal'}
function nameOf(tr,g,sp){sp=sp||(g?spOfG(g):spOfTr(tr));return sp==='leo'?nameLeo(tr):sp==='axo'?nameAxo(tr):sp==='rs'?nameRs(tr):sp==='cs'?nameCorn(tr):sp==='bd'?nameBd(tr):sp==='hg'?nameHg(tr):sp==='af'?nameAf(tr):nameBall(tr,g)}
const fullName=s=>nameOf(traitsOf(s.g),s.g,spOfG(s.g));
const code=s=>SPECIES[spOfG(s.g)].code+'-'+String(s.id).padStart(4,'0');
/* ---- Lokus 'ra' (v65): het dicatat per alel di s.hp[alel] ----
   Hewan yang tidak tampil di lokus itu: s.hp[alel 1] & s.hp[alel 2] = peluang membawa satu salinan alel tsb. (paling banyak satu,
   karena dua alel mutan pasti tampil). Hewan yang tampil Motley (mx = alel 1) bisa menyembunyikan Stripe: s.hp[alel 2] = peluang
   genotipenya Motley/Stripe. Hewan lain yang tampil di lokus itu genotipenya sudah pasti. */
// het tersembunyi yang diketahui pemain: {alel: peluang}
function raHid(s,l){const tr=traitsOf(s.g),h=s.hp||{},[A,B]=l.al,o={};
 if(tr.includes(B)||(l.mx!==A&&tr.includes(l.mx)))return o;
 if(tr.includes(A)){if(l.mx===A&&h[B]>0)o[B]=Math.min(1,h[B]);return o}
 if(h[A]>0)o[A]=Math.min(1,h[A]);if(h[B]>0)o[B]=Math.min(1,h[B]);return o}
/* ---- Lokus 'cr' (v101, Patternless/Stinger) ---- s.hp[alel 1] = peluang membawa satu Patternless untuk hewan yang tidak tampil di lokus itu,
   atau peluang genotipenya Stinger/Patternless untuk Super Stinger. Hewan Stinger pasti tidak membawa Patternless. */
function crHid(s,l){const tr=traitsOf(s.g),[A,B]=l.al,h=(s.hp||{})[A]||0;return h>0&&!tr.includes(A)&&!tr.includes(B)?{[A]:Math.min(1,h)}:{}}
const alHid=(s,l)=>l.t==='cr'?crHid(s,l):raHid(s,l);
// peluang (sepengetahuan pemain) induk menurunkan [alel normal, alel 1, alel 2]
function raPass(s,l){const tr=traitsOf(s.g),h=alHid(s,l),[A,B]=l.al;
 if(l.t==='cr'){if(tr.includes(A))return[0,1,0];if(tr.includes(B))return[.5,0,.5];const q=(h[A]||0)/2;return tr.includes(l.sk)?[0,q,1-q]:[1-q,q,0]}
 if(l.mx!==A&&tr.includes(l.mx))return[0,.5,.5];
 if(tr.includes(B))return[0,0,1];
 if(tr.includes(A)){const q=h[B]||0;return[0,1-q/2,q/2]}
 const p1=(h[A]||0)/2,p2=(h[B]||0)/2;return[1-p1-p2,p1,p2]}
function raPairs(m,f,l){const a=raPass(m,l),b=raPass(f,l),o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){const p=a[i]*b[j];if(p>0)o.push({g:[i,j],p})}return o}
function hetText(s){const v=new Set(traitsOf(s.g));const o=[];
 const put=(p,a)=>{if(p<0.01)return;o.push(p>=0.999?'het '+a:Math.round(p*100)+'% pos het '+a)};
 for(const l of lociOf(s.g)){if(l.t==='ra'||l.t==='cr'){const h=alHid(s,l);for(const k of l.al)if(h[k])put(h[k],TL[k]);continue}
  if(l.t!=='rec'||v.has(l.k))continue;put((s.hp||{})[l.k]||0,l.a)}return o.join(', ')}
// peluang (sepengetahuan pemain) induk menurunkan alel resesif
function transmitP(s,l){return traitsOf(s.g).includes(l.k)?1:((s.hp||{})[l.k]||0)*0.5}
// Het calon anak. Lokus 'ra': hp[alel] berlaku untuk anak yang tidak tampil di lokus itu; hp[l.k+'~'] = peluang Motley/Stripe untuk
// anak yang tampil Motley (dipindah ke hp[alel 2] oleh settleHp saat bayinya jadi hewan).
function childHp(m,f){const hp={};for(const l of lociOf(f.g)){
  if(l.t==='ra'){const [A,B]=l.al;let nv=0,pa=0,pb=0,mv=0,ms=0;
   for(const {g:[i,j],p} of raPairs(m,f,l)){if(!i||!j){nv+=p;if(i===1||j===1)pa+=p;if(i===2||j===2)pb+=p}else if(l.mx===A&&i!==j){mv+=p;ms+=p}else if(l.mx===A&&i===1)mv+=p}
   if(nv>0){if(pa>0)hp[A]=pa/nv;if(pb>0)hp[B]=pb/nv}if(mv>0&&ms>0)hp[l.k+'~']=ms/mv;continue}
  if(l.t==='cr'){const A=l.al[0];let nv=0,pa=0,sv=0,ss=0;
   for(const {g:[i,j],p} of raPairs(m,f,l)){if(i&&j){if(i!==1||j!==1){sv+=p;if(i!==j)ss+=p}}else if(i!==2&&j!==2){nv+=p;if(i||j)pa+=p}}
   if(nv>0&&pa>0)hp[A]=pa/nv;if(ss>0)hp[l.k+'~']=ss/sv;continue}
  if(l.t!=='rec')continue;const a=transmitP(m,l),b=transmitP(f,l),pv=a*b;hp[l.k]=pv>=1?1:(a*(1-b)+b*(1-a))/(1-pv)}return hp}
// Rapikan het bayi sesuai tampilannya: gen resesif yang tampil = 1; lokus 'ra' memakai aturan di atas.
function settleHp(hp,g,sp){const tr=traitsOf(g);for(const l of SPECIES[sp].loci){
  if(l.t==='rec'){if(tr.includes(l.k))hp[l.k]=1;continue}
  if(l.t==='cr'){const [A,B]=l.al,x=hp[l.k+'~'];delete hp[l.k+'~'];if(tr.includes(A))hp[A]=1;else if(tr.includes(B))delete hp[A];else if(tr.includes(l.sk)){if(x>0)hp[A]=x;else delete hp[A]}continue}
  if(l.t!=='ra')continue;const [A,B]=l.al,x=hp[l.k+'~'];delete hp[l.k+'~'];
  if(tr.includes(B)||tr.includes(l.mx)&&l.mx!==A){delete hp[A];delete hp[B]}
  else if(tr.includes(A)){delete hp[A];if(l.mx===A&&x>0)hp[B]=x;else delete hp[B]}}
 return hp}
// Bukti het lokus 'ra' dari bayi yang menetas (seperti het resesif biasa terbukti kalau anaknya visual).
//  Bayi Amel/Ultra/Stripe: kedua induk pasti membawa alel itu. Bayi Ultramel: kalau satu induk tampil Amel (tidak mungkin membawa
//  Ultra), induk lainnya pasti membawa Ultra, dan sebaliknya. Bayi Motley tidak membuktikan apa-apa (bisa Motley/Motley atau Motley/Stripe).
function raProve(c,gs){const out=[];const par=[c.sireId,c.damId].map(id=>id!=null?byId(id):null);
 const sure=(s,l,k)=>{const tr=traitsOf(s.g),[A]=l.al;return tr.includes(k)||(tr.includes(l.mx)&&l.mx!==A)||(raHid(s,l)[k]||0)>=1};
 const prove=(s,l,k)=>{if(!s||spOf(s)!==spOf(c)||sure(s,l,k))return;const tr=traitsOf(s.g),[A,B]=l.al;s.hp=s.hp||{};
  if(tr.includes(A)){if(l.mx!==A||k!==B)return;s.hp[B]=1}else if(tr.includes(B))return;else{s.hp[k]=1;delete s.hp[k===A?B:A]}
  out.push([s,k])};
  // lokus 'cr': bayi Patternless → kedua induk membawa Patternless; bayi Super Stinger → induk yang tidak tampil di lokus itu membawanya;
 //  bayi yang tidak tampil → induk Super Stinger menurunkan Patternless
 for(const l of SPECIES[spOf(c)].loci){if(l.t!=='cr')continue;const [A,B]=l.al,V=new Set(gs.map(g=>locusTraits(l,g[l.k]||[0,0])[0]||''));
  for(const s of par){if(!s||spOf(s)!==spOf(c))continue;const tr=traitsOf(s.g);if(tr.includes(A)||tr.includes(B)||((s.hp||{})[A]||0)>=1)continue;const sup=tr.includes(l.sk);
   if(V.has(A)||(sup?V.has(''):V.has(l.sk))){s.hp=s.hp||{};s.hp[A]=1;out.push([s,A])}}}
 for(const l of SPECIES[spOf(c)].loci){if(l.t!=='ra')continue;const [A,B]=l.al,seen=new Set();for(const g of gs)for(const t of locusTraits(l,g[l.k]||[0,0]))seen.add(t);
  for(const t of seen){
   if(t===B||(t===A&&l.mx!==A))par.forEach(p=>prove(p,l,t));
   else if(t===l.mx&&l.mx!==A)par.forEach((p,i)=>{const q=par[1-i];if(!p||!q)return;const qt=traitsOf(q.g);if(qt.includes(A))prove(p,l,B);else if(qt.includes(B))prove(p,l,A)})}}
 return out}
function breedGeno(m,f){const g={};for(const l of lociOf(f.g))g[l.k]=[pick(m.g[l.k]||[0,0]),pick(f.g[l.k]||[0,0])];return g}
// v101: telur dengan dua salinan gen 'lt' (White Out) tidak pernah menetas. lethalP = bagian telur pasangan ini yang pasti gagal
const isLethal=g=>lociOf(g).some(l=>l.t==='lt'&&g[l.k]&&g[l.k][0]&&g[l.k][1]);
function lethalP(m,f){let ok=1;for(const l of lociOf(f.g))if(l.t==='lt'){const n=s=>(s.g[l.k]||[0,0]).filter(Boolean).length/2;ok*=1-n(m)*n(f)}return 1-ok}
function odds(m,f){
 let dist=[{tr:[],p:1}];
 for(const l of lociOf(f.g)){
  let oc;
  if(l.t==='rec'){const pv=transmitP(m,l)*transmitP(f,l);oc=[];if(pv>0)oc.push({tr:[l.k],p:pv});if(pv<1)oc.push({tr:[],p:1-pv})}
  else if(l.t==='ra'||l.t==='cr'){const mp=new Map();for(const {g,p} of raPairs(m,f,l)){const tr=locusTraits(l,g),k=tr.join(),e=mp.get(k);if(e)e.p+=p;else mp.set(k,{tr,p})}oc=[...mp.values()]}
  else{const mp=new Map();for(const x of m.g[l.k]||[0,0])for(const y of f.g[l.k]||[0,0]){if(l.t==='lt'&&x&&y)continue;const tr=locusTraits(l,[x,y]);const k=tr.join();const e=mp.get(k);if(e)e.p+=.25;else mp.set(k,{tr,p:.25})}oc=[...mp.values()];if(l.t==='lt'){const q=oc.reduce((a,o)=>a+o.p,0);if(q>0&&q<1)oc.forEach(o=>o.p/=q)}}   // 'lt': peluang di antara bayi yang menetas
  const nd=new Map();
  for(const d of dist)for(const o of oc){const tr=d.tr.concat(o.tr),k=tr.join('|'),e=nd.get(k);if(e)e.p+=d.p*o.p;else nd.set(k,{tr,p:d.p*o.p})}
  dist=[...nd.values()];
 }
 return dist.sort((a,b)=>b.p-a.p)}

/* ========= SIFAT LINE-BRED (POLIGENIK) =========
   Leopard gecko punya 7 nilai sifat line-bred (0–100) di s.lb, urutannya sesuai LB_KEYS. Sifat ini tidak diatur
   satu gen, tapi naik/turun pelan-pelan lewat seleksi:
    nilai anak = rata-rata nilai kedua induk + acak normal (simpangan baku LB_SD = 6), dibulatkan, dibatasi 0–100.
   Warna (5 nilai): yellow = High Yellow · orange = Tangerine (dianggap sudah termasuk Carrot Tail) · lav = Lavender ·
     emer = Emerine · dark = Black Night. Label di 60+ (LB_LABEL), tingkat tertinggi di 85+ (LB_SUPER).
     Black Night 60+ menutupi semua sifat lain (v80; dulu hanya warna): labelnya tidak tampil & tidak menambah harga (nilainya tetap diwariskan).
   Gen penutup (v49, LB_MASK): Blizzard menutup ke-7 sifat, Murphy Patternless bintik & pola, Super Snow 4 warna (v95: Black Night
     tetap terlihat: badan abu tua),
     Enigma pola. Sifat yang tertutup tampil "Tidak terlihat", tanpa label & bonus harga, tapi tetap diwariskan.
   Bintik (1 sumbu): rendah = Extreme Bold (0–14) & Bold (15–39), 40–59 normal, Hypo 60+, Super Hypo 85+. Nilai awal 44–55 (normal).
   Pola (1 sumbu): normal (belang) → Jungle 60+ → Stripe 80+ → Reverse Stripe 95+ (varian langka).
   Kombinasi: Super Hypo + Tangerine = SHTCT. Kalau gecko itu juga albino (visual): Tremper = Sunglow, Bell = Bell Sunglow,
     Rainwater = Firewater (v97, dulu Rainwater Sunglow; menggantikan SHTCT, bonus tambahan $110 di luar pengali antar-sifat).
   Pola Stripe (80–94) + Tangerine = Red Stripe (menggantikan label Tangerine); Stripe + Bold = Bold Stripe (menggantikan
     label Bold). Kalau keduanya, Red Stripe yang dipakai. Bonus tambahan $50 di luar pengali antar-sifat.
   Nilai awal (hewan toko NPC & gecko yang dibuka pertama kali sejak v42): acak 0–15, kecuali bintik 44–55.
   Pemain hanya melihat perkiraan 5 tingkat (pola 6 tingkat), bukan angka.
   Gecko di bawah umur LB_REVEAL (6 bulan) belum jelas warnanya: tingkat yang ditampilkan hanya tebakan bertanda ?, bisa
     meleset satu tingkat (tetap sama untuk hewan itu, dari seed-nya), tanpa label, dan bonus harga line-bred belum dihitung.
   Bonus harga per sifat (LB_PRICE): label $50, tingkat tertinggi $110, Reverse Stripe $160; warna & pola 40–59 naik pelan
   sampai $20 (bintik tidak, karena semua gecko mulai di sana). Jumlahnya dikali 1 + 10% untuk setiap sifat berlabel
   tambahan (maks. +50%). (Sampai v84 gen biasa juga punya pengali +35% per gen tambahan; dihapus di v85.) */
const LB_KEYS=['yellow','orange','lav','emer','dark','spots','pattern'];
const LB_SD=6,LB_LABEL=60,LB_SUPER=85,LB_STRIPE=80,LB_REVERSE=95,LB_BOLD=39,LB_XBOLD=14,LB_NOBORD=19,LB_REVEAL=6;   // v97: Stripe mulai 80 (dulu 85, rentangnya terlalu sempit dan terlalu dekat dengan Reverse Stripe).
// v97: Bold 15–39 (dulu 0–19) & Extreme Bold 0–14: kebalikan persis dari Hypo 60–84 & Super Hypo 85+. LB_NOBORD = batas Sunglow corn snake (tetap 19).
const LB_INIT={spots:[44,55]},LB_INIT_DEF=[0,15];
// batas tingkat perkiraan per sifat (jumlah batas yang dilewati = nomor tingkat)
const LB_TIERS={def:[20,40,60,85],spots:[15,40,60,85],bord:[20,40,60,85],pattern:[20,40,60,80,95],tone:[15,30,70,85],btone:[15,30,70,85],bpat:[15,30,70,85],hpat:[15,30,70,85]};
const LB_PRICE={mid:40,midMax:20,label:50,sup:110,reverse:160,sunglow:110,stripe:50,bnLabel:150,bnSup:300,step:.1,maxSteps:5};   // v80: Black Night $150 / 85+ $300 (menutup semua sifat lain, line-bred termahal di dunia nyata)
const LB_NAME={yellow:'High Yellow',orange:'Tangerine',lav:'Lavender',emer:'Emerine',dark:'Black Night'};
/* ---- Axolotl (v56): 3 nilai, langsung terlihat sejak menetas (tanpa masa "belum jelas") ----
   iri = Kilau (iridophore): High Iridophore 60+ (85+ tingkat tertinggi). Ditutup Melanoid (melanoid tidak punya kilau).
     Golden Albino + High Iridophore = Sunburst; Copper + High Iridophore = Moonburst (menggantikan label High Iridophore).
   dspot = Bintik gelap: Dirty Leucistic 60+, Piebald 85+. Hanya terlihat pada Leucistic yang tidak albino.
   tone = Nada warna (1 sumbu): Light Wild di bawah 30, Dark Wild 70+. Hanya terlihat pada Wild Type (tanpa gen warna).
   Nilai awal: kilau & bintik gelap 0–15, nada warna 44–55. Bonus harga: label $8, tingkat tertinggi $15, Sunburst/Moonburst +$10,
   dikali 1 + 10% per sifat berlabel tambahan (maks. +20%). */
const AX_KEYS=['iri','dspot','tone'];
const AX_INIT={iri:[0,15],dspot:[0,15],tone:[44,55]};
const AX_LIGHT=30,AX_DARK=70;
const AX_PRICE={label:8,sup:15,combo:10,step:.1,maxSteps:2};
/* ---- Ball python (v57): 3 nilai, belum jelas sampai umur 12 bulan (seperti gecko, LB_REVEAL_SP) ----
   fade = Pudar: Fader 60+ (85+ tingkat tertinggi). Ditutup BEL (putih polos).
   inten = Intensitas: High Intensity 60+ (85+ tertinggi). Hanya terlihat pada ular dengan gen warna (Pastel, Banana, Enchi,
     Yellow Belly, Cinnamon; v71: + Black Pastel, Fire, Orange Dream, termasuk bentuk super-nya); ditutup BEL.
   v71: Super Fire menutup semua sifat seperti BEL (badan hampir putih polos).
   btone = Nada warna (1 sumbu): Light Line di bawah 30, Dark Line 70+. Ditutup BEL dan Albino (termasuk Snow).
   Nilai awal: pudar & intensitas 0–15, nada 44–55. Bonus harga: label $30, tingkat tertinggi $60, dikali 1 + 10% per label
   tambahan (maks. +20%). */
const BALL_KEYS=['fade','inten','btone'];
const BALL_INIT={fade:[0,15],inten:[0,15],btone:[44,55]};
const BALL_PRICE={label:30,sup:60,step:.1,maxSteps:2};
const BALL_COLOR=['pastel','superpastel','banana','superbanana','enchi','superenchi','yb','ivory','cinnamon','supercinnamon','blackpastel','superblackpastel','eightball','fire','orangedream','superorangedream'];
/* ---- Corn snake (v65): 2 nilai, belum jelas sampai umur 12 bulan (seperti ball python) ----
   bord = Batas sadel (1 sumbu, nilai awal 44–55): corn biasa 60+ = Okeetee (batas hitam tebal); Amel 60+ = Reverse Okeetee
     (batas putih tebal), 85+ = Extreme Reverse Okeetee, 19 ke bawah = Sunglow (hampir tanpa batas putih).
   gnd = Warna dasar (nilai awal 0–15): 60+ = Miami (dasar abu-abu perak) pada corn biasa, Candy Cane (dasar putih) pada Amel.
   Keduanya hanya terlihat pada corn bersadel merah: ditutup Anery, Charcoal, Lavender, Caramel, Stripe,
   Tessera, Cinder & Palmetto (dua salinan; Het Palmetto tidak menutup).
   Bonus harga: label $12, Extreme Reverse Okeetee / Okeetee 85+ $25, dikali 1 + 10% kalau ada dua label. */
const CS_KEYS=['bord','gnd'];
const CS_INIT={bord:[44,55],gnd:[0,15]};
const CS_PRICE={label:12,sup:25,step:.1,maxSteps:1};
const CS_MASK=['csanery','cschar','cslav','cscar','csstripe','cstess','cscinder','cspalm'];
const CS_AMEL_LB=['Reverse Okeetee','Extreme Reverse Okeetee','Sunglow','Candy Cane'];   // label yang hanya ada pada Amel
function csCover(s,k){if(!s||!s.g)return'';const tr=traitsOf(s.g);for(const g of CS_MASK)if(tr.includes(g))return g;return''}
function csLabels(s){const v=lbOf(s);if(!v||csCover(s))return[];const am=traitsOf(s.g).includes('csamel'),[b,gd]=v,o=[];
 if(am){if(b>=LB_SUPER)o.push('Extreme Reverse Okeetee');else if(b>=LB_LABEL)o.push('Reverse Okeetee');else if(b<=LB_NOBORD)o.push('Sunglow')}
 else if(b>=LB_LABEL)o.push('Okeetee');
 if(gd>=LB_LABEL)o.push(am?'Candy Cane':'Miami');
 return o}
function csBonus(s){const v=lbOf(s);if(!v||!lbRevealed(s))return 0;const L=csLabels(s);if(!L.length)return 0;const P=CS_PRICE;
 const sum=L.reduce((a,x)=>a+(x==='Extreme Reverse Okeetee'||(x==='Okeetee'&&v[0]>=LB_SUPER)?P.sup:P.label),0);
 return sum*(1+P.step*Math.min(P.maxSteps,L.length-1))}
/* ---- Bearded dragon (v70): 4 nilai, belum jelas sampai umur 6 bulan (warna menguat lewat ganti kulit saat remaja) ----
   red = Merah (awal 0–15): Red 60+, Blood Red 85+ · yel = Kuning (awal 0–15): Citrus 60+.
   Merah 60+ dan Kuning 60+ bersama = Sandfire (menggantikan label Red/Blood Red & Citrus).
   bpat = Pola (1 sumbu, awal 44–55): Tiger 70+ (garis melintang), Genetic Stripe di bawah 30 (dua garis memanjang).
   blue = Biru (awal 0–15): Blue 60+, hanya terlihat pada Translucent.
   Penutup: Zero (termasuk Wero) menutup semua; Witblits & Dunner menutup Pola; Biru tertutup kalau bukan Translucent.
   Bonus harga: label $15, Blood Red $30, Sandfire $50, dikali 1 + 10% per label tambahan (maks. +20%). */
const BD_KEYS=['red','yel','bpat','blue'];
const BD_INIT={red:[0,15],yel:[0,15],bpat:[44,55],blue:[0,15]};
const BD_PRICE={label:15,sup:30,sandfire:50,step:.1,maxSteps:2};
function bdCover(s,k){if(!s||!s.g)return'';const tr=traitsOf(s.g);if(tr.includes('bdzero'))return'bdzero';
 if(k==='bpat'){if(tr.includes('bdwit'))return'bdwit';if(tr.includes('bddunner'))return'bddunner'}
 if(k==='blue'&&!tr.includes('bdtrans'))return'notrans';
 return''}
function bdLabels(s){const v=lbOf(s);if(!v)return[];const o=[],cv=k=>!!bdCover(s,k),[rd,yl,pt,bl]=v;
 const R6=!cv('red')&&rd>=LB_LABEL,Y6=!cv('yel')&&yl>=LB_LABEL;
 if(R6&&Y6)o.push('Sandfire');else{if(R6)o.push(rd>=LB_SUPER?'Blood Red':'Red');if(Y6)o.push('Citrus')}
 if(!cv('bpat')){if(pt>=AX_DARK)o.push('Tiger');else if(pt<AX_LIGHT)o.push('Genetic Stripe')}
 if(!cv('blue')&&bl>=LB_LABEL)o.push('Blue');
 return o}
function bdBonus(s){const v=lbOf(s);if(!v||!lbRevealed(s))return 0;const L=bdLabels(s);if(!L.length)return 0;const P=BD_PRICE;
 const sum=L.reduce((a,x)=>a+(x==='Sandfire'?P.sandfire:x==='Blood Red'?P.sup:P.label),0);
 return sum*(1+P.step*Math.min(P.maxSteps,L.length-1))}
/* ---- Hognose (v100): 4 nilai, belum jelas sampai umur 12 bulan ----
   hred = Merah (awal 0–15): Red Line 60+, Extreme Red 85+ · hpur = Ungu (awal 0–15): Purple Line 60+ · hyel = Kuning (awal 0–15): Lemon Ghost 60+.
   hpat = Pola (1 sumbu, awal 44–55): Tiger 70+ (belang), Twinspot di bawah 30 (bintik berpasangan).
   Penutup: Leucistic menutup semua; Superconda menutup Pola; Axanthic & Super Arctic menutup ketiga warna.
   Bonus harga: label $20, Extreme Red $40, dikali 1 + 10% per label tambahan (maks. +20%). */
const HG_KEYS=['hred','hpur','hyel','hpat'];
const HG_INIT={hred:[0,15],hpur:[0,15],hyel:[0,15],hpat:[44,55]};
const HG_PRICE={label:20,sup:40,step:.1,maxSteps:2};
function hgCover(s,k){if(!s||!s.g)return'';const tr=traitsOf(s.g);if(tr.includes('hgleu'))return'hgleu';
 if(k==='hpat')return tr.includes('hgsconda')?'hgsconda':'';
 return tr.includes('hgaxa')?'hgaxa':tr.includes('hgsarc')?'hgsarc':''}
function hgLabels(s){const v=lbOf(s);if(!v)return[];const o=[],cv=k=>!!hgCover(s,k),[rd,pu,yl,pt]=v;
 if(!cv('hred')&&rd>=LB_LABEL)o.push(rd>=LB_SUPER?'Extreme Red':'Red Line');
 if(!cv('hpur')&&pu>=LB_LABEL)o.push('Purple Line');
 if(!cv('hyel')&&yl>=LB_LABEL)o.push('Lemon Ghost');
 if(!cv('hpat')){if(pt>=AX_DARK)o.push('Tiger');else if(pt<AX_LIGHT)o.push('Twinspot')}
 return o}
function hgBonus(s){const v=lbOf(s);if(!v||!lbRevealed(s))return 0;const L=hgLabels(s);if(!L.length)return 0;const P=HG_PRICE;
 return L.reduce((a,x)=>a+(x==='Extreme Red'?P.sup:P.label),0)*(1+P.step*Math.min(P.maxSteps,L.length-1))}
/* ---- African fat-tailed gecko (v101): 4 nilai (awal 0–15), belum jelas sampai umur 6 bulan ----
   aftan = Tangerine · afjun = Jungle · afgra = Granite · afsta = Starburst, label di 60+.
   Penutup: Patternless & Super Stinger menutup Jungle & Granite; Oreo menutup Tangerine & Starburst.
   Bonus harga: label $20, dikali 1 + 10% per label tambahan (maks. +20%). */
const AF_KEYS=['aftan','afjun','afgra','afsta'],AF_LABEL=['Tangerine','Jungle','Granite','Starburst'];
const AF_INIT={aftan:[0,15],afjun:[0,15],afgra:[0,15],afsta:[0,15]};
const AF_PRICE={label:20,step:.1,maxSteps:2};
function afCover(s,k){if(!s||!s.g)return'';const tr=traitsOf(s.g);if(k==='aftan'||k==='afsta')return tr.includes('aforeo')?'aforeo':'';return tr.includes('afpat')?'afpat':tr.includes('afsstg')?'afsstg':''}
function afLabels(s){const v=lbOf(s);return v?AF_KEYS.map((k,i)=>v[i]>=LB_LABEL&&!afCover(s,k)?AF_LABEL[i]:'').filter(Boolean):[]}
function afBonus(s){const v=lbOf(s);if(!v||!lbRevealed(s))return 0;const n=afLabels(s).length,P=AF_PRICE;return n?n*P.label*(1+P.step*Math.min(P.maxSteps,n-1)):0}
const LB_KEYS_SP={leo:LB_KEYS,axo:AX_KEYS,ball:BALL_KEYS,cs:CS_KEYS,bd:BD_KEYS,hg:HG_KEYS,af:AF_KEYS};
// umur (bulan) saat sifat line-bred terlihat jelas: gecko, fat-tailed gecko & bearded dragon 6, ball python, corn snake & hognose 12, axolotl langsung
const LB_REVEAL_SP={leo:6,ball:12,axo:0,cs:12,bd:6,hg:12,af:6};
const lbRevealAge=sp=>LB_REVEAL_SP[sp]!=null?LB_REVEAL_SP[sp]:6;
const lbKeysOf=sp=>LB_KEYS_SP[sp]||null;
const hasLb=sp=>!!LB_KEYS_SP[sp];
// spesies pemilik nilai line-bred (objek tanpa gen, mis. telur di inkubator: dari s.sp, bawaan leopard gecko)
const lbSpOf=s=>s&&s.g?spOfG(s.g):s&&s.sp&&LB_KEYS_SP[s.sp]?s.sp:'leo';
const LBI=k=>LB_KEYS.indexOf(k);
function gauss(){let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
const lbInit=sp=>sp==='axo'?AX_KEYS.map(k=>rint(AX_INIT[k])):sp==='ball'?BALL_KEYS.map(k=>rint(BALL_INIT[k])):sp==='cs'?CS_KEYS.map(k=>rint(CS_INIT[k])):sp==='bd'?BD_KEYS.map(k=>rint(BD_INIT[k])):sp==='hg'?HG_KEYS.map(k=>rint(HG_INIT[k])):sp==='af'?AF_KEYS.map(k=>rint(AF_INIT[k])):LB_KEYS.map(k=>rint(LB_INIT[k]||LB_INIT_DEF));
// save v41 punya 11 nilai dengan susunan lama: panjangnya beda, jadi dianggap belum punya nilai dan diberi nilai awal baru
const lbOf=s=>{if(!s||!Array.isArray(s.lb))return null;const K=lbKeysOf(lbSpOf(s));return K&&s.lb.length===K.length?s.lb:null};
// v78: sifat yang mulai dari tengah (nilai awal 44–55: bintik gecko, nada warna axolotl & ball python, batas sadel corn, pola bearded
// dragon) memakai simpangan baku separuhnya (3), supaya labelnya tidak muncul tanpa seleksi (dulu Hypo/Okeetee ±40% di clutch pertama).
const LB_SD_MID=3,LB_MID_KEYS=['spots','tone','btone','bord','bpat','hpat'];
// nilai anak dari dua induk (induk tanpa nilai, mis. snapshot jantan dari save lama, memakai nilai awal acak)
function lbChild(m,f){const sp=lbSpOf(f),a=lbOf(m)||lbInit(sp),b=lbOf(f)||lbInit(sp);return lbKeysOf(sp).map((k,i)=>clamp(Math.round((a[i]+b[i])/2+gauss()*(LB_MID_KEYS.includes(k)?LB_SD_MID:LB_SD)),0,100))}
const lbTier=(k,x)=>(LB_TIERS[k]||LB_TIERS.def).filter(b=>x>=b).length;
// Bayi (umur < LB_REVEAL bulan): sifat belum terlihat jelas. Tebakan tingkat bisa meleset -1/0/+1 (peluang 25/50/25%),
// ditentukan dari seed hewan supaya tebakannya tidak berubah-ubah. Hewan tanpa umur (data uji) dianggap sudah jelas.
const lbRevealed=s=>{const a=lbRevealAge(lbSpOf(s));return !a||!(s&&typeof s.age==='number'&&s.age<a)};   // axolotl: langsung terlihat
function lbGuessOff(s,i){const h=(Math.imul((s.seed|0)^0x9e3779b9,2654435761)^Math.imul(i+1,40503))>>>0;const r=h%4;return r===0?-1:r===3?1:0}
// tingkat yang terlihat oleh pemain (tebakan untuk bayi); -1 kalau tidak punya nilai
function lbShownTier(s,i){const v=lbOf(s);if(!v)return -1;const k=lbKeysOf(lbSpOf(s))[i],t=lbTier(k,v[i]);if(lbRevealed(s))return t;
 return clamp(t+lbGuessOff(s,i),0,(LB_TIERS[k]||LB_TIERS.def).length)}
// Tingkat harga satu sifat: 0 = belum berlabel, 1 = label, 2 = tingkat tertinggi, 3 = Reverse Stripe
function lbGrade(k,x){
 if(k==='tone'||k==='btone'||k==='bpat'||k==='hpat')return x<AX_LIGHT||x>=AX_DARK?1:0;
 if(k==='spots')return x<=LB_XBOLD||x>=LB_SUPER?2:x<=LB_BOLD||x>=LB_LABEL?1:0;
 if(k==='bord')return x<=LB_NOBORD?1:x>=LB_SUPER?2:x>=LB_LABEL?1:0;
 if(k==='pattern'&&x>=LB_STRIPE)return x>=LB_REVERSE?3:2;
 return x>=LB_SUPER?2:x>=LB_LABEL?1:0}
const lbDark=v=>v[LBI('dark')]>=LB_LABEL;
// v95: Black Night + Super Snow + Eclipse = Panda; + albino = Red Panda (nama yang dipakai breeder). Menggantikan label Black Night, tanpa
// bonus harga tambahan. Tidak berlaku dengan Murphy Patternless. v97: Red Panda dari strain albino apa saja; labelnya (Morph Dex) tetap satu, nama
// tampilannya menyebut strain-nya: Red Panda (Tremper), Bell Red Panda, Rainwater Red Panda.
const PANDA_OF={'Panda':'Total Eclipse','Red Panda':'Super RAPTOR'},PANDA_ALB={'Bell ':'Super RADAR','Rainwater ':'Super Typhoon'};
function lbPanda(s){const tr=traitsOf(s.g);if(!tr.includes('supersnow')||!tr.includes('eclipse')||tr.includes('murphy'))return'';const n=nameLeo(tr);for(const k in PANDA_OF)if(n.includes(PANDA_OF[k]))return k;return Object.values(PANDA_ALB).some(x=>n.includes(x))?'Red Panda':''}
// v96: Black Night pada gecko albino (strain apa saja) = Choco (badan cokelat). Hanya nama label, tanpa bonus harga; Red Panda didahulukan.
const lbChoco=s=>{const tr=traitsOf(s.g);return LEO_ALB.some(k=>tr.includes(k))?'Choco':''};
// v97: Tangerine pada gecko albino (strain apa saja) = Tangelo. Hanya nama label, tanpa bonus harga; SHTCT / Sunglow & Red Stripe didahulukan.
const lbTangelo=s=>{const tr=traitsOf(s.g);return LEO_ALB.some(k=>tr.includes(k))?'Tangelo':''};
// v49: gen penutup (seperti di dunia nyata). Sifat yang tertutup tidak terlihat, tidak berlabel & tidak menambah harga,
// tapi nilainya tetap diwariskan. Urutan = gen yang disebut kalau ada lebih dari satu penutup.
const LB_MASK={blizzard:LB_KEYS,murphy:['spots','pattern'],supersnow:['yellow','orange','lav','emer'],enigma:['pattern']};
// gen visual yang menutup sifat k ('' kalau tidak ada)
function lbMaskGene(s,k){if(!s||!s.g)return'';const tr=traitsOf(s.g);for(const g in LB_MASK)if(tr.includes(g)&&LB_MASK[g].includes(k))return g;return''}
// penutup sifat k: kunci gen, 'dark' (Black Night menutup semua sifat lain, v80; dulu hanya 4 warna), atau ''
// penutup sifat axolotl: 'axmel' (kilau), 'axalb' / 'noleu' (bintik gelap: albino / bukan Leucistic), gen warna (nada warna)
function axCover(s,k){if(!s||!s.g)return'';const tr=traitsOf(s.g);
 if(k==='iri')return tr.includes('axmel')?'axmel':'';
 if(k==='dspot')return tr.includes('axalb')?'axalb':tr.includes('axleu')?'':'noleu';
 if(k==='tone'){for(const g of ['axleu','axalb','axmel','axaxa','axcop'])if(tr.includes(g))return g}
 return''}
// penutup sifat ball python: 'bel' & 'superfire' (semua), 'nocolor' (intensitas: tanpa gen warna), 'albino' (nada warna)
function ballCover(s,k){if(!s||!s.g)return'';const tr=traitsOf(s.g);if(tr.includes('bel'))return'bel';if(tr.includes('superfire'))return'superfire';
 if(k==='inten')return tr.some(t=>BALL_COLOR.includes(t))?'':'nocolor';
 if(k==='btone')return tr.includes('albino')?'albino':'';
 return''}
function ballLabels(s){const v=lbOf(s);if(!v)return[];const o=[],cv=k=>!!ballCover(s,k),[fd,it,tn]=v;
 if(!cv('fade')&&fd>=LB_LABEL)o.push('Fader');
 if(!cv('inten')&&it>=LB_LABEL)o.push('High Intensity');
 if(!cv('btone')){if(tn<AX_LIGHT)o.push('Light Line');else if(tn>=AX_DARK)o.push('Dark Line')}
 return o}
function ballBonus(s){const v=lbOf(s);if(!v||!lbRevealed(s))return 0;const P=BALL_PRICE;let sum=0,n=0;   // bayi: belum dihitung
 BALL_KEYS.forEach((k,i)=>{if(ballCover(s,k))return;const g=lbGrade(k,v[i]);if(g){sum+=g>=2?P.sup:P.label;n++}});
 return sum*(1+P.step*Math.min(P.maxSteps,Math.max(0,n-1)))}
function lbCover(s,k){const lsp=lbSpOf(s);if(lsp==='axo')return axCover(s,k);if(lsp==='ball')return ballCover(s,k);if(lsp==='cs')return csCover(s,k);if(lsp==='bd')return bdCover(s,k);if(lsp==='hg')return hgCover(s,k);if(lsp==='af')return afCover(s,k);const m=lbMaskGene(s,k);if(m)return m;const v=lbOf(s);return v&&lbDark(v)&&k!=='dark'?'dark':''}   // v80: Black Night menutup semua sifat lain (warna, bintik & pola tidak terlihat di badan hitam pekat)
// penutup yang terlihat oleh pemain: gen penutup selalu terlihat; Black Night baru terlihat setelah umur LB_REVEAL
function lbShownCover(s,k){const c=lbCover(s,k);return c==='dark'&&!lbRevealed(s)?'':c}
// Sunglow = SHTCT (Super Hypo + Tangerine yang terlihat) pada gecko albino; nama mengikuti strain albinonya
function lbSunglow(s){const v=lbOf(s);if(!v||!s.g)return'';
 if(!(v[LBI('spots')]>=LB_SUPER&&v[LBI('orange')]>=LB_LABEL&&!lbCover(s,'orange')&&!lbCover(s,'spots')))return'';
 const tr=traitsOf(s.g);return tr.includes('tremper')?'Sunglow':tr.includes('bell')?'Bell Sunglow':tr.includes('rainwater')?'Rainwater Sunglow':''}
// v97 (nama label saja, harga tidak berubah): Sunglow + Mack Snow = Snowglow (Bell Snowglow, Rainwater Snowglow) · Rainwater Sunglow = Firewater ·
// SHTCT + Mack Snow tanpa albino = Creamsicle.
// Kombinasi pola Stripe: 'red' = Red Stripe (Stripe + Tangerine terlihat), 'bold' = Bold Stripe (Stripe + Bold), '' = tidak ada
function lbStripe(s){const v=lbOf(s);if(!v||lbCover(s,'pattern'))return'';const p=v[LBI('pattern')];if(!(p>=LB_STRIPE&&p<LB_REVERSE))return'';
 if(v[LBI('orange')]>=LB_LABEL&&!lbCover(s,'orange'))return'red';return v[LBI('spots')]<=LB_BOLD&&!lbCover(s,'spots')?'bold':''}
// Label sifat line-bred yang terlihat, mis. ['High Yellow','Hypo','Jungle'], ['SHTCT'], ['Sunglow'] atau ['Red Stripe']
// Sunburst = Golden Albino (albino tanpa Leucistic/Axanthic/Melanoid) + High Iridophore · Moonburst = Copper + High Iridophore
function axBurst(s){const tr=traitsOf(s.g);if(tr.includes('axcop'))return'Moonburst';
 return tr.includes('axalb')&&!['axleu','axaxa','axmel'].some(t=>tr.includes(t))?'Sunburst':''}
function axLabels(s){const v=lbOf(s);if(!v)return[];const o=[],cv=k=>!!axCover(s,k),[iri,ds,tone]=v;
 if(!cv('iri')&&iri>=LB_LABEL)o.push(axBurst(s)||'High Iridophore');
 if(!cv('dspot')){if(ds>=LB_SUPER)o.push('Piebald');else if(ds>=LB_LABEL)o.push('Dirty Leucistic')}
 if(!cv('tone')){if(tone<AX_LIGHT)o.push('Light Wild');else if(tone>=AX_DARK)o.push('Dark Wild')}
 return o}
function axBonus(s){const v=lbOf(s);if(!v)return 0;const P=AX_PRICE;let sum=0,n=0;
 AX_KEYS.forEach((k,i)=>{if(axCover(s,k))return;const g=lbGrade(k,v[i]);if(g){sum+=g>=2?P.sup:P.label;n++}});
 return sum*(1+P.step*Math.min(P.maxSteps,Math.max(0,n-1)))+(axLabels(s).some(L=>L==='Sunburst'||L==='Moonburst')?P.combo:0)}
function lbLabels(s){const lsp=lbSpOf(s);if(lsp==='axo')return axLabels(s);if(lsp==='ball')return ballLabels(s);if(lsp==='cs')return csLabels(s);if(lsp==='bd')return bdLabels(s);if(lsp==='hg')return hgLabels(s);if(lsp==='af')return afLabels(s);const v=lbOf(s);if(!v)return[];const H=k=>v[LBI(k)],o=[],cv=k=>!!lbCover(s,k);
 const show=k=>!cv(k)&&H(k)>=LB_LABEL;
 const sh=!cv('spots')&&H('spots')>=LB_SUPER,shtct=sh&&show('orange'),sg=lbSunglow(s),st=lbStripe(s);
 for(const k of ['yellow','orange','lav','emer','dark'])if(show(k)&&!(k==='orange'&&(shtct||st==='red')))o.push(k==='dark'&&(lbPanda(s)||lbChoco(s))||k==='orange'&&lbTangelo(s)||LB_NAME[k]);
 if(!cv('spots')){const mack=traitsOf(s.g).includes('macksnow');if(sg)o.push(mack?sg.replace('Sunglow','Snowglow'):sg==='Rainwater Sunglow'?'Firewater':sg);else if(shtct)o.push(mack?'Creamsicle':'SHTCT');else if(sh)o.push(lbTangelo(s)?'Hybino':'Super Hypo');   // v97: Super Hypo + albino strain apa saja = Hybino
  else if(H('spots')>=LB_LABEL)o.push('Hypo');else if(H('spots')<=LB_XBOLD)o.push('Extreme Bold');else if(H('spots')<=LB_BOLD&&st!=='bold')o.push('Bold')}
 const p=H('pattern');if(!cv('pattern')){if(p>=LB_REVERSE)o.push('Reverse Stripe');else if(p>=LB_STRIPE)o.push(st==='red'?'Red Stripe':st==='bold'?'Bold Stripe':'Stripe');else if(p>=LB_LABEL)o.push('Jungle')}
 return o}
function lbBonus(s){const lsp=lbSpOf(s);if(lsp==='axo')return axBonus(s);if(lsp==='ball')return ballBonus(s);if(lsp==='cs')return csBonus(s);if(lsp==='bd')return bdBonus(s);if(lsp==='hg')return hgBonus(s);if(lsp==='af')return afBonus(s);const v=lbOf(s);if(!v||!lbRevealed(s))return 0;const P=LB_PRICE;let sum=0,n=0;   // bayi: belum dihitung
 LB_KEYS.forEach((k,i)=>{if(lbCover(s,k))return;const x=v[i],g=lbGrade(k,x);
  if(g){sum+=k==='dark'?(g===2?P.bnSup:P.bnLabel):g===3?P.reverse:g===2?P.sup:P.label;n++}
  else if(k!=='spots'&&x>=P.mid)sum+=P.midMax*(x-P.mid)/(LB_LABEL-P.mid)});
 return sum*(1+P.step*Math.min(P.maxSteps,Math.max(0,n-1)))+(lbSunglow(s)?P.sunglow:0)+(lbStripe(s)?P.stripe:0)}
// label yang boleh dilihat pemain: bayi belum punya label
const lbVisibleLabels=s=>lbRevealed(s)?lbLabels(s):[];
// Kunci riwayat harga Pasar Pemain (v50): label yang terlihat digabung ' · ' ('' = tanpa label / spesies tanpa sifat line-bred)
const lbKey=s=>hasLb(spOfG(s.g))?lbVisibleLabels(s).join(' · '):'';
// Nama tampilan (v54): label line-bred yang terlihat + nama morph gen, mis. "Tangerine Jungle Tremper Albino", "Sunglow RAPTOR";
// tanpa gen cukup labelnya ("Emerine"). Bayi < 6 bulan & hewan tanpa label = nama gen. Morph Dex, pesanan pembeli,
// statistik per morph & riwayat harga Pasar Pemain tetap memakai nama gen (fullName).
// Axolotl (v56): "Wild Type" dibuang kalau ada label (seperti "Normal"); label yang memuat "Leucistic" (Dirty Leucistic)
// menggantikan kata Leucistic di nama gen, jadi bukan "Dirty Leucistic Leucistic".
function displayName(s){const n=fullName(s),sp=spOfG(s.g);if(!hasLb(sp))return n;const L=lbVisibleLabels(s);if(!L.length)return n;
 let g=n==='Normal'||n==='Wild Type'?'':n;if(sp==='axo'&&L.some(x=>x.includes('Leucistic')))g=g.replace(/\bLeucistic\b/,'').replace(/\s+/g,' ').trim();
 if(sp==='cs'&&L.some(x=>CS_AMEL_LB.includes(x)))g=g.replace(/\bAmel\b/,'').replace(/\s+/g,' ').trim();   // v65: "Reverse Okeetee", bukan "Reverse Okeetee Amel"
 // v80: Sunglow sudah berarti albino strain itu: "Sunglow", bukan "Sunglow Tremper Albino" (juga Bell / Rainwater Sunglow)
 if(sp==='leo'){const sg={'Sunglow':'Tremper Albino','Bell Sunglow':'Bell Albino','Rainwater Sunglow':'Rainwater Albino'};for(const y of L){const x=y==='Firewater'?'Rainwater Sunglow':y.replace('Snowglow','Sunglow');if(/Snowglow|Creamsicle/.test(y))g=g.replace('Mack Snow','').replace(/\s+/g,' ').trim();const w=sg[x]||PANDA_OF[x];if(w)g=g.replace(w,'').replace(/\s+/g,' ').trim()}   // v95: "Panda", bukan "Panda Total Eclipse"
  // v97: "Bell Red Panda", bukan "Red Panda Super RADAR"
  const i=L.indexOf('Red Panda');if(i>=0)for(const p in PANDA_ALB)if(g.includes(PANDA_ALB[p])){g=g.replace(PANDA_ALB[p],'').replace(/\s+/g,' ').trim();L[i]=p+L[i];break}
  // v97: "Tangelo", "Bell Tangelo", "Rainwater Tangelo" (bukan "Tangelo Bell Albino"), begitu juga Hybino; nama kombinasi tetap: "Tangelo RAPTOR"
  const j=L.findIndex(x=>x==='Tangelo'||x==='Hybino');if(j>=0)for(const [w,p] of [['Tremper Albino',''],['Bell Albino','Bell '],['Rainwater Albino','Rainwater ']])if(g.includes(w)){g=g.replace(w,'').replace(/\s+/g,' ').trim();L[j]=p+L[j];break}}
 return L.join(' ').replace('Extreme Bold Bold Stripe','Extreme Bold Stripe')+(g?' '+g:'')}
// Gecko tanpa nilai (save sebelum v42, termasuk susunan lama v41): beri nilai awal acak.
const lbOk=()=>S.snakes.every(s=>!hasLb(spOf(s))||lbOf(s));
function addLb(){let n=0;for(const s of S.snakes)if(hasLb(spOf(s))&&!lbOf(s)){s.lb=lbInit(spOf(s));n++}return n}

/* ========= NILAI KUALITAS (v67) =========
   Setiap hewan (semua spesies) punya 3 nilai 0–100 di s.q = [corak, warna, bentuk]: Corak = kerapian & simetri pola,
   Warna = kecerahan & kebersihan warna, Bentuk = proporsi tubuh. Sistemnya sama dengan line-bred:
    nilai anak = rata-rata kedua induk + acak normal (simpangan baku Q_SD = 6), dibulatkan, dibatasi 0–100.
   Nilai awal (hewan toko, ular awal, hewan yang sudah ada sebelum v67): acak 0–15, jadi semua mulai ★1.
   Pemain hanya melihat bintang ★1–5 (batas 20/40/60/85), dan baru setelah umur Q_REVEAL_SP (gecko 6 bulan, ball python,
   corn snake & kura-kura 12 bulan, axolotl langsung). Tidak memengaruhi harga & gambar; dipakai di Kontes Morph. */
const Q_KEYS=['corak','warna','bentuk'],Q_SD=6,Q_INIT=[0,15],Q_TIERS=[20,40,60,85];
const Q_REVEAL_SP={leo:6,ball:12,axo:0,cs:12,rs:12,bd:6,hg:12,af:6};
const qRevealAge=sp=>Q_REVEAL_SP[sp]!=null?Q_REVEAL_SP[sp]:12;
const qInit=()=>Q_KEYS.map(()=>rint(Q_INIT));
const qOf=s=>s&&Array.isArray(s.q)&&s.q.length===Q_KEYS.length&&s.q.every(x=>Number.isInteger(x)&&x>=0&&x<=100)?s.q:null;
// nilai anak dari dua induk (induk tanpa nilai, mis. snapshot jantan dari save lama, memakai nilai awal acak)
function qChild(m,f){const a=qOf(m)||qInit(),b=qOf(f)||qInit();return Q_KEYS.map((_,i)=>clamp(Math.round((a[i]+b[i])/2+gauss()*Q_SD),0,100))}
const qStars=x=>1+Q_TIERS.filter(b=>x>=b).length;            // 1..5
const qSpOf=s=>s&&s.g?spOfG(s.g):spOf(s);
const qRevealed=s=>{const a=qRevealAge(qSpOf(s));return !a||!(s&&typeof s.age==='number'&&s.age<a)};
// hewan & bayi brood tanpa nilai (save sebelum v67): diberi nilai awal acak sekali
const qOk=()=>S.snakes.every(s=>qOf(s))&&(S.broods||[]).every(b=>(b.items||[]).every(it=>qOf(it)));
function addQ(){let n=0;for(const s of S.snakes)if(!qOf(s)){s.q=qInit();n++}
 for(const b of S.broods||[])for(const it of b.items||[])if(!qOf(it)){it.q=qInit();n++}return n}

/* ========= KONTES (v67) =========
   4 kontes per minggu waktu nyata (database: contest.sql). Yang didaftarkan hanya salinan data hewan; skor dihitung di
   sini saat mendaftar (Edge Function, aksi contest_enter) lalu dikunci. Tema = {kind:'morph'|'lb', sp, tr:[gen], lb:nama}.
   Kontes Morph (100 poin): Corak 30 · Warna 30 · Bentuk 15 (masing-masing nilai/100) · Silsilah 10 × maks(0, 1 − 2F)
     · hasil breeding sendiri 10 (s.src.t = 'bred') · umur 5 (penuh setelah siap kawin; sebelum itu & di 24 bulan terakhir
     sebelum batas umur turun lurus). Gen tema hanya syarat ikut (gen lain boleh); genetik & line-bred tidak dinilai.
   Kontes Line-bred: nilai utama = angka satu sifat line-bred (atau 100 − angka untuk tema "makin rendah makin bagus").
     Sifat harus sudah terlihat & tidak tertutup gen lain. Kalau seri, dipakai total kartu Kontes Morph. Kura-kura tidak ikut.
   Hewan yang bintang kualitasnya belum terlihat tidak bisa didaftarkan. */
const CT_PTS={c:30,w:30,b:15,p:10,o:10,a:5},CT_OLD=24;
// juara 1–3: [uang, reputasi]; peserta lain +1 reputasi. v81: putaran 2 hari (sejak 28 Des 2026, contest.sql _ct_close);
// CT_PRIZE_WEEK = hadiah putaran mingguan lama (sampai 23 Des 2026). v87: uang putaran 2 hari kembali $5,000/$3,000/$1,000
const CT_PRIZE=[[5000,4],[3000,3],[1000,2]],CT_PRIZE_WEEK=[[5000,5],[3000,3],[1000,2]],CT_REP_JOIN=1;
// Pilihan tema Kontes Line-bred: k = kunci sifat, d = 1 makin tinggi makin bagus / -1 makin rendah, req / ex = gen wajib / dilarang
const CT_LB={
 leo:[{n:'High Yellow',k:'yellow',d:1},{n:'Tangerine',k:'orange',d:1},{n:'Lavender',k:'lav',d:1},{n:'Emerine',k:'emer',d:1},{n:'Black Night',k:'dark',d:1},
  {n:'Hypo',k:'spots',d:1},{n:'Bold',k:'spots',d:-1},{n:'Jungle',k:'pattern',d:1}],
 ball:[{n:'Fader',k:'fade',d:1},{n:'High Intensity',k:'inten',d:1},{n:'Light Line',k:'btone',d:-1},{n:'Dark Line',k:'btone',d:1}],
 axo:[{n:'High Iridophore',k:'iri',d:1},{n:'Dirty Leucistic',k:'dspot',d:1},{n:'Light Wild',k:'tone',d:-1},{n:'Dark Wild',k:'tone',d:1}],
 cs:[{n:'Okeetee',k:'bord',d:1,ex:['csamel']},{n:'Reverse Okeetee',k:'bord',d:1,req:['csamel']},{n:'Sunglow',k:'bord',d:-1,req:['csamel']},
  {n:'Miami',k:'gnd',d:1,ex:['csamel']},{n:'Candy Cane',k:'gnd',d:1,req:['csamel']}],
 bd:[{n:'Red',k:'red',d:1},{n:'Citrus',k:'yel',d:1},{n:'Tiger',k:'bpat',d:1},{n:'Genetic Stripe',k:'bpat',d:-1},{n:'Blue',k:'blue',d:1,req:['bdtrans']}],
 hg:[{n:'Red Line',k:'hred',d:1},{n:'Purple Line',k:'hpur',d:1},{n:'Lemon Ghost',k:'hyel',d:1},{n:'Tiger',k:'hpat',d:1},{n:'Twinspot',k:'hpat',d:-1}],
 af:[{n:'Tangerine',k:'aftan',d:1},{n:'Jungle',k:'afjun',d:1},{n:'Granite',k:'afgra',d:1},{n:'Starburst',k:'afsta',d:1}]};
// v73: gen penutup untuk Kontes Morph. Gen tema yang efeknya hilang karena gen lain (yang bukan bagian tema) tidak terlihat,
// jadi hewannya tidak bisa ikut (alasan 'ct_hidden'). Hanya kasus yang jelas (keputusan pemilik game 2026-12-18):
// ball python: BEL & Super Fire (leusistik) menutup semua gen warna & pola, termasuk Albino (v96);
//  Ivory (v96) menutup semuanya kecuali Piebald (bagian putih polosnya masih terlihat).
// v96: Albino + Axanthic (Snow), Blizzard + Murphy (Banana Blizzard), dan axolotl Albino + Melanoid / Axanthic dihapus dari daftar:
//  warnanya menyatu, bukan hilang.
// leopard gecko: Blizzard menutup Enigma, Mack Snow, Super Snow (v96), W&Y; Murphy menutup Enigma; Eclipse menutup Marble Eye.
// axolotl: Albino menutup Copper; Albino + Leucistic (White Albino) menutup Melanoid & Axanthic; Albino + Axanthic menutup Melanoid.
// Kunci berisi '+' = penutupnya baru berlaku kalau semua gen itu ada.
// Kura-kura: Leucistic menutup Hypo, Caramel Pink, Charcoal, Golden Flame.
// corn snake: Palmetto (2 salinan) menutup gen pola. Bearded dragon: Zero & Witblits menutup Dunner.
const BALL_LEU=['pastel','superpastel','mojave','lesser','enchi','superenchi','yb','ivory','cinnamon','supercinnamon','blackpastel','superblackpastel','eightball','banana','superbanana','fire','orangedream','superorangedream','spider','pinstripe','leopard','piebald','clown','ghost','axanthic'];
const BALL_IVORY=BALL_LEU.filter(k=>!['yb','ivory','piebald'].includes(k)).concat('albino');
const CT_HIDE={
 ball:{bel:BALL_LEU.concat('albino'),superfire:BALL_LEU.concat('albino'),ivory:BALL_IVORY},
 leo:{blizzard:['enigma','macksnow','supersnow','wy'],murphy:['enigma'],eclipse:['marble']},
 axo:{axalb:['axcop'],'axalb+axleu':['axmel','axaxa'],'axalb+axaxa':['axmel']},
 rs:{releu:['rehyp','recar','rechar','regf','resgf']},
 cs:{cspalm:['csmotley','csstripe','cstess','csdif']},
 bd:{bdzero:['bddunner'],bdwit:['bddunner']},
 hg:{hgleu:['hgalb','hgaxa','hglav','hgtof','hghyp','hgcar','hgpink','hgsab','hgconda','hgsconda','hgarc','hgsarc'],hgalb:HG_ALB_HIDE},   // v100
 af:{afamel:AF_AMEL_HIDE}};   // v101
// gen penutup yang membuat gen tema Kontes Morph tidak terlihat ('' kalau tidak ada)
function ctHiddenBy(s,th){if(!s||!s.g||!th||th.kind!=='morph'||!Array.isArray(th.tr))return'';const H=CT_HIDE[th.sp]||{},tr=traitsOf(s.g);
 for(const k in H){const m=k.split('+');if(m.every(x=>tr.includes(x)&&!th.tr.includes(x))&&th.tr.some(t=>H[k].includes(t)))return k}return''}
const ctLbOpt=th=>th&&th.kind==='lb'?(CT_LB[th.sp]||[]).find(o=>o.n===th.lb)||null:null;
// nama tema tanpa nama spesies, mis. "Ultramel", "Tangerine"
const ctName=th=>th.kind==='lb'?th.lb:nameOf(th.tr||[],null,th.sp);
// '' = boleh ikut, selain itu kode alasan
function contestCheck(s,th){if(!s||!s.g||!th||spOfG(s.g)!==th.sp)return 'ct_species';
 if(!qOf(s))return 'ct_noq';if(!qRevealed(s))return 'ct_young';
 const tr=traitsOf(s.g);
 if(th.kind==='morph')return !(Array.isArray(th.tr)&&th.tr.length&&th.tr.every(t=>tr.includes(t)))?'ct_morph':ctHiddenBy(s,th)?'ct_hidden':'';
 const o=ctLbOpt(th);if(!o)return 'ct_theme';const i=(lbKeysOf(th.sp)||[]).indexOf(o.k);if(i<0||!lbOf(s))return 'ct_theme';
 if(!lbRevealed(s))return 'ct_young';if(lbCover(s,o.k))return 'ct_cover';
 if((o.req||[]).some(t=>!tr.includes(t))||(o.ex||[]).some(t=>tr.includes(t)))return 'ct_req';
 return ''}
const r1=x=>Math.round(x*10)/10;
// umur: 1 = penuh
function ctAgeF(s){const P=SPECIES[spOfG(s.g)],mat=s.sex==='F'?P.fAge:P.mAge,left=maxAgeB(P.maxAge,s)-s.age;
 if(s.age<mat)return clamp(s.age/mat,0,1);if(left<CT_OLD)return clamp(left/CT_OLD,0,1);return 1}
// skor: {main (dipakai mengurutkan), tot (kartu Kontes Morph), pts: rincian poin, tier (Kontes Line-bred: tingkat sifat)}
function contestScore(s,th){const q=qOf(s)||[0,0,0],F=inbOf(s),P=CT_PTS;
 const p={c:r1(P.c*q[0]/100),w:r1(P.w*q[1]/100),b:r1(P.b*q[2]/100),p:r1(P.p*Math.max(0,1-2*F)),o:s.src&&s.src.t==='bred'?P.o:0,a:r1(P.a*ctAgeF(s))};
 const tot=r1(p.c+p.w+p.b+p.p+p.o+p.a),r={main:tot,tot,pts:p};
 const o=ctLbOpt(th);if(o){const v=lbOf(s)[lbKeysOf(th.sp).indexOf(o.k)];r.main=o.d>0?v:100-v;r.tier=lbTier(o.k,v)}
 return r}
// Hewan yang terdaftar di kontes dikunci (s.ct = {cid, e: waktu kontes berakhir, ms}) sampai kontes berakhir, pendaftarannya
// diganti hewan lain, atau dibatalkan: tidak bisa di-trade, dijual cepat, diiklankan, dijual di Pasar Pemain, atau dikirim ke
// pesanan. Tetap bisa dikawinkan & ditawarkan sebagai pejantan. Kalau hewannya mati, pendaftarannya gugur (contest.sql).
// Waktu dibaca dari jam server saat aksi dijalankan (Edge Function); kunci yang sudah lewat dibuang otomatis.
const ctLocked=s=>!!(s&&s.ct&&typeof s.ct.e==='number'&&s.ct.e>Date.now());
function ctUnlock(cid){for(const s of S.snakes)if(s.ct&&(cid==null?!ctLocked(s):s.ct.cid===cid))delete s.ct}
const noCt=s=>{if(ctLocked(s))fail('ct_locked');return s};
// salinan data hewan yang dikirim ke kontes (tanpa data breeding & penanda pribadi)
function ctSnap(s){const o={};for(const k of ['id','sp','sex','age','w','g','hp','gen','seed','nick','src','origin','keepers','sire','dam','lb','q','inb'])if(s[k]!==undefined)o[k]=JSON.parse(JSON.stringify(s[k]));return o}

/* ========= EKONOMI ========= */
const mm=t=>S.mm[t]||1;
// v84 (keputusan pemilik game): berat tidak lagi jadi pengali harga (dulu sampai ×2,6 untuk hewan dewasa penuh). Gantinya hewan
// yang sudah cukup umur kawin (fAge / mAge spesiesnya) bernilai ×1,3, dan betina ×1,35 lagi, tapi hanya kalau sudah siap kawin
// (dulu semua betina ×1,35). Data bonus berat (wBonus) dihapus di v86.
const READY_MULT=1.3,FEMALE_MULT=1.35;
function baseValue(tr,sp){let sum=0;for(const t of tr)sum+=TV[t]*mm(t);return SPECIES[sp||spOfTr(tr)].base+sum}   // v85: tanpa pengali kombinasi (dulu × (1 + 0,35 × (jumlah gen − 1)))
function value(s){const sp=spOfG(s.g),P=SPECIES[sp],tr=traitsOf(s.g),vs=new Set(tr);let v=baseValue(tr,sp)+lbBonus(s);
 for(const l of P.loci){if(l.t==='ra'||l.t==='cr'){const h=alHid(s,l);for(const k in h)v+=h[k]*TV[k]*0.18*mm(k);continue}
  if(l.t==='rec'&&!vs.has(l.k))v+=((s.hp||{})[l.k]||0)*TV[l.k]*0.18*mm(l.k)}
 if(typeof s.age==='number'&&s.age>=(s.sex==='F'?P.fAge:P.mAge)){v*=READY_MULT;if(s.sex==='F')v*=FEMALE_MULT}return Math.round(v/5)*5}

/* ========= ULAR ========= */
// Asal-usul: s.src = cara pemilik sekarang mendapatkannya {t:'starter'|'market'|'bred'|'trade', turn, from?}.
// s.origin = {u, how} origin keeper (pemain pertama) & s.keepers = pemilik sebelumnya; keduanya diisi server saat trade.
function newSnake(o){return Object.assign({id:null,sex:'M',age:0,w:70,g:emptyGeno(),hp:{},sire:null,dam:null,gen:0,seed:Math.floor(R()*1e9),lastLaid:-99,listed:false,pairedWith:null,pairs:0,gravid:null,nick:''},o)}
function addSnake(s){s.id=S.nextId++;S.snakes.push(s);return s}
const byId=id=>S.snakes.find(s=>s.id===id);
// Batas umur per spesies (SPECIES[sp].maxAge, dalam bulan). Ular mati karena tua begitu umurnya mencapai batas ini.
const OLD_WARN=12;                   // label "Tua" muncul saat sisa umur <= 12 bulan
// v73 (web): hewan inbred yang menetas dari telur sejak v73 (s.la) hidup (1−F/2)× batas spesies; hewan lama tidak berubah.
const maxAgeB=(b,s)=>s&&s.la&&s.inb>0?Math.round(b*(1-s.inb/2)):b;
const maxAge=s=>maxAgeB(SPECIES[spOf(s)].maxAge,s);
const lifeLeft=s=>Math.max(0,maxAge(s)-s.age);
// Syarat kawin: cukup umur (tidak ada musim kawin & syarat berat).
function femaleReady(s){const sp=spOf(s),P=SPECIES[sp];if(s.gravid)return 'r_gravid';if(s.age<P.fAge)return sp==='ball'?'r_fage':'r_fage_'+sp;if(S.turn-s.lastLaid<P.recover)return 'r_recover';if(s.listed)return 'r_listed';return ''}
function maleReady(s){const sp=spOf(s);if(s.age<SPECIES[sp].mAge)return sp==='ball'?'r_mage':'r_mage_'+sp;if(s.pairs>=4)return 'r_mpairs';if(s.listed)return 'r_listed';return ''}
const readyMsg=s=>s.sex==='M'?maleReady(s):femaleReady(s);
function snap(s){return{id:s.id,g:JSON.parse(JSON.stringify(s.g)),hp:{...s.hp},label:code(s)+' '+displayName(s),gen:s.gen,pn:pedNode(s),ar:ancRec(s),lb:lbOf(s)?lbOf(s).slice():undefined,q:qOf(s)?qOf(s).slice():undefined,pj:Array.isArray(s.pj)&&s.pj.length?s.pj.slice():undefined}}
/* ========= PROJECT (v64) =========
   Penanda pribadi pemain. S.projects = [{pid, n: nama (maks. PROJ_NAME huruf), c: warna 0..PROJ_COLORS-1}], maks. PROJ_MAX.
   Hewan menyimpan s.pj = [pid, ...] (boleh lebih dari satu project). Anak mewarisi SEMUA project kedua induknya:
   dicatat di clutch saat bertelur (induk betina + snapshot jantan), lalu dilengkapi saat menetas dari induk yang masih dimiliki
   (jadi induk yang ditandai setelah bertelur tetap menurunkan tandanya). Pejantan sewaan tidak membawa project.
   Project bersifat pribadi: dibuang saat hewan dipasang di Pasar Pemain / ditawarkan sebagai pejantan, dan pid yang tidak
   dikenal (mis. hewan hasil trade dari pemain lain) dibuang otomatis di setiap aksi (syncProjects). */
const PROJ_MAX=10,PROJ_COLORS=8,PROJ_NAME=24;
const projIds=()=>new Set((Array.isArray(S.projects)?S.projects:[]).map(p=>p.pid));
// gabungan project yang masih ada dari beberapa daftar; null kalau kosong
function pjUnion(...xs){const ids=projIds(),o=[];for(const a of xs)if(Array.isArray(a))for(const x of a)if(ids.has(x)&&!o.includes(x))o.push(x);return o.length?o:null}
function syncProjects(){if(!Array.isArray(S.projects))S.projects=[];
 for(const s of S.snakes)if(s.pj!==undefined){const c=pjUnion(s.pj);if(c)s.pj=c;else delete s.pj}}
function pjName(x){const n=String(x==null?'':x).replace(/[\u0000-\u001f\u007f]/g,'').replace(/\s+/g,' ').trim().slice(0,PROJ_NAME);if(!n)fail('project_name');return n}
function pjColor(x){const c=Number(x);return Number.isInteger(c)&&c>=0&&c<PROJ_COLORS?c:0}
function mustProject(pid){const p=(S.projects||[]).find(x=>x.pid===toId(pid));if(!p)fail('project_gone');return p}

/* ========= SILSILAH ========= */
// Setiap anak menyimpan ringkasan induknya di s.ped = {s: induk jantan, d: induk betina}, dan tiap induk membawa
// ringkasan orang tuanya sendiri. Jadi pohon 3 generasi (hewan, induk, kakek-nenek) tetap utuh walaupun induknya
// sudah dijual, mati, atau di-trade, dan ikut pindah saat hewannya di-trade.
// Simpul: {k: seed hewan, c: kode saat itu, n: nama morph, x: kelamin, h: het (khusus induk), s/d: kakek & nenek}.
// k dipakai untuk mengenali induk yang masih kamu miliki (id berganti saat trade, seed tidak).
const pedLite=p=>p?{k:p.k,c:p.c,n:p.n,x:p.x}:null;
// hewan lama tanpa s.ped: induknya hanya dikenal dari label teks, mis. "BP-0002 Pastel"
function labelNode(l,x){if(!l||typeof l!=='string')return null;const i=l.indexOf(' ');return{c:i<0?l:l.slice(0,i),n:i<0?'':l.slice(i+1),x}}
function pedParents(s){return s.ped?{s:s.ped.s||null,d:s.ped.d||null}:{s:labelNode(s.sire,'M'),d:labelNode(s.dam,'F')}}
function pedNode(s){const o={k:s.seed,c:code(s),n:displayName(s),x:s.sex},h=hetText(s),pp=pedParents(s);if(h)o.h=h;
 if(pp.s)o.s=pedLite(pp.s);if(pp.d)o.d=pedLite(pp.d);return o}

/* ========= KAWIN SEDARAH (INBREEDING) ========= */
// Di belakang layar setiap hewan menyimpan seed leluhurnya sampai 5 generasi di s.anc (penomoran Ahnentafel:
// 2 = induk jantan, 3 = induk betina, 4–7 = kakek-nenek, ... sampai 63), nilai inbreeding-nya sendiri di s.inb,
// dan s.af = {seed: F} untuk leluhur yang inbred. Dari situ dihitung koefisien inbreeding (F) calon anak dengan
// rumus kekerabatan (kinship) standar, jadi kawin sedarah berulang ikut menumpuk: 25% → 37,5% → 50% → 59%.
// Efek (v73 web: versi realistis, ±median data lethal equivalents mamalia): telur tidak subur +0,6×F, gagal menetas +0,6×F;
// hewan yang inbred tumbuh (1−F/2)× lebih cepat, betina inbred berovulasi (1−F)× peluang biasanya, dan (hewan yang menetas dari
// telur yang dikeluarkan sejak v73 web, tanda s.la) umur maksimalnya (1−F/2)× batas spesies.
const ANC_MAX=64;                         // posisi < 64 = 5 generasi leluhur
const INB_SLUG=.6,INB_DEAD=.6,HATCH_DEAD=.04;   // v73 (web): .4 → .6
// Peta posisi → seed untuk hewan (atau snapshot induk). Hewan v24 tanpa s.anc: dibaca dari s.ped.
function ancMap(x){const A={1:x.seed};
 if(Array.isArray(x.anc)){x.anc.forEach((k,i)=>{if(i>=2&&i<ANC_MAX&&k)A[i]=k});return A}
 const ped=x.ped;if(!ped)return A;
 const put=(i,n)=>{if(n&&n.k)A[i]=n.k};
 put(2,ped.s);put(3,ped.d);if(ped.s){put(4,ped.s.s);put(5,ped.s.d)}if(ped.d){put(6,ped.d.s);put(7,ped.d.d)}
 return A}
// Ringkasan silsilah tersembunyi sebuah hewan, dipakai untuk menghitung kekerabatan (juga disimpan di snapshot jantan).
function ancRec(x){const A=ancMap(x),arr=[];for(const i in A)if(+i>=2)arr[+i]=A[i];
 return{k:x.seed,a:arr,inb:x.inb||0,af:x.af||{}}}
// Koefisien kekerabatan dua hewan = koefisien inbreeding anak mereka.
function kinship(X,Y){
 if(!X||!Y||!X.k||!Y.k)return 0;
 const P={},Fs={};
 for(const R of [X,Y]){const A={1:R.k};(R.a||[]).forEach((k,i)=>{if(i>=2&&i<ANC_MAX&&k)A[i]=k});
  for(const i in A){const k=A[i],n=P[k]||(P[k]={s:0,d:0});const s=A[2*i],d=A[2*i+1];if(s&&!n.s)n.s=s;if(d&&!n.d)n.d=d}
  for(const k in R.af||{})Fs[k]=R.af[k];if(R.inb)Fs[R.k]=R.inb}
 const am=new Map();
 const isAnc=(a,b)=>{const key=a+'>'+b;if(am.has(key))return am.get(key);am.set(key,false);   // apakah a leluhur b?
  const n=P[b];const r=!!n&&(n.s===a||n.d===a||(!!n.s&&isAnc(a,n.s))||(!!n.d&&isAnc(a,n.d)));am.set(key,r);return r};
 const km=new Map();
 const Fof=k=>{if(Fs[k]!=null)return Fs[k];const n=P[k];return n&&n.s&&n.d?kin(n.s,n.d):0};
 function kin(a,b){if(!a||!b)return 0;if(a===b)return .5*(1+Fof(a));
  const key=a<b?a+'|'+b:b+'|'+a;if(km.has(key))return km.get(key);km.set(key,0);   // penjaga putaran
  const has=k=>!!(P[k]&&(P[k].s||P[k].d));let r=0;
  if(has(b)&&!isAnc(b,a))r=.5*(kin(a,P[b].s)+kin(a,P[b].d));
  else if(has(a)&&!isAnc(a,b))r=.5*(kin(P[a].s,b)+kin(P[a].d,b));
  km.set(key,r);return r}
 return Math.round(kin(X.k,Y.k)*1e4)/1e4}
// Data leluhur & inbreeding untuk anak dari pasangan ini (jantan boleh berupa snapshot dengan .ar).
function childAnc(mr,fr,F){const arr=[];
 const put=(R,top)=>{arr[top]=R.k;(R.a||[]).forEach((k,p)=>{if(p<2||!k)return;const g=31-Math.clz32(p),c=(top<<g)|(p-(1<<g));if(c<ANC_MAX)arr[c]=k})};
 put(mr,2);put(fr,3);
 const keep=new Set(arr.filter(Boolean)),af={};
 for(const R of [mr,fr]){for(const k in R.af||{})if(keep.has(+k)&&R.af[k]>0)af[k]=R.af[k];if(R.inb>0)af[R.k]=R.inb}
 const o={anc:arr.map(x=>x||0)};if(F>0){o.inb=F;o.la=1}if(Object.keys(af).length)o.af=af;return o}   // v73 (web): la = umur maksimal ikut dipotong inbreeding
// Hubungan keluarga yang paling dekat antara dua hewan (untuk peringatan); null kalau tidak berkerabat.
function relation(m,f){const F=kinship(ancRec(m),ancRec(f));if(F<=0)return null;
 const A=ancMap(m),B=ancMap(f),inR=(M,k,a,b)=>{for(let i=a;i<=b;i++)if(M[i]&&M[i]===k)return true;return false};
 const par=M=>[M[2],M[3]].filter(Boolean),gp=M=>[4,5,6,7].map(i=>M[i]).filter(Boolean);
 const pa=par(A),pb=par(B),sharedP=pa.filter(k=>pb.includes(k)).length,sharedG=gp(A).filter(k=>gp(B).includes(k)).length;
 let r='rel_far';
 if(inR(B,m.seed,2,3)||inR(A,f.seed,2,3))r='rel_parent';
 else if(sharedP===2)r='rel_full';
 else if(inR(B,m.seed,4,7)||inR(A,f.seed,4,7))r='rel_grand';
 else if(sharedP===1)r='rel_half';
 else if(pa.some(k=>gp(B).includes(k))||pb.some(k=>gp(A).includes(k)))r='rel_uncle';
 else if(sharedG)r='rel_cousin';
 return{F,r}}
const inbOf=s=>(s&&s.inb)||0;
// v94 (keputusan pemilik game): leopard gecko yang membawa gen albino berbeda (Tremper, Bell, Rainwater) tidak bisa dikawinkan satu sama
// lain, termasuk het & possible het. Yang dipakai hanya sifat yang terlihat dan persen het yang tertulis di kartu (hp), bukan genotipe asli,
// supaya larangan ini tidak membocorkan gen tersembunyi. albMix: null = boleh; k: 'v' = sama-sama terlihat albino, 'h' = ada yang 100% het,
// 'p' = ada yang possible het. a = strain jantan, b = strain betina.
const LEO_ALB=['tremper','bell','rainwater'];
function albLv(s){const o={};if(!s||spOfG(s.g)!=='leo')return o;const tr=traitsOf(s.g);for(const k of LEO_ALB){const h=(s.hp||{})[k]||0,v=tr.includes(k)?3:h>=.999?2:h>=.01?1:0;if(v)o[k]=v}return o}
function albMix(m,f){const A=albLv(m),B=albLv(f);let best=null;
 for(const a in A)for(const b in B){if(a===b)continue;const lv=Math.min(A[a],B[b]),sc=lv*10+A[a]+B[b];if(!best||sc>best.sc)best={a,b,lv,sc}}
 if(best)best.k=best.lv===3?'v':best.lv===2?'h':'p';return best}
const albClash=(m,f)=>!!albMix(m,f);
// Leluhur hewan di posisi `top` (2 = induk jantan, 3 = induk betina) diambil dari peta leluhur anaknya.
function recFrom(A,top,af){const a=[],gt=31-Math.clz32(top);
 for(const i in A){const c=+i;if(c<2)continue;const g=31-Math.clz32(c)-gt;if(g<1||(c>>g)!==top)continue;a[(1<<g)+(c-(top<<g))]=A[i]}
 return{k:A[top],a,inb:(af||{})[A[top]]||0,af:af||{}}}
// F hewan dihitung ulang dari leluhur yang tersimpan di dirinya sendiri (s.anc).
function inbFromAnc(x){const A=ancMap(x);if(!A[2]||!A[3])return 0;return kinship(recFrom(A,2,x.af),recFrom(A,3,x.af))}
// Perbaikan sekali jalan (v31): sampai v30, clutch ke-2 dst. dari sekali kawin (leopard gecko) kehilangan nilai F,
// jadi anaknya tercatat 0% walaupun induknya berkerabat. Hitung ulang untuk hewan, telur di inkubator, brood, dan betina bunting.
function repairInb(){let n=0;
 for(const s of S.snakes){if(Array.isArray(s.anc)&&!(s.inb>0)){const F=inbFromAnc(s);if(F>0){s.inb=F;n++}}
  const g=s.gravid;if(g&&(g.no||1)>1&&!(g.inb>0)&&g.sire&&g.sire.ar){const F=kinship(g.sire.ar,ancRec(s));if(F>0)g.inb=F}}
 for(const c of S.clutches||[])if(c.ca&&!(c.inb>0)){const F=inbFromAnc({anc:c.ca.anc,af:c.ca.af});if(F>0){c.inb=F;c.ca.inb=F}}
 for(const b of S.broods||[])if(b.ca&&!(b.ca.inb>0)){const F=inbFromAnc({anc:b.ca.anc,af:b.ca.af});if(F>0)b.ca.inb=F}
 if(n)log('l_inbfix',{n},'info');return n}
function removeSnake(s){if(s.sex==='M')S.snakes.forEach(f=>{if(f.pairedWith===s.id)f.pairedWith=null});if(s.pairedWith){const m=byId(s.pairedWith);if(m)m.pairs=Math.max(0,m.pairs-1)}S.snakes=S.snakes.filter(x=>x!==s)}
// Morph Dex: kunci ball python = nama morph (seperti dulu); spesies lain diberi awalan, mis. "leo:RAPTOR".
// v96: Blazing Blizzard & Banana Blazing Blizzard masing-masing satu kartu untuk ketiga strain albino (nama hewannya tetap menyebut Bell / Rainwater)
const dexKey=(tr,sp)=>(sp&&sp!=='ball'?sp+':':'')+nameOf(tr,null,sp||spOfTr(tr)).replace(/^(Bell|Rainwater) (?=(Banana )?Blazing Blizzard$)/,'');
// v96: catatan Dex lama yang namanya sekarang berubah (mis. "Blizzard RADAR" → White Knight) ikut dihitung dengan nama barunya, sekali per save
function dexRename(){let n=0;for(const k of Object.keys(S.dex)){const e=S.dex[k];if(!e||e.sp!=='leo'||!e.lb&&!Array.isArray(e.tr))continue;const nk=e.lb?dexLbKey(e.lb,'leo'):dexKey(e.tr,'leo');if(!S.dex[nk]){S.dex[nk]=Object.assign({},e,e.lb?{lb:dexLb(e.lb)}:{});n++}}return n}
function dexAdd(tr,sp){sp=sp||spOfTr(tr);const k=dexKey(tr,sp);if(S.dex[k])return false;S.dex[k]=sp==='ball'?{tr,wt:S.turn}:{tr,wt:S.turn,sp};return true}
// Target Morph Dex per spesies (dipakai tampilan Dex, misi Morph Dex & papan peringkat). Semua morph yang ditemukan tetap
// tercatat di S.dex, tapi hanya morph target yang ditampilkan & dihitung (bagian "morph lain" dihapus).
//  v62: Dex hanya berisi gen tunggal (termasuk bentuk super & Normal / Wild Type) dan kombinasi yang punya NAMA SENDIRI
//  (keputusan pemilik game). Gabungan yang namanya hanya nama gen-gennya (mis. Pastel Albino, Copper Leucistic, Charcoal Hypo)
//  dihapus dari target; morph itu tetap tercatat di S.dex tapi tidak ditampilkan & tidak dihitung. Label line-bred tetap jadi target.
//  ball (v71): Normal + 27 gen + 22 combo bernama + 4 label line-bred = 54 · leo: Normal + 15 gen + 25 combo bernama + 24 label = 65 ·
//  axo: Wild Type + 7 gen + White Albino & MAC + 7 label = 17 · rs: Normal + 7 gen + Snow, Lubino, Hybino = 11.
const DEX_TARGETS={
 ball:[[],['pastel'],['superpastel'],['mojave'],['lesser'],['bel'],['enchi'],['superenchi'],['yb'],['ivory'],['cinnamon'],['supercinnamon'],['banana'],['superbanana'],['spider'],['pinstripe'],['albino'],['piebald'],['clown'],['axanthic'],['pastel','spider'],['superpastel','spider'],['pastel','pinstripe'],['spider','pinstripe'],['pastel','spider','pinstripe'],['albino','axanthic'],
  ['cinnamon','pastel'],['superpastel','pinstripe'],['supercinnamon','pastel'],['lesser','pastel','spider'],['cinnamon','superpastel'],['pastel','spider','yb'],['superpastel','piebald'],['piebald','yb'],['cinnamon','mojave'],   // v57: Pewter, Super Blast, Silver Bullet, Queen Bee, Sterling, Bumble Belly, Killer Pied, Pumpkin Pied, Savannah
  ['fire'],['superfire'],['ghost'],['blackpastel'],['superblackpastel'],['orangedream'],['superorangedream'],['leopard'],   // v71: 8 gen & bentuk super
  ['eightball'],['fire','pastel'],['fire','superpastel'],['blackpastel','pastel'],['blackpastel','spider'],['ghost','spider'],['ghost','pastel','spider']],   // v71: 8-Ball, Firefly, Super Fly, Black Pewter, Black Bee, Honey Bee, Humble Bee
 leo:[[],['tremper'],['bell'],['rainwater'],['eclipse'],['blizzard'],['murphy'],['marble'],['macksnow'],['supersnow'],['giant'],['supergiant'],['lemonfrost'],['superlemonfrost'],['enigma'],['wy'],
 ['tremper','eclipse'],['bell','eclipse'],['rainwater','eclipse'],['tremper','eclipse','blizzard'],['tremper','eclipse','murphy'],['tremper','eclipse','enigma'],['macksnow','enigma','tremper','eclipse'],['supersnow','tremper','eclipse'],['blizzard','tremper'],['supersnow','eclipse'],
  ['bell','eclipse','wy','macksnow','enigma'],['rainwater','eclipse','murphy'],['blizzard','murphy'],['blizzard','murphy','tremper'],
  ['bell','eclipse','blizzard'],['bell','eclipse','macksnow','enigma'],['bell','eclipse','murphy'],['tremper','eclipse','murphy','macksnow'],['supersnow','murphy'],   // v96: White Knight, Stealth, Predator, Snowflake, Super Platinum
  ['supersnow','bell','eclipse'],['supersnow','rainwater','eclipse'],['eclipse','macksnow','enigma'],['bell','wy'],['eclipse','enigma'],['rainwater','eclipse','macksnow','enigma']],   // v97: Super RADAR, Super Typhoon, Black Hole, Aurora, BEE, Crystal
 axo:[[],['axleu'],['axalb'],['axmel'],['axaxa'],['axcop'],['gfp'],['rfp'],
 ['axalb','axleu'],['axmel','axaxa','axcop']],   // White Albino, MAC (urutan M-A-C)
 // v60: kura-kura brazil: Normal + 7 gen + Snow, Lubino, Hybino (tanpa line-bred)
 rs:[[],['realb'],['recar'],['rehyp'],['rechar'],['releu'],['regf'],['resgf'],['realb','recar'],['releu','realb'],['rehyp','realb']],
 // corn snake (v72): Normal + 16 gen + Ultramel + Palmetto 2 salinan + 29 kombinasi bernama (+ 6 label line-bred di DEX_LBS) = 54
 cs:[[],['csamel'],['csultra'],['csultramel'],['csanery'],['cschar'],['cscar'],['cshypo'],['cslava'],['cslav'],['csdif'],['csmotley'],['csstripe'],['cstess'],['cshetpalm'],['cspalm'],['cscinder'],['cssunk'],['csdilute']]};
for(const [k] of CS_COMBOS)DEX_TARGETS.cs.push(k.slice());
// v70: bearded dragon: Normal + 7 gen + Silkback + Wero + Microscale (+ 7 label line-bred di DEX_LBS) = 18
DEX_TARGETS.bd=[[],['bdhypo'],['bdtrans'],['bdwit'],['bdzero'],['bdleather'],['bdsilk'],['bdsmooth'],['bddunner'],['bdwit','bdzero'],['bdleather','bdsmooth']];
// v100: hognose: Normal + 13 gen & bentuk super + 32 kombinasi bernama (+ 6 label line-bred di DEX_LBS) = 52
DEX_TARGETS.hg=[[],['hgalb'],['hgaxa'],['hglav'],['hgtof'],['hghyp'],['hgcar'],['hgpink'],['hgsab'],['hgleu'],['hgconda'],['hgsconda'],['hgarc'],['hgsarc']];
for(const [k] of HG_COMBOS.slice().sort((a,b)=>a[0].length-b[0].length))DEX_TARGETS.hg.push(k.slice());
// v101: fat-tailed gecko: Normal + 10 gen & bentuk super + 5 kombinasi bernama (+ 4 label line-bred) = 20
DEX_TARGETS.af=[[],['afamel'],['afcar'],['afgho'],['aforeo'],['afzul'],['afpat'],['afstg'],['afsstg'],['afwo'],['afstr']];
for(const [k] of AF_COMBOS.slice().sort((a,b)=>a[0].length-b[0].length))DEX_TARGETS.af.push(k.slice());
// v54: 24 label (v95: + Panda & Red Panda, v96: + Choco, v97: + Tangelo, Hybino, Snowglow, Creamsicle, Firewater & Extreme Bold, Bell Sunglow masuk kartu Sunglow) sifat line-bred leopard gecko ikut jadi target Morph Dex (tercatat saat labelnya terlihat pada gecko milikmu)
const DEX_LB=['High Yellow','Tangerine','Tangelo','Lavender','Emerine','Black Night','Choco','Panda','Red Panda','Hypo','Super Hypo','Hybino','Bold','Extreme Bold','Jungle','Stripe','Reverse Stripe','SHTCT','Creamsicle','Sunglow','Firewater','Snowglow','Red Stripe','Bold Stripe'];
// v56: 7 label line-bred axolotl ikut jadi target (tercatat saat menetas, karena sifat axolotl langsung terlihat)
const DEX_LBS={leo:DEX_LB,axo:['High Iridophore','Sunburst','Moonburst','Dirty Leucistic','Piebald','Light Wild','Dark Wild'],
 ball:['Fader','High Intensity','Light Line','Dark Line'],   // v57: 4 label line-bred ball python
 cs:['Okeetee','Miami','Reverse Okeetee','Extreme Reverse Okeetee','Sunglow','Candy Cane'],   // v65: 6 label corn snake
 bd:['Red','Blood Red','Citrus','Sandfire','Tiger','Genetic Stripe','Blue'],   // v70: 7 label bearded dragon
 hg:['Red Line','Extreme Red','Purple Line','Lemon Ghost','Tiger','Twinspot'],   // v100: 6 label hognose
 af:AF_LABEL.slice()};   // v101
// v97: Bell Sunglow masuk kartu Sunglow; Snowglow satu kartu untuk ketiga strain; Rainwater Sunglow = Firewater, kartu sendiri (nama hewannya tetap menyebut strain-nya)
const dexLb=L=>L==='Rainwater Sunglow'?'Firewater':L.replace(/^(Bell|Rainwater) (?=(Sun|Snow)glow$)/,'');
const dexLbKey=(L,sp)=>(sp||'leo')+':lb:'+dexLb(L);
function dexAddLb(L,sp){sp=sp||'leo';L=dexLb(L);if(!(DEX_LBS[sp]||[]).includes(L))return false;const k=dexLbKey(L,sp);if(S.dex[k])return false;S.dex[k]={lb:L,wt:S.turn,sp};return true}
const DEX_KEYS=new Set();for(const sp of SPECIES_LIST)for(const tr of DEX_TARGETS[sp])DEX_KEYS.add(dexKey(tr,sp));
for(const sp in DEX_LBS)for(const L of DEX_LBS[sp])DEX_KEYS.add(dexLbKey(L,sp));
const isDexTarget=k=>DEX_KEYS.has(k);
const dexCount=st=>Object.keys(((st||S)&&(st||S).dex)||{}).filter(isDexTarget).length;
// Gen Giant membuat tubuh lebih besar (1 salinan ×1,25, Super Giant ×1,6).
function sizeMult(g){if(!g||!g.giant)return 1;const n=(g.giant[0]?1:0)+(g.giant[1]?1:0);return n===2?1.6:n===1?1.25:1}
const kOf=(sp,sex,g)=>SPECIES[sp].K[sex==='F'||sex==='M'?sex:'H']*sizeMult(g);
function growW(sp,sex,w,g,rf){const P=SPECIES[sp],r=P.r[sex==='F'||sex==='M'?sex:'H']*rf;return Math.round(w+r*w*(1-w/kOf(sp,sex,g)))}
function grow(s){const sp=spOf(s);if(s.gravid){s.w=Math.round(s.w*SPECIES[sp].gravidLoss);return}s.w=growW(sp,s.sex,s.w,s.g,(0.85+R()*0.3)*(1-inbOf(s)/2))}

/* ========= PASAR & PESANAN ========= */
// Pasar: tiap spesies punya 2 hewan (v76; sebelumnya 3) bergen tunggal (atau Normal) hasil undian, gennya tidak boleh sama, stok berganti tiap 50 turn.
// Tiap hewan di pasar bisa dibeli berkali-kali: bayi (10× harga dasar) atau siap kawin (20× harga dasar), ♂ atau ♀.
const MARKET_SIZE=2,MARKET_EVERY=50,   // v76: 3 → 2 hewan per spesies (keputusan pemilik game)
 BUY_MULT={baby:10,adult:20};
function wpick(pool){const tot=pool.reduce((a,b)=>a+b[1],0);let r=R()*tot;for(const p of pool){r-=p[1];if(r<=0)return p[0]}return pool[0][0]}
function listingGeno(gene,sp){const g=emptyGeno(sp),hp={};if(gene==='normal')return{g,hp};
 if(gene==='mojave'){g.bel=[1,0];return{g,hp}}if(gene==='lesser'){g.bel=[2,0];return{g,hp}}
 const l=SPECIES[sp].loci.find(x=>x.k===TLOC[gene]);if(l.t==='co'){g[l.k]=[l.al.indexOf(gene)+1,0];return{g,hp}}if(l.t==='cr'){if(gene===l.al[0]){g[l.k]=[1,1];hp[gene]=1}else g[l.k]=[2,0];return{g,hp}}if(l.t==='ra'){const i=l.al.indexOf(gene)+1;g[l.k]=[i,i];return{g,hp}}
 if(l.t==='rec'){g[gene]=[1,1];hp[gene]=1}else g[gene]=[1,0];return{g,hp}}
const listingTraits=L=>L.gene==='normal'?[]:[L.gene];
const marketBase=L=>Math.round(baseValue(listingTraits(L),spOf(L))/5)*5;     // harga dasar (ikut harga pasar morph)
const marketPrice=(L,age)=>marketBase(L)*(BUY_MULT[age]||0);
const marketLeft=()=>Math.max(0,MARKET_EVERY-(S.turn-(S.marketAt||0)));   // turn sampai stok berganti
// Isi ulang stok satu spesies saja (listing ball python tanpa sp, sama seperti format lama).
const mkListing=(sp,gene)=>{const L={lid:Math.floor(R()*1e9),gene};if(sp!=='ball')L.sp=sp;return L};
// keep = listing yang dipertahankan (perbaikan save lama); sisa slot diundi ulang.
function fillMarket(sp,keep){keep=keep||[];S.market=(Array.isArray(S.market)?S.market:[]).filter(L=>L&&spOf(L)!==sp).concat(keep);
 const pool=SPECIES[sp].pool.filter(p=>!keep.some(L=>L.gene===p[0]));let n=keep.length;
 while(n<MARKET_SIZE&&pool.length){const k=wpick(pool);pool.splice(pool.findIndex(p=>p[0]===k),1);S.market.push(mkListing(sp,k));n++}}
function refreshMarket(){S.market=[];for(const sp of SPECIES_LIST)fillMarket(sp);S.marketAt=S.turn}
// listing sah = gennya ada di undian spesies itu (listing bertanda fixed dari save v38 dianggap tidak sah dan diganti)
const lotOk=(sp,L)=>!L.fixed&&SPECIES[sp].pool.some(p=>p[0]===L.gene);
const spMarketOk=sp=>{const L=S.market.filter(x=>spOf(x)===sp);
 return L.length===MARKET_SIZE&&new Set(L.map(x=>x.gene)).size===L.length&&L.every(x=>lotOk(sp,x))};
const marketOk=()=>Array.isArray(S.market)&&S.marketAt!=null&&S.market.every(L=>L&&L.gene&&(!L.sp||SPECIES[L.sp]))&&SPECIES_LIST.every(spMarketOk);
// Save lama: format pasar lama diganti total; spesies baru yang belum punya stok ditambahkan tanpa mengganti stok lain.
function ensureMarket(){if(marketOk())return;
 if(!Array.isArray(S.market)||S.marketAt==null||!S.market.every(L=>L&&L.gene&&(!L.sp||SPECIES[L.sp]))){refreshMarket();return}
 // stok yang masih sah dipertahankan; hanya slot yang tidak sah lagi (mis. Normal leopard gecko di undian lama) yang diganti
 for(const sp of SPECIES_LIST)if(!spMarketOk(sp)){const seen=new Set(),keep=[];
  for(const L of S.market.filter(x=>spOf(x)===sp))if(lotOk(sp,L)&&!seen.has(L.gene)&&keep.length<MARKET_SIZE){seen.add(L.gene);keep.push(L)}
  fillMarket(sp,keep)}}
function makeMarketSnake(L,age,sex){const sp=spOf(L),{g,hp}=listingGeno(L.gene,sp),M=SPECIES[sp].mk[age==='baby'?'baby':sex];
 const s=newSnake({sex,age:rint(M.a),w:rint(M.w),g,hp});if(sp!=='ball')s.sp=sp;if(hasLb(sp))s.lb=lbInit(sp);s.q=qInit();return s}
function orderSpec(){
 // pesanan untuk spesies lain lebih sering muncul kalau pemain memeliharanya
 let sp='ball';for(const x of SPECIES_LIST)if(x!=='ball'&&R()<(S.snakes.some(s=>spOf(s)===x)?.35:.1)){sp=x;break}
 const P=SPECIES[sp];
 const own=new Set();
 S.snakes.filter(s=>spOf(s)===sp).forEach(s=>{traitsOf(s.g).forEach(t=>own.add(t));P.loci.forEach(l=>{if(l.t==='ra'||l.t==='cr'){const h=alHid(s,l);for(const k in h)if(h[k]>.4)own.add(k)}else if(l.t==='rec'&&((s.hp||{})[l.k]||0)>.4)own.add(l.k)})});
 let pool=[...own];if(pool.length<2)pool=P.orderBase.slice();
 if(R()<.35)pool.push(pick(P.traits.filter(t=>!P.orderSkip.includes(t))));
 const n=R()<.45?1:2;const tr=[];const locs=new Set();let tries=0;
 while(tr.length<n&&tries++<30){const t=pick(pool);if(locs.has(TLOC[t]))continue;locs.add(TLOC[t]);tr.push(t)}
 tr.sort((a,b)=>ALLT.indexOf(a)-ALLT.indexOf(b));
 const sex=R()<.4?'F':R()<.3?'M':null;
 const reward=Math.round((baseValue(tr,sp)*(sex==='F'?1.35:1)*2.1+P.orderBonus)/5)*5;
 const o={tr,sex,reward};if(sp!=='ball')o.sp=sp;return o}
function genOrder(){const x=orderSpec();const o={oid:Math.floor(R()*1e9),tr:x.tr,sex:x.sex,reward:x.reward,left:8+Math.floor(R()*7),bi:Math.floor(R()*BUYER_COUNT)};if(x.sp)o.sp=x.sp;return o}
/* ========= REPUTASI & PEMBELI BESAR =========
   Reputasi hanya bertambah dari pesanan: pesanan biasa +1, pesanan pembeli besar +3 (uang tetap dibayar).
   Level: naik ke level 2 butuh 10, ke level 3 butuh 20 lagi (total 30), ke level 4 butuh 30 lagi (total 60), dst.
   Mulai level 2 muncul pembeli besar: 1 pesanan berisi 2 hewan berbeda, dikirim sekaligus, dibayar 250% nilai hewan (v59; sebelumnya 150%).
   Maks. 3 pesanan biasa + 1 pesanan pembeli besar. */
const REP_ORDER=1,REP_BIG=3,BIG_LEVEL=2,ORDER_PREMIUM_BIG=2.5,MAX_SMALL=3;   // v59: pembeli besar 250% (sebelumnya 150%)
const repNeed=L=>5*L*(L-1);                        // total reputasi untuk mencapai level L (1→0, 2→10, 3→30, 4→60 …)
function repLevel(r){let L=1;while(repNeed(L+1)<=(r||0))L++;return L}
const isBig=o=>!!(o&&o.big);
const orderSig=x=>(x.sp||'ball')+'|'+x.tr.join('+')+'|'+(x.sex||'');
function genBigOrder(){const a=orderSpec();let b=orderSpec(),n=0;while(orderSig(b)===orderSig(a)&&n++<20)b=orderSpec();
 if(orderSig(b)===orderSig(a))return null;
 const reward=Math.round((a.reward+b.reward)*1.2/5)*5;
 return{oid:Math.floor(R()*1e9),big:1,items:[a,b],reward,left:10+Math.floor(R()*7),bi:Math.floor(R()*BUYER_COUNT)}}
// Nama singkat isi pesanan (untuk catatan): "♀ Albino" atau "♀ Albino + Pastel"
const orderLabel=o=>(isBig(o)?o.items:[o]).map(x=>(x.sex?(x.sex==='F'?'♀ ':'♂ '):'')+nameOf(x.tr)).join(' + ');
// Bayaran pembeli besar: hadiah tetap, atau 250% nilai kedua hewan kalau itu lebih tinggi (dibulatkan ke atas).
const bigPay=(o,list)=>Math.max(o.reward,Math.ceil(list.reduce((a,s)=>a+value(s),0)*ORDER_PREMIUM_BIG/5)*5);
function addRep(n){const before=repLevel(S.rep);S.rep=(S.rep||0)+n;const L=repLevel(S.rep);
 if(L>before)log(L===BIG_LEVEL?'l_replevel_big':'l_replevel',{l:L},'star');return L>before?L:0}
// Bentuk super ikut memenuhi pesanan gen aslinya (Super Cinnamon untuk pesanan Cinnamon, Ivory untuk Yellow Belly, dst.);
// BEL memenuhi pesanan Mojave/Lesser kalau membawa alel itu; v71: 8-Ball memenuhi pesanan Cinnamon maupun Black Pastel. Pesanan bentuk super tetap butuh bentuk super.
const SUPER_OF={};for(const sp of SPECIES_LIST)for(const l of SPECIES[sp].loci)if(l.sk)SUPER_OF[l.t==='cr'?l.al[1]:l.k]=l.sk;
const CO_OF={};for(const l of ALL_LOCI)if(l.t==='co')for(const k of l.al)CO_OF[k]=l;
function hasTrait(s,tr,t){if(tr.includes(t))return true;if(SUPER_OF[t]&&tr.includes(SUPER_OF[t]))return true;
 const l=CO_OF[t];if(l)return(s.g[l.k]||[]).includes(l.al.indexOf(t)+1);
 if((t==='mojave'||t==='lesser')&&tr.includes('bel'))return s.g.bel.includes(t==='mojave'?1:2);return false}
// Bayaran pesanan: hadiah tetap pesanan, atau ORDER_PREMIUM × nilai hewan yang dikirim kalau itu lebih tinggi.
// Dengan begitu mengirim ke pembeli selalu lebih untung daripada iklan (100% nilai) dan jual cepat (60%).
const ORDER_PREMIUM=2;   // v59: 200% (sebelumnya 125%)
const MKT_MIN=1,MKT_MAX=100000000,MKT_DAYS=3,MKT_BULK=10;   // v102: MKT_BULK = maks. hewan sekali pasang (market_bulk) // Pasar Pemain: harga minimal 100% nilai yang tertulis, termasuk het & possible het (v92; dulu 50%), tayang 3 hari (v94; v87 web: 14 → 7)
const STUD_MAX=5,STUD_MIN=.5,STUD_DAYS=7;   // v58 sewa pejantan: satu penawaran bisa disewa 5 kali dan tayang maks. 7 hari (v100, stud.sql: expires_at), biaya minimal 50% nilai jantan
const orderPay=(o,s)=>Math.max(o.reward,Math.ceil(value(s)*ORDER_PREMIUM/5)*5);   // dibulatkan ke atas: selalu ≥200%
function matches(o){if(isBig(o))return[];const sp=spOf(o);return S.snakes.filter(s=>{const tr=traitsOf(s.g);return spOf(s)===sp&&o.tr.every(t=>hasTrait(s,tr,t))&&(!o.sex||s.sex===o.sex)&&!s.gravid&&!s.listed&&!ctLocked(s)})}

/* ========= STATISTIK PRIBADI =========
   S.ps (hanya untuk pemilik save, tampil di profil sendiri). Mulai dicatat sejak v36 (ps.since = turn pertama tercatat).
    ch  = penjualan per saluran {order, big, ad, quick, brood, pmarket}: {n: jumlah hewan, v: uang}
    ex  = pengeluaran {food, util, over, buy (toko NPC), pbuy (Pasar Pemain), rack}
    mp  = uang per morph & kelamin {'sp|nama|M': {n, v}} (maks. MP_MAX, yang paling kecil dibuang)
    hs  = bayi menetas per spesies · cl/laid/slug/dead = clutch, telur, telur tidak subur, gagal menetas
    hist = titik bulanan {t: turn, m: uang, w: kekayaan bersih, n: jumlah hewan, e: event bulan itu} untuk HIST_MAX bulan terakhir;
    hy  = ringkasan per tahun game untuk bulan yang lebih lama {y, m, w, n} (nilai akhir tahun) */
const HIST_MAX=120,MP_MAX=60;   // v88: MP_MAX 150 → 60 (save lebih kecil)
function ps(){let p=S.ps;if(!p||typeof p!=='object'||Array.isArray(p))p=S.ps={};
 if(typeof p.since!=='number')p.since=S.turn;
 for(const k of ['ch','ex','mp','hs'])if(!p[k]||typeof p[k]!=='object'||Array.isArray(p[k]))p[k]={};
 for(const k of ['cl','laid','slug','dead'])if(typeof p[k]!=='number')p[k]=0;
 for(const k of ['hist','hy'])if(!Array.isArray(p[k]))p[k]=[];
 const keys=Object.keys(p.mp);if(keys.length>MP_MAX){keys.sort((a,b)=>(p.mp[b].v||0)-(p.mp[a].v||0)).slice(MP_MAX).forEach(k=>delete p.mp[k])}
 return p}
function psCh(k,n,v){const c=ps().ch;const x=c[k]||(c[k]={n:0,v:0});x.n+=n;x.v+=Math.round(v)}
function psEx(k,v){const e=ps().ex;e[k]=(e[k]||0)+Math.round(v)}
const psKey=s=>spOf(s)+'|'+fullName(s)+'|'+s.sex;
function psMorph(s,v){const m=ps().mp,k=psKey(s);const x=m[k]||(m[k]={n:0,v:0});x.n++;x.v+=Math.round(v)}
function psSale(ch,s,v){psCh(ch,1,v);psMorph(s,v)}
function netWorth(){let w=S.money;for(const s of S.snakes)w+=value(s);return Math.round(w)}
function psPoint(e){const p=ps(),pt={t:S.turn,m:Math.round(S.money),w:netWorth(),n:S.snakes.length};if(e)pt.e=e;p.hist.push(pt);
 while(p.hist.length>HIST_MAX){const o=p.hist.shift(),y=1+Math.floor((8+o.t)/12),l=p.hy[p.hy.length-1];
  if(l&&l.y===y){l.m=o.m;l.w=o.w;l.n=o.n}else p.hy.push({y,m:o.m,w:o.w,n:o.n})}
 if(p.hy.length>300)p.hy.splice(0,p.hy.length-300)}

/* ========= MISI PEMULA ========= */
// Daftar misi tutorial. Dicek server setelah setiap aksi (urutan bebas); misi yang syaratnya terpenuhi langsung
// selesai dan hadiahnya masuk ke saldo. S.quest = {d: [misi selesai], hide: 1 kalau panel disembunyikan}.
// S.qf = penanda kejadian yang tidak tercatat di statistik (mis. pernah mengatur suhu inkubator).
const QUESTS=[
 {k:'pair',r:100,tab:'breeding',ok:()=>S.snakes.some(s=>s.pairedWith||s.gravid)||S.stats.clutches>0},
 {k:'lay',r:150,ok:()=>S.stats.clutches>0},
 {k:'temp',r:100,tab:'inkubator',ok:()=>!!(S.qf&&S.qf.temp)},
 {k:'hatch',r:200,tab:'inkubator',ok:()=>S.stats.hatched>0},
 {k:'sell',r:150,tab:'koleksi',ok:()=>S.stats.sold>0},
 {k:'order',r:250,tab:'pesanan',ok:()=>(S.stats.orders||0)>0},
 {k:'dex',r:250,tab:'dex',ok:()=>dexCount(S)>=4},
 {k:'species',r:300,tab:'pasar',ok:()=>new Set(S.snakes.map(spOf)).size>=2},
 {k:'rack',r:500,tab:'pasar',ok:()=>S.racks>=3},
];
function checkQuests(){if(!S.quest||!Array.isArray(S.quest.d))S.quest={d:[]};const done=[];
 for(const q of QUESTS){if(S.quest.d.includes(q.k)||!q.ok())continue;
  S.quest.d.push(q.k);S.money+=q.r;log('l_quest',{q:q.k,v:money(q.r)},'star');done.push(q.k)}
 return done}

/* ========= MISI MINGGUAN (v69) =========
   3 misi tetap, sama untuk semua pemain, direset tiap minggu waktu nyata (Senin 00.00 WIB, sama seperti kontes):
    pair   = 30 perkawinan yang bertahan sampai "Lanjut bulan" (dihitung saat ovulasi dicek, termasuk pejantan sewaan;
             pasangkan lalu batalkan tidak dihitung) — sedang (v79; dulu mudah)
    clutch = 30 clutch yang menetas dengan minimal 1 bayi hidup (semua spesies sama, jadi axolotl tidak lebih mudah) — mudah (v79; dulu sedang)
    order  = 6 pesanan dipenuhi (pesanan pembeli besar dihitung 2) — sulit
   Target dari simulasi bot (60 game × 600 bulan): breeder kecil butuh ±50 bulan game untuk 30 kawin, ±90 untuk 30 clutch,
   ±90–100 untuk 6 pesanan; pesanan paling lambat untuk semua gaya bermain (±6–7 per 100 bulan).
   Hadiah masuk otomatis sekali per minggu saat target tercapai; bonus reputasi kalau ketiganya selesai.
   Minggu dihitung dari jam server (Edge Function). S.wq = {w: nomor minggu, p: {order, pair, clutch}, d: [misi selesai, 'all']} */
// v79: hadiah kawin & clutch ditukar (keputusan pemilik game): satu perkawinan gecko/bearded dragon/kura-kura menghasilkan
// beberapa clutch, jadi 30 clutch ternyata lebih cepat dari 30 perkawinan untuk banyak pemain.
const WQ=[{k:'pair',n:30,m:2000,r:2},{k:'clutch',n:30,m:1000,r:1},{k:'order',n:6,m:3000,r:3}],WQ_BONUS=2;
const WQ_DAY=864e5,WQ_TZ=7*36e5;
const wqWeek=ms=>Math.floor((Math.floor(((ms==null?Date.now():ms)+WQ_TZ)/WQ_DAY)-4)/7);   // minggu ke-0 mulai Senin 5 Jan 1970 00.00 WIB
const wqEnds=w=>((w+1)*7+4)*WQ_DAY-WQ_TZ;                                                   // ms saat minggu w berakhir
function wqSync(){const w=wqWeek();let q=S.wq;if(!q||typeof q!=='object'||q.w!==w)q=S.wq={w,p:{},d:[]};
 if(!q.p||typeof q.p!=='object'||Array.isArray(q.p))q.p={};if(!Array.isArray(q.d))q.d=[];return q}
function wqAdd(k,n){const q=wqSync();q.p[k]=(q.p[k]||0)+n}
function checkWeekly(){const q=wqSync(),done=[];
 for(const m of WQ){if(q.d.includes(m.k)||(q.p[m.k]||0)<m.n)continue;q.d.push(m.k);S.money+=m.m;addRep(m.r);log('l_wq',{q:m.k,v:money(m.m),r:m.r},'star');done.push('w_'+m.k)}
 if(!q.d.includes('all')&&WQ.every(m=>q.d.includes(m.k))){q.d.push('all');addRep(WQ_BONUS);log('l_wq_all',{r:WQ_BONUS},'star');done.push('w_all')}
 return done}

/* ========= LENCANA BREEDER (v92) =========
   6 lencana, masing-masing 3 tingkat (Perunggu, Perak, Emas), dicek server setelah setiap aksi. Tingkat yang sudah didapat tidak
   pernah turun, walaupun hewannya dijual atau mati. Hadiah reputasi per tingkat (BADGE_REP), sekali saja.
    dex = target Morph Dex yang ditemukan · gen = generasi tertinggi hewan hasil breeding sendiri · sp = spesies yang pernah menetas
    q = bintang tertinggi (salah satu dari corak/warna/bentuk) hewan hasil breeding sendiri yang sudah terlihat · ord = pesanan
    ct = kontes, dari S.stats.ct {n: ikut, t: 3 besar & mengalahkan minimal 1 peserta, w: juara 1 dengan minimal 3 peserta},
         diisi claim_deliveries (social.sql) saat hasil kontes diterima.
   v101: Emas Spesies 6 → 8 (keputusan pemilik game: Emas = semua spesies; saat v92 baru ada 6). Yang sudah punya Emas tetap punya.
   Keenam Emas = lencana rahasia 'legend'. S.bdg = {g: {kunci: tingkat}, p: lencana yang dipasang di samping nama ('' = tidak ada)}. */
const BADGES=[{k:'dex',s:[15,40,100]},{k:'gen',s:[15,30,50]},{k:'sp',s:[2,4,8]},{k:'q',s:[3,4,5]},{k:'ord',s:[5,50,200]},{k:'ct',s:[1,1,3]}],BADGE_REP=[1,2,5];
const isBred=s=>!!(s.src&&s.src.t==='bred');
function badgeVal(k){const ct=(S.stats&&S.stats.ct)||{};
 return k==='dex'?dexCount(S):k==='gen'?S.snakes.reduce((a,s)=>isBred(s)?Math.max(a,s.gen||0):a,0):k==='sp'?SPECIES_LIST.filter(sp=>(ps().hs[sp]||0)>0).length
  :k==='q'?S.snakes.reduce((a,s)=>isBred(s)&&qOf(s)&&qRevealed(s)?Math.max(a,qStars(Math.max(...s.q))):a,0):k==='ord'?(S.stats.orders||0):(ct.w||0)}
function badgeTier(b){if(b.k==='ct'){const c=(S.stats&&S.stats.ct)||{};return (c.w||0)>=b.s[2]?3:(c.t||0)>=b.s[1]?2:(c.n||0)>=b.s[0]?1:0}
 const v=badgeVal(b.k);return b.s.filter(x=>v>=x).length}
function checkBadges(){let b=S.bdg;if(!b||typeof b!=='object'||!b.g||typeof b.g!=='object')b=S.bdg={g:{}};
 for(const x of BADGES){const o=b.g[x.k]||0,n=badgeTier(x);if(n<=o)continue;b.g[x.k]=n;
  let r=0;for(let i=o;i<n;i++)r+=BADGE_REP[i];log('l_badge',{b:x.k,t:n,r},'star');addRep(r);if(b.p===undefined)b.p=x.k}
 if(!b.g.legend&&BADGES.every(x=>b.g[x.k]===3)){b.g.legend=3;log('l_badge',{b:'legend',t:3,r:0},'star')}}
// lencana yang dipasang, mis. 'dex2' ('' = tidak ada)
const badgeOn=st=>{const b=st&&st.bdg;return b&&b.p&&b.g&&b.g[b.p]?b.p+b.g[b.p]:''};

/* ========= PAPAN PERINGKAT ========= */
// Angka peringkat pemain, dihitung server setiap kali save disimpan (tidak bisa dipalsukan dari browser).
//  nw = kekayaan (uang + nilai semua hewan) · dex = jumlah morph di Morph Dex (v88: 'hatched' tidak dikirim lagi, sudah tidak dipakai papan peringkat)
//  fert (v82) = perkawinan yang berhasil membuahi (betina ovulasi, termasuk pejantan sewaan; S.stats.fert, dicatat sejak v82)
//  orders = pesanan dipenuhi · top = hewan termahal per spesies (untuk ditampilkan, tanpa het tersembunyi;
//  l = label line-bred yang terlihat untuk gambarnya, v55)
function rankStats(st){const prev=S;S=st;try{
 let nw=st.money;const top={};
 for(const s of st.snakes){const v=value(s),sp=spOf(s);nw+=v;
  if(!top[sp]||v>top[sp].v){top[sp]={v,n:displayName(s),c:code(s),x:s.sex,tr:traitsOf(s.g),k:s.seed,nick:s.nick||''};const L=hasLb(sp)?lbVisibleLabels(s):[];if(L.length)top[sp].l=L}}
 return{turn:st.turn,nw:Math.round(nw),dex:dexCount(st),fert:(st.stats&&st.stats.fert)||0,orders:(st.stats&&st.stats.orders)||0,rep:typeof st.rep==='number'?st.rep:((st.stats&&st.stats.orders)||0),top,b:badgeOn(st),bg:(st.bdg&&st.bdg.g)||{}}   // v92: b = lencana yang dipasang, bg = tingkat semua lencana
}finally{S=prev}}

/* ========= GAME BARU ========= */
function newGame(){
 S={v:2,rev:0,turn:0,money:5000,racks:2,nextId:1,quest:{d:[]},snakes:[],clutches:[],broods:[],market:[],orders:[],dex:{},mm:{},log:[],event:null,stats:{hatched:0,sold:0,earned:0,clutches:0},rep:0};
 // Ular awal: sepasang yang sudah cukup umur untuk langsung dikawinkan
 addSnake(newSnake({sex:'M',age:14,w:760,g:G({albino:[1,0]}),hp:{albino:1}}));   // jantan Normal het Albino
 addSnake(newSnake({sex:'F',age:30,w:1750,g:G({albino:[1,1]}),hp:{albino:1}}));   // betina Albino
 S.snakes.forEach(s=>{s.src={t:'starter',turn:0};s.lb=lbInit('ball');s.q=qInit();dexAdd(traitsOf(s.g),'ball')});
 refreshMarket();S.orders=[genOrder(),genOrder()];
 log('l_welcome',{v:money(5000)},'star');
 return S;
}

/* ========= INKUBATOR: SUHU & JENIS KELAMIN ========= */
// Suhu inkubasi tiap clutch menentukan peluang jenis kelamin anak, dibatasi 80% / 20%. Suhu hanya bisa diubah
// selama sepertiga pertama masa inkubasi (incTotal disimpan per clutch supaya tiap spesies bisa berbeda).
//  Ball python: lebih dingin = lebih banyak betina (31 °C = 50:50).
//  Leopard gecko: 26–27 °C hampir semua betina, 30 °C = 50:50, 32–33 °C kebanyakan jantan,
//  dan di 34 °C kembali kebanyakan betina (pola "hot female" seperti di dunia nyata).
const INC_MONTHS=2,TEMP_MIN=29,TEMP_MAX=33,TEMP_MID=31,TEMP_STEP=.5;   // nilai ball python (nama lama)
//  Axolotl: jenis kelamin ditentukan kromosom, bukan suhu, jadi selalu 50:50 dan suhunya tidak bisa diatur.
const tempRange=sp=>SPECIES[sp||'ball'].temp;
//  Bearded dragon (v70): kromosom ZZ = jantan, ZW = betina (50:50). Embrio ZZ yang diinkubasi di atas 32 °C berbalik jadi betina
//  (peluang naik bertahap: 32 °C 20%, 33 °C 60%, 34 °C semua). Betina hasil balik kelamin (s.zz = 1) tetap subur & tidak terlihat
//  bedanya; telurnya semua ZZ, jadi di suhu normal anaknya jantan semua.
const bdRev=x=>clamp((x-31.5)/2.5,0,1);
function femaleChance(temp,sp){sp=sp||'ball';if(!tempRange(sp))return .5;const x=temp==null?tempRange(sp).mid:temp;
 if(sp==='leo')return x>33?clamp(0.2+(x-33)*0.6,0.2,0.8):clamp(0.5+(30-x)*0.1,0.2,0.8);
 if(sp==='rs')return clamp(0.5+(x-29)*0.1,0.2,0.8);   // v60: kura-kura brazil: 26 °C kebanyakan jantan, 29 °C 50:50, 32 °C kebanyakan betina
 if(sp==='af')return clamp(.5+(30-x)*.15,.2,.8);   // v101: dingin = betina, hangat = jantan
 if(sp==='bd')return .5+.5*bdRev(x);   // v70: separuh telur ZW (betina) + embrio ZZ yang berbalik jadi betina
 return clamp(0.5+(TEMP_MID-x)*0.15,0.2,0.8)}
const incTotal=c=>c.incTotal||INC_MONTHS;
const incElapsed=c=>incTotal(c)-c.hatchIn;
const tempOpen=c=>incElapsed(c)<incTotal(c)/3;                         // masih bisa diatur?
const tempMonthsLeft=c=>Math.max(0,Math.ceil(incTotal(c)/3)-incElapsed(c)); // sisa bulan yang masih bisa diatur
const validTemp=(tp,sp)=>{const T=tempRange(sp);return !!T&&Number.isFinite(tp)&&tp>=T.min&&tp<=T.max&&Math.round(tp/T.step)*T.step===tp};

/* ========= BIAYA BULANAN ========= */
// Satu rumus untuk potongan saat "Lanjut bulan" dan untuk pratinjau saldo.
// pakan: $2 (ball python) / $1 (gecko & axolotl) + $1 per 250 g tiap hewan (x1.5 saat harga pakan naik)
// listrik & rak: $8/rak · space darurat: $15/hewan di atas kapasitas
function monthlyCosts(snakes,racks,ev){
 const food=Math.round(snakes.reduce((a,s)=>a+SPECIES[spOf(s)].foodBase+s.w/250,0)*((ev&&ev.food)||1));
 const util=racks*8,over=Math.max(0,snakes.length-racks*10)*15;
 return{food,util,over,total:food+util+over}}
// Perkiraan biaya bulan depan: meniru urutan advance() dengan nilai rata-rata (tanpa acak).
// Belum termasuk penjualan dari iklan & event baru (keduanya acak).
function previewNext(){
 const ev=S.event||{};let born=0,laying=0;
 const alive=S.snakes.filter(s=>s.age+1<maxAge(s)),dying=S.snakes.length-alive.length;
 const list=alive.map(s=>({sp:spOf(s),w:s.w,sex:s.sex,g:s.g,gravid:s.gravid?{layIn:s.gravid.layIn,more:(s.gravid.no||1)<(s.gravid.tot||1)}:null,pairs:s.pairs||0,inb:inbOf(s)}));
 for(const b of S.broods||[]){const P=SPECIES[b.sp],n=Math.min(P.brood,b.items.length);born+=n;for(let i=0;i<n;i++)list.push({sp:b.sp,w:(P.hatchW[0]+P.hatchW[1])/2,sex:'H',g:null,gravid:null,pairs:0})}
 for(const c of S.clutches)if(c.hatchIn<=1&&!SPECIES[spOf(c)].brood){const sp=spOf(c),hw=SPECIES[sp].hatchW,n=Math.round(c.eggs.length*0.96);born+=n;for(let i=0;i<n;i++)list.push({sp,w:(hw[0]+hw[1])/2,sex:'H',g:null,gravid:null,pairs:0})}
 for(const s of list){if(s.gravid&&s.gravid.layIn<=1){const P=SPECIES[s.sp];s.w=Math.round(s.w*P.layLoss);laying++;s.gravid=s.gravid.more&&s.w>=P.minLayW?{layIn:1}:null}}
 for(const s of list){if(s.sex==='M'&&s.pairs)s.w=Math.round(s.w*(1-.015*s.pairs))}
 for(const s of list){if(s.gravid){s.w=Math.round(s.w*SPECIES[s.sp].gravidLoss);continue}s.w=growW(s.sp,s.sex,s.w,s.g,1-(s.inb||0)/2)}
 const c=monthlyCosts(list,S.racks,ev);
 return{...c,count:list.length,born,laying,dying,racks:S.racks,cap:cap(),overN:Math.max(0,list.length-cap()),foodx:ev.food||1,
  listed:S.snakes.filter(s=>s.listed).length,money:S.money,after:S.money-c.total}}

/* ========= BROOD (PILIH BAYI) ========= */
// Bayi menetas sebagai satu kelompok (brood) untuk spesies dengan SPECIES[sp].brood: axolotl maks. 3, ball python maks. 3 (v61),
// kura-kura brazil 1 per clutch (v61), leopard gecko 1 per clutch (v63). Sejak v63 semua spesies memakai brood. Pemain memilih bayi yang disimpan; sisanya otomatis dijual cepat (60% nilai).
// v63: brood WAJIB dipilih pemain sebelum "Lanjut bulan" (advance ditolak dengan brood_pending). autoBrood tetap ada
// untuk skrip simulasi & pengujian, tapi tidak dipakai lagi oleh game.
// v61: tiap bayi menyimpan seed & berat sendiri (it.seed, it.w), supaya tebakan sifat line-bred ball python yang belum jelas
// tidak berubah-ubah di layar pilih bayi dan hewan yang disimpan sama dengan yang dilihat. Brood lama tanpa itu: seed acak, berat minimum.
function broodSnake(b,it){const P=SPECIES[b.sp],o={sp:b.sp,sex:it.sex,age:0,w:it.w||P.hatchW[0],g:it.g,hp:{...b.hp},sire:b.sireLabel,dam:b.damLabel,gen:b.gen,src:{t:'bred',turn:b.turn}};
 if(typeof it.seed==='number')o.seed=it.seed;
 if(b.sp==='ball')delete o.sp;   // ball python tanpa sp (format lama)
 if(hasLb(b.sp)){if(!lbOf({lb:it.lb,g:it.g}))it.lb=lbInit(b.sp);o.lb=it.lb.slice()}   // brood lama tanpa nilai: diberi sekali (tetap sama setelahnya)
 if(!qOf(it))it.q=qInit();o.q=it.q.slice();   // v67
 if(it.zz&&it.sex==='F')o.zz=1;   // v70: betina hasil balik kelamin (bearded dragon)
 {const pj=pjUnion(b.pj);if(pj)o.pj=pj}   // v64: project dari kedua induk
 if(b.ped)o.ped=b.ped;if(b.ca)Object.assign(o,b.ca);settleHp(o.hp,it.g,b.sp);return newSnake(o)}
const broodValue=(b,i)=>value(broodSnake(b,b.items[i]));
function resolveBrood(b,keep,auto){const P=SPECIES[b.sp];let total=0,sold=0;const sat=new Set();
 b.items.forEach((it,i)=>{const s=broodSnake(b,it);if(keep.includes(i))addSnake(s);else{const v=Math.round(value(s)*.6);total+=v;sold++;psSale('brood',s,v);traitsOf(it.g).forEach(t=>sat.add(t))}});
 sat.forEach(t=>S.mm[t]=mm(t)*.95);   // jual banyak sekaligus: harga morph itu sedikit turun (sekali per gen)
 S.money+=total;S.stats.sold+=sold;S.stats.earned+=total;S.broods=S.broods.filter(x=>x!==b);
 log(auto?'l_brood_auto':'l_brood_done',{d:b.damLabel.split(' ')[0],k:keep.length,n:sold,v:money(total)},'good');return{kept:keep.length,sold,total}}
function autoBrood(b){const P=SPECIES[b.sp];return b.items.map((_,i)=>[i,broodValue(b,i)]).sort((x,y)=>y[1]-x[1]).slice(0,P.brood).map(x=>x[0])}

/* ========= MAJU SATU BULAN ========= */
function advance(){
 const ev=S.event||{};const head=[];ps();
 if(!Array.isArray(S.broods))S.broods=[];
 // 0. v63: bayi dari clutch yang menetas (axolotl, ball python, kura-kura) wajib dipilih dulu, tidak ada lagi pilihan otomatis
 if(S.broods.length)fail('brood_pending');
 S.turn++;
 // 1. inkubator
 for(const c of S.clutches.slice()){
  c.hatchIn--;if(c.hatchIn>0)continue;
  const sp=spOf(c),P=SPECIES[sp];
  let born=0,dead=0,nm=0,nf=0;const vis=new Set();const newNames=[],hg=[];
  const brood=P.brood?{bid:Math.floor(R()*1e9),sp,damLabel:c.damLabel,sireLabel:c.sireLabel,gen:c.gen,hp:{...c.hp},items:[],turn:S.turn}:null;if(brood&&c.ped)brood.ped=c.ped;if(brood&&c.ca)brood.ca=c.ca;
  const deadP=HATCH_DEAD+INB_DEAD*(c.inb||0);
  const pj=pjUnion(c.pj,(byId(c.damId)||{}).pj,c.sireId!=null?(byId(c.sireId)||{}).pj:null);if(brood&&pj)brood.pj=pj;   // v64
  for(let ei=0;ei<c.eggs.length;ei++){const g=c.eggs[ei];if(R()<deadP||isLethal(g)){dead++;continue}
   let sex,zz=0;
   if(sp==='bd'){const x=c.temp==null?SPECIES.bd.temp.mid:c.temp;if(!c.zz&&R()<.5)sex='F';else if(R()<bdRev(x)){sex='F';zz=1}else sex='M'}   // v70
   else sex=R()<femaleChance(c.temp,sp)?'F':'M';
   const lbv=hasLb(sp)?((c.lb&&lbOf({lb:c.lb[ei],g}))?c.lb[ei]:lbInit(sp)):null;
   const qv=c.q&&qOf({q:c.q[ei]})?c.q[ei]:qInit();   // v67
   // sifat line-bred axolotl langsung terlihat: labelnya tercatat di Morph Dex saat menetas
   if(lbv)for(const L of lbVisibleLabels({g,lb:lbv,age:0}))if(dexAddLb(L,sp))newNames.push('✨ '+L);
   if(brood){const it={g,sex,w:rint(P.hatchW),seed:Math.floor(R()*1e9)};if(lbv)it.lb=lbv;it.q=qv;if(zz)it.zz=1;brood.items.push(it)}
   else{const o={sex,w:rint(P.hatchW),g,hp:{...c.hp},sire:c.sireLabel,dam:c.damLabel,gen:c.gen,src:{t:'bred',turn:S.turn}};if(sp!=='ball')o.sp=sp;if(c.ped)o.ped=c.ped;if(c.ca)Object.assign(o,c.ca);if(lbv)o.lb=lbv;o.q=qv;if(pj)o.pj=pj.slice();
    const s=addSnake(newSnake(o));settleHp(s.hp,g,sp)}
   const tr=traitsOf(g);tr.forEach(t=>{if(isRec1(t))vis.add(t)});hg.push(g);
   if(sex==='F')nf++;else nm++;
   if(dexAdd(tr,sp))newNames.push(nameOf(tr,null,sp));born++;}
  S.stats.hatched+=born;{const p=ps();p.hs[sp]=(p.hs[sp]||0)+born;p.dead+=dead}
  if(born>0)wqAdd('clutch',1);   // v69: misi mingguan
  if(brood&&brood.items.length){S.broods.push(brood);log('l_brood',{dam:c.damLabel.split(' ')[0],sire:c.sireLabel.split(' ')[0],born,dead,nm,nf,k:P.brood},'star');head.push(['h_brood',{n:born,k:P.brood}])}
  else{log('l_hatch',{dam:c.damLabel.split(' ')[0],sire:c.sireLabel.split(' ')[0],born,dead,nm,nf},'good');head.push(['h_born',{n:born}])}
  newNames.forEach(n=>{log('l_newmorph',{n},'star');head.push(['h_new',{n}])});
  for(const k of vis)for(const pid of [c.sireId,c.damId]){const p=byId(pid);if(p&&!traitsOf(p.g).includes(k)&&(p.hp[k]||0)<1){p.hp[k]=1;log('l_proven',{c:code(p),g:TL[k]},'star')}}
  for(const [p,k] of raProve(c,hg))log('l_proven',{c:code(p),g:TL[k]},'star');   // v65: lokus alel ganda (corn snake)
  if(c.zz&&born>=4&&nf===0)log('l_zzhint',{dam:c.damLabel.split(' ')[0],born},'star');   // v70: petunjuk betina ZZ (bearded dragon)
  S.clutches=S.clutches.filter(x=>x!==c);
 }
 // 2. bertelur. Leopard gecko: sekali kawin menghasilkan beberapa clutch berturut-turut (1 clutch per bulan),
 //    sampai jatah clutch musim itu habis atau berat betina terlalu rendah; setelah itu betina istirahat.
 for(const f of S.snakes){if(!f.gravid)continue;f.gravid.layIn--;if(f.gravid.layIn>0)continue;
  const sp=spOf(f),P=SPECIES[sp],no=f.gravid.no||1,tot=f.gravid.tot||1;
  const m=f.gravid.sire,F=f.gravid.inb||0;const n=P.eggs(f),slugP=Math.min(.95,P.slug+P.slugStep*(no-1)+INB_SLUG*F);
  const eggs=[],lbs=hasLb(sp)?[]:null,qs=[];let slugs=0;for(let i=0;i<n;i++){if(R()>=slugP){eggs.push(breedGeno(m,f));if(lbs)lbs.push(lbChild(m,f));qs.push(qChild(m,f))}else slugs++}
  const c={cid:Math.floor(R()*1e9),damId:f.id,sireId:m.id,damLabel:code(f)+' '+displayName(f),sireLabel:m.label,eggs,slugs,hatchIn:P.inc,incTotal:P.inc,temp:P.temp?P.temp.mid:null,hp:childHp(m,f),gen:Math.max(f.gen,m.gen)+1,ped:{s:m.pn||labelNode(m.label,'M'),d:pedNode(f)},inb:F,ca:m.ar?childAnc(m.ar,ancRec(f),F):null};
  if(sp!=='ball')c.sp=sp;if(lbs)c.lb=lbs;c.q=qs;if(f.zz)c.zz=1;{const pj=pjUnion(f.pj,m.pj);if(pj)c.pj=pj}S.clutches.push(c);   // v70: c.zz = induk betina ZZ (bearded dragon)
  S.stats.clutches++;{const p=ps();p.cl++;p.laid+=n;p.slug+=slugs}
  log('l_laid',tot>1?{c:code(f),n,good:eggs.length,slug:slugs,m:P.inc,no,tot}:{c:code(f),n,good:eggs.length,slug:slugs,m:P.inc},'good');head.push(['h_laid',{c:code(f),n:eggs.length}]);
  f.lastLaid=S.turn;f.w=Math.round(f.w*P.layLoss);
  if(no<tot&&f.w>=P.minLayW)f.gravid={sire:m,layIn:1,no:no+1,tot,inb:F};   // F ikut ke clutch berikutnya
  else{f.gravid=null;if(no<tot)log('l_season_light',{c:code(f),n:no},'info');else if(tot>1)log('l_season_end',{c:code(f),n:tot,r:P.recover},'info')}}
 // 3. ovulasi dari perkawinan bulan lalu
 for(const f of S.snakes){if(!f.pairedWith)continue;const P=SPECIES[spOf(f)];wqAdd('pair',1);   // v69: misi mingguan
  if(f.stud){   // v58: pejantan sewaan milik pemain lain (salinan datanya disimpan saat menyewa)
   const sm=f.stud.sire,mc=f.stud.c+' ('+f.stud.o+')';
   if(sm&&R()<P.ovul*(1-inbOf(f))){f.gravid={sire:sm,layIn:P.layIn,no:1,tot:rint(P.clutches),inb:kinship(sm.ar,ancRec(f))};S.stats.fert=(S.stats.fert||0)+1;log('l_ovul',{f:code(f),m:mc,n:P.layIn},'good');head.push(['h_gravid',{c:code(f)}])}
   else log('l_stud_noovul',{f:code(f),m:mc},'info');
   f.stud=null;f.pairedWith=null;continue}
  const m=byId(f.pairedWith);
  // v91: perkawinan pertama pasti berhasil, sekali per save (dulu 43% pemain baru gagal di percobaan pertama)
  const first=!(S.stats.fert||0)&&!(S.stats.clutches||0)&&!(S.stats.hatched||0);
  if(m&&(first||R()<P.ovul*(1-inbOf(f)))){const sm=snap(m);f.gravid={sire:sm,layIn:P.layIn,no:1,tot:rint(P.clutches),inb:kinship(sm.ar,ancRec(f))};S.stats.fert=(S.stats.fert||0)+1;log('l_ovul',{f:code(f),m:code(m),n:P.layIn},'good');head.push(['h_gravid',{c:code(f)}])}
  else log('l_noovul',{f:code(f)},'info');
  f.pairedWith=null}
 S.snakes.forEach(s=>{if(s.sex==='M'&&s.pairs){s.w=Math.round(s.w*(1-.015*s.pairs));s.pairs=0}});
 // 4. pertumbuhan
 S.snakes.forEach(s=>{s.age++;grow(s)});
 for(const s of S.snakes){const sp=spOf(s),ra=lbRevealAge(sp);if(!hasLb(sp)||!ra||s.age!==ra)continue;const L=lbLabels(s);if(L.length)log('l_lbreveal',{c:code(s),l:L.join(' · '),a:ra},'star')   // bayi line-bred: label terungkap (gecko 6 bulan, ball python 12 bulan)
  for(const x of L)if(dexAddLb(x,sp)){log('l_newmorph',{n:'✨ '+x},'star');head.push(['h_new',{n:'✨ '+x}])}}
 // 4b. mati karena tua (betina yang sedang bunting ikut mati bersama telurnya)
 for(const s of S.snakes.slice())if(s.age>=maxAge(s)){log('l_oldage',{c:code(s),n:displayName(s),a:s.age,gr:s.gravid?1:0},'bad');head.push(['h_oldage',{c:code(s)}]);removeSnake(s)}
 // 5. iklan
 for(const s of S.snakes.slice()){if(!s.listed)continue;if(R()<(ev.expo?.7:.35)){const v=value(s);S.money+=v;S.stats.sold++;S.stats.earned+=v;psSale('ad',s,v);traitsOf(s.g).forEach(t=>S.mm[t]=mm(t)*.97);log('l_soldad',{c:code(s),n:displayName(s),v:money(v)},'good');head.push(['h_sold',{c:code(s),v:money(v)}]);removeSnake(s)}}
 // 6. biaya
 const{food,util,over,total}=monthlyCosts(S.snakes,S.racks,ev);
 S.money-=total;psEx('food',food);psEx('util',util);if(over)psEx('over',over);
 log('l_costs',{food:money(food),util:money(util),over:over?money(over):''},over?'bad':'info');
 // 7. pesanan
 for(const o of S.orders.slice()){o.left--;if(o.left<=0){S.orders=S.orders.filter(x=>x!==o);log('l_orderexp',{bi:o.bi,b:o.buyer,n:orderLabel(o)},'bad')}}
 if(S.orders.filter(o=>!isBig(o)).length<MAX_SMALL&&R()<.5){const o=genOrder();S.orders.push(o);log('l_ordernew',{bi:o.bi,sx:'',n:orderLabel(o),r:money(o.reward)},'star')}
 if(repLevel(S.rep)>=BIG_LEVEL&&!S.orders.some(isBig)&&R()<.4){const o=genBigOrder();if(o){S.orders.push(o);log('l_ordernew',{bi:o.bi,sx:'',n:orderLabel(o),r:money(o.reward)},'star')}}
 // 8. pasar
 ALLT.forEach(t=>{S.mm[t]=Math.round(clamp(mm(t)+(1-mm(t))*.06+(R()-.5)*.05,.5,1.6)*1e4)/1e4});   // v93: 4 angka di belakang koma (balasan server lebih kecil)
 ensureMarket();if(S.turn-S.marketAt>=MARKET_EVERY)refreshMarket();
 S.event=null;
 if(R()<.3){const r=R();
  if(r<.25)S.event={expo:true,e:'ev_expo'};
  else if(r<.5){const g=pick(ALLT);S.mm[g]=mm(g)*.8;S.event={e:'ev_flood',g:tlabel(g)}}
  else if(r<.75){const g=pick(ALLT);S.mm[g]=mm(g)*1.25;S.event={e:'ev_trend',g:tlabel(g)}}
  else S.event={food:1.5,e:'ev_food'};
  log('l_event',{e:S.event.e,g:S.event.g},'star')}
 if(S.money<0)log('l_debt',null,'bad');
 psPoint(ev.e);
 return head;
}

/* ========= AKSI PEMAIN (semua divalidasi) ========= */
function fail(code){throw new Error(code)}
const toId=x=>{const n=Number(x);if(!Number.isInteger(n))fail('bad_action');return n};
function mustSnake(id){const s=byId(toId(id));if(!s)fail('snake_not_found');return s}
// Pastikan hewan yang baru masuk (mis. dari trade) tercatat di Morph Dex.
function syncDex(){for(const s of S.snakes){s.hp=s.hp||{};dexAdd(traitsOf(s.g),spOf(s));if(hasLb(spOf(s)))for(const L of lbVisibleLabels(s))dexAddLb(L,spOf(s))}}
// Keluarkan satu hewan dari save untuk dijual di Pasar Pemain (dipakai market_list & market_bulk)
function mktTake(s,price){
  const v=mktCheck(s,price);
  const snakeCopy=JSON.parse(JSON.stringify(s));delete snakeCopy.pj;snakeCopy.xferAgo=Math.max(0,S.turn-(typeof s.lastLaid==='number'?s.lastLaid:-99));
  {const P=SPECIES[spOf(s)];snakeCopy.mt={t:S.turn,mx:maxAge(s),k:kOf(spOf(s),s.sex,s.g),r:Math.round((P.r[s.sex]||P.r.H)*(1-inbOf(s)/2)*1e6)/1e6}}
  const info={c:code(s),n:fullName(s),l:lbKey(s),d:displayName(s)};removeSnake(s);   // n = nama gen (riwayat harga)
  return{info,market:{snake:snakeCopy,price,value:v,name:info.n,code:info.c,lbl:info.l}}}
function mktCheck(s,price){noCt(s);if(s.gravid)fail('gravid_locked');if(s.listed)fail('snake_listed');if(s.pairedWith||s.pairs)fail('snake_paired');
  if(!Number.isInteger(price))fail('bad_price');
  const v=value(s),min=Math.max(1,Math.ceil(v*MKT_MIN));if(price<min)fail('price_too_low');if(price>MKT_MAX)fail('price_too_high');return v}
const ACTIONS={
 advance(){return{head:advance()}},
 pair(a){const m=mustSnake(a.m),f=mustSnake(a.f);
  if(m.sex!=='M'||f.sex!=='F')fail('bad_action');
  if(spOf(m)!==spOf(f))fail('species_mismatch');if(albClash(m,f))fail('alb_clash');
  if(maleReady(m)||femaleReady(f))fail('not_ready');
  if(f.pairedWith)fail('already_paired');
  f.pairedWith=m.id;m.pairs++;log('l_paired',{m:code(m),f:code(f)});return{toast:'t_paired'}},
 unpair(a){const f=mustSnake(a.f);if(!f.pairedWith)return{};if(f.stud)fail('stud_booked');const m=byId(f.pairedWith);if(m)m.pairs=Math.max(0,m.pairs-1);f.pairedWith=null;return{}},
 list(a){const s=mustSnake(a.id);if(s.gravid)fail('gravid_locked');if(!s.listed)noCt(s);if(!s.listed&&s.stud)fail('stud_booked');
  s.listed=!s.listed;
  if(s.listed&&s.pairedWith){const m=byId(s.pairedWith);if(m)m.pairs=Math.max(0,m.pairs-1);s.pairedWith=null}
  if(s.listed&&s.sex==='M'){S.snakes.forEach(f=>{if(f.pairedWith===s.id)f.pairedWith=null});s.pairs=0}
  log(s.listed?'l_listed':'l_unlisted',{c:code(s)});return{}},
 quicksell(a){const s=noCt(mustSnake(a.id));if(s.gravid)fail('gravid_locked');
  const v=Math.round(value(s)*.6);S.money+=v;S.stats.sold++;S.stats.earned+=v;psSale('quick',s,v);traitsOf(s.g).forEach(g=>S.mm[g]=mm(g)*.97);
  log('l_quick',{c:code(s),n:displayName(s),v:money(v)},'good');removeSnake(s);return{}},
 // Aksi sekaligus dari tampilan daftar koleksi: op = 'list' (iklankan), 'unlist' (batalkan iklan), 'quicksell' (jual cepat 60%).
 // Semua hewan dicek dulu; kalau ada satu yang tidak sah, tidak ada yang diubah. Maks. 200 hewan per aksi.
 bulk(a){const op=a.op;if(!['list','unlist','quicksell'].includes(op))fail('bad_action');
  if(!Array.isArray(a.ids)||!a.ids.length||a.ids.length>200)fail('bad_action');
  const ids=a.ids.map(toId);if(new Set(ids).size!==ids.length)fail('bad_action');
  const list=ids.map(mustSnake);if(list.some(s=>s.gravid))fail('gravid_locked');if(op!=='unlist'&&list.some(ctLocked))fail('ct_locked');if(op==='list'&&list.some(s=>s.stud&&!s.listed))fail('stud_booked');
  if(op==='quicksell'){let tot=0;for(const s of list){const v=Math.round(value(s)*.6);tot+=v;S.money+=v;S.stats.sold++;S.stats.earned+=v;psSale('quick',s,v);traitsOf(s.g).forEach(g=>S.mm[g]=mm(g)*.97);removeSnake(s)}
   log('l_bulk_sell',{n:list.length,v:money(tot)},'good');return{toast:'t_bulk_sell'}}
  let n=0;for(const s of list){const on=op==='list';if(s.listed===on)continue;s.listed=on;n++;
   if(on&&s.pairedWith){const m=byId(s.pairedWith);if(m)m.pairs=Math.max(0,m.pairs-1);s.pairedWith=null}
   if(on&&s.sex==='M'){S.snakes.forEach(f=>{if(f.pairedWith===s.id)f.pairedWith=null});s.pairs=0}}
  if(n)log(op==='list'?'l_bulk_list':'l_bulk_unlist',{n},'info');return{toast:op==='list'?'t_bulk_list':'t_bulk_unlist'}},
 // v58 Sewa pejantan. stud_list: pemilik menawarkan jantan siap kawin dengan biaya per kawin (minimal 50% nilai jantan,
 // dihitung di sini, maks. $100.000.000). Jantan tetap di save; Edge Function menyimpan penawarannya (maks. 5 sewa).
 stud_list(a){const s=mustSnake(a.id);if(s.sex!=='M')fail('stud_male');if(s.age<SPECIES[spOf(s)].mAge)fail('stud_not_ready');if(s.listed)fail('snake_listed');
  const fee=Number(a.fee);if(!Number.isInteger(fee))fail('bad_price');
  const v=value(s),min=Math.max(1,Math.ceil(v*STUD_MIN));if(fee<min)fail('price_too_low');if(fee>MKT_MAX)fail('price_too_high');
  log('l_stud_listed',{c:code(s),n:displayName(s),p:fee,k:STUD_MAX},'info');
  const sc=JSON.parse(JSON.stringify(s));delete sc.pj;   // v64: project pribadi tidak ikut
  return{toast:'t_stud_listed',stud:{snake:sc,fee,value:v,name:fullName(s),code:code(s)}}},
 // stud_book: penyewa memasangkan betinanya dengan pejantan sewaan. a.studData diisi Edge Function dari save pemilik
 // (data dari browser dibuang). Uang sewa langsung terpotong dan tidak kembali kalau betina gagal ovulasi.
 stud_book(a){const pk=a.studData;if(!pk||typeof pk!=='object'||!pk.snake||typeof pk.snake!=='object')fail('bad_action');
  const f=mustSnake(a.f),m=pk.snake,fee=Number(pk.fee);if(f.sex!=='F')fail('bad_action');
  if(spOf(f)!==spOf(m)||spOf(f)!==pk.sp)fail('species_mismatch');if(albClash(m,f))fail('alb_clash');
  if(m.sex!=='M'||m.age<SPECIES[spOf(m)].mAge||m.listed)fail('stud_closed');
  if(femaleReady(f))fail('not_ready');if(f.pairedWith)fail('already_paired');
  if(!Number.isInteger(fee)||fee<1)fail('bad_action');if(S.money<fee)fail('not_enough_money');
  const owner=String(pk.owner||'').slice(0,40),sm=snap(m);sm.id=null;delete sm.pj;sm.label=code(m)+' '+displayName(m)+' ('+owner+')';
  S.money-=fee;psEx('stud',fee);
  f.pairedWith=-Math.abs(Number(pk.id)||1);f.stud={sire:sm,o:owner,c:code(m),n:displayName(m),p:fee,lid:Number(pk.id)||0};
  log('l_stud_booked',{f:code(f),m:code(m),n:displayName(m),u:owner,p:money(fee)},'info');
  return{toast:'t_stud_booked',studBook:{lid:Number(pk.id),fee,f:code(f)}}},
 // Pasar Pemain: pasang hewan dengan harga pas. Harga minimal 100% dari nilai hewan (v92; dihitung di sini, di server),
 // maksimal $100.000.000 (batas teknis). Hewan keluar dari save; Edge Function menyimpannya ke escrow & daftar jualan
 // dalam satu transaksi. Tayang 3 hari, tanpa biaya.
 // v94: mt = bekal untuk menyusulkan umur kalau hewannya kembali ke penjual (dihitung database, _market_age di social.sql): turn saat dipasang,
 // umur maksimal, serta batas & laju tumbuh berat. Pembeli menerima hewan persis seperti yang tertulis (mt dibuang saat dibeli).
 market_list(a){const{info,market}=mktTake(mustSnake(a.id),Number(a.price));log('l_mkt_list',{c:info.c,n:info.d,p:market.price},'info');return{toast:'t_mkt_listed',market}},
 // v102: pasang beberapa hewan sekaligus dengan satu harga (maks. MKT_BULK). Semua dicek dulu; satu saja tidak sah, tidak ada yang terpasang.
 market_bulk(a){if(!Array.isArray(a.ids)||!a.ids.length||a.ids.length>MKT_BULK)fail('bad_action');
  const ids=a.ids.map(toId);if(new Set(ids).size!==ids.length)fail('bad_action');const price=Number(a.price),list=ids.map(mustSnake);list.forEach(s=>mktCheck(s,price));
  const marketMany=list.map(s=>mktTake(s,price).market);log('l_mkt_many',{n:list.length,p:price},'info');return{toast:'t_mkt_many',marketMany}},
 nick(a){const s=mustSnake(a.id);s.nick=String(a.name==null?'':a.name).replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,24);return{}},
 buy(a){const lid=toId(a.lid);const L=S.market.find(x=>x.lid===lid);if(!L)fail('listing_gone');
  if(!Object.prototype.hasOwnProperty.call(BUY_MULT,a.age)||(a.sex!=='M'&&a.sex!=='F'))fail('bad_action');
  const price=marketPrice(L,a.age);if(S.money<price)fail('not_enough_money');
  S.money-=price;psEx('buy',price);const s=addSnake(makeMarketSnake(L,a.age,a.sex));s.src={t:'market',turn:S.turn};const nw=dexAdd(traitsOf(s.g),spOf(s));   // listing tetap ada: bisa dibeli lagi
  log('l_buy',{c:code(s),n:displayName(s),h:hetText(s),v:money(price)});if(nw)log('l_newmorph',{n:nameOf(traitsOf(s.g),null,spOf(s))},'star');return{}},
 clearlog(){S.log=[];return{toast:'t_logcleared'}},
 // v64 Project: buat / ubah / hapus project dan tandai hewan (sekaligus, maks. 200 per aksi).
 project_new(a){if(S.projects.length>=PROJ_MAX)fail('project_max');const n=pjName(a.name);
  if(S.projects.some(p=>p.n.toLowerCase()===n.toLowerCase()))fail('project_dup');
  const ids=Array.isArray(a.ids)?a.ids.map(toId):[];if(ids.length>200||new Set(ids).size!==ids.length)fail('bad_action');const list=ids.map(mustSnake);
  let pid;do pid=1+Math.floor(R()*1e9);while(S.projects.some(p=>p.pid===pid));
  S.projects.push({pid,n,c:pjColor(a.c)});for(const s of list)s.pj=(s.pj||[]).concat(pid);return{toast:'t_proj_new'}},
 project_edit(a){const p=mustProject(a.pid),n=pjName(a.name);
  if(S.projects.some(x=>x!==p&&x.n.toLowerCase()===n.toLowerCase()))fail('project_dup');p.n=n;p.c=pjColor(a.c);return{toast:'t_proj_saved'}},
 project_del(a){const p=mustProject(a.pid);S.projects=S.projects.filter(x=>x!==p);syncProjects();return{toast:'t_proj_del'}},
 project_tag(a){const p=mustProject(a.pid);if(!Array.isArray(a.ids)||!a.ids.length||a.ids.length>200)fail('bad_action');
  const ids=a.ids.map(toId);if(new Set(ids).size!==ids.length)fail('bad_action');const list=ids.map(mustSnake),on=!!a.on;
  for(const s of list){const has=(s.pj||[]).includes(p.pid);if(on&&!has)s.pj=(s.pj||[]).concat(p.pid);else if(!on&&has){s.pj=s.pj.filter(x=>x!==p.pid);if(!s.pj.length)delete s.pj}}
  return{toast:on?'t_proj_tag':'t_proj_untag'}},
 // v92: pasang lencana di samping nama (k = kunci lencana yang sudah didapat, '' = lepas)
 badge_pick(a){const k=String(a.k==null?'':a.k),b=S.bdg||(S.bdg={g:{}});if(k&&!(b.g&&Object.prototype.hasOwnProperty.call(b.g,k)&&b.g[k]>0))fail('bad_action');b.p=k;return{toast:k?'t_badge_on':'t_badge_off'}},
 quest_hide(){if(!S.quest)S.quest={d:[]};S.quest.hide=1;return{}},
 brood(a){const b=S.broods.find(x=>x.bid===toId(a.bid));if(!b)fail('brood_gone');
  if(!Array.isArray(a.keep)||a.keep.length>SPECIES[b.sp].brood)fail('bad_action');
  const keep=a.keep.map(toId);if(new Set(keep).size!==keep.length||keep.some(i=>i<0||i>=b.items.length))fail('bad_action');
  resolveBrood(b,keep,false);return{toast:'t_brood'}},
 incubate(a){const c=S.clutches.find(x=>x.cid===toId(a.cid));if(!c)fail('clutch_not_found');
  if(!tempOpen(c))fail('temp_locked');
  const tp=Number(a.temp);if(!validTemp(tp,spOf(c)))fail('bad_temp');
  c.temp=tp;S.qf=S.qf||{};S.qf.temp=1;return{}},
 rack(){const price=rackPrice();if(S.money<price)fail('not_enough_money');S.money-=price;S.racks++;psEx('rack',price);log('l_rack',{cap:cap(),v:money(price)});return{}},
 // statistik pengeluaran rak dicatat bersih (dikurangi uang kembali, tidak kurang dari 0)
 rack_sell(){if(S.racks<=START_RACKS)fail('rack_min');const v=rackRefund();S.racks--;S.money+=v;{const e=ps().ex;e.rack=Math.max(0,(e.rack||0)-v)}
  log('l_rack_sell',{cap:cap(),v:money(v)});return{}},
 // v67 Kontes: a.ctData = {cid, kind, sp, tr, lb} diisi Edge Function dari database (kontes yang masih berjalan; data dari
 // browser dibuang). Skor dihitung & dikunci di sini, hewannya dikunci (s.ct), lalu Edge Function menyimpan pendaftarannya.
 contest_enter(a){const c=a.ctData;if(!c||typeof c!=='object'||!c.cid||!['morph','lb'].includes(c.kind))fail('bad_action');
  const s=mustSnake(a.sid),e=contestCheck(s,c);if(e)fail(e);const sc=contestScore(s,c);
  const o={cid:c.cid,snake:ctSnap(s),code:code(s),name:displayName(s),main:sc.main,tot:sc.tot,pts:sc.pts};if(sc.tier!=null)o.tier=sc.tier;
  if(ctLocked(s)&&s.ct.cid!==c.cid)fail('ct_locked');   // sudah terdaftar di kontes lain (spesies beda, jadi seharusnya tidak terjadi)
  ctUnlock(c.cid);if(typeof c.e==='number'&&c.e>Date.now())s.ct={cid:c.cid,e:c.e};   // hewan lama di kontes ini lepas, hewan baru dikunci
  return{contest:o,toast:'t_ct_enter'}},
 // Batalkan pendaftaran (Edge Function menghapus pendaftarannya di database); kunci hewannya lepas.
 contest_cancel(a){const cid=toId(a.cid);if(!cid)fail('bad_action');ctUnlock(cid);return{contestCancel:{cid},toast:'t_ct_cancel'}},
 fulfill(a){const o=S.orders.find(x=>x.oid===toId(a.oid));if(!o)fail('order_gone');
  if(isBig(o))return bigFulfill(o,a);
  const s=noCt(mustSnake(a.sid));
  if(!matches(o).includes(s))fail('order_mismatch');
  const pay=orderPay(o,s);S.money+=pay;psSale('order',s,pay);S.stats.sold++;S.stats.earned+=pay;S.stats.orders=(S.stats.orders||0)+1;log('l_fulfill',{c:code(s),n:displayName(s),bi:o.bi,b:o.buyer,r:money(pay),rp:REP_ORDER},'star');
  removeSnake(s);S.orders=S.orders.filter(x=>x!==o);addRep(REP_ORDER);wqAdd('order',1);return{}},
};
// Pembeli besar: a.sids = [id hewan untuk permintaan 1, id hewan untuk permintaan 2], dikirim sekaligus.
function bigFulfill(o,a){const ids=Array.isArray(a.sids)?a.sids:[];if(ids.length!==2)fail('order_mismatch');
 const list=ids.map(id=>noCt(mustSnake(id)));if(list[0]===list[1])fail('order_same_animal');
 o.items.forEach((x,i)=>{if(!matches(x).includes(list[i]))fail('order_mismatch')});
 const pay=bigPay(o,list);S.money+=pay;{const tv=list.reduce((a,x)=>a+value(x),0)||1;psCh('big',2,0);list.forEach(x=>{psMorph(x,pay*value(x)/tv);ps().ch.big.v+=Math.round(pay*value(x)/tv)})}S.stats.sold+=2;S.stats.earned+=pay;S.stats.orders=(S.stats.orders||0)+1;S.stats.big=(S.stats.big||0)+1;
 log('l_fulfill_big',{c:list.map(code).join(' + '),bi:o.bi,r:money(pay),rp:REP_BIG},'star');
 list.forEach(removeSnake);S.orders=S.orders.filter(x=>x!==o);addRep(REP_BIG);wqAdd('order',2);return{}}   // v69: pembeli besar dihitung 2
// Jalankan satu aksi pada state (state diubah langsung). Melempar Error(kode) kalau tidak sah.
function applyAction(state,a){
 if(!a||typeof a!=='object'||typeof a.type!=='string'||!Object.prototype.hasOwnProperty.call(ACTIONS,a.type))fail('bad_action');
 S=state;if(!Array.isArray(S.broods))S.broods=[];if(typeof S.rep!=='number')S.rep=(S.stats&&S.stats.orders)||0;   // save lama: reputasi = pesanan yang sudah dipenuhi
 syncDex();syncProjects();trimLog();ensureMarket();ps();addLb();addQ();ctUnlock(null);wqSync();
 if(!S.fx||!S.fx.inb){repairInb();S.fx=Object.assign(S.fx||{},{inb:1})}
 if(!S.fx.dex97){dexRename();S.fx=Object.assign({},S.fx,{dex97:1});delete S.fx.dex96}   // v97: dijalankan lagi (Super RADAR, Super Typhoon, satu kartu Sunglow)
 const res=ACTIONS[a.type](a)||{};
 const q=checkQuests().concat(checkWeekly());checkBadges();if(q.length)res.quests=q;   // v69: misi mingguan selesai = 'w_order' / 'w_pair' / 'w_clutch' / 'w_all'
 return res;
}
function isState(x){return !!(x&&typeof x==='object'&&Array.isArray(x.snakes)&&typeof x.turn==='number'&&typeof x.money==='number')}

root.MorphCore={
 VERSION,LOCI,BALL_LOCI,LEO_LOCI,AXO_LOCI,RS_LOCI,nameRs,tlabel,broodSnake,broodValue,autoBrood,TL,TV,TLOC,ALLT,INC_ORDER,BLABEL,BUYER_COUNT,
 SPECIES,SPECIES_LIST,spOf,spOfG,spOfTr,lociOf,isRec,
 R,pick,clamp,money,fmt,
 use(s){S=s},state(){return S},
 mi,yr,cap,log,LOG_MAX,rackPrice,RACK_STEP,rackRefund,RACK_REFUND,START_RACKS,
 emptyGeno,G,locusTraits,traitsOf,nameOf,fullName,code,hetText,transmitP,childHp,breedGeno,odds,raHid,alHid,isLethal,lethalP,raPass,raPairs,settleHp,raProve,CS_LOCI,nameCorn,isRec1,ALL_LOCI,
 OLD_WARN,maxAge,maxAgeB,lifeLeft,sizeMult,kOf,growW,
 pedNode,pedParents,labelNode,ancRec,kinship,relation,inbOf,inbFromAnc,repairInb,INB_SLUG,INB_DEAD,HATCH_DEAD,
 mm,baseValue,value,READY_MULT,FEMALE_MULT,newSnake,addSnake,byId,femaleReady,maleReady,readyMsg,removeSnake,dexAdd,dexKey,DEX_TARGETS,DEX_LB,DEX_LBS,dexLbKey,dexAddLb,isDexTarget,dexCount,displayName,matches,ORDER_PREMIUM,orderPay,MKT_MIN,LEO_ALB,albMix,albClash,STUD_MAX,STUD_DAYS,STUD_MIN,MKT_MAX,MKT_DAYS,MKT_BULK,REP_ORDER,REP_BIG,BIG_LEVEL,ORDER_PREMIUM_BIG,MAX_SMALL,repNeed,repLevel,isBig,genBigOrder,bigPay,orderLabel,
 monthlyCosts,previewNext,
 MARKET_SIZE,MARKET_EVERY,BUY_MULT,listingTraits,marketBase,marketPrice,marketLeft,refreshMarket,ensureMarket,marketOk,makeMarketSnake,
 INC_MONTHS,TEMP_MIN,TEMP_MAX,TEMP_MID,TEMP_STEP,tempRange,femaleChance,incTotal,tempOpen,tempMonthsLeft,validTemp,
 LB_SD_MID,LB_MID_KEYS,LB_KEYS,AX_KEYS,BALL_KEYS,BALL_COLOR,BALL_PRICE,ballCover,ballLabels,CS_KEYS,CS_INIT,CS_PRICE,CS_MASK,csCover,csLabels,csBonus,CS_COMBOS,BD_KEYS,BD_INIT,BD_PRICE,bdCover,bdLabels,bdBonus,bdRev,BD_LOCI,nameBd,AF_KEYS,AF_INIT,AF_PRICE,afCover,afLabels,afBonus,AF_LOCI,AF_COMBOS,AF_AMEL_HIDE,nameAf,HG_KEYS,HG_INIT,HG_PRICE,hgCover,hgLabels,hgBonus,HG_LOCI,HG_COMBOS,nameHg,LB_REVEAL_SP,lbRevealAge,LB_KEYS_SP,lbKeysOf,hasLb,lbSpOf,AX_LIGHT,AX_DARK,AX_PRICE,axCover,axLabels,axBurst,LB_SD,LB_INIT,LB_LABEL,LB_SUPER,LB_STRIPE,LB_REVERSE,LB_BOLD,LB_XBOLD,LB_REVEAL,LB_TIERS,LB_PRICE,lbOf,lbInit,lbChild,lbTier,lbRevealed,lbShownTier,lbVisibleLabels,lbKey,lbGrade,lbDark,LB_MASK,lbMaskGene,lbCover,lbShownCover,lbSunglow,lbStripe,lbLabels,lbBonus,lbOk,addLb,ctLocked,Q_KEYS,Q_SD,Q_TIERS,Q_REVEAL_SP,qRevealAge,qInit,qOf,qChild,qStars,qRevealed,qOk,addQ,CT_PTS,CT_PRIZE,CT_PRIZE_WEEK,CT_REP_JOIN,CT_LB,CT_HIDE,ctHiddenBy,ctLbOpt,ctName,contestCheck,contestScore,ctAgeF,ctSnap,
 PROJ_MAX,PROJ_COLORS,PROJ_NAME,pjUnion,syncProjects,
 BADGES,BADGE_REP,badgeVal,badgeTier,badgeOn,checkBadges,
 QUESTS,checkQuests,WQ,WQ_BONUS,wqWeek,wqEnds,wqSync,checkWeekly,rankStats,HIST_MAX,MP_MAX,ps,netWorth,psKey,
 newGame,advance,applyAction,syncDex,isState
};
})(typeof globalThis!=='undefined'?globalThis:this);
