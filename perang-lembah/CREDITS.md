# Sumber aset Arena Gelud

Semua jagoan, jurus dan gambar lain di game ini dibuat sendiri di kode (model bawaan dari bentuk dasar).
Aset dari luar yang dipakai dicatat di sini.

## Model 3D (CC0 1.0, domain publik)

| File | Asal | Pembuat | Lisensi | Perubahan |
|---|---|---|---|---|
| `model/bara-iblis.glb` | Ultimate Monsters, model "Demon" (https://quaternius.com) | Quaternius | CC0 1.0 | Diambil dari salinan pack di GitHub (mPhpMaster/wavebreak-godot-game, `assets/quaternius/big/Demon.gltf`, berlisensi CC0 menurut `License.txt` pack dan `CREDITS.md` repo itu). Animasi bawaan dibuang, dijadikan satu file .glb. Trisulanya disembunyikan di game. Sejak v114 tidak dipakai (Panglima Bara memakai badan dari kode), disimpan untuk perbandingan dan bisa dipakai lagi lewat `GLB_HERO` di game.js. |
| `model/batu-meteor.glb` | Stylized Nature MegaKit, model "Rock_Medium_1" (https://quaternius.com) | Quaternius | CC0 1.0 | Diambil dari salinan pack di GitHub (tilakpatell/tilakverse-assets, `quaternius/stylized-nature-megakit`, `License_Source.txt`: CC0 1.0). Teksturnya diperkecil ke 128 px dan diwarnai jadi batu bara. |

CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/

## Kode

| File | Asal | Lisensi |
|---|---|---|
| `lib/gltf-loader.js` | three.js r160 (npm three@0.160.0), `examples/jsm/loaders/GLTFLoader.js` dan `toTrianglesDrawMode` dari `BufferGeometryUtils.js`, dibungkus supaya memakai THREE milik game | MIT, Copyright © 2010-2023 three.js authors |
| Three.js (dimuat dari CDN) | https://threejs.org | MIT |
