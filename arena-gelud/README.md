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
- **Serangan biasa seperti ML:** tahan tombol pukul, jagoan mengincar lawan terdekat sampai 7 m, mendekat, lalu memukul terus sesuai kecepatan serangnya. Lepas tombol, berhenti menyerang. Prioritas: jagoan lawan, lalu pasukan dan creep netral, lalu bangunan. Kecepatan serang dari status Cepat: dekat 1,25 + 0,08 x Cepat serangan per detik, jarak jauh 0,85 + 0,05 x Cepat.
- **Jurus dibuka per level:** mulai level 1 tanpa jurus dan 1 poin. Tiap naik level dapat 1 poin. Tekan + kuning di tombol jurus (atau angka 3 sampai 7 di keyboard) untuk membuka atau menaikkan jurus. Jurus biasa paling tinggi level 5 dan tidak boleh lebih dari setengah level jagoan (dibulatkan ke atas). Pamungkas terbuka di level 4, naik di level 8 dan 12. Tiap level jurus: damage +15% dan jeda -6%. Tiap level pamungkas: damage +25%. Komputer memilih sendiri: pamungkas dulu kalau bisa, lalu jurus yang levelnya paling rendah.
- **Mana, bukan bintang:** mana awal 300, +20 tiap level, pulih 4 per detik dan cepat di markas sendiri. Jurus butuh 40 + 8 per level jurus, pamungkas butuh 100 dan tetap punya jeda.
- **Angka ala ML:** darah jagoan x2,5 (sekitar 200 sampai 300 di level 1), pukulan biasa x1,6, jurus x2,2, armor 10% + 4% per Tahan (paling besar 40%). Menara memukul jagoan 25 (sekitar 10% darah) dan makin keras sampai dua kali lipat di menit ke-10. Pasukan dekat 40 darah, jauh 30.
- **Gerbang Langit (Zynx):** di mode ini tidak langsung mengalahkan. Yang terhisap kena 30% darah (+10% per level pamungkas) dan terpaku sebentar.
- **Pukulan biasa tidak menjeda:** kena pukulan biasa hanya mengurangi darah, tidak terdorong dan jurus tidak putus. Jurus kontrol (stun, beku, dan sejenisnya) tetap berlaku.
- **Air:** di sungai lari hanya melambat 15%.
- **Bangunan:** tiap tim punya 2 menara per jalur dan 1 markas. Menara dalam kebal selama menara luar jalurnya masih berdiri, markas kebal selama ketiga menara dalam masih berdiri. Tanpa pasukan sendiri di dekatnya, menara cuma tergores (damage 25%).
- **Mata air:** darah dan mana cepat pulih di markas sendiri, dan mata air menembak jagoan lawan yang masuk (15% darah tiap 0,5 detik). Tidak bisa dihancurkan.
- **Pasukan:** keluar tiap 30 detik di tiap jalur (2 prajurit berperisai, 1 penembak bertudung). Menara menembak pasukan dulu, tapi pindah ke jagoan yang memukul jagoan timnya di dekat menara.
- **Creep netral:** 4 kemah di tiap sisi hutan (2 kemah kumbang kecil isi 3, 2 kemah badak batu besar). Diam sampai dipukul, mengejar paling jauh 9 m dari kemah lalu pulang dan pulih. Muncul lagi 60 detik setelah satu kemah habis. Satu komputer di tiap tim jadi pemburu hutan.
- **Naik level:** pengalaman dibagi ke jagoan tim yang ada dalam 12 m saat pasukan (26/22), creep netral (30/90), atau jagoan lawan (100 + 15 per level lawan) mati, ditambah 1 tiap detik dan 60 tiap menara lawan runtuh. Level butuh 80 + 50 x level, paling tinggi 15. Tiap level: darah +7% dan damage +5%.
- **Hidup lagi:** jagoan yang gugur hidup lagi di mata air setelah 6 + 1,5 x level detik (7,5 detik di level 1, 28,5 detik di level 15).
- **Pandangan ala Dota, bukan ML:** tidak ada semak tempat bersembunyi. Pohon dan batu menghalangi pandangan, dari sungai tidak bisa melihat ke tanah di atasnya kecuali lawan di pinggir, dari atas bisa melihat ke bawah. Menara (16 m) dan pasukan (12 m) ikut memberi pandangan untuk timnya. Pasukan lawan dan creep netral juga tersembunyi di kabut.
- **Menara berjauhan:** menara luar jauh di depan jalur, menara dalam dekat pintu markas (jarak 17 sampai 31 m).
- **Pasukan dan creep netral padat:** jagoan tidak bisa menembusnya, harus memutar atau membersihkannya. Pasukan juga tidak menumpuk satu sama lain.
- **Gaya pukulan tiap jagoan (sejak versi 103 juga di semua mode lain):** Cyo menyabet kunai (sabet, sabet balik, lalu lompat menusuk), Robo Kardus membanting dua tangan, Zynx dan Fatih menebas dengan busur tebasan, Atahiro mengayun tongkat panjang, Kazuki mendorong sambil lompat kecil, Aqua menampar sambil berputar, Kinan mengibas yoyo dan salto di kombo ketiga, Ruciken dan Sadara lompat kecil sambil menghentak tongkat. Tiap pukulan memberi efek busur atau cincin di depan jagoan.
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

## Gerakan pukulan ekspresif (semua mode, versi 103)

Gaya pukulan tiap jagoan dari Perang Menara kini dipakai di semua mode: badan ikut memutar, lompat kecil, tebasan berbusur, bantingan dengan cincin hentakan, dan salto yoyo. Tendangan udara kini berupa tendangan terbang berputar, dan jagoan yang kena pukul terdorong ke belakang sambil tangannya menggapai.

