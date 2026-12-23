# Arena Gelud 3D

Game gelut arena 3D rame-rame (1 lawan 1, 4 jagoan, atau latihan) yang jalan di browser HP dan laptop.
Main di: https://cyo-ramadan.github.io/game-iseng/arena-gelud/

- Mesin 3D: [Three.js](https://threejs.org) r160 (open-source, lisensi MIT), dimuat dari CDN jsDelivr (cadangan: unpkg).
- Semua karakter, arena, dan efek dibuat dari bentuk dasar lewat kode. Tidak ada gambar, musik, atau karakter dari game lain.
- Karakter = data JSON. Jagoan bawaan ada di `fighters.json`; karakter buatan sendiri disimpan di HP masing-masing dan bisa dibagikan lewat link.

## Kontrol

| | HP | Laptop |
|---|---|---|
| Jalan | geser bulatan kuning (kiri bawah) | W A S D / panah |
| Lompat (2x di udara) | ⤴️ | Spasi |
| Pukul (kombo 3x) | 👊 | J |
| Jurus 1–4 | 4 tombol jurus | K, L, I, O |
| Tangkis (tahan) | ✋ | U |
| Pamungkas (bar bintang penuh) | 🌟 | P |
| Jeda | ⏸ | Esc |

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
    "baju": "kemeja | flanel | kaos | jaket",           // flanel = kemeja terbuka dengan kaos di dalam
    "warnaDalam": "#9caf88",            // warna kaos dalam (untuk flanel)
    "lengan": "pendek | panjang",
    "warnaBaju": "#ff6fb1",
    "motif": "polos | kotak | garis | bintik | bintang | kardus",
    "warnaMotif": "#ffffff",
    "warnaCelana": "#334155",
    "warnaSepatu": "#ffffff",
    "sepatu": "sepatu | bot",
    "aksesori": ["kacamata | topi | mahkota | ikat | syal | jam | antena | pita"]   // maks 3
  },
  "status": { "cepat": 3, "kuat": 3, "lompat": 3, "tahan": 3 },    // 1–5, total maks 12
  "jurus": [                                                         // 1–4 jurus
    { "nama": "Bintang Jatuh", "jenis": "proyektil", "bentuk": "bintang", "warna": "#ffd23f", "ket": "..." }
  ],
  "pamungkas": { "nama": "Hujan Permen", "jenis": "hujan", "hujan": "hati", "warna": "#ff6fb1", "ket": "..." }
}
```

- `jenis` jurus: `proyektil` (lempar), `terjang`, `roket` (tinju ke atas), `hantam` (hantam tanah), `tameng`, `ledakan`, `pulih` (nambah darah), `sinar`.
- `bentuk` (untuk proyektil dan hujan): `energi`, `kardus`, `bola`, `bintang`, `daun`, `api`, `es`, `hati`, `petir`. `"lengkung": true` bikin lemparan melengkung.
- `jenis` pamungkas: `mode_super` (berubah besar & kuat; boleh tambah `"hujan"`), `hujan`, `ledakan_besar`.
- Kekuatan (damage, jeda, jarak) ditentukan oleh `jenis`, bukan oleh nama, jadi semua karakter tetap seimbang. Nilai yang salah atau kelebihan otomatis dibetulkan.

## Karakter baru lewat WA

Alurnya: ponakan cerita karakternya di grup WA → Hana mengubah cerita itu jadi JSON sesuai format di atas → Hana membuat link → link dikirim balik ke grup → siapa pun yang buka link langsung dapat karakter itu di game.

1. Hana minta model AI membuat JSON dengan perintah seperti:
   > Ubah cerita karakter ini jadi JSON Arena Gelud sesuai format di README. Pakai hanya pilihan yang tersedia, warna dalam format #rrggbb, total status maks 12, 1–4 jurus. Jawab JSON saja. Cerita: "..."
2. Hana menjalankan `node arena-gelud/buat-link.mjs karakter.json` (atau mengirim JSON lewat stdin). Hasilnya satu link `…/arena-gelud/?f=…`.
3. Hana mengirim link itu ke grup. Karakter tersimpan di HP yang membuka link.

Supaya karakter muncul untuk semua orang tanpa link, tambahkan JSON-nya ke daftar `jagoan` di `fighters.json` lalu commit.

Catatan: repo ini publik, jadi jangan masukkan nama lengkap, sekolah, atau foto anak ke data karakter. Nama panggilan saja.
