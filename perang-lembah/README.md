# Perang Lembah 5v5

Game MOBA 5 lawan 5 di browser HP dan laptop, dikembangkan dari mode **Perang Menara** di Arena Gelud.
Ini salinan terpisah: folder `arena-gelud/` dan mode Perang Menara di sana tidak diubah sama sekali.

Main di: https://cyo-ramadan.github.io/game-iseng/perang-lembah/ (setelah dipasang ke situs)

## Yang baru dibanding Perang Menara

- **Langsung mode perang:** menu hanya berisi Perang 5 lawan 5 di Lembah Tiga Jalur (3 jalur, 2 menara per jalur, markas, mata air, pasukan tiap 30 detik, kemah hutan).
- **Naga Bara** (sungai sisi kanan bawah): muncul menit 1:30, lalu lagi 2,5 menit setelah kalah. Naga terbang merah jingga yang menembak bola api dari jauh. Tim yang mengalahkannya dapat pengalaman dan **Berkah Naga**: damage semua jagoan tim +20% selama 2,5 menit.
- **Penjaga Purba** (sungai sisi kiri atas): muncul menit 4, lalu lagi 3,5 menit setelah kalah. Raksasa batu berlumut dengan mata kristal, menghantam tanah di sekitarnya. Tim yang mengalahkannya dapat pengalaman besar dan **Restu Penjaga**: darah jagoan tim pulih pelan dan pasukan yang keluar jadi raksasa (darah x1,8, pukulan x1,6) selama 2,5 menit.
- Komputer ikut berburu: pemburu hutan mengincar Naga Bara mulai level 4 dan Penjaga Purba mulai level 7, teman di dekatnya membantu.
- Ikon 🐉 dan 👑 di peta kecil, nama monster di atas bar darahnya, dan sisa waktu berkah di pojok kiri bawah.

## Sekar, Siluman Rubah (jagoan baru)

Tipe Buku (serangan jarak jauh). Telinga rubah runcing dan 3 ekor jingga berujung putih.

- **Api Rubah:** tiga bola api melesat menyebar ke depan. Jeda 5 detik.
- **Lompat Rubah:** menerjang cepat ke depan, menabrak dan mementalkan lawan. Jeda 7 detik.
- **Pesona Rubah:** kecupan berbentuk hati. Jagoan lawan yang kena terpesona 1,6 detik: berjalan pelan mendekati Sekar dan tidak bisa memukul atau pakai jurus. Jeda 11 detik.
- **Sembilan Ekor (pamungkas):** ekor jadi sembilan dan menyala selama 7 detik, lari 25% lebih cepat, tiap 0,6 detik tiga api rubah mengejar lawan terdekat (10 m). Tiap api yang kena memulihkan sedikit darah Sekar. Jeda 40 detik.

## Catatan teknis

- Data simpanan di HP memakai awalan `pl_` (Arena Gelud `ag_`), kode main online memakai ruang `peranglembah-cyo/v1/`, dan cache aplikasinya `perang-lembah-v1`, jadi tidak tercampur dengan Arena Gelud.
- Semua bentuk dibuat dari bentuk dasar lewat kode (Three.js r160), tanpa gambar atau karakter dari game lain.