## Sikut, lutut, dan kunai Cyo (versi 104)

- Semua jagoan kini punya sikut dan lutut: lengan bawah dan betis menekuk sendiri, jadi lari, lompat, dan pukulan terlihat lebih luwes. Benda yang dipegang (tongkat, pedang, kunci, yoyo) ikut lengan bawah.
- Pukulan Cyo kini memakai kunai: sabet mendatar, sabet balik, lalu lompat menusuk. Kunai hanya muncul saat memukul.

## Kena pukul tanpa getaran (versi 105)

- Layar tidak lagi bergetar saat jagoan kena pukul, kena tembakan, atau KO. Ledakan besar dan pamungkas masih boleh mengguncang layar.
- Jagoan yang kena pukul tersentak ke belakang lalu pulih pelan, tanpa tangan bergetar. Warna merahnya memudar halus, tidak berkedip.
- Jeda saat pukulan kena dibuat singkat (paling lama 3 frame) supaya gerakan tidak tersendat. Di Perang Menara, serangan biasa tidak memberi jeda sama sekali.
- Versi 106: tangan Cyo saat lari ninja kembali lurus ke belakang. Sikut hanya menekuk bila gerakannya memang perlu (lari biasa, pukulan, lompat); saat diam dan pose lain lengan hampir lurus.

## Kunai hitam, kunci Fatih, dan kereta yang dikendarai (versi 107)

- Kunai Cyo kini hitam.
- Fatih selalu membawa kunci pas. Saat jurus Rel Jalan, kuncinya menyala dan tiap pukulannya memercik (cincin dan percikan di lawan yang kena).
- Lokomotif kini lokomotif uap: ketel hijau, cerobong berasap, kubah kuning, kabin masinis, roda merah yang berputar, dan bajak depan.
- Naik kereta: tekan lompat di dekatnya (sampai 2,6 m). Di Perang Menara yang tidak punya tombol lompat, cukup jalan menabraknya; turun dengan tombol tahan.
- Selama naik di atas rel, tombol arah mengendalikan kereta: searah rel untuk maju, berlawanan untuk mundur, dan ke arah rel lain untuk belok. Tanpa tombol, kereta berhenti. Kalau tidak ada rel, kereta tidak bisa dikendalikan dan meluncur lurus seperti biasa.
- Naik kereta sambil jurus Rel Jalan: kereta bisa ke mana saja mengikuti tombol arah, dan rel muncul di belakangnya. Setelah jurus habis, kereta bisa dikendarai lagi di rel itu.
- Pengendalian ini hanya untuk pemain; komputer tetap memakai lokomotif seperti sebelumnya.

## Lintang, Penjaga Kunang (versi 108)

Jagoan asli yang gaya mainnya terinspirasi penyihir lincah: menyerang dari jauh, pindah tempat, dan mengunci lawan. Nama, tampilan, dan jurusnya buatan sendiri.

- **Serangan biasa:** Kilau Kunang, tembakan dari jauh.
- **Bola Kunang:** bola kunang terbang pelan lurus 14 m dan melukai lawan yang dilewati. Tekan lagi selagi bola terbang untuk pindah ke tempat bola.
- **Gema Sunyi:** ledakan cahaya 3,6 m di sekitar Lintang. Lawan kena damage dan dibungkam 2 detik, tidak bisa pakai jurus atau pamungkas.
- **Geser Bayang:** Lintang meringkuk jadi bayangan 1,25 detik. Semua serangan lewat, tapi dia diam di tempat. Bisa sambil pindah ke Bola Kunang.
- **Pamungkas Jaring Kunang:** lingkaran jaring 4,5 m selama 4 detik. Lawan di dalamnya kena damage dan terikat ke tengah. Yang lari keluar kena hentakan besar dan terpaku 1,5 detik.
- Bisa dipakai di semua mode, termasuk Perang Menara.

## Sadara diatur ulang (versi 109)

- **Ada Kadabra:** damage turun 30%, dari 65 jadi 45,5.
- **Sihir Domba:** sekarang kena sampai 2 lawan terdekat di depan, dan jadi domba 5 detik (sebelumnya 1 lawan, 3 detik).
- **Tameng Merpati (pindah acak):** sesudah Sadara pindah, tameng baru bisa dipasang lagi 5 detik kemudian (sebelumnya langsung).

## Kazuki dan asap hitam Cyo (versi 110)

- **Dribel Kilat (Kazuki):** lari dribel 2,5 detik 60% lebih cepat dan bisa dibelokkan. Lawan yang ditabrak kena damage kecil, tidak terpental dan tidak terjeda, tapi lari dan serangannya 75% lebih lambat selama 1,75 detik. Tabrak Kardus milik Robo Kardus tidak berubah.
- **Lay Up:** lawan di sekitar bantingan pusing 2 detik. Kalau Lay Up dimulai di Lapangan Kazuki, bantingan terakhir juga melempar bola basket (selalu di dalam lapangan).
- **Lapangan Kazuki:** bola basket yang dilempar dari dalam lapangan tidak bisa keluar lagi; bola selalu mulai di dalam dan memantul di pinggir lapangan.
- **Bola Hitam Pekat (Cyo):** lawan yang kena "gelap" kini mengeluarkan kabut asap hitam yang mengepul dari kepalanya, gayanya sama seperti kabut Napas Salju Ruciken (versi 111), menggantikan lingkaran gelap lama.

## Bara, Si Sayap Bara (versi 112)

Jagoan api asli dengan sayap iblis merah, tanduk kecil, dan rambut api.

