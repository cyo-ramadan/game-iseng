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

- **Map Lembah Tiga Jalur (gaya Dota):** markas Merah di pojok kiri bawah, Biru di pojok kanan atas, keduanya di dataran tinggi dengan tanjakan di tiap pintu jalur dan tebing di tepi lainnya. Jalur atas, tengah (miring), dan bawah. Sungai miring dari pojok ke pojok (dataran rendah, tepinya landai). Hutan di antara jalur. Mata air (fountain) di belakang markas.
- **Tanpa lompat:** tombol lompat disembunyikan. Naik turun dataran tinggi dan sungai lewat tanjakan landai.
- **Serangan biasa otomatis:** jagoan menyerang lawan terdekat dalam jangkauan selama tidak sedang jalan, sesuai kecepatan serangnya. Tekan pukul untuk mengejar lawan sampai 7 m. Kecepatan serang dari status Cepat: dekat 1,25 + 0,08 x Cepat serangan per detik, jarak jauh 0,85 + 0,05 x Cepat.
- **Pukulan biasa tidak menjeda:** kena pukulan biasa hanya mengurangi darah, tidak terdorong dan jurus tidak putus. Jurus kontrol (stun, beku, dan sejenisnya) tetap berlaku.
- **Air:** di sungai lari hanya melambat 15%.
- **Bangunan:** tiap tim punya 2 menara per jalur dan 1 markas. Menara dalam kebal selama menara luar jalurnya masih berdiri, markas kebal selama ketiga menara dalam masih berdiri. Tanpa pasukan sendiri di dekatnya, menara cuma tergores (damage 25%).
- **Mata air:** darah dan bintang cepat pulih di dekatnya, dan menembak jagoan lawan yang masuk (40 damage tiap 0,5 detik). Tidak bisa dihancurkan.
- **Pasukan:** keluar tiap 30 detik di tiap jalur (2 prajurit berperisai, 1 penembak bertudung). Menara menembak pasukan dulu, tapi pindah ke jagoan yang memukul jagoan timnya di dekat menara.
- **Creep netral:** 4 kemah di tiap sisi hutan (2 kemah kumbang kecil isi 3, 2 kemah badak batu besar). Diam sampai dipukul, mengejar paling jauh 9 m dari kemah lalu pulang dan pulih. Muncul lagi 60 detik setelah satu kemah habis. Satu komputer di tiap tim jadi pemburu hutan.
- **Naik level:** pengalaman dibagi ke jagoan tim yang ada dalam 12 m saat pasukan (26/22), creep netral (30/90), atau jagoan lawan (100 + 15 per level lawan) mati, ditambah 1 tiap detik dan 60 tiap menara lawan runtuh. Level butuh 80 + 50 x level, paling tinggi 15. Tiap level: darah +7% dan damage +5%.
- **Hidup lagi:** jagoan yang gugur hidup lagi di mata air setelah 5 detik, bertambah 1 detik tiap menit (paling lama 15 detik).
- **Pandangan ala Dota, bukan ML:** tidak ada semak tempat bersembunyi. Pohon dan batu menghalangi pandangan, dari sungai tidak bisa melihat ke tanah di atasnya kecuali lawan di pinggir, dari atas bisa melihat ke bawah. Menara (16 m) dan pasukan (12 m) ikut memberi pandangan untuk timnya. Pasukan lawan dan creep netral juga tersembunyi di kabut.
- **Menang:** hancurkan markas lawan. Tidak ada batas waktu.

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
