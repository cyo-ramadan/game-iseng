# Arena Gelud 3D

Game gelut arena 3D rame-rame (1 lawan 1, rame-rame sampai 10 jagoan, 2 tim, atau latihan) yang jalan di browser HP dan laptop.
Main di: https://cyo-ramadan.github.io/game-iseng/arena-gelud/

- Mesin 3D: [Three.js](https://threejs.org) r160 (open-source, lisensi MIT), dimuat dari CDN jsDelivr (cadangan: unpkg).
- Semua karakter, arena, dan efek dibuat dari bentuk dasar lewat kode. Tidak ada gambar, musik, atau karakter dari game lain.
- Karakter = data JSON. Jagoan bawaan ada di `fighters.json`; karakter buatan sendiri disimpan di HP masing-masing dan bisa dibagikan lewat link.

## Pasang di layar utama (seperti aplikasi)

- **iPhone (Safari):** ketuk Bagikan, pilih Tambahkan ke Layar Utama, lalu Tambah.
- **Android (Chrome):** ketuk menu titik tiga, pilih Instal aplikasi atau Tambahkan ke layar utama.

Dari ikon itu game terbuka layar penuh tanpa bilah alamat, menyamping, dan tidak bisa ter-zoom karena cubit atau ketuk dua kali. File game disimpan di HP (`sw.js`), tapi saat ada internet file terbaru selalu diambil dulu, jadi versi baru tetap langsung terpakai. Tanpa internet, mode lawan komputer masih bisa dibuka. Ikon ada di folder `ikon/`, pengaturannya di `manifest.webmanifest`.

## Perang Menara (mode ala ML, 5 lawan 5)

Mode sendiri, mode lain tidak berubah. Pilih **Perang Menara 5 lawan 5** di Atur pertandingan.

- **Map Lembah Tiga Jalur:** 3 jalur (atas, tengah, bawah), hutan di antara jalur, sungai di tengah, markas tiap tim di dataran tinggi.
- **Bangunan:** tiap tim punya 2 menara per jalur dan 1 markas. Menara dalam kebal selama menara luar jalurnya masih berdiri, markas kebal selama ketiga menara dalam masih berdiri. Tanpa pasukan sendiri di dekatnya, menara cuma tergores (damage 25%).
- **Pasukan:** keluar tiap 30 detik di tiap jalur (2 dekat, 1 jauh). Menara menembak pasukan dulu, tapi pindah ke jagoan yang memukul jagoan timnya di dekat menara.
- **Hidup lagi:** jagoan yang gugur hidup lagi di markas setelah 5 detik, bertambah 1 detik tiap menit (paling lama 15 detik). Di markas sendiri darah cepat pulih.
- **Pandangan ala Dota, bukan ML:** tidak ada semak tempat bersembunyi. Pohon dan batu menghalangi pandangan, dari sungai tidak bisa melihat ke tanah di atasnya kecuali lawan di pinggir, dari atas bisa melihat ke bawah. Menara (16 m) dan pasukan (12 m) ikut memberi pandangan untuk timnya. Pasukan lawan juga tersembunyi di kabut.
- **Menang:** hancurkan markas lawan. Tidak ada batas waktu.

## Kontrol

| | HP | Laptop |
|---|---|---|
| Jalan | geser bulatan kuning (kiri bawah) | tombol panah |
| Lompat (2x di udara) | ⤴️ | Spasi atau D |
| Pukul (kombo 3x) | 👊 | A |
| Jurus 1–4 | 4 tombol jurus | Q, W, E, R |
| Tangkis (tahan) | ✋ | S |
| Pamungkas (bar bintang penuh) | 🌟 | T |
| Mic (main online) | 🎤 di atas layar | F |
| Jeda | ⏸ | Esc |

## Map

- **Lembah Salju** (`salju`): luas sekitar 48 x 32, kamera ikut pemain, ada danau es licin, pondok kayu, menara es, bukit salju bertingkat, pohon cemara dan manusia salju. Waktu 150 detik.
- **Hutan Air Terjun** (`hutan`): sekitar 60 x 44, sampai 8 jagoan (cocok 4 lawan 4). Dibelah sungai (jalan di air jadi lambat) dengan dua jembatan kayu, air terjun bertingkat di belakang yang bisa didaki lewat undakan batu (item lebih sering jatuh di sini). Hutan kiri rapat dengan barisan pohon miring dan dipagari pohon tak beraturan di pinggirnya (bola Kazuki terus memantul di batangnya), hutan kanan arena terbuka dengan sedikit pohon dan dua kolam. 134 pohon tumbang sesudah 3 pukulan, 5 pohon hidup bangun dan mengejar kalau dipukul.
- **Padang Pasir** (`gurun`): super luas sekitar 92 x 60, sampai 10 jagoan, piramida bertingkat, reruntuhan tiang, batu besar, tenda, oasis (jalan di air jadi lambat), kaktus yang menusuk kalau disentuh. Waktu 240 detik.
- **Atap Gudang** (`gudang`): map kecil awal, waktu 99 detik.

## Item acak
Item jatuh acak di semua map (kecuali latihan). Tiap jagoan punya **2 slot item**:
- Bintang dan kristal langsung terpakai saat dipungut. Item lain (es teh, sepatu, petasan, pedang, tameng, mata, roket, bola tenis) masuk ke slot kosong dan baru bekerja saat slotnya ditekan: tombol kotak di kanan, sebaris di kiri tombol pamungkas, di HP, tombol **1** dan **2** di laptop.
- Tidak bisa menyimpan dua item yang sama sekaligus (setelah pedang dipakai, pedang baru bisa dipungut lagi), dan tidak bisa memungut apa pun kalau kedua slot penuh; item itu tetap di tanah. Item di tanah bisa dihancurkan dengan 2 kali serangan biasa (pukulan, atau tembakan tongkat jagoan jarak jauh).
- Jagoan yang KO menjatuhkan item di slotnya ke tanah, jadi bisa dipungut orang lain.
- Pemain komputer memakai aturan yang sama: mengambil item terdekat saat tidak melihat lawan, dan memakainya kalau cocok (es teh saat darah di bawah 55%, roket saat lawan dekat, mata saat tidak melihat lawan, dan seterusnya).

Efek tiap item:
- 🧋 **Es teh**: +20 darah. ⭐ **Bintang**: +50 pamungkas. 💜 **Kristal**: +35 pamungkas. 👟 **Sepatu**: lari kencang 8 detik. 🧨 **Petasan**: ledakan di sekitar.
- ⚔️ **Pedang** (10 detik): pukulan dan jurus jarak dekat 1,4x lebih sakit dan lawan terpental jauh.
- 🛡️ **Tameng** (6 detik): menolak semua serangan dan memantulkan lemparan.
- 👁️ **Mata** (20 detik): +25 darah untuk yang mengambil, semua lawan kelihatan termasuk yang sedang menghilang, darah lawan tampil di atas kepala, dan benda tersembunyi (mis. ranjau, lewat `G.hiddenObjs`) ikut kelihatan.
- 🎾 **Bola Tenis**: dilempar lurus ke depan (bidik otomatis) dan mantul di bangunan seperti bola basket Kazuki, 6 damage.
- 🚀 **Roket**: 3 roket pengejar terbang rendah ke lawan terdekat. Roket meledak kalau kena bangunan, dan kehilangan sasaran kalau lawan sembunyi di balik bangunan.

## Main online (sampai 10 HP)

- Satu orang menekan **Main Online > Bikin ruang baru**, lalu mengirim kode 4 huruf atau link `?room=KODE` ke WA. Yang lain membuka link atau memasukkan kode.
- Tuan rumah memilih map, mode (Bebas atau 2 tim), dan menambah komputer satu per satu (pilih timnya, ganti jagoannya, atau hapus), jadi susunan tim bebas, misalnya 2 lawan 4. Satu jagoan hanya bisa dipakai satu pemain. Pertandingan dihitung di HP tuan rumah, HP lain mengirim tombol dan menerima keadaan permainan.
- Cara sambung sama seperti Expression Puzzle: ruang dan sinyal lewat server MQTT publik (`arenagelud-cyo/v1/KODE`), lalu data game dan suara lewat WebRTC langsung antar-HP (server STUN Google, tanpa TURN).
- Kalau sambungan langsung tidak tembus dalam 6 detik (biasanya jaringan seluler tertentu), game pindah lewat server MQTT: tetap bisa main, agak lambat, dan suara tidak tersedia.
- Kalau ada pemain yang keluar, jagoannya diambil alih komputer.

## Obrolan suara

- Tombol mic di ruang main dan di atas layar saat bertanding. Mic baru nyala setelah izin browser diberikan, dan bisa dimatikan kapan saja.
- Pilihan "Suara: tim saja" di mode 2 tim membuat suara tim lawan tidak diputar di HP-mu.
- Disarankan pakai earphone. Di iPhone, suara kadang keluar dari speaker telepon (kecil) waktu mic nyala; earphone mengatasinya.

## Format karakter

```json
{
  "id": "dinda-01",
  "nama": "Dinda",                      // maks 16 huruf
  "julukan": "Si Kilat Pink",
  "pembuat": "Dinda",
  "cerita": "satu-dua kalimat",
  "kataMenang": "Hore, aku juara!",
  "pukulan": "Tinju Kilat",
  "tampilan": {
    "kepala": "bulat | kotak",
    "kulit": "#e0ac7e",
    "rambut": "pendek | gondrong | jabrik | poni | panjang | kuncir | keriting | hijab | botak",
    "uban": 0,                          // 0–100 persen rambut putih
    "warnaRambut": "#2a1d14",
    "baju": "kemeja | flanel | kaos | jaket | blus",    // flanel = kemeja terbuka dengan kaos di dalam; blus = kerah berenda + pita pinggang
    "warnaDalam": "#9caf88",            // warna kaos dalam (untuk flanel)
    "lengan": "pendek | panjang",
    "warnaBaju": "#ff6fb1",
    "motif": "polos | kotak | garis | bintik | bintang | kardus",
    "warnaMotif": "#ffffff",
    "warnaCelana": "#334155",
    "warnaSepatu": "#ffffff",
    "sepatu": "sepatu | bot",
    "aksesori": ["bando | kacamata | topi | mahkota | ikat | syal | jam | antena | pita | basket"]   // maks 3
  },
  "status": { "cepat": 3, "kuat": 3, "lompat": 3, "tahan": 3 },    // 1–5, total maks 12
  "jurus": [                                                         // 1–4 jurus
    { "nama": "Bintang Jatuh", "jenis": "proyektil", "bentuk": "bintang", "warna": "#ffd23f", "ket": "..." }
  ],
  "pamungkas": { "nama": "Hujan Permen", "jenis": "hujan", "hujan": "hati", "warna": "#ff6fb1", "ket": "..." }
}
```

- `jenis` jurus: `proyektil` (lempar), `terjang`, `klon` (bayangan Cyo yang ikut bertarung 15 detik: darah dan serangan 30%, bisa lompat, pukul, dan tembak bola hitam), `lesat` (tahan tombol = terus melesat sampai 12 m, lepas = berhenti; lawan yang ditabrak lambat 30% 2 detik dan dikejar bayangan hitamnya: darah 10, hidup 6 detik, pukulan 1 damage tanpa efek), `roket` (tinju ke atas), `hantam` (hantam tanah), `tameng`, `ledakan`, `pulih` (nambah darah), `sinar`, `basket`, `layup`, `pulihtim` (heal diri dan teman dekat), `hilang` (tidak kelihatan lawan 5 detik), `kait` (tarik lawan ke depan), `beku` (setengah lingkaran, lawan beku 3 detik), `rel` (jalan sambil memasang rel), `lokomotif` (lokomotif ikut jalur rel, bisa dinaiki), `magnet` (lawan tertarik ke tengah), `sinarfajar`, `hentak`, `gegas` (lihat bagian Atahiro), `ombak`, `bolaair` (lihat bagian Aqua).
- `cd` dan `dmg` (opsional, per jurus): cooldown dalam detik dan damage tetap, misalnya `"cd": 3.5` atau `"dmg": 5`.
- `bentuk` (untuk proyektil dan hujan): `energi`, `gelap` (bola hitam: lawan yang kena meleset 30% selama 4 detik), `kardus`, `bola`, `bintang`, `daun`, `api`, `es`, `hati`, `petir`. `"lengkung": true` bikin lemparan melengkung.
- Jurus Langit: `perisai` (tameng depan 1 detik, tembakan dari depan memantul, pukulan dari depan tertahan, lalu hentakan cahaya ke depan), `tusuk` (tusukan pedang yang melempar lawan), `sinarsuci` (tahan tombol: sinar tembus tanpa efek kena pukul, heal teman, damage lawan, tidak bisa jalan). Tampilan: `"senjata": "tameng-pedang"`, `"helm": "ksatria"`.
- `jenis` pamungkas: `mode_super` (berubah besar & kuat; boleh tambah `"hujan"`), `hujan`, `ledakan_besar`, `arena` (lapangan kurungan 10 detik; di dalamnya pemiliknya lari 30% lebih cepat dan 10% pukulan lawan meleset), `teror` (bayangan hitam bermata merah di dekat tiap lawan: darah dan serangan 40% lawan, lari +10%, pukulannya bikin awan gelap 1,5 detik, hilang sesudah 10 detik), `sinkansen` (5 gerbong, ikut jalur rel), `peri` (terbang 15 detik, 75% serangan meleset, pukulan jadi tembakan tongkat). `gerbang` (ritual 1,5 detik, gerbang turun dan membuka sampai 4 detik dengan lingkaran peringatan, lalu menghisap 4 detik: menghisap lawan dan pohon; lawan yang jalan biasa masih bisa melawan, yang melayang atau kena pukul tersedot kuat; yang terhisap kalah serentak saat gerbang tertutup).
- `lari`: `biasa | ninja` (ninja = badan condong, kedua tangan lurus ke belakang).
- `badan`: `kotak | halus | cewek` (cewek = bahu sempit, pinggang ramping). `celana`: `panjang | pendek | rok`. `senyum`: `biasa | lebar | manis`.
- Kekuatan (damage, jeda, jarak) ditentukan oleh `jenis`, bukan oleh nama, jadi semua karakter tetap seimbang. Nilai yang salah atau kelebihan otomatis dibetulkan.

## Karakter baru lewat WA

Alurnya: ponakan cerita karakternya di grup WA → Hana mengubah cerita itu jadi JSON sesuai format di atas → Hana membuat link → link dikirim balik ke grup → siapa pun yang buka link langsung dapat karakter itu di game.

1. Hana minta model AI membuat JSON dengan perintah seperti:
   > Ubah cerita karakter ini jadi JSON Arena Gelud sesuai format di README. Pakai hanya pilihan yang tersedia, warna dalam format #rrggbb, total status maks 12, 1–4 jurus. Jawab JSON saja. Cerita: "..."
2. Hana menjalankan `node arena-gelud/buat-link.mjs karakter.json` (atau mengirim JSON lewat stdin). Hasilnya satu link `…/arena-gelud/?f=…`.
3. Hana mengirim link itu ke grup. Karakter tersimpan di HP yang membuka link.

Supaya karakter muncul untuk semua orang tanpa link, tambahkan JSON-nya ke daftar `jagoan` di `fighters.json` lalu commit.

Catatan: repo ini publik, jadi jangan masukkan nama lengkap, sekolah, atau foto anak ke data karakter. Nama panggilan saja.

## Ruang besar (lebih dari 4 pemain)

- Data game tiap HP hanya tersambung langsung ke tuan rumah dan ke teman setim, supaya HP tidak berat.
- Obrolan suara di ruang besar hanya jalan di mode 2 tim, antar teman setim. Di mode bebas dengan lebih dari 4 pemain, suara tidak diputar.
- Tuan rumah mengirim keadaan permainan 15 kali per detik (ruang kecil 20 kali).


## Pandangan (kabut ala Dota)
Di semua mode kecuali Latihan, tiap tim hanya melihat lawan yang ada di pandangan salah satu anggotanya (`VISION` di game.js).
- Jarak pandang 27 m dari tiap sumber pandangan (sekitar 5 detik lari). Di Atap Gudang hampir seluruh arena masuk jarak ini, jadi yang menentukan adalah halangan.
- Sumber pandangan tim: semua jagoan di tim itu (teman berbagi pandangan), bayangan dan klon Cyo (Kurir Kilat, Klon Bayangan, Dark Terror), dan bayangan cahaya Atahiro saat Wujud Cahaya. Semuanya memakai jarak dan aturan halangan yang sama. Aqua yang sedang meniru tetap memberi pandangan seperti jagoan biasa.
- Bangunan, pohon, kaktus, tiang, tembok, batu dan tebing menghalangi garis pandang (dihitung dari mata 1,5 m ke dada lawan 1 m). Pohon yang sudah tumbang tidak menghalangi.
- Dataran tinggi: lawan yang berdiri 1 m atau lebih di atasmu hanya kelihatan kalau ia di pinggir banget (paling jauh 0,6 m dari tepi). Dari dataran tinggi, yang di bawah kelihatan seperti biasa.
- Lawan di luar pandangan hilang dari layar, nama dan darahnya tidak tampil, dan tidak muncul di peta kecil. Tanah yang tidak kelihatan tertutup kabut gelap, di layar maupun di peta kecil.
- Bidik otomatis, tembakan yang mengejar sasaran, dan pemain komputer hanya memakai lawan yang kelihatan timnya. Komputer yang tidak melihat lawan mengejar tempat lawan terakhir terlihat, lalu menjelajah arena ke kira-kira arah lawan (meleset sampai 12 m) supaya map besar tidak sepi terlalu lama.
- Item Mata Elang memperlihatkan semua lawan. Pemain yang sudah gugur menonton tanpa kabut.

## Cooldown pamungkas
Pamungkas butuh dua syarat: bar kuning penuh dan cooldown sudah habis (dihitung sejak pamungkas dipakai). Gerbang Langit 45 detik, Wujud Cahaya 40, Wujud Peri 40, Mode Super 40, Dark Terror 35, Lapangan Kazuki 35, Sinkansen 30, Tiru Wujud 30 (mulai setelah 20 detik tiruan habis), Hujan 25, Ledakan Besar 25, jenis lain 30 (`ULT_CD` di game.js).


## Sadara
Jurus: `domba` (1 lawan terdekat di depan dalam 6 m jadi domba 3 detik, masih bisa jalan, cuma menanduk lemah, tanpa jurus), `ular` (sinar ular zigzag sekitar 14 m yang menembus lawan, 6 damage, cooldown 3 detik), `dara` (tameng merpati tanpa batas waktu: serangan ke-3 membuat pemakainya pindah acak 5 sampai 13 m dan badannya jadi burung merpati; sesudah itu bisa langsung dipasang lagi). Pamungkas `kadabra` (Ada Kadabra): petir hijau ke lawan di depan atau terdekat dalam 13 m, 65 damage, yang selamat jadi batu 3 detik, tidak bisa dipakai tanpa sasaran, cooldown 20 detik. Sinar Ular yang kena lawan mengisi bar pamungkas +12 per lawan. (`padang_domba` tetap ada untuk karakter buatan sendiri.) Tampilan: `"chibi": true` (kepala besar, badan kecil pendek, mata besar), `"gemuk": true` (pendek dan chubby), `"senjata": "tongkat-sihir"`, aksesori `topi_sihir`.

- Sadara memakai model 3D chibi halus khusus (`tampilan.model: "penyihir"`): rambut panjang hitam berponi rata, mata hijau besar, topi penyihir yang miring ke belakang, jubah pendek dan gaun berbintang dengan renda, sepatu bot, dan tongkat kayu melengkung berkristal. Gambar acuannya `img/sadara.png` (dibuat dengan Canva). Papan gambar 2D (`tampilan.sprite`) masih tersedia di kode tapi tidak dipakai.

## Angka jagoan
Di layar pilih jagoan dan di Bikin Karakter, setiap jagoan menampilkan empat angka yang diambil dari statusnya:
- ❤️ **HP** = 80 + 10 × Tahan.
- 🛡️ **Armor** = 3 × Tahan. Armor mengurangi damage pukulan, jurus, dan senjata sebanyak angka itu dalam persen (damage tetap seperti Ada Kadabra dan Sinar Ular tidak dikurangi).
- 👟 **Kecepatan** = 4 + 0,55 × Cepat, dalam meter per detik.
- 👊 **Serangan** = damage satu kombo 3 pukulan = 15 × (0,8 + 0,1 × Kuat).

Di HP, gameplay selalu menyamping: kalau HP dipegang tegak, tampilan game diputar 90 derajat (menu tetap tegak).

- Jagoan bisa punya kemampuan pasif lewat `pasif`: `aura_pulih` (lingkaran hijau jari-jari 7,5 m yang menyembuhkan pemiliknya dan teman 1,25 darah tiap detik) dan `arus` (Aqua). Kalau pamungkasnya Wujud Peri (`peri`, seperti Ruciken), aura ini terkunci di awal pertandingan dan baru aktif terus setelah Wujud Peri pertama kali dipakai. Di HP, pasif tampil sebagai tombol bergaris putus-putus di samping jurus: menyala saat aktif, bergembok saat masih terkunci (di laptop sebagai kotak "pasif" di bilah jurus).
- Jagoan jarak jauh (`serang: "jarak"`, sekarang Ruciken dan Sadara): serangan biasa berupa satu tembakan tongkat per detik tanpa kombo, jarak 5,5 m, 5 damage dasar, dan darah 60% dari jagoan biasa.

## Kinan

Jagoan yoyo, si Juara Yoyo.

- **Yoyo Lekat (Q):** yoyo dilempar ke lawan terdekat (9 m), menempel 4 detik dan memukul tiap 0,5 detik (2,5 damage). Kinan tetap bisa jalan dan pakai jurus lain. Yoyo balik kalau lawan lebih dari 12 m. Di Perang Menara, kalau tidak ada jagoan, yoyo menempel ke pasukan atau bangunan.
- **Loncat Pantul (W):** loncat ke lawan terdekat (8 m), menghentak saat mendarat (8 damage). Dalam 3 detik bisa loncat lagi ke lawan yang lain tanpa menunggu jeda.
- **Gaya Bebas (pasif):** tiap serangan yoyo yang kena menambah kecepatan lari 6% selama 3 detik, menumpuk sampai 5 kali.
- **Benang Kembar (pamungkas):** dua lawan terdekat (10 m) diikat benang yoyo 4 detik: saling tertarik, melambat 30%, kena 4 damage tiap detik, lalu benang putus dengan 10 damage. Lawan sendirian diikat ke tempat Kinan berdiri. Jeda 35 detik.

## Atahiro
Pengembara Cahaya yang menunggang onta. Tampilannya mirip Langit (rambut poni, kemeja biru muda bergaris), tapi tanpa helm, tameng, dan pedang: ia duduk di pelana onta berpunuk satu dan memegang tongkat kayu panjang berkristal cahaya (`tampilan.tunggangan: "onta"`, `"senjata": "tongkat-panjang"`). Onta berjalan dengan langkah "pace" (kaki kiri depan dan kiri belakang bersamaan).
- `sinarfajar` (Wind Shoot): tahan tombol sampai 5 detik, pusaran angin hijau muda terkumpul di ujung tongkat dan makin besar. Damage 8 ditambah 8 tiap detik ditahan (maks 48, damage tetap). Lepas = sabit angin sangat lebar dengan pusaran garis angin berputar di belakangnya melesat sekitar 36 m dan menembus semua lawan di jalurnya. Teman (termasuk Atahiro sendiri) yang dilewati sabit sembuh setengah dari damage-nya. Jeda 8 detik dihitung sejak dilepas. Selama menahan, arah bidikan dikunci di arah awal dan Atahiro tidak bisa berputar. Kalau dipukul biasa (pukulan atau tembakan tongkat biasa) ia hanya kena damage, tidak terdorong, dan tetap menahan. Kalau kena stun, beku, jadi domba, jadi batu, atau serangan jurus yang menghentikannya, isian yang sudah terkumpul langsung ditembakkan ke arah bidikan, tidak hangus.
- `hentak` (Air Bomb): bom angin tanpa damage dan tanpa stun. Tekan = lawan dalam lingkaran berjari-jari 7 m di sekitar titik 2,6 m di depan terpental menjauh dari titik itu (jurus mereka tidak terputus) dan jadi 25% lebih lambat selama 3 detik. Tahan = titik pusatnya bergeser sampai 11 m (lingkaran penanda kelihatan di tanah), lepas untuk meledakkan. Tampilannya kubah angin bening dengan pusaran garis angin dan debu. Jeda 6 detik.
- `gegas` (Restu Gesit): onta mengangkat lalu menghentakkan kaki depannya. Lawan dalam 2,6 m dari kaki depan pusing 0,75 detik, dan Atahiro serta teman dalam 4,5 m lari 50% lebih cepat selama 3 detik. Jeda 12 detik.
- Pamungkas `cahaya` (Wujud Cahaya): 12 detik badannya (dan ontanya) jadi putih tembus pandang tanpa tameng, lari 30% lebih cepat, jeda semua jurus jadi 45% dari biasanya (yang sedang berjalan juga dipotong jadi 45%), dan 20% serangan lawan meleset. Selama itu menekan Wind Shoot memanggil bayangan cahaya yang tinggal di tempat, arahnya dikunci di bidikan Atahiro saat Wind Shoot ditekan (tidak berputar mengejar lawan), dan mengisi sendiri sampai penuh (5 detik, tidak perlu ditahan), lalu menembak dan hilang. Atahiro bebas jalan, memukul, dan pakai jurus lain. Begitu jeda Wind Shoot habis (3,6 detik dalam Wujud Cahaya) bayangan baru bisa dipanggil lagi, jadi bisa ada 2 bayangan sekaligus. Cooldown 40 detik.

## Aqua
Jagoan air bertubuh bening biru (`tampilan.air: true`): tanpa kaki, dari pinggang ke bawah tubuhnya pusaran air yang mengalir sampai ke tanah; badannya tembus pandang, dengan arus air yang berputar mengelilingi tubuh dan tetesan air yang jatuh.
- Genangan air: area yang kena ombak atau pecahan bola air jadi air selama 8 detik. Jagoan lain yang berdiri di genangan jalannya lambat, seperti di air map hutan. Napas Salju Ruciken (`beku`) membekukan genangan jadi es licin selama 15 detik (tidak lagi dihitung air).
- `ombak` (Gelombang Air): tahan tombol seperti lesat Cyo, makin lama makin jauh (sampai 12 m). Aqua sendiri berubah jadi gelombang air yang melaju, menembus lawan dan pohon. Lawan yang dilewati kena damage 9 dan terdorong, dan jalurnya jadi genangan air. Jeda 7 detik.
- `bolaair` (Bola Air): bola air dengan damage seperti pukulan biasa (6). Pecah saat kena lawan, bangunan, pohon, atau tanah, dan area pecahannya jadi genangan air. Jeda 4 detik.
- Pasif `arus` (Arus Bening): selama di air (genangan atau air map), Aqua tidak melambat dan pulih 1 darah tiap detik. Hanya aktif dalam wujud Aqua.
- Pamungkas `tiru` (Tiru Wujud): Aqua berubah jadi jagoan terdekat (lawan atau teman) selama 20 detik, dengan warna dicampur biru air. Dalam wujud tiruan ia bisa memakai semua jurus dan pasif jagoan itu kecuali pamungkasnya, dan pasif Arus Bening tidak aktif. Selama 20 detik itu tombol pamungkas dipakai untuk bolak-balik ganti wujud (Aqua ↔ tiruan), tiap ganti butuh 0,5 detik. Jeda jurus disimpan terpisah untuk tiap wujud dan tetap berjalan walau sedang di wujud lain. Setelah 20 detik habis (atau Aqua KO) ia kembali jadi Aqua, lalu cooldown 30 detik baru mulai.