- **Jejak Bara:** tekan untuk menyalakan atau memadamkan. Selama nyala, jalan Bara meninggalkan api (lebar sekitar 3,4 m, bertahan 4 detik). Lawan di api kena damage tiap setengah detik tanpa terjeda.
- **Hujan Meteor:** 6 batu meteor menyala jatuh acak di sekitar Bara (separuhnya mengincar lawan dekat), dengan tanda merah di tanah. Yang kejatuhan kena damage dan pusing 1,5 detik, lalu tanahnya terbakar 8 detik.
- **Pasif Darah Bara:** di dalam api Bara pulih 2 darah per detik dan lari 20% lebih cepat. Di air Bara kena 1 damage per detik, tanpa terjeda.
- **Pamungkas Kutukan Bara:** satu lawan di depan (13 m) terkutuk 12 detik: tidak bisa pakai jurus, pamungkas, atau item, dan kena 4 damage per detik. Kalau dia kalah saat terkutuk, Panglima Bara bangkit di tempatnya.
- **Panglima Bara:** sekutu bersayap dengan pedang api, darah 30, bisa dipukul dan kena jurus. Tiap sabetan meninggalkan api kecil 8 detik. Bertahan sampai kalah atau 60 detik.
- **Aturan api:** api padam kalau kena air (sungai, kolam, danau, genangan). Es kena api langsung mencair jadi air. Pohon yang kena api 2 detik jadi hitam hangus, terbakar 4 detik, lalu hilang (tumbuh lagi seperti pohon tumbang).
- Api digambar sebagai lidah api yang bergoyang dan percikan bara, bukan bola.

Versi ini juga memindahkan asap hitam Bola Hitam Pekat ke wajah lawan supaya menutupi pandangannya, dan asapnya ikut bergerak bersama kepala.

## v113: coba model 3D gratis (CC0) untuk Bara dan meteor, api lebih nyata

- **Bara pakai model 3D iblis bersayap** dari Quaternius (CC0, domain publik). File `model/bara-iblis.glb` (287 KB) baru diunduh saat ada Bara di pertandingan. Tulang lengan, siku, kaki dan lutut model ini digerakkan oleh pose bawaan game, jadi semua gaya pukulan, pose jurus, kena pukul dan lari tetap jalan. Garis tepi hitam tetap ada. Kalau file gagal dimuat, Bara kembali ke model bawaan.
- **Batu Hujan Meteor** sekarang batu 3D (`model/batu-meteor.glb`, 23 KB) dengan retakan bara menyala.
- **Api** digambar dengan shader: lidah api bergerak naik, pecah di ujung, warnanya dari merah di pinggir ke kuning terang di inti. Dipakai di jejak api, tanah terbakar, pohon terbakar, meteor, dan pedang Panglima Bara.
- **Jejak Bara** sekarang nyala 6 detik sekali tekan, jedanya 10 detik.
- Pemuat model: `lib/gltf-loader.js` (GLTFLoader three.js r160, MIT). Sumber dan lisensi semua aset ada di `CREDITS.md`.

## v114: Bara kembali ke model bawaan dengan cambuk api, Panglima Bara pakai badan halus dari kode

- **Bara** kembali memakai model bawaan, sekarang bertelanjang dada dengan celana hitam sobek-sobek (pilihan baru di pembuat jagoan: baju "Tanpa baju" dan celana "Panjang sobek-sobek").
- **Cambuk api:** Bara selalu membawa cambuk. Pukulan biasanya jadi lecutan: tangan diangkat ke belakang kepala lalu dilecutkan, kombo ketiga lecutan memutar. Talinya 14 ruas lentur (simulasi verlet), menjuntai saat diam dan melengkung saat dilecutkan, ujungnya menyala. Jangkauan pukulan biasa 2,2 kali lebih jauh.
- **Panglima Bara** memakai badan halus dari kode (`buildSmoothDemon`): ruas kapsul yang mengecil, badan lathe berbentuk V, otot dada, perut, lengan dan betis, zirah bahu berduri, tanduk melengkung, mata menyala, sayap bertekstur selaput, kulit dengan urat bara menyala, cahaya tepi (rim light), dan bayangan lembut. Sendinya sama dengan model bawaan, jadi semua pose tetap jalan. Cara ini bisa dipakai lagi untuk jagoan lain. Model .glb iblis tidak dipakai lagi, tapi filenya disimpan.
- **Panglima Bara diperlakukan seperti jagoan:** kena pukulan atau jurus apa pun ia tertahan sekitar 0,27 detik dengan pose tersentak, terdorong sedikit, dan serangannya batal. Jurus yang sekarang juga mengenainya: Gema Sunyi, bola kunang, Dribel Kilat, kait, dan lokomotif (selain pukulan, proyektil, ledakan, dan jurus area yang sudah kena sejak dulu).
- **Api** tidak lagi punya garis lingkaran di tanah: bekas hangus dan cahayanya memudar lembut ke pinggir.

## v115: Kazuki punya Slam Dunk dan Eurostep

- **Slam Dunk** (dulu Lay Up): efeknya sama, dribel silang 1,2 detik lalu slam dunk, kebal sampai selesai, lawan sekitar pusing 2 detik, dan di Lapangan Kazuki bola basket ikut terlempar.
- **Eurostep** (dulu Dribel Kilat): sabetan zig-zag kilat dua langkah (serong kiri lalu serong kanan) sejauh sekitar 3,5 m dalam 0,27 detik, menembus lawan. Tiap langkah ada busur sabetan. Lawan di jalur kena damage kecil, tidak terpental dan tidak terjeda, tapi lari dan serangannya 75% lebih lambat selama 1,75 detik. Jeda 2,7 detik.

## v116: kotak oranye di gambar Bara hilang

- Di layar pilih jagoan, gambar Bara tertutup kotak oranye. Penyebabnya tali cambuk yang belum digerakkan (ruasnya masih ukuran awal yang besar). Sekarang tali baru tampil setelah digerakkan, jadi di kartu jagoan hanya gagang cambuk yang kelihatan.
- Nama pukulan biasa Bara jadi "Lecut Cambuk".

## v117: tipe jagoan Pedang, Tameng, Buku

Setiap jagoan punya satu tipe (bisa dipilih di pembuat jagoan, ikonnya tampil di pojok kartu dan di depan nama). Berlaku di semua mode; Perang Menara tetap pakai tahan tombol pukul.

| Tipe | Pukulan biasa | Ketahanan | Jarak pandang |
|---|---|---|---|
| ⚔️ Pedang | kombo 3 pukulan | biasa | 23 m |
| 🛡️ Tameng | satu pukul satu pukul, tanpa kombo | damage jurus lawan -10%, tersentak karena pukulan biasa setengahnya | 27 m |
| 📖 Buku | jarak jauh, otomatis ke lawan dalam jangkauan (seperti ML) | damage jurus lawan -15% | 32 m |

- Pedang: Cyo, Kazuki, Aqua, Kinan, Bara.
- Tameng: Robo Kardus, Langit, Fatih.
- Buku: Ruciken, Sadara, Lintang, Atahiro (Atahiro sekarang menembak jarak jauh dan, seperti jagoan jarak jauh lain, darahnya 60%).
- Jagoan buatan sendiri yang lama: yang jarak jauh jadi Buku, yang membawa tameng dan pedang jadi Tameng, sisanya Pedang.

## v118: tipe jagoan sesuai pilihan pemilik, jagoan lain dipisah

- Pedang: Cyo, Kazuki, Lintang.
- Tameng: Langit, Bara, Aqua, Fatih, dan Robo Kardus.
- Buku: Ruciken, Sadara, Atahiro, Kinan.
- Jagoan buatan sendiri yang belum punya tipe jadi Tameng (bisa diganti di pembuat jagoan).
- Di layar pilih jagoan (dan pilih lawan), 11 jagoan asli tampil di depan. Robo Kardus dan jagoan buatan sendiri ada di belakang sekat bertuliskan "Jagoan lain".

## v119: Robo Kardus kembali di depan

- Robo Kardus (tetap Tameng) tampil bersama jagoan asli di depan. Di belakang sekat "Jagoan lain" sekarang hanya jagoan buatan sendiri, dan sekatnya hanya muncul kalau ada jagoan buatan sendiri.

## v120: jeda pukulan menurut kecepatan serang, Tameng tahan efek magic

- **Jeda pukulan** sekarang ikut kecepatan serang (status Cepat) di semua tipe, dan menekan tombol terus tidak bisa lebih cepat. Jeda dekat = 60 / (1,25 + 0,08 × Cepat) frame (Cepat 3: sekitar 0,67 detik); jeda jarak jauh = 60 / (0,85 + 0,05 × Cepat) frame (Cepat 3: 1 detik).
  - Pedang: kombo 3 pukulan, lalu jeda sebelum kombo berikutnya (sekitar 2 pukulan per detik kalau ditekan terus).
  - Tameng: setiap pukulan menunggu jeda (sekitar 1,4 pukulan per detik).
  - Buku: satu tembakan per jeda (sekitar 1 tembakan per detik).
  - Perang Menara tetap memakai aturan tahan tombol yang sama dengan jedanya sendiri.
- **Tameng tahan efek magic:** pusing dari jurus, kutukan, bungkam, domba, beku, kaki tertahan, gelap, lambat, dan batu berlangsung 10% lebih singkat (selain damage jurus yang sudah -10%). Buku tetap hanya pengurangan damage jurus 15%.
- Ikon tipe di kartu pindah ke pojok kiri supaya tidak menumpuk dengan tombol ubah ✏️ pada jagoan buatan sendiri, yang tetap tampil di belakang sekat "Jagoan lain".

## v121: jeda Eurostep Kazuki 2,1 detik

- Jeda Eurostep turun dari 2,7 ke 2,1 detik. Efeknya tetap sama.

## v122: pusing tidak terpotong oleh pukulan

- Jagoan yang sedang pusing (stun) tetap pusing sampai waktunya habis walaupun dipukul atau kena jurus lagi. Sebelumnya pukulan baru bisa mengganti sisa waktu pusing dengan waktu tersentak yang lebih pendek, jadi lawan seperti "bangun" lebih cepat. Domba, beku, dan batu memang tidak pernah terpotong oleh pukulan.
- Eurostep Kazuki memang sudah ber-damage: 6 per lawan yang dilewati (sebelum dikurangi armor).

## v123: api dan kutukan Bara

- Api (jejak Bara, tanah terbakar meteor, api Panglima) sekarang 1 damage per detik.
- Kutukan Bara jadi 10 detik dengan 3 damage per detik.
- Lawan yang terkutuk kini dikelilingi bara merah kecil yang tajam dan nyala api tipis yang pekat, jadi lebih jelas terlihat.

## v124: item baru dan item dari pohon

- Pohon yang tumbang atau habis terbakar punya peluang 20% menjatuhkan satu item acak.
- Bom (dulu Petasan) sekarang berbentuk bom bulat hitam dengan sumbu yang memercik. Saat dipakai, lawan dalam radius 3,4 m kena 12 damage dan terdorong menjauh.
- Item baru:
  - **Bola Air 💧:** sama seperti jurus Bola Air Aqua (damage, dorongan kecil, genangan air).
  - **Jam Pasir ⏳:** semua jeda jurus dan pamungkas langsung siap.
  - **Meteor 🌑:** 2 batu angkasa biru jatuh di dekatmu dan mengincar lawan. Masing-masing 9 damage dan pusing 1 detik, tanpa api. Bentuknya bersegi dengan kristal es dan ekor cahaya biru, beda dari meteor api Bara.
  - **Kotak Obat 🩹:** darah langsung penuh (di Perang Menara mana juga penuh).
- Komputer juga memakai item-item baru ini saat keadaannya cocok.

## v125: palu, petir, love, ghost, rante kail, dan godam air Aqua

- Item baru:
  - **Palu 🔨:** 10 detik membawa palu. Selama itu tiap pukulan biasa punya peluang 15% bikin lawan pusing 1 detik.
  - **Petir ⚡:** semua lawan tersambar petir kuning di kepala, gerak dan serangannya 75% lebih lambat selama 2 detik.
  - **Love ❤️:** tambah 1 nyawa (hati di atas bisa lebih dari 3). Tidak muncul di Perang Menara karena di sana tidak ada nyawa.
  - **Ghost 👻:** menghilang 5 detik. Seperti jurus menghilang, memukul membuatmu kelihatan lagi.
  - **Rante Kail ⛓️:** menarik lawan seperti kait Ruciken, tapi jangkauannya 17 m (kait Ruciken 11 m).
- Pukulan Aqua sekarang membentuk godam air di tangan: diangkat dengan dua tangan lalu dihantamkan, dengan cipratan air di depan.
- Semua item baru juga bisa jatuh dari pohon yang rusak dan dipakai komputer.

## v126: kristal es

- Item baru **Kristal Es 🧊:** semua lawan dalam lingkaran 5 m di sekitarmu langsung beku 3 detik, sama seperti jurus beku Ruciken (Ruciken hanya setengah lingkaran di depan). Air di sekitarnya juga ikut beku.

## v127: KRL, perahu layar, dan lokomotif bisa dinaiki satu tim

- Item baru **KRL 🚆:** kereta KRL 3 gerbong melaju lurus ke depan dan kamu langsung naik di kepalanya. Kalau menyentuh rel (rel Fatih atau rel lain), KRL berbelok mengikuti rel. Di luar rel, KRL memasang rel di belakangnya. Teman setim bisa ikut naik dengan lompat ke atap gerbong. Lawan yang tertabrak kena 10 damage dan terdorong. Kalau menabrak tembok atau pohon, KRL berhenti.
- Item baru **Perahu Layar ⛵:** perahu dilempar ke depan. Kalau jatuh di air (sungai, danau, kolam, genangan), perahu berlayar sendiri ke arah acak, tidak mengincar lawan, tapi lawan yang tertabrak kena 8 damage. Pemiliknya bisa naik (lompat atau jalan ke perahu) lalu mengemudikannya dengan tombol arah. Di darat perahu diam. Perahu hilang setelah 15 detik.
- Lokomotif Fatih sekarang bisa dinaiki teman setimnya juga (satu masinis), dan teman yang naik bisa menjalankannya di atas rel.

## v128: mode Banyak-banyakan Kill

- Mode baru **🏆 Banyak-banyakan Kill** di Atur pertandingan. Pilih lama pertandingan 5 atau 10 menit. Semua lawan semua, nyawa tak terbatas: yang kalah langsung bangkit lagi.
- Yang terakhir memukul sebelum lawan KO (termasuk jatuh dari arena) dapat 1 kill. Jumlah kill tiap jagoan tampil di kartu atas menggantikan hati, dan waktu tampil sebagai menit:detik.
- Saat waktu habis, pemenangnya yang paling banyak kill. Kalau seri, yang paling sedikit kalah. Layar hasil menampilkan peringkat kill.
- Item Love tidak muncul di mode ini karena nyawa sudah tak terbatas. Mode lain tidak berubah.

## v129: efek magic lebih singkat untuk Buku

- Jagoan tipe Buku sekarang juga kena efek magic lebih singkat: pusing karena jurus, kutukan, bungkam, domba, beku, batu, buta, dan lambat habis 15% lebih cepat (Tameng 10%). Damage jurus tetap berkurang 15%.

## v130: Gerbang Langit ikut menghisap unit

- Gerbang Langit sekarang juga menghisap unit lawan di sekitarnya, bukan cuma jagoan: pasukan dan monster hutan di Perang Menara, serta bayangan lawan seperti Panglima Bara dan klon Cyo. Unit yang terhisap hilang saat gerbang tertutup, dan pemilik gerbang dapat hasil pukulan terakhirnya.

## v131: jagoan baru Dr. Wo

- **Dr. Wo, Dokter Topeng Perunggu** (tipe Buku): badan gendut (pilihan badan baru 'gendut'), setelan safari krem dengan empat saku bertutup, tali bahu, dan celana krem, topeng perunggu halus dengan dua mata bulat bercahaya hijau, kerudung dan jubah hijau. Desain topeng dan jubahnya buatan sendiri.
- Pukulan: Bola Sihir (jarak jauh, seperti tipe Buku lain).
- Jurus: **Sinar Topeng** (sinar hijau lurus 8 m), **Jubah Pelindung** (tameng sebentar yang memantulkan lemparan), **Ledakan Hijau** (ledakan di sekeliling badan).
- Pamungkas: **Hujan Petir Hijau** (petir turun bertubi-tubi di sekitar lawan).
- Dr. Wo masuk kelompok jagoan asli di atas sekat "Jagoan lain".

## v132: jurus baru Dr. Wo dan ompreng

- Dr. Wo sekarang tipe **Tameng** dan memukul dengan **ompreng besar** (nampan baja bersekat) yang diangkat lalu dipukulkan, jangkauannya sedikit lebih jauh.
- Jurus 1 **Lempar Sawit**: dua tandan sawit dihubungkan tali dilempar lurus sampai 16 m. Lawan yang kena terikat tali dan ikut terseret. Kalau sawit menabrak pohon, peti, tembok, atau menara, lawan nancap dan pusing 3 detik. Kalau tidak menabrak apa-apa, lawan lepas di ujung dengan pusing sebentar. Sepanjang jalurnya tumpah minyak sawit di beberapa titik yang licin seperti es selama 8 detik.
- Jurus 2 **Joget Oke Gas**: Dr. Wo joget sambil berputar 5 detik (tangan diayun naik turun bergantian, konfeti). Lawan yang tersenggol terpental-pental. Selama joget Dr. Wo kebal efek magic (pusing, beku, bungkam, kutukan, lambat, dll), tidak tersentak atau terpental, tidak licin di es atau minyak, dan damage yang masuk berkurang 50%.
- Jurus 3 Ledakan Hijau dan pamungkas Hujan Petir Hijau tetap.

## v133: pamungkas Domain Sawit Expansion dan topeng besi

- Pamungkas Dr. Wo sekarang **Domain Sawit Expansion**: muncul arena bulat selebar 14 m (jari-jari 7 m) di sekeliling Dr. Wo, dikelilingi 14 monster pohon sawit hidup selama 6 detik. Lawan yang ada di dalam dan sampai ke pinggir digebuk monster sawit (6 damage) dan terpental masuk lagi. Lawan dari luar yang mendekat ditolak keluar.
- Pukulan ompreng: dua tangan mengangkat ompreng lalu dihentakkan sampai ke lantai, dengan riak di tanah.
- Topeng Dr. Wo sekarang besi abu-abu gelap.

## v134
- Dr. Wo jurus 3 sekarang **Kopdes** (ganti Ledakan Hijau): muncul warung koperasi berdarah 40 selama 15 detik. Dr. Wo dan tim bisa masuk untuk sembunyi dengan tombol pukul di dekat Kopdes, dan keluar dengan tombol pukul lagi. Dalam radius 5 m teman pulih 4 darah per detik (yang sembunyi di dalam juga), lawan kena 3 damage per detik. Kalau Kopdes roboh atau waktunya habis, yang di dalam keluar sendiri.
- Jurus 2 namanya sekarang **Ok Gas**.
- Domain Sawit Expansion: monster sawit dirapatkan jadi 28 pohon.
- Minyak dari Lempar Sawit tetap bertahan 8 detik.

## v135
- Domain Sawit Expansion: bola dan proyektil (bola basket, bola hitam, baut, dan lainnya) memantul kalau kena batang monster sawit, tapi bisa lolos keluar kalau pas lewat di sela antar monster.

## v136
- Ok Gas: pose joget baru, tangan terbuka ke samping dengan siku ditekuk dan lengan bawah naik, satu tangan lebih tinggi bergantian. Putarannya patah-patah per seperdelapan putaran sambil lompat kecil.

## v137
- Kopdes: darah 15, tanpa damage ke lawan, cuma aura pulih 6 darah per detik dalam 5 m. Jeda jurus dan pamungkas tim yang sembunyi di dalam tetap berjalan.

## v138
- Ok Gas: pose tangan dibenarkan. Lengan atas terbuka lebar ke samping, siku ditekuk, lengan bawah ke depan dengan telapak setinggi dada, kiri dan kanan bergantian sedikit lebih lebar. Putaran tetap patah-patah sambil lompat kecil.

## v139
- Lempar Sawit yang menyeret lawan ke monster sawit (Domain Sawit Expansion) sekarang membuat lawan nancap di situ 3 detik. Selama nyangkut, setiap monster sawit dalam jangkauan 1,9 m ikut menggebuk, masing-masing 6 damage tiap 0,4 detik (biasanya 3 monster).

## v140
- Monster sawit menggebuk lawan yang nyangkut tiap 1 detik per monster (sebelumnya 0,4 detik). Dengan 3 monster dalam jangkauan, lawan kena sekitar 18 damage per detik selama 3 detik nyangkut.

## v141
- Sangkutan di monster sawit dibenarkan. Sebelumnya lawan hanya nyangkut kalau sawit pas kena batang monster; kalau lewat sela antar monster, lawan terseret keluar arena. Sekarang setiap lawan yang diseret sawit ke pinggir arena pasti nyangkut 3 detik di monster terdekat, dari arah mana pun.
- Saat nyangkut, gebukan monster membuat lawan terpental sedikit lalu ditarik balik tali ke tempat nyangkut.
- Domain Sawit Expansion sekarang 10 detik.

## v142
- Domain Sawit Expansion konsep baru: lawan yang ke pinggir arena disentak balik dekat saja oleh monster sawit (6 damage).
- Lawan yang keiket sawit: dipentalkan monster, ditarik tali, lalu dipentalkan lagi. Satu putaran 0,4 detik, jadi 7 gebukan x 6 = 42 damage selama 3 detik.
- Pingpong dengan Ok Gas: kalau Dr. Wo Ok Gas di dalam arena, lawan meluncur bolak-balik antara Dr. Wo dan pagar sawit. Makin dekat Dr. Wo ke pagar, makin sering (paling cepat 5 kali per detik per sisi).

## v143
- Ok Gas: selama joget muncul tulisan "ok gas!!" bertumpuk di atas Dr. Wo setiap setengah detik, not musik ♪ ♫ warna-warni melayang di sekitarnya, dan nada joget riang buatan sendiri (WebAudio, ikut tombol suara mati/nyala).

## v144
- Domain Sawit Expansion: selama domain aktif, map berkabut tipis kehijauan yang pelan bergerak, cahaya sedikit redup. Muncul pelan saat domain dibuka dan hilang saat domain selesai.

## v145
- Ok Gas: Dr. Wo joget tanpa ompreng (tangan kosong). Ompreng muncul lagi saat joget selesai.

## v146
- Ok Gas: pengurangan damage 50% dihapus. Selama joget tetap kebal efek magic, tidak tersentak, dan tidak licin.

## v147
- Mode baru **Arena Rusuh** (buatan sendiri, bukan tiruan game lain): 4 jagoan saling gebuk di Panggung Rusuh yang tampak samping. Gerak cuma kiri, kanan dan lompat, ada tiga papan melayang dan dinding di kedua ujung.
- Jurus tanpa cooldown: tiap jurus cuma ada jeda pulih 0,6 detik. Supaya tidak saling kunci, semua efek magic (beku, pusing magic, bungkam, domba, dan lainnya) berlangsung setengah lama.
- Tombol pamungkas jadi Wujud Super: pengukur penuh = jagoan membesar, bersinar, pukulan 1,5x, lari lebih cepat, tahan sentakan kecil, selama 10 detik.
- Bahaya arena bergantian tiap 30 detik, masing-masing 8 detik: Lantai Panas (3 titik api, 3 damage per detik), Angin Kencang (semua terdorong ke satu sisi), Hujan Batu (batu jatuh dengan tanda merah, 8 damage).
- Peti item jatuh acak. Pertandingan 3 menit, nyawa tak terbatas, yang paling banyak KO menang.

## v148
- Ok Gas: pingpong di Domain Sawit baru jalan setelah lawan kena 3 pukulan beruntun dari Dr. Wo (jeda antar pukulan paling lama 1,5 detik), tanpa batas jumlah pingpong.
- Selama Ok Gas, Dr. Wo kena damage 120%. Tetap kebal efek magic, tidak tersentak, dan tidak licin.

## v149
- Pingpong Ok Gas di Domain Sawit sekarang berulang: tiap 3 pukulan beruntun dari Dr. Wo, lawan dipentalkan sekali, lalu hitungan balik ke nol (pentalan di pukulan ke-3, ke-6, ke-9, dan seterusnya). Jeda antar pukulan paling lama 1,5 detik.

## v150
- Pingpong Ok Gas: syarat jeda 1,5 detik dihapus. Tiap 3 kali lawan kena pukulan Dr. Wo (berapa pun jedanya), lawan dipentalkan sekali, lalu hitungan balik ke nol.

## v151
- Monster sawit di Domain Sawit Expansion dibuat lebih garang: batang lebih gelap dan berduri, mata merah menyala dengan pupil sipit dan rongga gelap, alis tebal menukik, mulut terbuka bertaring, pelepah bergerigi, dan cakar di ujung tangan pelepah.

## v152
- Ok Gas dibenarkan: sebelumnya gebukan joget pertama langsung mental. Sekarang tiap Ok Gas dimulai, hitungan per lawan dari nol: gebukan ke-1 dan ke-2 cuma damage (lawan tertahan di dekat Dr. Wo), gebukan ke-3 mental, lalu ulang (ke-6, ke-9, dst). Berlaku di semua tempat.
- Di Domain Sawit, gebukan ke-3 membuat lawan meluncur lurus ke pagar sawit, lalu pagar memantulkannya balik ke Dr. Wo untuk putaran berikutnya.

## v162
- **Gebukan monster sawit:** 15 damage, paling sering sekali per detik untuk tiap lawan. Aturan ini berlaku untuk gebukan di pinggir Domain Sawit, lawan yang nyangkut, dan monster sawit permanen. Lawan yang nyangkut 3 detik kena 45 damage.
- **Tameng Cahaya (Langit):** sambil menameng Langit tetap bisa jalan dengan kecepatan 50%, tapi arah tamengnya terkunci ke arah awal, jadi ia jalan menyamping atau mundur. Tamengnya lebih besar dan didorong tegak di depan dada, dengan lutut menekuk.
- **Lempar Sawit kena tameng:** sawit yang kena Tameng Cahaya dari depan (atau Tameng Kardus) berbalik ke arah datangnya dan bisa mengikat pelemparnya sendiri.

## v163
- **Tameng Cahaya (Langit):** tameng bertahan 1,5 detik (sebelumnya 1 detik) dan jedanya 3 detik (sebelumnya 2 detik).

## v164
- **Tusukan Langit:** lawan yang ditusuk terlempar lurus ke atas (sekitar 3,5 m), hampir tanpa geser maju atau mundur (sekitar 0,15 m). Jeda tetap 5 detik (di Perang Menara makin pendek sampai 3,8 detik di level jurus 5).
- **Adu serang:** selama melesat, pukulan atau jurus jarak dekat dari depan tidak kena Langit. Lawan yang sedang menyerang dari depan kena tusukan, serangannya terputus, dan terlempar ke atas.

## v165
- **Tameng Cahaya (Langit):** hentakan cahaya sesudah menameng diganti. Langit melesat pendek (sekitar 2,8 m), lompat setengah, lalu menghantamkan tamengnya ke atas. Dari kamera atas tamengnya terlihat utuh. Lawan yang kena terlempar sekitar 3 m ke udara. Tanpa tombol arah lurus ke atas; dengan tombol arah bergeser sedikit (sekitar 0,8 m) ke arah itu.
- **Tusukan Langit:** jeda 10 detik (Perang Menara: 10; 9,4; 8,8; 8,2; 7,6 detik untuk level jurus 1 sampai 5).

## v166
- **Kena hantaman tameng Langit:** lawan yang saat kena menghadap Langit jatuh terlentang, yang membelakangi jatuh tengkurap. Lawan berbaring sekitar 1,25 detik lalu bangun. Pose ini juga terlihat di HP pemain lain saat main bareng.

## v167
- **Darah skala 1.000:** semua angka darah, damage, dan pulih yang tampil di layar dikali 10 (Dr. Wo 1.200 darah, gebukan monster sawit 150, Kopdes 230). Hitungan di dalam game tetap sama, jadi perbandingan antarjagoan tidak berubah. Perang Menara tetap memakai pengali darah 2,5.
- **Armor pakai poin:** pengurangan damage = poin ÷ (poin + 120). Tameng menurut Tahan (Tahan 4: 50 poin = 29,4%, Tahan 3: 35 = 22,6%, Tahan 2: 20 = 14,3%), Pedang 20 poin (14,3%), Buku 10 poin (7,7%). Berlaku di semua mode. Poinnya bisa diatur di satu tempat (`ARMOR` di game.js), termasuk per jagoan.

## v168
- **Tameng Langit selalu besar:** ukurannya sama saat jalan biasa, menameng, dan menghantam. Saat jalan tameng dibawa di depan-kiri badan.
- **Gaya jalan kesatria pedang-tameng (Langit):** tameng di depan dada, pedang rendah di samping, lutut sedikit menekuk, langkah pendek dan mantap.
- **Perlengkapan tampil di layar pemilihan:** helm, tameng, dan pedang Langit serta kunci pas Fatih sekarang dipasang saat model dibuat, jadi tampil di kartu jagoan. Cyo selalu memegang kunainya, dan cambuk Bara tampil tergulung di tangannya di layar pemilihan.
- **Cover pembuka baru:** 13 jagoan bawaan dengan pose ekspresif dan senjatanya masing-masing. Cover digambar beberapa kali saat menu dibuka lalu diam, jadi tidak membebani HP.

## v169
- **Tusukan Langit:** jeda 8 detik (Perang Menara: 8; 7,5; 7; 6,6; 6,1 detik untuk level jurus 1 sampai 5). Lawan yang ditusuk terlempar sekitar 3,5 m lalu jatuh terlentang (kalau menghadap Langit) atau tengkurap (kalau membelakangi), berbaring sekitar 0,6 detik sesudah mendarat.
- **Hantaman tameng:** lawan terlempar lebih tinggi, sekitar 4,9 m (sebelumnya 3 m). Pose jatuh sekarang bertahan selama di udara, lalu berbaring sekitar 0,6 detik sesudah mendarat.

## v170
- **Tinggi lemparan:** korban Tusukan Langit sekitar 4 m, korban hantaman tameng sekitar 3,5 m.

## v171
- **Zigzag Kazuki (Eurostep):** damage dan efek lambat tidak lagi jatuh saat menabrak, tapi saat zigzag selesai, ke semua lawan yang tadi dilewati. Tameng memakai aturan umum (posisi penyerang saat kena): kalau Kazuki berhenti di depan tameng, serangannya tertahan; kalau dia tembus dan berhenti di belakang, lawan kena penuh. Lawan tanpa tameng kena seperti biasa, hanya sedikit telat. Minion dan monster hutan tetap langsung kena saat dilewati.

## v172
- **Hentakan tameng Langit:** lawan terlempar lebih tinggi, sekitar 4,5 m (sebelumnya 3,5 m).

## v174
- **Perbaikan penting:** sejak v169 ada satu baris kode yang tertutup komentar, sehingga waktu domba, batu, Dark Terror, dan Tameng Merpati tidak pernah habis, dan Gerbang Langit tidak memberi sayap cahaya maupun lari 50% lebih cepat. Sekarang sudah normal lagi.
- **Perisai cahaya Tameng Cahaya:** setengah lingkaran cahaya sekarang berada di depan Langit (sebelumnya di samping kiri).
- **Tusukan Langit tidak bisa dibatalkan musuh:** selama meluncur, damage tetap masuk, tapi dorongan, terjeda, domba, beku, batu, lambat, dan efek lain ditahan lalu baru terasa setelah luncuran selesai. Tarikan kait, Lempar Sawit, dan Medan Magnet tidak menarik Langit selama meluncur (damage-nya tetap kena). Yang masih menghentikan luncuran: Langit kalah, tersedot Gerbang Langit lawan, atau melepas tombolnya sendiri.

## v175
- Tusukan Langit: luncuran tetap tidak batal kena pukulan, dorongan ke arah mana pun, terjeda, tarikan (Kait, Lempar Sawit, Medan Magnet), lambat, atau bungkam. Luncuran batal kalau kena pusing, domba, beku, batu, atau tertahan.
- Musuh komputer menghindari Gerbang Langit: begitu gerbang dibuka, mereka lari keluar dari jangkauan hisapan (14 m + 2,5 m), memakai jurus lari kalau ada, tidak melompat (yang melayang tersedot lebih kuat), dan tidak mengejar masuk ke jangkauan. Di arena kecil mereka lari ke sudut terjauh tanpa jatuh dari arena.

## v176
- Sinar Restu (laser Langit): tiap 0,25 detik lawan kena 7 damage dan teman dapat 7 darah, jadi 28 per detik (sebelumnya sekitar 112 per detik). Tipe Tameng dan Buku tetap menahan sebagian (Tameng sekitar 25 per detik, Buku sekitar 24). Di Perang Menara angkanya dikali 2,2 seperti jurus lain, jadi 15,4 tiap 0,25 detik, dan heal ikut dikali 2,2.

## v177
- Sinar Restu tidak lagi langsung melenyapkan unit panggilan lawan. Bayangan dan klon Cyo, Panglima Bara, dan Kopdes sekarang kena damage 5 kali lipat: 35 tiap 0,25 detik (Perang Menara 77).
- Kopdes punya armor 30 (mengurangi damage sekitar 20%), dipakai untuk semua serangan ke Kopdes.

## v178
- Unit tipe bayangan (bayangan Kurir Kilat, bayangan Dark Terror, dan Klon Bayangan Cyo): setiap kena damage, sekecil apa pun, minimal masuk 40. Serangan yang lebih besar dari 40 tetap masuk penuh. Berlaku untuk semua serangan, termasuk Sinar Restu (35 tiap 0,25 detik jadi 40).
