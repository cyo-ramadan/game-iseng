/* Arena Gelud 3D — game gelut arena rame-rame.
   Mesin 3D: Three.js (open-source, lisensi MIT). Semua karakter & arena dibuat dari bentuk dasar lewat kode,
   jadi karakter baru cukup ditulis sebagai data (lihat fighters.json dan README.md). */
let THREE;
try { THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'); }
catch (e) { THREE = await import('https://unpkg.com/three@0.160.0/build/three.module.js'); }

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const isCol = c => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c);
const str = (s, n, d) => (typeof s === 'string' && s.trim()) ? s.trim().slice(0, n) : d;
const DT = 1 / 60;

/* ================= DATA & ATURAN JURUS ================= */
const TPL = {
  proyektil: { cd: 150, dmg: 8, kb: 6, speed: 13, size: .32, blindT: 240, blindMiss: .3 }, // bentuk 'gelap': lawan yang kena meleset 30% selama 4 detik
  basket:    { cd: 420, dmg: 7, kb: 5, speed: 30, size: .42, flat: 55, life: 600, perHit: 24 },
  rel:       { cd: 600, frames: 480, step: 1, life: 1800, dmg: 4, miss: 0, hitEvery: 30, speedMul: 1.15, reachMul: 1.75, kbChance: .15, splash: .5, splashR: 2 },
  lokomotif: { cd: 600, speed: 5, life: 110, dmg: 8, kb: 7, hitEvery: 45, maxLife: 1800 },
  magnet:    { cd: 300, frames: 180, pullFrames: 90, radius: 7, pull: 7, throwV: 11, selfSpeed: 1.45, foeSlow: .85 },
  pulihtim:  { cd: 360, amount: 15, radius: 6 },
  aura_pulih: { every: 60, amount: 1.25, radius: 7.5 },
  tembak_tongkat: { every: 60, range: 5.5, dmg: 5, speed: 16, hpMul: .6 },   // serangan biasa jagoan jarak jauh: satu tembakan tongkat per detik, tanpa kombo                    // pasif: tiap 1 detik menyembuhkan diri dan teman di dekatnya
  hilang:    { cd: 600, frames: 180 },
  kait:      { cd: 600, speed: 26, range: 11, dmg: 30, pull: 20 },
  beku:      { cd: 720, radius: 6.5, frames: 180, dmg: 2, iceLife: 900 },
  layup:     { cd: 540, frames: 72, speed: 7, jump: 9, slam: 14, dmg: 6, kb: 1.5, radius: 4.4, stun: 120 }, // pusing 2 detik
  dribel:    { cd: 126, frames: 16, speed: 13, lat: .55, speedMul: 1, dmg: 6, r: 1.45, slowFrames: 105, slowMul: .25 }, // Kazuki Eurostep: sabetan zig-zag cepat dua langkah menembus lawan (sekitar 3,5 m, jeda 2,1 detik); yang dilewati tidak terpental, lari dan serangannya lambat 75% selama 1,75 detik
  terjang:   { cd: 240, dmg: 10, kb: 8, frames: 16, speed: 16 },
  lesat:     { cd: 360, dmg: 3, speed: 17, range: 12, minFrames: 5, slowT: 120, slowMul: .7, shade: { life: 360, hp: 10, dmg: 1, every: 40, speedMul: .9, reach: 1.3 } }, // tahan tombol = terus melesat, lepas = berhenti
  roket:     { cd: 210, dmg: 11, kb: 9, power: 12 },
  domba:     { cd: 720, range: 6, frames: 300, dot: .45, max: 2 },             // paling banyak 2 lawan di depan jadi domba 5 detik: masih bisa jalan, cuma bisa menanduk
  ular:      { cd: 180, sp: 12, dmg: 6, speed: 16, life: 55, amp: 1.1, freq: .38, r: .7 }, // sinar ular zigzag yang menembus lawan
  dara:      { cd: 30, frames: 1e9, hits: 3, radius: 13, minR: 5 },          // tameng merpati: tetap aktif sampai serangan ke-3 membuat Sadara pindah acak, lalu bisa langsung dipasang lagi
  perisai:   { cd: 180, frames: 90, dmg: 9, kb: 0, kbV: 13.4, kbH: 1.5, radius: 2.4, arc: 1.2, dash: 8, dashSp: 14, jumpV: 6, bashAt: 11, after: 30, flop: 60 }, /* flop: lama jatuh terlentang/tengkurap sesudah kena hantaman */ // tameng depan 1,5 detik (jeda 3 detik) lalu hentakan cahaya ke depan
  tusuk:     { cd: 480, dmg: 10, kb: .3, kbH: .3, kbV: 11.8, flop: 60, speed: 17, rangeMul: .65, minFrames: 5 }, // tahan tombol seperti Kurir Kilat, jarak maks 65%                     // tusukan pedang yang melempar lawan
  sinarsuci: { cd: 1, length: 22.5, every: 15, dmg: .7, heal: .7, unitMul: 5, /* tiap 0,25 detik (tampil 7) */ width: .55, aiMax: 150 }, // sinar tahan-tombol: tembus, heal teman, damage lawan, tanpa efek pukul
  klon:      { cd: 600, cast: 26, life: 900, hpPct: .3, atkPct: .3, reach: 1.3, punchEvery: 40, orbEvery: 150, jumpV: 9.5 }, // klon bayangan Cyo: ikut bertarung 15 detik
  hantam:    { cd: 300, dmg: 12, kb: 8, radius: 3.2 },
  tameng:    { cd: 540, frames: 100 },
  ledakan:   { cd: 360, dmg: 13, kb: 10, radius: 2.8 },
  pulih:     { cd: 900, amount: 18 },
  sinar:     { cd: 420, dmg: 3, hits: 5, kb: 6, length: 8 },
  sinarfajar: { cd: 480, maxHold: 300, minHold: 10, base: 8, perSec: 8, speed: 26, range: 36, r0: .5, r1: 1.7, kb: 5, kbMax: 11 }, // Atahiro: tahan maks 5 detik, tiap detik +8 damage dan makin besar, lalu gelombang cahaya melesat jauh menembus semua lawan
  hentak:    { cd: 360, maxHold: 75, near: 2.6, far: 11, radius: 7, kb: 13, kbV: 6, slowT: 180, slowMul: .75 }, // Atahiro: tekan = bom angin langsung di depan, tahan = titik pusatnya bergeser menjauh, lepas = lawan terpental dari titik itu (tanpa damage dan stun)
  gegas:     { cd: 720, frames: 180, radius: 4.5, mul: 1.5, stunR: 2.6, stun: 45 }, // Atahiro: lari +50% selama 3 detik untuk diri sendiri dan teman di dekatnya
  ombak:     { cd: 420, dmg: 9, kb: 5, kbV: 3, speed: 15, range: 12, minFrames: 5, hitR: 1.3, pud: 1.6, every: .8 }, // Aqua: tahan = melesat jadi ombak (maks 12 m), tembus lawan dan pohon, jejaknya jadi air
  sawit:     { cd: 600, speed: 18, range: 16, dmg: 8, r: .55, stun: 180, endStun: 30, oilEvery: 2.6, oilR: 1.15, oilLife: 480 }, // Dr. Wo: dua tandan sawit bertali, menyeret lawan sampai nancap, menumpahkan minyak licin
  kopdes:    { cd: 1200, hp: 23, life: 900, R: 5, regen: 6, enterR: 2.4, cast: 40, rise: 30, hold: 30, roofY: 2.45, vision: 14 }, // Dr. Wo: Kopdes 15 detik, darah 15; tim bisa sembunyi di dalam; dalam 5 m teman pulih 6/detik
  joget:     { cd: 720, frames: 300, r: 1.8, dmg: 3, kb: 9, kbV: 6, every: 24 }, // Dr. Wo: joget sambil berputar 5 detik, lawan yang kena terpental-pental
  bolaair:   { cd: 240, dmg: 6, kb: 3, speed: 15, size: .38, pud: 2.6 }, // Aqua: bola air, pecah jadi genangan air
  arus:      { regenEvery: 60, regen: 1 }, // Aqua (pasif): di air tidak melambat dan darah +1 tiap detik
  yoyo:      { cd: 420, range: 9, speed: 24, life: 240, every: 30, dmg: 2.5, leash: 12 }, // Kinan: yoyo menempel ke lawan terdekat 4 detik, kena tiap 0,5 detik
  pantul:    { cd: 360, range: 8, frames: 30, dmg: 8, kb: 4, radius: 1.9, recast: 180, fwd: 5 }, // Kinan: loncat ke lawan, 3 detik untuk loncat lagi ke lawan lain
  jejakapi:  { cd: 600, dur: 360, step: .9, r: 1.7, life: 240, dmg: 1, tick: 60 }, // Bara: jejak api 6 detik (jeda 10 detik); lawan di api kena 1 damage per detik tanpa terjeda
  meteor:    { cd: 720, n: 6, radius: 7, every: 14, fall: 42, hitR: 1.7, dmg: 8, stun: 90, burn: 480, burnR: 1.8 }, // Bara: 6 meteor acak, kena pusing 1,5 detik, tanah terbakar 8 detik
  bara:      { regen: 2, wetDmg: 1, treeBurn: 120, treeGone: 240 }, // Bara (pasif): di api pulih 2 darah/detik dan lari +20%, di air 1 damage/detik; pohon kena api 2 detik hangus 4 detik lalu hilang
  panglima:  { hp: 30, hitstun: 16, life: 3600, reach: 1.7, dmg: 5, every: 40, speed: 5, fire: 480, fireR: .8 }, // Panglima Bara: muncul kalau lawan kalah saat terkutuk
  kunang:    { cd: 540, speed: 7, range: 14, dmg: 6, r: .9 }, // Lintang: bola kunang terbang pelan 2 detik, tekan lagi untuk pindah ke bola
  sunyi:     { cd: 600, radius: 3.6, dmg: 7, frames: 120 }, // Lintang: ledakan sekitar, lawan dibungkam 2 detik (tidak bisa pakai jurus)
  bayang:    { cd: 720, frames: 75 }, // Lintang: lolos dari semua serangan 1,25 detik tapi diam di tempat
  gayabebas: { mul: .06, max: 5, frames: 180 } // Kinan (pasif): tiap serangan yoyo kena, lari +6% selama 3 detik, menumpuk sampai 5 kali
};
const PUDDLE_LIFE = 480; // genangan air dari jurus Aqua: 8 detik
const JENIS_LABEL = { kopdes: 'Kopdes: tempat sembunyi dan pulih', sawit: 'Lempar sawit bertali, menyeret lawan', joget: 'Joget berputar 5 detik', jejakapi: 'Jejak api 6 detik', meteor: 'Hujan meteor acak', dribel: 'Eurostep zig-zag menembus lawan', kunang: 'Bola kunang, tekan lagi untuk pindah', sunyi: 'Ledakan yang membungkam jurus lawan', bayang: 'Lolos dari serangan sesaat', yoyo: 'Yoyo menempel ke lawan', pantul: 'Loncat ke lawan, bisa dua kali', domba: 'Ubah lawan jadi domba', ular: 'Sinar ular zigzag', dara: 'Tameng merpati (pindah)', perisai: 'Tameng depan + hentakan', tusuk: 'Tusukan pelempar', sinarsuci: 'Sinar tahan (heal/damage)', klon: 'Klon bayangan', lesat: 'Lesat tahan + bayangan', rel: 'Jalan pasang rel', lokomotif: 'Lempar lokomotif', magnet: 'Medan magnet',  pulihtim: 'Pulihkan teman', hilang: 'Menghilang', kait: 'Kait tarik', beku: 'Beku setengah lingkaran', basket: 'Bola basket mantul', layup: 'Lay up', proyektil: 'Lempar', terjang: 'Terjang', roket: 'Roket ke atas', hantam: 'Hantam tanah', tameng: 'Tameng', ledakan: 'Ledakan', pulih: 'Pulih darah', sinar: 'Sinar', sinarfajar: 'Sabit angin (tahan)', hentak: 'Bom angin (tahan)', gegas: 'Lari cepat bareng tim', ombak: 'Jadi ombak (tahan)', bolaair: 'Bola air' };
const JENIS_IKON = { kopdes: '🏪', sawit: '🌴', joget: '🕺', jejakapi: '🔥', meteor: '☄️', dribel: '💨', kunang: '🔮', sunyi: '🔇', bayang: '👻', yoyo: '🪀', pantul: '💫', domba: '🐑', ular: '🐍', dara: '🕊️', perisai: '🛡️', tusuk: '🗡️', sinarsuci: '✨', klon: '👥', lesat: '🌑', rel: '🛤️', lokomotif: '🚂', magnet: '🧲',  pulihtim: '💚', hilang: '👻', kait: '🪝', beku: '🧊', basket: '🏀', layup: '⛹️', proyektil: '🎯', terjang: '💨', roket: '🚀', hantam: '💥', tameng: '🛡️', ledakan: '💫', pulih: '❤️', sinar: '🔆', sinarfajar: '🌪️', hentak: '💥', gegas: '💨', ombak: '🌊', bolaair: '💧' };
const BENTUK = ['energi', 'gelap', 'kardus', 'bola', 'basket', 'bintang', 'daun', 'api', 'es', 'hati', 'petir'];
const BENTUK_IKON = { energi: '🔵', kardus: '📦', bola: '⚪', basket: '🏀', bintang: '⭐', daun: '🍃', api: '🔥', es: '❄️', hati: '❤️', petir: '⚡' };
const ULT_CD = { kebun: 40, kutuk: 40, jaring: 35, benang: 35, tiru: 30, cahaya: 40, kadabra: 20, padang_domba: 40, gerbang: 45, teror: 35, sinkansen: 30, peri: 40, arena: 35, mode_super: 40, hujan: 25, ledakan_besar: 25 }; // detik, dihitung sejak pamungkas dipakai
const ultCdOf = f => (ULT_CD[f.d.pamungkas.jenis] || 30) * 60;
const ULT_TPL = { kebun: { frames: 600, R: 7, n: 28, pinCycle: 60, pinDmg: 15, dmg: 15, kb: 7, kbV: 3, every: 60, dmgEvery: 60, pingEvery: 12, pingSpeed: 10 }, kutuk: { range: 13, dot: .5, frames: 600, dmg: 3, every: 60 }, jaring: { radius: 4.5, snap: 1.2, frames: 240, dmg: 6, snapDmg: 14, stun: 90 }, benang: { range: 10, frames: 240, len: 3, pull: .06, every: 60, dmg: 4, endDmg: 10, slowMul: .7 }, tiru: { frames: 1200, morph: 30 }, cahaya: { frames: 720, speedMul: 1.3, cdMul: .45, miss: .2 }, kadabra: { range: 13, dot: .5, dmg: 45.5, stoneT: 180, bolt: 34 }, padang_domba: { radius: 9, frames: 150 }, gerbang: { frames: 240, pre: 240, ritual: 90, holeAt: 150, R: 14, weak: 3.8, strong: 10, lift: 6, capR: 1.8, dist: 7, charge: .5 }, teror: { life: 360, ownerSpeed: 1.5, hpPct: .4, atkPct: .4, baseAtk: 5, speedMul: 1.1, every: 45, blindT: 90, reach: 1.4, kb: 3 }, sinkansen: { speed: 20, life: 130, cars: 8, dmg: 5, kb: 8, maxLife: 600 }, peri: { frames: 900, miss: .25, speedMul: 1.4, charge: .5, shotDmg: 2, holdT: 90, rootT: 24 }, arena: { frames: 600, w: 15, d: 10, ballMul: 2, ownerSpeed: 1.3, ownerMiss: .1 }, mode_super: { frames: 600, dmgMul: 1.5, speedMul: 1.3, scale: 1.3 }, hujan: { frames: 200 }, ledakan_besar: { dmg: 26, kb: 14, radius: 7 } };
const OKGAS_T = { streak: 3, taken: 1.2 }; // tiap 3 kali kena pukulan Dr. Wo = 1 pentalan pingpong; selama Ok Gas Dr. Wo kena damage 120%
const RAMBUT = ['pendek', 'mangkuk', 'gondrong', 'jabrik', 'poni', 'panjang', 'kuncir', 'keriting', 'hijab', 'botak'];
const TIPE = { // tipe jagoan: pukulan, ketahanan, dan jarak pandang
  pedang: { nama: 'Pedang', ikon: '⚔️', vision: 23, magic: 1, flinch: 1, ket: 'Pukulan bisa kombo 3 kali, lalu jeda sebelum kombo berikutnya. Jarak pandang 23 m.' },
  tameng: { nama: 'Tameng', ikon: '🛡️', vision: 27, magic: .9, flinch: .5, effRes: .1, ket: 'Pukulan satu per satu tanpa kombo. Damage jurus lawan dan lama efeknya (pusing, kutukan, bungkam, domba, beku, lambat) berkurang 10%, tersentak karena pukulan setengahnya. Jarak pandang 27 m.' },
  buku: { nama: 'Buku', ikon: '📖', vision: 32, magic: .85, flinch: 1, effRes: .15, ket: 'Pukulan jarak jauh, otomatis ke lawan dalam jangkauan. Damage jurus lawan dan lama efeknya (pusing, kutukan, bungkam, domba, beku, lambat) berkurang 15%. Jarak pandang 32 m.' }
};
const RUSUH_T = { match: 180 * 60, cd: 36, superT: 600, hzFirst: 20 * 60, hzEvery: 30 * 60, hzDur: 8 * 60, fireDmg: 3, windSpd: 3.2, rockEvery: 40, rockWarn: 45, rockDmg: 8, rockR: 1.6 }; // Arena Rusuh: jurus tanpa cooldown (jeda pulih 0,6 detik), Wujud Super 10 detik, bahaya arena tiap 30 detik
const RES_T = ['doomT', 'silT', 'sheepT', 'frozenT', 'rootT', 'stoneT', 'blindT', 'dribSlowT', 'terrorT', 'slowT']; // efek magic yang lebih singkat untuk Tameng dan Buku
const tipeOf = d => TIPE[(d && (d.baseD || d).tipe)] ? (d.baseD || d).tipe : 'tameng';
const ORI = ['cyo', 'kazuki', 'lintang', 'zynx-id', 'bara', 'aqua', 'fatih', 'ruciken', 'sadara', 'atahiro', 'kinan', 'drwo', 'robo-kardus']; // jagoan asli buatan sini, tampil di depan; sisanya di belakang sekat
function stripSep() { const e = document.createElement('div'); e.className = 'stripSep'; const t = document.createElement('span'); t.textContent = 'Jagoan lain'; e.append(t); return e; }
const oriSort = list => [...list.filter(d => ORI.includes(d.id)).sort((a, b) => ORI.indexOf(a.id) - ORI.indexOf(b.id)), ...list.filter(d => !ORI.includes(d.id))];
const BAJU = ['kemeja', 'flanel', 'kaos', 'jaket', 'blus', 'telanjang'];
const MOTIF = ['polos', 'kotak', 'garis', 'tegak', 'jersey', 'bintik', 'bintang', 'kardus'];
const AKS = ['topi_sihir', 'bando', 'kacamata', 'topi', 'mahkota', 'ikat', 'syal', 'jam', 'antena', 'pita', 'basket'];
const MAX_POIN = 12;
const ALT_WARNA = ['#c0392b', '#2e6fd8', '#8e44ad', '#e67e22', '#16a085', '#d6336c'];

/* Bersihkan data karakter dari mana pun (file, link, WA) supaya aman & seimbang. */
function sanitize(o) {
  if (!o || typeof o !== 'object') throw new Error('Kode karakter tidak terbaca');
  const t = o.tampilan || {}, st = o.status || {};
  const out = {
    id: str(o.id, 40, '') || ('k-' + Date.now().toString(36) + Math.floor(Math.random() * 999)),
    nama: str(o.nama, 16, 'Tanpa Nama'), julukan: str(o.julukan, 28, ''), pembuat: str(o.pembuat, 20, ''),
    cerita: str(o.cerita, 220, ''), kataMenang: str(o.kataMenang, 40, 'Aku menang!'), pukulan: str(o.pukulan, 22, 'Pukulan'),
    tampilan: {
      kepala: t.kepala === 'kotak' ? 'kotak' : 'bulat',
      kulit: isCol(t.kulit) ? t.kulit : '#e0ac7e',
      rambut: RAMBUT.includes(t.rambut) ? t.rambut : 'pendek',
      warnaRambut: isCol(t.warnaRambut) ? t.warnaRambut : '#2a1d14',
      baju: BAJU.includes(t.baju) ? t.baju : 'kaos',
      lengan: ['panjang', 'tanpa'].includes(t.lengan) ? t.lengan : 'pendek',
      celana: ['pendek', 'rok', 'sobek'].includes(t.celana) ? t.celana : 'panjang',
      kaosKaki: isCol(t.kaosKaki) ? t.kaosKaki : '',
      badan: ['halus', 'cewek', 'gendut'].includes(t.badan) ? t.badan : 'kotak',
      lari: t.lari === 'ninja' ? 'ninja' : 'biasa', senjata: ['tameng-pedang', 'tongkat-sihir', 'tongkat-panjang'].includes(t.senjata) ? t.senjata : '', tunggangan: t.tunggangan === 'onta' ? 'onta' : '', air: !!t.air, gemuk: !!t.gemuk, chibi: !!t.chibi, warnaMata: isCol(t.warnaMata) ? t.warnaMata : '', model: t.model === 'penyihir' ? 'penyihir' : '', sprite: SPRITES[t.sprite] ? t.sprite : '', helm: t.helm === 'ksatria' ? 'ksatria' : '',
      senyum: ['lebar', 'manis'].includes(t.senyum) ? t.senyum : 'biasa',
      warnaDalam: isCol(t.warnaDalam) ? t.warnaDalam : '#9caf88',
      uban: clamp(Math.round(+t.uban || 0), 0, 100),
      sepatu: ['bot', 'sneaker'].includes(t.sepatu) ? t.sepatu : 'sepatu',
      warnaBaju: isCol(t.warnaBaju) ? t.warnaBaju : '#3b82f6',
      motif: MOTIF.includes(t.motif) ? t.motif : 'polos',
      warnaMotif: isCol(t.warnaMotif) ? t.warnaMotif : '#1e3a8a',
      warnaCelana: isCol(t.warnaCelana) ? t.warnaCelana : '#334155',
      warnaSepatu: isCol(t.warnaSepatu) ? t.warnaSepatu : '#222222',
      aksesori: Array.isArray(t.aksesori) ? t.aksesori.filter(a => AKS.includes(a)).slice(0, 3) : []
    },
    status: {}, jurus: [], pamungkas: null
  };
  if (out.tampilan.baju === 'jaket' || out.tampilan.baju === 'flanel') out.tampilan.lengan = 'panjang';
  if (out.tampilan.baju === 'telanjang') out.tampilan.lengan = 'tanpa'; // telanjang dada: lengan juga kulit
  let tot = 0;
  for (const k of ['cepat', 'kuat', 'lompat', 'tahan']) { out.status[k] = clamp(Math.round(+st[k] || 3), 1, 5); tot += out.status[k]; }
  while (tot > MAX_POIN) { const k = Object.keys(out.status).sort((a, b) => out.status[b] - out.status[a])[0]; out.status[k]--; tot--; }
  for (const j of (Array.isArray(o.jurus) ? o.jurus : []).slice(0, 4)) {
    if (!j || !TPL[j.jenis]) continue;
    out.jurus.push({
      nama: str(j.nama, 22, JENIS_LABEL[j.jenis]), jenis: j.jenis, bentuk: BENTUK.includes(j.bentuk) ? j.bentuk : 'bola',
      lengkung: !!j.lengkung, warna: isCol(j.warna) ? j.warna : '#ffffff', ikon: str(j.ikon, 8, ''), ket: str(j.ket, 160, ''),
      ...(+j.cd >= 1 && +j.cd <= 30 ? { cd: Math.round(+j.cd * 10) / 10 } : {}),
      ...(+j.dmg >= 1 && +j.dmg <= 30 ? { dmg: Math.round(+j.dmg * 10) / 10 } : {})
    });
  }
  if (!out.jurus.length) out.jurus.push({ nama: 'Lempar Bola', jenis: 'proyektil', bentuk: 'bola', warna: '#ffffff', ikon: '', ket: '', lengkung: false });
  const u = o.pamungkas || {};
  out.tipe = TIPE[o.tipe] ? o.tipe : 'tameng'; // tipe jagoan: pedang, tameng, buku (jagoan lama tanpa tipe jadi Tameng)
  out.serang = out.tipe === 'buku' ? 'jarak' : 'dekat'; out.warnaSerang = isCol(o.warnaSerang) ? o.warnaSerang : '#c77dff';
  { const ps = o.pasif || {}; out.pasif = ps.jenis === 'arus' ? { jenis: 'arus', nama: str(ps.nama, 22, 'Arus Bening'), warna: isCol(ps.warna) ? ps.warna : '#59c8ff', ket: str(ps.ket, 220, '') } : ps.jenis === 'gayabebas' ? { jenis: 'gayabebas', nama: str(ps.nama, 22, 'Gaya Bebas'), warna: isCol(ps.warna) ? ps.warna : '#ff7ac8', ket: str(ps.ket, 220, '') } : ps.jenis === 'bara' ? { jenis: 'bara', nama: str(ps.nama, 22, 'Darah Bara'), warna: isCol(ps.warna) ? ps.warna : '#ff6a10', ket: str(ps.ket, 220, '') } : ps.jenis === 'aura_pulih' ? { jenis: 'aura_pulih', nama: str(ps.nama, 22, 'Aura Penyembuh'), warna: isCol(ps.warna) ? ps.warna : '#7dffb0', ket: str(ps.ket, 220, '') } : null; }
  out.pamungkas = { nama: str(u.nama, 22, 'Jurus Pamungkas'), jenis: ULT_TPL[u.jenis] ? u.jenis : 'mode_super', warna: isCol(u.warna) ? u.warna : '#ffcc33', hujan: BENTUK.includes(u.hujan) ? u.hujan : '', ket: str(u.ket, 220, '') };
  return out;
}
function encodeChar(d) { const b = new TextEncoder().encode(JSON.stringify(d)); let s = ''; b.forEach(x => s += String.fromCharCode(x)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function decodeChar(code) {
  code = code.trim(); const m = code.match(/[?&#]f=([A-Za-z0-9_-]+)/); if (m) code = m[1];
  code = code.replace(/-/g, '+').replace(/_/g, '/'); while (code.length % 4) code += '=';
  const s = atob(code), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return sanitize(JSON.parse(new TextDecoder().decode(b)));
}
function shareLink(d) { return location.origin + location.pathname.replace(/index\.html$/, '') + '?f=' + encodeChar(d); }

let ROSTER = [], CUSTOM = [];
function loadCustom() { try { CUSTOM = JSON.parse(localStorage.getItem('ag_custom') || '[]').map(sanitize); } catch (e) { CUSTOM = []; } }
function saveCustom() { localStorage.setItem('ag_custom', JSON.stringify(CUSTOM)); }
const allChars = () => [...ROSTER, ...CUSTOM];
function addCustom(d) { const i = CUSTOM.findIndex(c => c.id === d.id); if (i >= 0) CUSTOM[i] = d; else CUSTOM.push(d); saveCustom(); }

/* ================= SUARA ================= */
let AC = null, muted = localStorage.getItem('ag_mute') === '1';
function sfx(kind) {
  if (typeof emit === 'function' && G && G.net === 'host') emit(['sf', kind]);
  if (muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    const P = { hit: [180, 70, 'square', .12, .09], big: [120, 40, 'sawtooth', .18, .22], jump: [380, 620, 'sine', .06, .08], throw: [500, 300, 'triangle', .07, .08], block: [900, 700, 'square', .05, .05], ko: [300, 50, 'sawtooth', .2, .6], ult: [200, 900, 'sawtooth', .12, .5], item: [700, 1200, 'sine', .1, .15], dash: [250, 500, 'triangle', .08, .12], heal: [500, 800, 'sine', .07, .25], boom: [90, 30, 'sawtooth', .22, .35], energi: [900, 250, 'sine', .1, .25] }[kind] || [440, 440, 'sine', .05, .05];
    o.type = P[2]; o.frequency.setValueAtTime(P[0], t); o.frequency.exponentialRampToValueAtTime(Math.max(20, P[1]), t + P[4]);
    g.gain.setValueAtTime(P[3], t); g.gain.exponentialRampToValueAtTime(.0001, t + P[4]);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + P[4] + .02);
  } catch (e) { }
}

/* ================= TEKSTUR & BAHAN ================= */
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return '#' + [r, g, b].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
}
function star2d(c, x, y, r1, r2, n) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = i * Math.PI / n - Math.PI / 2; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }
function fillMotif(c, motif, base, line, w, h, k) {
  c.fillStyle = base; c.fillRect(0, 0, w, h); c.save();
  if (motif === 'kotak') { // kotak-kotak flanel
    c.globalAlpha = .6; c.fillStyle = line; for (let i = -3 * k; i < w; i += 10 * k) c.fillRect(i, 0, 4 * k, h);
    c.globalAlpha = .5; for (let j = -1 * k; j < h; j += 10 * k) c.fillRect(0, j, w, 4 * k);
    c.globalAlpha = .3; c.fillStyle = '#ffffff'; for (let i = 4 * k; i < w; i += 10 * k) c.fillRect(i, 0, k * .7, h); for (let j = 6 * k; j < h; j += 10 * k) c.fillRect(0, j, w, k * .7);
  } else if (motif === 'garis') { c.fillStyle = line; for (let j = 0; j < h; j += 8 * k) c.fillRect(0, j, w, 3.5 * k); }
  else if (motif === 'tegak') { // garis tegak dua warna, mirip kemeja salur
    c.fillStyle = line; for (let i = 0; i < w; i += 10 * k) c.fillRect(i, 0, 2.5 * k, h);
    c.globalAlpha = .85; c.fillStyle = '#ffffff'; for (let i = 5 * k; i < w; i += 10 * k) c.fillRect(i, 0, 2 * k, h);
  }
  else if (motif === 'jersey') { // jersey basket: tiga garis di samping badan
    c.fillStyle = line; c.fillRect(0, 0, w, 3 * k); for (const x of [-5, 0, 5]) c.fillRect(w / 2 + (x - 1) * k, 0, 2 * k, h);
  }
  else if (motif === 'bintik') { c.fillStyle = line; for (let j = 3 * k; j < h; j += 8 * k) for (let i = ((j / (8 * k) | 0) % 2 ? 2 : 6) * k; i < w; i += 8 * k) { c.beginPath(); c.arc(i, j, 1.8 * k, 0, 7); c.fill(); } }
  else if (motif === 'bintang') { c.fillStyle = line; for (let j = 6 * k; j < h; j += 13 * k) for (let i = ((j / (13 * k) | 0) % 2 ? 4 : 10) * k; i < w; i += 13 * k) { star2d(c, i, j, 4 * k, 1.8 * k, 5); c.fill(); } }
  else if (motif === 'kardus') { c.globalAlpha = .25; c.fillStyle = line; for (let i = 0; i < w; i += 3 * k) c.fillRect(i, 0, k * .8, h); c.globalAlpha = .9; c.fillStyle = '#e8d9a8'; c.fillRect(0, h * .42, w, 5 * k); }
  c.restore();
}
const texCache = new Map();
function canvasTex(key, w, h, draw) {
  if (texCache.has(key)) return texCache.get(key);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  texCache.set(key, t); return t;
}
function motifTex(motif, base, line, front, baju, inner) {
  return canvasTex(['m', motif, base, line, front, baju, inner].join('|'), 128, 128, (c, w, h) => {
    fillMotif(c, motif, base, line, w, h, 4);
    if (front && baju === 'flanel') { // flanel terbuka, kaos kelihatan di tengah
      c.fillStyle = inner; c.beginPath(); c.moveTo(w * .3, 0); c.lineTo(w * .7, 0); c.lineTo(w * .66, h); c.lineTo(w * .34, h); c.closePath(); c.fill();
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(w * .3 - 3, 0, 4, h); c.fillRect(w * .7 - 1, 0, 4, h);
      c.fillStyle = shade(inner, -.18); c.beginPath(); c.ellipse(w * .5, 0, w * .14, 12, 0, 0, Math.PI); c.fill();
    }
    if (front && motif === 'jersey') { // bagian depan jersey: polos, kerah V dan pinggiran lengan berwarna
      c.fillStyle = base; c.fillRect(0, 0, w, h); c.strokeStyle = line; c.lineCap = 'round'; c.lineJoin = 'round';
      c.lineWidth = 11; c.beginPath(); c.moveTo(w * .26, -4); c.lineTo(w * .5, h * .38); c.lineTo(w * .74, -4); c.stroke();
      c.fillStyle = line; c.fillRect(0, 0, 7, h * .45); c.fillRect(w - 7, 0, 7, h * .45);
      c.lineWidth = 4; c.beginPath(); c.arc(w * .5, h * .66, 13, 0, 7); c.stroke(); c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.fillText('11', w * .3, h * .52);
    }
    if (front && baju === 'kemeja') { c.fillStyle = shade(base, -.3); c.fillRect(w * .5 - 3, 0, 6, h); c.fillStyle = '#f4f1e6'; for (let y = 16; y < h; y += 26) { c.beginPath(); c.arc(w * .5 + 9, y, 4, 0, 7); c.fill(); } }
    if (front && baju === 'jaket') { c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(w * .5 - 3, 0, 6, h); c.fillStyle = shade(base, -.35); c.fillRect(0, h - 18, w, 18); }
  });
}
function chestTex(skin) { // telanjang dada: garis dada, perut kotak-kotak, pusar
  return canvasTex(['dada', skin].join('|'), 128, 128, (c, w, h) => {
    c.fillStyle = skin; c.fillRect(0, 0, w, h); const ln = shade(skin, -.28); c.strokeStyle = ln; c.lineCap = 'round'; c.lineWidth = 3;
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(w * .5, h * .16); c.quadraticCurveTo(w * (.5 + sx * .2), h * .44, w * (.5 + sx * .36), h * .3); c.stroke(); }
    c.lineWidth = 2; c.beginPath(); c.moveTo(w * .5, h * .42); c.lineTo(w * .5, h * .92); c.stroke();
    for (const y of [.56, .7, .83]) { c.beginPath(); c.moveTo(w * .4, h * y); c.lineTo(w * .6, h * y); c.stroke(); }
    c.fillStyle = ln; c.beginPath(); c.arc(w * .5, h * .95, 2.5, 0, 7); c.fill();
  });
}
function rippedTex(col, skin) { // celana sobek: lubang tidak rata, kulit kelihatan, benang putih melintang
  return canvasTex(['sobek', col, skin].join('|'), 128, 128, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = shade(col, .12); for (let x = 0; x < w; x += 6) c.fillRect(x, 0, 1, h);
    const rng = seeded(31), hole = (cx, cy, rw, rh) => { c.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, r = .65 + rng() * .45; c.lineTo(cx + Math.cos(a) * rw * r, cy + Math.sin(a) * rh * r); } c.closePath();
      c.fillStyle = '#e8e2da'; c.save(); c.translate(cx, cy); c.scale(1.18, 1.25); c.translate(-cx, -cy); c.fill(); c.restore(); c.fillStyle = skin; c.fill();
      c.strokeStyle = 'rgba(245,240,232,.9)'; c.lineWidth = 1.3; for (let y = cy - rh * .7; y < cy + rh * .7; y += 4) { c.beginPath(); c.moveTo(cx - rw * .8, y + rng() * 2); c.lineTo(cx + rw * .8, y + rng() * 2); c.stroke(); } };
    for (const u of [0, w]) { hole(u, h * .3, 13, 9); hole(u + (u ? -6 : 6), h * .72, 9, 7); } // bagian depan (u=0 dan u=1 bertemu di depan)
    hole(w * .5, h * .5, 7, 5);
  });
}
function hairTex(col, uban) { // rambut beruban: helai tipis abu-putih bercampur warna asli
  return canvasTex(['h', col, uban].join('|'), 128, 128, (c, w, h) => {
    const mix = shade(col, uban / 100 * .55); c.fillStyle = mix; c.fillRect(0, 0, w, h);
    let seed = 7; const R = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    c.lineWidth = 1.2; c.lineCap = 'round';
    for (let i = 0; i < 900; i++) {
      const x = R() * w, y = R() * h, len = 6 + R() * 16, white = R() * 100 < uban;
      c.strokeStyle = white ? (R() < .5 ? '#ededed' : '#bdbdbd') : shade(col, R() < .5 ? -.25 : .1);
      c.globalAlpha = white ? .75 : .6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - .5) * 3, y + len); c.stroke();
    }
    c.globalAlpha = 1;
  });
}
let GRAD = null;
function toon(color, opt = {}) {
  if (!GRAD) { const d = new Uint8Array([120, 190, 255]); GRAD = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true; }
  return new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: GRAD }, opt));
}
const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x1a1024, side: THREE.BackSide });
function withOutline(mesh, k = 1.06) { const o = new THREE.Mesh(mesh.geometry, OUTLINE); o.scale.setScalar(k); mesh.add(o); return mesh; }

/* Wajah digambar di tekstur kepala (bola: bagian depan ada di u=0.25) */
function faceTex(d, expr, box) {
  const t = d.tampilan;
  return canvasTex(['f', t.kulit, expr, box, t.aksesori.includes('kacamata'), t.senyum, t.badan, t.chibi ? 'chibi3' + (t.warnaMata || '') : ''].join('|'), box ? 128 : (t.chibi ? 512 : 256), t.chibi ? 256 : 128, (c, w, h) => {
    c.fillStyle = t.kulit; c.fillRect(0, 0, w, h); if (t.chibi && !box) c.scale(2, 2);
    const chibiF = t.chibi && !box; // wajah chibi: piksel tekstur persegi, mata lebih tinggi, mulut kecil di bawahnya
    const cx = 64, cy = box ? 66 : 68, sx = box ? 1.4 : chibiF ? 1 : .55; // sx: rapatkan karena bola membungkus 360°
    const ex1 = chibiF ? cx - 10.5 : cx - 13 * sx, ex2 = chibiF ? cx + 10.5 : cx + 13 * sx, ey = chibiF ? 61 : cy - 4;
    c.strokeStyle = '#1b1b1b'; c.fillStyle = '#1b1b1b'; c.lineWidth = 4; c.lineCap = 'round';
    const L = (a, b, e, f2) => { c.beginPath(); c.moveTo(a, b); c.lineTo(e, f2); c.stroke(); };
    if (expr === 'ko') { for (const ex of [ex1, ex2]) { L(ex - 5 * sx, ey - 6, ex + 5 * sx, ey + 6); L(ex + 5 * sx, ey - 6, ex - 5 * sx, ey + 6); } }
    else if (expr === 'sakit') { L(ex1 - 6 * sx, ey - 6, ex1 + 4 * sx, ey); L(ex1 + 4 * sx, ey, ex1 - 6 * sx, ey + 6); L(ex2 + 6 * sx, ey - 6, ex2 - 4 * sx, ey); L(ex2 - 4 * sx, ey, ex2 + 6 * sx, ey + 6); }
    else if (expr === 'senang') { for (const ex of [ex1, ex2]) { c.beginPath(); c.ellipse(ex, ey + 3, 6 * sx, 6, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }
    else if (chibiF) { // mata chibi besar berkilau, simetris kiri dan kanan
      const irisC = t.warnaMata || '#7b4fd0';
      for (const ex of [ex1, ex2]) { const sd = ex < cx ? -1 : 1;
        c.fillStyle = shade(irisC, -.72); c.beginPath(); c.ellipse(ex, ey, 6.3, 9.2, 0, 0, 7); c.fill();
        c.fillStyle = irisC; c.beginPath(); c.ellipse(ex, ey + 1.2, 5.1, 7.4, 0, 0, 7); c.fill();
        c.fillStyle = shade(irisC, .45); c.beginPath(); c.ellipse(ex, ey + 4.6, 4, 3.2, 0, 0, 7); c.fill();
        c.fillStyle = shade(irisC, -.55); c.beginPath(); c.ellipse(ex, ey + .5, 2.2, 3.3, 0, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex + sd * 1.9, ey - 3.8, 2.4, 3, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(ex - sd * 2.1, ey + 3.6, 1.2, 1.4, 0, 0, 7); c.fill();
        c.strokeStyle = '#1b1b1b'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(ex, ey, 6.3, 9.2, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }
      c.lineWidth = 2; if (expr === 'serang') { L(ex1 - 6, ey - 13, ex1 + 4, ey - 10); L(ex2 - 4, ey - 10, ex2 + 6, ey - 13); }
    }
    else {
      for (const ex of [ex1, ex2]) { c.beginPath(); c.ellipse(ex, ey, 4.5 * sx, 7.5, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex + 1.5 * sx, ey - 3, 1.8 * sx, 2, 0, 0, 7); c.fill(); c.fillStyle = '#1b1b1b'; }
      if (expr === 'serang') { L(ex1 - 7 * sx, ey - 13, ex1 + 5 * sx, ey - 9); L(ex2 - 5 * sx, ey - 9, ex2 + 7 * sx, ey - 13); }
    }
    if (chibiF) { // mulut kecil di bawah mata dan pipi merona di samping
      c.lineWidth = 1.6; c.strokeStyle = '#1b1b1b';
      if (expr === 'ko') L(cx - 3.5, cy + 15, cx + 3.5, cy + 15);
      else if (expr === 'serang' || expr === 'sakit') { c.fillStyle = '#5a1f1f'; c.beginPath(); c.ellipse(cx, cy + 15, 3.2, 2.6, 0, 0, 7); c.fill(); c.stroke(); }
      else { c.fillStyle = '#6e2222'; c.beginPath(); c.moveTo(cx - 4.2, cy + 12); c.quadraticCurveTo(cx, cy + 20, cx + 4.2, cy + 12); c.closePath(); c.fill(); c.fillStyle = '#ff8a9a'; c.beginPath(); c.ellipse(cx, cy + 16.4, 2.2, 1.3, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(cx - 4.2, cy + 12); c.quadraticCurveTo(cx, cy + 20, cx + 4.2, cy + 12); c.closePath(); c.stroke(); }
      if (expr !== 'ko') { c.fillStyle = 'rgba(255,120,150,.5)'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(cx + sd * 13.5, cy + 9, 3.6, 2.1, 0, 0, 7); c.fill(); } }
    }
    else if (expr === 'serang' || expr === 'sakit') { c.fillStyle = '#5a1f1f'; c.beginPath(); c.ellipse(cx, cy + 16, 7 * sx, 5, 0, 0, 7); c.fill(); }
    else if (expr !== 'ko' && t.senyum === 'manis') { // bibir pink kecil
      c.fillStyle = '#e8737a'; c.beginPath(); c.ellipse(cx, cy + 13, 5 * sx, 3.6, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(cx - 1.5 * sx, cy + 12, 1.6 * sx, 1, 0, 0, 7); c.fill();
    }
    else if (expr !== 'ko' && t.senyum === 'lebar') { // senyum lebar kelihatan gigi
      c.fillStyle = '#3a1414'; c.beginPath(); c.moveTo(cx - 11 * sx, cy + 7); c.quadraticCurveTo(cx, cy + 24, cx + 11 * sx, cy + 7); c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(cx - 10 * sx, cy + 8); c.lineTo(cx + 10 * sx, cy + 8); c.lineTo(cx + 8 * sx, cy + 12); c.lineTo(cx - 8 * sx, cy + 12); c.closePath(); c.fill();
      c.lineWidth = 2.5; c.strokeStyle = '#1b1b1b'; c.beginPath(); c.moveTo(cx - 11 * sx, cy + 7); c.quadraticCurveTo(cx, cy + 24, cx + 11 * sx, cy + 7); c.closePath(); c.stroke();
    }
    else if (expr !== 'ko') { c.beginPath(); c.ellipse(cx, cy + 10, 8 * sx, 7, 0, Math.PI * .15, Math.PI * .85); c.stroke(); }
    else { L(cx - 6 * sx, cy + 15, cx + 6 * sx, cy + 15); }
    if (!chibiF && t.badan === 'cewek' && expr !== 'ko') { c.fillStyle = 'rgba(255,120,150,.45)'; for (const ex of [ex1, ex2]) { c.beginPath(); c.ellipse(ex + (ex < cx ? -3 : 3) * sx, ey + 11, 6 * sx, 3.5, 0, 0, 7); c.fill(); } }
    if (t.senyum === 'manis' && expr !== 'ko' && expr !== 'senang') { c.strokeStyle = '#1b1b1b'; c.lineWidth = 2; for (const ex of [ex1, ex2]) for (const k of [-1, 0, 1]) L(ex + k * 3.5 * sx, ey - 7, ex + k * 5 * sx, ey - 11); }
    if (!box) { c.fillStyle = 'rgba(255,110,110,.35)'; for (const ex of [ex1 - 7 * sx, ex2 + 7 * sx]) { c.beginPath(); c.ellipse(ex, cy + 8, 5 * sx, 4, 0, 0, 7); c.fill(); } }
    if (t.aksesori.includes('kacamata')) { c.strokeStyle = '#111'; c.lineWidth = 3; for (const ex of [ex1, ex2]) { c.beginPath(); c.ellipse(ex, ey, 9 * sx, 9, 0, 0, 7); c.stroke(); } L(ex1 + 9 * sx, ey, ex2 - 9 * sx, ey); }
    if (box) { c.fillStyle = '#3a2810'; c.fillRect(0, h - 14, w, 6); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, 0, w, 6); }
  });
}

/* ================= MODEL KARAKTER 3D ================= */
const GEO = {};
function geo(key, make) { return GEO[key] || (GEO[key] = make()); }
function roundBox(w, h, d, r, seg = 4) { // kotak bersudut bulat; urutan sisi dan UV tetap seperti BoxGeometry
  const g = new THREE.BoxGeometry(w, h, d, seg, seg, seg), pa = g.attributes.position, v = new THREE.Vector3(), lo = new THREE.Vector3(-w / 2 + r, -h / 2 + r, -d / 2 + r), hi = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r), c = new THREE.Vector3();
  for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); c.copy(v).clamp(lo, hi); const n = v.clone().sub(c); if (n.lengthSq() > 1e-9) n.setLength(r); v.copy(c).add(n); pa.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
/* gambar karakter 2D (digambar dulu, lalu dipakai sebagai papan yang selalu menghadap kamera) */
const SPRITES = { sadara: { src: 'img/sadara.png', h: 2.55, aspect: 550 / 762, face: 1 } };
const spriteTexCache = {};
function spriteTex(key) {
  if (spriteTexCache[key]) return spriteTexCache[key];
  if (!THREE.TextureLoader || typeof document === 'undefined' || !document.createElementNS) return null;
  const tx = new THREE.TextureLoader().load(SPRITES[key].src + '?v=1'); if ('colorSpace' in tx && THREE.SRGBColorSpace) tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  return (spriteTexCache[key] = tx);
}
/* model penyihir chibi halus (Sadara): bentuk bulat dan lekuk, mengikuti gambar acuannya */
function starTex(base, star, key) {
  return canvasTex('wstar' + key + base + star, 128, 128, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h);
    const pts = [[18, 20, 7], [70, 12, 5], [104, 44, 7], [40, 62, 5], [86, 86, 6], [20, 104, 6], [60, 110, 4], [112, 112, 4]];
    for (const [x, y, r] of pts) { c.fillStyle = r > 5 ? star : '#ffffff'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; i ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); } });
}
function buildWitch(P, t, M, skinM, hairM) {
  const body = P.body, head = P.head, keep = new Set([P.staff, P.cup, P.fairy && P.fairy.wand, P.ballHand, P.ballDrib, P.holyWings, P.fairy && P.fairy.wings]);
  const hideMeshes = g => g.children.forEach(o => { if (o.isMesh && !keep.has(o)) o.visible = false; });
  hideMeshes(body); P.legL.children.forEach(o => o.visible = false); P.legR.children.forEach(o => o.visible = false); hideMeshes(P.armL); hideMeshes(P.armR);
  const headMesh = head.children.find(o => o.isMesh && o.material === P.faceMat); head.children.forEach(o => { if (o !== headMesh) o.visible = false; });
  body.scale.set(1, 1, 1);
  const dressT = starTex('#6c47b8', '#f2c94c', 'd'); dressT.wrapS = dressT.wrapT = THREE.RepeatWrapping; dressT.repeat.set(3, 1);
  const capeT = starTex('#5a39a3', '#f2c94c', 'c'); capeT.wrapS = capeT.wrapT = THREE.RepeatWrapping; capeT.repeat.set(4, 1.4);
  const dressM = M(0xffffff, { map: dressT, side: THREE.DoubleSide }), capeM = M(0xffffff, { map: capeT, side: THREE.DoubleSide }), whiteM = M('#ffffff'), goldM = M('#f2c94c', { emissive: '#3a2a00' }), bootM = M('#6a46b0'), bootD = M('#4d2f8c'), hatM = M('#5b3a9e'), beltM = M('#c98a3a');
  const lathe = (key, pts, seg = 28, ps = 0, pl = Math.PI * 2) => geo(key, () => new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), seg, ps, pl));
  // kaki pendek dengan sepatu bot bulat
  for (const [pv, sx] of [[P.legL, -1], [P.legR, 1]]) {
    pv.position.set(sx * .11, .44, 0); pv.scale.set(1, 1, 1);
    const leg = withOutline(new THREE.Mesh(geo('wLeg', () => new THREE.CylinderGeometry(.065, .06, .2, 12)), skinM)); leg.position.y = -.08; pv.add(leg);
    const boot = withOutline(new THREE.Mesh(lathe('wBoot', [[0, -.13], [.1, -.12], [.11, -.02], [.1, .1], [0, .11]], 16), bootM), 1.05); boot.position.y = -.27; pv.add(boot);
    const toe = withOutline(new THREE.Mesh(geo('wToe', () => new THREE.SphereGeometry(.1, 14, 10)), bootM), 1.05); toe.scale.set(1, .62, 1.35); toe.position.set(0, -.36, .07); pv.add(toe);
    const cuff = new THREE.Mesh(geo('wCuff', () => new THREE.TorusGeometry(.1, .028, 8, 18)), bootD); cuff.rotation.x = Math.PI / 2; cuff.position.y = -.16; pv.add(cuff);
  }
  // gaun: badan dan rok mengembang berenda
  const dress = withOutline(new THREE.Mesh(lathe('wDress', [[0, .28], [.43, .27], [.42, .33], [.36, .44], [.25, .55], [.19, .64], [.18, .78], [.2, .9], [.15, .98], [0, 1.0]], 30), dressM), 1.03); body.add(dress);
  for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2, fr = new THREE.Mesh(geo('wHem', () => new THREE.SphereGeometry(.055, 8, 6)), whiteM); fr.scale.set(1.2, .8, .8); fr.position.set(Math.sin(a) * .43, .27, Math.cos(a) * .43); fr.rotation.y = a; body.add(fr); }
  const belt = new THREE.Mesh(geo('wBelt', () => new THREE.TorusGeometry(.19, .025, 8, 24)), whiteM); belt.rotation.x = Math.PI / 2; belt.position.y = .64; body.add(belt);
  // jubah pendek berbintang di bahu, terbuka di depan
  const gap = 1.1, cape = withOutline(new THREE.Mesh(lathe('wCape', [[.36, .5], [.33, .62], [.27, .78], [.22, .92], [.17, .99]], 26, Math.PI / 2 + gap / 2 - Math.PI / 2 + Math.PI, Math.PI * 2 - gap), capeM), 1.03);
  cape.rotation.y = 0; body.add(cape);
  for (let k = 0; k < 11; k++) { const a = -1.25 + k * 2.5 / 10, cf = new THREE.Mesh(geo('wCol', () => new THREE.SphereGeometry(.05, 8, 6)), whiteM); cf.scale.set(1.3, .7, 1); cf.position.set(Math.sin(a) * .17, 1.0, Math.cos(a) * .15); body.add(cf); }
  const brooch = new THREE.Mesh(geo('wBrooch', () => { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? .03 : .07; i ? sh.lineTo(Math.cos(a) * r, -Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, -Math.sin(a) * r); } return new THREE.ExtrudeGeometry(sh, { depth: .02, bevelEnabled: false }); }), goldM); brooch.position.set(0, .95, .17); body.add(brooch);
  // lengan pendek dengan lengan baju menggembung
  for (const [pv, sx] of [[P.armL, -1], [P.armR, 1]]) {
    pv.position.set(sx * .23, .92, 0); pv.scale.set(1, 1, 1);
    const puff = withOutline(new THREE.Mesh(geo('wPuff', () => new THREE.SphereGeometry(.085, 14, 10)), dressM), 1.05); puff.position.y = -.04; pv.add(puff);
    const arm = withOutline(new THREE.Mesh(geo('wArm', () => new THREE.CylinderGeometry(.048, .044, .22, 10)), skinM)); arm.position.y = -.2; pv.add(arm);
    const hand = withOutline(new THREE.Mesh(geo('wHand', () => new THREE.SphereGeometry(.062, 12, 10)), skinM)); hand.position.y = -.33; pv.add(hand);
  }
  // kepala besar dengan rambut bob dan poni
  head.position.y = 1.5; head.scale.setScalar(1.42);
  const R = .375, gapF = 2.5;
  const cap = withOutline(new THREE.Mesh(geo('wHairCap', () => { // satu tempurung rambut utuh; jendela wajah dipotong di bawah garis poni
    const g0 = new THREE.SphereGeometry(R, 72, 44, 0, Math.PI * 2, 0, Math.PI * .8).toNonIndexed(), p0 = g0.attributes.position, keep = [];
    for (let i = 0; i < p0.count; i += 3) { let x = 0, y = 0, z = 0; for (let j = 0; j < 3; j++) { x += p0.getX(i + j); y += p0.getY(i + j); z += p0.getZ(i + j); } const th = Math.acos(clamp(y / 3 / R, -1, 1)), ph = Math.atan2(z, -x), dp = Math.abs(ph - Math.PI / 2);
      const edge = Math.PI * (.33 + .06 * Math.pow(dp / 1.0, 2)); if (th > edge && dp < 1.0) continue; for (let j = 0; j < 3; j++) keep.push(p0.getX(i + j), p0.getY(i + j), p0.getZ(i + j)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3)); g.computeVertexNormals(); return g; }), M(t.warnaRambut, { side: THREE.DoubleSide })), 1.02);
  cap.position.y = .02; cap.scale.set(1.06, 1, 1.04); head.add(cap);
  for (const sd of [-1, 1]) { // helai samping halus menutup tepi jendela wajah
    const side = withOutline(new THREE.Mesh(geo('wSideLock' + sd, () => new THREE.SphereGeometry(R * 1.015, 8, 24, Math.PI / 2 + sd * 1.0 - .16, .32, Math.PI * .3, Math.PI * .56)), M(t.warnaRambut, { side: THREE.DoubleSide })), 1.02);
    side.position.y = .02; side.scale.set(1.06, 1, 1.04); head.add(side); }
  for (let k = 0; k < 9; k++) { const a = -.84 + k * 1.68 / 8, th = Math.PI * (.33 + .06 * Math.pow(Math.abs(a) / 1.0, 2)); // ujung poni kecil menempel di tepi tempurung
    const tip = new THREE.Mesh(geo('wBangTip2', () => { const g = new THREE.ConeGeometry(.045, .085, 6); g.rotateX(Math.PI); g.translate(0, -.03, 0); g.scale(1, 1, .4); return g; }), hairM);
    const rr = R * Math.sin(th), yy = R * Math.cos(th); tip.position.set(Math.cos(Math.PI / 2 + a) * -rr * 1.06, yy + .02, Math.sin(Math.PI / 2 + a) * rr * 1.04); tip.rotation.set(-th + Math.PI / 2 - .3, a, 0); head.add(tip); }
  { // rambut panjang lurus sampai pinggang di belakang, dua helai jatuh di samping wajah
    const backL = withOutline(new THREE.Mesh(geo('wLongBack', () => { const g = new THREE.CylinderGeometry(.33, .27, .74, 24, 6, true, 1.15, Math.PI * 2 - 2.3), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = (y + .39) / .78; a.setX(i, a.getX(i) * (.86 + .14 * k)); a.setZ(i, a.getZ(i) * (.8 + .2 * k) - .04 * (1 - k)); } g.computeVertexNormals(); return g; }), M(t.warnaRambut, { side: THREE.DoubleSide })), 1.02); backL.position.set(0, -.4, -.06); head.add(backL);
    const endCap = withOutline(new THREE.Mesh(geo('wLongEnd', () => { const g = new THREE.SphereGeometry(.28, 20, 8, Math.PI / 2 + 1.15, Math.PI * 2 - 2.3, Math.PI * .5, Math.PI * .22); g.scale(.86, .5, .8); return g; }), M(t.warnaRambut, { side: THREE.DoubleSide })), 1.02); endCap.position.set(0, -.76, -.1); head.add(endCap);
    for (const sx of [-1, 1]) { const str = withOutline(new THREE.Mesh(geo('wStrand', () => { const g = new THREE.CylinderGeometry(.06, .035, .46, 10); g.translate(0, -.23, 0); return g; }), hairM), 1.04); str.position.set(sx * .31, .0, .08); str.rotation.set(-.12, 0, sx * .1); str.scale.set(1, 1, .6); head.add(str); }
  }
  // topi penyihir: tepi lebar, kerucut tinggi yang melengkung ke belakang, pita dan gesper emas, bintang menggantung
  const hat = new THREE.Group(); hat.position.set(0, .2, -.17); hat.rotation.set(-Math.PI / 3, 0, .08); head.add(hat);
  const brim = withOutline(new THREE.Mesh(lathe('wBrim2', [[.3, .02], [.46, -.005], [.58, .01], [.61, .05], [.58, .035], [.46, .03], [.3, .06]], 36), hatM), 1.02); hat.add(brim);
  const coneG = geo('wCone2', () => { const g = new THREE.ConeGeometry(.33, .95, 26, 14, true), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = (y + .475) / .95; a.setZ(i, a.getZ(i) - .14 * Math.pow(k, 2.3)); a.setY(i, y - .06 * Math.pow(Math.max(0, k - .7) / .3, 2)); a.setX(i, a.getX(i) + .06 * Math.pow(k, 3)); } g.computeVertexNormals(); return g; });
  const cone = withOutline(new THREE.Mesh(coneG, hatM), 1.02); cone.position.y = .5; hat.add(cone);
  const band = new THREE.Mesh(geo('wBand2', () => new THREE.CylinderGeometry(.325, .335, .1, 26, 1, true)), beltM); band.position.y = .1; hat.add(band);
  const buckle = new THREE.Mesh(geo('wBuckle', () => new THREE.TorusGeometry(.055, .016, 6, 4)), goldM); buckle.rotation.z = Math.PI / 4; buckle.position.set(0, .1, .335); hat.add(buckle);
  const charm = new THREE.Mesh(geo('wCharm', () => { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? .035 : .08; i ? sh.lineTo(Math.cos(a) * r, -Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, -Math.sin(a) * r); } return new THREE.ExtrudeGeometry(sh, { depth: .025, bevelEnabled: false }); }), goldM); charm.position.set(.28, .0, .2); charm.rotation.y = .7; hat.add(charm);
  // tongkat kayu melengkung dengan kristal ungu bercahaya
  if (P.staff) { P.staff.visible = false; P.staff.children.forEach(o => o.visible = false); }
  const st = new THREE.Group(), woodM = M('#9a6232');
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -.55, 0), new THREE.Vector3(.02, 0, 0), new THREE.Vector3(-.02, .45, 0), new THREE.Vector3(.06, .62, 0), new THREE.Vector3(.14, .7, 0), new THREE.Vector3(.12, .82, 0), new THREE.Vector3(0, .86, 0), new THREE.Vector3(-.1, .8, 0)]);
  const stick = withOutline(new THREE.Mesh(geo('wStaff2', () => new THREE.TubeGeometry(curve, 40, .026, 7, false)), woodM), 1.08); st.add(stick);
  const orbM = M('#b56cff', { emissive: '#5a1f9c', transparent: true, opacity: .95 }); const orb = withOutline(new THREE.Mesh(geo('wOrb2', () => new THREE.SphereGeometry(.09, 16, 12)), orbM), 1.06); orb.position.set(.02, .72, 0); st.add(orb);
  if (THREE.Sprite) { const g = glowSprite('#c890ff', .55); g.position.copy(orb.position); st.add(g); }
  st.position.set(0, -.33, .06); st.rotation.x = .15; handAdd(P, st); P.staff = st;
}
function buildModel(d, opt = {}) {
  const t = d.tampilan;
  const bajuCol = opt.alt || t.warnaBaju, motifCol = opt.alt ? shade(opt.alt, -.5) : t.warnaMotif;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const parts = { root, body, mats: [], own: [] };
  const M = (c, o) => { const m = toon(c, o); parts.mats.push(m); return m; };
  const skinM = M(t.kulit), pantsM = t.celana === 'sobek' ? M(0xffffff, { map: rippedTex(t.warnaCelana, t.kulit) }) : M(t.warnaCelana), shoeM = M(t.warnaSepatu), hairM = t.uban > 0 ? M(0xffffff, { map: hairTex(t.warnaRambut, t.uban) }) : M(t.warnaRambut);
  const bare = t.baju === 'telanjang', sideTex = bare ? canvasTex('kulit|' + t.kulit, 8, 8, (c, w, h) => { c.fillStyle = t.kulit; c.fillRect(0, 0, w, h); }) : motifTex(t.motif, bajuCol, motifCol, false, t.baju), frontTex = bare ? chestTex(t.kulit) : motifTex(t.motif, bajuCol, motifCol, true, t.baju, t.warnaDalam);
  const shirtSide = M(0xffffff, { map: sideTex }), shirtFront = M(0xffffff, { map: frontTex });
  parts.shirtSide = shirtSide; parts.shirtFront = shirtFront; parts.normTex = [sideTex, frontTex];
  const supCol = d.pamungkas.warna;
  parts.supTex = bare ? [sideTex, frontTex] : [motifTex(t.motif, supCol, shade(supCol, -.55), false, t.baju), motifTex(t.motif, supCol, shade(supCol, -.55), true, t.baju, t.warnaDalam)];
  // kaki
  const legG = geo('leg', () => new THREE.CylinderGeometry(.12, .1, .7, 10)), shoeG = geo('shoe', () => new THREE.BoxGeometry(.2, .13, .32));
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * .14, .76, 0); if (t.badan === 'cewek') piv.scale.set(.85, 1, .85);
    const thighG = geo('thigh', () => new THREE.CylinderGeometry(.12, .11, .4, 10)), shinG = geo('shin', () => new THREE.CylinderGeometry(.11, .095, .38, 10));
    const legParts = m => { const a = withOutline(new THREE.Mesh(thighG, m)); a.position.y = -.19; const b = withOutline(new THREE.Mesh(shinG, m)); b.position.y = -.54; piv.add(a, b); }; // paha dan betis terpisah supaya lutut bisa ditekuk
    if (t.celana === 'rok') legParts(skinM);
    else if (t.celana === 'pendek') { // celana basket longgar sampai lutut, betis kelihatan
      const sh0 = withOutline(new THREE.Mesh(geo('shorts', () => new THREE.CylinderGeometry(.165, .15, .42, 12)), pantsM)); sh0.position.y = -.19; piv.add(sh0);
      if (t.motif === 'jersey') { const sm = M(motifCol); for (const zz of [-.045, 0, .045]) { const st = new THREE.Mesh(geo('shortStripe3', () => new THREE.BoxGeometry(.03, .41, .018)), sm); st.position.set(s * .158, -.19, zz); piv.add(st); } }
      const calf = withOutline(new THREE.Mesh(geo('calf', () => new THREE.CylinderGeometry(.1, .085, .34, 10)), skinM)); calf.position.y = -.53; piv.add(calf);
    } else legParts(pantsM);
    const sh = withOutline(new THREE.Mesh(t.sepatu === 'sneaker' ? geo('shoeR', () => roundBox(.21, .14, .34, .06)) : shoeG, shoeM), 1.08); sh.position.set(0, -.71, .06); piv.add(sh);
    if (t.sepatu === 'sneaker') { // sol putih dan tali hitam silang
      const sole = new THREE.Mesh(geo('sole', () => roundBox(.22, .045, .35, .02)), M('#f2f2f2')); sole.position.set(0, -.775, .06); piv.add(sole);
      const lm = M('#151515'); for (const a2 of [-.6, .6]) for (const zz of [.1, .17]) { const lc = new THREE.Mesh(geo('laceX', () => new THREE.BoxGeometry(.13, .018, .022)), lm); lc.position.set(0, -.635, zz); lc.rotation.y = a2; piv.add(lc); }
    }
    if (t.celana === 'pendek' && t.kaosKaki) { // kaos kaki bergaris sampai betis
      const sockT = canvasTex('sock' + t.kaosKaki, 32, 64, (c, w, h) => { c.fillStyle = t.kaosKaki; c.fillRect(0, 0, w, h); c.fillStyle = shade(t.kaosKaki, -.3); for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 3); });
      const sock = withOutline(new THREE.Mesh(geo('sock', () => new THREE.CylinderGeometry(.098, .092, .22, 10)), M(0xffffff, { map: sockT })), 1.04); sock.position.y = -.6; piv.add(sock);
    }
    if (t.sepatu === 'bot') { const bt = withOutline(new THREE.Mesh(geo('boot', () => new THREE.CylinderGeometry(.135, .13, .3, 10)), shoeM), 1.05); bt.position.y = -.56; piv.add(bt); const lace = new THREE.Mesh(geo('lace', () => new THREE.BoxGeometry(.06, .26, .02)), M(shade(t.warnaSepatu, -.45))); lace.position.set(0, -.56, .135); piv.add(lace); }
    body.add(piv); parts[s < 0 ? 'legL' : 'legR'] = piv;
  }
  // badan
  const cewek = t.badan === 'cewek';
  const torsoG = cewek ? geo('torsoG', () => { const g = roundBox(.46, .62, .3, .12), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = y < -.05 ? 1 + (-.05 - y) * .5 : y < .15 ? .88 : 1; a.setX(i, a.getX(i) * k); } g.computeVertexNormals(); return g; }) : t.badan === 'halus' ? geo('torsoR', () => roundBox(.54, .62, .34, .11)) : geo('torso', () => new THREE.BoxGeometry(.58, .62, .36));
  const torso = withOutline(new THREE.Mesh(torsoG, [shirtSide, shirtSide, shirtSide, shirtSide, shirtFront, shirtSide]), 1.05);
  torso.position.y = 1.07; body.add(torso); parts.torso = torso;
  const belt = new THREE.Mesh(t.badan === 'halus' ? geo(t.celana === 'pendek' ? 'beltWR' : 'beltR', () => t.celana === 'pendek' ? roundBox(.6, .14, .38, .06) : roundBox(.56, .08, .36, .035)) : geo(t.celana === 'pendek' ? 'beltW' : 'belt', () => t.celana === 'pendek' ? new THREE.BoxGeometry(.64, .14, .4) : new THREE.BoxGeometry(.6, .08, .38)), pantsM); belt.position.y = t.celana === 'pendek' ? .78 : .8; body.add(belt);
  if (t.baju === 'flanel') { // kerah terbuka & kelim flanel
    const colM = M(shade(bajuCol, .1));
    for (const s of [-1, 1]) { const k = new THREE.Mesh(geo('collarF', () => new THREE.BoxGeometry(.13, .05, .16)), colM); k.position.set(s * .16, 1.39, .12); k.rotation.set(-.3, s * .5, s * .7); body.add(k); }
    const hem = new THREE.Mesh(geo('hemF', () => new THREE.BoxGeometry(.62, .12, .38)), shirtSide); hem.position.y = .74; body.add(hem);
  }
  if (t.celana === 'rok') { const sk = withOutline(new THREE.Mesh(geo('skirt', () => new THREE.CylinderGeometry(.3, .42, .36, 18, 1, true)), M(t.warnaCelana, { side: THREE.DoubleSide })), 1.03); sk.position.y = .66; body.add(sk); }
  if (t.baju === 'blus') { // kerah berenda dan pita di pinggang
    const frM = M('#ffffff'); for (let k = 0; k < 9; k++) { const a = -Math.PI * .85 + k * Math.PI * 1.7 / 8; const fr = new THREE.Mesh(geo('frill', () => new THREE.SphereGeometry(.07, 8, 6)), frM); fr.scale.set(1.3, .7, 1); fr.position.set(Math.sin(a) * .2, 1.4, Math.cos(a) * .15 + .04); body.add(fr); }
    const rbM = M(motifCol); const band = new THREE.Mesh(geo('band2', () => new THREE.BoxGeometry(.6, .07, .38)), rbM); band.position.y = .86; body.add(band);
    for (const sx of [-1, 1]) { const lp = new THREE.Mesh(geo('bowL', () => new THREE.ConeGeometry(.08, .2, 8)), rbM); lp.rotation.z = sx * Math.PI / 2; lp.position.set(sx * .1, .87, .2); body.add(lp); const tl = new THREE.Mesh(geo('bowT', () => new THREE.BoxGeometry(.04, .22, .02)), rbM); tl.position.set(sx * .06, .74, .2); tl.rotation.z = sx * .3; body.add(tl); }
  }
  if (t.baju === 'kemeja') { // kerah
    const colM = M(shade(bajuCol, .18));
    for (const s of [-1, 1]) { const k = new THREE.Mesh(geo('collar', () => new THREE.BoxGeometry(.16, .05, .12)), colM); k.position.set(s * .09, 1.39, .14); k.rotation.set(-.5, 0, s * .5); body.add(k); }
  }
  if (t.aksesori.includes('syal')) { const sy = new THREE.Mesh(geo('syal', () => new THREE.TorusGeometry(.2, .07, 8, 18)), M('#e63946')); sy.rotation.x = Math.PI / 2; sy.position.y = 1.4; body.add(sy); }
  // lengan
  const upG = geo('up', () => new THREE.CylinderGeometry(.095, .085, .32, 10)), foG = geo('fo', () => new THREE.CylinderGeometry(.085, .075, .3, 10)), handG = geo('hand', () => new THREE.SphereGeometry(.1, 12, 10));
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * (cewek ? .32 : .38), 1.32, 0); if (cewek) piv.scale.set(.85, 1, .85);
    const up = withOutline(new THREE.Mesh(upG, t.lengan === 'tanpa' ? skinM : shirtSide)); up.position.y = -.16; piv.add(up);
    if (t.lengan === 'tanpa' && !bare) { const trim = new THREE.Mesh(geo('armhole', () => new THREE.TorusGeometry(.1, .025, 6, 14)), M(motifCol)); trim.rotation.x = Math.PI / 2; trim.position.y = -.01; piv.add(trim); }
    const fo = withOutline(new THREE.Mesh(foG, t.lengan === 'panjang' ? shirtSide : skinM)); fo.position.y = -.45; piv.add(fo);
    const hd = withOutline(new THREE.Mesh(handG, skinM)); hd.position.y = -.64; piv.add(hd);
    if (s > 0 && t.aksesori.includes('jam')) { const w = new THREE.Mesh(geo('watch', () => new THREE.CylinderGeometry(.1, .1, .06, 12)), M('#cfcfcf')); w.position.y = -.54; piv.add(w); }
    body.add(piv); parts[s < 0 ? 'armL' : 'armR'] = piv;
  }
  if (t.aksesori.includes('basket')) {
    const bh = withOutline(new THREE.Mesh(geo('ballS', () => new THREE.SphereGeometry(.17, 16, 12)), basketMat()), 1.06); bh.position.set(0, -.8, .06); parts.armR.add(bh); parts.ballHand = bh;
    const bd = withOutline(new THREE.Mesh(geo('ballS', () => new THREE.SphereGeometry(.17, 16, 12)), basketMat()), 1.06); bd.visible = false; body.add(bd); parts.ballDrib = bd;
  }
  // gelas es teh (muncul waktu jurus pulih)
  const cup = new THREE.Group();
  const cm = new THREE.Mesh(geo('cup', () => new THREE.CylinderGeometry(.09, .07, .22, 12)), M('#c97a2b'));
  const strw = new THREE.Mesh(geo('straw', () => new THREE.CylinderGeometry(.012, .012, .2, 6)), M('#ff5a5a')); strw.position.set(.03, .15, 0);
  cup.add(cm, strw); cup.position.set(0, -.72, .06); cup.visible = false; parts.armR.add(cup); parts.cup = cup;
  // kepala
  const head = new THREE.Group(); head.position.y = 1.7; body.add(head); parts.head = head;
  const box = t.kepala === 'kotak';
  parts.faces = {}; for (const e of ['normal', 'serang', 'sakit', 'ko', 'senang']) parts.faces[e] = faceTex(d, e, box);
  const hf = M(0xffffff, { map: parts.faces.normal }); parts.faceMat = hf;
  let headMesh;
  if (box) { const hs = M(t.kulit); headMesh = withOutline(new THREE.Mesh(geo('hbox', () => new THREE.BoxGeometry(.62, .56, .56)), [hs, hs, hs, hs, hf, hs]), 1.05); }
  else {
    headMesh = withOutline(new THREE.Mesh(geo('hball', () => new THREE.SphereGeometry(.34, 28, 20)), hf), 1.05);
    for (const s of [-1, 1]) { const ear = new THREE.Mesh(geo('ear', () => new THREE.SphereGeometry(.07, 8, 8)), skinM); ear.position.set(s * .33, -.02, 0); head.add(ear); }
  }
  head.add(headMesh);
  buildHair(head, t, hairM, parts, box);
  for (const a of t.aksesori) {
    if (a === 'bando') { // bando putih dengan hati pink dan dua permata biru (hiasan buatan sendiri)
      const bm = M('#ffffff'); const arc = new THREE.Mesh(geo('bandoArc', () => new THREE.TorusGeometry(.375, .035, 6, 24, Math.PI)), bm); arc.position.set(0, .04, .02); arc.rotation.x = -.35; head.add(arc);
      const hm = M('#ffb6d9'), hg = new THREE.Group(); for (const sx of [-1, 1]) { const lobe = new THREE.Mesh(geo('heartL', () => new THREE.SphereGeometry(.06, 10, 8)), hm); lobe.position.set(sx * .045, .03, 0); hg.add(lobe); }
      const tip = new THREE.Mesh(geo('heartT', () => new THREE.ConeGeometry(.085, .11, 10)), hm); tip.rotation.x = Math.PI; tip.position.set(0, -.04, 0); hg.add(tip); hg.position.set(.2, .36, .1); hg.rotation.set(-.3, .3, -.4); head.add(hg);
      const gm = M('#8fd6ff', { emissive: '#1f5a7a' }); for (const sx of [-1, 1]) { const g2 = new THREE.Mesh(geo('gem', () => new THREE.OctahedronGeometry(.045)), gm); g2.position.set(sx * .34, .2, .02); head.add(g2); }
      continue;
    }
    if (a === 'topi_sihir') { // topi penyihir ungu bertepi lebar dengan pita bintang
      const hm = M('#5b3a9e'), bm = M('#f2c94c', { emissive: '#3a2a00' });
      const brim = withOutline(new THREE.Mesh(geo('wBrim', () => new THREE.CylinderGeometry(.62, .62, .05, 24)), hm), 1.03); brim.position.y = .24; head.add(brim);
      const cone = withOutline(new THREE.Mesh(geo('wCone', () => new THREE.ConeGeometry(.34, .85, 20)), hm), 1.03); cone.position.set(0, .66, -.04); cone.rotation.x = -.18; head.add(cone);
      const band = new THREE.Mesh(geo('wBand', () => new THREE.CylinderGeometry(.33, .345, .09, 20, 1, true)), bm); band.position.y = .31; head.add(band);
      const star = new THREE.Mesh(geo('wStar', () => new THREE.OctahedronGeometry(.07)), bm); star.position.set(0, .32, .34); head.add(star);
    }
    else if (a === 'topi') { const tm = M('#e63946'); const cap = new THREE.Mesh(geo('cap', () => new THREE.SphereGeometry(.36, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2)), tm); cap.position.y = .05; head.add(cap); const br = new THREE.Mesh(geo('brim', () => new THREE.BoxGeometry(.4, .03, .3)), tm); br.position.set(0, .1, .36); head.add(br); }
    else if (a === 'mahkota') { const g = M('#ffcc33', { emissive: '#553300' }); const ring = new THREE.Mesh(geo('crown', () => new THREE.CylinderGeometry(.2, .18, .12, 14, 1, true)), g); ring.position.y = .4; head.add(ring); for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(geo('cone', () => new THREE.ConeGeometry(.05, .14, 6)), g); const a2 = i / 5 * Math.PI * 2; sp.position.set(Math.sin(a2) * .19, .52, Math.cos(a2) * .19); head.add(sp); } }
    else if (a === 'ikat') { const b2 = new THREE.Mesh(geo('band', () => new THREE.TorusGeometry(.345, .035, 6, 24)), M('#e63946')); b2.rotation.x = Math.PI / 2 - .15; b2.position.y = .12; head.add(b2); }
    else if (a === 'antena') { const rod = new THREE.Mesh(geo('rod', () => new THREE.CylinderGeometry(.015, .015, .3, 6)), M('#555555')); rod.position.set(.08, .43, 0); head.add(rod); const tm = M('#ff4d4d', { emissive: '#ff4d4d' }); const tip = new THREE.Mesh(geo('tip', () => new THREE.SphereGeometry(.05, 8, 8)), tm); tip.position.set(.08, .6, 0); head.add(tip); parts.tipMat = tm; }
    else if (a === 'pita') { const pm = M('#ff6fb1'); for (const s of [-1, 1]) { const c2 = new THREE.Mesh(geo('bow', () => new THREE.ConeGeometry(.08, .16, 8)), pm); c2.rotation.z = s * Math.PI / 2; c2.position.set(-.18 + s * .08, .3, -.05); head.add(c2); } }
  }
  if (d.pamungkas.jenis === 'gerbang') { // sayap cahaya lebar di punggung (muncul selama Gerbang Langit)
    const wm = new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }); parts.mats.push(wm);
    const wings = new THREE.Group(); wings.position.set(0, 1.35, -.28); body.add(wings);
    const feather = geo('holyFeather', () => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(.5, .25, 1.6, .55); sh.quadraticCurveTo(1.2, .1, 1.35, -.15); sh.quadraticCurveTo(.9, -.1, 1.0, -.45); sh.quadraticCurveTo(.6, -.3, .55, -.7); sh.quadraticCurveTo(.3, -.35, 0, 0); return new THREE.ShapeGeometry(sh, 6); });
    for (const sx of [-1, 1]) { const w = new THREE.Group(); w.userData.sx = sx; const m = new THREE.Mesh(feather, wm); m.scale.set(sx * 1.25, 1.25, 1); w.add(m); const m2 = new THREE.Mesh(feather, wm); m2.scale.set(sx * .85, .85, 1); m2.position.set(0, -.15, .02); m2.rotation.z = sx * -.25; w.add(m2); wings.add(w); }
    wings.visible = false; parts.holyWings = wings;
  }
  if (d.pamungkas.jenis === 'peri') { // sayap dan tongkat peri (muncul saat pamungkas)
    const wm = new THREE.MeshBasicMaterial({ color: '#ffc4ec', transparent: true, opacity: .78, side: THREE.DoubleSide, depthWrite: false }); parts.mats.push(wm);
    const wings = new THREE.Group(); wings.position.set(0, 1.2, -.2); wings.scale.setScalar(1.3); body.add(wings);
    for (const sx of [-1, 1]) { const w = new THREE.Group(); const up = new THREE.Mesh(geo('wingU', () => new THREE.CircleGeometry(.45, 16)), wm); up.scale.set(1, .7, 1); up.position.set(sx * .42, .22, 0); const lo = new THREE.Mesh(geo('wingL', () => new THREE.CircleGeometry(.3, 14)), wm); lo.position.set(sx * .3, -.22, 0); w.add(up, lo); w.userData.sx = sx; wings.add(w); }
    const wand = new THREE.Group(); const st = new THREE.Mesh(geo('wandS', () => new THREE.CylinderGeometry(.02, .02, .55, 6)), M('#ffffff')); st.position.y = -.2; wand.add(st);
    const star = new THREE.Mesh(geo('wandStar', () => { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? .05 : .12; i ? sh.lineTo(Math.cos(a) * r, -Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, -Math.sin(a) * r); } return new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: false }).center(); }), M('#ffe066', { emissive: '#665500' })); star.position.y = .1; wand.add(star);
    wand.position.set(0, -.72, .1); wand.rotation.x = Math.PI / 2; parts.armR.add(wand);
    wings.visible = false; wand.visible = false; parts.fairy = { wings, wand };
  }
  // aura mode super
  const am = new THREE.MeshBasicMaterial({ color: supCol, transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending }); parts.mats.push(am);
  const aura = new THREE.Mesh(geo('aura', () => new THREE.SphereGeometry(1, 16, 12)), am);
  aura.scale.set(.75, 1.15, .75); aura.position.y = 1.05; aura.visible = false; root.add(aura); parts.aura = aura;
  parts.curFace = 'normal';
  if (t.chibi) { body.scale.set(1.12, .72, 1.12); head.scale.set(1.38 / 1.12, 1.38 / .72, 1.38 / 1.12); head.position.y = 2.12; } // gaya chibi: kepala besar, badan kecil pendek
  else if (t.gemuk) { body.scale.set(1.18, .82, 1.18); head.scale.set(1 / 1.18 * 1.12, 1 / .82 * 1.04, 1 / 1.18 * 1.12); } // pendek dan chubby, kepala tetap bulat
  if (t.senjata === 'tongkat-sihir' && parts.armR) { // tongkat sihir kayu dengan kristal ungu
    const st = new THREE.Group(); const stick = new THREE.Mesh(geo('wStaff', () => new THREE.CylinderGeometry(.03, .035, 1.15, 8)), M('#7a4f2a')); st.add(stick);
    const orb = new THREE.Mesh(geo('wOrb', () => new THREE.IcosahedronGeometry(.11, 1)), M('#c77dff', { emissive: '#4b1c80' })); orb.position.y = .64; orb.scale.setScalar(1.3); st.add(orb);
    st.position.set(0, -.5, .24); st.rotation.x = .25; parts.armR.add(st); parts.staff = st;
  }
  if (t.air) buildWaterBody(parts);
  if (t.senjata === 'tongkat-panjang' && parts.armR) buildLongStaff(parts, M);
  if (t.tunggangan === 'onta') buildCamel(parts, M);
  if (t.model === 'penyihir') buildWitch(parts, t, M, skinM, hairM);
  if (t.sprite && SPRITES[t.sprite] && THREE.Sprite) { // pakai gambar, bentuk 3D disembunyikan (tetap ada untuk gerakan dan efek)
    const S = SPRITES[t.sprite], mat = new THREE.SpriteMaterial({ map: spriteTex(t.sprite), transparent: true, alphaTest: .08, depthWrite: true });
    const sp = new THREE.Sprite(mat); sp.center.set(.5, 0); sp.scale.set(S.h * S.aspect, S.h, 1); sp.position.y = .02; root.add(sp);
    body.visible = false; parts.mats.push(mat); parts.sprite = { sp, mat, S, flip: 1 };
  }
  if (d.id === 'aqua') { // godam air di tangan kanan, terbentuk saat memukul
    const gd = new THREE.Group(), wm = new THREE.MeshStandardMaterial({ color: '#3fa9f5', emissive: '#0a4a8a', emissiveIntensity: .6, transparent: true, opacity: .72, roughness: .1, metalness: .1, depthWrite: false });
    const hn = new THREE.Mesh(geo('godamHandle', () => new THREE.CylinderGeometry(.045, .06, .62, 10)), wm); hn.position.y = -.3; gd.add(hn);
    const hd = new THREE.Mesh(geo('godamHead', () => new THREE.CapsuleGeometry(.2, .34, 6, 14).rotateX(Math.PI / 2)), wm); hd.position.y = -.66; gd.add(hd);
    const core = new THREE.Mesh(geo('godamCore', () => new THREE.CapsuleGeometry(.1, .3, 4, 10).rotateX(Math.PI / 2)), new THREE.MeshBasicMaterial({ color: '#d6f4ff', transparent: true, opacity: .55, depthWrite: false })); core.position.y = -.66; gd.add(core);
    for (const z of [.37, -.37]) { const fo = new THREE.Mesh(geo('godamFoam', () => new THREE.TorusGeometry(.19, .035, 6, 18)), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8, depthWrite: false })); fo.position.set(0, -.66, z); gd.add(fo); }
    gd.position.set(0, -.62, .02); gd.visible = false; parts.armR.add(gd); parts.godam = gd;
  }
  if (d.id === 'cyo') { // kunai di tangan kanan, muncul saat memukul
    const ku = new THREE.Group(), steel = M('#1e1f24', { emissive: '#050506' }), wrap = M('#3a1f1f'); // kunai hitam
    const bl = withOutline(new THREE.Mesh(geo('kunaiBlade', () => new THREE.OctahedronGeometry(.1, 0)), steel), 1.08); bl.scale.set(.6, 2.3, .2); bl.position.y = -.28; ku.add(bl);
    const hd = new THREE.Mesh(geo('kunaiGrip', () => new THREE.CylinderGeometry(.022, .022, .14, 8)), wrap); hd.position.y = .02; ku.add(hd);
    const rg = new THREE.Mesh(geo('kunaiRing', () => new THREE.TorusGeometry(.035, .011, 6, 12)), wrap); rg.position.y = .11; ku.add(rg);
    ku.position.set(0, -.66, .02); ku.visible = false; parts.armR.add(ku); parts.kunai = ku;
  }
  if (d.id === 'bara' || d.id === 'panglima-bara') { // sayap iblis merah dan tanduk kecil
    const memM = toon(d.id === 'bara' ? '#c0141f' : '#8a0f0f', { emissive: '#3a0205' }); memM.side = THREE.DoubleSide; parts.mats.push(memM); const boneM = M('#2a0808');
    const wingG = geo('devilWing', () => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.22, .5); sh.lineTo(1.15, .82); sh.quadraticCurveTo(1.05, .35, 1.02, .08); sh.quadraticCurveTo(.9, .1, .78, -.22); sh.quadraticCurveTo(.68, .02, .55, .05); sh.quadraticCurveTo(.48, -.12, .36, -.3); sh.quadraticCurveTo(.28, -.06, .15, -.05); sh.quadraticCurveTo(.08, -.18, 0, -.12); sh.lineTo(0, 0); return new THREE.ShapeGeometry(sh); });
    parts.wings = [];
    for (const sd of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sd * .14, 1.28, -.2); const w = new THREE.Mesh(wingG, memM); w.scale.set(sd * .95, .95, .95); piv.add(w);
      for (const [x2, y2, rz] of [[.55, .66, -.32], [.62, .35, .2], [.4, .2, .7]]) { const b = new THREE.Mesh(geo('wingBone', () => new THREE.BoxGeometry(1, .035, .035)), boneM); b.scale.x = Math.hypot(x2, y2); b.position.set(sd * x2 / 2 * .95, y2 / 2 * .95, .01); b.rotation.z = sd * Math.atan2(y2, x2) * (rz ? 1 : 1); piv.add(b); }
      piv.userData = { side: sd, base: sd * .55 }; piv.rotation.y = sd * .55; body.add(piv); parts.wings.push(piv); }
    if (parts.head) { const hornM = M(d.id === 'bara' ? '#2a0a0a' : '#120505'); for (const sd of [-1, 1]) { const hn = withOutline(new THREE.Mesh(geo('horn', () => new THREE.ConeGeometry(.07, .26, 8)), hornM), 1.08); hn.position.set(sd * .2, .3, .05); hn.rotation.z = -sd * .45; parts.head.add(hn); } }
  }
  if (d.id === 'bara') buildWhip(parts); // Bara membawa cambuk api
  if (d.id === 'panglima-bara') { // pedang api
    const sw = new THREE.Group(), blade = new THREE.Mesh(geo('fireBlade', () => new THREE.BoxGeometry(.09, .95, .03)), M('#ffb347', { emissive: '#ff5a00' })); blade.position.y = -.55; sw.add(blade);
    const gd = new THREE.Mesh(geo('fireGuard', () => new THREE.BoxGeometry(.28, .06, .08)), M('#2a0a0a')); gd.position.y = -.06; sw.add(gd);
    if (THREE.Sprite) for (let i = 0; i < 3; i++) { const fs = flameSprite(); fs.position.set(0, -.3 - i * .3, 0); fs.scale.set(.32, .55, 1); sw.add(fs); }
    sw.position.set(0, -.66, .08); sw.rotation.x = -Math.PI / 2; parts.armR.add(sw); parts.glbKeep = [sw]; // pedang ikut pindah ke tangan model .glb
  }
  if (t.badan === 'gendut') { // badan gendut: dada dan pinggang lebih lebar, perut bulat ke depan
    torso.scale.set(1.3, 1, 1.45); belt.scale.set(1.3, 1, 1.45);
    const belly = withOutline(new THREE.Mesh(geo('belly', () => new THREE.SphereGeometry(.3, 18, 14)), shirtSide), 1.04); belly.scale.set(1.22, 1, .72); belly.position.set(0, .96, .06); body.add(belly); parts.belly = belly;
    for (const k of ['armL', 'armR']) if (parts[k]) parts[k].position.x *= 1.24; for (const k of ['legL', 'legR']) if (parts[k]) parts[k].position.x *= 1.3;
  }
  if (d.id === 'drwo') { // Dr. Wo: setelan safari krem, topeng perunggu buatan sendiri, kerudung dan jubah hijau
    const pk = M(shade(bajuCol, -.12)), btn = M('#7a5a2e');
    for (const [x, y, z, w, h, rx] of [[-.15, 1.22, .225, .16, .15, 0], [.15, 1.22, .225, .16, .15, 0], [-.17, .9, .34, .17, .16, -.35], [.17, .9, .34, .17, .16, -.35]]) {
      const pc = new THREE.Mesh(geo('sfPocket', () => new THREE.BoxGeometry(1, 1, .025)), pk); pc.scale.set(w, h, 1); pc.position.set(x, y, z); pc.rotation.x = rx; body.add(pc);
      const fl = new THREE.Mesh(geo('sfFlap', () => new THREE.BoxGeometry(1, 1, .03)), M(shade(bajuCol, -.2))); fl.scale.set(w + .02, .05, 1); fl.position.set(x, y + h / 2, z + .012); fl.rotation.x = rx; body.add(fl);
      const b = new THREE.Mesh(geo('sfBtn', () => new THREE.SphereGeometry(.017, 6, 5)), btn); b.position.set(x, y + h / 2 - .03, z + .03); body.add(b); }
    for (const sx of [-1, 1]) { const tab = new THREE.Mesh(geo('sfTab', () => new THREE.BoxGeometry(.2, .03, .09)), pk); tab.position.set(sx * .4, 1.39, 0); tab.rotation.z = sx * -.25; body.add(tab); }
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(geo('sfBtn', () => new THREE.SphereGeometry(.017, 6, 5)), btn); b.position.set(0, 1.32 - i * .13, i < 2 ? .232 : .35 - (i === 3 ? .02 : 0)); body.add(b); }
    const green = M('#2f7d46', { side: THREE.DoubleSide }), greenIn = M('#1d4f2c', { side: THREE.DoubleSide });
    const hood = withOutline(new THREE.Mesh(geo('drwoHood', () => new THREE.SphereGeometry(.46, 22, 14, Math.PI * .78, Math.PI * 1.44, 0, Math.PI * .66)), green), 1.03); hood.position.set(0, .05, -.03); hood.scale.set(1, 1.05, 1.08); parts.head.add(hood);
    const hoodIn = new THREE.Mesh(geo('drwoHoodIn', () => new THREE.SphereGeometry(.44, 22, 14, Math.PI * .8, Math.PI * 1.4, 0, Math.PI * .64)), greenIn); hoodIn.position.copy(hood.position); hoodIn.scale.copy(hood.scale); parts.head.add(hoodIn);
    const cloak = withOutline(new THREE.Mesh(geo('drwoCloak', () => new THREE.CylinderGeometry(.48, .66, 1.25, 20, 1, true, Math.PI * .5, Math.PI)), green), 1.02); cloak.position.set(0, .82, -.04); cloak.scale.set(1.15, 1, 1.25); body.add(cloak); parts.cloak = cloak;
    const clasp = new THREE.Mesh(geo('drwoClasp', () => new THREE.CylinderGeometry(.05, .05, .03, 12).rotateX(Math.PI / 2)), M('#c9a24a', { emissive: '#3a2a00' })); for (const sx of [-1, 1]) { const c = clasp.clone(); c.position.set(sx * .3, 1.4, .15); body.add(c); }
    const bronze = M('#5c636b', { emissive: '#14171a' }) /* topeng besi abu-abu gelap */, dark = M('#120d08'), glow = M('#7dffb0', { emissive: '#2aff8a' });
    const mask = withOutline(new THREE.Mesh(geo('drwoMask', () => { const g = new THREE.SphereGeometry(.375, 22, 16, Math.PI * .05, Math.PI * .9, Math.PI * .18, Math.PI * .66); return g; }), bronze), 1.02); mask.position.set(0, -.01, .02); parts.head.add(mask);
    const brow = new THREE.Mesh(geo('drwoBrow', () => new THREE.TorusGeometry(.2, .025, 6, 18, Math.PI * .7)), bronze); brow.position.set(0, .07, .37); brow.rotation.z = Math.PI * .15; parts.head.add(brow);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(geo('drwoEye', () => new THREE.CircleGeometry(.065, 16)), dark); e.position.set(sx * .12, .07, .378); e.rotation.set(-.17, sx * .33, 0); parts.head.add(e); const g2 = new THREE.Mesh(geo('drwoEyeG', () => new THREE.CircleGeometry(.022, 10)), glow); g2.position.set(sx * .12, .07, .383); g2.rotation.set(-.17, sx * .33, 0); parts.head.add(g2); }
    { const tray = new THREE.Group(), st = M('#c9d2dc'), stD = M('#9aa4ae'); // ompreng besar: nampan baja dengan sekat lauk
      const base = new THREE.Mesh(geo('trayBase', () => new THREE.BoxGeometry(.62, .03, .44)), st); tray.add(base);
      for (const [x, z, w, d2] of [[0, .22, .64, .03], [0, -.22, .64, .03], [.31, 0, .03, .44], [-.31, 0, .03, .44]]) { const rim = new THREE.Mesh(geo('trayRim', () => new THREE.BoxGeometry(1, 1, 1)), st); rim.scale.set(w, .07, d2); rim.position.set(x, .035, z); tray.add(rim); }
      for (const [x, z, w, d2] of [[0, .02, .6, .02], [-.1, -.1, .02, .22], [.1, -.1, .02, .22], [-.05, .12, .02, .18]]) { const dv = new THREE.Mesh(geo('trayRim', () => new THREE.BoxGeometry(1, 1, 1)), stD); dv.scale.set(w, .05, d2); dv.position.set(x, .025, z); tray.add(dv); }
      tray.position.set(0, -.86, .05); tray.rotation.set(Math.PI / 2, 0, 0); parts.armR.add(tray); parts.tray = tray; }
    const chin = new THREE.Mesh(geo('drwoChin', () => new THREE.BoxGeometry(.12, .02, .02)), dark); chin.position.set(0, -.14, .372); parts.head.add(chin);
  }
  jointify(parts, t.lengan === 'panjang' ? shirtSide : skinM, t.celana === 'rok' || t.celana === 'pendek' ? skinM : pantsM);
  if (!opt.noMerge) mergeModel(parts);
  addGear(parts, d);
  return parts;
}
function mergeGeoParts(list) { // gabung beberapa geometri (dengan matriks masing-masing) jadi satu; bawa uv kalau semua punya
  const uv = list.every(([g]) => g.attributes.uv); let nv = 0, ni = 0;
  const gs = list.map(([g0, m]) => { const g = g0.clone(); g.applyMatrix4(m); if (!g.attributes.normal) g.computeVertexNormals(); nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; return g; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), tex = uv ? new Float32Array(nv * 2) : null, idx = new Uint32Array(ni); let o = 0, k = 0;
  for (const g of gs) { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (tex) tex.set(g.attributes.uv.array, o * 2);
    if (g.index) { const I = g.index.array; for (let i = 0; i < I.length; i++) idx[k++] = I[i] + o; } else for (let i = 0; i < c; i++) idx[k++] = i + o; o += c; g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); if (tex) out.setAttribute('uv', new THREE.BufferAttribute(tex, 2)); out.setIndex(new THREE.BufferAttribute(idx, 1)); out.computeBoundingSphere(); return out; }
function addGear(P, d) { // perlengkapan tetap (kunci pas Fatih, tameng-pedang dan helm ksatria Langit): dipasang saat model dibuat, jadi juga tampil di layar pemilihan
  if (!d || !d.tampilan) return;
    if (!P.wrench && d.jurus && d.jurus.some(j => j.jenis === 'rel')) { const w = new THREE.Group(), wm = toon('#c9d1db', { emissive: '#2a3038' }); P.wrM = wm; // kunci pas selalu dibawa Fatih
      const hd = new THREE.Mesh(geo('wrHandle', () => roundBox(.09, .8, .05, .02)), wm); hd.position.y = -.4; w.add(hd);
      for (const sx of [-1, 1]) { const jaw = new THREE.Mesh(geo('wrJaw', () => new THREE.BoxGeometry(.07, .2, .05)), wm); jaw.position.set(sx * .09, -.88, 0); jaw.rotation.z = sx * -.25; w.add(jaw); }
      const ring = new THREE.Mesh(geo('wrRing', () => new THREE.TorusGeometry(.08, .03, 6, 12)), wm); ring.position.y = .02; w.add(ring);
      if (THREE.Sprite) { const gl = glowSprite('#ffd76a', .9); gl.position.y = -.6; gl.visible = false; w.add(gl); P.wrGlow = gl; }
      w.position.set(0, -.66, .08); w.rotation.x = -Math.PI / 2; handAdd(P, w); P.wrench = w; }
    if (!P.kit && d.tampilan.senjata === 'tameng-pedang') { // tameng dan pedang tusuk selalu dipegang
      const gold = pm('kitGold', () => toon('#f2c94c', { emissive: '#3a2a00' })), steel = pm('kitSteel', () => toon('#e9eef5', { emissive: '#22303c' })), wood = pm('kitBlue', () => toon('#3b6fd8'));
      const sw = new THREE.Group(); const blade = new THREE.Mesh(geo('rapierB', () => new THREE.ConeGeometry(.035, 1.15, 6)), steel); blade.position.y = -.62; blade.rotation.x = Math.PI; sw.add(blade);
      const guard = new THREE.Mesh(geo('rapierG', () => new THREE.TorusGeometry(.09, .025, 6, 12)), gold); guard.rotation.y = Math.PI / 2; guard.position.y = -.05; sw.add(guard);
      const grip = new THREE.Mesh(geo('rapierH', () => new THREE.CylinderGeometry(.03, .03, .2, 6)), gold); grip.position.y = .07; sw.add(grip);
      sw.position.set(0, -.66, .05); sw.rotation.x = -Math.PI / 2; handAdd(P, sw);
      const sh = new THREE.Group(); const face = withOutline(new THREE.Mesh(geo('kitShield', () => new THREE.CylinderGeometry(.38, .38, .07, 6)), wood), 1.06); face.rotation.x = Math.PI / 2; sh.add(face);
      const boss = new THREE.Mesh(geo('kitBoss', () => new THREE.SphereGeometry(.11, 10, 8)), gold); boss.position.z = .05; sh.add(boss);
      const rim = new THREE.Mesh(geo('kitRim', () => new THREE.TorusGeometry(.38, .03, 6, 6)), gold); rim.rotation.z = Math.PI / 6; rim.position.z = .02; sh.add(rim);
      sh.position.set(-.08, -.5, .14); sh.rotation.y = -.3; handAdd(P, sh, 'L'); sh.scale.setScalar(1.9); P.kit = { sw, sh, fr: 0, up: 0 }; // tameng selalu besar
    }
    if (!P.helm && d.tampilan.helm === 'ksatria' && P.head) { // helm ksatria
      const steel = pm('helmSteel', () => toon('#cdd6e0', { emissive: '#1e2833' })), gold = pm('kitGold', () => toon('#f2c94c', { emissive: '#3a2a00' })), dark = pm('helmDark', () => new THREE.MeshBasicMaterial({ color: '#1a1f26' })), red = pm('helmPlume', () => toon('#d8433b'));
      const h = new THREE.Group(); const dome = withOutline(new THREE.Mesh(geo('helmDome', () => new THREE.SphereGeometry(.4, 18, 12, 0, Math.PI * 2, 0, Math.PI * .5)), steel), 1.04); dome.position.y = .1; h.add(dome);
      const brim = new THREE.Mesh(geo('helmBrim', () => new THREE.TorusGeometry(.38, .035, 6, 20)), gold); brim.rotation.x = Math.PI / 2; brim.position.y = .1; h.add(brim);
      const ridge = new THREE.Mesh(geo('helmRidge', () => new THREE.BoxGeometry(.05, .08, .8)), gold); ridge.position.y = .47; h.add(ridge);
      const plume = new THREE.Mesh(geo('helmPlume', () => new THREE.BoxGeometry(.07, .26, .6)), red); plume.position.set(0, .6, -.08); h.add(plume);
      for (const sx of [-1, 1]) { const cheek = new THREE.Mesh(geo('helmCheek', () => new THREE.BoxGeometry(.06, .34, .22)), steel); cheek.position.set(sx * .35, -.12, .08); h.add(cheek); }
      const slit = new THREE.Mesh(geo('helmSlit', () => new THREE.BoxGeometry(.4, .04, .02)), dark); slit.position.set(0, .2, .37); slit.visible = false; h.add(slit);
      P.head.add(h); P.helm = h;
    }
}
function mergeModel(P) { // jagoan lebih ringan: di tiap sendi, potongan diam yang bahannya sama digabung jadi satu (tampilan sama, gambar per frame jauh lebih sedikit)
  const keep = new Set(), add = v => { if (v && v.isObject3D) keep.add(v); };
  for (const k in P) { const v = P[k]; if (!v) continue; if (v.isObject3D) keep.add(v); else if (Array.isArray(v)) v.forEach(add); else if (typeof v === 'object' && !v.isMaterial && !v.isTexture) for (const k2 in v) { const w = v[k2]; if (w && w.isObject3D) keep.add(w); else if (Array.isArray(w)) w.forEach(add); } }
  const nodes = []; P.root.traverse(o => { if (!o.isMesh) nodes.push(o); }); let saved = 0;
  for (const N of nodes) { const groups = new Map();
    for (const C of N.children) { if (!C.isMesh || C.isSkinnedMesh || keep.has(C) || !C.visible || Array.isArray(C.material) || C.material === OUTLINE || !C.geometry || C.geometry.morphAttributes && Object.keys(C.geometry.morphAttributes).length) continue;
      if (C.children.some(q => !q.isMesh || q.material !== OUTLINE || q.children.length || keep.has(q))) continue;
      if (!groups.has(C.material)) groups.set(C.material, []); groups.get(C.material).push(C); }
    for (const [mat, list] of groups) { if (list.length < 2) continue; if (mat.map && !list.every(C => C.geometry.attributes.uv)) continue;
      const main = [], outl = []; for (const C of list) { C.updateMatrix(); main.push([C.geometry, C.matrix]); for (const q of C.children) { q.updateMatrix(); outl.push([q.geometry, C.matrix.clone().multiply(q.matrix)]); } }
      const mg = mergeGeoParts(main), mm = new THREE.Mesh(mg, mat); P.own.push(mg); N.add(mm);
      if (outl.length) { const og = mergeGeoParts(outl), om = new THREE.Mesh(og, OUTLINE); P.own.push(og); N.add(om); }
      for (const C of list) N.remove(C); saved += list.length * 2 - 2; } }
  P.merged = saved; }
const ELB = .32, KNEE = .37;
function jointify(parts, elbM, kneeM) { // sikut dan lutut: bagian bawah tangan dan kaki dipindah ke sendi yang bisa ditekuk
  for (const s of ['R', 'L']) {
    const a = parts['arm' + s], l = parts['leg' + s];
    if (a) { const e = new THREE.Group(); e.position.y = -ELB; for (const o of [...a.children]) if (o.position.y < -.3) { a.remove(o); o.position.y += ELB; e.add(o); } const b = withOutline(new THREE.Mesh(geo('elbowBall', () => new THREE.SphereGeometry(.086, 10, 8)), elbM)); e.add(b); a.add(e); parts['elb' + s] = e; }
    if (l) { const k = new THREE.Group(); k.position.y = -KNEE; for (const o of [...l.children]) if (o.position.y < -.38) { l.remove(o); o.position.y += KNEE; k.add(o); } const b = withOutline(new THREE.Mesh(geo('kneeBall', () => new THREE.SphereGeometry(.108, 10, 8)), kneeM)); k.add(b); l.add(k); parts['knee' + s] = k; }
  }
}
const shV = new THREE.Vector3(), shQ = new THREE.Quaternion(), shQ2 = new THREE.Quaternion(), shQ3 = new THREE.Quaternion(), AX_X = new THREE.Vector3(1, 0, 0), AX_Y = new THREE.Vector3(0, 1, 0);
function shieldFront(P, fr = 0, up = 0) { // tameng besar selalu di depan-kiri badan (bawaan), didorong tegak ke depan saat menameng (fr), atau diangkat mendatar ke atas saat menghantam (up)
  const sh = P.kit.sh, par = sh.parent; if (!par) return; fr = Math.max(0, Math.min(1, fr)); up = Math.max(0, Math.min(1, up));
  P.root.updateWorldMatrix(true, true); const x = -.48 + .42 * fr, y = 1.0 + .08 * fr, z = .32 + .63 * fr; shV.set(x + (-.06 - x) * up, y + (2.43 - y) * up, z + (.6 - z) * up); P.root.localToWorld(shV); par.worldToLocal(shV); sh.position.copy(shV);
  par.getWorldQuaternion(shQ).invert(); P.root.getWorldQuaternion(shQ2); shQ2.multiply(shQ3.setFromAxisAngle(AX_Y, -.75 * (1 - fr) * (1 - up))); if (up > 0) shQ2.multiply(shQ3.setFromAxisAngle(AX_X, -Math.PI / 2 * up)); sh.quaternion.copy(shQ.multiply(shQ2)); }
function handAdd(P, o, s = 'R') { const e = P['elb' + s]; if (e) { o.position.y += ELB; e.add(o); } else P['arm' + s].add(o); } // benda yang dipegang ikut lengan bawah
function buildWaterBody(P) { // Aqua: badan air bening biru dengan arus air yang terus berputar mengelilinginya
  for (const m of P.mats) { m.transparent = true; m.opacity = m === P.faceMat ? .95 : .72; }
  const g = new THREE.Group(), sm = new THREE.MeshBasicMaterial({ color: '#c9f2ff', transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }); P.mats.push(sm);
  for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, a = u * Math.PI * 3 + k * 2.1, r = .42 + Math.sin(u * 6 + k) * .05; pts.push(new THREE.Vector3(Math.cos(a) * r, .15 + u * 1.85, Math.sin(a) * r)); }
    const tube = new THREE.Mesh(geo('aquaStream' + k, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .028, 5, false)), sm); g.add(tube); }
  P.body.add(g); P.waterFx = g;
  // tanpa kaki: dari pinggang ke bawah tubuhnya pusaran air yang mengalir sampai ke tanah
  P.legL.visible = false; P.legR.visible = false;
  const flowT = canvasTex('aquaFlow', 64, 128, (c, w, h) => { c.fillStyle = '#3fa9f5'; c.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) { c.strokeStyle = i % 3 ? 'rgba(190,240,255,.55)' : 'rgba(255,255,255,.85)'; c.lineWidth = 2 + (i % 3); c.beginPath(); const x = (i * 23) % w; c.moveTo(x, 0); c.bezierCurveTo(x + 10, h * .33, x - 10, h * .66, x, h); c.stroke(); } });
  const tex = flowT.clone(); tex.needsUpdate = true; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 1);
  const cm = new THREE.MeshBasicMaterial({ map: tex, color: '#9fdcff', transparent: true, opacity: .74, side: THREE.DoubleSide, depthWrite: false }); P.mats.push(cm);
  const col = new THREE.Mesh(geo('aquaCol', () => new THREE.LatheGeometry([[.62, 0], [.5, .04], [.36, .12], [.27, .3], [.25, .5], [.29, .7], [.33, .86], [.31, .92]].map(([r, y]) => new THREE.Vector2(r, y)), 28)), cm);
  const core = new THREE.Mesh(geo('aquaCore', () => new THREE.CylinderGeometry(.15, .25, .88, 14, 1, true).translate(0, .44, 0)), new THREE.MeshBasicMaterial({ color: '#e6f8ff', transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false })); P.mats.push(core.material);
  const foam = new THREE.Mesh(geo('aquaFoam', () => new THREE.TorusGeometry(.56, .055, 6, 28).rotateX(Math.PI / 2)), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .7, depthWrite: false })); foam.position.y = .03; P.mats.push(foam.material);
  const pool = new THREE.Mesh(geo('aquaPool', () => new THREE.CircleGeometry(.85, 28).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: '#3fa9f5', transparent: true, opacity: .4, depthWrite: false })); pool.position.y = .02; P.mats.push(pool.material);
  const lower = new THREE.Group(); lower.add(col, core, foam, pool); P.root.add(lower); P.waterLower = lower; P.waterTex = tex; P.waterFoam = foam;
}
function buildLongStaff(P, M) { // tongkat kayu panjang pengembara: batang berbonggol, ujung melengkung memegang kristal cahaya
  const wood = M('#6b4a2b'), dark = M('#4a3019'), cry = new THREE.MeshBasicMaterial({ color: '#fff4d2' }); P.mats.push(cry);
  const st = new THREE.Group();
  const shaft = withOutline(new THREE.Mesh(geo('lsShaft', () => new THREE.CylinderGeometry(.035, .045, 2.3, 8)), wood), 1.1); shaft.position.y = .35; st.add(shaft);
  for (const [y, x] of [[-.45, .02], [.15, -.02], [.85, .02]]) { const k = new THREE.Mesh(geo('lsKnot', () => new THREE.SphereGeometry(.052, 8, 6)), dark); k.position.set(x, y, .01); k.scale.set(1, 1.5, 1); st.add(k); }
  const curl = withOutline(new THREE.Mesh(geo('lsCurl', () => new THREE.TorusGeometry(.14, .034, 6, 16, Math.PI * 1.55)), wood), 1.08); curl.position.set(0, 1.62, 0); curl.rotation.z = -Math.PI * .28; st.add(curl);
  const gem = new THREE.Mesh(geo('lsGem', () => new THREE.OctahedronGeometry(.1, 0)), cry); gem.position.set(0, 1.62, 0); gem.scale.set(1, 1.45, 1); st.add(gem);
  if (typeof glowSprite === 'function' && THREE.Sprite) { try { const gs = glowSprite('#ffe9a8', .7); gs.position.copy(gem.position); st.add(gs); } catch (e) { } }
  const tip = new THREE.Object3D(); tip.position.set(0, 1.62, 0); st.add(tip);
  st.position.set(0, -.64, .07); handAdd(P, st); P.longStaff = st; P.staffTip = tip;
}
function buildCamel(P, M) { // onta berpunuk satu dengan kain pelana; penunggang duduk di atas punuk
  const fur = M('#c99f68'), furD = M('#a57c4c'), snoutM = M('#b8905e'), hoof = M('#4d3a28'), eyeM = M('#17120d'), gold = M('#f2c94c'), red = M('#c0392b');
  const kainT = canvasTex('ontaKain', 64, 64, (c, w, h) => { c.fillStyle = '#c0392b'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2c94c'; for (let y = 4; y < h; y += 16) c.fillRect(0, y, w, 3); c.fillStyle = '#1f6f8b'; for (let x = 0; x < w; x += 16) for (let y = 12; y < h; y += 16) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5, y - 4); c.lineTo(x + 10, y); c.lineTo(x + 5, y + 4); c.fill(); } });
  const kain = M(0xffffff, { map: kainT, side: THREE.DoubleSide });
  const g = new THREE.Group(); g.scale.setScalar(1.0); P.root.add(g);
  const sph = geo('camelSph', () => new THREE.SphereGeometry(1, 22, 16));
  const put = (mat, x, y, z, sx, sy, sz, ol, parent = g, gm = sph) => { let m = new THREE.Mesh(gm, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); if (ol) m = withOutline(m, ol); parent.add(m); return m; };
  put(fur, 0, 1.32, -.08, .6, .52, 1.02, 1.04);          // badan
  put(fur, 0, 1.3, .62, .5, .52, .5, 1.04);              // dada
  put(fur, 0, 1.72, -.1, .44, .42, .54, 1.04);          // punuk
  const pad = new THREE.Mesh(geo('camelPad', () => new THREE.SphereGeometry(1, 22, 10, 0, Math.PI * 2, 0, Math.PI * .5)), kain); pad.position.set(0, 1.55, -.1); pad.scale.set(.6, .64, .7); g.add(pad); // kain pelana menutupi punuk
  const trim = new THREE.Mesh(geo('camelTrim', () => new THREE.TorusGeometry(1, .04, 6, 32)), gold); trim.rotation.x = Math.PI / 2; trim.position.set(0, 1.56, -.1); trim.scale.set(.6, .7, 1); g.add(trim);
  for (let k = 0; k < 8; k++) { const an = k / 8 * Math.PI * 2, tz = new THREE.Mesh(geo('camelTassel', () => new THREE.ConeGeometry(.04, .16, 6)), k % 2 ? gold : red); tz.rotation.x = Math.PI; tz.position.set(Math.sin(an) * .61, 1.48, -.1 + Math.cos(an) * .71); g.add(tz); }
  const seatM = withOutline(new THREE.Mesh(geo('camelSeat', () => roundBox(.42, .1, .5, .04)), M('#6b3a1f')), 1.05); seatM.position.set(0, 2.14, -.1); g.add(seatM);
  // leher melengkung dan kepala
  const neckPts = [[0, 1.45, .85], [0, 1.42, 1.15], [0, 1.62, 1.42], [0, 1.97, 1.55], [0, 2.22, 1.6]].map(q => new THREE.Vector3(...q));
  const neck = new THREE.Mesh(geo('camelNeck', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(neckPts), 24, .16, 10, false)), fur); g.add(neck);
  put(fur, 0, 1.45, .88, .27, .3, .27, 0);               // pangkal leher
  const head = new THREE.Group(); head.position.set(0, 2.27, 1.66); head.scale.setScalar(1.15); head.rotation.x = .12; g.add(head);
  put(fur, 0, 0, 0, .17, .16, .25, 1.06, head);           // tempurung
  put(snoutM, 0, -.06, .25, .13, .12, .17, 1.06, head);   // moncong
  put(snoutM, 0, -.15, .2, .1, .045, .14, 0, head);       // bibir bawah
  for (const sx of [-1, 1]) {
    put(eyeM, sx * .045, -.02, .41, .022, .016, .012, 0, head);  // lubang hidung
    put(eyeM, sx * .135, .05, .07, .035, .04, .035, 0, head);    // mata
    const lid = put(furD, sx * .138, .075, .07, .045, .03, .045, 0, head); lid.rotation.z = sx * .2; // kelopak mata yang mengantuk
    const ear = new THREE.Mesh(geo('camelEar', () => new THREE.ConeGeometry(.045, .12, 8)), fur); ear.position.set(sx * .11, .15, -.12); ear.rotation.z = -sx * .6; head.add(ear);
  }
  const halter = new THREE.Mesh(geo('camelHalter', () => new THREE.TorusGeometry(.15, .022, 6, 18)), red); halter.position.set(0, -.04, .2); head.add(halter);
  // kaki panjang berlutut bonggol, telapak lebar
  const legs = [];
  for (const [x, z, back] of [[-.3, .62, 0], [.3, .62, 0], [-.3, -.75, 1], [.3, -.75, 1]]) {
    const hip = new THREE.Group(); hip.position.set(x, 1.12, z); g.add(hip);
    const th = withOutline(new THREE.Mesh(geo(back ? 'camelThB' : 'camelThF', () => new THREE.CylinderGeometry(back ? .19 : .15, .095, .58, 10)), fur), 1.05); th.position.y = -.29; hip.add(th);
    const knee = new THREE.Group(); knee.position.y = -.58; hip.add(knee);
    const kb = new THREE.Mesh(sph, furD); kb.scale.setScalar(.105); knee.add(kb);
    const sh = withOutline(new THREE.Mesh(geo('camelShin', () => new THREE.CylinderGeometry(.075, .065, .46, 8)), fur), 1.05); sh.position.y = -.23; knee.add(sh);
    const ft = withOutline(new THREE.Mesh(geo('camelFoot', () => new THREE.CylinderGeometry(.13, .15, .08, 12)), hoof), 1.04); ft.position.set(0, -.5, .03); ft.scale.z = 1.25; knee.add(ft);
    hip.userData.knee = knee; legs.push(hip);
  }
  const tail = new THREE.Group(); tail.position.set(0, 1.45, -1.08); tail.rotation.x = -.35; g.add(tail);
  const tl = new THREE.Mesh(geo('camelTail', () => new THREE.CylinderGeometry(.03, .02, .5, 6)), fur); tl.position.y = -.25; tail.add(tl);
  put(furD, 0, -.52, 0, .05, .1, .05, 0, tail);
  // penunggang duduk di pelana
  const seat = new THREE.Group(); seat.position.y = SEAT_Y; P.root.remove(P.body); seat.add(P.body); P.root.add(seat);
  P.aura.position.y += SEAT_Y * .55; P.aura.scale.set(1.5, 2.1, 2.1);
  P.mount = { g, legs, head, tail }; P.seat = seat; P.seatY = SEAT_Y;
}
function buildHair(head, t, hairM, parts, box) {
  if (box || t.rambut === 'botak') return;
  const own = g => { parts.own.push(g); return g; };
  const cap = (k = 1.07, th = .5, tilt = -.35) => { const m = new THREE.Mesh(own(new THREE.SphereGeometry(.34 * k, 24, 14, 0, Math.PI * 2, 0, Math.PI * th)), hairM); m.rotation.x = tilt; head.add(withOutline(m, 1.03)); return m; };
  const r = t.rambut;
  if (r === 'pendek') cap(1.07, .46, -.4);
  else if (r === 'mangkuk') { // potongan mangkuk: poni tebal sampai alis, samping menutupi telinga
    cap(1.17, .42, .05);
    const side = withOutline(new THREE.Mesh(own(new THREE.SphereGeometry(.34 * 1.15, 28, 12, Math.PI * .78, Math.PI * 1.44, Math.PI * .3, Math.PI * .3)), hairM), 1.03); head.add(side);
    const R0 = .34 * 1.16 * Math.sin(Math.PI * .43), y0 = .34 * 1.16 * Math.cos(Math.PI * .43) - .01;
    const rim = new THREE.Mesh(own(new THREE.TorusGeometry(R0, .05, 8, 32, Math.PI * .78)), hairM); rim.rotation.set(Math.PI / 2, 0, Math.PI * .11); rim.position.y = y0; rim.scale.z = .7; head.add(rim);
    head.children.forEach(o => { if (o.geometry && o.geometry === GEO.ear) o.visible = false; });
  }
  else if (r === 'gondrong') { // rambut sebahu acak-acakan, menutupi telinga, poni miring
    cap(1.1, .47, -.5);
    const back = withOutline(new THREE.Mesh(own(new THREE.SphereGeometry(.37, 20, 14, Math.PI * .92, Math.PI * 1.16, Math.PI * .2, Math.PI * .58)), hairM), 1.03); head.add(back);
    const lg = geo('lock', () => new THREE.ConeGeometry(.085, .3, 6)), fr = geo('fringe2', () => new THREE.ConeGeometry(.075, .2, 6));
    const locks = [[-.33, -.08, -.02, 3.0, -.15], [.33, -.08, -.02, 3.0, .15], [-.3, -.14, -.16, 2.85, -.25], [.3, -.14, -.16, 2.85, .25], [-.15, -.16, -.31, 2.75, -.1], [.15, -.16, -.31, 2.75, .1], [0, -.14, -.35, 2.7, 0], [-.34, .02, .12, 2.95, -.2], [.34, .02, .12, 2.95, .2]];
    for (const q of locks) { const m = withOutline(new THREE.Mesh(lg, hairM), 1.08); m.position.set(q[0], q[1], q[2]); m.rotation.set(q[3], 0, q[4]); head.add(m); }
    const fringe = [[-.2, .2, .26, 2.45, -.55], [-.07, .23, .29, 2.4, -.35], [.07, .23, .29, 2.45, -.15], [.2, .2, .25, 2.5, .25]];
    for (const q of fringe) { const m = withOutline(new THREE.Mesh(fr, hairM), 1.08); m.position.set(q[0], q[1], q[2]); m.rotation.set(q[3], 0, q[4]); head.add(m); }
  }
  else if (r === 'jabrik') {
    cap(1.06, .44, -.45);
    const cg = geo('spike', () => new THREE.ConeGeometry(.1, .3, 6));
    const sp = [[0, .36, .05, -.2, 0], [-.15, .32, .0, -.5, .5], [.15, .32, .0, -.5, -.5], [-.08, .3, -.17, -1.1, .3], [.1, .3, -.17, -1.1, -.3], [0, .25, -.27, -1.5, 0], [-.24, .22, -.1, -.9, 1], [.24, .22, -.1, -.9, -1], [0, .33, .18, .3, 0]];
    for (const q of sp) { const s = withOutline(new THREE.Mesh(cg, hairM), 1.08); s.position.set(q[0], q[1], q[2]); s.rotation.set(q[3], 0, q[4]); head.add(s); }
  }
  else if (r === 'poni') { cap(1.07, .48, -.2); const f = new THREE.Mesh(geo('fringe', () => new THREE.BoxGeometry(.5, .12, .1)), hairM); f.position.set(0, .2, .27); f.rotation.x = .4; head.add(f); }
  else if (r === 'panjang') { // rambut panjang lurus sampai punggung, dua helai jatuh ke depan bahu, poni samping
    cap(1.08, .5, -.3);
    const back = withOutline(new THREE.Mesh(geo('longBack', () => { const g = roundBox(.66, 1.05, .16, .07); g.translate(0, -.45, 0); return g; }), hairM), 1.03); back.position.set(0, .02, -.25); back.rotation.x = .08; head.add(back);
    for (const sx of [-1, 1]) {
      const side = withOutline(new THREE.Mesh(geo('longSide', () => { const g = roundBox(.13, .85, .16, .06); g.translate(0, -.36, 0); return g; }), hairM), 1.04); side.position.set(sx * .3, .02, .04); side.rotation.z = sx * .05; head.add(side);
    }
    const sweep = withOutline(new THREE.Mesh(geo('sweep', () => new THREE.SphereGeometry(.2, 14, 10, 0, Math.PI, 0, Math.PI / 2)), hairM), 1.04); sweep.scale.set(1.5, .55, .6); sweep.position.set(-.05, .25, .19); sweep.rotation.set(.35, 0, .25); head.add(sweep);
  }
  else if (r === 'kuncir') { cap(1.07, .48, -.35); const p = withOutline(new THREE.Mesh(geo('pony', () => new THREE.SphereGeometry(.14, 12, 10)), hairM)); p.position.set(0, .1, -.42); head.add(p); }
  else if (r === 'keriting') { for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; const s = new THREE.Mesh(geo('curl', () => new THREE.SphereGeometry(.12, 10, 8)), hairM); s.position.set(Math.sin(a) * .28, .2 + Math.cos(a * 2) * .04, Math.cos(a) * .26 - .04); head.add(s); } cap(1.0, .38, -.2); }
  else if (r === 'hijab') {
    const h = new THREE.Mesh(own(new THREE.SphereGeometry(.4, 24, 16, Math.PI * .72, Math.PI * 1.56, 0, Math.PI * .8)), hairM); head.add(withOutline(h, 1.02));
    const drape = new THREE.Mesh(geo('drape', () => new THREE.CylinderGeometry(.3, .42, .45, 16, 1, true)), hairM); drape.position.y = -.38; head.add(drape);
  }
}
function setFace(P, e) { if (P.curFace === e) return; P.curFace = e; P.faceMat.map = P.faces[e]; P.faceMat.needsUpdate = true; }
function setSuper(P, on) {
  if (P.isSuper === on) return; P.isSuper = on;
  P.shirtSide.map = on ? P.supTex[0] : P.normTex[0]; P.shirtFront.map = on ? P.supTex[1] : P.normTex[1];
  P.shirtSide.needsUpdate = P.shirtFront.needsUpdate = true; P.aura.visible = on;
}
/* sudut gaya 2D: 0 = lurus ke depan, PI/2 = ke bawah, -PI/2 = ke atas */
const _spV = new THREE.Vector3();
function poseSprite(P, p) {
  const Q = P.sprite, S = Q.S, now = performance.now() / 1000;
  // hadap kiri atau kanan layar menurut arah hadap jagoan dibanding kamera
  if (P.root.parent) { _spV.set(Math.sin(P.root.rotation.y), 0, Math.cos(P.root.rotation.y)); const cr = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0); const d = _spV.x * cr.x + _spV.z * cr.z; if (d > .15) Q.flip = 1; else if (d < -.15) Q.flip = -1; }
  const run = Math.abs(p.legF || 0) > .15, atk = (p.armF || 0) < -.3 || (p.armF || 0) > 1.9;
  const breathe = run ? 0 : Math.sin(now * 3.2) * .025;
  const hop = run ? Math.abs(Math.sin((p.legF || 0) * 2.4)) * .1 : 0;
  Q.sp.position.y = .02 + (p.bob || 0) * .6 + hop;
  Q.sp.scale.set(S.h * S.aspect * Q.flip * S.face * (1 - breathe * .5), S.h * (p.squash || 1) * (1 + breathe), 1);
  Q.mat.rotation = -Q.flip * S.face * ((p.tilt || 0) * .6 + (run ? .07 : 0) + (atk ? .16 : 0));
  Q.sp.position.x = 0;
}
function applyPose(P, p) {
  if (P.sprite) poseSprite(P, p);
  P.armR.rotation.x = p.armF - Math.PI / 2; P.armL.rotation.x = p.armB - Math.PI / 2;
  P.armR.rotation.z = p.spreadF ?? .12; P.armL.rotation.z = -(p.spreadB ?? .12);
  P.legR.rotation.x = -p.legF; P.legL.rotation.x = -p.legB; P.legR.rotation.z = p.legSpread || 0; P.legL.rotation.z = -(p.legSpread || 0); // kaki terbuka ke samping
  if (P.elbR) { P.elbR.rotation.x = -(p.elbF ?? .12); P.elbL.rotation.x = -(p.elbB ?? .12); } // sikut hanya menekuk bila pose memintanya; selain itu hampir lurus
  if (P.kneeR) { P.kneeR.rotation.x = p.kneeF ?? .06 + Math.max(0, -(p.legF || 0)) * 1.15; P.kneeL.rotation.x = p.kneeB ?? .06 + Math.max(0, -(p.legB || 0)) * 1.15; } // lutut menekuk saat kaki terayun ke belakang
  if (P.kunai) P.kunai.visible = p.kunai !== false; // kunai Cyo selalu dipegang
  if (P.godam) { P.godam.visible = !!p.godam; if (p.godam) P.godam.scale.setScalar(Math.max(.05, p.godam)); }
  if (P.wings) for (const w of P.wings) w.rotation.y = w.userData.base + w.userData.side * Math.sin((p.t || 0) * .1) * .22; // sayap mengepak pelan
  P.body.rotation.x = p.tilt || 0; P.body.rotation.y = p.twist || 0; P.body.position.y = p.bob || 0; P.body.scale.y = p.squash || 1;
  setFace(P, p.face || 'normal');
  if (P.ballHand) {
    const dr = p.dribble != null; P.ballDrib.visible = dr; P.ballHand.visible = !dr && !p.noBall;
    if (dr) { const h = p.dribH != null ? p.dribH : Math.abs(Math.sin(p.dribble * Math.PI)); P.ballDrib.position.set(p.dribX != null ? p.dribX : .42, .17 + h * .72 - (p.bob || 0), .36 + (p.dribZ || 0)); P.ballDrib.rotation.x += .2; }
  }
  if (P.tipMat) { const c = (p.t >> 4) % 2 ? '#ff4d4d' : '#ffcc33'; P.tipMat.color.set(c); P.tipMat.emissive.set(c); }
  if (P.longStaff) P.longStaff.rotation.x = -P.armR.rotation.x - (P.elbR && P.longStaff.parent === P.elbR ? P.elbR.rotation.x : 0) + (p.staffLean ?? .1); // tongkat tetap tegak, condong menurut gerakan
  if (P.mount) { // duduk mengangkang di pelana; onta berjalan "pace": kaki kiri depan dan kiri belakang melangkah bersamaan
    const Mo = P.mount, sw = clamp(p.legF || 0, -1, 1) * .7;
    P.legR.rotation.set(-.45, 0, .8); P.legL.rotation.set(-.45, 0, -.8); if (P.kneeR) { P.kneeR.rotation.x = P.kneeL.rotation.x = .9; } // lutut menekuk di pelana
    Mo.legs.forEach((l, k) => { const a = k % 2 ? -sw : sw; l.rotation.x = a; l.userData.knee.rotation.x = Math.max(0, -a) * 1.3; });
    const st = p.stomp, lift = st == null ? 0 : st < 14 ? st / 14 : st < 18 ? 1 - (st - 14) / 4 : 0; // Restu Gesit: kaki depan terangkat lalu menghentak tanah
    if (lift > 0) for (const k of [0, 1]) { Mo.legs[k].rotation.x = -1.15 * lift; Mo.legs[k].userData.knee.rotation.x = 1.4 * lift; }
    Mo.g.rotation.x = -.2 * lift;
    Mo.g.position.y = Math.abs(sw) * .05 + lift * .2; Mo.head.rotation.x = .12 + sw * .1; Mo.tail.rotation.z = Math.sin((p.t || 0) * .07) * .25;
    if (P.seat) { P.seat.position.y = SEAT_Y + Math.abs(sw) * .05 + lift * .35; P.seat.rotation.x = -.2 * lift; } // penunggang ikut terangkat bersama onta
  }
  if (P.kit) shieldFront(P, P.kit.fr, P.kit.up); // tameng besar mengikuti lengan dan arah badan
}
function setGhost(P, on) { // setengah tembus pandang untuk diri sendiri dan teman setim saat menghilang
  if (!!P.ghost === on) return; P.ghost = on;
  for (const m of P.mats) { if (m.userData.op0 == null) { m.userData.op0 = m.opacity; m.userData.tr0 = m.transparent; } m.transparent = on ? true : m.userData.tr0; m.opacity = on ? .3 : m.userData.op0; m.needsUpdate = true; }
  P.root.traverse(o => { if (o.material === OUTLINE) o.visible = !on; });
}
function disposeModel(P) { P.own.forEach(g => g.dispose()); P.mats.forEach(m => m.dispose()); }

/* ================= RENDERER, ARENA ================= */
const cv = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 16 / 9, .1, 400);
camera.position.set(0, 9, 16); camera.lookAt(0, 1, 0);
function addLights(sc) {
  const hl = new THREE.HemisphereLight(0xfff0d8, 0x5a3a6a, 1.4); sc.add(hl);
  const dl = new THREE.DirectionalLight(0xffe2b8, 1.8); dl.position.set(6, 14, 8); sc.add(dl);
  return { hl, dl };
}
const LIGHTS = addLights(scene);
function setLights(sky, ground, hi, dir, di) { LIGHTS.hl.color.set(sky); LIGHTS.hl.groundColor.set(ground); LIGHTS.hl.intensity = hi; LIGHTS.dl.color.set(dir); LIGHTS.dl.intensity = di; }

/* ---- arena: daftar map ---- */
const STAGES = {
  rusuh: { // Arena Rusuh: panggung tampak samping, gerak cuma kiri-kanan dan lompat
    nama: 'Panggung Rusuh', ket: 'tampak samping', timer: 180, follow: false, side: true, ice: [],
    bounds: { x1: -13, x2: 13, z1: -1.5, z2: 1.5 }, respawn: [0, 8, 0],
    spawns: [[-9, 0], [9, 0], [-3.5, 0], [3.5, 0]],
    solids: [
      { x1: -13, x2: 13, z1: -3, z2: 3, top: 0, bottom: -4 },
      { x1: -15, x2: -13, z1: -3, z2: 3, top: 16, bottom: -4, wall: true },
      { x1: 13, x2: 15, z1: -3, z2: 3, top: 16, bottom: -4, wall: true }
    ],
    oneway: [{ x1: -9.5, x2: -4.5, z1: -1.6, z2: 1.6, top: 2.8 }, { x1: 4.5, x2: 9.5, z1: -1.6, z2: 1.6, top: 2.8 }, { x1: -2.6, x2: 2.6, z1: -1.6, z2: 1.6, top: 5.3 }]
  },
  gudang: {
    nama: 'Atap Gudang', ket: 'kecil, cepat rame', timer: 150, follow: false, ice: [],
    bounds: { x1: -10, x2: 10, z1: -6.5, z2: 6.5 }, respawn: [0, 7, 0],
    spawns: [[-4.5, 2], [4.5, 2], [-3.5, -1], [3.5, -1]],
    solids: [
      { x1: -10, x2: 10, z1: -6.5, z2: 6.5, top: 0, bottom: -4 },
      { x1: -8.4, x2: -5, z1: -5.6, z2: -2.6, top: 1.5, bottom: -1 },
      { x1: 5, x2: 8.4, z1: -5.6, z2: -2.6, top: 1.5, bottom: -1 },
      { x1: -9.6, x2: -8.4, z1: 4.4, z2: 5.8, top: 1.1, bottom: -1 },
      { x1: 8.2, x2: 9.6, z1: 4.0, z2: 5.6, top: .8, bottom: -1 }
    ],
    oneway: [{ x1: -2, x2: 2, z1: -5.2, z2: -2.4, top: 3.1 }]
  },
  salju: {
    nama: 'Lembah Salju', ket: 'luas, ada danau es licin', timer: 210, follow: true,
    bounds: { x1: -24, x2: 24, z1: -16, z2: 16 }, respawn: [0, 8, 6],
    spawns: [[-14, 7], [14, 7], [-5, -1], [9, 0]],
    ice: [{ x1: -6, x2: 8, z1: 2.5, z2: 10.5 }],
    solids: [
      { x1: -24, x2: 24, z1: -16, z2: 16, top: 0, bottom: -6 },            // dataran salju
      { x1: -19, x2: -9, z1: -15, z2: -7.5, top: 3.6, bottom: -1, kind: 'kabin' },
      { x1: -9, x2: -7.4, z1: -9.2, z2: -7.6, top: 1.2, bottom: -1, kind: 'es' },
      { x1: -7.4, x2: -5.8, z1: -10.8, z2: -9.2, top: 2.4, bottom: -1, kind: 'es' },
      { x1: 2, x2: 6, z1: -12.5, z2: -8.5, top: 2, bottom: -1, kind: 'es' },
      { x1: 2.8, x2: 5.2, z1: -11.7, z2: -9.3, top: 4, bottom: 2, kind: 'es' },
      { x1: 12, x2: 23, z1: -15, z2: -4, top: 1.2, bottom: -1, kind: 'bukit' },
      { x1: 14.5, x2: 23, z1: -15, z2: -7, top: 2.4, bottom: -1, kind: 'bukit' },
      { x1: 17.5, x2: 23, z1: -15, z2: -10, top: 3.6, bottom: -1, kind: 'bukit' },
      { x1: 8.4, x2: 9.8, z1: -3, z2: -1.6, top: 1.4, bottom: -1, kind: 'es' },
      { x1: -12.8, x2: -11.6, z1: 1.4, z2: 2.6, top: 1, bottom: -1, kind: 'es' },
      ...[[-20, 6], [-14, 12.5], [20, 10], [11, 13], [-3, 13.5], [22, 1], [-22, -3], [-9, 6], [16, -1]].map(([x, z]) => ({ x1: x - .35, x2: x + .35, z1: z - .35, z2: z + .35, top: 6.5, bottom: -1, kind: 'pohon' }))
    ],
    oneway: [{ x1: -2, x2: 2, z1: -6.5, z2: -3.5, top: 4.5 }, { x1: -14, x2: -10.5, z1: -4, z2: -1.5, top: 2.8 }]
  },
  hutan: {
    nama: 'Hutan Air Terjun', ket: 'hutan luas dibelah sungai, sampai 8 pemain (4 lawan 4)', timer: 240, follow: true, maxP: 8, forest: true,
    bounds: { x1: -30, x2: 30, z1: -24, z2: 20 }, respawn: [-10, 8, 4],
    spawns: [[-20, 11], [20, 8], [-22, -1], [24, -4], [-12, 15], [12, 15], [-10, -2], [10, -2]],
    ice: [], water: [{ x1: -3, x2: 3, z1: -14, z2: 20 }, { x1: 9, x2: 16, z1: 3, z2: 9, pond: true }, { x1: 20, x2: 27, z1: -14, z2: -8, pond: true }],
    itemZone: { x1: -12, x2: 12, z1: -23.5, z2: -12.5, p: .65 }, // item lebih sering jatuh di tangga air terjun
    solids: [
      { x1: -30, x2: 30, z1: -24, z2: 20, top: 0, bottom: -6 },               // tanah hutan
      { x1: -14, x2: -3, z1: -24, z2: -12, top: 1.8, bottom: -1, kind: 'tebing' },
      { x1: -14, x2: -3, z1: -24, z2: -16, top: 3.6, bottom: 1, kind: 'tebing' },
      { x1: -14, x2: -3, z1: -24, z2: -20, top: 5.4, bottom: 3, kind: 'tebing' },
      { x1: 3, x2: 14, z1: -24, z2: -12, top: 1.8, bottom: -1, kind: 'tebing' },
      { x1: 3, x2: 14, z1: -24, z2: -16, top: 3.6, bottom: 1, kind: 'tebing' },
      { x1: 3, x2: 14, z1: -24, z2: -20, top: 5.4, bottom: 3, kind: 'tebing' },
      { x1: -3, x2: 3, z1: -24, z2: -14, top: .9, bottom: -1, kind: 'jeram' },  // air terjun bertingkat
      { x1: -3, x2: 3, z1: -24, z2: -17, top: 2.7, bottom: .5, kind: 'jeram' },
      { x1: -3, x2: 3, z1: -24, z2: -20.5, top: 4.5, bottom: 2.3, kind: 'jeram' },
      { x1: -14, x2: 14, z1: -24, z2: -22.5, top: 7.2, bottom: 5, kind: 'puncak' },
      { x1: -22, x2: -17, z1: 4, z2: 8, top: 2, bottom: -1, kind: 'batu' },
      { x1: 17, x2: 22, z1: -6, z2: -2, top: 2.4, bottom: -1, kind: 'batu' },
      { x1: 18, x2: 24, z1: 12, z2: 17, top: 1.6, bottom: -1, kind: 'batu' },
      { x1: 20, x2: 23, z1: 13, z2: 16, top: 3.2, bottom: 1.2, kind: 'batu' },
      { x1: -24, x2: -20, z1: -8, z2: -4, top: 1.4, bottom: -1, kind: 'batu' },
      // hutan kiri rapat (barisan pohon miring, enak buat bola mantul), hutan kanan terbuka
      ...[[-27.1, -19.3], [-23.5, -19.3], [-19.9, -19.3], [-16.3, -19.3], [-25.3, -16.1], [-21.7, -16.1], [-18.1, -16.1], [-27.1, -12.9], [-23.5, -12.9], [-19.9, -12.9], [-16.3, -12.9], [-25.3, -9.7], [-21.7, -9.7], [-14.5, -9.7], [-10.9, -9.7], [-7.3, -9.7], [-27.1, -6.5], [-16.3, -6.5], [-12.7, -6.5], [-9.1, -6.5], [-25.3, -3.3], [-18.1, -3.3], [-14.5, -3.3], [-7.3, -3.3], [-27.1, -0.1], [-19.9, -0.1], [-16.3, -0.1], [-12.7, -0.1], [-25.3, 3.1], [-21.7, 3.1], [-18.1, 3.1], [-14.5, 3.1], [-10.9, 3.1], [-7.3, 3.1], [-27.1, 6.3], [-23.5, 6.3], [-12.7, 6.3], [-25.3, 9.5], [-21.7, 9.5], [-18.1, 9.5], [-14.5, 9.5], [-10.9, 9.5], [-16.3, 12.7], [-12.7, 12.7], [-9.1, 12.7], [-25.3, 15.9], [-21.7, 15.9], [-18.1, 15.9], [-14.5, 15.9], [-7.3, 15.9], [29.4, -23], [29.4, -17], [29.4, -11], [29.4, -5], [29.4, 1], [29.4, 7], [29.4, 13], [29.4, 19.4], [8, 19.4], [14, 19.4], [20, 19.4], [26, 19.4], [7, -7], [15, 13], [24, -18], [27, 9], [20, -23.4], [26, -23.4]].map(([x, z]) => ({ x1: x - .4, x2: x + .4, z1: z - .4, z2: z + .4, top: 6.5, bottom: -1, kind: 'pohon' })),
      // pagar pohon tak beraturan di pinggir hutan kiri, supaya bola tidak gampang keluar
      ...[[-29.39, -23.4], [-28.67, -22.04], [-29.28, -20.71], [-28.97, -19.26], [-29.53, -17.76], [-28.97, -16.29], [-29.34, -14.95], [-28.94, -13.32], [-29.24, -11.93], [-28.71, -10.25], [-29.06, -8.79], [-28.57, -7.48], [-29.48, -6.06], [-28.85, -4.71], [-29.46, -3.09], [-28.68, -1.55], [-29.28, -0.1], [-28.97, 1.22], [-29.21, 2.6], [-28.84, 4.07], [-29.32, 5.61], [-28.6, 7.03], [-29.43, 8.61], [-28.74, 10.14], [-29.19, 11.79], [-28.51, 13.2], [-29.34, 14.55], [-28.92, 16.15], [-29.53, 17.65], [-28.62, 19.22], [-26.57, 18.85], [-25.04, 19.34], [-23.55, 18.92], [-21.88, 19.29], [-20.31, 18.53], [-18.73, 19.37], [-17.03, 18.91], [-15.62, 19.24], [-14.05, 18.51], [-12.57, 19.13], [-11.22, 18.53], [-9.61, 19.11], [-8.21, 18.7], [-6.57, 19.09], [-28, -23.28], [-26.35, -22.67], [-24.7, -23.39], [-23.23, -22.86], [-21.58, -23.12], [-20.22, -22.93], [-18.83, -23.41], [-17.33, -22.76], [-15.93, -23.5], [-5.45, -11], [-5.72, -9.37], [-5.39, -7.7], [-5.83, -6.05], [-5.24, -4.63], [-5.94, 0.55], [-5.58, 5.21], [-6.02, 6.63], [-5.46, 8.1], [-6.1, 9.52], [-5.59, 13.97], [-5.85, 15.72], [-5.5, 17.18]].map(([x, z]) => ({ x1: x - .38, x2: x + .38, z1: z - .38, z2: z + .38, top: 6, bottom: -1, kind: 'pohon', pagar: true }))
    ],
    oneway: [{ x1: -4.5, x2: 4.5, z1: 1.5, z2: 3.5, top: 1.1 }, { x1: -4.5, x2: 4.5, z1: 11, z2: 12.6, top: 1.1 }]
  },
  gurun: {
    nama: 'Padang Pasir', ket: 'super luas, sampai 10 pemain', timer: 240, follow: true, maxP: 10, sand: true,
    bounds: { x1: -46, x2: 46, z1: -30, z2: 30 }, respawn: [0, 8, 0],
    spawns: [[-36, 20], [36, 20], [-36, -18], [36, -18], [0, 22], [0, -22], [-18, 4], [18, 4], [-10, -12], [12, 14]],
    ice: [], water: [{ x1: 4, x2: 18, z1: -6, z2: 4 }],
    solids: [
      { x1: -46, x2: 46, z1: -30, z2: 30, top: 0, bottom: -6 },              // pasir
      { x1: -36, x2: -22, z1: -28, z2: -14, top: 2, bottom: -1, kind: 'piramid' },
      { x1: -33, x2: -25, z1: -25, z2: -17, top: 4, bottom: 1, kind: 'piramid' },
      { x1: -31, x2: -27, z1: -23, z2: -19, top: 6, bottom: 3, kind: 'piramid' },
      ...[[20, -20], [24, -20], [28, -20], [20, -14], [28, -14]].map(([x, z]) => ({ x1: x - .7, x2: x + .7, z1: z - .7, z2: z + .7, top: 5, bottom: -1, kind: 'tiang' })),
      { x1: 30, x2: 42, z1: 10, z2: 20, top: 3, bottom: -1, kind: 'batu' },
      { x1: 33, x2: 40, z1: 12, z2: 18, top: 5.5, bottom: 2, kind: 'batu' },
      { x1: -42, x2: -34, z1: 12, z2: 22, top: 2.5, bottom: -1, kind: 'batu' },
      { x1: -14, x2: -2, z1: 16, z2: 17.4, top: 1.8, bottom: -1, kind: 'tembok' },
      { x1: -16, x2: -14.6, z1: 8, z2: 17.4, top: 1.8, bottom: -1, kind: 'tembok' },
      { x1: -6, x2: 2, z1: -26, z2: -24.6, top: 1.8, bottom: -1, kind: 'tembok' },
      { x1: 8, x2: 22, z1: 22, z2: 29, top: 1.2, bottom: -1, kind: 'bukit' },
      { x1: 12, x2: 22, z1: 24, z2: 29, top: 2.4, bottom: -1, kind: 'bukit' },
      { x1: -24, x2: -18, z1: -6, z2: -1, top: 2.6, bottom: -1, kind: 'tenda' },
      ...[[-6, 6], [24, 2], [-30, 0], [2, 12], [-12, -18], [34, -4], [-40, -6], [10, -16], [-22, 24], [28, 26], [40, -24], [-4, -6]].map(([x, z]) => ({ x1: x - .3, x2: x + .3, z1: z - .3, z2: z + .3, top: 2.4, bottom: -1, kind: 'kaktus' }))
    ],
    oneway: [{ x1: 19.3, x2: 28.7, z1: -20.7, z2: -13.3, top: 5 }, { x1: -6, x2: 0, z1: 2, z2: 6, top: 3 }]
  }
};
let STAGE = STAGES.gudang, SOLIDS = STAGE.solids, ONEWAY = STAGE.oneway;
const DIM_COL = { sky: new THREE.Color('#7f8fd6'), ground: new THREE.Color('#1d1a33'), sun: new THREE.Color('#9fb2ff'), fog: new THREE.Color('#2b3352'), skyTint: new THREE.Color('#3c4670'), holy: new THREE.Color('#fff1c2'), green: new THREE.Color('#6dff86'), holyFog: new THREE.Color('#fff6dc') };
let stageGroup = null, skyMesh = null, sunMesh = null, snowPts = null, TREES = [], ENV = null;
function buildSky() {
  skyMesh = new THREE.Mesh(new THREE.SphereGeometry(180, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false }));
  scene.add(skyMesh);
  sunMesh = new THREE.Mesh(new THREE.CircleGeometry(14, 32), new THREE.MeshBasicMaterial({ color: '#ffe9a8', fog: false })); sunMesh.position.set(40, 6, -150); sunMesh.lookAt(0, 0, 0); scene.add(sunMesh);
}
function setStage(id) {
  STAGE = STAGES[id] || STAGES.gudang; SOLIDS = STAGE.solids; ONEWAY = STAGE.oneway; for (const k in STAGES) { const S2 = STAGES[k].solids; if (S2) for (let i = S2.length - 1; i >= 0; i--) if (S2[i].kind === 'kopdes') S2.splice(i, 1); } // Kopdes dari pertandingan sebelumnya tidak ikut
  if (stageGroup) { scene.remove(stageGroup); stageGroup.traverse(o => { if (o.geometry && !Object.values(GEO).includes(o.geometry)) o.geometry.dispose(); }); }
  stageGroup = new THREE.Group(); scene.add(stageGroup); TREES = []; ENV = null; for (const s0 of STAGE.solids) s0.off = false;
  if (STAGE === STAGES.salju) setLights('#eef4ff', '#8ea6c6', 1.35, '#ffffff', 1.5); else if (STAGE === STAGES.hutan) setLights('#f2ffe6', '#4d6b3a', 1.3, '#fff3d0', 1.6); else if (STAGE === STAGES.gurun) setLights('#fff4dc', '#b08a5a', 1.35, '#fff0c8', 1.7); else setLights('#fff0d8', '#5a3a6a', 1.4, '#ffe2b8', 1.8);
  if (STAGE === STAGES.salju) { ENV = { trees: TREES, snow: [], lake: null }; buildSalju(stageGroup); }
  else if (STAGE === STAGES.hutan) { ENV = { trees: TREES, snow: [], lake: null, flow: [] }; buildHutan(stageGroup); }
  else if (STAGE === STAGES.gurun) { ENV = { trees: [], snow: [], lake: null, cacti: STAGE.solids.filter(b => b.kind === 'kaktus') }; buildGurun(stageGroup); }
  else if (STAGE === STAGES.lembah) { setLights('#f2ffe6', '#4d6b3a', 1.3, '#fff3d0', 1.6); buildLembah(stageGroup); }
  else if (STAGE === STAGES.rusuh) buildRusuh(stageGroup);
  else buildGudang(stageGroup);
}
function buildGudang(G0) {
  const add = o => G0.add(o);
  skyMesh.material.map = canvasTex('sky', 16, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#22134d'); g.addColorStop(.42, '#8e3d78'); g.addColorStop(.5, '#f08a58'); g.addColorStop(.56, '#ffd27a'); g.addColorStop(1, '#5a2f63'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  skyMesh.material.needsUpdate = true; sunMesh.visible = true; sunMesh.material.color.set('#ffe9a8');
  scene.fog = new THREE.Fog('#b9627a', 50, 175);
  const win = canvasTex('win', 64, 128, (c, w, h) => { c.fillStyle = '#4a2a5c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd97a'; for (let y = 6; y < h; y += 14) for (let x = 5; x < w; x += 14) if (Math.random() < .3) c.fillRect(x, y, 6, 7); });
  const bm = new THREE.MeshLambertMaterial({ map: win });
  for (let i = 0; i < 70; i++) {
    const a = rnd(-Math.PI * .97, -Math.PI * .03), r = rnd(55, 120), hgt = rnd(10, 45), w = rnd(6, 14);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, w), bm); b.position.set(Math.cos(a) * r, hgt / 2 - 14, Math.sin(a) * r); add(b);
  }
  const roofT = canvasTex('roof', 128, 128, (c, w, h) => { for (let x = 0; x < w; x += 16) { c.fillStyle = (x / 16) % 2 ? '#8494aa' : '#6c7b90'; c.fillRect(x, 0, 16, h); } c.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 2); });
  roofT.wrapS = roofT.wrapT = THREE.RepeatWrapping; roofT.repeat.set(5, 3);
  const wallT = canvasTex('wall', 128, 64, (c, w, h) => { c.fillStyle = '#b0bccb'; c.fillRect(0, 0, w, h); c.fillStyle = '#93a1b4'; for (let x = 0; x < w; x += 8) c.fillRect(x, 0, 3, h); });
  wallT.wrapS = THREE.RepeatWrapping; wallT.repeat.set(10, 1);
  const g0 = SOLIDS[0];
  const top = new THREE.Mesh(new THREE.BoxGeometry(g0.x2 - g0.x1, .3, g0.z2 - g0.z1), toon('#ffffff', { map: roofT })); top.position.y = -.15; add(top);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(g0.x2 - g0.x1 - .4, 14, g0.z2 - g0.z1 - .4), toon('#ffffff', { map: wallT })); wall.position.y = -7.3; add(wall);
  const trimM = toon('#c94f3d');
  for (const [w, d, x, z] of [[g0.x2 - g0.x1 + .3, .3, 0, g0.z2], [g0.x2 - g0.x1 + .3, .3, 0, g0.z1], [.3, g0.z2 - g0.z1, g0.x1, 0], [.3, g0.z2 - g0.z1, g0.x2, 0]]) { const tr = new THREE.Mesh(new THREE.BoxGeometry(w, .22, d), trimM); tr.position.set(x, .05, z); add(tr); }
  const sign = canvasTex('sign', 512, 96, (c, w, h) => { c.fillStyle = '#c94f3d'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff3d6'; c.font = '800 64px "Baloo 2",system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GUDANG CYO', w / 2, h / 2 + 4); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.3), new THREE.MeshBasicMaterial({ map: sign })); sg.position.set(0, -1.3, g0.z2 - .18); add(sg);
  const boxM = toon('#ffffff', { map: kardusTex() });
  const palM = toon('#ffffff', { map: paletTex() });
  for (const s of SOLIDS.slice(1, 3)) {
    const w = s.x2 - s.x1, d = s.z2 - s.z1, cx = (s.x1 + s.x2) / 2, cz = (s.z1 + s.z2) / 2;
    const b = withOutline(new THREE.Mesh(new THREE.BoxGeometry(w, s.top, d), boxM), 1.02); b.position.set(cx, s.top / 2, cz); add(b);
    const p = new THREE.Mesh(new THREE.BoxGeometry(w + .1, .14, d + .1), palM); p.position.set(cx, s.top - .05, cz); add(p);
  }
  for (const s of SOLIDS.slice(3)) { const w = s.x2 - s.x1, d = s.z2 - s.z1; const b = withOutline(new THREE.Mesh(new THREE.BoxGeometry(w, s.top, d), boxM), 1.03); b.position.set((s.x1 + s.x2) / 2, s.top / 2, (s.z1 + s.z2) / 2); add(b); }
  for (const o of ONEWAY) addPallet(G0, o, palM);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.2, 16), toon('#4aa3d8')); tank.position.set(-14, 3.5, -10); add(tank);
  for (const s of [-1, 1]) for (const t of [-1, 1]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(.15, 2.6, .15), toon('#555555')); lg.position.set(-14 + s * .9, 1.2, -10 + t * .9); add(lg); }
}
function buildRusuh(G0) { // panggung Arena Rusuh: lantai papan, dinding pembatas, tiga papan melayang, spanduk di belakang
  const add = o => G0.add(o);
  skyMesh.material.map = canvasTex('skyRusuh', 16, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#120a2a'); g.addColorStop(.45, '#3b1c66'); g.addColorStop(.6, '#a8467a'); g.addColorStop(1, '#2a1238'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  skyMesh.material.needsUpdate = true; sunMesh.visible = false; scene.fog = new THREE.Fog('#2a1a48', 45, 130); setLights('#efe6ff', '#3a2a55', 1.35, '#fff0d8', 1.7);
  const g0 = SOLIDS[0], palM = toon('#ffffff', { map: paletTex() });
  const deckT = canvasTex('rusuhDeck', 128, 64, (c, w, h) => { c.fillStyle = '#7a4a2a'; c.fillRect(0, 0, w, h); c.fillStyle = '#9b6238'; for (let x = 0; x < w; x += 16) c.fillRect(x + 1, 0, 14, h); c.fillStyle = 'rgba(0,0,0,.18)'; for (let x = 0; x < w; x += 16) c.fillRect(x, 0, 1, h); }); deckT.wrapS = deckT.wrapT = THREE.RepeatWrapping; deckT.repeat.set(8, 1);
  const deck = withOutline(new THREE.Mesh(new THREE.BoxGeometry(g0.x2 - g0.x1, .4, g0.z2 - g0.z1), toon('#ffffff', { map: deckT })), 1.01); deck.position.y = -.2; add(deck);
  const base = new THREE.Mesh(new THREE.BoxGeometry(g0.x2 - g0.x1, 4, g0.z2 - g0.z1 - .2), toon('#2b1d3d')); base.position.y = -2.4; add(base);
  for (const sx of [-1, 1]) { const w = withOutline(new THREE.Mesh(new THREE.BoxGeometry(1.6, 9, 6), toon('#5a3d7a')), 1.02); w.position.set(sx * 13.8, 4.3, 0); add(w); // dinding pembatas
    for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(geo('rusuhLamp', () => new THREE.SphereGeometry(.22, 10, 8)), new THREE.MeshBasicMaterial({ color: k % 2 ? '#ffd23a' : '#ff5aa8' })); l.position.set(sx * 13, 1.5 + k * 2, 2.6); add(l); } }
  const ban = canvasTex('rusuhBanner', 512, 96, (c, w, h) => { c.fillStyle = '#c62860'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe14a'; c.font = '900 66px "Baloo 2",system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ARENA RUSUH', w / 2, h / 2 + 4); });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.9), new THREE.MeshBasicMaterial({ map: ban })); bg.position.set(0, 8.4, -3.4); add(bg);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), toon('#24163a')); back.position.set(0, 5, -3.6); add(back);
  for (let i = 0; i < 26; i++) { const h0 = rnd(1.2, 2.2), c0 = new THREE.Mesh(geo('crowdHead', () => new THREE.SphereGeometry(.38, 8, 6)), toon(['#1a1030', '#22173d', '#2d1e4a'][i % 3])); c0.position.set(-12.5 + i, h0 - .5, -3.2); add(c0); } // penonton bayangan
  for (const o of ONEWAY) addPallet(G0, o, palM);
}
function kardusTex() { return canvasTex('kardus', 64, 64, (c, w, h) => { c.fillStyle = '#c8935a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8d9a8'; c.fillRect(w / 2 - 5, 0, 10, h); c.strokeStyle = '#7a5230'; c.lineWidth = 3; c.strokeRect(1, 1, w - 2, h - 2); }); }
function paletTex() { return canvasTex('palet', 64, 64, (c, w, h) => { c.fillStyle = '#6a4226'; c.fillRect(0, 0, w, h); c.fillStyle = '#b7834f'; for (let x = 2; x < w; x += 16) c.fillRect(x, 0, 12, h); }); }
function addPallet(G0, o, palM) {
  const w = o.x2 - o.x1, d = o.z2 - o.z1;
  const p = withOutline(new THREE.Mesh(new THREE.BoxGeometry(w, .22, d), palM), 1.02); p.position.set((o.x1 + o.x2) / 2, o.top - .11, (o.z1 + o.z2) / 2); G0.add(p);
  for (const s of [-1, 1]) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 8, 5), toon('#333333')); ch.position.set((o.x1 + o.x2) / 2 + s * (w / 2 - .2), o.top + 4, (o.z1 + o.z2) / 2); G0.add(ch); }
}
function buildSalju(G0) {
  const add = o => G0.add(o);
  skyMesh.material.map = canvasTex('skySalju', 16, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5f86c2'); g.addColorStop(.4, '#a9c6ea'); g.addColorStop(.52, '#eef4fb'); g.addColorStop(1, '#dfe8f3'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  skyMesh.material.needsUpdate = true; sunMesh.visible = true; sunMesh.material.color.set('#fff8e6');
  scene.fog = new THREE.Fog('#dde7f3', 45, 170);
  const snowT = canvasTex('snow', 128, 128, (c, w, h) => { c.fillStyle = '#f4f8fd'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(170,195,225,.35)' : 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, rnd(1, 4), 0, 7); c.fill(); } });
  snowT.wrapS = snowT.wrapT = THREE.RepeatWrapping; snowT.repeat.set(10, 7);
  const g0 = SOLIDS[0], W0 = g0.x2 - g0.x1, D0 = g0.z2 - g0.z1;
  const ground = new THREE.Mesh(new THREE.BoxGeometry(W0, .4, D0), toon('#ffffff', { map: snowT })); ground.position.y = -.2; add(ground);
  const cliffT = canvasTex('cliff', 128, 128, (c, w, h) => { c.fillStyle = '#7d8ea6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = Math.random() < .5 ? '#6a7a92' : '#93a3b9'; c.fillRect(Math.random() * w, Math.random() * h, rnd(8, 30), rnd(6, 18)); } c.fillStyle = '#f4f8fd'; c.fillRect(0, 0, w, 14); });
  cliffT.wrapS = THREE.RepeatWrapping; cliffT.repeat.set(8, 1);
  const cliff2 = new THREE.Mesh(new THREE.BoxGeometry(W0 - .4, 12, D0 - .4), toon('#ffffff', { map: cliffT })); cliff2.position.y = -6.2; add(cliff2);
  // danau es
  for (const r of STAGE.ice) {
    const iceT = canvasTex('ice', 128, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#bfe6ff'); g.addColorStop(1, '#8fcdf2'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(Math.random() * w, Math.random() * h); c.lineTo(Math.random() * w, Math.random() * h); c.stroke(); } });
    const lake = new THREE.Mesh(new THREE.CircleGeometry(1, 32), toon('#ffffff', { map: iceT, emissive: '#1d3a52' })); lake.rotation.x = -Math.PI / 2;
    lake.scale.set((r.x2 - r.x1) / 2 + .4, (r.z2 - r.z1) / 2 + .4, 1); lake.position.set((r.x1 + r.x2) / 2, .02, (r.z1 + r.z2) / 2); add(lake);
    const crackT = canvasTex('crack', 256, 256, (c, w, h) => { c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.lineCap = 'round'; const rr2 = (a, b) => a + Math.random() * (b - a);
      for (let i = 0; i < 7; i++) { let x = w / 2, y = h / 2, a = i * .9 + rr2(-.3, .3); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { a += rr2(-.5, .5); x += Math.cos(a) * 20; y += Math.sin(a) * 20; c.lineTo(x, y); } c.stroke(); } });
    const crack = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ map: crackT, transparent: true, opacity: 0, depthWrite: false })); crack.rotation.x = -Math.PI / 2; crack.scale.copy(lake.scale); crack.position.set(lake.position.x, .035, lake.position.z); add(crack);
    const waterT = canvasTex('water', 128, 128, (c, w, h) => { c.fillStyle = '#3f8fc9'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let y = 8; y < h; y += 16) { c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x / 10) * 3); c.stroke(); } });
    waterT.wrapS = waterT.wrapT = THREE.RepeatWrapping; waterT.repeat.set(3, 3);
    const water = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ map: waterT, transparent: true, opacity: .88 })); water.rotation.x = -Math.PI / 2; water.scale.copy(lake.scale); water.position.set(lake.position.x, .03, lake.position.z); water.visible = false; add(water);
    ENV.lake = { r, hits: 0, state: 'es', t: 0, ice: lake, crack, water, waterT };
  }
  const snowM = toon('#f4f8fd'), iceM = toon('#a9dcf7', { transparent: true, opacity: .92, emissive: '#16324a' }), woodM = toon('#7a4a2b'), roofM = toon('#9b3a2c'), trunkM = toon('#5b3a24'), pineM = toon('#2f6b46');
  for (const s of SOLIDS.slice(1)) {
    const w = s.x2 - s.x1, d = s.z2 - s.z1, h = s.top - Math.max(0, s.bottom), cx = (s.x1 + s.x2) / 2, cz = (s.z1 + s.z2) / 2, by = Math.max(0, s.bottom);
    if (s.kind === 'kabin') {
      const logT = canvasTex('log', 64, 64, (c, w2, h2) => { for (let y = 0; y < h2; y += 8) { c.fillStyle = (y / 8) % 2 ? '#8a5532' : '#7a4a2b'; c.fillRect(0, y, w2, 8); } c.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 7; y < h2; y += 8) c.fillRect(0, y, w2, 1); });
      const cab = withOutline(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon('#ffffff', { map: logT })), 1.01); cab.position.set(cx, by + h / 2, cz); add(cab);
      const sn = new THREE.Mesh(new THREE.BoxGeometry(w + .5, .35, d + .5), snowM); sn.position.set(cx, s.top + .02, cz); add(sn);
      const door = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.2), toon('#4a2c18')); door.position.set(cx + 1.5, 1.1, s.z2 + .01); add(door);
      for (const wx of [cx - 2.5, cx + 3.6]) { const wnd = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1), new THREE.MeshBasicMaterial({ color: '#ffd97a' })); wnd.position.set(wx, 2.2, s.z2 + .01); add(wnd); }
      const ch = withOutline(new THREE.Mesh(new THREE.BoxGeometry(.9, 1.6, .9), toon('#8c8c8c')), 1.03); ch.position.set(s.x1 + 1.4, s.top + .8, s.z1 + 1.4); add(ch);
    } else if (s.kind === 'pohon') {
      const tM = trunkM.clone(), pM = pineM.clone(), sM = snowM.clone(), tg = new THREE.Group(); tg.position.set(cx, 0, cz); tg.rotation.order = 'YXZ'; add(tg);
      const T0 = { x: cx, z: cz, op: 1, mats: [tM, pM, sM], outl: [], g: tg, solid: s, hp: 3, state: 'up', t: 0, dir: 0 };
      T0.mats.forEach(m => { m.transparent = true; }); TREES.push(T0);
      const tr = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(.25, .3, 1.6, 8), tM)); tr.position.set(0, .8, 0); tg.add(tr); T0.outl.push(tr.children[0]);
      for (let k = 0; k < 3; k++) {
        const cone = withOutline(new THREE.Mesh(new THREE.ConeGeometry(1.8 - k * .45, 2.2, 10), pM), 1.03); cone.position.set(0, 2.2 + k * 1.3, 0); tg.add(cone); T0.outl.push(cone.children[0]);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(1.15 - k * .32, .9, 10), sM); cap.position.set(0, 2.85 + k * 1.3, 0); tg.add(cap);
      }
    } else if (s.kind === 'bukit') {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon('#e9f0f8')); b.position.set(cx, by + h / 2, cz); add(withOutline(b, 1.005));
      const sn = new THREE.Mesh(new THREE.BoxGeometry(w + .05, .15, d + .05), snowM); sn.position.set(cx, s.top + .02, cz); add(sn);
    } else { // balok es
      const b = withOutline(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), iceM), 1.02); b.position.set(cx, by + h / 2, cz); add(b);
      const sn = new THREE.Mesh(new THREE.BoxGeometry(w * .9, .14, d * .9), snowM); sn.position.set(cx, s.top + .03, cz); add(sn);
    }
  }
  for (const o of ONEWAY) {
    const w = o.x2 - o.x1, d = o.z2 - o.z1;
    const p = withOutline(new THREE.Mesh(new THREE.BoxGeometry(w, .3, d), iceM), 1.03); p.position.set((o.x1 + o.x2) / 2, o.top - .15, (o.z1 + o.z2) / 2); add(p);
    const sn = new THREE.Mesh(new THREE.BoxGeometry(w * .92, .12, d * .92), snowM); sn.position.set((o.x1 + o.x2) / 2, o.top + .02, (o.z1 + o.z2) / 2); add(sn);
  }
  // manusia salju (hiasan, tidak menghalangi)
  for (const [x, z] of [[-17, 11], [6, 13.5], [20, 5.5], [-2, -13.5]]) {
    const sg = new THREE.Group(), body = new THREE.Group(); sg.position.set(x, 0, z); sg.add(body); add(sg);
    const sm = snowM.clone(); sm.emissive = new THREE.Color('#000000');
    const b1 = withOutline(new THREE.Mesh(new THREE.SphereGeometry(.7, 14, 10), sm)); b1.position.set(0, .6, 0); body.add(b1);
    const b2 = withOutline(new THREE.Mesh(new THREE.SphereGeometry(.5, 14, 10), sm)); b2.position.set(0, 1.55, 0); body.add(b2);
    const b3 = withOutline(new THREE.Mesh(new THREE.SphereGeometry(.36, 14, 10), sm)); b3.position.set(0, 2.25, 0); body.add(b3);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(.07, .35, 6), toon('#ff8a2a')); nose.rotation.x = Math.PI / 2; nose.position.set(0, 2.25, .45); body.add(nose);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .35, 12), toon('#222222')); hat.position.set(0, 2.6, 0); body.add(hat);
    const eyeM = new THREE.MeshBasicMaterial({ color: '#111111' });
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), eyeM); e.position.set(sx * .13, 2.36, .32); body.add(e); }
    const brow = new THREE.Group(); for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.16, .035, .03), eyeM); b.position.set(sx * .13, 2.46, .33); b.rotation.z = -sx * .5; brow.add(b); } brow.visible = false; body.add(brow);
    const arms = []; for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * .45, 1.6, 0); const st = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .8, 5), toon('#5b3a24')); st.position.y = .35; piv.add(st); piv.rotation.z = -sx * 1.1; body.add(piv); arms.push(piv); }
    ENV.snow.push({ g: sg, body, mat: sm, eyeM, brow, arms, home: [x, z], x, z, y: 0, yaw: 0, state: 'diam', t: 0, atkT: 0 });
  }
  // gunung jauh
  for (let i = 0; i < 26; i++) {
    const a = rnd(-Math.PI, 0), r = rnd(70, 130), hgt = rnd(25, 60), rad = rnd(14, 30);
    const mt = new THREE.Mesh(new THREE.ConeGeometry(rad, hgt, 7), new THREE.MeshLambertMaterial({ color: '#8fa3c2' })); mt.position.set(Math.cos(a) * r, hgt / 2 - 18, Math.sin(a) * r); add(mt);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * .42, hgt * .42, 7), new THREE.MeshLambertMaterial({ color: '#f7fbff' })); cap.position.set(mt.position.x, mt.position.y + hgt * .29 + .1, mt.position.z); add(cap);
  }
  // salju turun
  const N = 700, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = rnd(-30, 30); pos[i * 3 + 1] = rnd(0, 22); pos[i * 3 + 2] = rnd(-20, 20); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  snowPts = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: .14, transparent: true, opacity: .9, depthWrite: false })); add(snowPts);
}
function buildHutan(G0) {
  const add = o => G0.add(o);
  skyMesh.material.map = canvasTex('skyHutan', 16, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4f9ad8'); g.addColorStop(.42, '#a8d6f0'); g.addColorStop(.52, '#e6f4dc'); g.addColorStop(1, '#bcd9a4'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  skyMesh.material.needsUpdate = true; sunMesh.visible = true; sunMesh.material.color.set('#fff6d6');
  scene.fog = new THREE.Fog('#cfe6c4', 50, 175);
  const grassT = canvasTex('grass', 128, 128, (c, w, h) => { c.fillStyle = '#6fae4c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 380; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(60,120,40,.45)' : 'rgba(160,210,110,.45)'; c.fillRect(Math.random() * w, Math.random() * h, 2, rnd(3, 6)); } for (let i = 0; i < 14; i++) { c.fillStyle = ['#ffe36b', '#ffffff', '#ff9ec9'][i % 3]; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 2, 0, 7); c.fill(); } });
  grassT.wrapS = grassT.wrapT = THREE.RepeatWrapping; grassT.repeat.set(14, 10);
  const g0 = SOLIDS[0], W0 = g0.x2 - g0.x1, D0 = g0.z2 - g0.z1;
  const ground = new THREE.Mesh(new THREE.BoxGeometry(W0, .4, D0), toon('#ffffff', { map: grassT })); ground.position.set((g0.x1 + g0.x2) / 2, -.2, (g0.z1 + g0.z2) / 2); add(ground);
  const dirtT = canvasTex('dirtCliff', 128, 128, (c, w, h) => { c.fillStyle = '#7a5a3a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 50; i++) { c.fillStyle = Math.random() < .5 ? '#6a4c30' : '#8c6a46'; c.fillRect(Math.random() * w, Math.random() * h, rnd(8, 26), rnd(5, 14)); } c.fillStyle = '#6fae4c'; c.fillRect(0, 0, w, 12); });
  dirtT.wrapS = THREE.RepeatWrapping; dirtT.repeat.set(8, 1);
  const under = new THREE.Mesh(new THREE.BoxGeometry(W0 - .4, 12, D0 - .4), toon('#ffffff', { map: dirtT })); under.position.set((g0.x1 + g0.x2) / 2, -6.2, (g0.z1 + g0.z2) / 2); add(under);
  const flowTex = (key, rep) => { const t = canvasTex(key, 64, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#3d9ad6'); g.addColorStop(.5, '#5fc0ec'); g.addColorStop(1, '#3d9ad6'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { const x = Math.random() * w, y = Math.random() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rnd(-2, 2), y + rnd(8, 22)); c.stroke(); } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); return t; };
  // sungai
  for (const r of STAGE.water) {
    const tx = flowTex(r.pond ? 'pond' : 'river', r.pond ? [2, 2] : [1.5, 10]); ENV.flow.push({ t: tx, v: r.pond ? -.002 : -.012 });
    const bank = new THREE.Mesh(new THREE.PlaneGeometry(r.x2 - r.x1 + 1.6, r.z2 - r.z1), toon('#b99a6a')); bank.rotation.x = -Math.PI / 2; bank.position.set((r.x1 + r.x2) / 2, .012, (r.z1 + r.z2) / 2); add(bank);
    const wat = new THREE.Mesh(new THREE.PlaneGeometry(r.x2 - r.x1, r.z2 - r.z1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: .9 })); wat.rotation.x = -Math.PI / 2; wat.position.set((r.x1 + r.x2) / 2, .03, (r.z1 + r.z2) / 2); add(wat);
  }
  const rockT = canvasTex('rockF', 128, 128, (c, w, h) => { c.fillStyle = '#8a8f86'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = Math.random() < .5 ? '#767b72' : '#a2a79c'; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, rnd(4, 12), 0, 7); c.fill(); } c.fillStyle = 'rgba(80,140,60,.55)'; for (let i = 0; i < 18; i++) c.fillRect(Math.random() * w, Math.random() * h, rnd(6, 14), rnd(3, 6)); });
  const rockM = toon('#ffffff', { map: rockT }), mossM = toon('#5f9a44'), wetM = toon('#6d7a80');
  const trunkM = toon('#6b4a2e'), leafA = toon('#3f8f3a'), leafB = toon('#56a845');
  for (const s2 of SOLIDS.slice(1)) {
    const w = s2.x2 - s2.x1, d = s2.z2 - s2.z1, by = Math.max(0, s2.bottom), h = s2.top - by, cx = (s2.x1 + s2.x2) / 2, cz = (s2.z1 + s2.z2) / 2;
    if (s2.kind === 'pohon') {
      const tM = trunkM.clone(), lA = leafA.clone(), lB = leafB.clone(), tg = new THREE.Group(); tg.position.set(cx, 0, cz); tg.rotation.order = 'YXZ'; add(tg);
      const T0 = { x: cx, z: cz, op: 1, mats: [tM, lA, lB], outl: [], g: tg, solid: s2, hp: ENV_T.treeHp, state: 'up', t: 0, dir: 0 };
      T0.mats.forEach(m => { m.transparent = true; }); TREES.push(T0);
      if (s2.pagar) { // pohon pagar: lebih sederhana, ukuran dan letak daun acak supaya terlihat alami
        const k = .8 + Math.random() * .4, tr = withOutline(new THREE.Mesh(geo('hutTrunk', () => new THREE.CylinderGeometry(.3, .38, 2.6, 8)), tM)); tr.scale.set(k, .8 + Math.random() * .5, k); tr.position.set(0, 1.3 * tr.scale.y, 0); tg.add(tr); T0.outl.push(tr.children[0]);
        const cr = new THREE.Mesh(geo('hutLeafA', () => new THREE.SphereGeometry(1.5, 12, 9)), Math.random() < .5 ? lA : lB); cr.scale.setScalar(.65 + Math.random() * .4); cr.position.set(rnd(-.3, .3), 2.6 * tr.scale.y + 1, rnd(-.3, .3)); tg.add(cr); tg.rotation.y = Math.random() * 6.28; continue; }
      const tr = withOutline(new THREE.Mesh(geo('hutTrunk', () => new THREE.CylinderGeometry(.3, .38, 2.6, 8)), tM)); tr.position.set(0, 1.3, 0); tg.add(tr); T0.outl.push(tr.children[0]);
      const big = withOutline(new THREE.Mesh(geo('hutLeafA', () => new THREE.SphereGeometry(1.5, 12, 9)), lA), 1.04); big.position.set(0, 3.6, 0); tg.add(big); T0.outl.push(big.children[0]);
      const sm = new THREE.Mesh(geo('hutLeafB', () => new THREE.SphereGeometry(1, 10, 8)), lB); sm.position.set(.25, 4.8, .15); tg.add(sm);
      continue;
    }
    if (s2.kind === 'jeram') { // undakan batu basah yang dialiri air
      const b = withOutline(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wetM), 1.01); b.position.set(cx, by + h / 2, cz); add(b);
      const tx = flowTex('jeramTop' + s2.top, [1, Math.max(1, d / 3)]); ENV.flow.push({ t: tx, v: -.02 });
      const top = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: .85 })); top.rotation.x = -Math.PI / 2; top.position.set(cx, s2.top + .02, cz); add(top);
      continue;
    }
    const isRock = s2.kind === 'batu';
    const b = withOutline(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), rockM), isRock ? 1.03 : 1.01); b.position.set(cx, by + h / 2, cz); add(b);
    const moss = new THREE.Mesh(new THREE.BoxGeometry(w + .04, .16, d + .04), mossM); moss.position.set(cx, s2.top + .02, cz); add(moss);
  }
  // tirai air terjun di depan tiap undakan
  const falls = [[-22.5, 7.2, 4.5], [-20.5, 4.5, 2.7], [-17, 2.7, .9], [-14, .9, 0]];
  for (const [z, y1, y0] of falls) {
    const tx = flowTex('fall' + z, [1.2, Math.max(1, (y1 - y0) / 1.5)]); ENV.flow.push({ t: tx, v: .03 });
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(6, y1 - y0 + .1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false })); sheet.position.set(0, (y1 + y0) / 2, z + .06); add(sheet);
    const foam = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.1), new THREE.MeshBasicMaterial({ color: '#f4fbff', transparent: true, opacity: .55, depthWrite: false })); foam.rotation.x = -Math.PI / 2; foam.position.set(0, y0 + .06, z + .6); add(foam);
    ENV.flow.push({ foam, y0, z });
  }
  for (const o of ONEWAY) { // jembatan kayu
    const w = o.x2 - o.x1, d = o.z2 - o.z1, cx = (o.x1 + o.x2) / 2, cz = (o.z1 + o.z2) / 2;
    const deck = withOutline(new THREE.Mesh(new THREE.BoxGeometry(w, .25, d), toon('#a8743f')), 1.02); deck.position.set(cx, o.top - .12, cz); add(deck);
    for (let k = -w / 2 + .4; k < w / 2; k += .8) { const pl = new THREE.Mesh(new THREE.BoxGeometry(.06, .27, d + .02), toon('#7a4f28')); pl.position.set(cx + k, o.top - .12, cz); add(pl); }
    for (const sz of [-1, 1]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(w, .1, .1), toon('#7a4f28')); rail.position.set(cx, o.top + .55, cz + sz * (d / 2 - .05)); add(rail);
      for (const sx of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.7, .12), toon('#6a4220')); post.position.set(cx + sx * (w / 2 - .1), o.top - .25, cz + sz * (d / 2 - .05)); add(post); } }
  }
  // pohon hidup: diam seperti pohon biasa, bangun dan menyerang kalau dipukul
  for (const [x, z] of [[-17, -9], [-8, 8], [-25, 13], [14, -10], [25, 3]]) {
    const sg = new THREE.Group(), body = new THREE.Group(); sg.position.set(x, 0, z); sg.add(body); add(sg);
    const sm = toon('#6b4a2e'); sm.emissive = new THREE.Color('#000000');
    const tr = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(.42, .55, 2.4, 10), sm), 1.04); tr.position.y = 1.2; body.add(tr);
    for (const [lx, ly, lz, lr] of [[0, 3.0, 0, 1.25], [.6, 3.6, .1, .8], [-.6, 3.7, -.2, .85]]) { const lf = withOutline(new THREE.Mesh(new THREE.SphereGeometry(lr, 12, 9), leafA), 1.04); lf.position.set(lx, ly, lz); body.add(lf); }
    const eyeM = new THREE.MeshBasicMaterial({ color: '#111111' });
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), eyeM); e.position.set(sx * .17, 1.75, .46); body.add(e); }
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(.3, .05, .03), eyeM); mouth.position.set(0, 1.4, .5); body.add(mouth);
    const brow = new THREE.Group(); for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.2, .045, .03), eyeM); b.position.set(sx * .17, 1.88, .48); b.rotation.z = -sx * .5; brow.add(b); } brow.visible = false; body.add(brow);
    const arms = []; for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * .45, 1.6, 0); const st = new THREE.Mesh(new THREE.CylinderGeometry(.08, .06, 1.1, 6), sm); st.position.y = .5; piv.add(st); const tuft = new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 6), leafB); tuft.position.y = 1.05; piv.add(tuft); piv.rotation.z = -sx * 1.1; body.add(piv); arms.push(piv); }
    ENV.snow.push({ g: sg, body, mat: sm, eyeM, brow, arms, home: [x, z], x, z, y: 0, yaw: 0, state: 'diam', t: 0, atkT: 0 });
  }
  // bukit hutan jauh
  for (let i = 0; i < 40; i++) {
    const a = rnd(-Math.PI, Math.PI), r = rnd(75, 140), hgt = rnd(14, 34), rad = rnd(5, 11);
    const tr = new THREE.Mesh(new THREE.ConeGeometry(rad, hgt, 7), new THREE.MeshLambertMaterial({ color: i % 2 ? '#4f8a4a' : '#3d7440' })); tr.position.set(Math.cos(a) * r, hgt / 2 - 12, Math.sin(a) * r); add(tr);
  }
  // daun berguguran
  const N = 420, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = rnd(-32, 32); pos[i * 3 + 1] = rnd(0, 14); pos[i * 3 + 2] = rnd(-26, 22); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  snowPts = new THREE.Points(lg, new THREE.PointsMaterial({ color: '#9bd35a', size: .16, transparent: true, opacity: .85, depthWrite: false })); add(snowPts);
}
function buildGurun(G0) {
  const add = o => G0.add(o);
  skyMesh.material.map = canvasTex('skyGurun', 16, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3f86d6'); g.addColorStop(.42, '#9cc9ef'); g.addColorStop(.52, '#f8e2b8'); g.addColorStop(1, '#e9c58f'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  skyMesh.material.needsUpdate = true; sunMesh.visible = true; sunMesh.material.color.set('#fff6d6');
  scene.fog = new THREE.Fog('#f0d9ad', 60, 200);
  const sandT = canvasTex('sand', 128, 128, (c, w, h) => { c.fillStyle = '#e6c387'; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(190,140,80,.25)' : 'rgba(255,240,200,.4)'; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } c.strokeStyle = 'rgba(180,130,70,.25)'; c.lineWidth = 2; for (let y = 10; y < h; y += 22) { c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x / 12) * 4); c.stroke(); } });
  sandT.wrapS = sandT.wrapT = THREE.RepeatWrapping; sandT.repeat.set(18, 12);
  const g0 = SOLIDS[0], W0 = g0.x2 - g0.x1, D0 = g0.z2 - g0.z1;
  const ground = new THREE.Mesh(new THREE.BoxGeometry(W0, .4, D0), toon('#ffffff', { map: sandT })); ground.position.y = -.2; add(ground);
  const cliff = new THREE.Mesh(new THREE.BoxGeometry(W0 - .4, 12, D0 - .4), toon('#b8854f')); cliff.position.y = -6.2; add(cliff);
  for (const r of STAGE.water) { // oasis
    const waterT = canvasTex('oasis', 128, 128, (c, w, h) => { c.fillStyle = '#2f9fb8'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let y = 8; y < h; y += 16) { c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x / 10) * 3); c.stroke(); } });
    waterT.wrapS = waterT.wrapT = THREE.RepeatWrapping; waterT.repeat.set(3, 3);
    const sx = (r.x2 - r.x1) / 2 + .4, sz = (r.z2 - r.z1) / 2 + .4, cx = (r.x1 + r.x2) / 2, cz = (r.z1 + r.z2) / 2;
    const rim = new THREE.Mesh(new THREE.CircleGeometry(1, 32), toon('#7fb95a')); rim.rotation.x = -Math.PI / 2; rim.scale.set(sx + 1.2, sz + 1.2, 1); rim.position.set(cx, .015, cz); add(rim);
    const water = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ map: waterT, transparent: true, opacity: .9 })); water.rotation.x = -Math.PI / 2; water.scale.set(sx, sz, 1); water.position.set(cx, .03, cz); add(water);
    ENV.oasisT = waterT;
    for (const [px, pz] of [[r.x1 - 1, r.z1 + 1], [r.x2 + 1, r.z2 - 1], [r.x2 + .5, r.z1 - .5]]) { // pohon kurma (hiasan)
      const tr = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(.18, .26, 4.2, 8), toon('#8a6038'))); tr.position.set(px, 2.1, pz); tr.rotation.z = .12; add(tr);
      for (let k = 0; k < 6; k++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(.35, 2.4, 4), toon('#3f8f3f')); lf.position.set(px + .25 + Math.sin(k) * .9, 4.1, pz + Math.cos(k) * .9); lf.rotation.set(Math.cos(k) * 1.2, 0, -Math.sin(k) * 1.2); add(lf); }
    }
  }
  const stoneM = toon('#d8b47a'), stoneD = toon('#c49a5e'), rockM = toon('#b77a4a'), sandM = toon('#ecca8e'), tentM = toon('#d94b3d'), cactM = toon('#4f9a4a');
  for (const s2 of SOLIDS.slice(1)) {
    const w = s2.x2 - s2.x1, d = s2.z2 - s2.z1, by = Math.max(0, s2.bottom), h = s2.top - by, cx = (s2.x1 + s2.x2) / 2, cz = (s2.z1 + s2.z2) / 2;
    if (s2.kind === 'kaktus') {
      const g = new THREE.Group(); g.position.set(cx, 0, cz); add(g);
      const body = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(.28, .3, 2.4, 10), cactM), 1.05); body.position.y = 1.2; g.add(body);
      for (const sx of [-1, 1]) { const arm = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .8, 8), cactM), 1.06); arm.position.set(sx * .45, 1.4 + (sx > 0 ? .3 : 0), 0); g.add(arm); const el = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .4, 8), cactM), 1.06); el.rotation.z = Math.PI / 2; el.position.set(sx * .3, 1.05 + (sx > 0 ? .3 : 0), 0); g.add(el); }
      const fl = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), toon('#ff7ab8')); fl.position.y = 2.45; g.add(fl);
      continue;
    }
    const m = s2.kind === 'piramid' ? (s2.top > 5 ? stoneD : stoneM) : s2.kind === 'tiang' ? stoneM : s2.kind === 'batu' ? rockM : s2.kind === 'tembok' ? stoneD : s2.kind === 'bukit' ? sandM : tentM;
    if (s2.kind === 'tenda') {
      const base = withOutline(new THREE.Mesh(new THREE.BoxGeometry(w, h * .6, d), toon('#f1e2c4')), 1.02); base.position.set(cx, h * .3, cz); add(base);
      const roof = withOutline(new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * .75, h * .5, 4), tentM), 1.02); roof.rotation.y = Math.PI / 4; roof.position.set(cx, h * .6 + h * .25, cz); roof.scale.z = d / w; add(roof);
      continue;
    }
    const b = withOutline(new THREE.Mesh(s2.kind === 'tiang' ? new THREE.CylinderGeometry(w / 2, w / 2 + .1, h, 12) : new THREE.BoxGeometry(w, h, d), m), 1.02); b.position.set(cx, by + h / 2, cz); add(b);
    if (s2.kind === 'tiang') { const cap = new THREE.Mesh(new THREE.BoxGeometry(w + .3, .3, d + .3), stoneD); cap.position.set(cx, s2.top - .15, cz); add(cap); }
  }
  for (const o of ONEWAY) { const w = o.x2 - o.x1, d = o.z2 - o.z1; const pl = withOutline(new THREE.Mesh(new THREE.BoxGeometry(w, .3, d), toon('#a8743f')), 1.02); pl.position.set((o.x1 + o.x2) / 2, o.top - .15, (o.z1 + o.z2) / 2); add(pl); }
  for (let i = 0; i < 30; i++) { // bukit pasir jauh
    const a = rnd(-Math.PI, Math.PI), r = rnd(90, 150), hgt = rnd(8, 22), rad = rnd(20, 40);
    const dn = new THREE.Mesh(new THREE.SphereGeometry(rad, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#e2bb7d' })); dn.scale.y = hgt / rad; dn.position.set(Math.cos(a) * r, -14, Math.sin(a) * r); add(dn);
  }
  const N = 500, pos = new Float32Array(N * 3); // pasir terbawa angin
  for (let i = 0; i < N; i++) { pos[i * 3] = rnd(-50, 50); pos[i * 3 + 1] = rnd(0, 6); pos[i * 3 + 2] = rnd(-32, 32); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  snowPts = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#f3d9a6', size: .12, transparent: true, opacity: .7, depthWrite: false })); add(snowPts);
}
function animateStage() {
  if (!snowPts || !snowPts.parent) return;
  const me = G && G.fighters[G.me];
  for (const T0 of TREES) { // pohon yang menghalangi jagoanmu jadi tembus pandang
    const dz = me ? T0.z - me.pos.z : -1, hide = me && dz > .3 && T0.z < camera.position.z + 1 && Math.abs(T0.x - (me.pos.x + (camera.position.x - me.pos.x) * dz / Math.max(1, camera.position.z - me.pos.z))) < 2.4;
    const op = T0.op + ((hide ? .28 : 1) - T0.op) * .15; if (Math.abs(op - T0.op) < .002) continue;
    T0.op = op; T0.mats.forEach(m => { m.opacity = op; m.depthWrite = op > .95; }); T0.outl.forEach(o => { o.visible = op > .95; });
  }
  const a = snowPts.geometry.attributes.position, t = performance.now() / 1000;
  if (STAGE.forest) {
    for (let i = 0; i < a.count; i++) { let y = a.getY(i) - .02; if (y < 0) y = 14; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t * 1.3 + i) * .02); }
    a.needsUpdate = true;
    if (ENV && ENV.flow) for (const F0 of ENV.flow) { if (F0.t) F0.t.offset.y = (F0.t.offset.y + F0.v) % 1; if (F0.foam) F0.foam.material.opacity = .45 + Math.sin(t * 6 + F0.z) * .12; }
    if (G && G.t % 3 === 0) for (const [z, y0] of [[-13.5, .1], [-16.5, 1], [-20, 2.8], [-22, 4.6]]) G.parts.push(mkPart(rnd(-2.8, 2.8), y0 + .2, z, '#e8f7ff', rnd(-.6, .6), rnd(.8, 2), rnd(0, 1), 22, .1));
    return;
  }
  if (STAGE.sand) { for (let i = 0; i < a.count; i++) { let x = a.getX(i) + .16; if (x > 50) x = -50; a.setX(i, x); a.setY(i, Math.max(.05, a.getY(i) + Math.sin(t * 2 + i) * .01)); } a.needsUpdate = true; if (ENV && ENV.oasisT) { ENV.oasisT.offset.x = (t * .05) % 1; ENV.oasisT.offset.y = (t * .03) % 1; } return; }
  for (let i = 0; i < a.count; i++) { let y = a.getY(i) - .045; if (y < 0) y = 22; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t + i) * .006); }
  a.needsUpdate = true;
}
const ICE_CELL = .6; const iceKey = (x, z) => Math.round(x / ICE_CELL) + ',' + Math.round(z / ICE_CELL);
function frozenAt(x, z) { return !!(G && G.iceCells && G.iceCells.has(iceKey(x, z))); }
function addPuddle(x, z, r, yHint) { // genangan air sementara (8 detik); dekat genangan lain = gabung dan diperbarui
  if (!G || G.net === 'client') return; G.puddles = G.puddles || [];
  const y = groundAt(x, z, (yHint ?? 0) + 2); if (y === -Infinity) return;
  for (const p of G.puddles) if (!p.ice && Math.abs(p.y - y) < .3 && Math.hypot(p.x - x, p.z - z) < Math.min(p.r, r) * .6) { p.life = PUDDLE_LIFE; p.r = Math.max(p.r, r); return; }
  G.puddles.push({ id: ++G.uid, x, z, y, r, life: PUDDLE_LIFE }); if (G.puddles.length > 70) G.puddles.shift();
}
function inPuddle(f) { if (!G || !G.puddles || !G.puddles.length || !f.onGround) return false; for (const p of G.puddles) if (!p.ice && Math.abs(f.pos.y - p.y) < .45 && (f.pos.x - p.x) ** 2 + (f.pos.z - p.z) ** 2 < p.r * p.r) return true; return false; }
function onIcePuddle(f) { if (!G || !G.puddles || !f.onGround) return false; for (const p of G.puddles) if (p.ice && Math.abs(f.pos.y - p.y) < .45 && (f.pos.x - p.x) ** 2 + (f.pos.z - p.z) ** 2 < p.r * p.r) return true; return false; }
function syncPuddles() { // tampilan genangan: air biru bening dengan riak putih, memudar di detik terakhir
  if (!G) return; const L = G.puddles || [], M = G.pdMesh || (G.pdMesh = new Map());
  for (const p of L) { let m = M.get(p.id);
    if (!m) { m = new THREE.Group(); const w = new THREE.Mesh(geo('pdDisc', () => new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: '#3fa9f5', transparent: true, opacity: .5, depthWrite: false }));
      const rp = new THREE.Mesh(geo('pdRipple', () => new THREE.RingGeometry(.82, .9, 40).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: '#e6f8ff', transparent: true, opacity: .6, depthWrite: false })); m.add(w, rp); m.userData = { w, rp, ph: Math.random() * 6 }; fxGroup.add(m); M.set(p.id, m); }
    const fade = Math.min(1, p.life / 60); m.position.set(p.x, p.y + .03 + (p.id % 7) * .002, p.z); m.scale.setScalar(p.r);
    if (!!p.ice !== !!m.userData.ice) { m.userData.ice = !!p.ice; m.userData.w.material.color.set(p.ice ? '#dff3ff' : '#3fa9f5'); }
    if (p.ice) { m.userData.w.material.opacity = .82 * fade; m.userData.rp.scale.setScalar(.96); m.userData.rp.material.opacity = .5 * fade; continue; }
    m.userData.w.material.opacity = .5 * fade; const q = ((G.t * .02 + m.userData.ph) % 1); m.userData.rp.scale.setScalar(.35 + q * .65); m.userData.rp.material.opacity = .6 * (1 - q) * fade; }
  for (const [id, m] of M) if (!L.some(p => p.id === id)) { fxGroup.remove(m); M.delete(id); }
}
function inWater(f) { if (inPuddle(f)) return true; if (STAGE.moba) return !!(f.onGround && inRiver(f.pos.x, f.pos.z, f.pos.y)); if (STAGE.water && STAGE.water.length && f.onGround && f.pos.y < .1 && !frozenAt(f.pos.x, f.pos.z)) for (const r of STAGE.water) if (f.pos.x > r.x1 && f.pos.x < r.x2 && f.pos.z > r.z1 && f.pos.z < r.z2) return true;
  const L = ENV && ENV.lake; if (!L || L.state !== 'air' || !f.onGround || f.pos.y > .1) return false; const r = L.r; return f.pos.x > r.x1 && f.pos.x < r.x2 && f.pos.z > r.z1 && f.pos.z < r.z2; }
function onIce(f) { if (f.jogetT > 0) return false; /* joget: tidak licin di es atau minyak */ if (f.onGround && f.pos.y < .1 && frozenAt(f.pos.x, f.pos.z)) return true; if (onOil(f)) return true; if (onIcePuddle(f)) return true; if (ENV && ENV.lake && ENV.lake.state !== 'es') return false; if (!f.onGround || f.pos.y > .05) return false; for (const r of STAGE.ice) if (f.pos.x > r.x1 && f.pos.x < r.x2 && f.pos.z > r.z1 && f.pos.z < r.z2) return true; return false; }

/* ================= PANDANGAN (KABUT ALA DOTA) =================
   Tiap tim melihat sejauh VISION.radius dari setiap anggotanya. Bangunan, pohon, batu dan tebing menghalangi garis pandang.
   Dataran tinggi: dari bawah, lawan di atas hanya kelihatan kalau ia berdiri di pinggir; dari atas, yang di bawah kelihatan. */
const VISION = { radius: 27, every: 4, eye: 1.5, chest: 1.0, highStep: 1.0, edge: .6, cell: 2, fogEvery: 10 }; // edge: lawan di atas harus berdiri sejauh ini dari tepi supaya kelihatan dari bawah
const THIN_KIND = { pohon: 1, kaktus: 1, tiang: 1 };
function fogOn() { return !!(G && G.fog); }
function segBlocked(ax, ay, az, bx, by, bz, ga, gb) { // garis pandang terhalang benda padat? (lantai dasar dan benda yang sedang dipijak diabaikan)
  const S = SOLIDS, mnx = Math.min(ax, bx), mxx = Math.max(ax, bx), mnz = Math.min(az, bz), mxz = Math.max(az, bz), mny = Math.min(ay, by), dx = bx - ax, dy = by - ay, dz = bz - az;
  for (let i = 1; i < S.length; i++) { const s = S[i];
    if (s.off || s.x2 < mnx || s.x1 > mxx || s.z2 < mnz || s.z1 > mxz || s.top < mny) continue;
    if ((s.top <= ga + .05 && ax > s.x1 && ax < s.x2 && az > s.z1 && az < s.z2) || (s.top <= gb + .05 && bx > s.x1 && bx < s.x2 && bz > s.z1 && bz < s.z2)) continue;
    let t0 = 0, t1 = 1, ok = true;
    for (const [o, d, lo, hi] of [[ax, dx, s.x1, s.x2], [ay, dy, s.bottom, s.top], [az, dz, s.z1, s.z2]]) {
      if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { ok = false; break; } continue; }
      let ta = (lo - o) / d, tb = (hi - o) / d; if (ta > tb) { const q = ta; ta = tb; tb = q; }
      if (ta > t0) t0 = ta; if (tb < t1) t1 = tb; if (t0 > t1) { ok = false; break; } }
    if (ok) return true; }
  return false;
}
function levelOf(f) { const g = groundAt(f.pos.x, f.pos.z, f.pos.y + .1); return g > -Infinity ? g : f.pos.y; }
function visSources(team) { // sumber pandangan tim: jagoan dan teman, bayangan/klon Cyo, bayangan cahaya Atahiro
  const out = G.fighters.filter(a => a.team === team && !a.out && !a.ko && !a.sucked).map(a => ({ x: a.pos.x, y: a.pos.y + VISION.eye * scaleOf(a), z: a.pos.z, g: levelOf(a), eye: a.eyeT > 0, r: TIPE[tipeOf(a.d)].vision })); // jarak pandang menurut tipe jagoan
  const lv = (x, y, z) => { const g = groundAt(x, z, y + .1); return g > -Infinity ? g : y; };
  for (const sh of G.shades || []) if (!sh.dead && sh.team === team && sh.x !== undefined) { if (sh.kopdes && sh.solid) { out.push({ x: sh.x, y: sh.solid.top + .4, z: sh.z, g: sh.solid.top, eye: false, r: TPL.kopdes.vision }); continue; } out.push({ x: sh.x, y: sh.y + VISION.eye, z: sh.z, g: lv(sh.x, sh.y, sh.z), eye: false }); } // Kopdes: unit tim, melihat dari atapnya (14 m)
  for (const f of G.fighters) if (f.team === team && !f.out && f.casters) for (const C of f.casters) out.push({ x: C.x, y: C.y + VISION.eye + mountY(f), z: C.z, g: lv(C.x, C.y, C.z), eye: false });
  if (G.units) for (const u of G.units) if (!u.dead && u.team === team) out.push({ x: u.x, y: (u.solid ? u.solid.top : u.y + 1) + .4, z: u.z, g: u.solid ? u.solid.top : u.y, eye: false, r: u.vision }); // Perang Menara: menara dan pasukan ikut memberi pandangan
  return out;
}
function canSeeAt(src, x, y, z, g, edgeFn) { // src melihat titik (x, dada y, z) yang berdiri di ketinggian g?
  const dx = x - src.x, dz = z - src.z, d = Math.hypot(dx, dz); if (d > (src.r || VISION.radius)) return false;
  if (g - src.g >= VISION.highStep && !edgeFn(d)) return false; // dataran tinggi: dari bawah hanya pinggirnya yang kelihatan
  return !segBlocked(src.x, src.y, src.z, x, y, z, src.g, g);
}
function canSeeFighter(src, o) {
  if (src.eye) return true; // Mata Elang: semua kelihatan
  const og = levelOf(o), ox = o.pos.x, oz = o.pos.z;
  return canSeeAt(src, ox, o.pos.y + VISION.chest, oz, og, d => { const k = VISION.edge / (d || 1), ex = ox + (src.x - ox) * k, ez = oz + (src.z - oz) * k; return groundAt(ex, ez, og + .1) < og - .5; });
}
function ensureVision() {
  const key = G.t - G.t % VISION.every; if (G.visKey === key && G.vis) return; G.visKey = key; G.vis = new Map();
  const teams = [...new Set(G.fighters.map(f => f.team))];
  for (const t of teams) { const src = visSources(t), seen = new Set();
    for (const o of G.fighters) { if (o.team === t || o.out) continue; if (src.some(s => canSeeFighter(s, o))) seen.add(o); }
    G.vis.set(t, seen); }
}
function teamSees(team, o) { if (!fogOn() || !o || o.team === team) return true; ensureVision(); const s = G.vis.get(team); return !s || s.has(o); }
function viewerSees(o) { const v = G.fighters[G.me]; if (!v || v.out) return true; return teamSees(v.team, o); } // pemain yang sudah gugur menonton tanpa kabut
function viewerSeesPoint(x, y, z) { if (!fogOn()) return true; const v = G.fighters[G.me]; if (!v || v.out) return true;
  const g0 = groundAt(x, z, y + .1), g = g0 > -Infinity ? g0 : y;
  return visSources(v.team).some(s => s.eye || canSeeAt(s, x, y + VISION.chest, z, g, d => { const k = VISION.edge / (d || 1); return groundAt(x + (s.x - x) * k, z + (s.z - z) * k, g + .1) < g - .5; })); }
function staticGround(x, z) { let best = STAGE.terrain ? STAGE.terrain(x, z) : 0; for (const s of SOLIDS) if (!THIN_KIND[s.kind] && x > s.x1 && x < s.x2 && z > s.z1 && z < s.z2 && s.top > best) best = s.top; return best; }
function buildFog() { // lapisan kabut gelap yang mengikuti tinggi tanah; terang di daerah yang kelihatan oleh timmu
  if (G.fogMesh) { fxGroup.remove(G.fogMesh); G.fogMesh = null; } if (!fogOn()) return;
  const B = STAGE.bounds, C = VISION.cell, cols = Math.ceil((B.x2 - B.x1) / C), rows = Math.ceil((B.z2 - B.z1) / C);
  const cg = new Float32Array(cols * rows), edge = new Uint8Array(cols * rows), cur = new Float32Array(cols * rows).fill(1);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cg[r * cols + c] = staticGround(B.x1 + (c + .5) * C, B.z1 + (r + .5) * C);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const h = cg[r * cols + c], x = B.x1 + (c + .5) * C, z = B.z1 + (r + .5) * C, e = C / 2 + VISION.edge * .5; if (h > .5 && [[e, 0], [-e, 0], [0, e], [0, -e]].some(([ox, oz]) => staticGround(x + ox, z + oz) < h - .5)) edge[r * cols + c] = 1; } // kotak kabut yang memuat tepi dataran tinggi
  const cv = document.createElement('canvas'); cv.width = cols; cv.height = rows; const ctx = cv.getContext('2d'), img = ctx.createImageData(cols, rows);
  const tex = new THREE.CanvasTexture(cv); tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter;
  const geoF = new THREE.PlaneGeometry(B.x2 - B.x1, B.z2 - B.z1, cols * 2, rows * 2).rotateX(-Math.PI / 2); const p = geoF.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (B.x1 + B.x2) / 2, z = p.getZ(i) + (B.z1 + B.z2) / 2; p.setX(i, x); p.setZ(i, z); p.setY(i, staticGround(x, z) + .09); }
  geoF.computeBoundingSphere();
  const m = new THREE.Mesh(geoF, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.renderOrder = 2; fxGroup.add(m);
  G.fogMesh = m; G.fog2 = { cols, rows, C, cg, edge, cur, ctx, img, tex, want: new Uint8Array(cols * rows) };
}
function updateFog() {
  const F = G.fog2; if (!F || !G.fogMesh) return; const v = G.fighters[G.me];
  if (!v || v.out) { G.fogMesh.visible = false; return; } G.fogMesh.visible = true;
  if (G.t % VISION.fogEvery === 0) { const B = STAGE.bounds, { cols, rows, C, cg, edge, want } = F; want.fill(0); 
    for (const s of visSources(v.team)) { if (s.eye) { want.fill(1); break; } const R = s.r || VISION.radius;
      const c0 = Math.max(0, Math.floor((s.x - R - B.x1) / C)), c1 = Math.min(cols - 1, Math.floor((s.x + R - B.x1) / C)), r0 = Math.max(0, Math.floor((s.z - R - B.z1) / C)), r1 = Math.min(rows - 1, Math.floor((s.z + R - B.z1) / C));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { const i = r * cols + c; if (want[i]) continue; const x = B.x1 + (c + .5) * C, z = B.z1 + (r + .5) * C, g = cg[i];
        if (canSeeAt(s, x, g + VISION.chest, z, g, () => !!edge[i])) want[i] = 1; } } }
  const { cur, want, img, ctx, tex } = F, d = img.data; let ch = false;
  for (let i = 0; i < cur.length; i++) { const t = want[i] ? 0 : 1, nv = cur[i] + (t - cur[i]) * .2; if (Math.abs(nv - cur[i]) > .002 || G.t < 3) { cur[i] = nv; ch = true; } const k = i * 4; d[k] = 8; d[k + 1] = 12; d[k + 2] = 30; d[k + 3] = Math.round(cur[i] * 185); }
  if (ch) { ctx.putImageData(img, 0, 0); tex.needsUpdate = true; }
}

/* ---- Model 3D gratis (CC0) dari file .glb: dimuat belakangan saat dipakai; kalau gagal, model bawaan tetap dipakai ---- */
const GLB = { files: { iblis: 'model/bara-iblis.glb', meteor: 'model/batu-meteor.glb' }, got: {}, wait: {}, meta: {}, loader: null };
const GLB_HERO = {}; // tubuh yang diganti model .glb (gerakannya tetap dari pose bawaan). Kosong: Panglima Bara kini memakai badan halus dari kode (buildSmoothDemon); isi { 'panglima-bara': 'iblis' } untuk kembali ke model .glb
function loadGLB(key) {
  if (GLB.got[key] !== undefined || GLB.wait[key] || typeof document === 'undefined') return;
  GLB.wait[key] = (async () => {
    try {
      if (!GLB.loader) { const m = await import('./lib/gltf-loader.js'); GLB.loader = new (m.makeGLTFLoader(THREE))(); }
      const g = await GLB.loader.loadAsync(GLB.files[key] + '?v=' + BUILD);
      g.scene.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g.scene); GLB.meta[key] = { h: b.max.y - b.min.y, minY: b.min.y, size: b.getSize(new THREE.Vector3()) }; // tulang diperbarui dulu supaya ukuran model bertulang benar
      GLB.got[key] = g;
    } catch (e) { GLB.got[key] = null; console.warn('Model 3D gagal dimuat, pakai model bawaan:', key, e && e.message); }
    GLB.wait[key] = null;
  })();
}
function glbPreload(fighters) { for (const f of fighters) { const k = GLB_HERO[f.d.id]; if (k) loadGLB(k); if (f.d.jurus.some(j => j.jenis === 'meteor')) loadGLB('meteor'); } }
function cloneSkinned(src) { // seperti SkeletonUtils.clone: tulang ikut disalin supaya tiap jagoan punya rangka sendiri
  const out = src.clone(true), map = new Map();
  (function walk(a, b) { map.set(a, b); for (let i = 0; i < a.children.length; i++) walk(a.children[i], b.children[i]); })(src, out);
  src.traverse(o => { if (!o.isSkinnedMesh) return; const c = map.get(o); c.skeleton = new THREE.Skeleton(o.skeleton.bones.map(b => map.get(b)), o.skeleton.boneInverses); c.bind(c.skeleton, o.bindMatrix); });
  return out;
}
let GLB_OUTLINE = null;
function glbOutlineMat() { // garis tepi hitam untuk model bertulang: permukaan didorong keluar sepanjang normal
  if (GLB_OUTLINE) return GLB_OUTLINE;
  GLB_OUTLINE = new THREE.MeshBasicMaterial({ color: 0x1a1024, side: THREE.BackSide });
  GLB_OUTLINE.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', 'transformed += normalize( objectNormal ) * 0.022;\n#include <project_vertex>'); };
  return GLB_OUTLINE;
}
const GLB_LIMBS = [['armR', 'UpperArm'], ['elbR', 'LowerArm'], ['armL', 'UpperArm'], ['elbL', 'LowerArm'], ['legR', 'UpperLeg'], ['kneeR', 'LowerLeg'], ['legL', 'UpperLeg'], ['kneeL', 'LowerLeg']];
function attachGLB(P, key) {
  const g = GLB.got[key], meta = GLB.meta[key], m = cloneSkinned(g.scene), holder = new THREE.Group(); holder.add(m);
  const bones = {}; m.traverse(o => { if (o.isBone) bones[o.name] = o; });
  const extra = [];
  m.traverse(o => { if (!o.isMesh) return; if (/trident/i.test(o.name)) { o.visible = false; return; } // trisula bawaan model disembunyikan: Bara bertarung dengan tangan berapi
    const mat = toon('#ffffff', { map: o.material.map || null }); o.material = mat; P.mats.push(mat);
    if (o.isSkinnedMesh) { const ol = new THREE.SkinnedMesh(o.geometry, glbOutlineMat()); ol.bind(o.skeleton, o.bindMatrix); ol.frustumCulled = false; extra.push([o.parent, ol]); } o.frustumCulled = false; });
  for (const [par, ol] of extra) par.add(ol);
  P.root.updateMatrixWorld(true); const pb = new THREE.Box3().setFromObject(P.body), H = Math.max(1.4, pb.max.y - P.root.position.y) / (P.root.scale.y || 1);
  const k = H * 1.02 / meta.h; m.scale.setScalar(k); m.position.y = -meta.minY * k;
  P.root.add(holder); holder.updateMatrixWorld(true);
  // sisi kiri/kanan dicocokkan lewat posisi, bukan nama, supaya tidak tertukar
  const lx = o => holder.worldToLocal(o.getWorldPosition(new THREE.Vector3())).x, pairs = [];
  for (const [src, bn] of GLB_LIMBS) { const S = P[src]; if (!S) continue; const want = Math.sign(lx(S)) || 1;
    const b = ['.L', '.R', 'L', 'R', '_L', '_R'].map(sfx => bones[bn + sfx]).filter(Boolean).find(b => Math.sign(lx(b)) === want); if (b) pairs.push({ src: S, bone: b, rest: b.quaternion.clone() }); }
  const hips = bones.Hips ? { bone: bones.Hips, rest: bones.Hips.quaternion.clone() } : null;
  P.glb = { holder, pairs, hips, key }; P.body.visible = false;
  if (P.glbKeep) { driveGLB(P); const pr = pairs.find(q => q.src === P.elbR) || pairs.find(q => q.src === P.armR); // benda yang dipegang (pedang api) pindah ke tulang lengan bawah model
    if (pr) { const tip = pr.bone.children.find(c => c.isBone), len = tip ? tip.position.length() : .5; for (const o of P.glbKeep) { pr.bone.attach(o); o.position.set(0, len * .95, 0); } } }
}
const _gq1 = new THREE.Quaternion(), _gq2 = new THREE.Quaternion(), _gq3 = new THREE.Quaternion(), _gv1 = new THREE.Vector3(), _gv2 = new THREE.Vector3(), _UP = new THREE.Vector3(0, 1, 0), _DOWN = new THREE.Vector3(0, -1, 0);
function driveGLB(P) { // tulang model .glb diarahkan mengikuti lengan dan kaki model bawaan yang tidak terlihat, jadi semua gaya pukulan tetap jalan
  const Gm = P.glb; Gm.holder.position.y = P.body.position.y; Gm.holder.scale.y = P.body.scale.y; P.root.updateMatrixWorld(true);
  if (Gm.hips) { const B = Gm.hips.bone; B.quaternion.copy(Gm.hips.rest); B.parent.getWorldQuaternion(_gq1); P.root.getWorldQuaternion(_gq2); _gq3.copy(_gq2).multiply(P.body.quaternion).multiply(_gq2.invert()); // putaran badan (condong, memutar) dalam ruang dunia
    _gq2.copy(_gq1).multiply(B.quaternion).premultiply(_gq3); B.quaternion.copy(_gq1.invert()).multiply(_gq2); B.updateMatrixWorld(true); }
  for (const pr of Gm.pairs) {
    pr.src.getWorldQuaternion(_gq1); _gv1.copy(_DOWN).applyQuaternion(_gq1); // arah ruas di model bawaan (menjuntai ke bawah saat diam)
    pr.bone.quaternion.copy(pr.rest); pr.bone.parent.getWorldQuaternion(_gq2); _gq3.copy(_gq2).multiply(pr.bone.quaternion);
    _gv2.copy(_UP).applyQuaternion(_gq3); _gq1.setFromUnitVectors(_gv2, _gv1); _gq3.premultiply(_gq1);
    pr.bone.quaternion.copy(_gq2.invert()).multiply(_gq3); pr.bone.updateMatrixWorld(true);
  }
}
function glbSkin(P, d) { const key = GLB_HERO[d.id]; if (!key) return; if (!P.glb) { const g = GLB.got[key]; if (g === undefined) { loadGLB(key); return; } if (!g) return; attachGLB(P, key); } driveGLB(P); }
function glbRock() { // batu meteor dari .glb, diberi warna bara yang menyala
  const g = GLB.got.meteor; if (!g) return null; let src = null; g.scene.traverse(o => { if (o.isMesh && !src) src = o; }); if (!src) return null;
  const mat = pm('meteorGlbM', () => toon('#ffffff', { map: src.material.map, emissive: '#ff5a14', emissiveMap: src.material.map, emissiveIntensity: .75 }));
  const s = GLB.meta.meteor.size, k = 1.15 / Math.max(s.x, s.y, s.z), r = new THREE.Mesh(src.geometry, mat); r.scale.setScalar(k);
  r.geometry.computeBoundingBox(); const c = r.geometry.boundingBox.getCenter(new THREE.Vector3()); r.position.copy(c).multiplyScalar(-k); const w = new THREE.Group(); w.add(r); return w;
}
/* ---- Api: shader lidah api yang bergerak (noise naik ke atas), menghadap kamera seperti sprite ---- */
const FLAME_T = { value: 0 };
const FLAME_VS = 'varying vec2 vUv; void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(0., 0., 0., 1.); mv.xy += position.xy * vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); gl_Position = projectionMatrix * mv; }';
const FLAME_FS = `uniform float uT; uniform float uOp; uniform float uSeed; uniform vec3 uCol; varying vec2 vUv;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
void main() {
  float t = uT + uSeed, y = vUv.y;
  float n = vn(vec2(vUv.x * 4. + uSeed * 7., y * 3. - t * 2.6)) * .65 + vn(vec2(vUv.x * 9. + uSeed, y * 7. - t * 4.3)) * .35;
  float x = (vUv.x - .5) * 2. + (n - .5) * .9 * y;
  float w = mix(.9, .05, pow(y, .75));
  float s = 1. - smoothstep(w * .15, w, abs(x));
  float body = s * smoothstep(0., .12, y) * (1. - smoothstep(.45, 1., y + (n - .5) * .6));
  body *= smoothstep(.1, .5, n + (1. - y) * .55); // lidah api pecah-pecah di bagian atas
  float k = clamp(body * 1.5 - y * .6, 0., 1.);
  vec3 c = mix(vec3(.5, .05, .01), vec3(1., .36, .04), smoothstep(.05, .5, k)); c = mix(c, vec3(1., .78, .4), smoothstep(.7, 1., k));
  float a = body * (.45 + .4 * k) * uOp; if (a < .01) discard;
  gl_FragColor = vec4(c * uCol, a);
}`;
function flameMat(col) { const u = { uT: FLAME_T, uOp: { value: 1 }, uSeed: { value: Math.random() * 40 }, uCol: { value: new THREE.Color(col) } };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: FLAME_VS, fragmentShader: FLAME_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  Object.defineProperty(m, 'opacity', { get: () => u.uOp.value, set: v => { u.uOp.value = v; }, configurable: true }); m.color = u.uCol.value; return m; }

/* ---- Badan halus dari kode (dicoba di Panglima Bara): kapsul dan lathe yang menyatu, otot, bahan kulit/kain/logam berbeda, cahaya tepi, tekstur kanvas.
   Sendinya sama dengan model bawaan (armR/elbR/legR/kneeR/body/head/wings), jadi applyPose dan semua gaya gerak tetap bisa dipakai. Cara ini bisa dipakai lagi untuk jagoan lain. ---- */
function rimify(m, col, pow = 2.5, k = .9) { // cahaya tepi: pinggir badan berpendar seperti disinari dari belakang
  m.onBeforeCompile = sh => { sh.uniforms.uRim = { value: new THREE.Color(col) };
    sh.fragmentShader = 'uniform vec3 uRim;\n' + sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n  reflectedLight.indirectDiffuse += uRim * ' + k.toFixed(2) + ' * pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), ' + pow.toFixed(1) + ' );'); };
  m.customProgramCacheKey = () => 'rim|' + col + '|' + pow + '|' + k; return m;
}
function veinTex(glow) { // kulit iblis: merah tua belang, retakan bara menyala (glow = peta cahaya saja)
  return canvasTex('urat|' + glow, 256, 256, (c, w, h) => {
    const rng = seeded(glow ? 91 : 91); c.fillStyle = glow ? '#000000' : '#5e1210'; c.fillRect(0, 0, w, h);
    if (!glow) for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${rng() < .5 ? '30,4,4' : '120,30,22'},${.08 + rng() * .12})`; c.beginPath(); c.arc(rng() * w, rng() * h, 3 + rng() * 14, 0, 7); c.fill(); }
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (let v = 0; v < 18; v++) { let x = rng() * w, y = rng() * h, a = rng() * 6.28; c.beginPath(); c.moveTo(x, y);
      for (let s = 0; s < 9; s++) { a += (rng() - .5) * 1.3; x += Math.cos(a) * 11; y += Math.sin(a) * 11; c.lineTo(x, y); }
      c.strokeStyle = glow ? 'rgba(255,170,60,.95)' : 'rgba(255,120,40,.85)'; c.lineWidth = 1.2 + rng() * 1.6; c.stroke(); }
  });
}
function membraneTex() { // selaput sayap: gelap di pangkal, merah menyala di pinggir, urat menyebar
  return canvasTex('selaput', 256, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, h, w, 0); g.addColorStop(0, '#2a0606'); g.addColorStop(.6, '#7a120c'); g.addColorStop(1, '#ff5a1a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const rng = seeded(17); c.strokeStyle = 'rgba(20,2,2,.55)'; c.lineWidth = 2;
    for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(0, h); let x = 0, y = h; const a = -.15 - i / 14 * 1.3; for (let s = 0; s < 8; s++) { x += Math.cos(a + (rng() - .5) * .4) * 34; y += Math.sin(a + (rng() - .5) * .4) * 34; c.lineTo(x, y); } c.stroke(); }
  });
}
function softGlowTex(col) { return canvasTex('cahayaLembut|' + col, 64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 32, 1, 32, 32, 31), k = new THREE.Color(col), rgb = [k.r, k.g, k.b].map(v => Math.round(v * 255)).join(','); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(.55, `rgba(${rgb},.55)`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, w, h); }); }
function softShadowTex() { return canvasTex('bayangLembut', 64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }); }
function taperCap(key, rT, rB, L) { // ruas tangan/kaki: kapsul yang mengecil ke bawah, pangkalnya di titik 0 lalu turun sepanjang L
  return geo(key, () => { const g = new THREE.CapsuleGeometry(rT, L, 6, 14); g.translate(0, -L / 2, 0); const a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const t = clamp(-a.getY(i) / L, 0, 1), k = 1 + (rB / rT - 1) * t; a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } g.computeVertexNormals(); return g; });
}
function blob(key, rx, ry, rz) { return geo(key, () => { const g = new THREE.SphereGeometry(1, 16, 12); g.scale(rx, ry, rz); return g; }); }
function hornGeo(key) { // tanduk melengkung yang meruncing
  return geo(key, () => { const crv = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(.08, .12, -.02), new THREE.Vector3(.13, .27, -.1), new THREE.Vector3(.1, .4, -.22)]);
    const g = new THREE.TubeGeometry(crv, 16, .045, 8, false), a = g.attributes.position, seg = 16, rad = 8;
    for (let i = 0; i <= seg; i++) { const p = crv.getPointAt(i / seg), k = 1 - i / seg * .92; for (let j = 0; j <= rad; j++) { const n = i * (rad + 1) + j; a.setXYZ(n, p.x + (a.getX(n) - p.x) * k, p.y + (a.getY(n) - p.y) * k, p.z + (a.getZ(n) - p.z) * k); } }
    g.computeVertexNormals(); return g; });
}
function buildSmoothDemon(d) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const P = { root, body, mats: [], own: [], faceMat: new THREE.MeshBasicMaterial(), faces: {}, smooth: true };
  const S = (o, rim) => { const m = new THREE.MeshStandardMaterial(o); if (rim) rimify(m, rim[0], rim[1], rim[2]); P.mats.push(m); return m; };
  const skin = S({ map: veinTex(false), emissiveMap: veinTex(true), emissive: '#ff6a20', emissiveIntensity: 1.15, roughness: .55, metalness: .05 }, ['#ff5a1a', 2.4, .85]);
  const metal = S({ color: '#34323a', metalness: .85, roughness: .32 }, ['#ffb070', 3, .55]), gold = S({ color: '#9c6a1e', metalness: .9, roughness: .3 }, ['#ffd08a', 3, .4]);
  const cloth = S({ color: '#1c0d0c', roughness: .95, side: THREE.DoubleSide }), horn = S({ color: '#1b120f', roughness: .35, metalness: .1 }, ['#ff7a3a', 3, .5]), claw = S({ color: '#e6dccb', roughness: .45 });
  const eye = new THREE.MeshBasicMaterial({ color: '#ffd84a' }); P.mats.push(eye);
  const mesh = (g, m, x = 0, y = 0, z = 0, par = body) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); par.add(o); return o; };
  // badan: lathe berbentuk V (pinggang ramping, dada lebar), otot dada, perut kotak-kotak, punggung
  const torso = mesh(geo('smTorso', () => { const g = new THREE.LatheGeometry([[0, .84], [.17, .86], [.2, .92], [.185, 1.02], [.2, 1.12], [.25, 1.26], [.29, 1.38], [.28, 1.46], [.2, 1.53], [.09, 1.57], [0, 1.58]].map(q => new THREE.Vector2(q[0], q[1])), 28); g.scale(1, 1, .7); return g; }), skin);
  for (const sx of [-1, 1]) { mesh(blob('smPec', .13, .085, .07), skin, sx * .1, 1.37, .15).rotation.z = sx * -.25; mesh(blob('smLat', .07, .16, .1), skin, sx * .22, 1.22, -.02); mesh(blob('smTrap', .12, .06, .08), skin, sx * .1, 1.53, -.03).rotation.z = sx * .4; }
  for (let r = 0; r < 3; r++) for (const sx of [-1, 1]) mesh(blob('smAb', .052, .045, .03), skin, sx * .055, 1.2 - r * .085, .135);
  mesh(geo('smNeck', () => new THREE.CylinderGeometry(.075, .09, .14, 14)), skin, 0, 1.6, 0);
  // sabuk logam dan kain cawat
  const belt = mesh(geo('smBelt', () => { const g = new THREE.TorusGeometry(.205, .035, 8, 26); g.rotateX(Math.PI / 2); g.scale(1, 1, .72); return g; }), metal, 0, .9, 0);
  mesh(blob('smBuckle', .06, .06, .03), gold, 0, .9, .15);
  for (const sz of [1, -1]) { const cl = mesh(geo('smCloth', () => { const g = new THREE.PlaneGeometry(.26, .5, 1, 4); g.translate(0, -.25, 0); return g; }), cloth, 0, .88, sz * .13); cl.rotation.x = sz * .12; cl.rotation.y = sz < 0 ? Math.PI : 0; }
  // kepala: tengkorak, rahang, alis tebal, mata menyala, tanduk melengkung
  const head = new THREE.Group(); head.position.set(0, 1.76, .01); body.add(head); P.head = head;
  mesh(blob('smSkull', .16, .17, .17), skin, 0, 0, 0, head); mesh(blob('smJaw', .12, .07, .11), skin, 0, -.1, .05, head);
  mesh(geo('smBrow', () => new THREE.BoxGeometry(.25, .04, .06)), skin, 0, .05, .13, head).rotation.x = .2;
  for (const sx of [-1, 1]) { mesh(blob('smEye', .03, .016, .02), eye, sx * .06, .02, .15, head); const hn = mesh(hornGeo('smHorn'), horn, sx * .09, .1, .02, head); hn.scale.x = sx; mesh(geo('smFang', () => new THREE.ConeGeometry(.012, .05, 6)), claw, sx * .04, -.12, .14, head).rotation.x = Math.PI; }
  // lengan: bahu berzirah, otot lengan atas, sikut, lengan bawah, tangan bercakar
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * .33, 1.45, 0); body.add(piv);
    mesh(blob('smDelt', .12, .11, .12), skin, 0, -.03, 0, piv);
    const pad = mesh(geo('smPauldron', () => { const g = new THREE.SphereGeometry(.16, 16, 10, 0, Math.PI * 2, 0, Math.PI * .5); g.scale(1, .8, 1.05); return g; }), metal, s * .02, .03, 0, piv); pad.rotation.z = -s * .35;
    for (const k of [-1, 0, 1]) { const sp = mesh(geo('smSpike', () => new THREE.ConeGeometry(.025, .12, 6)), gold, s * .06, .12, k * .07, piv); sp.rotation.z = -s * .6; }
    mesh(taperCap('smUpArm', .085, .072, .3), skin, 0, -.04, 0, piv); mesh(blob('smBicep', .075, .11, .08), skin, 0, -.17, .035, piv);
    const elb = new THREE.Group(); elb.position.y = -.37; piv.add(elb);
    mesh(taperCap('smFore', .074, .058, .28), skin, 0, 0, 0, elb); mesh(blob('smForeM', .065, .1, .065), skin, 0, -.08, .01, elb);
    mesh(geo('smBracer', () => new THREE.CylinderGeometry(.075, .068, .12, 14)), metal, 0, -.24, 0, elb);
    mesh(blob('smHand', .062, .07, .05), skin, 0, -.37, 0, elb);
    for (const k of [-1.5, -.5, .5, 1.5]) { const c = mesh(geo('smClaw', () => new THREE.ConeGeometry(.012, .07, 5)), claw, k * .022, -.44, .025, elb); c.rotation.x = Math.PI + .3; }
    P[s < 0 ? 'armL' : 'armR'] = piv; P[s < 0 ? 'elbL' : 'elbR'] = elb;
  }
  // kaki: paha berotot, lutut, betis, kaki bercakar
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * .13, .86, 0); body.add(piv);
    mesh(taperCap('smThigh', .115, .088, .36), skin, 0, -.02, 0, piv); mesh(blob('smQuad', .095, .15, .09), skin, 0, -.17, .04, piv);
    const kn = new THREE.Group(); kn.position.y = -.42; piv.add(kn);
    mesh(geo('smKneePad', () => { const g = new THREE.SphereGeometry(.07, 12, 8, 0, Math.PI * 2, 0, Math.PI * .6); g.rotateX(Math.PI / 2); return g; }), metal, 0, 0, .06, kn);
    mesh(taperCap('smShin', .085, .06, .36), skin, 0, 0, 0, kn); mesh(blob('smCalf', .075, .12, .08), skin, 0, -.12, -.03, kn);
    mesh(blob('smFoot', .075, .055, .15), skin, 0, -.44, .05, kn);
    for (const k of [-1, 0, 1]) { const c = mesh(geo('smToe', () => new THREE.ConeGeometry(.016, .07, 5)), claw, k * .035, -.46, .19, kn); c.rotation.x = Math.PI / 2; }
    P[s < 0 ? 'legL' : 'legR'] = piv; P[s < 0 ? 'kneeL' : 'kneeR'] = kn;
  }
  // sayap: tulang tabung dan selaput bertekstur, mengepak lewat applyPose
  const mem = S({ map: membraneTex(), emissive: '#ff3a10', emissiveIntensity: .25, roughness: .7, side: THREE.DoubleSide, transparent: true, opacity: .95 }, ['#ff7a3a', 2, .6]);
  const wingG = geo('smWing', () => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.25, .55); sh.lineTo(1.3, .95); sh.quadraticCurveTo(1.18, .4, 1.15, .08); sh.quadraticCurveTo(1.0, .12, .86, -.25); sh.quadraticCurveTo(.74, .02, .6, .04); sh.quadraticCurveTo(.5, -.15, .38, -.34); sh.quadraticCurveTo(.22, -.1, 0, 0);
    const g = new THREE.ShapeGeometry(sh, 10), a = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < a.count; i++) uv.setXY(i, a.getX(i) / 1.3, (a.getY(i) + .34) / 1.3); return g; });
  P.wings = [];
  for (const sd of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sd * .12, 1.4, -.17); const mg = new THREE.Group(); mg.scale.set(sd, 1, 1); piv.add(mg); mg.add(new THREE.Mesh(wingG, mem));
    for (const [x2, y2] of [[1.3, .95], [1.15, .08], [.86, -.25], [.6, .04]]) { const b = new THREE.Mesh(geo('smWingBone', () => { const g = new THREE.CylinderGeometry(.026, .012, 1, 6); g.rotateZ(Math.PI / 2); g.translate(.5, 0, 0); return g; }), horn); b.scale.x = Math.hypot(x2, y2); b.rotation.z = Math.atan2(y2, x2); mg.add(b); }
    piv.userData = { side: sd, base: sd * .5 }; piv.rotation.y = sd * .5; body.add(piv); P.wings.push(piv); }
  // pedang api di tangan kanan
  const sw = new THREE.Group(), blade = new THREE.Mesh(geo('smBlade', () => { const g = new THREE.BoxGeometry(.08, 1.05, .025); g.translate(0, -.6, 0); return g; }), S({ color: '#ffb347', emissive: '#ff5a00', emissiveIntensity: 1.3, metalness: .4, roughness: .3 })); sw.add(blade);
  mesh(geo('smGuard', () => new THREE.BoxGeometry(.3, .05, .07)), metal, 0, -.06, 0, sw); mesh(geo('smGrip', () => new THREE.CylinderGeometry(.025, .025, .18, 8)), cloth, 0, .05, 0, sw);
  for (let i = 0; i < 4; i++) { const fs = flameSprite(); fs.position.set(0, -.3 - i * .25, 0); fs.scale.set(.3, .5, 1); sw.add(fs); }
  sw.position.set(0, -.37, .04); sw.rotation.x = -Math.PI / 2; P.elbR.add(sw);
  // bayangan lembut di tanah
  const shd = new THREE.Mesh(geo('smShadow', () => new THREE.PlaneGeometry(1.4, 1.4).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ map: softShadowTex(), transparent: true, depthWrite: false })); shd.position.y = .02; root.add(shd); P.mats.push(shd.material);
  return P;
}
/* ---- Cambuk api Bara: tali bersegmen yang lentur (simulasi verlet), dilecutkan ke depan saat memukul ---- */
const WHIP = { n: 14, seg: .15, reachMul: 2.2 };
function buildWhip(P) { // gagang di tangan kanan; talinya digerakkan tiap frame oleh updateWhip
  const hm = toon('#3a1a10', { emissive: '#1a0500' }); P.mats.push(hm);
  const h = new THREE.Group(), grip = withOutline(new THREE.Mesh(geo('whipGrip', () => new THREE.CylinderGeometry(.035, .03, .3, 8)), hm)); grip.position.y = -.12; h.add(grip);
  const tip = new THREE.Object3D(); tip.position.y = -.27; h.add(tip);
  h.position.set(0, -.66, .06); h.rotation.x = -.9; handAdd(P, h);
  const rm = toon('#6a1608', { emissive: '#ff4a10', emissiveIntensity: .55 }); P.mats.push(rm);
  const g = new THREE.Group(), segs = []; for (let i = 0; i < WHIP.n; i++) { const m = new THREE.Mesh(geo('whipSeg', () => { const q = new THREE.CylinderGeometry(1, 1, 1, 6); q.translate(0, .5, 0); return q; }), rm); m.userData.r = .028 - i / WHIP.n * .018; g.add(m); segs.push(m); }
  const fl = flameSprite('#ffd0a0'); fl.scale.set(.22, .34, 1); g.add(fl); g.visible = false; P.root.add(g); // tali baru tampil setelah digerakkan updateWhip (di gambar kartu jagoan cukup gagangnya)
  const coil = new THREE.Group(); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(geo('whipCoil', () => new THREE.TorusGeometry(.15, .022, 6, 18)), rm); c.position.set(0, -.36 - k * .035, 0); c.rotation.set(Math.PI / 2 + k * .25, k * .5, 0); coil.add(c); } h.add(coil); // di layar pemilihan: cambuk tergulung di tangan
  P.whip = { tip, g, segs, fl, pts: null, prev: null, coil };
}
const _wv = new THREE.Vector3(), _wv2 = new THREE.Vector3(), _wv3 = new THREE.Vector3(), _wInv = new THREE.Matrix4(), _wUp = new THREE.Vector3(0, 1, 0), _wq = new THREE.Quaternion();
function updateWhip(f, P) {
  const W = P.whip, n = WHIP.n, sc = scaleOf(f), seg = WHIP.seg * sc; W.g.visible = true; if (W.coil) W.coil.visible = false; P.root.updateMatrixWorld(true); const A = W.tip.getWorldPosition(_wv);
  if (!W.pts) { W.pts = []; W.prev = []; for (let i = 0; i <= n; i++) { W.pts.push(new THREE.Vector3(A.x, A.y - i * seg * .5, A.z + i * .01)); W.prev.push(W.pts[i].clone()); } }
  const pts = W.pts, prev = W.prev; pts[0].copy(A); prev[0].copy(A);
  for (let i = 1; i <= n; i++) { const p = pts[i], q = prev[i]; _wv2.subVectors(p, q).multiplyScalar(.93); q.copy(p); p.add(_wv2); p.y -= .0045 * sc; }
  const a = f.act; if (a && (a.kind === 'pukul' || a.kind === 'udara') && atkStyle(f) === 'cambuk') { // lecutan: tali ditarik lurus ke depan dengan cepat, lalu dilepas
    const tt = a.t, F = fwd(f), dir = _wv3.set(F.x, 0, F.z);
    if ((a.step || 1) === 3) { dir.set(A.x - f.pos.x, 0, A.z - f.pos.z); if (dir.lengthSq() < 1e-4) dir.set(F.x, 0, F.z); dir.normalize(); }
    if (tt < 4) { for (let i = 1; i <= n; i++) { _wv2.copy(A).addScaledVector(dir, -i * seg * .6).addScaledVector(_wUp, i * seg * .8); pts[i].lerp(_wv2, .22); } }
    else if (tt <= 10) { const s = clamp((tt - 4) / 5, 0, 1); for (let i = 1; i <= n; i++) { const th = 1.3 * (1 - s) - .06 + i / n * .9 * (1 - s); _wv2.copy(A).addScaledVector(dir, i * seg * Math.cos(th)).addScaledVector(_wUp, i * seg * Math.sin(th)); pts[i].lerp(_wv2, .6); /* ujung tali tertinggal sedikit lalu menyusul: melengkung, tidak patah-patah */ } }
    if (tt === 8) { const T = pts[n]; spark(T.x, T.y, T.z, '#ffb347', 10); ring(T.x, T.y, T.z, .5, '#ff7a2a', true); sfx('hit'); }
  }
  const floor = f.pos.y + .04;
  for (let it = 0; it < 4; it++) for (let i = 1; i <= n; i++) { const p = pts[i], q = pts[i - 1]; _wv2.subVectors(p, q); const d = _wv2.length() || 1e-4, k = (d - seg) / d; if (i === 1) p.addScaledVector(_wv2, -k); else { p.addScaledVector(_wv2, -k * .5); q.addScaledVector(_wv2, k * .5); } if (p.y < floor) p.y = floor; }
  _wInv.copy(P.root.matrixWorld).invert(); const rs = P.root.scale.x || 1;
  for (let i = 0; i < n; i++) { const m = W.segs[i], la = _wv.copy(pts[i]).applyMatrix4(_wInv), lb = _wv2.copy(pts[i + 1]).applyMatrix4(_wInv); _wv3.subVectors(lb, la); const L = _wv3.length() || 1e-4;
    m.position.copy(la); m.quaternion.copy(_wq.setFromUnitVectors(_wUp, _wv3.multiplyScalar(1 / L))); m.scale.set(m.userData.r / rs * sc, L, m.userData.r / rs * sc); }
  W.fl.position.copy(_wv.copy(pts[n]).applyMatrix4(_wInv));
}
/* ---- Bara, Si Sayap Bara: Jejak Bara (jejak api), Hujan Meteor, pasif Darah Bara, pamungkas Kutukan Bara + Panglima Bara ---- */
let _flameTex = null;
function flameTex() { // lidah api: ujung lancip, pangkal terang kuning-putih, pinggir merah memudar
  if (_flameTex) return _flameTex; if (typeof document === 'undefined' || !document.createElement) return null;
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d');
  const tear = (k, col) => { x.beginPath(); x.moveTo(32, 4 + (1 - k) * 40); x.bezierCurveTo(32 + 24 * k, 44, 32 + 30 * k, 86, 32, 126); x.bezierCurveTo(32 - 30 * k, 86, 32 - 24 * k, 44, 32, 4 + (1 - k) * 40); x.fillStyle = col; x.fill(); };
  const g1 = x.createLinearGradient(0, 0, 0, 128); g1.addColorStop(0, 'rgba(255,60,0,0)'); g1.addColorStop(.35, 'rgba(255,80,10,.75)'); g1.addColorStop(1, 'rgba(255,140,20,.95)'); tear(1, g1);
  const g2 = x.createLinearGradient(0, 30, 0, 128); g2.addColorStop(0, 'rgba(255,170,30,0)'); g2.addColorStop(.5, 'rgba(255,190,40,.9)'); g2.addColorStop(1, 'rgba(255,230,120,1)'); tear(.62, g2);
  const g3 = x.createLinearGradient(0, 70, 0, 128); g3.addColorStop(0, 'rgba(255,250,210,0)'); g3.addColorStop(1, 'rgba(255,255,235,1)'); tear(.3, g3);
  _flameTex = new THREE.CanvasTexture(c); return _flameTex;
}
function flameSprite(col = '#ffffff') { if (THREE.ShaderMaterial && THREE.PlaneGeometry) { const q = new THREE.Mesh(geo('flameQuad', () => new THREE.PlaneGeometry(1, 1)), flameMat(col)); q.renderOrder = 2; return q; } return new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), color: col, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending })); }
function pointWet(x, z, y) { // air: genangan, sungai, danau yang tidak beku
  if (G.puddles) for (const p of G.puddles) if (!p.ice && Math.abs(p.y - y) < .5 && (x - p.x) ** 2 + (z - p.z) ** 2 < p.r * p.r) return true;
  if (STAGE.moba) return inRiver(x, z, y);
  if (STAGE.water && y < .1 && !frozenAt(x, z)) for (const r of STAGE.water) if (x > r.x1 && x < r.x2 && z > r.z1 && z < r.z2) return true;
  const L = ENV && ENV.lake; if (L && L.state === 'air' && y < .1 && x > L.r.x1 && x < L.r.x2 && z > L.r.z1 && z < L.r.z2) return true;
  return false;
}
function steamPuff(x, y, z) { if (!G.mists) G.mists = []; for (let i = 0; i < 5; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex(), color: '#f2f6fa', transparent: true, opacity: 0, depthWrite: false })); m.position.set(x + rnd(-.3, .3), y + .3, z + rnd(-.3, .3)); m.scale.setScalar(.4); fxGroup.add(m); const an = rnd(0, 6.28); G.mists.push({ m, life: rnd(35, 55) | 0, max: 55, sz: rnd(1, 1.6), tx: x + Math.sin(an) * .7, tz: z + Math.cos(an) * .7, vy: rnd(.8, 1.3), a0: .35 }); } }
function meltIce(x, z, r, y) { // es kena api langsung cair jadi air
  let melted = false;
  if (G.puddles) for (const p of G.puddles) if (p.ice && Math.hypot(p.x - x, p.z - z) < p.r + r * .7) { p.ice = false; melted = true; }
  if (G.icePatches) for (const P of G.icePatches) if (P.life > 1 && P.cells.some(([i, k]) => Math.hypot(i * ICE_CELL - x, k * ICE_CELL - z) < r)) { P.life = 1; melted = true; addPuddle(x, z, r * 1.2, y); }
  const L = ENV && ENV.lake; if (L && L.state === 'es' && y < .3 && x > L.r.x1 - r && x < L.r.x2 + r && z > L.r.z1 - r && z < L.r.z2 + r) { L.state = 'air'; L.t = ENV_T.lakeWater; L.hits = 0; melted = true; pop((L.r.x1 + L.r.x2) / 2, 2, (L.r.z1 + L.r.z2) / 2, 'ES MENCAIR!', '#8fd6ff'); }
  if (melted) steamPuff(x, y, z);
  return melted;
}
function addFire(x, z, yHint, r, life, owner) {
  if (!G || G.net === 'client') return null; if (!G.fires) G.fires = [];
  const gy = groundAt(x, z, (yHint ?? 0) + 1.5); if (gy === -Infinity) return null;
  meltIce(x, z, r, gy);
  if (pointWet(x, z, gy)) { if (G.t % 3 === 0) steamPuff(x, gy, z); return null; } // api padam di air
  for (const F of G.fires) if (F.owner === owner && Math.abs(F.y - gy) < .5 && Math.hypot(F.x - x, F.z - z) < Math.min(F.r, r) * .5) { F.t = Math.max(F.t, life); F.max = Math.max(F.max, F.t); return F; }
  if (G.fires.length > 120) { const o = G.fires.shift(); fxGroup.remove(o.m); }
  const g = new THREE.Group(); g.position.set(x, gy + .02, z);
  const scorch = new THREE.Mesh(geo('fireScorchS', () => new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ map: softGlowTex('#2a0d05'), transparent: true, opacity: .4, depthWrite: false })); scorch.scale.setScalar(r * 1.1); g.add(scorch); // tanpa garis tepi: memudar lembut
  const glow = new THREE.Mesh(geo('fireGlowS', () => new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ map: softGlowTex('#ff6a10'), transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending })); glow.position.y = .02; glow.scale.setScalar(r * .85); g.add(glow);
  const flames = [], n = clamp(Math.round(r * 3.2), 2, 7);
  for (let i = 0; i < n; i++) { const s = flameSprite(i % 3 ? '#ffffff' : '#ffd0a0'), an = i / n * 6.28 + rnd(-.4, .4), rr = i === 0 ? 0 : rnd(.25, .8) * r, h = rnd(.7, 1.2) * Math.min(1.4, .55 + r * .45);
    s.userData = { x: Math.sin(an) * rr, z: Math.cos(an) * rr, h, w: h * .55, ph: rnd(0, 6.28), sp: rnd(.28, .45) }; s.position.set(s.userData.x, h / 2, s.userData.z); s.scale.set(s.userData.w, h, 1); g.add(s); flames.push(s); }
  fxGroup.add(g);
  const F = { id: ++G.uid, x, z, y: gy, r, t: life, max: life, owner, team: owner ? owner.team : -1, m: g, flames, scorch, glow }; G.fires.push(F); return F;
}
function fireRemove(F, steam) { F.dead = true; fxGroup.remove(F.m); F.m.traverse(o => { if (o.material && o.material.dispose) o.material.dispose(); }); if (steam) steamPuff(F.x, F.y, F.z); }
function firesAt(x, z, y) { const L = []; if (G.fires) for (const F of G.fires) if (!F.dead && Math.abs(y - F.y) < 1 && (x - F.x) ** 2 + (z - F.z) ** 2 < F.r * F.r) L.push(F); return L; }
const BURNT_M = () => pm('burntTreeM', () => toon('#1c1512', { emissive: '#120604' }));
function treeBurn(T) { // pohon kena api 2 detik: hangus hitam, terbakar 4 detik, lalu hilang
  T.state = 'hangus'; T.t = 0; T.fireT = 0;
  T.g.traverse(o => { if (o.isMesh && o.material && o.material !== OUTLINE) { o.userData.mat0 = o.material; o.material = BURNT_M(); } });
  const fg = new THREE.Group(); for (let i = 0; i < 6; i++) { const s = flameSprite(); s.userData = { y: .6 + i * .6, x: rnd(-.6, .6), z: rnd(-.6, .6), ph: rnd(0, 6.28), h: rnd(1, 1.7) }; fg.add(s); } fg.position.set(T.x, 0, T.z); fxGroup.add(fg); T.burnFx = fg;
  pop(T.x, 4, T.z, 'POHON TERBAKAR!', '#ff7a2a');
}
function treeUnburn(T) { if (T.burnFx) { fxGroup.remove(T.burnFx); T.burnFx.traverse(o => { if (o.material && o.material.dispose) o.material.dispose(); }); T.burnFx = null; } T.g.traverse(o => { if (o.isMesh && o.userData.mat0) { o.material = o.userData.mat0; delete o.userData.mat0; } }); }
function spawnMeteors(f, j) {
  const T = TPL.meteor; if (!G.meteors) G.meteors = [];
  const foes = enemiesOf(f).filter(o => !o.ko && !o.out && Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) < T.radius + 1);
  for (let k = 0; k < T.n; k++) {
    let x, z; if (foes.length && Math.random() < .5) { const o = foes[Math.random() * foes.length | 0]; x = o.pos.x + rnd(-1, 1); z = o.pos.z + rnd(-1, 1); } else { const an = rnd(0, 6.28), rr = Math.sqrt(Math.random()) * T.radius; x = f.pos.x + Math.sin(an) * rr; z = f.pos.z + Math.cos(an) * rr; }
    const gy = groundAt(x, z, f.pos.y + 6); if (gy === -Infinity) continue;
    G.meteors.push({ owner: f, x, z, gy, t: -k * T.every, dir: rnd(0, 6.28), col: j.warna });
  }
  pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'HUJAN METEOR!', j.warna); sfx('ult');
}
function spawnStarRocks(f) { // item Meteor: 3 batu angkasa biru jatuh di dekat, mengincar lawan kalau ada
  const T = ITEM_T; if (!G.meteors) G.meteors = [];
  const foes = enemiesOf(f).filter(o => !o.ko && !o.out && Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) < T.metR + 2).sort(() => Math.random() - .5);
  for (let k = 0; k < T.metN; k++) {
    let x, z; const o = foes[k % Math.max(1, foes.length)]; if (o && Math.random() < .7) { x = o.pos.x + rnd(-.8, .8); z = o.pos.z + rnd(-.8, .8); } else { const an = rnd(0, 6.28), rr = 1.5 + Math.random() * (T.metR - 1.5); x = f.pos.x + Math.sin(an) * rr; z = f.pos.z + Math.cos(an) * rr; }
    const gy = groundAt(x, z, f.pos.y + 6); if (gy === -Infinity) continue;
    G.meteors.push({ owner: f, x, z, gy, t: -k * 18, dir: rnd(0, 6.28), kind: 'batu' });
  }
  sfx('ult');
}
function starRockMesh() { // batu angkasa: biru keabuan bersegi dengan kristal es dan ekor cahaya biru, beda dari meteor api Bara
  const g = new THREE.Group();
  const rock = new THREE.Mesh(geo('starRock', () => new THREE.DodecahedronGeometry(.5, 0)), pm('starRockM', () => toon('#4a5470', { emissive: '#14306a' })));
  for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(geo('starRockC', () => new THREE.OctahedronGeometry(.13)), pm('starRockCM', () => new THREE.MeshBasicMaterial({ color: '#9fe8ff' }))); const a = i * 1.26; c.position.set(Math.sin(a) * .42, rnd(-.3, .3), Math.cos(a) * .42); c.scale.y = 1.8; c.lookAt(0, 0, 0); rock.add(c); }
  g.add(rock); g.userData.rock = rock;
  for (let i = 0; i < 4; i++) { const s = flameSprite(i ? '#8fd8ff' : '#ffffff'); s.position.set(0, .3 + i * .38, 0); s.scale.set(.55 - i * .1, 1.5 - i * .1, 1); g.add(s); }
  return g;
}
function starRockLand(M) {
  const T = ITEM_T, f = M.owner, x = M.x, z = M.z, y = M.gy;
  ring(x, y + .06, z, T.metHitR, '#7fd7ff'); ring(x, y + .5, z, T.metHitR * .8, '#d6f4ff', true); spark(x, y + .5, z, '#9fe8ff', 18); sfx('boom');
  for (let i = 0; i < 12; i++) G.parts.push(mkPart(x, y + .3, z, i % 3 ? '#4a5470' : '#9fe8ff', rnd(-4, 4), rnd(2, 6), rnd(-4, 4), 24, .12));
  if (f && !f.out) {
    for (const o of enemiesOf(f)) { if (o.ko || o.out || o.sucked || Math.hypot(o.pos.x - x, o.pos.z - z) > T.metHitR + .3 || Math.abs(o.pos.y - y) > 2) continue;
      if (applyHit(f, o, T.metDmg, new THREE.Vector3(o.pos.x - x, 0, o.pos.z - z).normalize(), 3, 3)) { o.hitstun = Math.max(o.hitstun, T.metStun); o.act = null; pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'KEJATUHAN BATU ANGKASA!', '#9fe8ff'); } }
    for (const u of enemyUnitsOf(f)) if ((u.kind === 'creep' || u.kind === 'neutral') && Math.hypot(u.x - x, u.z - z) < T.metHitR + u.r) yoyoHit(f, u, T.metDmg);
    hitShades(f, x, y + 1, z, T.metHitR, null, 1, T.metDmg);
  }
  addFire(x, z, y, T.metFireR, T.metFire, f); // setelah jatuh: area api 5 detik (1 damage/detik, padam kena air)
}
function meteorMesh() {
  const g = new THREE.Group();
  const rock = new THREE.Mesh(geo('meteorRock', () => { const q = new THREE.IcosahedronGeometry(.55, 1), a = q.attributes.position, rng = seeded(77); for (let i = 0; i < a.count; i++) { const v = new THREE.Vector3(a.getX(i), a.getY(i), a.getZ(i)), k = .78 + rng() * .45; a.setXYZ(i, v.x * k, v.y * k * .9, v.z * k); } q.computeVertexNormals(); return q; }), pm('meteorM', () => toon('#2e211b', { emissive: '#5a1804' })));
  const gr = glbRock(); if (gr) { rock.geometry = geo('meteorEmpty', () => new THREE.BufferGeometry()); rock.add(gr); } // batu dari model .glb bila sudah termuat
  g.add(rock); g.userData.rock = rock;
  for (let i = 0; i < 4; i++) { const s = flameSprite(i ? '#ffffff' : '#ffe0a0'); s.position.set(rnd(-.15, .15), .35 + i * .35, rnd(-.15, .15)); s.scale.set(.9 - i * .12, 1.4 - i * .1, 1); g.add(s); }
  return g;
}
function meteorLand(M) {
  const T = TPL.meteor, f = M.owner, x = M.x, z = M.z, y = M.gy;
  ring(x, y + .06, z, T.hitR, '#ff7a2a'); spark(x, y + .5, z, '#ffb347', 18); sfx('boom');
  for (let i = 0; i < 10; i++) G.parts.push(mkPart(x, y + .3, z, i % 2 ? '#3d2a22' : '#ff7a2a', rnd(-4, 4), rnd(2, 6), rnd(-4, 4), 24, .12));
  if (f && !f.out) {
    for (const o of enemiesOf(f)) { if (o.ko || o.out || o.sucked || Math.hypot(o.pos.x - x, o.pos.z - z) > T.hitR + .3 || Math.abs(o.pos.y - y) > 2) continue;
      if (applyHit(f, o, T.dmg, new THREE.Vector3(o.pos.x - x, 0, o.pos.z - z).normalize(), 2, 3)) { o.hitstun = Math.max(o.hitstun, T.stun); o.act = null; pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'KEJATUHAN METEOR!', '#ff7a2a'); } }
    for (const u of enemyUnitsOf(f)) if ((u.kind === 'creep' || u.kind === 'neutral') && Math.hypot(u.x - x, u.z - z) < T.hitR + u.r) yoyoHit(f, u, T.dmg);
    hitShades(f, x, y + 1, z, T.hitR, null, 1, T.dmg);
  }
  addFire(x, z, y, T.burnR, T.burn, f);
}
const PANGLIMA_D = { id: 'panglima-bara', nama: 'Panglima Bara', serang: 'dekat', status: { cepat: 3, kuat: 4, lompat: 2, tahan: 4 }, jurus: [], pamungkas: { jenis: 'mode_super', warna: '#ff3a1a' },
  tampilan: { kepala: 'bulat', kulit: '#a3241c', rambut: 'jabrik', warnaRambut: '#1a0a08', baju: 'jaket', lengan: 'panjang', warnaDalam: '#ff6a00', uban: 0, sepatu: 'bot', warnaBaju: '#1a0d0d', motif: 'garis', warnaMotif: '#ff4a10', warnaCelana: '#140808', warnaSepatu: '#2a0a0a', aksesori: [], celana: 'panjang', badan: 'kotak', senyum: 'biasa' } };
function spawnPanglima(f, o) { // lawan kalah saat terkutuk: Panglima Bara muncul membantu Bara
  const T = TPL.panglima, old = G.shades.find(sh => !sh.dead && sh.kind === 'panglima' && sh.owner === f); if (old) { old.dead = true; }
  const gy = groundAt(o.pos.x, o.pos.z, o.pos.y + 1.5), sh = { id: ++G.shadeSeq, kind: 'panglima', owner: f, model: { d: PANGLIMA_D }, team: f.team, tgt: null, x: o.pos.x, y: gy > -50 ? gy : o.pos.y, z: o.pos.z, yaw: f.yaw, vy: 0, hp: T.hp, maxHp: T.hp, life: T.life, cd: 30, punchT: 0, anim: 0, reach: T.reach, dmg: T.dmg };
  G.shades.push(sh); ring(sh.x, sh.y + .1, sh.z, 2, '#ff3a1a'); spark(sh.x, sh.y + 1, sh.z, '#ff6a10', 20); addFire(sh.x, sh.z, sh.y, 1.4, 240, f); pop(sh.x, sh.y + 3, sh.z, 'PANGLIMA BARA BANGKIT!', '#ff5a2a'); sfx('ult');
}
function panglimaStep(sh) {
  const T = TPL.panglima, me = sh.owner;
  if (sh.life <= 0 || me.out) { sh.dead = true; return; }
  sh.vy -= GRAV * DT; sh.y += sh.vy * DT; const gy = groundAt(sh.x, sh.z, sh.y + .4);
  if (gy > -50 && sh.y <= gy) { sh.y = gy; sh.vy = 0; sh.air = false; } else sh.air = true;
  if (sh.y < -12) { sh.dead = true; return; }
  if (shadeTick(sh)) return;
  let o = sh.tgt; if (!o || o.ko || o.out || !shadeVisible(o, me) || Math.random() < .01) { let bd = 1e9; o = null; for (const e of enemiesOf(me)) { if (e.ko || e.out || !shadeVisible(e, me)) continue; const d = Math.hypot(e.pos.x - sh.x, e.pos.z - sh.z); if (d < bd) { bd = d; o = e; } } sh.tgt = o; }
  const tx = o ? o.pos.x : me.pos.x - Math.sin(me.yaw) * 1.6, tz = o ? o.pos.z : me.pos.z - Math.cos(me.yaw) * 1.6, dx = tx - sh.x, dz = tz - sh.z, d = Math.hypot(dx, dz) || .001;
  sh.yaw = Math.atan2(dx, dz); const want = o ? sh.reach * .8 : 1.2; sh.moving = d > want && !(sh.rootT > 0);
  if (sh.moving) { const st = Math.min(d - want * .9, T.speed * (sh.slowT > 0 ? .5 : 1) * DT), nx = sh.x + dx / d * st, nz = sh.z + dz / d * st, ng = groundAt(nx, nz, sh.y + .4); if (ng > sh.y - 2.5 && ng < sh.y + .7) { sh.x = nx; sh.z = nz; } else sh.moving = false; }
  if (o && --sh.cd <= 0 && d < sh.reach && Math.abs(o.pos.y - sh.y) < 1.6) {
    sh.cd = T.every; sh.punchT = 14;
    if (sh.blindT > 0 && Math.random() < TPL.proyektil.blindMiss) { if (!o.missT) { pop(o.pos.x, o.pos.y + 2.3, o.pos.z, 'MISS (GELAP)', '#b48cff'); o.missT = 12; } }
    else { applyHit(me, o, sh.dmg, new THREE.Vector3(dx / d, 0, dz / d), 3, 2, { fixed: true, shade: true }); addFire(o.pos.x, o.pos.z, o.pos.y, T.fireR, T.fire, me); spark(o.pos.x, o.pos.y + 1, o.pos.z, '#ff7a2a', 8); }
  }
}
function kutukTarget(f) { const T = ULT_TPL.kutuk, F = fwd(f); let front = null, fd = 1e9, near = null, nd = 1e9;
  for (const o of enemiesOf(f)) { if (o.ko || o.out || o.sucked || (o.invisT > 0 && !(f.eyeT > 0)) || !teamSees(f.team, o)) continue; const dx = o.pos.x - f.pos.x, dz = o.pos.z - f.pos.z, d = Math.hypot(dx, dz); if (d > T.range) continue; if (d < nd) { nd = d; near = o; } if (d > .3 && (dx * F.x + dz * F.z) / d > T.dot && d < fd) { fd = d; front = o; } }
  return front || near; }
function startKutuk(f) {
  const T = ULT_TPL.kutuk, o = kutukTarget(f); if (!o) return;
  f.yaw = Math.atan2(o.pos.x - f.pos.x, o.pos.z - f.pos.z); o.doomT = T.frames; o.doomBy = f; o.doomTick = 0;
  pop(o.pos.x, o.pos.y + 2.9 + mountY(o), o.pos.z, 'TERKUTUK 12 DETIK!', '#ff3a1a'); ring(o.pos.x, o.pos.y + .1, o.pos.z, 1.6, '#ff3a1a'); spark(o.pos.x, o.pos.y + 1.2, o.pos.z, '#ff3a1a', 16);
  for (let i = 0; i < 12; i++) { const k = i / 12; G.parts.push(mkPart(f.pos.x + (o.pos.x - f.pos.x) * k, f.pos.y + 1.4 + (o.pos.y - f.pos.y) * k, f.pos.z + (o.pos.z - f.pos.z) * k, i % 2 ? '#ff3a1a' : '#2a0505', 0, 1, 0, 30, .14)); }
}
function updateBara() {
  if (!G) return; const TF = TPL.jejakapi;
  for (const f of G.fighters) {
    if (f.doomT > 0) { if (f.ko || f.out) f.doomT = 0; else { f.doomT--; if (++f.doomTick >= ULT_TPL.kutuk.every) { f.doomTick = 0; applyHit(f.doomBy && !f.doomBy.out ? f.doomBy : null, f, ULT_TPL.kutuk.dmg, new THREE.Vector3(0, 0, 1), 0, 0, { soft: true, fixed: true }); }
      if (G.t % 3 === 0) { const sc = scaleOf(f), an = rnd(0, 6.28), s = flameSprite(G.t % 6 ? '#ff1a0a' : '#c40a04'); s.position.set(f.pos.x + Math.sin(an) * .42, f.pos.y + rnd(.2, 1.5) * sc, f.pos.z + Math.cos(an) * .42); s.scale.set(.2, .62, 1); fxGroup.add(s); (G.flameFx || (G.flameFx = [])).push({ s, t: 20, vy: 2 }); }
      { const sc = scaleOf(f); for (let k = 0; k < 2; k++) { const an = rnd(0, 6.28), rr = rnd(.25, .55); G.parts.push(mkPart(f.pos.x + Math.sin(an) * rr, f.pos.y + rnd(.1, 1.7) * sc, f.pos.z + Math.cos(an) * rr, k ? '#ff2410' : (Math.random() < .35 ? '#ffe2c8' : '#ff5a1e'), Math.sin(an) * rnd(.2, .7), rnd(1.6, 3.2), Math.cos(an) * rnd(.2, .7), rnd(18, 30) | 0, rnd(.035, .06))); } } } } // terkutuk: bara merah kecil yang tajam beterbangan, nyala api tipis dan pekat
    if (f.trailOn && --f.trailT <= 0) { f.trailOn = false; pop(f.pos.x, f.pos.y + 2.6, f.pos.z, 'JEJAK BARA PADAM', '#ff6a10'); }
    if (f.trailOn) { if (f.ko || f.out) f.trailOn = false; else if (f.onGround) { const L = f.trailPt; if (!L || Math.hypot(f.pos.x - L[0], f.pos.z - L[1]) > TF.step || G.t - L[2] > 40) { addFire(f.pos.x, f.pos.z, f.pos.y, TF.r, TF.life, f); f.trailPt = [f.pos.x, f.pos.z, G.t]; } } }
    f.inFire = !f.ko && !f.out && f.onGround && firesAt(f.pos.x, f.pos.z, f.pos.y).length > 0;
    if (f.d.pasif && f.d.pasif.jenis === 'bara' && !f.ko && !f.out) { // Darah Bara: di api pulih dan lebih cepat, di air kena damage
      if (f.inFire && f.hp < f.maxHp) f.hp = Math.min(f.maxHp, f.hp + TPL.bara.regen / 60);
      if (inWater(f)) { if (++f.wetT >= 60) { f.wetT = 0; applyHit(null, f, TPL.bara.wetDmg, new THREE.Vector3(0, 0, 1), 0, 0, { soft: true, fixed: true }); steamPuff(f.pos.x, f.pos.y + .8, f.pos.z); } } else f.wetT = 0;
    }
  }
  if (G.flameFx && G.flameFx.length) { for (const q of G.flameFx) { q.t--; q.s.position.y += q.vy * DT; q.s.material.opacity = q.t / 24; if (q.t <= 0) { fxGroup.remove(q.s); q.s.material.dispose(); } } G.flameFx = G.flameFx.filter(q => q.t > 0); }
  if (G.meteors && G.meteors.length) { const T = TPL.meteor;
    for (const M of G.meteors) { M.t++; if (M.t < 0) continue;
      if (!M.mark) { M.mark = new THREE.Mesh(geo('metMark', () => new THREE.RingGeometry(.85, 1, 32).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: M.kind === 'batu' ? '#7fd7ff' : '#ff3a1a', transparent: true, opacity: .7, depthWrite: false })); M.mark.position.set(M.x, M.gy + .05, M.z); M.mark.scale.setScalar(M.kind === 'batu' ? ITEM_T.metHitR : T.hitR); fxGroup.add(M.mark); M.m = M.kind === 'batu' ? starRockMesh() : meteorMesh(); fxGroup.add(M.m); }
      const k = Math.min(1, M.t / T.fall), sx = Math.sin(M.dir) * 5, sz = Math.cos(M.dir) * 5;
      M.m.position.set(M.x + sx * (1 - k), M.gy + .5 + 14 * (1 - k), M.z + sz * (1 - k)); M.m.userData.rock.rotation.x += .2; M.m.userData.rock.rotation.z += .13; M.m.lookAt(M.x + sx * 2, M.gy + 30, M.z + sz * 2);
      M.mark.material.opacity = .35 + .45 * Math.abs(Math.sin(M.t * .3));
      if (M.t % 2 === 0) { if (!G.mists) G.mists = []; const sm = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex(), color: M.kind === 'batu' ? '#cfe8ff' : '#6a605c', transparent: true, opacity: 0, depthWrite: false })); sm.position.copy(M.m.position); sm.scale.setScalar(.3); fxGroup.add(sm); G.mists.push({ m: sm, life: 22, max: 22, sz: .7, tx: sm.position.x + sx * .05, tz: sm.position.z + sz * .05, vy: .3, a0: .2 }); G.parts.push(mkPart(M.m.position.x, M.m.position.y, M.m.position.z, M.kind === 'batu' ? '#9fe8ff' : '#ffb347', rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), 14, .09)); }
      if (k >= 1) { M.done = true; fxGroup.remove(M.m); fxGroup.remove(M.mark); M.mark.material.dispose(); if (M.kind === 'batu') starRockLand(M); else meteorLand(M); } }
    G.meteors = G.meteors.filter(M => !M.done); }
  if (G.fires && G.fires.length) {
    const tick = G.t % TF.tick === 0;
    for (const F of G.fires) { if (F.dead) continue; F.t--;
      const fade = Math.min(1, F.t / 40);
      for (const s of F.flames) { const u = s.userData, fl = .8 + .3 * Math.sin(G.t * u.sp + u.ph) + .1 * Math.sin(G.t * u.sp * 2.3 + u.ph); s.scale.set(u.w * (1.05 - .15 * fl), u.h * fl * fade, 1); s.position.set(u.x + Math.sin(G.t * .2 + u.ph) * .05, u.h * fl * fade / 2, u.z); s.material.opacity = fade; }
      F.glow.material.opacity = (.18 + .06 * Math.sin(G.t * .3 + F.id)) * fade; F.scorch.material.opacity = .4 * fade;
      if (G.t % 7 === F.id % 7) G.parts.push(mkPart(F.x + rnd(-F.r, F.r) * .6, F.y + .4, F.z + rnd(-F.r, F.r) * .6, Math.random() < .5 ? '#ff9a2a' : '#ffd24a', rnd(-.4, .4), rnd(2, 3.5), rnd(-.4, .4), 22, .06));
      if (G.t % 10 === F.id % 10) { meltIce(F.x, F.z, F.r, F.y); if (pointWet(F.x, F.z, F.y)) { fireRemove(F, true); continue; } } // api kena air: padam
      if (F.t <= 0) fireRemove(F);
    }
    if (tick) for (const o of G.fighters) { if (o.ko || o.out || !o.onGround) continue; const hot = firesAt(o.pos.x, o.pos.z, o.pos.y).find(F => F.owner && F.team !== o.team && !F.owner.out);
      if (hot) applyHit(hot.owner, o, TF.dmg, new THREE.Vector3(o.pos.x - hot.x, 0, o.pos.z - hot.z).normalize(), 0, 0, { soft: true, fixed: true }); } // kena api: damage tanpa terjeda
    if (tick && G.units) for (const u of G.units) { if (u.dead || !(u.kind === 'creep' || u.kind === 'neutral')) continue; const hot = firesAt(u.x, u.z, u.y).find(F => F.owner && F.team !== u.team); if (hot) yoyoHit(hot.owner, u, TF.dmg); }
    if (ENV && ENV.trees) for (const T of ENV.trees) { if (T.state !== 'up') continue; let near = false; for (const F of G.fires) if (!F.dead && Math.hypot(F.x - T.x, F.z - T.z) < F.r + .7) { near = true; break; } if (near && (T.fireT = (T.fireT || 0) + 1) >= TPL.bara.treeBurn) treeBurn(T); }
    G.fires = G.fires.filter(F => !F.dead);
  }
  if (ENV && ENV.trees) for (const T of ENV.trees) if (T.burnFx) { for (const s of T.burnFx.children) { const u = s.userData, fl = .8 + .3 * Math.sin(G.t * .35 + u.ph); s.position.set(u.x, u.y + u.h * fl / 2, u.z); s.scale.set(u.h * .6, u.h * fl, 1); } if (G.t % 4 === 0) G.parts.push(mkPart(T.x + rnd(-.8, .8), rnd(1, 4), T.z + rnd(-.8, .8), '#ff9a2a', 0, 2.5, 0, 20, .07)); }
}
/* ---- Lintang, Penjaga Kunang: Bola Kunang (bisa teleport), Gema Sunyi (membungkam), Geser Bayang (lolos sesaat), pamungkas Jaring Kunang ---- */
function enemyUnitsOf(f) { return G.units ? G.units.filter(u => !u.dead && u.team !== f.team && (u.kind === 'creep' || u.kind === 'neutral' || u.kind === 'tower' || u.kind === 'core')) : []; }
function kunangMesh(col) {
  const g = new THREE.Group(), core = new THREE.Mesh(geo('kunangCore', () => new THREE.IcosahedronGeometry(.26, 1)), new THREE.MeshBasicMaterial({ color: col })); g.add(core);
  const shell = new THREE.Mesh(geo('kunangShell', () => new THREE.IcosahedronGeometry(.42, 0)), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .35, wireframe: true })); g.add(shell); g.userData.shell = shell;
  if (THREE.Sprite) { const gl = glowSprite(col, 1.6); g.add(gl); }
  return g;
}
function spawnKunang(f, j) {
  const T = TPL.kunang, F = fwd(f), sc = scaleOf(f); if (!G.orbs) G.orbs = [];
  if (f.orb && !f.orb.dead) { f.orb.dead = true; fxGroup.remove(f.orb.m); }
  const m = kunangMesh(j.warna); fxGroup.add(m);
  const o = { owner: f, x: f.pos.x + F.x * .8, y: f.pos.y + 1.1 * sc, z: f.pos.z + F.z * .8, hx: F.x, hz: F.z, t: 0, life: Math.round(T.range / T.speed * 60), m, hits: new Set(), col: j.warna };
  m.position.set(o.x, o.y, o.z); G.orbs.push(o); f.orb = o; sfx('energi');
}
function kunangJump(f, j) { // tekan lagi: pindah ke tempat bola kunang
  const o = f.orb; if (!o || o.dead) return false;
  ring(f.pos.x, f.pos.y + .1, f.pos.z, 1.2, o.col); spark(f.pos.x, f.pos.y + 1, f.pos.z, o.col, 12);
  const gy = groundAt(o.x, o.z, o.y + .5); f.flickAt = G.t; f.pos.set(o.x, gy > -Infinity ? Math.max(gy, o.y - 1.1) : o.y - 1.1, o.z); f.vel.set(0, 0, 0); f.onGround = gy > -Infinity && f.pos.y - gy < .2; f.act = null;
  ring(f.pos.x, f.pos.y + .1, f.pos.z, 1.4, o.col); spark(f.pos.x, f.pos.y + 1, f.pos.z, o.col, 16); pop(f.pos.x, f.pos.y + 2.6, f.pos.z, 'PINDAH!', o.col); sfx('dash');
  o.dead = true; fxGroup.remove(o.m); f.orb = null; return true;
}
function gemaSunyi(f, j) { // ledakan di sekitar Lintang: damage dan membungkam jurus lawan
  const T = TPL.sunyi, R = T.radius * scaleOf(f); ring(f.pos.x, f.pos.y + .1, f.pos.z, R, j.warna); ring(f.pos.x, f.pos.y + .6, f.pos.z, R * .6, '#ffffff'); spark(f.pos.x, f.pos.y + 1, f.pos.z, j.warna, 18); sfx('boom');
  hitShades(f, f.pos.x, f.pos.y + 1, f.pos.z, R, null, 1, T.dmg); // Gema Sunyi juga kena Panglima Bara dan bayangan
  for (const o of enemiesOf(f)) { if (o.ko || o.out || o.sucked || Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) > R + .3 || Math.abs(o.pos.y - f.pos.y) > 2) continue;
    if (applyHit(f, o, T.dmg, new THREE.Vector3(o.pos.x - f.pos.x, 0, o.pos.z - f.pos.z).normalize(), 2, 2)) { o.silT = Math.max(o.silT || 0, T.frames); pop(o.pos.x, o.pos.y + 2.7 + mountY(o), o.pos.z, 'DIBUNGKAM!', j.warna); } }
  for (const u of enemyUnitsOf(f)) if ((u.kind === 'creep' || u.kind === 'neutral') && Math.hypot(u.x - f.pos.x, u.z - f.pos.z) < R + u.r) yoyoHit(f, u, T.dmg);
}
function geserBayang(f, j) { f.bayangT = TPL.bayang.frames; f.rootT = Math.max(f.rootT || 0, TPL.bayang.frames); f.vel.x = f.vel.z = 0; pop(f.pos.x, f.pos.y + 2.6, f.pos.z, 'GESER BAYANG', j.warna); spark(f.pos.x, f.pos.y + 1, f.pos.z, j.warna, 10); sfx('dash'); }
function netTargets(f) { const T = ULT_TPL.jaring, R = T.radius * scaleOf(f); return enemiesOf(f).filter(o => !o.ko && !o.out && !o.sucked && (!(o.invisT > 0) || f.eyeT > 0) && teamSees(f.team, o) && Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) < R && Math.abs(o.pos.y - f.pos.y) < 2.5); }
function startNet(f) { // pamungkas Jaring Kunang: lawan di dalam lingkaran terikat; yang lari keluar kena hentakan dan terpaku
  const T = ULT_TPL.jaring, col = f.d.pamungkas.warna, tg = netTargets(f); if (!G.nets) G.nets = [];
  const gy = groundAt(f.pos.x, f.pos.z, f.pos.y + .5), y = gy > -Infinity ? gy : f.pos.y;
  const ringM = new THREE.Mesh(geo('netRing', () => new THREE.TorusGeometry(1, .05, 6, 40).rotateX(Math.PI / 2)), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .85 })); ringM.position.set(f.pos.x, y + .15, f.pos.z); ringM.scale.setScalar(T.radius * scaleOf(f)); fxGroup.add(ringM);
  const core = kunangMesh(col); core.position.set(f.pos.x, y + 1.4, f.pos.z); fxGroup.add(core);
  const net = { owner: f, x: f.pos.x, y, z: f.pos.z, t: 0, R: T.radius * scaleOf(f), tg: tg.map(o => ({ o, l: stringLine(col) })), ringM, core, col };
  for (const q of net.tg) { fxGroup.add(q.l); applyHit(f, q.o, T.dmg, new THREE.Vector3(q.o.pos.x - f.pos.x, 0, q.o.pos.z - f.pos.z).normalize(), 0, 0, { soft: true }); pop(q.o.pos.x, q.o.pos.y + 2.7, q.o.pos.z, 'TERJARING!', col); }
  G.nets.push(net); sfx('ult'); ring(f.pos.x, y + .1, f.pos.z, net.R, col);
}
function updateLintang() {
  for (const f of G.fighters) { if (f.jogetT > 0) jogetTick(f); if (f.tiedT > 0 && --f.tiedT <= 0) { if (f.tieMesh) { fxGroup.remove(f.tieMesh); f.tieMesh = null; } if (!f.palmPin) pinVisEnd(f); } if (f.pinVis) { if (f.ko || f.out || (!(f.tiedT > 0) && !f.palmPin)) pinVisEnd(f); else pinVisUpdate(f); } if (f.tieMesh) { f.tieMesh.position.set(f.pos.x, f.pos.y, f.pos.z); f.tieMesh.visible = !f.ko && !f.out && (f.tiedBy || f.tiedT > 0); } if (f.silT > 0) f.silT--; if (f.bayangT > 0) f.bayangT--; if (f.dribSlowT > 0) f.dribSlowT--; if (f.slowAtkT > 0) f.slowAtkT--;
    if (f.dribT > 0) { f.dribT--; if (f.ko || f.out) f.dribT = 0; const T = TPL.dribel; // Eurostep: lawan yang dilewati kena damage kecil, tidak terpental atau terjeda, tapi jadi lambat
      if (!f.dribDD) f.dribDD = {}; hitShades(f, f.pos.x, f.pos.y + 1, f.pos.z, T.r, f.dribDD, 1, T.dmg); // dribel menabrak Panglima Bara
      for (const o of enemiesOf(f)) { if (f.dribHits.has(o) || o.ko || o.out || Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) > T.r || Math.abs(o.pos.y - f.pos.y) > 1.5) continue; f.dribHits.add(o); (f.dribPend || (f.dribPend = [])).push(o); spark(o.pos.x, o.pos.y + 1, o.pos.z, '#ffd28a', 4); } // lawan yang dilewati dicatat dulu
      if (f.dribT === 0 && f.dribPend) { const L = f.dribPend; f.dribPend = null; if (!f.ko && !f.out) for (const o of L) { if (o.ko || o.out) continue; // zigzag selesai: damage dan lambat jatuh sekarang; tameng dicek dari posisi Kazuki saat berhenti (aturan umum)
        if (applyHit(f, o, T.dmg, new THREE.Vector3(o.pos.x - f.pos.x, 0, o.pos.z - f.pos.z).normalize(), 0, 0, { soft: true })) { o.dribSlowT = T.slowFrames; pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'LAMBAT!', '#e8742a'); spark(o.pos.x, o.pos.y + 1, o.pos.z, '#e8742a', 8); } } }
      for (const u of enemyUnitsOf(f)) { if (f.dribHits.has(u) || !(u.kind === 'creep' || u.kind === 'neutral') || Math.hypot(u.x - f.pos.x, u.z - f.pos.z) > T.r + u.r) continue; f.dribHits.add(u); yoyoHit(f, u, T.dmg); }
      if (G.t % 4 === 0) G.parts.push(mkPart(f.pos.x, f.pos.y + .15, f.pos.z, '#ffd28a', rnd(-1, 1), .8, rnd(-1, 1), 14, .1)); }
  }
  if (G.orbs && G.orbs.length) { const T = TPL.kunang;
    for (const o of G.orbs) { if (o.dead) continue; const f = o.owner; o.t++;
      const st = T.speed * DT; o.x += o.hx * st; o.z += o.hz * st; o.m.position.set(o.x, o.y + Math.sin(o.t * .2) * .08, o.z); if (o.m.userData.shell) { o.m.userData.shell.rotation.y += .12; o.m.userData.shell.rotation.x += .07; }
      if (o.t % 3 === 0) G.parts.push(mkPart(o.x, o.y, o.z, o.col, rnd(-.5, .5), rnd(-.3, .6), rnd(-.5, .5), 18, .07));
      hitShades(f, o.x, o.y, o.z, T.r, o, 1, T.dmg); // bola kunang
      for (const q of enemiesOf(f)) { if (o.hits.has(q) || q.ko || q.out || q.sucked || !hitsCyl(q, o.x, o.y, o.z, T.r)) continue; o.hits.add(q); applyHit(f, q, T.dmg, new THREE.Vector3(o.hx, 0, o.hz), 2, 1, { proj: true }); spark(o.x, o.y, o.z, o.col, 8); }
      for (const u of enemyUnitsOf(f)) { if (o.hits.has(u) || Math.hypot(u.x - o.x, u.z - o.z) > T.r + (u.r || .5)) continue; o.hits.add(u); yoyoHit(f, u, T.dmg); }
      const wall = SOLIDS.some(b => !b.off && b !== SOLIDS[0] && o.x > b.x1 && o.x < b.x2 && o.z > b.z1 && o.z < b.z2 && o.y < b.top && o.y > (b.bot ?? -1) && b.kind !== 'pohon') || (STAGE.bounds && (o.x < STAGE.bounds.x1 || o.x > STAGE.bounds.x2 || o.z < STAGE.bounds.z1 || o.z > STAGE.bounds.z2));
      if (o.t >= o.life || wall || !f || f.out || f.ko) { o.dead = true; fxGroup.remove(o.m); if (f && f.orb === o) f.orb = null; }
    }
    G.orbs = G.orbs.filter(o => !o.dead); }
  if (G.nets && G.nets.length) { const T = ULT_TPL.jaring;
    for (const n of G.nets) { n.t++; n.core.position.y = n.y + 1.4 + Math.sin(n.t * .1) * .15; n.ringM.material.opacity = .55 + .3 * Math.sin(n.t * .2);
      for (const q of n.tg) { const o = q.o; if (q.done) continue;
        if (o.ko || o.out || o.sucked) { q.done = true; fxGroup.remove(q.l); continue; }
        const d = Math.hypot(o.pos.x - n.x, o.pos.z - n.z);
        if (d > n.R + T.snap) { q.done = true; fxGroup.remove(q.l); o.hitstun = Math.max(o.hitstun, T.stun); o.act = null; applyHit(n.owner, o, T.snapDmg, new THREE.Vector3(n.x - o.pos.x, 0, n.z - o.pos.z).normalize(), 3, 3, { fixed: true }); o.hitstun = Math.max(o.hitstun, T.stun); pop(o.pos.x, o.pos.y + 2.7, o.pos.z, 'JARING PUTUS! TERPAKU', n.col); spark(o.pos.x, o.pos.y + 1, o.pos.z, n.col, 16); continue; }
        const a = new THREE.Vector3(n.x, n.y + 1.4, n.z), b = new THREE.Vector3(o.pos.x, o.pos.y + 1, o.pos.z), L = a.distanceTo(b); q.l.position.copy(a); q.l.lookAt(b); q.l.scale.set(1, 1, Math.max(.01, L));
      }
      if (n.t >= T.frames || !n.owner || n.owner.out) { n.dead = true; fxGroup.remove(n.ringM); fxGroup.remove(n.core); for (const q of n.tg) if (!q.done) fxGroup.remove(q.l); }
    }
    G.nets = G.nets.filter(n => !n.dead); }
}
/* ---- Kinan, jagoan yoyo: Yoyo Lekat, Loncat Pantul, pamungkas Benang Kembar, pasif Gaya Bebas ---- */
function heroOrUnitPos(t) { return t.pos ? [t.pos.x, t.pos.y + 1.1, t.pos.z] : [t.x, t.y + Math.min(1.1, t.h * .5), t.z]; }
function targetGone(t) { return !t || (t.pos ? (t.ko || t.out || t.sucked) : t.dead); }
function yoyoTarget(f, range) { // lawan terdekat yang kelihatan; di Perang Menara juga pasukan dan bangunan
  let best = null, bd = range;
  for (const o of enemiesOf(f)) { if (o.sucked || (o.invisT > 0 && !(f.eyeT > 0)) || !teamSees(f.team, o)) continue; const d = Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z); if (d < bd) { bd = d; best = o; } }
  if (!best && G.units) for (const u of G.units) { if (u.dead || u.team === f.team || (u.kind === 'creep' && !unitSeen(f.team, u))) continue; const d = Math.hypot(u.x - f.pos.x, u.z - f.pos.z) - u.r; if (d < bd) { bd = d; best = u; } }
  return best;
}
function flowHit(f) { if (!f.d.pasif || f.d.pasif.jenis !== 'gayabebas') return; const T = TPL.gayabebas, n0 = f.flowT > 0 ? f.flowN || 0 : 0; f.flowN = Math.min(T.max, n0 + 1); f.flowT = T.frames; if (f.flowN > n0 && f.flowN === T.max) pop(f.pos.x, f.pos.y + 2.9, f.pos.z, 'GAYA BEBAS PENUH!', f.d.pasif.warna); }
function yoyoHit(f, t, dmg, kb) { // damage yoyo ke jagoan atau satuan; pasif Gaya Bebas menumpuk
  let ok;
  if (t.pos) { const d = new THREE.Vector3(t.pos.x - f.pos.x, 0, t.pos.z - f.pos.z); if (d.lengthSq() < .0001) d.set(1, 0, 0); d.normalize(); ok = applyHit(f, t, dmg, d, kb || 0, kb ? 3 : 0, { soft: !kb, proj: true }); }
  else { damageUnit(t, dmg * (f.dmgMul || 1), f); ok = true; }
  if (ok) flowHit(f);
  return ok;
}
function yoyoMesh(col) { const g = new THREE.Group(), disc = geo('yoyoD', () => new THREE.CylinderGeometry(.22, .22, .09, 14).rotateX(Math.PI / 2)); const a = new THREE.Mesh(disc, uMat(col)); a.position.z = .07; const b = new THREE.Mesh(disc, uMat(col)); b.position.z = -.07; const ax = new THREE.Mesh(geo('yoyoA', () => new THREE.CylinderGeometry(.07, .07, .1, 8).rotateX(Math.PI / 2)), uMat('#ffffff')); g.add(a, b, ax); return g; }
function stringLine(col) { return new THREE.Mesh(geo('yoyoStr', () => new THREE.CylinderGeometry(.03, .03, 1, 5).rotateX(Math.PI / 2).translate(0, 0, .5)), uMat(col)); } // benang yoyo: tabung tipis supaya kelihatan di HP
const _strB = new THREE.Vector3();
function setLine(l, a, b) { l.position.set(a[0], a[1], a[2]); _strB.set(b[0], b[1], b[2]); l.lookAt(_strB); l.scale.set(1, 1, Math.max(.01, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))); }
function handPos(f) { const F = fwd(f), sc = scaleOf(f); return [f.pos.x + (F.x * .45 + F.z * .3) * sc, f.pos.y + 1.15 * sc, f.pos.z + (F.z * .45 - F.x * .3) * sc]; }
function spawnYoyo(f, j) {
  const T = TPL.yoyo, tg = yoyoTarget(f, T.range * scaleOf(f)); if (!G.yoyos) G.yoyos = [];
  for (const y of G.yoyos) if (y.owner === f) y.state = 'back'; // satu yoyo saja
  if (tg) { const [tx, , tz] = heroOrUnitPos(tg); f.yaw = Math.atan2(tx - f.pos.x, tz - f.pos.z); }
  const h = handPos(f), F = fwd(f), m = yoyoMesh(j.warna), l = stringLine('#fff0fa'); fxGroup.add(m); fxGroup.add(l);
  G.yoyos.push({ owner: f, tg, state: 'fly', x: h[0], y: h[1], z: h[2], fx: f.pos.x + F.x * T.range, fz: f.pos.z + F.z * T.range, t: 0, hitT: 0, m, l, col: j.warna });
  sfx('dash');
}
function updateYoyos() {
  for (const f of G.fighters) { if (f.flowT > 0 && --f.flowT <= 0) f.flowN = 0; if (f.tieSlowT > 0) f.tieSlowT--; if (f.pantulT > 0) f.pantulT--; }
  if (G.yoyos && G.yoyos.length) { const T = TPL.yoyo;
    for (const y of G.yoyos) { const f = y.owner; y.t++;
      if (f.ko || f.out) y.state = 'gone';
      if (y.state === 'fly') { let tx, ty, tz; if (y.tg && !targetGone(y.tg)) [tx, ty, tz] = heroOrUnitPos(y.tg); else { y.tg = null; tx = y.fx; ty = f.pos.y + 1.1; tz = y.fz; }
        const dx = tx - y.x, dy = ty - y.y, dz = tz - y.z, d = Math.hypot(dx, dy, dz), st = T.speed * DT;
        if (d <= st + .3) { if (y.tg) { y.state = 'stick'; y.t = 0; y.hitT = 0; yoyoHit(f, y.tg, T.dmg); pop(tx, ty + 1.4, tz, 'YOYO NEMPEL!', y.col); } else y.state = 'back'; }
        else { y.x += dx / d * st; y.y += dy / d * st; y.z += dz / d * st; }
        if (y.state === 'fly' && y.t > 90) y.state = 'back'; }
      else if (y.state === 'stick') { if (targetGone(y.tg)) { y.state = 'back'; continue; }
        const [tx, ty, tz] = heroOrUnitPos(y.tg), an = y.t * .35; y.x = tx + Math.cos(an) * .6; y.y = ty + .2 + Math.sin(an * 2) * .15; y.z = tz + Math.sin(an) * .6;
        if (++y.hitT >= T.every) { y.hitT = 0; yoyoHit(f, y.tg, T.dmg); spark(y.x, y.y, y.z, y.col, 4); }
        if (y.t >= T.life || Math.hypot(tx - f.pos.x, tz - f.pos.z) > T.leash * scaleOf(f)) y.state = 'back'; }
      else if (y.state === 'back') { const h = handPos(f), dx = h[0] - y.x, dy = h[1] - y.y, dz = h[2] - y.z, d = Math.hypot(dx, dy, dz), st = T.speed * 1.3 * DT; if (d <= st) y.state = 'gone'; else { y.x += dx / d * st; y.y += dy / d * st; y.z += dz / d * st; } }
      if (y.state === 'gone') { fxGroup.remove(y.m); fxGroup.remove(y.l); continue; }
      y.m.position.set(y.x, y.y, y.z); y.m.rotation.y = f.yaw; y.m.rotation.z += .5; setLine(y.l, handPos(f), [y.x, y.y, y.z]); }
    G.yoyos = G.yoyos.filter(y => y.state !== 'gone'); }
  updateTethers();
}
function pantulTarget(f) { const T = TPL.pantul; let best = null, bd = T.range * scaleOf(f);
  for (const o of enemiesOf(f)) { if (o === f.pantulLast && f.pantulT > 0) continue; if (o.sucked || (o.invisT > 0 && !(f.eyeT > 0)) || !teamSees(f.team, o)) continue; const d = Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z); if (d < bd) { bd = d; best = o; } }
  if (!best && G.units) for (const u of G.units) { if (u.dead || u.team === f.team || u.kind !== 'creep' || !unitSeen(f.team, u)) continue; const d = Math.hypot(u.x - f.pos.x, u.z - f.pos.z); if (d < bd) { bd = d; best = u; } }
  return best; }
function startPantul(f, a) { // loncat ke lawan; selama 3 detik bisa loncat lagi ke lawan lain
  const T = TPL.pantul, tg = pantulTarget(f), F = fwd(f); let tx, tz;
  if (tg) { [tx, , tz] = heroOrUnitPos(tg); const dx = tx - f.pos.x, dz = tz - f.pos.z, d = Math.hypot(dx, dz) || 1; tx -= dx / d * .7; tz -= dz / d * .7; f.yaw = Math.atan2(dx, dz); }
  else { tx = f.pos.x + F.x * T.fwd; tz = f.pos.z + F.z * T.fwd; }
  const time = T.frames * DT; f.vel.x = (tx - f.pos.x) / time; f.vel.z = (tz - f.pos.z) / time; f.vel.y = GRAV * time / 2 + .5; f.onGround = false;
  a.leap = true; f.pantulLast = tg && tg.pos ? tg : null; sfx('jump');
}
function landPantul(f, j) {
  const T = TPL.pantul; f.act = null; f.vel.x *= .2; f.vel.z *= .2;
  ring(f.pos.x, f.pos.y + .08, f.pos.z, T.radius, j.warna); sfx('boom'); G.shake = Math.max(G.shake, .15);
  for (const o of enemiesOf(f)) { if (o.sucked || Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) > T.radius + .4 || Math.abs(o.pos.y - f.pos.y) > 2) continue; yoyoHit(f, o, T.dmg, T.kb); }
  hitProps(f, f.pos.x, f.pos.y + .5, f.pos.z, T.radius, null, 2);
  if (f.pantulT > 0) pop(f.pos.x, f.pos.y + 2.7, f.pos.z, 'LONCAT LAGI!', j.warna);
}
function tieTargets(f) { const T = ULT_TPL.benang; return enemiesOf(f).filter(o => !o.sucked && (!(o.invisT > 0) || f.eyeT > 0) && teamSees(f.team, o) && Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) < T.range * scaleOf(f)).sort((p, q) => p.pos.distanceTo(f.pos) - q.pos.distanceTo(f.pos)); }
function startTie(f) { // pamungkas Benang Kembar: ikat dua lawan terdekat dengan benang yoyo
  const list = tieTargets(f); if (!G.tethers) G.tethers = [];
  const a = list[0], b = list[1] || null; if (!a) return;
  const l = stringLine('#ff7ac8'), m = yoyoMesh('#ff7ac8'); fxGroup.add(l); fxGroup.add(m);
  G.tethers.push({ owner: f, a, b, px: f.pos.x, pz: f.pos.z, t: 0, l, m });
  for (const o of [a, b]) if (o) pop(o.pos.x, o.pos.y + 2.9, o.pos.z, 'TERIKAT!', '#ff7ac8');
  G.shake = Math.max(G.shake, .25);
}
function updateTethers() {
  if (!G.tethers || !G.tethers.length) return; const T = ULT_TPL.benang, gone = o => o.ko || o.out || o.sucked;
  for (const t of G.tethers) { t.t++; const A = t.a, B = t.b;
    if (gone(A) || (B && gone(B)) || t.t >= T.frames || t.owner.out) { if (t.t >= T.frames) { if (!gone(A)) yoyoHit(t.owner, A, T.endDmg, 3); if (B && !gone(B)) yoyoHit(t.owner, B, T.endDmg, 3); pop(A.pos.x, A.pos.y + 2.8, A.pos.z, 'BENANG PUTUS', '#ff7ac8'); } t.done = true; continue; }
    const bx = B ? B.pos.x : t.px, bz = B ? B.pos.z : t.pz, dx = bx - A.pos.x, dz = bz - A.pos.z, d = Math.hypot(dx, dz) || .001;
    if (d > T.len) { const k = Math.min(.22, (d - T.len) * T.pull); if (B) { A.pos.x += dx / d * k; A.pos.z += dz / d * k; B.pos.x -= dx / d * k; B.pos.z -= dz / d * k; } else { A.pos.x += dx / d * k * 2; A.pos.z += dz / d * k * 2; } } // saling tertarik; lawan sendirian tertarik ke tempat Kinan memasang benang
    A.tieSlowT = 4; if (B) B.tieSlowT = 4;
    if (t.t % T.every === 0) { yoyoHit(t.owner, A, T.dmg); if (B) yoyoHit(t.owner, B, T.dmg); }
    const g0 = groundAt(t.px, t.pz, 30), pa = [A.pos.x, A.pos.y + 1.1, A.pos.z], pb = B ? [B.pos.x, B.pos.y + 1.1, B.pos.z] : [t.px, (g0 > -Infinity ? g0 : 0) + .15, t.pz];
    setLine(t.l, pa, pb); t.m.position.set((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2 + .2, (pa[2] + pb[2]) / 2); t.m.rotation.y += .2; }
  for (const t of G.tethers) if (t.done) { fxGroup.remove(t.l); fxGroup.remove(t.m); }
  G.tethers = G.tethers.filter(t => !t.done);
}

/* ================= PERANG MENARA (mode ala ML, aturan pandangan ala Dota) =================
   Map Lembah Tiga Jalur bergaya Dota: markas di pojok kiri bawah (Merah) dan kanan atas (Biru), jalur atas, tengah (miring), bawah,
   sungai miring dari pojok ke pojok (dataran rendah), hutan dengan creep netral, mata air (fountain) di belakang markas.
   Pandangan ala Dota: pohon dan batu menghalangi, dari sungai tidak bisa melihat ke atas, menara dan pasukan ikut memberi pandangan.
   Menang kalau markas lawan hancur. Jagoan naik level dari membunuh pasukan, creep netral, dan jagoan lawan. */
const MOBA = {
  half: 42, cell: 2, firstWave: 4 * 60, wave: 30 * 60, maxCreeps: 60, laneOf: [1, 0, 1, 2, 'hutan'],
  creep: { hp: [40, 30], dmg: [4, 5], range: [1.8, 6.5], cd: 60, speed: 3.3, aggro: 7, vision: 12, bldDmg: [7, 8], r: .45, h: 1.3 },
  tower: { hp: [450, 550], core: 900, range: 9.5, cd: 60, dmgHero: 25, dmgCreep: 22, vision: 16, guard: .25, guardR: 12 },
  fountain: { range: 8, cd: 30, dmg: .15, heal: .006 },
  neutral: { small: { hp: 55, dmg: 4, n: 3, r: .5, h: 1.1, xp: 30 }, big: { hp: 220, dmg: 9, n: 1, r: 1, h: 2.2, xp: 90 }, cd: 60, leash: 9, respawn: 60 * 60 },
  xp: { creep: [26, 22], hero: 100, perLv: 15, tower: 60, share: 12, trickle: 1 }, maxLv: 15, lvHp: .07, lvDmg: .05,
  respawn: { base: 6, perLv: 1.5, max: 30 }, river: .85,
  // angka ala ML: darah jagoan x2,5, pukulan biasa x1,6, jurus x2,2, armor 10% + 4% per Tahan (paling besar 40%)
  hpMul: 2.5, normMul: 1.6, skillMul: 2.2, armor0: 10, armorPer: 4, armorMax: 40,
  mana: { base: 300, perLv: 20, regen: 4, skill: 40, perSk: 8, ult: 100 }, // mana ala ML menggantikan bintang: jurus 40 + 8 per level jurus, pamungkas 100, pulih 4 per detik
  skMax: 5, skDmg: .15, skCd: .06, ultLv: [4, 8, 12], ultDmg: .25 // jurus naik sampai level 5 (paling tinggi setengah level jagoan dibulatkan ke atas), pamungkas terbuka di level 4, naik di 8 dan 12
};
function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const BASE0 = { x: -26, z: 26 }; // markas Merah: x < -26 dan z > 26; markas Biru: cerminnya
function inBaseOf(team, x, z) { return team ? x > -BASE0.x && z < -BASE0.z : x < BASE0.x && z > BASE0.z; }
const LANE0 = [ // jalur tim Merah dari pintu markas sampai markas lawan; tim Biru memakai cermin titiknya
  [[-34, 26], [-34, -34], [26, -34], [31, -31]],
  [[-26, 26], [26, -26], [31, -31]],
  [[-26, 34], [34, 34], [34, -26], [31, -31]]];
function lanePath(team, li) { return team ? LANE0[2 - li].map(([x, z]) => [-x, -z]) : LANE0[li]; }
function segDist(px, pz, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1, t = clamp(((px - a[0]) * dx + (pz - a[1]) * dz) / L2, 0, 1); return Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t); }
function laneDist(x, z) { let d = 1e9; for (let li = 0; li < 3; li++) { const P = LANE0[li]; for (const s of [1, -1]) for (let k = 0; k < P.length - 1; k++) d = Math.min(d, segDist(x, z, [P[k][0] * s, P[k][1] * s], [P[k + 1][0] * s, P[k + 1][1] * s])); } return d; }
function riverDist(x, z) { return Math.abs(x - z) / Math.SQRT2; }
const CAMPS0 = [[-21, 3, 'small'], [-5, 21, 'small'], [-14, -3, 'big'], [3, 14, 'big']]; // kemah creep netral di sisi Merah; sisi Biru cerminnya
function mobaTerrain(x, z) { // tinggi tanah bersambung: sungai 0, tepinya landai, tanah 1, markas 2 dengan tanjakan di pintu jalur; tebing di tepi markas lainnya
  for (const t of [0, 1]) { const sg = t ? -1 : 1, X = x * sg, Z = z * sg;
    if (X < BASE0.x && Z > BASE0.z) return 2;
    const out = Math.max(X - BASE0.x, BASE0.z - Z);
    if (out < 5 && X < BASE0.x + 6 && Z > BASE0.z - 6) for (const li of [0, 1, 2]) { const p = LANE0[li][0]; if (Math.hypot(X - p[0], Z - p[1]) < 5.5) return Math.max(1, 2 - out / 5); } }
  const r = riverDist(x, z); return r < 3.5 ? 0 : r < 6.5 ? (r - 3.5) / 3 : 1;
}
function lembahSolids() {
  const H = MOBA.half, S = [{ x1: -H, x2: H, z1: -H, z2: H, top: 0, bottom: -6 }];
  const rnd0 = seeded(20261230), trees = [];
  for (let x = -40; x < 40; x += 3.2) for (let z = -40; z < 40; z += 3.2) {
    const px = x + (rnd0() - .5) * 1.6, pz = z + (rnd0() - .5) * 1.6, keep = rnd0() > .32;
    if (px - pz > -10 || !keep) continue; // hanya sisi Merah; sisi Biru dicerminkan
    if (Math.abs(px) > 40.5 || Math.abs(pz) > 40.5 || laneDist(px, pz) < 5.2 || riverDist(px, pz) < 7.5 || mobaTerrain(px, pz) !== 1) continue;
    if (CAMPS0.some(([cx, cz]) => Math.hypot(px - cx, pz - cz) < 4.5) || Math.hypot(px + 16, pz - 16) < 3) continue; // lapangan kemah dan jalan setapak
    trees.push([px, pz]); }
  for (const [x, z] of trees) for (const s of [1, -1]) S.push({ x1: s * x - .75, x2: s * x + .75, z1: s * z - .75, z2: s * z + .75, top: 7, bottom: 0, kind: 'pohon' });
  for (const [x, z, w, h] of [[-29, 0, 2.2, 1.8], [-12, 29, 1.8, 1.6], [-22, 12, 1.6, 2], [-8, 8, 2, 1.5]]) if (mobaTerrain(x, z) === 1) for (const s of [1, -1]) S.push({ x1: s * x - w / 2, x2: s * x + w / 2, z1: s * z - w / 2, z2: s * z + w / 2, top: 1 + h, bottom: 0, kind: 'batu' });
  return S;
}
function mobaGround(x, z) { return mobaTerrain(x, z); }
function mobaTowerSpots() { // [tim, jenis, jalur, x, z]; tim Biru = cermin titik tim Merah, jalur atas dan bawah tertukar
  const out = [[0, 'luar', 0, -31.5, -14], [0, 'dalam', 0, -31.5, 17], [0, 'luar', 1, -7.2, 10.8], [0, 'dalam', 1, -19.2, 22.8], [0, 'luar', 2, 14, 31.5], [0, 'dalam', 2, -17, 31.5], [0, 'inti', 1, -31, 31]]; // menara luar jauh di depan, menara dalam di dekat pintu markas
  return out.concat(out.map(([t, k, li, x, z]) => [1, k, 2 - li, -x, -z]));
}
const FOUNT = [[-39, 34.5], [39, -34.5]]; // mata air di pojok markas, jagoan muncul di depannya (dekat kamera)
STAGES.lembah = {
  nama: 'Lembah Tiga Jalur', ket: 'map Perang Menara 5 lawan 5', timer: 0, follow: true, maxP: 10, moba: true,
  bounds: { x1: -42, x2: 42, z1: -42, z2: 42 }, respawn: [-38, 4, 38],
  spawns: [[-38, 38.5], [-35.5, 39], [-40, 39.5], [-33.5, 38], [-37, 40.5], [38, -38.5], [35.5, -39], [40, -39.5], [33.5, -38], [37, -40.5]],
  ice: [], water: [], solids: lembahSolids(), oneway: [], terrain: mobaTerrain
};
for (const sp of mobaTowerSpots()) { const [t, k, li, x, z] = sp, core = k === 'inti', w = core ? 1.6 : .85, g = mobaGround(x, z);
  STAGES.lembah.solids.push({ x1: x - w, x2: x + w, z1: z - w, z2: z + w, top: g + (core ? 3.4 : 4.6), bottom: g - 1, kind: core ? 'inti' : 'menara', team: t, spot: sp }); }
THIN_KIND.menara = 1; THIN_KIND.inti = 1;
function inRiver(x, z, y) { return y < .1 && mobaTerrain(x, z) < .05; }
function buildLembah(G0) {
  const add = o => G0.add(o), H = MOBA.half;
  skyMesh.material.map = canvasTex('skyLembah', 16, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4b8fd6'); g.addColorStop(.45, '#a9d3f2'); g.addColorStop(.55, '#e8f2dc'); g.addColorStop(1, '#b7d39c'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  skyMesh.material.needsUpdate = true; sunMesh.visible = true; sunMesh.material.color.set('#fff6d6');
  scene.fog = new THREE.Fog('#cfe6c4', 60, 190);
  { const m = new THREE.Mesh(new THREE.BoxGeometry(2 * H, 6, 2 * H), [toon('#7a5a3a'), toon('#7a5a3a'), toon('#c9b27a'), toon('#7a5a3a'), toon('#7a5a3a'), toon('#7a5a3a')]); m.position.set(0, -3, 0); add(m); }
  { const n = 168, g = new THREE.PlaneGeometry(2 * H, 2 * H, n, n).rotateX(-Math.PI / 2), p = g.attributes.position, col = new Float32Array(p.count * 3), C = new THREE.Color(), T = new THREE.Color(); // tanah halus: warna bergradasi dari tinggi, jalur, dan kemiringan
    const cSand = new THREE.Color('#d9c48e'), cWet = new THREE.Color('#b8a576'), cGrass = new THREE.Color('#6fae4e'), cGrass2 = new THREE.Color('#5c9a44'), cBank = new THREE.Color('#94b864'), cLane = new THREE.Color('#d2b183'), cRock = new THREE.Color('#8d8578'), cB = [new THREE.Color('#c79a86'), new THREE.Color('#8fa3c8')];
    const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = mobaTerrain(x, z); p.setY(i, h);
      const n1 = .5 + .5 * Math.sin(x * .31 + z * .17) * Math.cos(z * .23 - x * .11), n2 = .5 + .5 * Math.sin(x * 1.3 - z * .9) * Math.sin(z * 1.1 + x * .7);
      C.copy(cGrass).lerp(cGrass2, n1 * .7);
      C.lerp(cLane, sm(3.4, 1.6, laneDist(x, z)) * sm(.7, .95, Math.min(h, 1.9 - h + 1))); // jalur tanah dengan tepi lembut
      if (h < .98) { T.copy(cWet).lerp(cBank, sm(.05, .9, h)); C.lerp(T, sm(.98, .6, h)); } // tepi sungai
      if (h > 1.02) C.lerp(cB[x < 0 ? 0 : 1], sm(1.02, 1.6, h) * .85); // lantai markas
      const sl = Math.abs(mobaTerrain(x + .5, z) - mobaTerrain(x - .5, z)) + Math.abs(mobaTerrain(x, z + .5) - mobaTerrain(x, z - .5)); if (sl > .45) C.lerp(cRock, sm(.45, .9, sl)); // tebing batu
      C.multiplyScalar(.95 + n2 * .08); col[i * 3] = C.r; col[i * 3 + 1] = C.g; col[i * 3 + 2] = C.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const dt = canvasTex('groundNoise', 128, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { const v = 215 + Math.random() * 40 | 0; c.fillStyle = `rgba(${v},${v},${v},.55)`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 3); } });
    dt.wrapS = dt.wrapT = THREE.RepeatWrapping; dt.repeat.set(42, 42);
    const gm = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, map: dt })); add(gm); }
  const wt = canvasTex('riverL', 64, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#3d9ad6'); g.addColorStop(.5, '#5fc0ec'); g.addColorStop(1, '#3d9ad6'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 9; i++) { c.beginPath(); const y = Math.random() * h; c.moveTo(Math.random() * w * .4, y); c.lineTo(w * .6 + Math.random() * w * .4, y + 6); c.stroke(); } });
  wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(.12, .12); ENV = { trees: [], snow: [], lake: null, flow: [{ t: wt, v: -.004 }] };
  { const w = 4 * Math.SQRT2 + .6, sh = new THREE.Shape([[-H + w, -H], [-H, -H], [-H, -H + w], [H - w, H], [H, H], [H, H - w]].map(([x, z]) => new THREE.Vector2(x, z))), g = new THREE.ShapeGeometry(sh); g.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: wt, transparent: true, opacity: .85, side: THREE.DoubleSide })); m.position.y = .05; add(m); }
  const trees = SOLIDS.filter(s => s.kind === 'pohon'), n = trees.length; // pohon rimbun bulat dengan warna daun berbeda-beda
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.2, .32, 2.6, 7), new THREE.MeshLambertMaterial({ color: '#6b4426' }), n), leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.55, 1), new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), n), leaf2 = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.1, 1), new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), n);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), E = new THREE.Euler(), LC = ['#3f8a3e', '#4f9a45', '#367a3a', '#5aa64a'].map(c => new THREE.Color(c)), TC = new THREE.Color();
  trees.forEach((s, i) => { const x = (s.x1 + s.x2) / 2, z = (s.z1 + s.z2) / 2, k = .9 + ((i * 37) % 10) / 30, gy = mobaTerrain(x, z); Q.setFromEuler(E.set(0, i * 1.7, 0));
    M4.compose(V.set(x, gy + 1.3 * k, z), Q, Sc.set(k, k, k)); trunk.setMatrixAt(i, M4); M4.compose(V.set(x, gy + 3.3 * k, z), Q, Sc.set(k, k * .9, k)); leaf.setMatrixAt(i, M4); M4.compose(V.set(x + .3, gy + 4.5 * k, z - .2), Q, Sc.set(k, k, k)); leaf2.setMatrixAt(i, M4);
    leaf.setColorAt(i, TC.copy(LC[i % 4])); leaf2.setColorAt(i, TC.copy(LC[(i + 1) % 4]).multiplyScalar(1.08)); });
  add(trunk); add(leaf); add(leaf2);
  for (const s of SOLIDS) if (s.kind === 'batu') { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), toon('#8a8f86')); m.scale.set((s.x2 - s.x1) * .62, (s.top - 1) * .75, (s.z2 - s.z1) * .62); m.position.set((s.x1 + s.x2) / 2, 1 + (s.top - 1) * .4, (s.z1 + s.z2) / 2); add(m); }
  for (const t of [0, 1]) { const [fx, fz] = FOUNT[t], g = new THREE.Group(); // mata air
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, .5, 16), toon('#d8d0c0')); rim.position.y = .25; g.add(rim);
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, .1, 16), new THREE.MeshBasicMaterial({ color: t ? '#8fd0ff' : '#ff9a8a', transparent: true, opacity: .85 })); pool.position.y = .52; g.add(pool);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(.25, .4, 1.6, 8), toon('#f2ead8')); sp.position.y = 1.2; g.add(sp);
    g.position.set(fx, 2, fz); add(g); }
}
/* ---- satuan: menara, markas, mata air, pasukan, creep netral ---- */
const unitMat = {};
function uMat(c) { return unitMat[c] || (unitMat[c] = toon(c)); }
const isBld = u => u.kind === 'tower' || u.kind === 'core';
function towerMesh(team, core) {
  const g = new THREE.Group(), col = TEAM_COL[team];
  if (core) {
    const ped = new THREE.Mesh(geo('coreP', () => new THREE.CylinderGeometry(1.9, 2.2, 1.2, 8)), uMat('#b9b2a6')); ped.position.y = .6; g.add(withOutline(ped, 1.03));
    const cr = new THREE.Mesh(geo('coreC', () => new THREE.OctahedronGeometry(1.2, 0)), uMat(col)); cr.position.y = 2.6; cr.scale.set(1, 1.5, 1); g.add(withOutline(cr)); g.userData.spin = cr;
  } else {
    const base = new THREE.Mesh(geo('towB', () => new THREE.CylinderGeometry(.8, 1, 3.6, 8)), uMat('#c9c1b2')); base.position.y = 1.8; g.add(withOutline(base, 1.04));
    const roof = new THREE.Mesh(geo('towR', () => new THREE.ConeGeometry(1.15, 1, 8)), uMat(col)); roof.position.y = 4.1; g.add(withOutline(roof, 1.05));
    const gem = new THREE.Mesh(geo('towG', () => new THREE.OctahedronGeometry(.32, 0)), uMat('#fff3b0')); gem.position.y = 4.9; g.add(gem); g.userData.spin = gem;
  }
  return g;
}
/* ---- bentuk pasukan: prajurit berzirah dengan perisai dan pedang, penembak berjubah dengan tongkat bercahaya ---- */
const _mM = new THREE.Matrix4(), _mQ = new THREE.Quaternion(), _mE = new THREE.Euler(), _mV = new THREE.Vector3(), _mS = new THREE.Vector3();
function partM(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { return _mM.compose(_mV.set(x, y, z), _mQ.setFromEuler(_mE.set(rx, ry, rz)), _mS.set(sx, sy, sz)).clone(); }
function mergeParts(parts) { // banyak bagian jadi satu geometri berwarna, supaya ringan digambar di HP
  let n = 0; const gs = parts.map(([g0, c, m]) => { const g = g0.index ? g0.toNonIndexed() : g0.clone(); g.applyMatrix4(m); n += g.attributes.position.count; return [g, new THREE.Color(c)]; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const [g, c] of gs) { const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const k = (o + i) * 3; pos[k] = P.getX(i); pos[k + 1] = P.getY(i); pos[k + 2] = P.getZ(i); nor[k] = N.getX(i); nor[k + 1] = N.getY(i); nor[k + 2] = N.getZ(i); col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; } o += P.count; g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.computeBoundingSphere(); return out;
}
const CREEP_GEO = {};
function creepBodyGeo(team, ranged) {
  const key = team + (ranged ? 'r' : 'm'); if (CREEP_GEO[key]) return CREEP_GEO[key];
  const tc = TEAM_COL[team], dark = shade(tc, -.38), steel = '#c9ccd6', steelD = '#8d92a3', skin = '#f0c9a0', gold = '#f2c14e', B = (w, h, d) => new THREE.BoxGeometry(w, h, d), Sp = (r, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b), Cy = (r1, r2, h, s = 10) => new THREE.CylinderGeometry(r1, r2, h, s);
  const P = [];
  if (!ranged) {
    P.push([Cy(.24, .28, .5), tc, partM(0, .78, 0)], [roundBox(.56, .36, .4, .08), steel, partM(0, .9, .01)], [B(.58, .08, .42), '#6b4426', partM(0, .6, 0)], [B(.1, .08, .06), gold, partM(0, .6, .22)]);
    P.push([Sp(.2), skin, partM(0, 1.25, .01)], [B(.07, .04, .02), '#2a1f2e', partM(-.075, 1.26, .19)], [B(.07, .04, .02), '#2a1f2e', partM(.075, 1.26, .19)]);
    P.push([new THREE.SphereGeometry(.235, 12, 8, 0, Math.PI * 2, 0, Math.PI * .55), steel, partM(0, 1.28, 0)], [B(.44, .05, .05), steelD, partM(0, 1.2, .2)], [B(.07, .22, .34), tc, partM(0, 1.52, -.02)], [B(.05, .1, .05), gold, partM(0, 1.44, .2)]); // helm berjambul
    P.push([Sp(.13, 8, 6), steel, partM(-.33, 1.03, 0, 0, 0, 0, 1, .7, 1)], [Sp(.13, 8, 6), steel, partM(.33, 1.03, 0, 0, 0, 0, 1, .7, 1)], [Cy(.075, .065, .4, 7), dark, partM(-.36, .8, .04, .2, 0, .15)], [Cy(.075, .065, .4, 7), dark, partM(.36, .8, .06, -.5, 0, -.1)]);
    P.push([Cy(.3, .3, .06, 16), tc, partM(-.46, .82, .16, Math.PI / 2, 0, .1)], [Cy(.33, .33, .04, 16), steelD, partM(-.47, .82, .14, Math.PI / 2, 0, .1)], [Sp(.07, 8, 6), gold, partM(-.43, .82, .2)]); // perisai
    P.push([B(.07, .62, .025), '#e9edf5', partM(.42, 1.05, .32, -.9)], [B(.22, .04, .05), gold, partM(.42, .84, .17, -.9)], [Cy(.025, .025, .14, 6), '#6b4426', partM(.42, .78, .11, -.9)]); // pedang
  } else {
    P.push([Cy(.18, .38, .82, 12), tc, partM(0, .45, 0)], [Cy(.2, .22, .3, 12), dark, partM(0, .95, 0)], [B(.42, .06, .4), gold, partM(0, .72, 0)]);
    P.push([Sp(.19), skin, partM(0, 1.22, .02)], [B(.06, .04, .02), '#2a1f2e', partM(-.07, 1.23, .2)], [B(.06, .04, .02), '#2a1f2e', partM(.07, 1.23, .2)]);
    P.push([new THREE.SphereGeometry(.25, 12, 8, Math.PI * .15, Math.PI * 1.7, 0, Math.PI * .62), dark, partM(0, 1.25, -.01, 0, Math.PI, 0)], [new THREE.ConeGeometry(.16, .32, 8), dark, partM(0, 1.42, -.14, -.9)]); // tudung
    P.push([Cy(.07, .06, .36, 7), tc, partM(-.25, .92, .05, .3, 0, .3)], [Cy(.07, .06, .36, 7), tc, partM(.25, .94, .1, -.6, 0, -.2)]);
    P.push([Cy(.03, .035, 1.25, 6), '#7a4a2b', partM(.34, .95, .16, .12)], [new THREE.TorusGeometry(.1, .025, 6, 12), gold, partM(.34, 1.57, .23, .12)], [new THREE.OctahedronGeometry(.09, 0), '#fff3b0', partM(.34, 1.62, .24)]); // tongkat bercahaya
  }
  return CREEP_GEO[key] = mergeParts(P);
}
const CREEP_MAT = toon('#ffffff', { vertexColors: true });
function creepMesh(team, ranged) {
  const g = new THREE.Group(), body = new THREE.Mesh(creepBodyGeo(team, ranged), CREEP_MAT); g.add(withOutline(body, 1.04)); g.userData.body = body;
  const legG = geo('crLeg', () => roundBox(.15, .42, .17, .04).translate(0, -.21, 0)), legM = uMat('#3a3346');
  const l1 = new THREE.Mesh(legG, legM), l2 = new THREE.Mesh(legG, legM); l1.position.set(-.12, .45, 0); l2.position.set(.12, .45, 0); if (ranged) { l1.scale.y = l2.scale.y = .55; l1.position.y = l2.position.y = .22; } g.add(l1, l2); g.userData.legs = [l1, l2];
  g.scale.setScalar(.92); return g;
}
function neutralMesh(big) { // creep netral: kumbang hutan kecil dan badak batu besar
  const g = new THREE.Group();
  if (big) { const b = new THREE.Mesh(geo('nbB', () => new THREE.SphereGeometry(1, 10, 8)), uMat('#7d7f86')); b.scale.set(1.1, .8, 1.4); b.position.y = 1.05; g.add(withOutline(b, 1.04));
    const hd = new THREE.Mesh(geo('nbH', () => new THREE.SphereGeometry(.55, 8, 6)), uMat('#8c8e96')); hd.position.set(0, 1.2, 1.35); g.add(withOutline(hd, 1.06));
    const hn = new THREE.Mesh(geo('nbN', () => new THREE.ConeGeometry(.18, .6, 6)), uMat('#f2ead8')); hn.position.set(0, 1.55, 1.7); hn.rotation.x = .6; g.add(hn);
    for (const [x, z] of [[-.6, .7], [.6, .7], [-.6, -.7], [.6, -.7]]) { const l = new THREE.Mesh(geo('nbL', () => new THREE.CylinderGeometry(.2, .22, .6, 6)), uMat('#5f6168')); l.position.set(x, .3, z); g.add(l); } }
  else { const b = new THREE.Mesh(geo('nsB', () => new THREE.SphereGeometry(.45, 9, 7)), uMat('#3f8a5a')); b.scale.set(1, .7, 1.25); b.position.y = .45; g.add(withOutline(b, 1.06));
    const sh = new THREE.Mesh(geo('nsS', () => new THREE.SphereGeometry(.42, 9, 7, 0, Math.PI * 2, 0, Math.PI / 2)), uMat('#e0b83a')); sh.scale.set(1, .6, 1.2); sh.position.y = .55; g.add(sh);
    const hd = new THREE.Mesh(geo('nsH', () => new THREE.SphereGeometry(.22, 8, 6)), uMat('#2c5a3c')); hd.position.set(0, .45, .55); g.add(hd); }
  return g;
}
function mobaSetup() {
  G.units = []; G.mobaT = 0; G.mobaShots = []; G.teams = true; G.camps = [];
  for (const s of SOLIDS) if (s.spot) { const [t, k, li, x, z] = s.spot, core = k === 'inti', y = mobaGround(x, z);
    const u = { id: ++G.uid, kind: core ? 'core' : 'tower', tier: k, lane: li, team: t, x, z, y, hp: core ? MOBA.tower.core : MOBA.tower.hp[k === 'luar' ? 0 : 1], r: core ? 1.8 : 1.05, h: core ? 4.5 : 5.2, cd: 0, solid: s, vision: MOBA.tower.vision };
    u.maxHp = u.hp; u.mesh = towerMesh(t, core); u.mesh.position.set(x, u.y, z); fxGroup.add(u.mesh); G.units.push(u); }
  for (const t of [0, 1]) { const [x, z] = FOUNT[t]; G.units.push({ id: ++G.uid, kind: 'fountain', team: t, x, z, y: 2, hp: 1, maxHp: 1, r: 2.4, h: 2, cd: 0, vision: 14 }); }
  for (const s of [1, -1]) for (const [x, z, k] of CAMPS0) { const c = { x: x * s, z: z * s, k, t: 0 }; G.camps.push(c); spawnCamp(c); }
  for (const f of G.fighters) { f.lv = 1; f.xp = 0; f.lvMul = 1; f.baseMaxHp = Math.round(f.maxHp * MOBA.hpMul); f.maxHp = f.hp = f.baseMaxHp; f.armorPct = statsOf(f.d).armorPct; // armor poin sama dengan mode lain
    f.sk = f.d.jurus.map(() => 0); f.ultLv = 0; f.sp = 1; f.maxMana = f.mana = MOBA.mana.base; f.energy = 100; if (!f.human) autoSkill(f); }
}
function canUpSkill(f, i) { // i = 0..3 jurus, 4 = pamungkas
  if (!f.sk || !(f.sp > 0)) return false;
  if (i === 4) return f.ultLv < 3 && f.lv >= MOBA.ultLv[f.ultLv];
  return i < f.sk.length && f.sk[i] < MOBA.skMax && f.sk[i] < Math.ceil(f.lv / 2);
}
function upSkill(f, i) {
  if (!canUpSkill(f, i)) return false; f.sp--;
  const me = f.slot === G.me;
  if (i === 4) { f.ultLv++; if (me) pop(f.pos.x, f.pos.y + 3.1, f.pos.z, (f.ultLv === 1 ? 'PAMUNGKAS TERBUKA' : 'PAMUNGKAS LEVEL ' + f.ultLv), '#ffcc33'); }
  else { f.sk[i]++; if (me) pop(f.pos.x, f.pos.y + 3.1, f.pos.z, f.d.jurus[i].nama + (f.sk[i] === 1 ? ' TERBUKA' : ' LEVEL ' + f.sk[i]), '#ffcc33'); }
  if (f.slot === G.me) sfx('heal'); return true;
}
function autoSkill(f) { // komputer: pamungkas kalau bisa, kalau tidak jurus dengan level paling rendah
  while (f.sp > 0) { if (canUpSkill(f, 4)) { upSkill(f, 4); continue; } let best = -1; f.sk.forEach((l, i) => { if (canUpSkill(f, i) && (best < 0 || l < f.sk[best])) best = i; }); if (best < 0) break; upSkill(f, best); }
}
function spawnCamp(c) {
  const T = MOBA.neutral[c.k]; c.units = [];
  for (let i = 0; i < T.n; i++) { const an = i / T.n * 6.28, x = c.x + (T.n > 1 ? Math.cos(an) * 1.3 : 0), z = c.z + (T.n > 1 ? Math.sin(an) * 1.3 : 0), y = mobaGround(x, z);
    const u = { id: ++G.uid, kind: 'neutral', big: c.k === 'big', camp: c, team: 2, x, z, y, hx: x, hz: z, hp: T.hp, maxHp: T.hp, r: T.r, h: T.h, cd: 0, yaw: rnd(0, 6.28), vision: 0 };
    u.mesh = neutralMesh(u.big); u.mesh.position.set(x, y, z); fxGroup.add(u.mesh); G.units.push(u); c.units.push(u); }
}
function spawnCreep(team, li, ranged, k) {
  const P = lanePath(team, li), sp = FOUNT[team], d = Math.hypot(P[0][0] - sp[0], P[0][1] - sp[1]) || 1, x = P[0][0] + (sp[0] - P[0][0]) / d * (2 + k * 1.1), z = P[0][1] + (sp[1] - P[0][1]) / d * (2 + k * 1.1);
  const u = { id: ++G.uid, kind: 'creep', ranged, team, lane: li, x: x + (k % 2 ? .6 : -.6), z, y: 2, hp: MOBA.creep.hp[ranged ? 1 : 0], r: MOBA.creep.r, h: MOBA.creep.h, cd: 30, wp: 0, vision: MOBA.creep.vision, yaw: 0 };
  u.maxHp = u.hp; u.mesh = creepMesh(team, ranged); u.mesh.position.set(u.x, u.y, u.z); fxGroup.add(u.mesh); G.units.push(u);
}
function unitGuarded(u) { // menara dalam kebal selama menara luar jalurnya berdiri; markas kebal selama semua menara dalam berdiri; mata air tidak bisa dihancurkan
  if (u.kind === 'fountain') return true;
  if (u.tier === 'dalam') return G.units.some(o => !o.dead && o.team === u.team && o.tier === 'luar' && o.lane === u.lane);
  if (u.kind === 'core') return G.units.filter(o => !o.dead && o.team === u.team && o.tier === 'dalam').length === 3;
  return false;
}
function giveXp(team, x, z, amount, killer) { // pengalaman dibagi ke jagoan tim itu yang ada di dekat sasaran
  const near = G.fighters.filter(f => f.team === team && !f.ko && !f.out && f.lv && Math.hypot(f.pos.x - x, f.pos.z - z) < MOBA.xp.share);
  if (killer && killer.lv && !near.includes(killer)) near.push(killer);
  if (!near.length) return; const each = amount * (near.length > 1 ? 1.2 / near.length : 1);
  for (const f of near) addXp(f, each);
}
function xpNeed(lv) { return 80 + 50 * lv; }
function addXp(f, n) {
  if (!f.lv || f.lv >= MOBA.maxLv) return; f.xp += n;
  while (f.lv < MOBA.maxLv && f.xp >= xpNeed(f.lv)) { f.xp -= xpNeed(f.lv); f.lv++;
    const old = f.maxHp; f.maxHp = Math.round(f.baseMaxHp * (1 + MOBA.lvHp * (f.lv - 1))); f.hp = Math.min(f.maxHp, f.hp + (f.maxHp - old) + f.maxHp * .1); f.lvMul = 1 + MOBA.lvDmg * (f.lv - 1);
    f.sp = (f.sp || 0) + 1; if (f.maxMana) { f.maxMana += MOBA.mana.perLv; f.mana += MOBA.mana.perLv; } if (!f.human) autoSkill(f);
    pop(f.pos.x, f.pos.y + 3, f.pos.z, 'LEVEL ' + f.lv + '!', '#ffd23f'); ring(f.pos.x, f.pos.y + .1, f.pos.z, 1.6, '#ffd23f'); if (f.slot === G.me) sfx('heal'); }
  if (f.lv >= MOBA.maxLv) f.xp = 0;
}
function damageUnit(u, dmg, src) {
  if (u.dead || G.over) return;
  if (unitGuarded(u)) { if (u.kind !== 'fountain' && (!u.popT || G.t - u.popT > 40)) { u.popT = G.t; pop(u.x, u.y + u.h + .4, u.z, 'KEBAL', '#cfd8e3'); } return; }
  if (src && src.pos && isBld(u) && !G.units.some(o => !o.dead && o.kind === 'creep' && o.team === src.team && Math.hypot(o.x - u.x, o.z - u.z) < MOBA.tower.guardR)) dmg *= MOBA.tower.guard; // tanpa pasukan sendiri di dekatnya, menara cuma tergores
  u.hp -= dmg; u.flash = 5;
  if (u.kind === 'neutral' && src && src.pos) { for (const o of u.camp.units) if (!o.dead) { o.tg = src; o.angryT = 300; } } // satu kemah ikut marah
  if (src && src.pos && (!u.numT || G.t - u.numT > 6)) { u.numT = G.t; pop(u.x, u.y + u.h + .3, u.z, Math.round(dmg), u.kind === 'creep' || u.kind === 'neutral' ? '#e8e0ff' : '#ffd9a0'); }
  if (u.hp <= 0) killUnit(u, src);
}
function killUnit(u, src) {
  u.dead = true; u.hp = 0; spark(u.x, u.y + 1, u.z, u.kind === 'neutral' ? '#e0b83a' : TEAM_COL[u.team], u.kind === 'creep' || u.kind === 'neutral' ? 10 : 30);
  if (u.mesh) { fxGroup.remove(u.mesh); u.mesh = null; }
  if (src && src.pos && src.energy != null) src.energy = Math.min(100, src.energy + (u.kind === 'creep' ? 6 : u.kind === 'neutral' ? (u.big ? 20 : 8) : 30)); // pukulan terakhir mengisi bintang
  const killTeam = src ? src.team : 1 - u.team;
  if (u.kind === 'creep') giveXp(1 - u.team, u.x, u.z, MOBA.xp.creep[u.ranged ? 1 : 0], src && src.pos ? src : null);
  else if (u.kind === 'neutral') { if (killTeam === 0 || killTeam === 1) giveXp(killTeam, u.x, u.z, MOBA.neutral[u.big ? 'big' : 'small'].xp, src && src.pos ? src : null); if (u.camp.units.every(o => o.dead)) u.camp.t = MOBA.neutral.respawn; }
  else if (isBld(u)) for (const f of G.fighters) if (f.team !== u.team) addXp(f, MOBA.xp.tower);
  if (u.solid) { u.solid.off = true; ring(u.x, u.y + .1, u.z, 3, '#ffcc33', true); sfx('boom'); G.shake = Math.max(G.shake, .4);
    G.banner = { text: u.kind === 'core' ? 'MARKAS HANCUR!' : 'MENARA ' + TEAM_NAMA[u.team].toUpperCase() + ' RUNTUH', t: 90 };
    const rub = new THREE.Mesh(geo('rubble', () => new THREE.DodecahedronGeometry(1, 0)), uMat('#8a8478')); rub.scale.set(1.2, .5, 1.2); rub.position.set(u.x, u.y + .2, u.z); fxGroup.add(rub); }
  if (u.kind === 'core' && !G.over) { G.over = true; G.endT = 160; const wt = 1 - u.team; G.winner = G.fighters.find(f => f.team === wt) || G.fighters[0]; for (const f of G.fighters) if (f.team === wt) { f.win = true; f.act = null; } }
}
function mobaHeroKO(o, att) { // jagoan gugur: pengalaman untuk tim lawan di dekatnya
  if (!G.units || !o.lv) return; const t = att && att.team !== o.team ? att.team : 1 - o.team;
  giveXp(t, o.pos.x, o.pos.z, MOBA.xp.hero + MOBA.xp.perLv * (o.lv - 1), att && att.pos && att.team !== o.team ? att : null);
}
function hitUnits(att, x, y, z, r, dd, w, dmg) { // serangan jagoan mengenai pasukan, creep netral, dan bangunan lawan
  if (!G || !G.units || !att || G.net === 'client') return false; let hit = false;
  for (const u of G.units) {
    if (u.dead || u.team === att.team || u.kind === 'fountain' || y > u.y + u.h + .4 || y < u.y - 1 || Math.hypot(x - u.x, z - u.z) > r + u.r) continue;
    if (dd) { const m = dd.unitAt || (dd.unitAt = new Set()); if (m.has(u.id)) continue; m.add(u.id); }
    let d2 = dmg || (dd && dd.dmg) || 4 * (w || 1); if (!dmg && att.dmgMul) d2 *= att.dmgMul; d2 *= att.lvMul || 1;
    d2 *= dd && (dd.kind === 'pukul' || dd.kind === 'udara' || dd.kind === 'tongkat' || dd.normal) ? MOBA.normMul : MOBA.skillMul * (att.skMulT > 0 ? att.skMulNow : 1);
    damageUnit(u, d2, att); spark(u.x, u.y + .9, u.z, '#fff3b0', 5); hit = true;
  }
  if (hit) sfx('hit');
  return hit;
}
function heroesNear(team, x, z, r) { return G.fighters.filter(f => f.team !== team && !f.ko && !f.out && !f.sucked && Math.hypot(f.pos.x - x, f.pos.z - z) < r); }
function mobaShot(u, tg, dmg, col) { // peluru menara / pasukan jauh: kelihatan terbang, damage saat sampai
  const m = new THREE.Mesh(geo('mShot', () => new THREE.SphereGeometry(.22, 8, 6)), new THREE.MeshBasicMaterial({ color: col })); m.position.set(u.x, u.y + (u.kind === 'creep' ? 1 : u.kind === 'fountain' ? 2 : 4.6), u.z); fxGroup.add(m);
  G.mobaShots.push({ m, tg, dmg, src: u, spd: u.kind === 'creep' ? 14 : 22 });
}
function unitPos(t) { return t.pos ? [t.pos.x, t.pos.y + 1, t.pos.z] : [t.x, t.y + Math.min(1.2, t.h * .5), t.z]; }
function unitDealt(src, tg, dmg) {
  if (tg.pos) { if (tg.ko || tg.out) return; const d = new THREE.Vector3(tg.pos.x - src.x, 0, tg.pos.z - src.z).normalize(); applyHit(null, tg, dmg, d, 0, 0, { soft: true }); if (tg.hp <= 0 && src.kind !== 'neutral') mobaHeroKO(tg, src); }
  else damageUnit(tg, dmg, src);
}
function stepUnitToward(u, tx, tz, speed) {
  const dx = tx - u.x, dz = tz - u.z, d = Math.hypot(dx, dz); if (d < .05) return; u.yaw = Math.atan2(dx, dz);
  const sp = Math.min(d, speed * DT * (inRiver(u.x, u.z, u.y) ? MOBA.river : 1)), nx = u.x + dx / d * sp, nz = u.z + dz / d * sp, gy = groundAt(nx, nz, u.y + .6);
  if (gy > -Infinity) { u.x = nx; u.z = nz; u.y += (gy - u.y) * (gy < u.y ? .35 : 1); u.walkT = (u.walkT || 0) + sp; u.mvT = G.t; }
}
function creepStep(u) {
  const C = MOBA.creep, ri = u.ranged ? 1 : 0;
  if (u.cd > 0) u.cd--;
  if (!u.tg || u.tg.dead || (u.tg.pos && (u.tg.ko || u.tg.out)) || (G.t + u.id) % 15 === 0) { // pilih sasaran: pasukan lawan, lalu jagoan, lalu bangunan
    let best = null, bd = C.aggro;
    for (const o of G.units) if (!o.dead && o.kind === 'creep' && o.team !== u.team) { const d = Math.hypot(o.x - u.x, o.z - u.z); if (d < bd) { bd = d; best = o; } }
    if (!best) for (const f of heroesNear(u.team, u.x, u.z, C.aggro)) { const d = Math.hypot(f.pos.x - u.x, f.pos.z - u.z); if (d < bd) { bd = d; best = f; } }
    if (!best) for (const o of G.units) if (!o.dead && o.team !== u.team && isBld(o)) { const d = Math.hypot(o.x - u.x, o.z - u.z) - o.r; if (d < C.aggro + 2 && d < bd + 3) { bd = d; best = o; } }
    u.tg = best;
  }
  const tg = u.tg;
  if (tg) { const [tx, , tz] = unitPos(tg), d = Math.hypot(tx - u.x, tz - u.z), reach = C.range[ri] + (tg.r || .4);
    if (d > reach) stepUnitToward(u, tx, tz, C.speed); else { u.yaw = Math.atan2(tx - u.x, tz - u.z); if (u.cd <= 0) { u.cd = C.cd; const dmg = isBld(tg) ? C.bldDmg[ri] : C.dmg[ri];
      u.swing = 10; if (u.ranged) mobaShot(u, tg, dmg, '#fff3b0'); else unitDealt(u, tg, dmg); } } }
  else { const P = lanePath(u.team, u.lane), w = P[Math.min(u.wp, P.length - 1)], d = Math.hypot(w[0] - u.x, w[1] - u.z);
    if (d < 1.2 && u.wp < P.length - 1) u.wp++; else stepUnitToward(u, w[0], w[1], C.speed); }
}
function neutralStep(u) {
  const T = MOBA.neutral[u.big ? 'big' : 'small'];
  if (u.cd > 0) u.cd--; if (u.angryT > 0) u.angryT--;
  const tg = u.tg, gone = !tg || tg.ko || tg.out || tg.sucked;
  if (gone || u.angryT <= 0 || Math.hypot(u.x - u.camp.x, u.z - u.camp.z) > MOBA.neutral.leash) { u.tg = null; // kembali ke kemah dan pulih
    if (Math.hypot(u.hx - u.x, u.hz - u.z) > .3) stepUnitToward(u, u.hx, u.hz, 4.5); else u.hp = Math.min(u.maxHp, u.hp + u.maxHp * .02); return; }
  const d = Math.hypot(tg.pos.x - u.x, tg.pos.z - u.z), reach = (u.big ? 2.2 : 1.6) + .4;
  if (d > reach) stepUnitToward(u, tg.pos.x, tg.pos.z, u.big ? 3 : 3.6); else { u.yaw = Math.atan2(tg.pos.x - u.x, tg.pos.z - u.z); if (u.cd <= 0) { u.cd = MOBA.neutral.cd; unitDealt(u, tg, T.dmg); u.swing = 10; } }
}
function towerStep(u) {
  if (u.cd > 0) { u.cd--; return; }
  const R = u.kind === 'fountain' ? MOBA.fountain.range : MOBA.tower.range;
  if (u.tg && (u.tg.dead || (u.tg.pos && (u.tg.ko || u.tg.out)) || Math.hypot(unitPos(u.tg)[0] - u.x, unitPos(u.tg)[2] - u.z) > R)) u.tg = null;
  const hs = heroesNear(u.team, u.x, u.z, R);
  if (u.kind === 'fountain') { if (hs.length) { u.cd = MOBA.fountain.cd; mobaShot(u, hs[0], hs[0].maxHp * MOBA.fountain.dmg, u.team ? '#8fd0ff' : '#ff9a8a'); } return; } // mata air menembak jagoan lawan yang masuk
  const angry = hs.find(f => f.mobaAggroT > G.t && f.mobaAggroAt && Math.hypot(f.mobaAggroAt[0] - u.x, f.mobaAggroAt[1] - u.z) < R + 2); // jagoan yang memukul jagoan kami di dekat menara jadi sasaran
  if (angry) u.tg = angry;
  if (!u.tg) { let bd = R; for (const o of G.units) if (!o.dead && o.kind === 'creep' && o.team !== u.team) { const d = Math.hypot(o.x - u.x, o.z - u.z); if (d < bd) { bd = d; u.tg = o; } } }
  if (!u.tg && hs.length) u.tg = hs.reduce((a, b) => Math.hypot(b.pos.x - u.x, b.pos.z - u.z) < Math.hypot(a.pos.x - u.x, a.pos.z - u.z) ? b : a);
  if (u.tg) { u.cd = MOBA.tower.cd; mobaShot(u, u.tg, u.tg.pos ? MOBA.tower.dmgHero * (u.kind === 'core' ? 1.3 : 1) * (1 + Math.min(1, G.t / 36000)) : MOBA.tower.dmgCreep, u.team ? '#8fd0ff' : '#ff9a8a'); sfx('energi'); }
}
function mobaRespawnT(o) { const R = MOBA.respawn; return Math.round(Math.min(R.max, R.base + R.perLv * ((o && o.lv) || 1)) * 60); } // hidup lagi 7,5 detik di level 1 sampai 28,5 detik di level 15
function mobaStep() {
  if (!G || !G.units || G.net === 'client') return;
  G.mobaT++;
  if (!G.over && (G.mobaT === MOBA.firstWave || (G.mobaT > MOBA.firstWave && (G.mobaT - MOBA.firstWave) % MOBA.wave === 0)) && G.units.filter(u => !u.dead && u.kind === 'creep').length < MOBA.maxCreeps) {
    for (const t of [0, 1]) for (let li = 0; li < 3; li++) for (let k = 0; k < 3; k++) spawnCreep(t, li, k === 2, k);
    if (G.mobaT === MOBA.firstWave) G.banner = { text: 'PASUKAN KELUAR!', t: 80 };
  }
  for (const c of G.camps) if (c.t > 0 && --c.t === 0) spawnCamp(c); // kemah hutan muncul lagi 60 detik setelah habis
  for (const u of G.units) if (!u.dead) { if (u.sucked) { u.x = u.sucked.x; u.z = u.sucked.z; continue; } if (u.kind === 'creep') creepStep(u); else if (u.kind === 'neutral') neutralStep(u); else towerStep(u); }
  for (const s of G.mobaShots) { const [tx, ty, tz] = unitPos(s.tg), p = s.m.position, dx = tx - p.x, dy = ty - p.y, dz = tz - p.z, d = Math.hypot(dx, dy, dz), st = s.spd * DT;
    if (s.tg.dead || (s.tg.pos && (s.tg.ko || s.tg.out))) { s.done = true; continue; }
    if (d <= st) { s.done = true; unitDealt(s.src, s.tg, s.dmg); spark(tx, ty, tz, '#fff3b0', 6); } else p.set(p.x + dx / d * st, p.y + dy / d * st, p.z + dz / d * st); }
  for (const s of G.mobaShots) if (s.done) fxGroup.remove(s.m);
  G.mobaShots = G.mobaShots.filter(s => !s.done);
  if (G.t % 120 === 0) G.units = G.units.filter(u => !u.dead || u.solid);
  for (const f of G.fighters) { if (f.skMulT > 0) f.skMulT--; if (f.maxMana) { if (!f.ko) f.mana = Math.min(f.maxMana, f.mana + MOBA.mana.regen / 60 + (inBaseOf(f.team, f.pos.x, f.pos.z) ? f.maxMana * MOBA.fountain.heal : 0)); f.energy = 100 * f.mana / f.maxMana; } if (f.ko || f.out) continue;
    if (f.human && f.sp > 0) for (let i = 0; i < 5; i++) if (pressed.has('u' + i)) upSkill(f, i);
    if (G.t % 60 === 0) addXp(f, MOBA.xp.trickle);
    if (inBaseOf(f.team, f.pos.x, f.pos.z) && Math.hypot(f.pos.x - FOUNT[f.team][0], f.pos.z - FOUNT[f.team][1]) < 9 && f.hp < f.maxHp) { f.hp = Math.min(f.maxHp, f.hp + f.maxHp * MOBA.fountain.heal); f.energy = Math.min(100, f.energy + .15); if (G.t % 20 === 0) f.healT = 20; } } // mata air: cepat pulih
}
function unitSeen(team, u) { // pasukan dan creep netral hanya kelihatan kalau ada yang melihatnya; bangunan selalu kelihatan
  if (!fogOn() || u.team === team || (u.kind !== 'creep' && u.kind !== 'neutral')) return true;
  const key = G.t - G.t % 6; if (!G.visU || G.visUKey !== key) { G.visU = new Map(); G.visUKey = key; }
  let S = G.visU.get(team); if (!S) { S = new Set(); const src = visSources(team);
    for (const o of G.units) if (!o.dead && (o.kind === 'creep' || o.kind === 'neutral') && o.team !== team && src.some(s => s.eye || canSeeAt(s, o.x, o.y + VISION.chest, o.z, o.y, d => { const k = VISION.edge / (d || 1); return groundAt(o.x + (s.x - o.x) * k, o.z + (s.z - o.z) * k, o.y + .1) < o.y - .5; }))) S.add(o);
    G.visU.set(team, S); }
  return S.has(u);
}
function syncSlashes() { // busur tebasan memudar, di semua mode
  if (!G || !G.slashes) return;
  { for (const s of G.slashes) { s.t--; s.m.material.opacity = s.t / 10; s.m.scale.multiplyScalar(1.04); if (s.t <= 0) { fxGroup.remove(s.m); s.m.material.dispose(); } } G.slashes = G.slashes.filter(s => s.t > 0); }
}
function mobaVisual() {
  if (!G || !G.units) return; const v = G.fighters[G.me], vt = v ? v.team : 0;
  for (const u of G.units) { if (u.dead || !u.mesh) continue; const m = u.mesh;
    if (u.kind === 'creep' || u.kind === 'neutral') { m.visible = !u.sucked && (!v || v.out || unitSeen(vt, u)); const walk = G.t - (u.mvT || -9) < 3, ph = (u.walkT || 0) * 3.2;
      m.position.set(u.x, u.y + (walk ? Math.abs(Math.sin(ph)) * .06 : 0), u.z); m.rotation.y = u.yaw || 0;
      const L = m.userData.legs; if (L) { const a = walk ? Math.sin(ph) * .6 : 0; L[0].rotation.x = a; L[1].rotation.x = -a; }
      if (m.userData.body) m.userData.body.rotation.x = u.swing > 0 ? Math.sin((10 - u.swing) / 10 * Math.PI) * .35 : 0; if (u.swing > 0) u.swing--; }
    else if (m.userData.spin) m.userData.spin.rotation.y += .03;
    if (u.flash > 0) { u.flash--; m.scale.setScalar(u.kind === 'creep' ? .95 * (1 + u.flash * .02) : 1 + u.flash * .01); } }
}
function mobaHud(hc) { // bar darah pasukan, creep netral, dan bangunan
  if (!G || !G.units) return; const v = G.fighters[G.me], vt = v ? v.team : 0;
  for (const u of G.units) { if (u.dead || !u.mesh || !u.mesh.visible) continue;
    const s = toScreen(u.x, u.y + u.h + .25, u.z); if (!s.ok || s.x < -40 || s.x > HW + 40 || s.y < -20 || s.y > HH + 20) continue;
    const small = u.kind === 'creep' || (u.kind === 'neutral' && !u.big), bw = small ? 24 : 54, bh = small ? 4 : 7, fr = Math.max(0, u.hp) / u.maxHp;
    hc.fillStyle = 'rgba(15,10,30,.8)'; hc.fillRect(s.x - bw / 2 - 1, s.y - 1, bw + 2, bh + 2); hc.fillStyle = u.kind === 'neutral' ? '#ffd23f' : u.team === vt ? '#57d98a' : '#ff5a5a'; hc.fillRect(s.x - bw / 2, s.y, bw * fr, bh);
    if (isBld(u) && unitGuarded(u)) { hc.font = '11px system-ui'; hc.fillText('🛡️', s.x + bw / 2 + 8, s.y + 7); } }
  if (v && v.lv) { const need = xpNeed(v.lv), w = 120, x0 = 12, y0 = HH - 18; hc.fillStyle = 'rgba(15,10,30,.7)'; hc.fillRect(x0, y0, w, 8); hc.fillStyle = '#ffd23f'; hc.fillRect(x0, y0, v.lv >= MOBA.maxLv ? w : w * v.xp / need, 8); // bar pengalaman
    hc.textAlign = 'left'; hc.font = '800 13px "Baloo 2",system-ui'; hc.fillStyle = '#fff6e6'; hc.fillText('Level ' + v.lv, x0, y0 - 4);
    if (v.maxMana) { hc.fillStyle = 'rgba(15,10,30,.7)'; hc.fillRect(x0 + w + 8, y0, 80, 8); hc.fillStyle = '#4aa8ff'; hc.fillRect(x0 + w + 8, y0, 80 * v.mana / v.maxMana, 8); hc.fillStyle = '#cfe6ff'; hc.font = '700 11px system-ui'; hc.fillText('Mana ' + Math.floor(v.mana), x0 + w + 8, y0 - 4); }
    if (v.sp > 0 && !v.ko) { hc.textAlign = 'right'; hc.font = '800 15px "Baloo 2",system-ui'; hc.lineWidth = 4; hc.strokeStyle = '#000'; const tx = v.lv === 1 && !v.sk.some(k => k) ? 'Tekan + kuning untuk membuka jurus pertama' : 'Ada poin jurus: tekan + kuning'; hc.strokeText(tx, HW - 16, HH * .42); hc.fillStyle = '#ffcc33'; hc.fillText(tx, HW - 16, HH * .42); }
    hc.textAlign = 'center'; }
}
function mobaMinimap(hc, X, Z) {
  if (!G || !G.units) return; const v = G.fighters[G.me], vt = v ? v.team : 0, H = MOBA.half, w = 4 * Math.SQRT2;
  hc.fillStyle = 'rgba(70,150,230,.7)'; hc.beginPath(); for (const [x, z] of [[-H + w, -H], [-H, -H], [-H, -H + w], [H - w, H], [H, H], [H, H - w]]) hc.lineTo(X(x), Z(z)); hc.closePath(); hc.fill();
  hc.strokeStyle = 'rgba(201,168,120,.85)'; hc.lineWidth = 3; for (let li = 0; li < 3; li++) { const P = lanePath(0, li); hc.beginPath(); P.forEach(([x, z]) => hc.lineTo(X(x), Z(z))); hc.stroke(); }
  for (const t of [0, 1]) { hc.fillStyle = t ? 'rgba(111,133,176,.8)' : 'rgba(181,119,106,.8)'; const s = t ? -1 : 1; hc.fillRect(Math.min(X(-H * s), X(BASE0.x * s)), Math.min(Z(H * s), Z(BASE0.z * s)), Math.abs(X(BASE0.x * s) - X(-H * s)), Math.abs(Z(BASE0.z * s) - Z(H * s))); }
  for (const u of G.units) { if (u.dead) continue;
    if (u.kind === 'creep' || u.kind === 'neutral') { if (!(u.team === vt || !v || v.out || unitSeen(vt, u))) continue; hc.fillStyle = u.kind === 'neutral' ? '#ffd23f' : TEAM_COL[u.team]; hc.fillRect(X(u.x) - 1, Z(u.z) - 1, 2, 2); }
    else if (u.kind !== 'fountain') { hc.fillStyle = TEAM_COL[u.team]; const k = u.kind === 'core' ? 5 : 3.5; hc.fillRect(X(u.x) - k, Z(u.z) - k, k * 2, k * 2); hc.strokeStyle = '#fff'; hc.lineWidth = 1; hc.strokeRect(X(u.x) - k, Z(u.z) - k, k * 2, k * 2); } }
}
/* ---- serangan biasa otomatis seperti ML ---- */
function atkInterval(f) { const s = (f.d.status && f.d.status.cepat) || 3; return (f.dribSlowT > 0 ? 4 : 1) * Math.round(60 / (f.d.serang === 'jarak' ? .85 + .05 * s : 1.25 + .08 * s)); } // serangan per detik dari status Cepat
function mobaAttackCtrl(f, c) {
  if (f.mAtkCd > 0) f.mAtkCd--;
  // seperti ML: menyerang hanya selama tombol pukul ditahan (atau ditekan), mengincar lawan terdekat; komputer dianggap menahan tombol selama 2,5 detik setelah memutuskan menyerang
  const tap = c.atk; c.atk = 0; if (!f.human && tap) f.autoT = 150; else if (f.autoT > 0) f.autoT--;
  const want = tap || !!c.atkHeld || (!f.human && f.autoT > 0);
  if (!want || f.act || f.hitstun > 0 || f.ko || f.sheepT > 0) return;
  const moving = Math.hypot(c.mx, c.mz) > .2, far = f.d.serang === 'jarak' || f.fairyT > 0, reach = far ? 5.5 : 1.0;
  if (moving && f.human) return; // sedang jalan: jalan dulu
  const look = 7; let tg = null, bd = look; // sasaran: jagoan lawan dulu, lalu pasukan dan creep netral, lalu bangunan
  for (const o of enemiesOf(f)) { if (o.sucked || (o.invisT > 0 && !(f.eyeT > 0)) || !teamSees(f.team, o)) continue; const d = Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z); if (d < bd) { bd = d; tg = o; } }
  if (!tg) for (const u of G.units) { if (u.dead || u.team === f.team || u.kind === 'fountain' || (isBld(u) && unitGuarded(u)) || ((u.kind === 'creep' || u.kind === 'neutral') && !unitSeen(f.team, u))) continue; const d = Math.hypot(u.x - f.pos.x, u.z - f.pos.z) - u.r; if (d < bd) { bd = d; tg = u; } }
  if (!tg) for (const q of foeUnitsSeen(f, look)) { const d = Math.hypot(q.x - f.pos.x, q.z - f.pos.z) - q.r; if (d < bd) { bd = d; tg = { x: q.x, y: q.ty - 1.5, z: q.z, r: q.r, h: 3 }; } } // Kopdes dan monster sawit lawan
  if (!tg) return;
  const [tx, , tz] = unitPos(tg), dd = Math.hypot(tx - f.pos.x, tz - f.pos.z) || .01, d = dd - (tg.pos ? .4 : tg.r);
  if (d > reach) { if (!moving) { c.mx = (tx - f.pos.x) / dd; c.mz = (tz - f.pos.z) / dd; } return; } // dekati sasaran
  if (f.mAtkCd > 0) return;
  f.yaw = Math.atan2(tx - f.pos.x, tz - f.pos.z); f.atkCd = 0; c.atk = 1; f.mAtkCd = atkInterval(f);
}
/* ---- gaya pukulan tiap jagoan di Perang Menara: lebih kelihatan dan berbeda-beda ---- */
const ATK_STYLE = { bara: 'cambuk', cyo: 'kunai', 'robo-kardus': 'banting', 'zynx-id': 'tebas', atahiro: 'tongkat', kazuki: 'dorong', fatih: 'tebas', aqua: 'godam', drwo: 'ompreng', kinan: 'yoyo', ruciken: 'sihir', sadara: 'sihir' };
function atkStyle(f) { const d = f.baseD || f.d; return ATK_STYLE[d.id] || (d.serang === 'jarak' ? 'sihir' : 'tinju'); }
function mobaAtkPose(f, a, p, tt) {
  const st = atkStyle(f), step = a.step || 1, D = a.dur || 15, k = clamp(tt / D, 0, 1), hit = clamp((tt - 3) / 6, 0, 1), arc = Math.sin(k * Math.PI);
  p.face = 'serang';
  if (a.kind === 'tongkat' || st === 'sihir') { // penembak: lompat kecil, tongkat diangkat lalu dihentakkan ke depan
    p.bob = arc * .28; p.armF = tt < 5 ? -2.7 : -2.7 + Math.min(1, (tt - 5) / 4) * 2.7; p.elbF = tt < 5 ? 1.3 : .2; p.spreadF = .1; p.tilt = tt < 5 ? -.15 : .25; p.legF = -.5 * arc; p.legB = .3 * arc; p.kneeF = p.kneeB = arc * 1.1; return true; }
  if (st === 'kunai') { // Cyo: sabet kunai mendatar, sabet balik, lalu lompat menusuk
    p.kunai = true;
    if (step === 3) { p.bob = arc * .6; p.armF = tt < 5 ? -1.6 : -.1; p.elbF = tt < 5 ? 1.8 : 0; p.armB = 1.5; p.elbB = 1.2; p.tilt = tt < 5 ? -.25 : .45; p.legF = -.9 * arc; p.legB = .5 * arc; p.kneeF = 1.4 * arc; p.kneeB = .9 * arc; }
    else if (step === 2) { p.armF = .15; p.elbF = .9 - hit * .8; p.spreadF = -1.1 + hit * 2.5; p.twist = -.6 + hit * 1.3; p.armB = 1.4; p.elbB = 1.4; p.tilt = .25; p.legF = .5; p.legB = -.5; p.kneeB = .7; }
    else { p.armF = .15; p.elbF = 1.4 - hit * 1.3; p.spreadF = 1.4 - hit * 2.6; p.twist = .6 - hit * 1.3; p.armB = 1.4; p.elbB = 1.4; p.tilt = .25; p.legF = .5; p.legB = -.5; p.kneeB = .7; }
    return true; }
  if (st === 'tinju') { // petinju: jab, silang sambil memutar badan, lalu loncat uppercut
    if (step === 3) { p.bob = arc * .55; p.armF = 1.1 - hit * 3.6; p.elbF = 1.4 - hit * .6; p.armB = .9; p.elbB = 1.5; p.tilt = -.25 * arc; p.legF = -1.1 * arc; p.legB = .3; p.kneeF = 1.2 * arc; }
    else if (step === 2) { p.armB = tt < 3 ? 1 : -.05; p.elbB = tt < 3 ? 1.7 : .05; p.armF = 1.2; p.elbF = 1.6; p.twist = .45 * hit; p.tilt = .3; p.legF = .5; p.legB = -.5; p.kneeB = .6; }
    else { p.armF = tt < 3 ? 1 : -.05; p.elbF = tt < 3 ? 1.7 : .05; p.armB = 1.1; p.elbB = 1.6; p.twist = -.4 * hit; p.tilt = .28; p.legF = .5; p.legB = -.5; p.kneeB = .6; }
    return true; }
  if (st === 'tebas') { // tebasan: diangkat tinggi lalu diayun menyilang, kombo ketiga lompat berputar
    if (step === 3) { p.bob = arc * .5; p.twist = k * Math.PI * 2; p.armF = -.1; p.elbF = .1; p.spreadF = 1.2; p.tilt = .2; p.legF = -.8 * arc; p.kneeF = 1.2 * arc; p.kneeB = .8 * arc; }
    else if (step === 2) { p.armF = .05; p.spreadF = 1.3 - hit * 2.6; p.twist = .7 - hit * 1.4; p.tilt = .25; p.legF = .6; p.legB = -.4; }
    else { p.armF = tt < 3 ? -2.8 : -2.8 + hit * 3.8; p.elbF = tt < 3 ? 1 : .15; p.spreadF = .15; p.twist = -.5 + hit * 1; p.tilt = .1 + hit * .35; p.legF = .6; p.legB = -.4; p.kneeB = .5; }
    return true; }
  if (st === 'banting') { // robot: dua tangan diangkat lalu dibanting, kombo ketiga loncat menghantam
    const up = step === 3 ? arc * .7 : 0; p.bob = up; p.armF = p.armB = tt < 4 ? -2.9 : -2.9 + hit * 4; p.elbF = p.elbB = tt < 4 ? 1.3 : .2; p.kneeF = p.kneeB = tt > 7 && tt < 13 ? .7 : up * 1.3; p.spreadF = p.spreadB = .25; p.tilt = tt < 4 ? -.2 : .45 * hit; p.squash = tt > 7 && tt < 11 ? .85 : 1; p.legF = .4; p.legB = -.4; return true; }
  if (st === 'cambuk') { // cambuk: tangan diangkat ke belakang kepala lalu dilecutkan ke depan; kombo ketiga lecutan memutar
    if (step === 3) { p.twist = k * Math.PI * 2; p.armF = .25; p.spreadF = 1.3; p.elbF = .1; p.tilt = .15; p.bob = arc * .2; p.legF = .4; p.legB = -.4; }
    else { p.armF = tt < 4 ? -2.9 : -2.9 + hit * 3.3; p.elbF = tt < 4 ? 1.5 : .15; p.spreadF = step === 2 ? .5 : .15; p.twist = (step === 2 ? .4 : -.4) * (1 - hit); p.tilt = tt < 4 ? -.15 : .3 * hit; p.armB = 1.2; p.elbB = .8; p.legF = .5; p.legB = -.4; p.kneeB = .5; }
    return true; }
  if (st === 'tongkat') { // tongkat panjang diayun dari belakang ke depan
    p.armF = -2.4 + hit * 2.5; p.elbF = .6 - hit * .5; p.armB = .4; p.elbB = 1; p.kneeB = .4; p.staffLean = -.5 + hit * 2; p.twist = -.5 + hit; p.tilt = .2 * hit; return true; }
  if (st === 'dorong') { // dorong dua tangan sambil melompat kecil
    p.bob = arc * (step === 3 ? .5 : .22); p.armF = p.armB = tt < 3 ? 1.3 : -.05; p.elbF = p.elbB = tt < 3 ? 1.8 : .05; p.kneeF = p.kneeB = arc * 1.2; p.spreadF = p.spreadB = -.35; p.tilt = .35 * hit; p.legF = .6 * arc; p.legB = -.6 * arc; return true; }
  if (st === 'ompreng') { // Dr. Wo: ompreng besar diangkat ke atas kepala lalu dipukulkan ke depan
    const k2 = tt < 5 ? 0 : Math.min(1, (tt - 5) / 3); p.armF = p.armB = -2.9 + k2 * 3.5; p.elbF = p.elbB = tt < 5 ? .9 : .1; p.spreadF = p.spreadB = -.38; p.tilt = tt < 5 ? -.25 : .75 * k2; p.bob = tt < 5 ? .05 : -.12 * k2; p.kneeF = p.kneeB = tt < 5 ? .2 : .9 * k2; p.legF = .25; p.legB = -.25; p.squash = tt > 7 && tt < 11 ? .9 : 1; return true; } // dua tangan mengangkat ompreng lalu dihentakkan sampai ke lantai
  if (st === 'godam') { // Aqua: air membentuk godam di tangan, diangkat tinggi dengan dua tangan lalu dihantamkan ke depan
    p.godam = Math.min(1, (tt + 1) / 4) * (tt > D - 3 ? Math.max(0, (D - tt) / 3) : 1); p.armF = p.armB = tt < 5 ? -2.9 : -2.9 + Math.min(1, (tt - 5) / 3) * 3.7; p.elbF = p.elbB = tt < 5 ? 1.1 : .15; p.spreadF = p.spreadB = -.25;
    p.tilt = tt < 5 ? -.25 : .5 * Math.min(1, (tt - 5) / 3); p.bob = tt < 5 ? arc * .15 : 0; p.squash = tt > 7 && tt < 11 ? .9 : 1; p.legF = .5; p.legB = -.4; p.kneeF = tt > 7 && tt < 12 ? .6 : .2; p.kneeB = .5; return true; }
  if (st === 'tampar') { // tamparan air sambil berputar
    p.armF = -.2; p.elbF = .5; p.elbB = 1.2; p.spreadF = step === 2 ? -1.2 + hit * 2.4 : 1.2 - hit * 2.4; p.twist = (step === 2 ? 1 : -1) * (.8 - hit * 1.6); p.tilt = .2; if (step === 3) { p.bob = arc * .45; p.twist = k * Math.PI * 2; } return true; }
  if (st === 'yoyo') { // sabet yoyo: lompat kecil lalu tangan mengibas ke depan, kombo ketiga salto
    p.bob = arc * (step === 3 ? 1.05 : .25); p.armF = tt < 3 ? -2.2 : -2.2 + hit * 2.3; p.elbF = tt < 3 ? 1.5 : .2; p.kneeF = p.kneeB = arc * 1.4; p.spreadF = .3; p.tilt = step === 3 ? -Math.min(1, k / .75) * Math.PI * 2 : .2 * hit; p.legF = -.6 * arc; p.legB = .4 * arc; return true; }
  return false;
}
function mobaAtkFx(f, a) { // efek pukulan: busur tebasan, garis yoyo, dan cincin hentakan
  if (!G.slashes) G.slashes = []; const st = atkStyle(f), F = fwd(f), sc = scaleOf(f);
  if (st === 'cambuk') return; // lecutan cambuk punya efek sendiri di ujung tali
  if (st === 'banting') { ring(f.pos.x + F.x * 1, f.pos.y + .08, f.pos.z + F.z * 1, 1.6, '#ffe08a'); return; }
  if (st === 'ompreng') { const x = f.pos.x + F.x * 1.1 * sc, z = f.pos.z + F.z * 1.1 * sc, y = f.pos.y + .12; ring(x, f.pos.y + .06, z, 1.1 * sc, '#e8eef5'); spark(x, y, z, '#e8eef5', 10); for (let i = 0; i < 6; i++) G.parts.push(mkPart(x, y, z, i % 2 ? '#ffffff' : '#c9d2dc', rnd(-3, 3), rnd(1, 3), rnd(-3, 3), 14, .05)); return; } // dentang ompreng
  if (st === 'godam') { const x = f.pos.x + F.x * 1.3 * sc, z = f.pos.z + F.z * 1.3 * sc, y = f.pos.y + .08; ring(x, y, z, 1.3 * sc, '#8fd8ff'); for (let i = 0; i < 14; i++) G.parts.push(mkPart(x + rnd(-.3, .3), y + .2, z + rnd(-.3, .3), i % 3 ? '#3fa9f5' : '#ffffff', rnd(-2.5, 2.5), rnd(2, 4.5), rnd(-2.5, 2.5), 22, rnd(.06, .11))); return; } // godam air menghantam: cipratan air
  const col = st === 'kunai' ? '#cfe8ff' : st === 'tebas' ? '#ffffff' : st === 'tampar' ? '#8fd8ff' : st === 'yoyo' ? '#ff7ac8' : st === 'tinju' ? '#fff3b0' : st === 'dorong' ? '#ffd28a' : '#ffffff';
  const m = new THREE.Mesh(geo('slashArc', () => new THREE.TorusGeometry(1.05, .07, 4, 18, Math.PI * .85)), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, depthWrite: false }));
  m.position.set(f.pos.x + F.x * .7 * sc, f.pos.y + 1.1 * sc, f.pos.z + F.z * .7 * sc); m.rotation.set(Math.PI / 2 + ((a.step || 1) === 2 ? .5 : -.5), 0, -f.yaw - Math.PI * .92); m.scale.setScalar(sc * (st === 'tinju' || st === 'dorong' ? .7 : 1));
  fxGroup.add(m); G.slashes.push({ m, t: 10 });
}
/* ---- komputer di Perang Menara: berjalan mengikuti jalur ---- */
function botPath(f) { // dari mata air ke pintu markas lalu sepanjang jalur
  const P = f.aiPlan; if (!P.path || P.pathLane !== P.lane) { const L = lanePath(f.team, P.lane === 'hutan' ? 1 : P.lane); P.path = [FOUNT[f.team], ...L]; P.pathLane = P.lane;
    P.cum = [0]; for (let k = 1; k < P.path.length; k++) P.cum.push(P.cum[k - 1] + Math.hypot(P.path[k][0] - P.path[k - 1][0], P.path[k][1] - P.path[k - 1][1])); }
  return P;
}
function projPath(P, x, z) { let best = 1e9, bs = 0; for (let k = 0; k < P.path.length - 1; k++) { const a = P.path[k], b = P.path[k + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (L * L), 0, 1), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (d < best) { best = d; bs = P.cum[k] + t * L; } } return { s: bs, d: best }; }
function pathAt(P, s) { s = clamp(s, 0, P.cum[P.cum.length - 1]); for (let k = 0; k < P.path.length - 1; k++) if (s <= P.cum[k + 1] || k === P.path.length - 2) { const a = P.path[k], b = P.path[k + 1], L = P.cum[k + 1] - P.cum[k] || 1, t = (s - P.cum[k]) / L; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } return P.path[0]; }
function mobaGo(f, c, x, z) {
  const core = G.units.find(u => u.kind === 'core' && u.team === f.team && !u.dead); // memutari markas sendiri
  if (core) { const a = [f.pos.x, f.pos.z], b = [x, z], d = segDist(core.x, core.z, a, b); if (d < 2.6 && Math.hypot(core.x - f.pos.x, core.z - f.pos.z) < Math.hypot(x - f.pos.x, z - f.pos.z)) { const dx = x - f.pos.x, dz = z - f.pos.z, L = Math.hypot(dx, dz) || 1, px = -dz / L, pz = dx / L, sd = (core.x - f.pos.x) * px + (core.z - f.pos.z) * pz > 0 ? -1 : 1; x = core.x + px * sd * 3.4; z = core.z + pz * sd * 3.4; } }
  const dx = x - f.pos.x, dz = z - f.pos.z, d = Math.hypot(dx, dz); if (d < .8) return true;
  const P = f.aiPlan; c.mx = dx / d; c.mz = dz / d;
  if (P.sideT > 0) { P.sideT--; const a = P.sideDir * 1.2, cs = Math.cos(a), sn = Math.sin(a), mx = c.mx * cs - c.mz * sn, mz = c.mx * sn + c.mz * cs; c.mx = mx; c.mz = mz; } // tersangkut pohon atau tebing: geser ke samping sebentar
  else if (Math.hypot(f.vel.x, f.vel.z) < .6 && !f.act) { P.stuckT = (P.stuckT || 0) + 1; if (P.stuckT > 3) { P.stuckT = 0; P.sideT = 5; P.sideDir = Math.random() < .5 ? -1 : 1; } } else P.stuckT = 0;
  return false;
}
function goAlong(f, c, sGoal) { const P = botPath(f), pr = projPath(P, f.pos.x, f.pos.z);
  if (pr.d > 5) { const q = pathAt(P, pr.s); return mobaGo(f, c, q[0], q[1]); } // kembali ke jalur dulu
  const s = sGoal > pr.s ? Math.min(sGoal, pr.s + 4) : Math.max(sGoal, pr.s - 4), q = pathAt(P, s); return mobaGo(f, c, q[0], q[1]); }
function aiMoba(f) {
  const c = f.ctrl; Object.assign(c, blankCtrl()); if (G.over) return;
  const P = f.aiPlan; if (P.lane == null) P.lane = MOBA.laneOf[f.slot % 5];
  const jungler = P.lane === 'hutan', range = f.d.serang === 'jarak' ? 6 : 1.7;
  if (f.hp < f.maxHp * .3) P.back = true; if (P.back && f.hp > f.maxHp * .92) P.back = false;
  const foes = enemiesOf(f).filter(o => (!(o.invisT > 0) || f.eyeT > 0) && teamSees(f.team, o)), near = foes.length ? foes.reduce((a, b) => b.pos.distanceTo(f.pos) < a.pos.distanceTo(f.pos) ? b : a) : null, nd = near ? near.pos.distanceTo(f.pos) : 99;
  const enemyTowerAt = (x, z, pad) => G.units.find(u => !u.dead && isBld(u) && u.team !== f.team && Math.hypot(u.x - x, u.z - z) < MOBA.tower.range + pad);
  if (!P.back && nd > 9) { const us = foeUnitsSeen(f, 9); if (us.length) { aiHitUnit(f, c, us[0], [{ aggr: .45, skill: .015 }, { aggr: .7, skill: .03 }, { aggr: .9, skill: .055 }][f.diff]); return; } } // Perang Menara: Kopdes atau monster sawit lawan di dekat jalur ikut diserang
  if (P.back) { if (near && nd < 2.5) { aiThink(f); return; } if (!goAlong(f, c, 0) || true) { const pr = projPath(botPath(f), f.pos.x, f.pos.z); if (pr.s < 3) mobaGo(f, c, FOUNT[f.team][0], FOUNT[f.team][1]); } return; }
  if (near && nd < 9) { const tw = enemyTowerAt(near.pos.x, near.pos.z, 1); if (!tw || near.hp < near.maxHp * .3 || (f.diff === 2 && f.hp > f.maxHp * .7)) { aiThink(f); return; } }
  const attack = u => { const dx = u.x - f.pos.x, dz = u.z - f.pos.z, d = Math.hypot(dx, dz) - u.r;
    if (d > range) mobaGo(f, c, u.x, u.z); else { f.yaw = Math.atan2(dx, dz); c.atk = 1; if (Math.random() < [0, .015, .03][f.diff]) { const i = (Math.random() * f.d.jurus.length) | 0; if (f.cd[i] <= 0) { c.atk = 0; c.s[i] = 1; } } } };
  if (jungler) { // pemburu hutan: kemah terdekat di sisi sendiri, kalau habis ikut jalur tengah
    const angry = G.units.find(u => !u.dead && u.kind === 'neutral' && u.tg === f); if (angry) { attack(angry); return; }
    let best = null, bd = 1e9; for (const cp of G.camps) { if (!cp.units.some(u => !u.dead) || (cp.x - cp.z > 0) !== (f.team === 1)) continue; const d = Math.hypot(cp.x - f.pos.x, cp.z - f.pos.z); if (d < bd) { bd = d; best = cp; } }
    if (best && f.lv < 9) { const u = best.units.filter(o => !o.dead).sort((a, b) => Math.hypot(a.x - f.pos.x, a.z - f.pos.z) - Math.hypot(b.x - f.pos.x, b.z - f.pos.z))[0]; if (Math.hypot(u.x - f.pos.x, u.z - f.pos.z) > 7 && inBaseOf(f.team, f.pos.x, f.pos.z)) { goAlong(f, c, 26); return; } attack(u); return; } }
  let tu = null, td = 9;
  for (const u of G.units) { if (u.dead || u.team === f.team || u.kind === 'neutral' || u.kind === 'fountain' || unitGuarded(u)) continue; if (u.kind === 'creep' && !unitSeen(f.team, u)) continue; const d = Math.hypot(u.x - f.pos.x, u.z - f.pos.z) - u.r; if (d < td) { td = d; tu = u; } }
  const P2 = botPath(f), me = projPath(P2, f.pos.x, f.pos.z);
  if (tu) {
    if (tu.kind === 'creep' && enemyTowerAt(tu.x, tu.z, 0) && !G.units.some(o => !o.dead && o.kind === 'creep' && o.team === f.team && Math.hypot(o.x - tu.x, o.z - tu.z) < 8)) tu = null; // jangan kejar pasukan sampai ke bawah menara
    else if (isBld(tu) && !G.units.some(o => !o.dead && o.kind === 'creep' && o.team === f.team && Math.hypot(o.x - tu.x, o.z - tu.z) < MOBA.tower.range)) { goAlong(f, c, projPath(P2, tu.x, tu.z).s - MOBA.tower.range - 2.5); return; } // tunggu pasukan sendiri sebelum memukul menara
  }
  if (tu) { attack(tu); return; }
  // jalan di jalur, tidak mendahului pasukan paling depan terlalu jauh
  const mine = G.units.filter(u => !u.dead && u.kind === 'creep' && u.team === f.team && u.lane === (jungler ? 1 : P.lane));
  let goal = me.s + 6;
  if (mine.length) goal = Math.max(...mine.map(u => projPath(P2, u.x, u.z).s)) - 2;
  else { const tw = G.units.filter(u => !u.dead && isBld(u) && u.team !== f.team).map(u => ({ u, p: projPath(P2, u.x, u.z) })).filter(o => o.p.d < 6 && o.p.s > me.s - 2).sort((a, b) => a.p.s - b.p.s)[0]; if (tw) goal = Math.min(goal, tw.p.s - MOBA.tower.range - 2.5); }
  goAlong(f, c, goal);
}

/* ================= KEADAAN PERTANDINGAN ================= */
let G = null, paused = false;
const GRAV = 24;
const fxGroup = new THREE.Group(); scene.add(fxGroup);
const blobMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .32, depthWrite: false });

function makeFighter(data, opt) {
  const s = data.status, P = buildModel(data, { alt: opt.alt });
  scene.add(P.root);
  const blob = new THREE.Mesh(geo('blob', () => new THREE.CircleGeometry(.55, 20)), blobMat); blob.rotation.x = -Math.PI / 2; scene.add(blob);
  return {
    d: data, P, blob, team: opt.team ?? opt.slot, human: !!opt.human, ai: opt.ai || null, diff: opt.diff ?? 1, dummy: !!opt.dummy, alt: opt.alt || null, slot: opt.slot,
    pos: new THREE.Vector3(opt.x, opt.y, opt.z), vel: new THREE.Vector3(), yaw: opt.yaw || 0, onGround: false, jumps: 0, dropT: 0,
    run: 4.0 + .55 * s.cepat, jumpV: 8.4 + .55 * s.lompat, dmgMul: .8 + .1 * s.kuat, weight: .8 + .1 * s.tahan, armorPct: statsOf(data).armorPct,
    maxHp: statsOf(data).hp, hp: statsOf(data).hp, energy: 0, guardSt: 100, guarding: false, guardBreak: 0,
    act: null, cd: [0, 0, 0, 0], ultCd: 0, ritualT: 0, comboStep: 0, comboT: 0, hitstun: 0, inv: 60, shieldT: 0,
    superT: 0, rainT: 0, rainShape: 'kardus', speedT: 0, ko: false, out: false, koT: 0, win: false, lives: opt.dummy ? 1 : 3,
    anim: Math.random() * 100 | 0, ctrl: blankCtrl(), aiT: 0, aiPlan: {}, slots: [null, null], lastHitBy: null, flash: 0, dmgShow: 0, dmgShowT: 0
  };
}
function blankCtrl() { return { mx: 0, mz: 0, jump: 0, atk: 0, s: [0, 0, 0, 0], sh: [0, 0, 0, 0], guard: 0, ult: 0, it: [0, 0] }; }
function fwd(f) { return new THREE.Vector3(Math.sin(f.yaw), 0, Math.cos(f.yaw)); }
const scaleOf = f => f.superT > 0 ? ULT_TPL.mode_super.scale : 1;
const SEAT_Y = 1.47; // tinggi pelana onta: penunggang duduk setinggi ini
const mountY = f => f.d.tampilan.tunggangan === 'onta' ? SEAT_Y : 0;
const chargeOf = f => (ULT_TPL[f.d.pamungkas.jenis] || {}).charge || 1; // pengali isi bar pamungkas (item tidak terpengaruh)

function clearWorld() {
  endDomain();
  if (!G) return;
  { const ov = $('#dawn'); if (ov) ov.style.opacity = '0'; const sh = $('#shine'); if (sh) sh.style.opacity = '0'; const gf = $('#kflash'); if (gf) gf.style.opacity = '0'; }
  clearShades(); clearGates(); clearSnakes(); if (G && G.afterimgs) { for (const a of G.afterimgs) scene.remove(a.g); G.afterimgs = []; }
  for (const f of G.fighters) { scene.remove(f.P.root); scene.remove(f.blob); disposeModel(f.P); }
  for (const o of [...fxGroup.children]) fxGroup.remove(o);
}
/* cfg.list: [{d, human, remote, ai, dummy, team, name}] ; kalau tidak ada, dibuat dari cfg.mine/cfg.foes (main sendiri) */
function buildList(cfg) {
  if (cfg.list) return cfg.list;
  const L = [{ d: cfg.mine, human: true, team: 0 }];
  cfg.foes.forEach((d, i) => L.push({ d, ai: cfg.mode === 'latihan' ? 'diam' : 'cpu', dummy: cfg.mode === 'latihan', team: cfg.mode === 'tim' || cfg.mode === 'menara' ? (i < (cfg.foes.length + 1) / 2 - 1 ? 0 : 1) : i + 1 }));
  return L;
}
function startMatch(cfg, asClient) {
  clearWorld();
  setStage(cfg.stage || 'gudang');
  if (G && G.rails) G.rails.forEach(railRemove);
  G = { cfg, net: asClient ? 'client' : (cfg.online ? 'host' : null), fighters: [], proj: [], parts: [], rings: [], pops: [], items: [], hiddenObjs: [], gates: [], snakes: [], doves: [], bolts: [], shades: [], shadeSeq: 0, rails: [], railVer: 0, railSent: -1, evq: [], uid: 0,
    timer: cfg.mode === 'latihan' || cfg.mode === 'menara' ? -1 : cfg.mode === 'kill' ? (cfg.killMin || 5) * 3600 : cfg.mode === 'rusuh' ? RUSUH_T.match : STAGE.timer * 60, kill: cfg.mode === 'kill' || cfg.mode === 'rusuh', rusuh: cfg.mode === 'rusuh', hitstop: 0, shake: 0, cutin: null, itemT: 600, endT: 0, over: false, t: 0, banner: { text: 'GELUD!', t: 80 }, me: cfg.meIndex || 0, teams: cfg.mode === 'tim' || cfg.mode === 'menara' };
  const L = buildList(cfg);
  L.forEach((e, i) => {
    const same = L.slice(0, i).some(o => o.d.id === e.d.id);
    const sp = STAGE.spawns[i % STAGE.spawns.length];
    const f = makeFighter(e.d, { human: !asClient && !!e.human && i === G.me, ai: asClient ? null : (e.remote ? null : e.ai || (i === G.me ? null : 'cpu')), dummy: !!e.dummy, diff: cfg.diff, x: sp[0], y: 4, z: sp[1], yaw: sp[0] < 0 ? Math.PI / 2 : -Math.PI / 2, slot: i, alt: same ? ALT_WARNA[i % ALT_WARNA.length] : null, team: e.team ?? i });
    f.remote = asClient ? null : (e.remote || null); f.pname = e.name || ''; f.isPlayer = !!(e.human || e.remote);
    G.fighters.push(f);
  });
  G.fighters.forEach(f => { f.portrait = snapshotChar(f.d, f.alt, 'portrait'); });
  if (cfg.mode === 'menara') mobaSetup();
  G.fog = cfg.mode !== 'latihan' && cfg.mode !== 'rusuh'; buildFog();
  if (G.rusuh) { G.hz = { next: RUSUH_T.hzFirst, kind: null, t: 0, n: 0, zones: [], rocks: [] }; G.banner = { text: 'ARENA RUSUH!', t: 90 }; } // kabut pandangan ala Dota (mati di mode latihan)
  setupTouchLabels(G.fighters[G.me]);
  $('#pauseBtn').style.display = 'block'; $('#pauseBtn').textContent = cfg.online ? '☰ Menu' : '⏸ Jeda';
  $('#micBtn').style.display = cfg.online ? 'block' : 'none'; updateMicBtn();
  paused = false; camState.init = false;
  showScreen(null);
}

/* ---- serangan ---- */
function enemiesOf(f) { return G.fighters.filter(o => o !== f && !o.ko && !o.out && o.team !== f.team); }
function hitsCyl(o, px, py, pz, r) {
  const sc = scaleOf(o), dx = o.pos.x - px, dz = o.pos.z - pz;
  return dx * dx + dz * dz < (r + .45 * sc) ** 2 && py > o.pos.y - .3 && py < o.pos.y + 2.1 * sc;
}
function meleeHit(f, reach, r, yOff, dmg, kbH, kbV) {
  const F = fwd(f), sc = scaleOf(f), wr = f.railT > 0 && f.act && (f.act.kind === 'pukul' || f.act.kind === 'udara'); // kunci pas saat Rel Jalan: jangkauan pukulan +75%
  const nrm = !!(f.act && (f.act.kind === 'pukul' || f.act.kind === 'udara')); // pukulan biasa (bukan jurus)
  if (wr) { reach *= TPL.rel.reachMul; r *= 1.3; }
  if (nrm && atkStyle(f) === 'cambuk') { reach *= WHIP.reachMul; r *= 1.2; }
  if (nrm && atkStyle(f) === 'ompreng') { reach *= 1.25; r *= 1.2; } // ompreng besar menjangkau sedikit lebih jauh // cambuk menjangkau lebih jauh
  const px = f.pos.x + F.x * reach * sc, pz = f.pos.z + F.z * reach * sc, py = f.pos.y + yOff * sc;
  if (f.act) { hitShades(f, px, py, pz, r * sc, f.act, 1, dmg * f.dmgMul * (f.superT > 0 ? ULT_TPL.mode_super.dmgMul : 1)); hitProps(f, px, py, pz, r * sc, f.act, 1); if (nrm) hitItems(f, px, py, pz, r * sc, f.act); }
  for (const o of enemiesOf(f)) {
    if (f.act.hits.has(o) || !hitsCyl(o, px, py, pz, r * sc)) continue;
    f.act.hits.add(o);
    if (wr) { ring(o.pos.x, o.pos.y + .1, o.pos.z, TPL.rel.splashR, '#ffd76a'); spark(o.pos.x, o.pos.y + 1.1, o.pos.z, '#ffe08a', 14); } // percikan pukulan kunci pas yang menyala
    const dir = new THREE.Vector3(o.pos.x - f.pos.x, 0, o.pos.z - f.pos.z).normalize().add(F).normalize();
    if (wr) for (const q of enemiesOf(f)) { // pukulan kunci pas: splash 50% ke lawan di sekitar sasaran
      if (q === o || f.act.hits.has(q) || Math.hypot(q.pos.x - o.pos.x, q.pos.z - o.pos.z) > TPL.rel.splashR || Math.abs(q.pos.y - o.pos.y) > 1.6) continue;
      f.act.hits.add(q); const sd = new THREE.Vector3(q.pos.x - o.pos.x, 0, q.pos.z - o.pos.z); if (sd.lengthSq() < .001) sd.copy(dir); sd.normalize();
      applyHit(f, q, dmg * TPL.rel.splash, sd, kbH * .6, kbV * .6, { normal: nrm }); spark(q.pos.x, q.pos.y + 1.1, q.pos.z, '#cfd8e3', 6);
    }
    if (wr && Math.random() < TPL.rel.kbChance) { applyHit(f, o, dmg, dir, Math.max(kbH, 6) * 1.6, Math.max(kbV, 4), { normal: nrm }); pop(o.pos.x, o.pos.y + 2.8, o.pos.z, 'TERPENTAL!', '#ffd23f'); }
    else applyHit(f, o, dmg, dir, kbH, kbV, { normal: nrm });
  }
}
function radialHit(f, cx, cy, cz, radius, dyMax, dmg, kbH, kbV) {
  hitProps(f, cx, cy, cz, radius, null, 2);
  for (const o of enemiesOf(f)) {
    const dx = o.pos.x - cx, dz = o.pos.z - cz;
    if (dx * dx + dz * dz > radius * radius || Math.abs(o.pos.y - cy) > dyMax) continue;
    const dir = new THREE.Vector3(dx, 0, dz); if (dir.lengthSq() < .001) dir.copy(fwd(f)); dir.normalize();
    applyHit(f, o, dmg, dir, kbH, kbV);
  }
}
/* angka jagoan yang ditampilkan ke pemain, diambil dari rumus yang dipakai saat bertarung */
const HPX = 10; // angka darah dan damage yang tampil di layar dikali 10 (skala 1.000); hitungan di dalam tetap, jadi keseimbangan tidak berubah
const ARMOR = { tameng: [10, 10, 20, 35, 50], pedang: 20, buku: 10, k: 120, hero: {}, kopdes: 30 }; /* kopdes: armor bangunan Kopdes */ const shadeArmor = sh => sh && sh.kopdes ? 1 - ARMOR.kopdes / (ARMOR.kopdes + ARMOR.k) : 1; const SHADE_MIN = 4; /* unit tipe bayangan (bayangan Kurir Kilat, bayangan Dark Terror, Klon Bayangan): tiap kena damage minimal 4 (tampil 40) */ const isShadow = sh => !!sh && (sh.kind === 'lesat' || sh.kind === 'teror' || sh.kind === 'klon'); const shadeDmg = (sh, d) => !(d > 0) ? 0 : isShadow(sh) ? Math.max(d, SHADE_MIN) : d * shadeArmor(sh); // armor dalam poin (atur di sini): Tameng menurut Tahan (0-4), Pedang dan Buku tetap, atau per jagoan lewat hero: { id: poin }; pengurangan damage = poin / (poin + 120)
function armorPts(d) { const b = d || {}, h = ARMOR.hero[b.id]; if (typeof h === 'number') return h; const tp = tipeOf(b); return tp === 'tameng' ? ARMOR.tameng[Math.max(0, Math.min(4, (b.status && b.status.tahan) | 0))] : ARMOR[tp] || 0; }
function armorPctOf(pts) { return Math.round(pts / (pts + ARMOR.k) * 1000) / 10; }
function statsOf(d) { const s = d.status, far = d.serang === 'jarak', T = TPL.tembak_tongkat, hp0 = 80 + 10 * s.tahan, pts = armorPts(d), hp = far ? Math.round(hp0 * T.hpMul) : hp0, atk = far ? Math.round(T.dmg * (.8 + .1 * s.kuat) * 10) / 10 : Math.round((4 + 4 + 7) * (.8 + .1 * s.kuat)); return { hp, hpShow: Math.round(hp * HPX), armor: pts, armorPct: armorPctOf(pts), speed: 4.0 + .55 * s.cepat, atk, atkShow: Math.round(atk * HPX), far, range: far ? T.range : 0 }; }
function statsText(d) { const t = statsOf(d), n = x => String(x).replace('.', ','); return `❤️ HP ${t.hpShow}   🛡️ Armor ${t.armor} (${n(t.armorPct)}%)   👟 Kecepatan ${n(t.speed.toFixed(1))}   ` + (t.far ? `🪄 Tembakan ${t.atkShow} per detik, jarak ${n(t.range)} m` : `👊 Serangan ${t.atkShow}`); }
function applyHit(att, o, dmg, dir, kbH, kbV, opt = {}) {
  if (att && att !== o && att.blindT > 0 && !opt.shade && Math.random() < TPL.proyektil.blindMiss) { if (!o.missT) { pop(o.pos.x, o.pos.y + 2.3, o.pos.z, 'MISS (GELAP)', '#b48cff'); o.missT = 12; } return false; }
  if (o.glowT > 0 && att && att !== o && Math.random() < ULT_TPL.cahaya.miss) { if (!o.missT) { pop(o.pos.x, o.pos.y + 2.3 + mountY(o), o.pos.z, 'MISS', '#fff6c8'); o.missT = 12; } return false; }
  if (o.fairyT > 0 && att !== o && Math.random() < ULT_TPL.peri.miss) { if (!o.missT) { pop(o.pos.x, o.pos.y + 2.3, o.pos.z, 'MISS', '#ffd1f0'); o.missT = 12; } return false; }
  if (o.railT > 0 && att !== o && TPL.rel.miss > 0 && Math.random() < TPL.rel.miss) { if (!o.missT) { pop(o.pos.x, o.pos.y + 2.3, o.pos.z, 'MISS', '#cfd8e3'); o.missT = 12; } return false; }
  if (G.domain && G.domain.owner === o && att && att !== o && inDomain(o.pos.x, o.pos.z) && Math.random() < ULT_TPL.arena.ownerMiss) { if (!o.missT) { pop(o.pos.x, o.pos.y + 2.3, o.pos.z, 'MISS', '#ffb36b'); o.missT = 12; } return false; }
  if (o.layupT > 0 && att !== o) { if (!o.missT) { pop(o.pos.x, o.pos.y + 2.3, o.pos.z, 'MISS', '#ffffff'); o.missT = 12; } return false; }
  if (o.inv > 0 && !o.dummy) return false;
  if (o.bayangT > 0 && att !== o) { if (!o.missT) { pop(o.pos.x, o.pos.y + 2.3, o.pos.z, 'LOLOS', '#9ff5d6'); o.missT = 20; } return false; } // Geser Bayang
  if (o.sucked) return false;
  if (o.stoneT > 0) { kbH = 0; kbV = 0; }
  if (o.sheepT > 0) dmg *= 1.2; // domba lebih rapuh
  if (o.jogetT > 0 && att && att !== o) dmg *= OKGAS_T.taken; // Ok Gas: yang joget kena damage 120%
  if (att && att !== o && att.sheepT > 0 && !opt.shade) { dmg *= .3; kbH *= .3; kbV *= .3; } // domba cuma menanduk lemah
  if (o.doveT > 0 && att && att !== o && !opt.beam) { o.doveHits = (o.doveHits || 0) + 1; if (o.doveHits >= TPL.dara.hits) { doveEscape(o); return false; } }
  if (o.shieldT > 0) { spark(o.pos.x, o.pos.y + 1.1, o.pos.z, '#9be7ff', 8); sfx('block'); return false; }
  if (o.frontT > 0 && att && att !== o && frontOf(o, att.pos)) { spark(o.pos.x + fwd(o).x * .8, o.pos.y + 1.1, o.pos.z + fwd(o).z * .8, '#ffe58a', 8); sfx('block'); if (!o.missT) { pop(o.pos.x, o.pos.y + 2.3, o.pos.z, 'TERTAHAN', '#ffe58a'); o.missT = 12; } return false; }
  if (o.act && o.act.j && o.act.j.jenis === 'tusuk' && !o.act.end && att && att !== o && !opt.proj && !opt.beam && !opt.fixed && !opt.shade && frontOf(o, att.pos) && Math.hypot(att.pos.x - o.pos.x, att.pos.z - o.pos.z) < 3.2) { spark(o.pos.x + fwd(o).x * .9, o.pos.y + 1.1, o.pos.z + fwd(o).z * .9, '#fff6c8', 8); sfx('block'); return false; } // Tusukan Langit menang adu serang dari depan
  if (G.units && att && att !== o) dmg *= opt.normal ? MOBA.normMul : MOBA.skillMul * (att.skMulT > 0 ? att.skMulNow : 1); // Perang Menara: angka ala ML
  if (!opt.fixed) dmg *= att ? (att.lvMul || 1) * att.dmgMul * (att.superT > 0 ? ULT_TPL.mode_super.dmgMul : 1) * (att.swordT > 0 && !opt.proj ? ITEM_T.pedangDmg : 1) : 1;
  if (att && att !== o && !opt.normal && o.d) dmg *= TIPE[tipeOf(o.d)].magic; // tipe Tameng dan Buku tahan jurus (magic)
  if (!opt.fixed && o.armorPct) dmg *= 1 - o.armorPct / 100; // armor: kurangi damage pukulan, jurus, dan senjata (bukan damage tetap)
  if (att && att.swordT > 0 && !opt.proj) { kbH = Math.max(kbH, 4) * ITEM_T.pedangKb; kbV = Math.max(kbV, 3) * 1.3; }
  if (opt.push) { if (o.stoneT > 0 || o.jogetT > 0) return false; const low = 1 + .7 * (1 - Math.max(0, o.hp) / o.maxHp); // cuma terpental: tanpa damage, tanpa stun, jurus yang sedang jalan tidak terputus
    o.vel.x = dir.x * kbH * low / o.weight; o.vel.z = dir.z * kbH * low / o.weight; o.vel.y = Math.max(o.vel.y, kbV * low / o.weight); if (kbV > 2) { o.onGround = false; o.pushT = 40; } if (att) o.lastHitBy = att; return true; }
  const F = fwd(o);
  const facingAtt = att ? (F.x * (att.pos.x - o.pos.x) + F.z * (att.pos.z - o.pos.z)) > 0 : false;
  const facingDir = -(F.x * dir.x + F.z * dir.z) > .2;
  if (o.guarding && (opt.proj ? facingDir : facingAtt)) {
    o.guardSt -= dmg * 5; o.vel.x += dir.x * 2; o.vel.z += dir.z * 2; spark(o.pos.x + F.x * .5, o.pos.y + 1.1, o.pos.z + F.z * .5, '#9be7ff', 6); sfx('block');
    o.hp -= dmg * .15; checkKO(o, att); return true;
  }
  if (G.units && att && att !== o && att.team !== o.team) { att.mobaAggroT = G.t + 120; att.mobaAggroAt = [o.pos.x, o.pos.z]; } // Perang Menara: menara membela jagoan timnya
  if (att && att !== o) { o.wStreak = o.wStreak || new Map(); const s = o.wStreak.get(att); o.wStreak.set(att, { n: s ? s.n + 1 : 1, t: G.t }); } // hitungan pukulan (buat pingpong Ok Gas, tanpa batas waktu)
  o.hp -= dmg; if (!opt.beam) o.flash = 6;
  if (att) { if (!opt.shade) att.energy = Math.min(100, att.energy + dmg * 1.3 * chargeOf(att)); o.lastHitBy = att; }
  o.energy = Math.min(100, o.energy + dmg * .7 * chargeOf(o));
  const low = 1 + .7 * (1 - Math.max(0, o.hp) / o.maxHp);
  const charging = opt.normal && o.act && o.act.j && o.act.j.jenis === 'sinarfajar' && o.act.beam && !o.act.end; // menahan Sinar Fajar: serangan biasa cuma damage, tidak terdorong dan isian tetap jalan
  const armor = (o.superT > 0 && dmg < 14) || opt.soft || charging || (G.units && opt.normal) || o.jogetT > 0 || !!o.kdRitual || !!o.lungeAct; // ritual Kopdes: tidak terpental // joget: tidak tersentak dan tidak terpental // Perang Menara: pukulan biasa tidak menjeda
  if (!armor) {
    o.vel.x = dir.x * kbH * low / o.weight; o.vel.z = dir.z * kbH * low / o.weight; o.vel.y = kbV * low / o.weight;
    if (kbV > 2) o.onGround = false;
    { const hs = Math.round((10 + dmg * 1.6) * (opt.normal && o.d ? TIPE[tipeOf(o.d)].flinch : 1)); if (hs >= o.hitstun) { o.hitstun = hs; o.hsMagic = !opt.normal; } o.flinchHs = Math.max(o.flinchHs || 0, hs); /* terjeda biasa karena pukulan (bukan pusing) */ if (opt.normal && att && att.hammerT > 0 && Math.random() < ITEM_T.paluChance) { o.hitstun = Math.max(o.hitstun, ITEM_T.paluStun); o.hsMagic = true; pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'PUSING KENA PALU!', '#c9d2dc'); } } o.act = null; o.guarding = false; // pusing yang masih berjalan tidak terpotong oleh pukulan baru // tipe Tameng: tersentak pukulan biasa setengahnya
    o.yaw = Math.atan2(-dir.x, -dir.z);
  }
  o.dmgShow = (o.dmgShowT > 0 ? o.dmgShow : 0) + dmg; o.dmgShowT = 70;
  if (!opt.beam || G.t % 32 === 0) pop(o.pos.x, o.pos.y + 2.4, o.pos.z, opt.beam ? '-' + Math.round(dmg * 4) : Math.round(dmg), dmg >= 12 ? '#ffcc33' : '#ffffff');
  if (!opt.beam) spark(o.pos.x, o.pos.y + 1.1, o.pos.z, '#fff3b0', dmg >= 12 ? 14 : 8);
  if (!opt.soft && !opt.shade && !(G.units && opt.normal)) G.hitstop = Math.min(3, 1 + Math.round(dmg / 10)); // jeda singkat saja supaya tidak tersendat-sendat // kena pukul: tanpa layar bergetar
  if (!opt.beam) sfx(dmg >= 12 ? 'big' : 'hit');
  if ((opt.blind || opt.blindT) && !o.ko) { if (!(o.blindT > 0)) pop(o.pos.x, o.pos.y + 2.9, o.pos.z, 'GELAP!', '#b48cff'); o.blindT = Math.max(o.blindT || 0, opt.blindT || TPL.proyektil.blindT); }
  checkKO(o, att);
  return true;
}
function creditKill(o) { // mode Banyak-banyakan Kill: yang terakhir memukul dapat 1 kill
  if (!G.kill || G.over) return; o.deaths = (o.deaths || 0) + 1; const k = o.lastHitBy;
  if (k && k !== o && k.team !== o.team && G.fighters.includes(k)) { k.kills = (k.kills || 0) + 1; pop(k.pos.x, k.pos.y + 3, k.pos.z, '+1 KILL (' + k.kills + ')', '#ffcc33'); }
  o.lastHitBy = null;
}
function checkKO(o, att) {
  if (o.dummy) { if (o.hp < 1) o.hp = o.maxHp; return; }
  if (o.hp <= 0 && !o.ko) {
    o.hp = 0; o.ko = true; o.koT = 100; o.act = null; o.vel.y = 9; creditKill(o);
    if (o.doomT > 0 && o.doomBy && !o.doomBy.out && G.net !== 'client') spawnPanglima(o.doomBy, o); o.doomT = 0;
    if (o.slots) { o.slots.forEach((k, i) => { if (k) dropItem(k, o.pos.x + (i ? .8 : -.8), o.pos.y, o.pos.z); }); o.slots = [null, null]; } // item di slot jatuh ke tanah
    const d = att ? new THREE.Vector3(o.pos.x - att.pos.x, 0, o.pos.z - att.pos.z).normalize() : new THREE.Vector3(1, 0, 0);
    o.vel.x = d.x * 7; o.vel.z = d.z * 7;
    G.banner = { text: 'KO!', t: 70 }; sfx('ko');
    if (G.units) { mobaHeroKO(o, att); o.koT = mobaRespawnT(o); if (o.slot === G.me) G.banner = { text: 'HIDUP LAGI ' + Math.ceil(o.koT / 60) + ' DETIK', t: 120 }; } // Perang Menara: hidup lagi di markas
  }
}
/* bantu bidik: hadapkan ke lawan terdekat di depan (biar gampang buat anak-anak) */
function autoAim(f, maxD, maxAng) {
  let best = null, bd = 1e9; const F = fwd(f);
  for (const o of enemiesOf(f)) {
    const dx = o.pos.x - f.pos.x, dz = o.pos.z - f.pos.z, d = Math.hypot(dx, dz);
    if (d > maxD || Math.abs(o.pos.y - f.pos.y) > 3 || (o.invisT > 0 && !(f.eyeT > 0)) || !teamSees(f.team, o)) continue;
    const ang = Math.acos(clamp((dx * F.x + dz * F.z) / (d || 1), -1, 1));
    if (ang > maxAng) continue;
    if (d < bd) { bd = d; best = o; }
  }
  if (best) f.yaw = Math.atan2(best.pos.x - f.pos.x, best.pos.z - f.pos.z);
}
function startAttack(f) {
  if (f.dribSlowT > 0) { if (f.slowAtkT > 0) return; f.slowAtkT = 60; } // kena Eurostep: serangan 75% lebih lambat
  f.invisT = 0;
  if (f.fairyT > 0) { autoAim(f, 16, 1.2); f.act = { kind: 'tongkat', t: 0, dur: 16, hits: new Set() }; return; }
  if (f.d.serang === 'jarak' && !(f.sheepT > 0)) { if (f.atkCd > 0) return; f.atkCd = atkInterval(f); // Buku: satu tembakan per jeda kecepatan serang
    autoAim(f, TPL.tembak_tongkat.range + 1, 1.2); f.act = { kind: 'tongkat', t: 0, dur: 16, hits: new Set() }; return; } // jarak jauh: satu tembakan per detik, tanpa kombo
  autoAim(f, 3, 1.4);
  if (f.sheepT > 0) { f.comboStep = 1; f.comboT = 0; f.act = { kind: 'pukul', step: 1, t: 0, dur: 26, hits: new Set(), sheep: true }; return; } // domba: seruduk satu-satu, tanpa kombo
  if (f.atkCd > 0 && !(f.comboT > 0 && f.comboStep < 3 && tipeOf(f.d) === 'pedang')) return; // jeda menurut kecepatan serang (kombo Pedang yang sedang jalan boleh diteruskan)
  if (f.onGround && tipeOf(f.d) === 'tameng') { f.comboStep = 1; f.comboT = 0; f.atkCd = atkInterval(f); f.act = { kind: 'pukul', step: 1, t: 0, dur: 18, hits: new Set() }; return; } // tipe Tameng: satu pukul satu pukul, tanpa kombo
  if (f.onGround) { f.comboStep = f.comboT > 0 ? f.comboStep % 3 + 1 : 1; f.act = { kind: 'pukul', step: f.comboStep, t: 0, dur: f.comboStep === 3 ? 24 : 15, hits: new Set() }; f.atkCd = f.comboStep === 3 ? 24 + atkInterval(f) : f.comboStep === 1 ? 15 : 0; } // Pedang: kombo 3 pukulan lalu jeda menurut kecepatan serang
  else { f.act = { kind: 'udara', t: 0, dur: 20, hits: new Set() }; f.atkCd = Math.max(f.atkCd, 20); }
}
const cdOf = j => G && G.rusuh && j ? RUSUH_T.cd : j && j.cd ? Math.round(j.cd * 60) : ((TPL[j && j.jenis] || {}).cd || 1); // cooldown jurus dalam frame (boleh diatur per jurus)
function useSkill(f, i) {
  const j = f.d.jurus[i]; const recast = !!(j && j.jenis === 'pantul' && f.pantulT > 0 && f.cd[i] > 0); // Loncat Pantul: loncatan kedua tanpa menunggu jeda
  if (j && f.doomT > 0) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Terkutuk!', '#ff3a1a'); f.ultMsgT = 40; } return; } // Kutukan Bara: tidak bisa pakai jurus
  if (j && f.silT > 0) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Dibungkam!', '#b48cff'); f.ultMsgT = 40; } return; } // Gema Sunyi: tidak bisa pakai jurus
  if (j && j.jenis === 'kunang' && f.orb && !f.orb.dead && f.cd[i] > 0) { kunangJump(f, j); return; } // Bola Kunang: tekan lagi untuk pindah
  if (!j || (f.cd[i] > 0 && !recast) || f.sheepT > 0 || f.stoneT > 0) return;
  if (j.jenis === 'kopdes' && f.jogetT > 0) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Lagi joget!', '#ffcc33'); f.ultMsgT = 40; } return; } // Kopdes butuh gerakan memanggil: tidak bisa selama Ok Gas, jeda tidak jalan
  if (G.units && f.sk && !(f.sk[i] > 0)) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Jurus belum dipelajari', '#cfd8e3'); f.ultMsgT = 40; } return; } // Perang Menara: jurus dibuka lewat poin level
  const skLv = G.units && f.sk ? f.sk[i] : 1;
  if (G.units && f.maxMana && !recast) { const cost = MOBA.mana.skill + MOBA.mana.perSk * (skLv - 1); if (f.mana < cost) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Mana kurang', '#7fb8ff'); f.ultMsgT = 40; } return; } f.mana -= cost; }
  const tp = TPL[j.jenis];
  if (j.jenis === 'domba') { autoAim(f, TPL.domba.range * scaleOf(f), 1.2); if (!dombaTarget(f)) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Tidak ada sasaran', '#c77dff'); f.ultMsgT = 40; } return; } }
  if (!recast) f.cd[i] = Math.round(cdOf(j) * (f.glowT > 0 ? ULT_TPL.cahaya.cdMul : 1) * (1 - MOBA.skCd * (skLv - 1)));
  if (j.jenis === 'kopdes') { if (f.act && f.act.kind === 'jurus' && f.act.j === j) { f.cd[i] = 0; return; } f.kdCd = f.cd[i]; f.cd[i] = 0; } // Kopdes: jeda baru jalan setelah Kopdes benar-benar terpanggil
  if (G.units) { f.skMulNow = 1 + MOBA.skDmg * (skLv - 1); f.skMulT = 300; } // level jurus: damage +15% dan jeda -6% tiap level // Wujud Cahaya: semua jeda jurus jadi 45%
  if (j.jenis !== 'hilang') f.invisT = 0;
  if (['domba', 'ular', 'proyektil', 'tusuk', 'sinarsuci', 'terjang', 'lesat', 'sinar', 'basket', 'kait', 'lokomotif', 'magnet', 'hentak', 'ombak', 'bolaair', 'sawit'].includes(j.jenis)) autoAim(f, 16, 1.0);
  else if (j.jenis === 'sinarfajar') autoAim(f, 30, 1.0);
  else if (j.jenis === 'beku') autoAim(f, 7, 1.4);
  else if (j.jenis === 'layup') autoAim(f, 8, 1.0);
  else if (j.jenis === 'roket') autoAim(f, 3, 1.4);
  if (j.jenis === 'sinarfajar' && f.glowT > 0) { startCaster(f, j, i); return; }
  const a = { kind: 'jurus', j, tp, t: 0, hits: new Set(), dur: 20 };
  switch (j.jenis) {
    case 'terjang': a.dur = tp.frames + 8; sfx('dash'); break;
    case 'klon': a.dur = tp.cast + 8; sfx('energi'); break;
    case 'domba': a.dur = 22; sfx('energi'); break;
    case 'ular': a.dur = 16; break;
    case 'dara': a.dur = 14; if (f.doveT > 0) { pop(f.pos.x, f.pos.y + 2.6, f.pos.z, 'TAMENG MASIH AKTIF', '#ffffff'); break; } f.doveT = tp.frames; f.doveHits = 0; sfx('energi'); pop(f.pos.x, f.pos.y + 2.6, f.pos.z, 'TAMENG MERPATI', '#ffffff'); break;
    case 'perisai': a.dur = tp.frames + tp.after; f.frontT = tp.frames; sfx('block'); pop(f.pos.x, f.pos.y + 2.6, f.pos.z, 'TAMENG CAHAYA!', j.warna); break;
    case 'tusuk': a.dur = 9999; a.i = i; a.dist = 0; f.lungeAct = a; f.flinchHs = 0; sfx('dash'); break; // Tusukan Langit tidak bisa dibatalkan musuh (lihat kdRitualGuard)
    case 'sinarsuci': a.dur = 9999; a.i = i; sfx('energi'); break;
    case 'sinarfajar': a.dur = 9999; a.i = i; a.aiHold = 50 + Math.random() * (60 + 60 * f.diff); sfx('energi'); break;
    case 'hentak': a.dur = 9999; a.i = i; break;
    case 'gegas': a.dur = 32; break;
    case 'ombak': a.dur = 9999; a.i = i; a.dist = 0; sfx('dash'); break;
    case 'bolaair': a.dur = 20; break;
    case 'sawit': a.dur = 16; break;
    case 'kopdes': a.i = i; a.dur = tp.cast + tp.rise + tp.hold; f.kdRitual = a; f.kdHeld = {}; kopdesSeal(f, a); sfx('energi'); break; // ritual memanggil 1,67 detik, tidak bisa dibatalkan; jeda baru jalan saat Kopdes muncul
    case 'joget': a.dur = 6; f.jogetT = tp.frames; f.jogetHit = new Map(); f.jogetCnt = new Map(); /* hitungan gebukan joget per lawan, mulai dari nol tiap Ok Gas */ sfx('ult'); pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'OK GAS!', '#ffcc33'); break;
    case 'yoyo': a.dur = 14; spawnYoyo(f, j); break;
    case 'kunang': a.dur = 14; spawnKunang(f, j); break;
    case 'jejakapi': a.dur = 10; f.trailOn = true; f.trailT = TPL.jejakapi.dur; f.trailPt = null; pop(f.pos.x, f.pos.y + 2.6, f.pos.z, 'JEJAK BARA NYALA', j.warna); sfx('energi'); break;
    case 'meteor': a.dur = 24; spawnMeteors(f, j); break;
    case 'dribel': a.dur = tp.frames + 6; f.dribT = tp.frames; f.phaseT = Math.max(f.phaseT || 0, tp.frames); f.dribHits = new Set(); f.dribPend = null; f.dribDD = {}; pop(f.pos.x, f.pos.y + 2.6, f.pos.z, 'EUROSTEP!', j.warna); sfx('dash'); break;
    case 'sunyi': a.dur = 18; gemaSunyi(f, j); break;
    case 'bayang': a.dur = 6; geserBayang(f, j); break;
    case 'pantul': a.dur = 80; startPantul(f, a); f.pantulT = recast ? 0 : tp.recast; break;
    case 'lesat': a.dur = 9999; a.i = i; a.dist = 0; sfx('dash'); break;
    case 'roket': a.dur = 28; break;
    case 'hantam': a.dur = 70; break;
    case 'rel': a.dur = 6; f.railT = tp.frames; f.curRail = null; pop(f.pos.x, f.pos.y + 2.6, f.pos.z, 'JALUR REL!', j.warna); sfx('dash'); break;
    case 'lokomotif': a.dur = 18; break;
    case 'magnet': a.dur = 16; break;
    case 'tameng': a.dur = 10; f.shieldT = tp.frames; sfx('block'); break;
    case 'ledakan': a.dur = 32; break;
    case 'pulih': a.dur = 50; sfx('heal'); break;
    case 'sinar': a.dur = 14 + tp.hits * 6 + 6; break;
    case 'pulihtim': a.dur = 36; sfx('heal'); break;
    case 'hilang': a.dur = 8; f.invisT = tp.frames; sfx('dash'); for (let i = 0; i < 14; i++) G.parts.push(mkPart(f.pos.x + rnd(-.5, .5), f.pos.y + rnd(.2, 2), f.pos.z + rnd(-.5, .5), '#e6dcff', rnd(-1, 1), rnd(0, 1.5), rnd(-1, 1), 22, .14)); break;
    case 'kait': a.dur = 16; break;
    case 'beku': a.dur = 26; break;
    case 'layup': a.dur = tp.frames + tp.slam + 22; f.layupT = a.dur; a.inCourt = !!(G.domain && G.domain.owner === f && inDomain(f.pos.x, f.pos.z)); sfx('dash'); break; // kebal sampai lay up selesai
  }
  f.act = a;
}
function dombaTarget(f) { const tp = TPL.domba, sc = scaleOf(f), F = fwd(f); let best = null, bd = 1e9;
  for (const o of enemiesOf(f)) { if (o.ko || o.out || o.sucked || (o.invisT > 0 && !(f.eyeT > 0)) || !teamSees(f.team, o)) continue; const dx = o.pos.x - f.pos.x, dz = o.pos.z - f.pos.z, d = Math.hypot(dx, dz); if (d > tp.range * sc || (d > .4 && (dx * F.x + dz * F.z) / d < tp.dot)) continue; if (d < bd) { bd = d; best = o; } }
  if (G.net !== 'client') for (const sh of enemyShades(f)) { const dx = sh.x - f.pos.x, dz = sh.z - f.pos.z, d = Math.hypot(dx, dz); if (d > tp.range * sc || (d > .4 && (dx * F.x + dz * F.z) / d < tp.dot)) continue; if (d < bd) { bd = d; best = sh; } }
  return best; }
function dombaTargets(f) { // Sihir Domba: sampai 2 sasaran terdekat di depan
  const tp = TPL.domba, sc = scaleOf(f), F = fwd(f), L = [], ok = (x, z) => { const dx = x - f.pos.x, dz = z - f.pos.z, d = Math.hypot(dx, dz); return d <= tp.range * sc && (d <= .4 || (dx * F.x + dz * F.z) / d >= tp.dot) ? d : -1; };
  for (const o of enemiesOf(f)) { if (o.ko || o.out || o.sucked || (o.invisT > 0 && !(f.eyeT > 0)) || !teamSees(f.team, o)) continue; const d = ok(o.pos.x, o.pos.z); if (d >= 0) L.push([d, o]); }
  if (G.net !== 'client') for (const sh of enemyShades(f)) { const d = ok(sh.x, sh.z); if (d >= 0) L.push([d, sh]); }
  return L.sort((a, b) => a[0] - b[0]).slice(0, tp.max).map(e => e[1]); }
function kadabraTarget(f) { // lawan di depan, kalau tidak ada yang terdekat, dalam 13 m
  const T = ULT_TPL.kadabra, F = fwd(f); let front = null, fd = 1e9, near = null, nd = 1e9;
  for (const o of enemiesOf(f)) { if (o.ko || o.out || o.sucked || (o.invisT > 0 && !(f.eyeT > 0)) || !teamSees(f.team, o)) continue; const dx = o.pos.x - f.pos.x, dz = o.pos.z - f.pos.z, d = Math.hypot(dx, dz); if (d > T.range) continue;
    if (d < nd) { nd = d; near = o; } if ((d < .5 || (dx * F.x + dz * F.z) / d > T.dot) && d < fd) { fd = d; front = o; } }
  return front || near;
}
function nearestHero(f) { let best = null, bd = 1e9; for (const o of G.fighters) { if (o === f || o.ko || o.out || o.sucked) continue; const d = Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z); if (d < bd) { bd = d; best = o; } } return best; }
const WATER_COL = new THREE.Color('#3fa9f5');
function tintWater(P) { // wujud tiruan Aqua: warna jagoan yang ditiru dipadu biru air, sedikit tembus pandang
  for (const m of P.mats) { if (m.color) m.color.lerp(WATER_COL, .45); m.transparent = true; m.opacity = Math.min(m.opacity, .85); }
  P.waterTint = true;
}
function applyForm(f, form) { // ganti wujud Aqua: 'asli' atau 'copy' (jagoan yang ditiru, tanpa pamungkasnya)
  const base = f.baseD || (f.baseD = f.d); let d = base;
  if (form === 'copy' && f.copyOf) { const src = f.copyOf.baseD || f.copyOf.d; d = Object.assign({}, src, { pamungkas: base.pamungkas, id: base.id }); }
  f.cdForm = f.cdForm || {}; f.cdForm[f.form || 'asli'] = f.cd.slice(); f.form = form; f.cd = (f.cdForm[form] || [0, 0, 0, 0]).slice();
  const st = d.status; f.d = d; f.run = 4 + .55 * st.cepat; f.jumpV = 8.4 + .55 * st.lompat; f.dmgMul = .8 + .1 * st.kuat; f.weight = .8 + .1 * st.tahan; f.armorPct = statsOf(d).armorPct;
  f.act = null; f.casters = []; f.doveT = 0; f.railT = 0;
  for (const k of ['casterGhosts']) if (f[k]) { for (const P2 of f[k].values()) { scene.remove(P2.root); fxGroup.remove(P2.orb); } f[k] = null; }
  for (const k of ['auraRing', 'doveBuddies']) if (f[k]) { scene.remove(f[k]); f[k] = null; }
  scene.remove(f.P.root); disposeModel(f.P); f.P = buildModel(f.d, { alt: f.alt }); if (form === 'copy') tintWater(f.P); scene.add(f.P.root);
  f.portrait = snapshotChar(f.d, f.alt, 'portrait'); if (form === 'copy') { const c = f.portrait.getContext('2d'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(63,169,245,.35)'; c.fillRect(0, 0, 256, 256); }
  f.heroImg = null;
  if (G.fighters[G.me] === f) setupTouchLabels(f);
}
function startMorph(f, form) { f.morphT = ULT_TPL.tiru.morph; f.morphTo = form; f.act = null; sfx('energi'); }
function useUlt(f) {
  if (f.copyT > 0) { if (!(f.morphT > 0)) { startMorph(f, f.form === 'copy' ? 'asli' : 'copy'); pop(f.pos.x, f.pos.y + 2.8 + mountY(f), f.pos.z, f.form === 'copy' ? 'KEMBALI JADI AQUA' : 'JADI ' + (f.copyOf.baseD || f.copyOf.d).nama.toUpperCase(), '#7fd7ff'); } return; } // selama tiruan aktif, tombol pamungkas = ganti wujud
  if (f.d.pamungkas.jenis === 'tiru' && f.energy >= 100 && !(f.ultCd > 0) && !nearestHero(f)) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Tidak ada jagoan untuk ditiru', '#7fd7ff'); f.ultMsgT = 40; } return; }
  if (G.units && f.sk && !(f.ultLv > 0)) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Pamungkas terbuka di level 4', '#ffcc33'); f.ultMsgT = 40; } return; }
  if ((f.maxMana ? f.mana < MOBA.mana.ult : f.energy < 100) || f.sheepT > 0 || f.stoneT > 0) { if (f.maxMana && f.mana < MOBA.mana.ult && !f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Mana kurang', '#7fb8ff'); f.ultMsgT = 40; } return; }
  if (f.doomT > 0 && (f.energy >= 100 || f.maxMana)) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Terkutuk!', '#ff3a1a'); f.ultMsgT = 40; } return; }
  if (G.rusuh) { f.energy = 0; f.ultCd = 0; f.superT = RUSUH_T.superT; G.banner = { text: 'WUJUD SUPER!', t: 70 }; pop(f.pos.x, f.pos.y + 3, f.pos.z, f.d.nama.toUpperCase() + ' WUJUD SUPER!', f.d.pamungkas.warna); ring(f.pos.x, f.pos.y + .1, f.pos.z, 3, f.d.pamungkas.warna); spark(f.pos.x, f.pos.y + 1.2, f.pos.z, f.d.pamungkas.warna, 24); sfx('ult'); return; } // Arena Rusuh: pengukur penuh = berubah jadi Wujud Super
  if (f.d.pamungkas.jenis === 'kutuk' && !kutukTarget(f)) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Tidak ada sasaran', '#ff3a1a'); f.ultMsgT = 40; } return; }
  if (f.silT > 0 && f.energy >= 100) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Dibungkam!', '#b48cff'); f.ultMsgT = 40; } return; }
  if (f.d.pamungkas.jenis === 'jaring' && !netTargets(f).length) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Tidak ada lawan dekat', '#9ff5d6'); f.ultMsgT = 40; } return; }
  if (f.d.pamungkas.jenis === 'benang' && !tieTargets(f).length) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Tidak ada lawan dekat', '#ff7ac8'); f.ultMsgT = 40; } return; }
  if (f.d.pamungkas.jenis === 'kadabra' && !kadabraTarget(f)) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Tidak ada sasaran', '#7dff8a'); f.ultMsgT = 40; } return; }
  if (f.ultCd > 0) { if (!f.ultMsgT) { pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'Pamungkas siap ' + Math.ceil(f.ultCd / 60) + ' detik lagi', '#ffcc33'); f.ultMsgT = 40; } return; }
  f.energy = 0; if (f.maxMana) f.mana -= MOBA.mana.ult; f.ultCd = ultCdOf(f); f.invisT = 0; const u = f.d.pamungkas;
  if (G.units && f.ultLv) { f.skMulNow = 1 + MOBA.ultDmg * (f.ultLv - 1); f.skMulT = 600; }
  G.cutin = { f, t: 120, name: u.nama, col: u.warna, img: f.heroImg || (f.heroImg = snapshotChar(f.d, f.alt, 'hero')) };
  sfx('ult'); f.inv = Math.max(f.inv, 30);
  if (u.jenis === 'mode_super') { f.superT = ULT_TPL.mode_super.frames; if (u.hujan) { f.rainT = 170; f.rainShape = u.hujan; } }
  else if (u.jenis === 'hujan') { f.rainT = ULT_TPL.hujan.frames; f.rainShape = u.hujan || 'bintang'; }
  else if (u.jenis === 'arena') startDomain(f);
  else if (u.jenis === 'kebun') openKebun(f);
  else if (u.jenis === 'gerbang') openGate(f);
  else if (u.jenis === 'kadabra') { const T = ULT_TPL.kadabra, o = kadabraTarget(f); if (o) { f.yaw = Math.atan2(o.pos.x - f.pos.x, o.pos.z - f.pos.z); const sc = scaleOf(f);
      G.bolts.push({ id: ++G.uid, a: [f.pos.x + Math.sin(f.yaw) * .4, f.pos.y + 1.9 * sc, f.pos.z + Math.cos(f.yaw) * .4], b: [o.pos.x, o.pos.y + 1.1, o.pos.z], t: 0 }); G.shake = Math.max(G.shake, .4); sfx('boom');
      const hit = applyHit(f, o, T.dmg, new THREE.Vector3(Math.sin(f.yaw), 0, Math.cos(f.yaw)), 4, 3, { fixed: true }); pop(o.pos.x, o.pos.y + 2.9, o.pos.z, 'ADA KADABRA!', '#7dff8a');
      if (hit && o.hp > 0 && !o.ko) { o.stoneT = T.stoneT; o.act = null; o.vel.set(0, o.vel.y, 0); pop(o.pos.x, o.pos.y + 2.4, o.pos.z, 'JADI BATU!', '#b8b8b8'); } } }
  else if (u.jenis === 'padang_domba') { const T = ULT_TPL.padang_domba; let n = 0; for (const o of enemiesOf(f)) { if (o.ko || o.out || o.sucked || o.pos.distanceTo(f.pos) > T.radius) continue; turnSheep(o, T.frames); n++; }
    for (let k = 0; k < 40; k++) { const an = k / 40 * 6.28; G.parts.push(mkPart(f.pos.x, f.pos.y + .4, f.pos.z, k % 2 ? '#c77dff' : '#ffffff', Math.cos(an) * 14, 1, Math.sin(an) * 14, 26, .18)); } G.shake = Math.max(G.shake, .3); pop(f.pos.x, f.pos.y + 2.9, f.pos.z, n ? n + ' JADI DOMBA!' : 'PADANG DOMBA', '#c77dff'); }
  else if (u.jenis === 'teror') { G.dimT = Math.max(G.dimT || 0, ULT_TPL.teror.life); f.terrorT = ULT_TPL.teror.life; // Cyo lari 50% lebih cepat dengan jejak bayangan // seluruh map meredup seperti subuh
 let n = 0; for (const o of enemiesOf(f)) { if (o.ko || o.out) continue; spawnShade(f, o, 'teror'); n++; } pop(f.pos.x, f.pos.y + 2.9, f.pos.z, n ? 'DARK TERROR!' : 'tidak ada lawan', u.warna); G.shake = Math.max(G.shake, .3); }
  else if (u.jenis === 'benang') startTie(f);
  else if (u.jenis === 'jaring') startNet(f);
  else if (u.jenis === 'kutuk') startKutuk(f);
  else if (u.jenis === 'sinkansen') { autoAim(f, 30, 1.2); spawnTrain(f, 'sinkansen', u.warna); }
  else if (u.jenis === 'tiru') { const tg = nearestHero(f); f.ultCd = 0; f.copyT = ULT_TPL.tiru.frames; f.copyOf = tg; startMorph(f, 'copy'); pop(f.pos.x, f.pos.y + 3, f.pos.z, 'TIRU WUJUD: ' + (tg.baseD || tg.d).nama.toUpperCase(), u.warna); } // jeda pamungkas baru mulai setelah 20 detik habis
  else if (u.jenis === 'cahaya') { const T = ULT_TPL.cahaya; f.glowT = T.frames; for (let k = 0; k < 4; k++) f.cd[k] = Math.ceil(f.cd[k] * T.cdMul);
    ring(f.pos.x, f.pos.y + .08, f.pos.z, 4, '#ffffff'); G.shake = Math.max(G.shake, .25); pop(f.pos.x, f.pos.y + 3.2, f.pos.z, 'WUJUD CAHAYA!', u.warna); }
  else if (u.jenis === 'peri') { if (!f.auraOn && f.d.pasif && f.d.pasif.jenis === 'aura_pulih') pop(f.pos.x, f.pos.y + 3.4, f.pos.z, 'AURA PENYEMBUH AKTIF', f.d.pasif.warna); f.auraOn = true; f.fairyT = ULT_TPL.peri.frames; f.fairyUp = 0; f.vel.y = 7; f.onGround = false; f.act = null; pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'JADI PERI!', u.warna); }
  else f.act = { kind: 'ledakanBesar', t: 0, dur: 44, hits: new Set() };
}

/* ---- lingkungan Lembah Salju: boneka salju, pohon, danau es ---- */
const ENV_T = { marah: 120, bangun: 480, snowSpd: 4.2, snowDmg: 9, treeHp: 3, treeDmg: 12, treeStun: 120, treeBack: 600, lakeHits: 6, lakeWater: 900 };
function shadeFx(sh, o) { if (sh.kopdes) return; // efek jurus ke bayangan: beku, tahan, pusing, gelap, lambat
  if (!sh || sh.dead) return;
  if (o.frozen) { sh.frozenT = Math.max(sh.frozenT || 0, o.frozen); pop(sh.x, sh.y + 2.6, sh.z, 'BEKU!', '#8fe3ff'); }
  if (o.root) sh.rootT = Math.max(sh.rootT || 0, o.root);
  if (o.stun) sh.stunT = Math.max(sh.stunT || 0, o.stun);
  if (o.blind) sh.blindT = Math.max(sh.blindT || 0, o.blind);
  if (o.slow) sh.slowT = Math.max(sh.slowT || 0, o.slow);
  if (o.push) { const d = Math.hypot(o.push[0], o.push[1]) || 1, gx = sh.x + o.push[0] / d * o.pushD, gz = sh.z + o.push[1] / d * o.pushD; if (groundAt(gx, gz, sh.y + 1) > sh.y - 2.5) { sh.x = gx; sh.z = gz; } }
}
function shadeTick(sh) { // kembali true kalau bayangan tidak bisa bergerak dan memukul frame ini
  if (sh.blindT > 0) sh.blindT--; if (sh.slowT > 0) sh.slowT--; if (sh.rootT > 0) sh.rootT--;
  if (sh.frozenT > 0) { sh.frozenT--; sh.moving = false; return true; }
  if (sh.stunT > 0) { sh.stunT--; sh.moving = false; return true; }
  return false;
}
function shadeVisible(o, viewer) { return !(o.invisT > 0) || (viewer && viewer.eyeT > 0); }
function sheepShade(sh) { // bayangan yang kena sihir domba langsung hilang
  if (!sh || sh.dead) return; sh.dead = true; pop(sh.x, sh.y + 2.6, sh.z, 'BAYANGAN HILANG', '#c77dff');
  for (let k = 0; k < 14; k++) G.parts.push(mkPart(sh.x + rnd(-.5, .5), sh.y + rnd(.3, 1.9), sh.z + rnd(-.5, .5), k % 2 ? '#ffffff' : '#c77dff', rnd(-2, 2), rnd(1, 3), rnd(-2, 2), 26, .14));
}
function enemyShades(f) { return G.shades.filter(sh => !sh.dead && sh.team !== f.team); }
function hitPalms(att, x, y, z, r, dd, w, dmg) { let hit = false;
  for (const tr of G.palmBonus) { if (tr.dead || tr.team === att.team || y > tr.y + 3.6 || y < tr.y - .6 || Math.hypot(x - tr.x, z - tr.z) > r + .5) continue;
    if (dd) { const m = dd.palmAt || (dd.palmAt = new Set()); if (m.has(tr)) continue; m.add(tr); }
    const d2 = dmg || (dd && dd.dmg) || 4 * (w || 1); tr.hp = (tr.hp ?? PALM_BONUS.hp) - d2; hit = true; tr.smack = 8; pop(tr.x, tr.y + 3.4, tr.z, Math.round(d2), '#ffffff'); spark(tr.x, tr.y + 1.5, tr.z, '#c8a070', 6);
    if (tr.hp <= 0) { pop(tr.x, tr.y + 4, tr.z, 'MONSTER SAWIT TUMBANG', '#c8a070'); palmRemove(tr); } }
  return hit; }
function hitShades(att, x, y, z, r, dd, w, dmg) { // bayangan bisa dipukul lawan pemiliknya
  const uh = G && G.units ? hitUnits(att, x, y, z, r, dd, w, dmg) : false; // Perang Menara: pasukan dan bangunan lawan
  if (G && att && G.net !== 'client' && G.palmBonus && G.palmBonus.length && hitPalms(att, x, y, z, r, dd, w, dmg)) return true; // monster sawit permanen bisa dirobohkan lawan
  if (!G || !att || G.net === 'client' || !G.shades.length) return uh; let hit = uh;
  for (const sh of G.shades) {
    if (sh.dead || sh.team === att.team || y > sh.y + 2.6 || y < sh.y - .6 || Math.hypot(x - sh.x, z - sh.z) > r + .5) continue;
    if (dd) { const m = dd.shadeAt || (dd.shadeAt = new Set()); if (m.has(sh.id)) continue; m.add(sh.id); }
    const dd2 = shadeDmg(sh, dmg || (dd && dd.dmg) || 4 * (w || 1)); sh.hp -= dd2; hit = true;
    if (sh.kind === 'panglima') { const px = sh.x - (att.pos ? att.pos.x : x), pz = sh.z - (att.pos ? att.pos.z : z), pl = Math.hypot(px, pz) || 1; shadeFx(sh, { stun: TPL.panglima.hitstun, push: [px / pl, pz / pl], pushD: .35 }); sh.punchT = 0; } // Panglima Bara seperti jagoan: tertahan saat kena pukulan atau jurus
    if (dd && dd.pos && dd.vel) shadeFx(sh, { blind: dd.shape === 'gelap' ? TPL.proyektil.blindT || 240 : 0, root: dd.hold ? ULT_TPL.peri.rootT : 0, slow: dd.hold ? ULT_TPL.peri.holdT : 0, stun: dd.hold ? 0 : 10, push: [dd.vel.x, dd.vel.z], pushD: Math.min(1.2, (dd.kb || 2) * .25) }); pop(sh.x, sh.y + 2.3, sh.z, Math.round(dd2), '#cfc6e6'); spark(sh.x, sh.y + 1.2, sh.z, '#2a2238', 6); sfx('hit');
    if (sh.hp <= 0) { sh.dead = true; pop(sh.x, sh.y + 2.6, sh.z, sh.kind === 'panglima' ? 'Panglima Bara kalah' : sh.kopdes ? 'KOPDES ROBOH' : 'bayangan hilang', sh.kind === 'panglima' ? '#ff7a2a' : '#b9a6ff'); }
  }
  return hit;
}
function hitProps(att, x, y, z, r, dd, w) { // serangan mengenai benda lingkungan; kembali true kalau kena pohon atau boneka salju
  if (!ENV || !G || G.net === 'client') return hitShades(att, x, y, z, r, dd, w);
  let solid = false;
  const once = key => { if (!dd) return true; const m = dd.propAt || (dd.propAt = new Map()), last = m.get(key); if (last != null && (!dd.bounce || G.t - last < 24)) return false; m.set(key, G.t); return true; };
  for (const T of ENV.trees) {
    if (T.state !== 'up' || y > 6.6 || Math.hypot(x - T.x, z - T.z) > r + .45) continue;
    solid = true; if (!once(T)) continue;
    T.hp--; spark(T.x, Math.min(y, 2), T.z, '#7a4a2b', 6); sfx('hit');
    if (T.hp <= 0) { const ox = att ? att.pos.x : x, oz = att ? att.pos.z : z; T.state = 'jatuh'; T.t = 0; T.dir = Math.atan2(T.x - ox, T.z - oz); T.solid.off = true; pop(T.x, 4, T.z, 'TIMBER!', '#ffd23f'); }
    else pop(T.x, 3.2, T.z, 'krak ' + (ENV_T.treeHp - T.hp) + '/' + ENV_T.treeHp, '#e8d2b0');
  }
  for (const S of ENV.snow) {
    if (y > S.y + 2.9 || Math.hypot(x - S.x, z - S.z) > r + .7) continue;
    solid = true; if (!once(S)) continue;
    if (S.state === 'diam' || S.state === 'pulang') { S.state = 'marah'; S.t = ENV_T.marah; pop(S.x, S.y + 3.2, S.z, 'GRRR!', '#ff5a5a'); sfx('big'); }
    spark(S.x, S.y + 1.4, S.z, '#ffffff', 6);
  }
  hitShades(att, x, y, z, r, dd, w);
  const L = ENV.lake;
  if (L && L.state === 'es' && y < 1.6 && x > L.r.x1 - r && x < L.r.x2 + r && z > L.r.z1 - r && z < L.r.z2 + r && once(L)) {
    L.hits += w || 1; spark(x, .1, z, '#d6f1ff', 5);
    if (L.hits >= ENV_T.lakeHits) { L.state = 'air'; L.t = ENV_T.lakeWater; pop((L.r.x1 + L.r.x2) / 2, 2, (L.r.z1 + L.r.z2) / 2, 'ES PECAH!', '#8fd6ff'); sfx('boom'); G.shake = Math.max(G.shake, .3); }
    else pop(x, 1.4, z, 'krek', '#d6f1ff');
  }
  return solid;
}
function cactusStep() { // kaktus menusuk yang menyentuhnya
  for (const f of G.fighters) {
    if (f.cactT > 0) { f.cactT--; continue; } if (f.ko || f.out || f.pos.y > 2.4) continue;
    for (const c of ENV.cacti) { const cx = (c.x1 + c.x2) / 2, cz = (c.z1 + c.z2) / 2, dx = f.pos.x - cx, dz = f.pos.z - cz, d = Math.hypot(dx, dz);
      if (d > 1.0) continue; const dir = new THREE.Vector3(dx || .01, 0, dz).normalize();
      if (applyHit(null, f, 4, dir, 7, 4)) pop(f.pos.x, f.pos.y + 2.6, f.pos.z, 'AUW! KAKTUS', '#7dff9b'); f.cactT = 45; break; }
  }
}
function treeLoot(x, z) { // pohon tumbang atau gosong: 20% menjatuhkan item
  if (Math.random() >= ITEM_T.treeDrop) return; const gy = groundAt(x, z, 20); dropItem(pick(itemPool()), x, gy > -Infinity ? gy : 0, z); pop(x, 2.4, z, 'ADA ITEM!', '#ffffff');
}
function envStep() { // jalan di HP tuan rumah atau main sendiri
  if (!ENV) return;
  if (ENV.cacti) cactusStep();
  for (const T of ENV.trees) {
    if (T.state === 'up') continue; T.t++;
    if (T.state === 'hangus' && T.t >= TPL.bara.treeGone) { treeUnburn(T); T.state = 'hilang'; T.t = 0; T.solid.off = true; pop(T.x, 3, T.z, 'pohon habis terbakar', '#9a7a6a'); treeLoot(T.x, T.z); }
    if (T.state === 'jatuh' && T.t === 28) { // pohon menimpa tanah: damage + pusing 2 detik
      const dx = Math.sin(T.dir), dz = Math.cos(T.dir); G.shake = Math.max(G.shake, .45); sfx('boom');
      for (let k = 1; k <= 6; k++) for (let q = 0; q < 3; q++) G.parts.push(mkPart(T.x + dx * k, .3, T.z + dz * k, '#ffffff', rnd(-2, 2), rnd(1, 3), rnd(-2, 2), 24, .16));
      for (const o of G.fighters) {
        if (o.ko || o.out || o.pos.y > 2.5) continue;
        const rx = o.pos.x - T.x, rz = o.pos.z - T.z, along = rx * dx + rz * dz, side = Math.abs(rx * dz - rz * dx);
        if (along < -.3 || along > 6.6 || side > 1.5) continue;
        const sd = rx * dz - rz * dx >= 0 ? 1 : -1, dir = new THREE.Vector3(dz * sd, 0, -dx * sd);
        if (applyHit(null, o, ENV_T.treeDmg, dir, 3, 2)) { o.hitstun = Math.max(o.hitstun, ENV_T.treeStun); o.vel.x = o.vel.z = 0; pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'KETIMPA POHON!', '#ffd23f'); }
      }
      T.state = 'tumbang'; treeLoot(T.x + dx * 3, T.z + dz * 3);
    }
    if (T.state === 'hisap' && T.t >= 50) { T.state = 'hilang'; T.t = 0; }
    if (T.state === 'hilang' && T.t >= ENV_T.treeBack) { T.state = 'tumbuh'; T.t = 0; }
    if (T.state === 'tumbang' && T.t >= ENV_T.treeBack) { T.state = 'tumbuh'; T.t = 0; }
    if (T.state === 'tumbuh' && T.t >= 60) { T.state = 'up'; T.hp = ENV_T.treeHp; T.solid.off = false; }
  }
  for (const S of ENV.snow) {
    if (S.atkT > 0) S.atkT--;
    if (S.state === 'marah' && --S.t <= 0) { S.state = 'bangun'; S.t = ENV_T.bangun; pop(S.x, S.y + 3.2, S.z, 'BANGUN!', '#ff5a5a'); }
    else if (S.state === 'bangun') {
      let tgt = null, td = 14; for (const o of G.fighters) { if (o.ko || o.out || o.invisT > 0) continue; const d = Math.hypot(o.pos.x - S.x, o.pos.z - S.z); if (d < td) { td = d; tgt = o; } }
      if (tgt) {
        S.yaw = Math.atan2(tgt.pos.x - S.x, tgt.pos.z - S.z);
        if (td > 1.2) snowMove(S, Math.sin(S.yaw) * ENV_T.snowSpd * DT, Math.cos(S.yaw) * ENV_T.snowSpd * DT);
        if (td < 1.6 && S.atkT <= 0 && Math.abs(tgt.pos.y - S.y) < 2) { S.atkT = 55; const dir = new THREE.Vector3(tgt.pos.x - S.x, 0, tgt.pos.z - S.z).normalize(); applyHit(null, tgt, ENV_T.snowDmg, dir, 7, 5); sfx('hit'); }
      }
      if (--S.t <= 0) S.state = 'pulang';
    } else if (S.state === 'pulang') {
      const dx = S.home[0] - S.x, dz = S.home[1] - S.z, d = Math.hypot(dx, dz);
      if (d < .2) { S.state = 'diam'; S.yaw = 0; } else { S.yaw = Math.atan2(dx, dz); snowMove(S, dx / d * Math.min(d, 3 * DT), dz / d * Math.min(d, 3 * DT)); }
    }
  }
  const L = ENV.lake; if (L && L.state === 'air' && --L.t <= 0) { L.state = 'es'; L.hits = 0; pop((L.r.x1 + L.r.x2) / 2, 2, (L.r.z1 + L.r.z2) / 2, 'BEKU LAGI', '#d6f1ff'); }
}
function snowMove(S, mx, mz) { // jangan menembus bangunan yang lebih tinggi
  const blocked = (x, z) => SOLIDS.some((b, i) => i > 0 && !b.off && x > b.x1 - .6 && x < b.x2 + .6 && z > b.z1 - .6 && z < b.z2 + .6 && b.top > S.y + .6);
  if (!blocked(S.x + mx, S.z)) S.x += mx; if (!blocked(S.x, S.z + mz)) S.z += mz;
  const bb = STAGE.bounds; S.x = clamp(S.x, bb.x1 + .5, bb.x2 - .5); S.z = clamp(S.z, bb.z1 + .5, bb.z2 - .5);
  S.y = Math.max(0, groundAt(S.x, S.z, S.y + .6));
}
function envVisual() { // tampilan, jalan di semua HP
  if (!ENV) return;
  for (const T of ENV.trees) {
    const g = T.g; g.rotation.y = T.dir; g.visible = T.state !== 'hilang'; if (T.state !== 'hisap') g.position.set(T.x, 0, T.z);
    if (T.state === 'hisap') { const gt = G.gates[0], gx = T.gx != null ? T.gx : gt ? gt.x : T.x, gz = T.gz != null ? T.gz : gt ? gt.z : T.z, k = Math.min(1, T.t / 50); g.position.set(T.x + (gx - T.x) * k * k, k * 3, T.z + (gz - T.z) * k * k); g.rotation.x = k * 4; g.scale.setScalar(Math.max(.02, 1 - k)); continue; }
    if (T.state === 'up') { g.rotation.x = 0; g.scale.setScalar(1); }
    else if (T.state === 'jatuh') { const k = Math.min(1, T.t / 28); g.rotation.x = k * k * Math.PI / 2; }
    else if (T.state === 'tumbang') { g.rotation.x = Math.PI / 2; g.scale.setScalar(T.t > ENV_T.treeBack - 40 ? Math.max(.05, (ENV_T.treeBack - T.t) / 40) : 1); }
    else if (T.state === 'tumbuh') { g.rotation.x = 0; g.scale.setScalar(Math.max(.05, T.t / 60)); }
  }
  for (const S of ENV.snow) {
    const angry = S.state === 'marah' || S.state === 'bangun';
    S.g.position.set(S.x + (S.state === 'marah' ? Math.sin(G.t * 1.7) * .06 : 0), S.y + (S.state === 'bangun' ? Math.abs(Math.sin(G.t * .3)) * .3 : 0), S.z);
    S.g.rotation.y = S.yaw; S.brow.visible = angry;
    S.mat.emissive.set(S.state === 'marah' ? ((G.t >> 3) % 2 ? '#4a0000' : '#000000') : S.state === 'bangun' ? '#2a0000' : '#000000'); S.eyeM.color.set(angry ? '#ff2a2a' : '#111111');
    S.arms.forEach((a, i) => { const sx = i ? 1 : -1; a.rotation.z = S.state === 'bangun' ? -sx * (.4 + Math.sin(G.t * .4 + i * 3) * .6) : -sx * 1.1; a.rotation.x = S.state === 'bangun' && S.atkT > 40 ? -1.2 : 0; });
    if (S.state === 'marah' && G.t % 6 === 0) G.parts.push(mkPart(S.x + rnd(-.2, .2), S.y + 2.8, S.z + rnd(-.2, .2), '#ff8a8a', 0, 1.5, 0, 18, .1));
  }
  const L = ENV.lake;
  if (L) { L.ice.visible = L.state === 'es'; L.crack.visible = L.state === 'es'; L.crack.material.opacity = Math.min(1, L.hits / ENV_T.lakeHits) * .95; L.water.visible = L.state === 'air'; if (L.state === 'air') { L.waterT.offset.x = (G.t * .002) % 1; L.waterT.offset.y = (G.t * .0013) % 1; } }
}

/* ---- pamungkas arena (lapangan basket yang mengurung lawan) ---- */
let domainGroup = null;
function startDomain(f) {
  const T = ULT_TPL.arena, bb = STAGE.bounds, hw = T.w / 2, hd = T.d / 2;
  const cx = clamp(f.pos.x, bb.x1 + hw + .5, bb.x2 - hw - .5), cz = clamp(f.pos.z, bb.z1 + hd + .5, bb.z2 - hd - .5);
  const D = { x1: cx - hw, x2: cx + hw, z1: cz - hd, z2: cz + hd, y: f.pos.y, t: T.frames, owner: f, trapped: [] };
  for (const o of enemiesOf(f)) if (!o.ko && !o.out && o.pos.x > D.x1 && o.pos.x < D.x2 && o.pos.z > D.z1 && o.pos.z < D.z2) { D.trapped.push(o); pop(o.pos.x, o.pos.y + 2.4, o.pos.z, 'TERKURUNG', '#ffb36b'); }
  const W = .4, top = D.y + 7, bot = D.y - 2;
  D.walls = [ { x1: D.x1 - W, x2: D.x1, z1: D.z1 - W, z2: D.z2 + W, top, bottom: bot }, { x1: D.x2, x2: D.x2 + W, z1: D.z1 - W, z2: D.z2 + W, top, bottom: bot },
    { x1: D.x1, x2: D.x2, z1: D.z1 - W, z2: D.z1, top, bottom: bot }, { x1: D.x1, x2: D.x2, z1: D.z2, z2: D.z2 + W, top, bottom: bot } ];
  G.domain = D; buildDomainMesh(D, f.d.pamungkas.warna); sfx('boom'); G.shake = .4;
}
function palmMerge(parts) { // gabung banyak potongan jadi satu geometri berindeks (posisi + normal) supaya hemat draw call
  let nv = 0, ni = 0; const gs = parts.map(([g0, m]) => { const g = g0.clone(); g.applyMatrix4(m); if (!g.attributes.normal) g.computeVertexNormals(); nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; return g; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = new Uint32Array(ni); let o = 0, k = 0;
  for (const g of gs) { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
    if (g.index) { const I = g.index.array; for (let i = 0; i < I.length; i++) idx[k++] = I[i] + o; } else for (let i = 0; i < c; i++) idx[k++] = i + o; o += c; g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setIndex(new THREE.BufferAttribute(idx, 1)); out.computeBoundingSphere(); return out; }
function palmM(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, order) { const o = new THREE.Object3D(); if (order) o.rotation.order = order; o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix(); return o.matrix.clone(); }
function palmGeos() { // potongan monster sawit yang diam digabung per bahan; dibuat sekali, dipakai semua monster
  if (palmGeos.c) return palmGeos.c;
  const ringG = new THREE.TorusGeometry(.3, .035, 4, 10).rotateX(Math.PI / 2), thornG = new THREE.ConeGeometry(.045, .22, 5).rotateZ(-Math.PI / 2).translate(.11, 0, 0), toothG = new THREE.ConeGeometry(.026, .075, 4), clawG = new THREE.ConeGeometry(.035, .22, 5);
  const leafG = (() => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.18, .3); sh.lineTo(.1, .42); sh.lineTo(.26, .75); sh.lineTo(.14, .88); sh.lineTo(.22, 1.2); sh.lineTo(.08, 1.75); sh.lineTo(-.06, 1.2); sh.lineTo(0, .9); sh.lineTo(-.14, .62); sh.lineTo(-.05, .4); sh.lineTo(-.16, .22); sh.lineTo(0, 0); return new THREE.ShapeGeometry(sh); })(); // pelepah bergerigi
  const browG = new THREE.BoxGeometry(.24, .06, .07), socketG = new THREE.CircleGeometry(.11, 10), eyeG = new THREE.SphereGeometry(.07, 8, 6), glowG = new THREE.SphereGeometry(.13, 8, 6), slitG = new THREE.BoxGeometry(.018, .085, .02), fruitG = new THREE.SphereGeometry(.09, 6, 4);
  const ring = [], bone = [], leafA = [], leafB = [], fruit = [], black = [], eye = [], glow = [], claws = [];
  for (let i = 0; i < 6; i++) ring.push([ringG, palmM(0, .4 + i * .45, 0, 0, 0, 0, 1 - i * .04)]);
  for (const sx of [-1, 1]) ring.push([browG, palmM(sx * .12, 2.35, .31, 0, sx * .3, sx * -.62, 1.06)]); // alis tebal
  for (let lv = 0; lv < 3; lv++) for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4 + lv * .6, y = .55 + lv * .6; bone.push([thornG, palmM(Math.sin(a) * (.34 - y * .03), y, Math.cos(a) * (.34 - y * .03), 0, a - Math.PI / 2, .35)]); } // duri batang
  for (let k = 0; k < 5; k++) bone.push([toothG, palmM(-.12 + k * .06, 2.065, .33, 0, 0, Math.PI)]);
  for (let k = 0; k < 4; k++) bone.push([toothG, palmM(-.09 + k * .06, 1.975, .33)]);
  for (let i = 0; i < 9; i++) { const o = new THREE.Object3D(), lf = new THREE.Object3D(); o.position.y = 3; o.rotation.y = i / 9 * Math.PI * 2; lf.rotation.x = -1.05 - (i % 3) * .14; o.add(lf); o.updateMatrixWorld(true); (i % 2 ? leafA : leafB).push([leafG, lf.matrixWorld.clone()]); }
  for (let i = 0; i < 5; i++) fruit.push([fruitG, palmM(Math.cos(i * 1.3) * .2, 2.85, Math.sin(i * 1.3) * .2)]);
  for (const sx of [-1, 1]) { black.push([socketG, palmM(sx * .125, 2.26, .292, -.1, sx * .35, sx * -.35, 1.15, .8, 1)]); black.push([slitG, palmM(sx * .125, 2.255, .34)]);
    eye.push([eyeG, palmM(sx * .125, 2.255, .3, 0, 0, sx * -.35, 1.2, .62, .55)]); glow.push([glowG, palmM(sx * .125, 2.255, .3, 0, 0, 0, 1.3, .8, .5)]); }
  for (let k = 0; k < 3; k++) claws.push([clawG, palmM(.08 + (k - 1) * .09, 1.78, 0, 0, 0, (k - 1) * -.45)]);
  palmGeos.c = { ring: palmMerge(ring), bone: palmMerge(bone), leafA: palmMerge(leafA), leafB: palmMerge(leafB), fruit: palmMerge(fruit), black: palmMerge(black), eye: palmMerge(eye), glow: palmMerge(glow), claws: palmMerge(claws), leaf: leafG };
  return palmGeos.c; }
function palmMonsterMesh() { // monster pohon sawit garang: batang gelap berduri, mata merah menyala, alis tajam, mulut bertaring, tangan pelepah bercakar (potongan digabung: ~15 draw call per monster)
  const g = new THREE.Group(), trunkM = pm('pmTrunk2', () => toon('#4a3220')), ringM = pm('pmRing2', () => toon('#2a1a0e')), leafM = pm('pmLeaf2', () => toon('#236b2c', { side: THREE.DoubleSide })), leafD = pm('pmLeafD2', () => toon('#174f20', { side: THREE.DoubleSide })), fruitM = pm('sawitFr', () => toon('#a8321a', { emissive: '#2a0804' }));
  const blackM = pm('pmBlack', () => new THREE.MeshBasicMaterial({ color: '#0a0503' })), eyeM = pm('pmEyeRed', () => new THREE.MeshBasicMaterial({ color: '#ff3318' })), glowM = pm('pmEyeGlow', () => new THREE.MeshBasicMaterial({ color: '#ff5a2a', transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending })), boneM = pm('pmBone', () => toon('#e8dcc0')), mouthM = pm('pmMouth2', () => new THREE.MeshBasicMaterial({ color: '#3a0606' }));
  const P = palmGeos(), body = new THREE.Group(); g.add(body); g.userData.body = body;
  const trunk = withOutline(new THREE.Mesh(geo('pmTrunkG', () => new THREE.CylinderGeometry(.26, .36, 3, 10)), trunkM), 1.04); trunk.position.y = 1.5; body.add(trunk);
  for (const [gg, mm] of [[P.ring, ringM], [P.bone, boneM], [P.leafA, leafM], [P.leafB, leafD], [P.fruit, fruitM], [P.black, blackM], [P.eye, eyeM], [P.glow, glowM]]) body.add(new THREE.Mesh(gg, mm));
  const mouth = new THREE.Mesh(geo('pmMouthG', () => new THREE.BoxGeometry(.3, .15, .04)), mouthM); mouth.position.set(0, 2.02, .305); body.add(mouth); // mulut terbuka bertaring
  g.userData.arms = []; for (const sx of [-1, 1]) { const arm = new THREE.Group(); arm.position.set(sx * .3, 1.9, 0); const lf = new THREE.Mesh(P.leaf, leafM); lf.scale.setScalar(.9); lf.rotation.z = sx * -2.2; lf.add(new THREE.Mesh(P.claws, boneM)); arm.add(lf); // cakar di ujung pelepah
    body.add(arm); g.userData.arms.push(arm); }
  return g; }
function openKebun(f) { // pamungkas Dr. Wo: arena dikelilingi monster pohon sawit; lawan di pinggir digebuk masuk lagi
  const T = ULT_TPL.kebun, x = f.pos.x, z = f.pos.z, gy0 = groundAt(x, z, f.pos.y + 2), y = gy0 > -Infinity ? gy0 : f.pos.y;
  const K = { id: ++G.uid, owner: f, x, z, y, t: T.frames, R: T.R, trees: [], hitAt: new Map(), inside: new Set(enemiesOf(f).filter(o => !o.ko && !o.out && Math.hypot(o.pos.x - x, o.pos.z - z) < T.R).map(o => o.slot)) };
  for (let i = 0; i < T.n; i++) { const a = i / T.n * Math.PI * 2, tx = x + Math.sin(a) * T.R, tz = z + Math.cos(a) * T.R, tg = groundAt(tx, tz, y + 3), m = palmMonsterMesh(); m.position.set(tx, (tg > -Infinity ? tg : y) - 3, tz); m.rotation.y = a + Math.PI; fxGroup.add(m); K.trees.push({ m, a, x: tx, z: tz, y: tg > -Infinity ? tg : y, smack: 0, ph: rnd(0, 6.28) }); }
  const soil = new THREE.Mesh(geo('kebunSoil', () => new THREE.RingGeometry(.86, 1.06, 48).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: '#4a3018', transparent: true, opacity: .55, depthWrite: false })); soil.scale.setScalar(T.R); soil.position.set(x, y + .04, z); fxGroup.add(soil); K.soil = soil;
  (G.kebuns || (G.kebuns = [])).push(K); sfx('ult'); G.shake = Math.max(G.shake, .35); G.banner = { text: 'DOMAIN SAWIT EXPANSION!', t: 90 };
}
function kebunBounce(p) { // bola dan proyektil memantul kalau kena batang monster sawit; kalau pas di sela antar monster, lolos
  if (!G.kebuns || !G.kebuns.length) return false; const T = ULT_TPL.kebun;
  for (const K of G.kebuns) { if (K.t <= 20 || T.frames - K.t < 20) continue; const dy = p.pos.y - K.y; if (dy < -.3 || dy > 3.6) continue;
    const d = Math.hypot(p.pos.x - K.x, p.pos.z - K.z); if (Math.abs(d - K.R) > 1.2) continue;
    const cr = .36 + (p.r || .3) * .6;
    for (const tr of K.trees) { const nx = p.pos.x - tr.x, nz = p.pos.z - tr.z, q = Math.hypot(nx, nz); if (q >= cr) continue;
      const ux = q > .001 ? nx / q : (K.x - tr.x) / K.R, uz = q > .001 ? nz / q : (K.z - tr.z) / K.R, vn = p.vel.x * ux + p.vel.z * uz;
      if (vn < 0) { p.vel.x -= 2 * vn * ux; p.vel.z -= 2 * vn * uz; }
      p.pos.x = tr.x + ux * (cr + .02); p.pos.z = tr.z + uz * (cr + .02); if (p.hitAt) p.hitAt.clear(); tr.smack = 12; spark(p.pos.x, p.pos.y, p.pos.z, '#7dff9b', 2); if ((K.sfxAt ?? -99) < G.t - 6) { K.sfxAt = G.t; sfx('block'); } // suara pantul dibatasi supaya tidak menumpuk
      if (p.mesh && p.vel.lengthSq() > .01) p.mesh.rotation.y = Math.atan2(p.vel.x, p.vel.z); return true; } }
  return false; }
function rusuhStep() { // bahaya Arena Rusuh, bergantian tiap 30 detik: lantai panas, angin kencang, hujan batu
  const H = G.hz, T = RUSUH_T; if (!H || G.over || G.net === 'client') return;
  if (!H.kind && --H.next <= 0) { H.kind = ['panas', 'angin', 'batu'][H.n++ % 3]; H.t = T.hzDur; H.dir = Math.random() < .5 ? -1 : 1;
    G.banner = { text: H.kind === 'panas' ? 'LANTAI PANAS!' : H.kind === 'angin' ? 'ANGIN KENCANG ' + (H.dir > 0 ? '→' : '←') : 'HUJAN BATU!', t: 80 }; sfx('big');
    if (H.kind === 'panas') { H.zones = []; const spots = [[-7, 2.8], [7, 2.8], [0, 5.3], [rnd(-11, -3), 0], [rnd(3, 11), 0]]; for (const [x, y] of spots.sort(() => Math.random() - .5).slice(0, 3)) { const r = 1.6; H.zones.push({ x, y, r }); addFire(x, 0, y, r, T.hzDur, null); } } }
  if (!H.kind) return;
  if (H.kind === 'panas' && G.t % 60 === 0) for (const o of G.fighters) { if (o.ko || o.out || o.sucked) continue; if (H.zones.some(zn => Math.abs(o.pos.x - zn.x) < zn.r && Math.abs(o.pos.y - zn.y) < .6)) applyHit(null, o, T.fireDmg, new THREE.Vector3(0, 0, 0), 0, 0, { fixed: true, soft: true }); }
  if (H.kind === 'angin') { for (const o of G.fighters) { if (o.ko || o.out || o.sucked || o.palmPin) continue; o.pos.x += H.dir * T.windSpd * DT; } if (G.t % 2 === 0) G.parts.push(mkPart(H.dir > 0 ? -12.5 : 12.5, rnd(.3, 7), rnd(-1, 1.5), '#e6f2ff', H.dir * rnd(14, 20), 0, 0, 40, .08)); }
  if (H.kind === 'batu' && H.t % T.rockEvery === 0 && H.t > T.rockWarn) { const x = rnd(-12, 12), gy = groundAt(x, 0, 9); const y = gy > -Infinity ? gy : 0; const m = new THREE.Mesh(geo('hzRock', () => new THREE.DodecahedronGeometry(.55, 0)), pm('hzRockM', () => toon('#6b5a4a'))); m.position.set(x, y + 14, 0); fxGroup.add(m); H.rocks.push({ x, y, t: T.rockWarn, m }); ring(x, y + .05, 0, T.rockR, '#ff5a3a'); }
  for (const r of H.rocks) { r.t--; r.m.position.y = r.y + 14 * Math.max(0, r.t / T.rockWarn); r.m.rotation.x += .2; r.m.rotation.z += .15;
    if (r.t <= 0) { fxGroup.remove(r.m); r.dead = true; ring(r.x, r.y + .05, 0, T.rockR, '#ffb36b'); spark(r.x, r.y + .4, 0, '#c8a070', 16); sfx('boom'); G.shake = Math.max(G.shake, .2);
      for (const o of G.fighters) { if (o.ko || o.out || o.sucked) continue; if (Math.abs(o.pos.x - r.x) < T.rockR && o.pos.y - r.y < 2.2 && o.pos.y >= r.y - .3) applyHit(null, o, T.rockDmg, new THREE.Vector3(Math.sign(o.pos.x - r.x) || 1, 0, 0), 5, 6, { fixed: true }); } } }
  H.rocks = H.rocks.filter(r => !r.dead);
  if (--H.t <= 0) { H.kind = null; H.next = T.hzEvery - T.hzDur; H.zones = []; }
}
const PALM_SHOUT = ['Heeeeyy!!!!', 'Antek-Antek', 'Antek Asing!']; // teriakan monster sawit waktu menggebuk (dari cyo)
const PALM_BONUS = { hp: 30, max: 4, R: 1.9, every: 60, dmg: 15, kb: 5, kbV: 3, burn: 360, gone: 120 }; // monster sawit yang dapat kill: tinggal di map; api 6 detik = gosong
function palmShout(tr) { if ((tr.shoutAt ?? -999) > G.t - 18) return; tr.shoutAt = G.t; pop(tr.x + rnd(-.3, .3), tr.y + 3.9, tr.z, pick(PALM_SHOUT), pick(['#ffdd55', '#ff7a5a', '#9dff7a'])); }
function palmKillCheck(tr, o, ko0) { if (!ko0 && o.ko && !tr.kill) { tr.kill = true; pop(tr.x, tr.y + 4.6, tr.z, 'MONSTER SAWIT DAPAT KILL!', '#ff5a5a'); } }
function palmBonusAdd(tr, f, K) { // domain lepas: monster yang dapat kill jadi unit bonus permanen tim Dr. Wo
  tr.owner = f; tr.team = f.team; tr.hp = PALM_BONUS.hp; tr.hitAt = new Map(); tr.K = null; tr.m.position.y = tr.y; (G.palmBonus || (G.palmBonus = [])).push(tr);
  pop(tr.x, tr.y + 4.2, tr.z, 'MONSTER SAWIT TINGGAL!', '#7dff9b'); spark(tr.x, tr.y + 1.5, tr.z, '#7dff9b', 10);
  const mine = G.palmBonus.filter(q => q.owner === f && !q.dead); while (mine.length > PALM_BONUS.max) palmRemove(mine.shift()); }
function palmRemove(tr) { if (tr.dead) return; tr.dead = true; fxGroup.remove(tr.m); if (tr.burnFx) { fxGroup.remove(tr.burnFx); tr.burnFx = null; } spark(tr.x, tr.y + 1.5, tr.z, '#6a5a3a', 10);
  if (G.kebuns) for (const K of G.kebuns) { const i = K.trees.indexOf(tr); if (i >= 0) K.trees.splice(i, 1); }
  for (const o of G.fighters) if (o.palmPin && o.palmPin.tr === tr) palmPinEnd(o); }
function palmChar(tr) { // kena api 6 detik: gosong hitam, terbakar sebentar, lalu hilang
  tr.charT = 0; tr.m.traverse(o => { if (o.isMesh && o.material && o.material !== OUTLINE) o.material = BURNT_M(); });
  const fg = new THREE.Group(); for (let i = 0; i < 6; i++) { const sp = flameSprite(); sp.userData = { y: .6 + i * .5, x: rnd(-.5, .5), z: rnd(-.5, .5), ph: rnd(0, 6.28), h: rnd(1, 1.6) }; fg.add(sp); } fg.position.set(tr.x, tr.y, tr.z); fxGroup.add(fg); tr.burnFx = fg;
  pop(tr.x, tr.y + 4.2, tr.z, 'MONSTER SAWIT GOSONG!', '#ff7a2a'); }
function palmAnim(tr) { const b = tr.m.userData.body; if (tr.smack > 0) tr.smack--; b.rotation.x = tr.smack > 0 ? Math.sin(tr.smack / 12 * Math.PI) * .55 : Math.sin(G.t * .05 + tr.ph) * .05; for (const arm of tr.m.userData.arms) arm.rotation.x = tr.smack > 0 ? -1.2 * Math.sin(tr.smack / 12 * Math.PI) : Math.sin(G.t * .08 + tr.ph) * .15; }
function updatePalms() { // semua monster sawit (di domain dan yang tinggal): bisa gosong kena api, bisa tersedot Gerbang Langit; yang tinggal ikut menggebuk lawan
  const list = []; if (G.kebuns) for (const K of G.kebuns) if (K.t > 20 && ULT_TPL.kebun.frames - K.t >= 20 && K.owner) for (const tr of K.trees) { tr.team = K.owner.team; list.push(tr); }
  if (G.palmBonus) { for (const tr of G.palmBonus) if (!tr.dead) { palmAnim(tr); list.push(tr); } G.palmBonus = G.palmBonus.filter(tr => !tr.dead); }
  const host = G.net !== 'client', GT = ULT_TPL.gerbang;
  for (const tr of list) { if (tr.dead) continue;
    if (tr.burnFx) for (const sp of tr.burnFx.children) { const u = sp.userData, fl = .8 + .3 * Math.sin(G.t * .35 + u.ph); sp.position.set(u.x, u.y + u.h * fl / 2, u.z); sp.scale.set(u.h * .6, u.h * fl, 1); }
    if (tr.charT !== undefined) { if (host && ++tr.charT >= PALM_BONUS.gone) { pop(tr.x, tr.y + 3, tr.z, 'monster sawit habis terbakar', '#9a7a6a'); palmRemove(tr); } continue; }
    if (!host) continue;
    if ((G.t + (tr.ph * 10 | 0)) % 10 === 0 && G.fires && G.fires.length && G.fires.some(F => !F.dead && Math.abs(F.y - tr.y) < 1.5 && Math.hypot(F.x - tr.x, F.z - tr.z) < F.r + .7) && (tr.fireT = (tr.fireT || 0) + 10) >= PALM_BONUS.burn) { palmChar(tr); continue; } // cek api tiap 10 frame saja
    let gone = false; for (const g of G.gates) { if (g.pre > 0 || g.dead || !g.owner || g.owner.team === tr.team) continue; const dx = g.x - tr.x, dz = g.z - tr.z, d = Math.hypot(dx, dz); if (d > GT.R) continue;
      const st = Math.min(d, GT.strong * .8 * (1 - d / GT.R * .4) * DT); tr.x += dx / (d || 1) * st; tr.z += dz / (d || 1) * st; tr.m.position.x = tr.x; tr.m.position.z = tr.z; tr.m.rotation.z = Math.sin(G.t * .4) * .15; // dicabut dan tersedot gerbang
      if (d < GT.capR + .4) { pop(g.x, g.y + 2, g.z, 'TERHISAP!', '#ffe58a'); palmRemove(tr); gone = true; break; } }
    if (gone || !tr.owner || tr.K !== null) continue;
    for (const o of G.fighters) { if (o.ko || o.out || o.sucked || o.team === tr.team || Math.abs(o.pos.y - tr.y) > 2.5) continue; const dx = o.pos.x - tr.x, dz = o.pos.z - tr.z, d = Math.hypot(dx, dz); if (d > PALM_BONUS.R) continue; // monster yang tinggal menggebuk lawan yang mendekat
      if ((tr.hitAt.get(o) ?? -999) > G.t - PALM_BONUS.every || !palmDmgOk(o)) continue; tr.hitAt.set(o, G.t); o.palmDmgAt = G.t; tr.smack = 12; const ko0 = o.ko;
      applyHit(tr.owner.out ? null : tr.owner, o, PALM_BONUS.dmg, new THREE.Vector3(dx / (d || 1), 0, dz / (d || 1)), PALM_BONUS.kb, PALM_BONUS.kbV, { fixed: true }); palmShout(tr); sfx('hit'); pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'DIGEBUK SAWIT!', '#7dff9b'); } }
}
function palmDmgOk(o) { return (o.palmDmgAt ?? -999) <= G.t - 60; } // gebukan monster sawit (domain, nyangkut, monster permanen): 15 damage paling sering sekali per detik untuk tiap lawan
function kebunEscaper(o) { // yang bisa keluar dari Domain Sawit (pilihan cyo): Gelombang Air Aqua, flicker Tameng Merpati Sadara, Wujud Peri Ruciken (terbang), pindah ke Bola Kunang Lintang
  return !!((o.act && o.act.j && o.act.j.jenis === 'ombak' && o.act.beam) || o.fairyT > 0 || (o.flickAt !== undefined && G.t - o.flickAt < 6)); }
function updateKebuns() {
  if (!G.kebuns || !G.kebuns.length) return; const T = ULT_TPL.kebun;
  for (const K of G.kebuns) { K.t--; const f = K.owner, rise = Math.min(1, (T.frames - K.t) / 20), sink = Math.min(1, K.t / 20);
    for (const tr of K.trees) { tr.m.position.y = tr.y - 3 * (1 - (tr.kill ? rise : Math.min(rise, sink))); const b = tr.m.userData.body; if (tr.smack > 0) tr.smack--; b.rotation.x = tr.smack > 0 ? Math.sin(tr.smack / 12 * Math.PI) * .55 : Math.sin(G.t * .05 + tr.ph) * .05; for (const arm of tr.m.userData.arms) arm.rotation.x = tr.smack > 0 ? -1.2 * Math.sin(tr.smack / 12 * Math.PI) : Math.sin(G.t * .08 + tr.ph) * .15; }
    if (K.t > 0 && rise >= 1 && f && !f.out && G.net !== 'client') for (const o of G.fighters) { if ((o.ko || o.out) && o.palmPin) palmPinEnd(o); if (o.ko || o.out || o.sucked || o.team === f.team) continue;
      if (o.palmPin && o.palmPin.K === K) { const pp = o.palmPin; if (--pp.t <= 0) { palmPinEnd(o); continue; } // nyangkut di monster sawit: ditahan tali, kalau dipentalkan ditarik balik
        pp.cyc = (pp.cyc || 0) + 1; const hitNow = pp.cyc >= 12 && palmDmgOk(o); if (hitNow) pp.last = pp.cyc;
        const ph = pp.last == null ? -1 : pp.cyc - pp.last, jl = Math.hypot(pp.x - pp.tr.x, pp.z - pp.tr.z) || 1, jx = (pp.x - pp.tr.x) / jl, jz = (pp.z - pp.tr.z) / jl; // dipentalkan monster, ditarik tali, siap dipentalkan lagi: satu putaran 0,4 detik
        if (hitNow) { o.palmDmgAt = G.t; pp.tr.smack = 12; const ko0 = o.ko; applyHit(f, o, T.pinDmg, new THREE.Vector3(jx, 0, jz), 0, 0, { fixed: true }); palmShout(pp.tr); palmKillCheck(pp.tr, o, ko0); /* 3 gebukan x 15 = 45 dalam 3 detik */ sfx('hit'); pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'DIGEBUK SAWIT!', '#7dff9b'); }
        const out = ph < 0 ? 0 : ph < 7 ? Math.sin(ph / 7 * Math.PI / 2) : ph < 20 ? 1 - (ph - 7) / 13 : 0;
        o.pos.x = pp.x + jx * out * 1.1; o.pos.z = pp.z + jz * out * 1.1; const pg = groundAt(o.pos.x, o.pos.z, o.pos.y + 1.5); if (pg > -Infinity) o.pos.y = pg + out * .35; o.vel.set(0, 0, 0); o.hitstun = Math.max(o.hitstun, 2); o.act = null; palmPinRope(o);
        continue; }
      if (o.ping) { if (o.ping.t-- > 0 && !o.palmPin) { o.pos.x += o.ping.x * DT; o.pos.z += o.ping.z * DT; o.vel.x = o.vel.z = 0; } else o.ping = null; } // pingpong: meluncur lurus antara Dr. Wo dan pagar sawit
      const dx = o.pos.x - K.x, dz = o.pos.z - K.z, d = Math.hypot(dx, dz); let inn = K.inside.has(o.slot); if (Math.abs(o.pos.y - K.y) > 4 && !(inn && o.fairyT > 0)) continue;
      if (inn && kebunEscaper(o)) { if (d > K.R + .3) { K.inside.delete(o.slot); inn = false; pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'LOLOS DARI DOMAIN!', '#9fe8ff'); } continue; } // jurus yang bisa lolos dari Domain Sawit
      if (inn ? d > K.R - .9 : d < K.R + .7 && d > K.R - 1.5) { // terkurung di dalam: digebuk masuk lagi; dari luar: ditolak keluar
        const dir = new THREE.Vector3(inn ? -dx : dx, 0, inn ? -dz : dz).normalize(); if (inn && d > K.R + .3) { o.pos.x = K.x + dx / d * (K.R - .5); o.pos.z = K.z + dz / d * (K.R - .5); }
        const pingOn = inn && f.jogetT > 0 && Math.hypot(f.pos.x - K.x, f.pos.z - K.z) < K.R, ping = pingOn; // selama Ok Gas, pagar sawit memantulkan balik lebih sering // pingpong dengan Ok Gas: makin dekat Dr. Wo ke pagar, makin sering
        if ((K.hitAt.get(o) ?? -999) > G.t - (ping ? T.pingEvery : T.every)) continue; K.hitAt.set(o, G.t);
        let best = null, bd = 1e9; for (const tr of K.trees) { const q = Math.hypot(tr.x - o.pos.x, tr.z - o.pos.z); if (q < bd) { bd = q; best = tr; } } if (best) best.smack = 12;
        const canDmg = palmDmgOk(o); // gebukan monster: 15 damage paling sering 1 kali per detik; pantulan pingpong di antaranya tanpa damage
        if (!canDmg) { if (pingOn && o.ping) { o.ping = { x: dir.x * T.pingSpeed, z: dir.z * T.pingSpeed, t: 60 }; o.vel.set(0, 0, 0); } else { o.vel.x = dir.x * T.kb; o.vel.z = dir.z * T.kb; } continue; } o.palmDmgAt = G.t;
        const ko0 = o.ko; applyHit(f, o, T.dmg, dir, T.kb, T.kbV, { fixed: true }); if (best) { palmShout(best); palmKillCheck(best, o, ko0); } if (o.jogetT > 0 || o.stoneT > 0) { o.vel.x = dir.x * T.kb; o.vel.z = dir.z * T.kb; } if (pingOn && o.ping) { o.ping = { x: dir.x * T.pingSpeed, z: dir.z * T.pingSpeed, t: 60 }; o.vel.set(0, 0, 0); } /* yang sedang meluncur dipantulkan balik lurus ke Dr. Wo */ sfx('hit'); pop(o.pos.x, o.pos.y + 2.6, o.pos.z, inn ? 'DIGEBUK SAWIT!' : 'DITOLAK SAWIT!', '#7dff9b'); } }
    if (K.t <= 0) { for (const o of G.fighters) { if (o.palmPin && o.palmPin.K === K) palmPinEnd(o); o.ping = null; } for (const tr of K.trees) { if (tr.kill && !tr.dead && f && !f.out) palmBonusAdd(tr, f, K); else { fxGroup.remove(tr.m); if (tr.burnFx) fxGroup.remove(tr.burnFx); } } fxGroup.remove(K.soil); K.dead = true; } }
  G.kebuns = G.kebuns.filter(K => !K.dead);
}
function endDomain() { if (G) G.domain = null; if (domainGroup) { scene.remove(domainGroup); domainGroup.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); }); domainGroup = null; } }
function buildDomainMesh(D, col) {
  if (domainGroup) { scene.remove(domainGroup); domainGroup = null; }
  const g = new THREE.Group(), w = D.x2 - D.x1, d = D.z2 - D.z1;
  const floorT = canvasTex('court' + w + 'x' + d, 512, Math.round(512 * d / w), (c, W, H) => {
    c.fillStyle = '#d98b45'; c.fillRect(0, 0, W, H); c.globalAlpha = .18; c.fillStyle = '#7a3f12'; for (let x = 0; x < W; x += 24) c.fillRect(x, 0, 2, H); c.globalAlpha = 1;
    c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12); c.beginPath(); c.moveTo(W / 2, 6); c.lineTo(W / 2, H - 6); c.stroke();
    c.beginPath(); c.arc(W / 2, H / 2, H * .16, 0, 7); c.stroke();
    for (const s2 of [0, 1]) { const x0 = s2 ? W - 6 : 6, dir = s2 ? -1 : 1; c.strokeRect(s2 ? W - 6 - W * .17 : 6, H * .32, W * .17, H * .36); c.beginPath(); c.arc(x0, H / 2, H * .42, -Math.PI / 2, Math.PI / 2, s2 === 1); c.stroke(); }
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: floorT, transparent: true, opacity: .92, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.set((D.x1 + D.x2) / 2, D.y + .03, (D.z1 + D.z2) / 2); g.add(floor);
  const wm = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const em = new THREE.MeshBasicMaterial({ color: col });
  for (const [x, z, ww, ry] of [[(D.x1 + D.x2) / 2, D.z1, w, 0], [(D.x1 + D.x2) / 2, D.z2, w, 0], [D.x1, (D.z1 + D.z2) / 2, d, Math.PI / 2], [D.x2, (D.z1 + D.z2) / 2, d, Math.PI / 2]]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(ww, 4), wm); wall.position.set(x, D.y + 2, z); wall.rotation.y = ry; g.add(wall);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(ww, .08, .08), em); rim.position.set(x, D.y + 4, z); rim.rotation.y = ry; g.add(rim);
  }
  for (const s2 of [-1, 1]) { // ring basket di kedua ujung
    const hx = s2 < 0 ? D.x1 + .3 : D.x2 - .3, hz = (D.z1 + D.z2) / 2;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 3.2, 8), toon('#555b66')); pole.position.set(hx, D.y + 1.6, hz); g.add(pole);
    const board = new THREE.Mesh(new THREE.BoxGeometry(.08, 1, 1.5), toon('#ffffff')); board.position.set(hx, D.y + 3.4, hz); g.add(board);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(.32, .04, 6, 16), toon('#ff5a1f')); hoop.rotation.x = Math.PI / 2; hoop.position.set(hx - s2 * .4, D.y + 3.05, hz); g.add(hoop);
  }
  domainGroup = g; scene.add(g);
}
function updateDomain() {
  const D = G.domain; if (!D) return;
  if (G.net !== 'client') {
    if (--D.t <= 0 || D.owner.out) { endDomain(); return; }
    for (const o of D.trapped) { // lawan yang terkurung tidak bisa keluar
      if (o.out || o.ko) continue; const R = .45;
      if (o.pos.x < D.x1 + R) { o.pos.x = D.x1 + R; o.vel.x = Math.max(0, o.vel.x); } if (o.pos.x > D.x2 - R) { o.pos.x = D.x2 - R; o.vel.x = Math.min(0, o.vel.x); }
      if (o.pos.z < D.z1 + R) { o.pos.z = D.z1 + R; o.vel.z = Math.max(0, o.vel.z); } if (o.pos.z > D.z2 - R) { o.pos.z = D.z2 - R; o.vel.z = Math.min(0, o.vel.z); }
    }
  }
  if (domainGroup) domainGroup.children.forEach((m, i) => { if (m.material && m.material.blending === THREE.AdditiveBlending) m.material.opacity = .16 + Math.sin(G.t * .15 + i) * .06; });
}
function inDomain(x, z) { const D = G.domain; return D && x > D.x1 && x < D.x2 && z > D.z1 && z < D.z2; }

/* ---- proyektil ---- */
const PGEO = {};
function initPGeo() {
  const ext = (pts, depth = .35) => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }).center(); };
  PGEO.energi = new THREE.SphereGeometry(1, 16, 12);
  PGEO.kardus = new THREE.BoxGeometry(1.6, 1.2, 1.2);
  PGEO.bola = new THREE.SphereGeometry(.8, 14, 10);
  PGEO.basket = new THREE.SphereGeometry(1, 18, 12);
  PGEO.kait = new THREE.TorusGeometry(.7, .16, 6, 14, Math.PI * 1.3);
  PGEO.bintang = ext([...Array(10)].map((_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? .45 : 1; return [Math.cos(a) * rr, -Math.sin(a) * rr]; }));
  PGEO.daun = new THREE.SphereGeometry(1, 12, 8);
  PGEO.api = new THREE.ConeGeometry(.8, 1.8, 10);
  PGEO.es = new THREE.OctahedronGeometry(1);
  PGEO.hati = (() => { const s = new THREE.Shape(); s.moveTo(0, -.8); s.bezierCurveTo(-1.4, .2, -.5, 1.2, 0, .4); s.bezierCurveTo(.5, 1.2, 1.4, .2, 0, -.8); return new THREE.ExtrudeGeometry(s, { depth: .4, bevelEnabled: false }).center(); })();
  PGEO.petir = ext([[-.3, 1], [.5, .2], [0, .1], [.3, -1], [-.5, 0], [0, -.1]]);
}
const projMatCache = new Map();
function pm(key, make) { if (!projMatCache.has(key)) projMatCache.set(key, make()); return projMatCache.get(key); }
function trainMesh(shape, col) { // lokomotif uap kecil dan sinkansen (kepala lancip + gerbong), menghadap +z
  const g = new THREE.Group();
  if (shape === 'krlHead' || shape === 'krlCar') { // KRL: gerbong putih perak dengan garis merah dan kuning, jendela gelap, pantograf di atap
    const body = pm('krlBody', () => toon('#eef1f4')), win = pm('krlWin', () => toon('#1c2a3a', { emissive: '#0a1420' })), red = pm('krlRed', () => toon('#d62828')), yel = pm('krlYel', () => toon('#ffcc33')), dark = pm('krlDark', () => toon('#2b2f36')), steel = pm('krlSteel', () => toon('#9aa3ad'));
    const b = withOutline(new THREE.Mesh(geo('krlBox', () => new THREE.BoxGeometry(1.3, 1.35, 3)), body), 1.02); b.position.y = .42; g.add(b);
    for (const x of [-.655, .655]) { const w = new THREE.Mesh(geo('krlWinS', () => new THREE.BoxGeometry(.02, .42, 2.6)), win); w.position.set(x, .7, 0); g.add(w); const r = new THREE.Mesh(geo('krlStripe', () => new THREE.BoxGeometry(.02, .12, 3)), red); r.position.set(x, .3, 0); g.add(r); const y = new THREE.Mesh(geo('krlStripe2', () => new THREE.BoxGeometry(.02, .05, 3)), yel); y.position.set(x, .2, 0); g.add(y);
      for (const z of [-.75, .75]) { const d = new THREE.Mesh(geo('krlDoor', () => new THREE.BoxGeometry(.025, .95, .5)), steel); d.position.set(x * 1.002, .35, z); g.add(d); } }
    const roof = new THREE.Mesh(geo('krlRoof', () => new THREE.BoxGeometry(1.2, .1, 2.9)), steel); roof.position.y = 1.14; g.add(roof);
    for (const z of [-1.05, 1.05]) for (const x of [-.45, .45]) { const wh = new THREE.Mesh(geo('krlWheel', () => new THREE.CylinderGeometry(.2, .2, .12, 12).rotateZ(Math.PI / 2)), dark); wh.position.set(x, -.33, z); g.add(wh); }
    if (shape === 'krlHead') { const fw = new THREE.Mesh(geo('krlFront', () => new THREE.BoxGeometry(1.1, .5, .02)), win); fw.position.set(0, .72, 1.51); g.add(fw); const fr = new THREE.Mesh(geo('krlFrontR', () => new THREE.BoxGeometry(1.3, .14, .03)), red); fr.position.set(0, .3, 1.51); g.add(fr);
      for (const x of [-.45, .45]) { const l = new THREE.Mesh(geo('krlLamp', () => new THREE.CylinderGeometry(.07, .07, .04, 10).rotateX(Math.PI / 2)), pm('krlLampM', () => toon('#fff6b0', { emissive: '#ffd23f' }))); l.position.set(x, .1, 1.52); g.add(l); }
      const pa = new THREE.Mesh(geo('krlPanto', () => new THREE.BoxGeometry(.7, .04, .04)), dark); pa.position.set(0, 1.45, .4); g.add(pa); for (const sx of [-1, 1]) { const arm = new THREE.Mesh(geo('krlPantoA', () => new THREE.BoxGeometry(.03, .34, .03)), dark); arm.position.set(sx * .2, 1.3, .4); arm.rotation.z = sx * .45; g.add(arm); } }
    return g; }
  if (shape === 'loko') { // lokomotif uap: ketel, cerobong, kubah, kabin masinis, roda merah dengan batang penggerak, bajak depan
    const bodyM = pm('lkBodyM' + col, () => toon(col)), dark = pm('lkCabM', () => toon('#2b2f36')), gold = pm('lkGold', () => toon('#ffcc33')), red = pm('lkRed', () => toon('#c0392b')), steel = pm('lkSteel', () => toon('#9aa3ad'));
    const boiler = withOutline(new THREE.Mesh(geo('lkBoiler', () => new THREE.CylinderGeometry(.36, .36, 1.15, 16).rotateX(Math.PI / 2)), bodyM), 1.04); boiler.position.set(0, .62, .25); g.add(boiler);
    const smokebox = withOutline(new THREE.Mesh(geo('lkSmoke', () => new THREE.CylinderGeometry(.38, .38, .22, 16).rotateX(Math.PI / 2)), dark), 1.04); smokebox.position.set(0, .62, .86); g.add(smokebox);
    const door = new THREE.Mesh(geo('lkDoor', () => new THREE.CylinderGeometry(.26, .26, .04, 16).rotateX(Math.PI / 2)), steel); door.position.set(0, .62, .98); g.add(door);
    const lamp = new THREE.Mesh(geo('lkLamp', () => new THREE.CylinderGeometry(.08, .08, .1, 10).rotateX(Math.PI / 2)), pm('lkLampM', () => toon('#fff6b0', { emissive: '#ffd23f' }))); lamp.position.set(0, 1.02, .9); g.add(lamp);
    const chim = withOutline(new THREE.Mesh(geo('lkChim2', () => new THREE.CylinderGeometry(.16, .1, .42, 12)), dark), 1.05); chim.position.set(0, 1.12, .62); g.add(chim);
    const lip = new THREE.Mesh(geo('lkLip', () => new THREE.CylinderGeometry(.19, .19, .06, 12)), dark); lip.position.set(0, 1.34, .62); g.add(lip);
    const dome = withOutline(new THREE.Mesh(geo('lkDome', () => new THREE.SphereGeometry(.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)), gold), 1.05); dome.position.set(0, .96, .15); g.add(dome);
    for (const z of [-.05, .45]) { const band = new THREE.Mesh(geo('lkBand', () => new THREE.TorusGeometry(.365, .02, 6, 18)), gold); band.position.set(0, .62, z); g.add(band); }
    const cab = withOutline(new THREE.Mesh(geo('lkCab2', () => new THREE.BoxGeometry(.86, .8, .62)), bodyM), 1.04); cab.position.set(0, .82, -.55); g.add(cab);
    const roof = withOutline(new THREE.Mesh(geo('lkRoof', () => new THREE.BoxGeometry(1.0, .08, .78)), dark), 1.04); roof.position.set(0, 1.26, -.55); g.add(roof);
    for (const sx of [-.44, .44]) { const win = new THREE.Mesh(geo('lkWin', () => new THREE.BoxGeometry(.02, .26, .3)), pm('lkWinM', () => toon('#f6e7a8', { emissive: '#7a5a10' }))); win.position.set(sx, .98, -.55); g.add(win); }
    const frame = new THREE.Mesh(geo('lkFrame', () => new THREE.BoxGeometry(.7, .14, 2.0)), dark); frame.position.set(0, .28, .05); g.add(frame);
    const catcher = withOutline(new THREE.Mesh(geo('lkCatch', () => { const c = new THREE.ConeGeometry(.42, .35, 4, 1); c.rotateX(-Math.PI / 2); c.rotateZ(Math.PI / 4); c.scale(1, .55, 1); return c; }), red), 1.05); catcher.position.set(0, .2, 1.12); g.add(catcher);
    const wheels = [];
    for (const [z, rr] of [[-.55, .2], [.05, .25], [.6, .25]]) for (const sx of [-.4, .4]) { const w = new THREE.Group(); const disc = withOutline(new THREE.Mesh(geo('lkWheel' + rr, () => new THREE.CylinderGeometry(rr, rr, .08, 14).rotateZ(Math.PI / 2)), red), 1.06); w.add(disc); const hub = new THREE.Mesh(geo('lkHub', () => new THREE.CylinderGeometry(.06, .06, .1, 8).rotateZ(Math.PI / 2)), gold); w.add(hub); w.position.set(sx, rr, z); g.add(w); wheels.push(w); }
    for (const sx of [-.46, .46]) { const rod = new THREE.Mesh(geo('lkRod', () => new THREE.BoxGeometry(.03, .05, .7)), steel); rod.position.set(sx, .2, .32); g.add(rod); }
    g.userData.wheels = wheels;
  } else {
    const white = pm('skWhite', () => toon('#f4f6f8')), blue = pm('skBlue' + col, () => toon(col)), win = pm('skWin', () => toon('#26324a', { emissive: '#0d1626' }));
    const body = withOutline(new THREE.Mesh(geo('skBody', () => roundBox(.9, .85, 1.5, .25)), white), 1.03); body.position.set(0, .6, 0); g.add(body);
    const stripe = new THREE.Mesh(geo('skStripe', () => new THREE.BoxGeometry(.94, .12, 1.45)), blue); stripe.position.set(0, .42, 0); g.add(stripe);
    for (const sx of [-.46, .46]) { const w = new THREE.Mesh(geo('skWins', () => new THREE.BoxGeometry(.02, .22, 1.1)), win); w.position.set(sx, .78, 0); g.add(w); }
    if (shape === 'sinkHead') { const nose = withOutline(new THREE.Mesh(geo('skNose', () => { const c = new THREE.SphereGeometry(.45, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2); c.rotateX(Math.PI / 2); c.scale(1, .9, 2.2); return c; }), white), 1.03); nose.position.set(0, .6, .75); g.add(nose);
      const wsh = new THREE.Mesh(geo('skWsh', () => new THREE.BoxGeometry(.6, .2, .3)), win); wsh.position.set(0, .9, .85); wsh.rotation.x = -.5; g.add(wsh); }
  }
  return g;
}
function misilMesh() { // roket kecil: badan merah, ujung putih, sirip
  const g = new THREE.Group();
  const b = new THREE.Mesh(geo('mBody', () => new THREE.CylinderGeometry(.09, .09, .42, 10).rotateX(Math.PI / 2)), pm('mBodyM', () => toon('#e63946')));
  const n = new THREE.Mesh(geo('mNose', () => new THREE.ConeGeometry(.09, .18, 10).rotateX(Math.PI / 2)), pm('mNoseM', () => toon('#f4f4f4'))); n.position.z = .3;
  for (const r of [0, Math.PI / 2]) { const fin = new THREE.Mesh(geo('mFin', () => new THREE.BoxGeometry(.3, .02, .12)), pm('mFinM', () => toon('#333333'))); fin.rotation.z = r; fin.position.z = -.17; g.add(fin); }
  const fl = new THREE.Mesh(geo('mFlame', () => new THREE.ConeGeometry(.07, .22, 8).rotateX(-Math.PI / 2)), pm('mFlameM', () => new THREE.MeshBasicMaterial({ color: '#ffb02e', transparent: true, opacity: .9, blending: THREE.AdditiveBlending }))); fl.position.z = -.32;
  g.add(b, n, fl); return g;
}
function projMesh(shape, col, r) {
  let m;
  if (shape === 'energi') {
    m = new THREE.Group();
    const core = new THREE.Mesh(PGEO.energi, pm('core', () => new THREE.MeshBasicMaterial({ color: '#eaf8ff' }))); core.scale.setScalar(.5);
    const mid = new THREE.Mesh(PGEO.energi, pm('m' + col, () => new THREE.MeshBasicMaterial({ color: col }))); mid.scale.setScalar(.72); m.add(mid);
    const glow = new THREE.Mesh(PGEO.energi, pm('g1' + col, () => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false })));
    const glow2 = new THREE.Mesh(PGEO.energi, pm('g2' + col, () => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false }))); glow2.scale.setScalar(1.55);
    m.add(core, glow, glow2);
  } else if (shape === 'gelap') { // bola energi hitam pekat dengan pinggiran ungu berkilat
    m = new THREE.Group();
    const core = new THREE.Mesh(PGEO.energi, pm('gelapCore', () => new THREE.MeshBasicMaterial({ color: '#050108' }))); core.scale.setScalar(.8);
    const rim = new THREE.Mesh(PGEO.energi, pm('gelapRim' + col, () => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .75, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })));
    const halo = new THREE.Mesh(PGEO.energi, pm('gelapHalo', () => new THREE.MeshBasicMaterial({ color: '#2b0f4f', transparent: true, opacity: .45, depthWrite: false }))); halo.scale.setScalar(1.45);
    const ring = new THREE.Mesh(geo('gelapRing', () => new THREE.TorusGeometry(1.05, .07, 6, 24)), pm('gelapRingM', () => new THREE.MeshBasicMaterial({ color: '#d9c2ff', transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false })));
    ring.rotation.x = 1.2; m.add(halo, rim, core, ring); m.userData.ring = ring;
  } else if (shape === 'fajar') { // sabit cahaya lebar mendatar (cembung ke depan, +z) dengan ekor energi plasma di belakangnya
    m = new THREE.Group(); const add = (gm, mat, x, y, z, sx, sy, sz) => { const k = new THREE.Mesh(gm, mat); k.position.set(x, y, z); k.scale.set(sx, sy, sz); m.add(k); return k; };
    const glowM = pm('fajarGlow' + col, () => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    const coreM = pm('fajarCore', () => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    const plasmaM = pm('fajarPlasma', () => new THREE.MeshBasicMaterial({ color: '#c8ffee', transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    const windM = pm('fajarWind', () => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false })), wind2M = pm('fajarWind2' + col, () => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }));
    const moon = geo('fajarSabit', () => { const sh = new THREE.Shape(), N = 28, A = 1.15; // sabit: busur luar dan busur dalam, ujungnya meruncing
      for (let i = 0; i <= N; i++) { const a = -A + 2 * A * i / N; i ? sh.lineTo(Math.sin(a) * 2.4, Math.cos(a) * 1.0) : sh.moveTo(Math.sin(a) * 2.4, Math.cos(a) * 1.0); }
      for (let i = N; i >= 0; i--) { const a = -A + 2 * A * i / N; sh.lineTo(Math.sin(a) * 2.15, Math.cos(a) * .45); }
      sh.closePath(); return new THREE.ShapeGeometry(sh, 2).rotateX(Math.PI / 2).translate(0, 0, -.55); });
    const tailG = geo('fajarPlasmaTail', () => { const sh = new THREE.Shape(); sh.moveTo(-1.9, 0); sh.quadraticCurveTo(-1.2, -1.4, 0, -2.6); sh.quadraticCurveTo(1.2, -1.4, 1.9, 0); sh.quadraticCurveTo(0, -.6, -1.9, 0); return new THREE.ShapeGeometry(sh, 10).rotateX(Math.PI / 2); });
    add(moon, glowM, 0, 0, 0, 1.08, 1, 1.25); add(moon, coreM, 0, .02, .05, .97, 1, .9);
    add(moon, glowM, 0, .18, -.05, 1, 1, 1); add(moon, glowM, 0, -.18, -.05, 1, 1, 1); // ketebalan sabit
    const t1 = add(tailG, plasmaM, 0, 0, 0, 1, 1, 1), t2 = add(tailG, plasmaM, 0, .12, -.15, .75, 1, 1.25), t3 = add(tailG, glowM, 0, -.1, -.1, .5, 1, .9);
    const sw = new THREE.Group(); m.add(sw); // pusaran angin: garis-garis angin berputar di belakang sabit
    for (let k = 0; k < 5; k++) { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30, a = k / 5 * Math.PI * 2 + u * Math.PI * 3.2, r = .35 + u * .75; pts.push(new THREE.Vector3(Math.cos(a) * r * 1.1, Math.sin(a) * r * .5, -.4 - u * 2.6)); }
      sw.add(new THREE.Mesh(geo('fajarSw' + k, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .045 - k * .004, 5, false)), k % 2 ? wind2M : windM)); }
    m.userData.plasma = [t1, t2, t3]; m.userData.swirl = sw; m.scale.x = 2; // sabit dua kali lebih lebar
  } else if (shape === 'air') { // bola air bening: kulit biru tembus pandang, inti terang, kilau putih
    m = new THREE.Group();
    const skin = new THREE.Mesh(PGEO.energi, pm('airSkin', () => new THREE.MeshBasicMaterial({ color: '#4fb8ff', transparent: true, opacity: .55, depthWrite: false })));
    const core = new THREE.Mesh(PGEO.energi, pm('airCore', () => new THREE.MeshBasicMaterial({ color: '#bfeaff', transparent: true, opacity: .6, depthWrite: false }))); core.scale.setScalar(.55);
    const hi = new THREE.Mesh(PGEO.energi, pm('airHi', () => new THREE.MeshBasicMaterial({ color: '#ffffff' }))); hi.scale.setScalar(.18); hi.position.set(-.35, .4, .3);
    m.add(skin, core, hi);
  } else if (shape === 'kardus') m = new THREE.Mesh(PGEO.kardus, pm('kardus', () => toon('#ffffff', { map: texCache.get('kardus') })));
  else if (shape === 'basket') m = new THREE.Mesh(PGEO.basket, basketMat());
  else if (shape === 'tenis') { m = new THREE.Group(); m.add(new THREE.Mesh(PGEO.energi, pm('tenisM', () => toon('#d8f03a', { emissive: '#3a4400' })))); // bola tenis kuning-hijau dengan garis putih melengkung
    const seam = new THREE.Mesh(geo('tenisSeam', () => new THREE.TorusGeometry(1.0, .07, 6, 40)), pm('tenisSeamM', () => toon('#ffffff'))); seam.rotation.x = Math.PI / 2.6; seam.scale.set(1.01, 1.01, 1.01); m.add(seam); }
  else if (shape === 'sawit') { const g0 = new THREE.Group(); g0.add(sawitMesh()); fxGroup.add(g0); return g0; }
  else if (shape === 'perahu') { const g0 = new THREE.Group(); g0.add(boatMesh(col || '#2a8fd6')); fxGroup.add(g0); return g0; }
  else if (shape === 'loko' || shape === 'sinkHead' || shape === 'sinkCar' || shape === 'krlHead' || shape === 'krlCar') { const g0 = new THREE.Group(); g0.add(trainMesh(shape, col)); fxGroup.add(g0); return g0; }
  else if (shape === 'magnet') { const g0 = new THREE.Group(); const mm = pm('magM', () => toon('#e63946')), tipM = pm('magTip', () => toon('#d7dde4'));
    const arc = new THREE.Mesh(geo('magArc', () => new THREE.TorusGeometry(.35, .12, 8, 16, Math.PI)), mm); arc.rotation.x = Math.PI / 2; arc.rotation.z = Math.PI; arc.position.y = .4; g0.add(arc);
    for (const sx of [-.35, .35]) { const t = new THREE.Mesh(geo('magTipG', () => new THREE.BoxGeometry(.24, .24, .2)), tipM); t.position.set(sx, .4, .12); g0.add(t); }
    const disc = new THREE.Mesh(geo('magDisc', () => new THREE.RingGeometry(.2, .3, 24)), pm('magDisc' + col, () => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false }))); disc.rotation.x = -Math.PI / 2; disc.scale.setScalar(TPL.magnet.radius * 3.2); disc.position.y = .03; g0.add(disc);
    fxGroup.add(g0); return g0; }
  else if (shape === 'misil') { const g0 = new THREE.Group(); g0.add(misilMesh()); fxGroup.add(g0); return g0; }
  else if (shape === 'kait') { m = new THREE.Mesh(PGEO.kait, pm('kaitM', () => toon('#cfd8e3', { emissive: '#223344' }))); m.rotation.x = Math.PI / 2; }
  else if (shape === 'basket0') m = new THREE.Mesh(PGEO.basket, pm('basket', () => toon('#ffffff', { map: canvasTex('basket', 128, 64, (c, w, h) => { c.fillStyle = '#ee7a24'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1c120c'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); for (const x of [w / 4, w * 3 / 4]) { c.moveTo(x, 0); c.lineTo(x, h); } c.stroke(); c.beginPath(); c.ellipse(w / 2, h / 2, w * .14, h * .5, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(0, h / 2, w * .14, h * .5, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(w, h / 2, w * .14, h * .5, 0, 0, 7); c.stroke(); }) })));
  else if (shape === 'api') m = new THREE.Mesh(PGEO.api, pm('api' + col, () => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, blending: THREE.AdditiveBlending })));
  else { m = new THREE.Mesh(PGEO[shape] || PGEO.bola, pm('t' + col, () => toon(col, { emissive: shade(col, -.6) }))); }
  const g = new THREE.Group(); g.add(m); if (shape === 'daun') m.scale.set(1, .4, .6);
  g.scale.setScalar(r); fxGroup.add(g);
  return g;
}
function spawnWaterBall(f, j) {
  const tp = TPL.bolaair, sc = scaleOf(f), F = fwd(f);
  const p = { pos: new THREE.Vector3(f.pos.x + F.x * .7, f.pos.y + 1.25 * sc, f.pos.z + F.z * .7), vel: new THREE.Vector3(F.x * tp.speed, 0, F.z * tp.speed), g: 0, r: tp.size * sc, dmg: j.dmg || tp.dmg, fixedDmg: !!j.dmg, kb: tp.kb, shape: 'air', col: j.warna, owner: f, life: 70, spin: rnd(2, 4), splash: true };
  p.id = ++G.uid; p.mesh = projMesh('air', j.warna, p.r); p.mesh.position.copy(p.pos); G.proj.push(p); sfx('throw');
}
function spawnProj(f, j) {
  const tp = TPL.proyektil, sc = scaleOf(f), F = fwd(f);
  const r = tp.size * sc * (j.bentuk === 'energi' || j.bentuk === 'gelap' ? 1.6 : 1);
  const p = { pos: new THREE.Vector3(f.pos.x + F.x * .7, f.pos.y + 1.25 * sc, f.pos.z + F.z * .7), vel: new THREE.Vector3(F.x * tp.speed, j.lengkung ? 6 : 0, F.z * tp.speed), g: j.lengkung ? 14 : 0, r, dmg: j.dmg || tp.dmg, fixedDmg: !!j.dmg, kb: tp.kb, shape: j.bentuk, col: j.warna, owner: f, life: 120, spin: rnd(4, 8) };
  p.id = ++G.uid; p.mesh = projMesh(j.bentuk, j.warna, r); p.mesh.position.copy(p.pos); G.proj.push(p);
  sfx(j.bentuk === 'energi' || j.bentuk === 'gelap' ? 'energi' : 'throw');
}
function basketMat() { return pm('basket', () => toon('#ffffff', { map: canvasTex('basket', 128, 64, (c, w, h) => { c.fillStyle = '#ee7a24'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1c120c'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); for (const x of [w / 4, w * 3 / 4]) { c.moveTo(x, 0); c.lineTo(x, h); } c.stroke(); for (const cx of [0, w / 2, w]) { c.beginPath(); c.ellipse(cx, h / 2, w * .14, h * .5, 0, 0, 7); c.stroke(); } }) })); }
function spawnMissiles(f) {
  const foes = enemiesOf(f).filter(o => !o.ko && !o.out && (!(o.invisT > 0) || f.eyeT > 0) && teamSees(f.team, o)).sort((a, b) => a.pos.distanceTo(f.pos) - b.pos.distanceTo(f.pos));
  for (let i = 0; i < ITEM_T.roket; i++) {
    const tg = foes.length ? foes[i % foes.length] : false, a = f.yaw + (i - 1) * .35;
    const p = { pos: new THREE.Vector3(f.pos.x + Math.sin(a) * .6, f.pos.y + 1.3, f.pos.z + Math.cos(a) * .6), vel: new THREE.Vector3(Math.sin(a) * 9, .6, Math.cos(a) * 9), g: 0, r: .3, dmg: ITEM_T.roketDmg, kb: 6, shape: 'misil', col: '#e63946', owner: f, life: ITEM_T.roketLife, spin: 0, homing: tg, delay: 12 + i * 6 };
    p.id = ++G.uid; p.mesh = projMesh('misil', p.col, .3); p.mesh.position.copy(p.pos); G.proj.push(p);
  }
  sfx('throw');
}
function lineClear(a, x, y, z) { // tidak ada bangunan di antara dua titik
  for (let i = 1; i < 10; i++) { const t = i / 10, px = a.x + (x - a.x) * t, py = a.y + (y - a.y) * t, pz = a.z + (z - a.z) * t; if (SOLIDS.some(b => !b.off && b !== SOLIDS[0] && px > b.x1 && px < b.x2 && pz > b.z1 && pz < b.z2 && py < b.top)) return false; }
  return true;
}
function missileBoom(p) { p.dead = true; spark(p.pos.x, p.pos.y, p.pos.z, '#ff9a3d', 12); ring(p.pos.x, p.pos.y, p.pos.z, 1.2, '#ff7a3d', true); sfx('boom'); fxGroup.remove(p.mesh); }
function updateMissile(p) {
  const f = p.owner; let tg = p.homing;
  if (tg && (tg.ko || tg.out || (tg.invisT > 0 && !(f && f.eyeT > 0)))) tg = p.homing = null;
  if (p.homing === null && f) { const c = enemiesOf(f).filter(o => !o.ko && !o.out && !(o.invisT > 0 && !(f.eyeT > 0)) && teamSees(f.team, o)); tg = p.homing = c.sort((a, b) => a.pos.distanceTo(p.pos) - b.pos.distanceTo(p.pos))[0] || false; }
  if (p.delay > 0) { p.delay--; p.vel.y *= .9; }
  else if (tg && G.t % 4 === 0 && !lineClear(p.pos, tg.pos.x, tg.pos.y + 1, tg.pos.z)) { tg = p.homing = false; } // lawan sembunyi di balik bangunan: roket kehilangan sasaran dan terbang lurus
  if (p.delay <= 0 && tg) { const want = new THREE.Vector3(tg.pos.x - p.pos.x, 0, tg.pos.z - p.pos.z).normalize().multiplyScalar(ITEM_T.roketSpd); p.vel.lerp(want, .08); p.vel.y = clamp((tg.pos.y + 1 - p.pos.y) * 2, -3, 3); const hv = Math.hypot(p.vel.x, p.vel.z) || 1; p.vel.x *= ITEM_T.roketSpd / hv; p.vel.z *= ITEM_T.roketSpd / hv; } // terbang rendah, tidak melompati bangunan
  const prev = p.pos.clone(); p.pos.addScaledVector(p.vel, DT);
  p.mesh.position.copy(p.pos); p.mesh.lookAt(p.pos.x + p.vel.x, p.pos.y + p.vel.y, p.pos.z + p.vel.z);
  if (G.t % 2) G.parts.push(mkPart(prev.x, prev.y, prev.z, '#cfcfcf', rnd(-.3, .3), rnd(0, .5), rnd(-.3, .3), 18, .1));
  // kena bangunan atau tanah: meledak, lawan di baliknya aman
  const hitWall = SOLIDS.some(b => !b.off && b !== SOLIDS[0] && p.pos.x > b.x1 && p.pos.x < b.x2 && p.pos.z > b.z1 && p.pos.z < b.z2 && p.pos.y < b.top) || groundAt(p.pos.x, p.pos.z, p.pos.y + .3) > p.pos.y - .05 || p.pos.y < -8;
  if (hitWall) { hitProps(f, p.pos.x, p.pos.y, p.pos.z, .8, p, 1); missileBoom(p); return; }
  for (const o of G.fighters) {
    if (o === f || o.ko || o.out || (f && o.team === f.team)) continue;
    if (hitsCyl(o, p.pos.x, p.pos.y, p.pos.z, p.r + .1)) {
      if (o.shieldT > 0 || (o.frontT > 0 && frontOf(o, p.pos))) { spark(p.pos.x, p.pos.y, p.pos.z, '#9be7ff', 8); sfx('block'); missileBoom(p); return; }
      applyHit(f && !f.out ? f : null, o, p.dmg, p.vel.clone().setY(0).normalize(), p.kb, 5, { proj: true }); missileBoom(p); return;
    }
  }
  if (p.life <= 0) missileBoom(p);
}
/* ---- Rel: dipasang langkah demi langkah oleh jurus Rel Jalan, dipakai lokomotif dan sinkansen ---- */
const railM = () => pm('railM', () => toon('#c7ced8', { emissive: '#2a2f36' })), sleeperM = () => pm('sleepM', () => toon('#7a4a2a'));
function railSegMesh(a, b) {
  const g = new THREE.Group(), dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || .01;
  g.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .06, (a[2] + b[2]) / 2); g.rotation.y = Math.atan2(dx, dz);
  for (const sx of [-.32, .32]) { const r = new THREE.Mesh(geo('railBar', () => new THREE.BoxGeometry(.07, .08, 1)), railM()); r.scale.z = L + .05; r.position.set(sx, .05, 0); g.add(r); }
  const sl = new THREE.Mesh(geo('sleeper', () => new THREE.BoxGeometry(.95, .06, .22)), sleeperM()); g.add(sl);
  fxGroup.add(g); return g;
}
function railAddPoint(r, pt) { const n = r.pts.length; r.pts.push(pt); if (n) r.segs.push(railSegMesh(r.pts[n - 1], pt)); if (!r.closed && r.pts.length >= 8) { const a = r.pts[0], d = Math.hypot(pt[0] - a[0], pt[2] - a[2]); if (d < 1.6) { r.closed = true; r.segs.push(railSegMesh(pt, a)); } } G.railVer = (G.railVer || 0) + 1; }
function railRemove(r) { r.segs.forEach(m => fxGroup.remove(m)); r.segs = []; }
function updateRails() {
  G.rails = G.rails || [];
  for (const f of G.fighters) {
    if (!(f.railT > 0) || f.ko || f.out) { f.curRail = null; continue; }
    f.railT--;
    if (f.ride) f.curRail = null;
    else if (f.onGround) {
      const pt = [R2(f.pos.x), R2(f.pos.y), R2(f.pos.z)], r = f.curRail;
      if (!r || r.closed || r.dead) { const nr = { id: ++G.uid, owner: f.slot, t: TPL.rel.life, pts: [], segs: [], closed: false }; G.rails.push(nr); f.curRail = nr; railAddPoint(nr, pt); }
      else { const l = r.pts[r.pts.length - 1], d = Math.hypot(pt[0] - l[0], pt[2] - l[2]); if (d > 2.6 || Math.abs(pt[1] - l[1]) > 1.2) { f.curRail = null; } else if (d >= TPL.rel.step) railAddPoint(r, pt); }
    }
    for (const o of enemiesOf(f)) { // tabrakan saat Rel Jalan: 4 damage, tidak menahan lawan
      if (o.ko || o.out || Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) > 1.15 || Math.abs(o.pos.y - f.pos.y) > 1.4) continue;
      o.railHit = o.railHit || {}; if ((o.railHit[f.slot] ?? -999) > G.t - TPL.rel.hitEvery) continue; o.railHit[f.slot] = G.t;
      applyHit(f, o, TPL.rel.dmg, new THREE.Vector3(o.pos.x - f.pos.x, 0, o.pos.z - f.pos.z).normalize(), 0, 0, { soft: true, fixed: true });
    }
  }
  for (const r of G.rails) { if (--r.t <= 0) { r.dead = true; railRemove(r); G.railVer = (G.railVer || 0) + 1; } }
  G.rails = G.rails.filter(r => !r.dead);
}
function railSegCount(r) { return r.closed ? r.pts.length : r.pts.length - 1; }
function railSeg(r, i) { const n = r.pts.length; return [r.pts[i], r.pts[(i + 1) % n]]; }
function railFind(pos, heading, skip) { // rel terdekat yang tersentuh, dengan arah yang paling searah (skip: rel yang diabaikan)
  let best = null, bd = .75;
  for (const r of G.rails || []) if (!skip || !skip.includes(r)) for (let i = 0; i < railSegCount(r); i++) {
    const [a, b] = railSeg(r, i), sx = b[0] - a[0], sz = b[2] - a[2], L2 = sx * sx + sz * sz || .0001;
    const u = clamp(((pos.x - a[0]) * sx + (pos.z - a[2]) * sz) / L2, 0, 1), px = a[0] + sx * u, pz = a[2] + sz * u, py = a[1] + (b[1] - a[1]) * u, d = Math.hypot(pos.x - px, pos.z - pz);
    if (d < bd && Math.abs(pos.y - py) < 1.6) { bd = d; const dir = (sx * heading.x + sz * heading.z) >= 0 ? 1 : -1; best = { r, i, u, dir }; }
  }
  return best;
}
function railMove(p, dist) { // geser p sepanjang rel; kembali false kalau ujung rel terbuka tercapai
  const R = p.onRail, r = R.r;
  while (dist > 0) {
    const [a, b] = railSeg(r, R.i), L = Math.hypot(b[0] - a[0], b[2] - a[2]) || .01, left = R.dir > 0 ? (1 - R.u) * L : R.u * L;
    if (dist < left) { R.u += R.dir * dist / L; dist = 0; }
    else {
      dist -= left; R.i += R.dir; const n = railSegCount(r);
      if (R.i < 0 || R.i >= n) { if (!r.closed) { R.u = R.dir > 0 ? 1 : 0; R.i = clamp(R.i, 0, n - 1); return false; } R.i = (R.i + n) % n; }
      R.u = R.dir > 0 ? 0 : 1;
    }
  }
  const [a, b] = railSeg(r, R.i); p.pos.set(a[0] + (b[0] - a[0]) * R.u, a[1] + (b[1] - a[1]) * R.u + p.railY, a[2] + (b[2] - a[2]) * R.u);
  const hx = (b[0] - a[0]) * R.dir, hz = (b[2] - a[2]) * R.dir, hl = Math.hypot(hx, hz) || 1; p.head = { x: hx / hl, z: hz / hl };
  return true;
}
function spawnTrain(f, kind, col) { // lokomotif (1 kendaraan) atau sinkansen (kepala + gerbong)
  const krl = kind === 'krl', sink = kind === 'sinkansen' || krl, tp = krl ? KRL_T : kind === 'sinkansen' ? ULT_TPL.sinkansen : TPL.lokomotif, F = fwd(f), n = sink ? tp.cars : 1;
  let lead = null;
  for (let k = 0; k < n; k++) {
    const p = { pos: new THREE.Vector3(f.pos.x + F.x * 1.4, f.pos.y + .55, f.pos.z + F.z * 1.4), vel: new THREE.Vector3(F.x * tp.speed, 0, F.z * tp.speed), g: 0, r: sink ? .7 : .75, dmg: tp.dmg, kb: tp.kb,
      shape: krl ? (k ? 'krlCar' : 'krlHead') : sink ? (k ? 'sinkCar' : 'sinkHead') : 'loko', col, owner: f, life: tp.life, spin: 0, train: true, kind, head: { x: F.x, z: F.z }, railY: .55, hitAt: new Map(), lead, k, path: [] };
    p.id = ++G.uid; p.mesh = projMesh(p.shape, col, 1); p.mesh.position.copy(p.pos); p.mesh.rotation.y = Math.atan2(F.x, F.z); if (k) p.mesh.visible = false;
    G.proj.push(p); if (!lead) lead = p;
  }
  sfx(sink ? 'ult' : 'throw'); return lead;
}
function updateTrain(p) {
  const f = p.owner, krl = p.kind === 'krl', sink = p.kind === 'sinkansen' || krl, tp = krl ? KRL_T : sink ? ULT_TPL.sinkansen : TPL.lokomotif;
  p.age = (p.age || 0) + 1;
  if (p.lead) { // gerbong: ikut jejak kepala dengan jarak tetap
    const L = p.lead, back = p.k * (krl ? KRL_T.gap : 5);
    if (L.path.length > back) { const q = L.path[L.path.length - 1 - back]; p.pos.set(q[0], q[1], q[2]); p.head = { x: q[3], z: q[4] }; p.mesh.visible = true; }
    if (L.dead) p.dead = true;
    p.life = 999;
  } else {
    const dist = tp.speed * DT; p.life--;
    const drv = !sink && p.rider && p.rider.ride === p && p.rider.human && driveTrain(p, p.rider);
    if (drv) { /* dikendalikan */ }
    else if (!p.onRail) { const R = railFind(p.pos, p.head, [p.layRail, p.lastRailT > 0 ? p.lastRail : null]); if (R) { p.onRail = R; p.layRail = null; pop(p.pos.x, p.pos.y + 1.4, p.pos.z, 'IKUT REL!', p.col); } }
    if (p.lastRailT > 0) p.lastRailT--;
    if (drv) { }
    else if (p.onRail && !p.onRail.r.dead && railMove(p, dist)) p.life = Math.max(p.life, 40);
    else { if (p.onRail) { p.lastRail = p.onRail.r; p.lastRailT = 30; } p.onRail = null; p.pos.x += p.head.x * dist; p.pos.z += p.head.z * dist; const gy = groundAt(p.pos.x, p.pos.z, p.pos.y + .6); if (gy > -Infinity) p.pos.y = gy + .55; else p.pos.y -= 6 * DT; if (krl && f && gy > -Infinity) trainLay(p, f); } // KRL di luar rel: memasang rel di belakangnya
    if (p.age > tp.maxLife) p.life = 0;
    if (!drv && !p.onRail && SOLIDS.some(b => !b.off && b !== SOLIDS[0] && p.pos.x > b.x1 && p.pos.x < b.x2 && p.pos.z > b.z1 && p.pos.z < b.z2 && p.pos.y < b.top - .3)) { spark(p.pos.x, p.pos.y + .5, p.pos.z, '#ffd23f', 12); sfx('boom'); p.life = 0; }
    if (p.pos.y < -10) p.life = 0;
    p.path.push([p.pos.x, p.pos.y, p.pos.z, p.head.x, p.head.z]); if (p.path.length > 60) p.path.shift();
    if (!sink && G.t % 5 === 0) { const mv = p.path.length > 1 ? Math.hypot(p.pos.x - p.path[p.path.length - 2][0], p.pos.z - p.path[p.path.length - 2][2]) : 0; if (mv > .01 || G.t % 15 === 0) G.parts.push(mkPart(p.pos.x + p.head.x * .55, p.pos.y + 1.05, p.pos.z + p.head.z * .55, '#e8e8e8', rnd(-.4, .4) - p.head.x * 1.5, 2.6, rnd(-.4, .4) - p.head.z * 1.5, 34, .2)); } // asap cerobong
    if (p.life <= 0) p.dead = true;
  }
  p.mesh.position.copy(p.pos); p.mesh.rotation.y = Math.atan2(p.head.x, p.head.z);
  if (!sink && p.mesh.children[0] && p.mesh.children[0].userData.wheels) { const q = p.path, mv = q.length > 1 ? Math.hypot(q[q.length - 1][0] - q[q.length - 2][0], q[q.length - 1][2] - q[q.length - 2][2]) : 0; for (const w of p.mesh.children[0].userData.wheels) w.rotation.x += mv / .23; } // roda berputar sesuai laju
  if (!p.mesh.visible) return;
  if (f && !f.out) hitShades(f, p.pos.x, p.pos.y + .3, p.pos.z, p.r, p, 1, p.dmg); // lokomotif menabrak Panglima Bara
  for (const o of G.fighters) { // tabrakan
    if (o === f || o.ko || o.out || (f && o.team === f.team) || o.ride === p) continue;
    if (!hitsCyl(o, p.pos.x, p.pos.y + .3, p.pos.z, p.r)) continue;
    if ((p.hitAt.get(o) ?? -999) > G.t - (sink ? 999 : tp.hitEvery)) continue; p.hitAt.set(o, G.t);
    applyHit(f && !f.out ? f : null, o, p.dmg, new THREE.Vector3(p.head.x, 0, p.head.z), p.kb, sink ? 6 : 4, { proj: true });
  }
}
function inFoeMagnet(f) { for (const p of G.proj) if (p.field === 'aktif' && p.owner && p.owner !== f && p.owner.team !== f.team && Math.hypot(f.pos.x - p.pos.x, f.pos.z - p.pos.z) < TPL.magnet.radius) return true; return false; }
function inOwnMagnet(f) { for (const p of G.proj) if (p.field === 'aktif' && p.owner === f && Math.hypot(f.pos.x - p.pos.x, f.pos.z - p.pos.z) < TPL.magnet.radius) return true; return false; }
function spawnMagnet(f, j) {
  const tp = TPL.magnet, F = fwd(f);
  const p = { pos: new THREE.Vector3(f.pos.x + F.x * .8, f.pos.y + 1.2, f.pos.z + F.z * .8), vel: new THREE.Vector3(F.x * tp.throwV, 6, F.z * tp.throwV), g: 18, r: .4, dmg: 0, kb: 0, shape: 'magnet', col: j.warna, owner: f, life: 400, spin: 0, field: 'terbang' };
  p.id = ++G.uid; p.mesh = projMesh('magnet', p.col, 1); p.mesh.position.copy(p.pos); G.proj.push(p);
  f.vel.x = -F.x * 9; f.vel.z = -F.z * 9; f.vel.y = 6; f.onGround = false; // dia terpental ke belakang
  sfx('throw');
}
function magnetOn(p, tp) { // medan aktif + rel melingkar di pinggir medan
  p.field = 'aktif'; p.t = tp.frames; ring(p.pos.x, p.pos.y + .1, p.pos.z, tp.radius, p.col); sfx('block'); pop(p.pos.x, p.pos.y + 1.6, p.pos.z, 'MEDAN MAGNET!', p.col);
  const f = p.owner, N = Math.max(12, Math.round(Math.PI * 2 * tp.radius / TPL.rel.step / 1.15)), r = { id: ++G.uid, owner: f ? f.slot : -1, t: TPL.rel.life, pts: [], segs: [], closed: false };
  G.rails.push(r);
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, x = p.pos.x + Math.cos(a) * tp.radius, z = p.pos.z + Math.sin(a) * tp.radius, gy = groundAt(x, z, p.pos.y + 2); railAddPoint(r, [R2(x), R2(gy > -Infinity ? gy : p.pos.y - .2), R2(z)]); }
  if (!r.closed) { r.closed = true; r.segs.push(railSegMesh(r.pts[r.pts.length - 1], r.pts[0])); }
}
function updateMagnet(p) {
  const tp = TPL.magnet, f = p.owner;
  if (p.field === 'terbang') {
    p.life--; p.vel.y -= p.g * DT; p.pos.addScaledVector(p.vel, DT); const gy = groundAt(p.pos.x, p.pos.z, p.pos.y + .5);
    let caught = null; // kena lawan di udara: lawan langsung tertarik ke magnet
    for (const o of G.fighters) { if (o === f || o.ko || o.out || o.lungeAct || (f && o.team === f.team)) continue; if (hitsCyl(o, p.pos.x, p.pos.y, p.pos.z, p.r + .2)) { caught = o; break; } }
    if (caught) { const gy2 = groundAt(caught.pos.x, caught.pos.z, caught.pos.y + .5); p.pos.set(caught.pos.x, (gy2 > -Infinity ? gy2 : caught.pos.y) + .2, caught.pos.z); caught.vel.set(0, 0, 0); caught.rootT = Math.max(caught.rootT || 0, TPL.magnet.pullFrames); pop(caught.pos.x, caught.pos.y + 2.6, caught.pos.z, 'KETARIK MAGNET!', p.col); magnetOn(p, tp); }
    else if ((gy > -Infinity && p.pos.y <= gy + .2) || p.life < 340) { p.pos.y = (gy > -Infinity ? gy : p.pos.y) + .2; magnetOn(p, tp); }
  } else {
    p.life = 400; if (--p.t <= 0) { p.dead = true; return; }
    if (G.t % 10 === 0) ring(p.pos.x, p.pos.y + .1, p.pos.z, tp.radius * (.4 + .6 * ((G.t / 10) % 3) / 2), p.col);
    for (const o of G.fighters) {
      if (o === f || o.ko || o.out || o.lungeAct || (f && o.team === f.team)) continue;
      const dx = p.pos.x - o.pos.x, dz = p.pos.z - o.pos.z, d = Math.hypot(dx, dz);
      if (d > tp.radius || d < .5 || Math.abs(o.pos.y - p.pos.y) > 2.5 || p.t < tp.frames - tp.pullFrames) continue;
      o.vel.x = o.vel.x * .6 + dx / d * tp.pull * .4 * 2.5; o.vel.z = o.vel.z * .6 + dz / d * tp.pull * .4 * 2.5;
      if (G.t % 6 === 0) G.parts.push(mkPart(o.pos.x, o.pos.y + 1, o.pos.z, p.col, dx / d * 3, 0, dz / d * 3, 14, .1));
    }
  }
  p.mesh.position.copy(p.pos); p.mesh.rotation.y += .1;
}
function rideStep(f, c) { // naik lokomotif sendiri: tekan lompat di dekatnya (di Perang Menara cukup jalan menabraknya); turun dengan lompat atau tahan
  if (f.rideCd > 0) f.rideCd--;
  if (f.ride) {
    const L = f.ride, off = c.jump || (G.units && c.guard);
    if (L.dead || off || f.hitstun > 0) { if (!c.jump) f.vel.y = 4; else f.vel.y = f.jumpV; f.onGround = false; L.rider = null; f.ride = null; f.rideCd = 45; return; }
    f.rideIn = { x: c.mx || 0, z: c.mz || 0 }; if (L.kind === 'loko' || L.boat) L.rider = f;
    f.pos.set(L.pos.x, L.pos.y + (L.rideY ?? (L.kind === 'krl' ? KRL_T.rideY : .95)), L.pos.z); f.vel.set(0, 0, 0); f.onGround = true; f.jumps = 0; f.yaw = Math.atan2(L.head.x, L.head.z); return;
  }
  if (f.rideCd > 0) return;
  for (const L of G.proj) {
    if (L.boat ? L.dead || L.owner !== f || L.state === 'terbang' : !L.train || L.dead || !L.owner || L.owner.team !== f.team || !(L.kind === 'loko' ? !L.lead : L.kind === 'krl' && L.mesh.visible)) continue; // perahu: hanya pemiliknya // lokomotif Fatih dan KRL bisa dinaiki satu tim
    if (L.kind === 'loko' && L.rider && L.rider !== f && L.rider.ride === L) continue; // lokomotif hanya muat satu masinis
    const d = Math.hypot(L.pos.x - f.pos.x, L.pos.z - f.pos.z), dy = f.pos.y - L.pos.y - (L.rideY != null ? L.rideY - .95 : L.kind === 'krl' ? KRL_T.rideY - .95 : 0);
    const big = L.kind === 'krl' ? 1.6 : 0, landed = d < .9 + big && dy > .45 && dy < 1.4 && f.vel.y <= .5, jumped = c.jump && d < 2.6 + big && Math.abs(dy) < 2.2, walked = (G.units || L.boat) && d < 1.3 + (L.boat ? .2 : 0) && Math.abs(dy) < 1.5;
    if (landed || jumped || walked) { f.ride = L; if (L.kind === 'loko' || L.boat) L.rider = f; f.rideIn = { x: 0, z: 0 }; f.act = null; pop(f.pos.x, f.pos.y + 2.4, f.pos.z, L.boat ? 'NAIK PERAHU!' : L.kind === 'krl' ? 'NAIK KRL!' : 'NAIK KERETA!', L.col); sfx('jump'); f.pos.set(L.pos.x, L.pos.y + (L.rideY ?? (L.kind === 'krl' ? KRL_T.rideY : .95)), L.pos.z); f.vel.set(0, 0, 0); break; }
  }
}
const DRIVE = { speed: 6.5, turn: .09 };
const BOAT_T = { life: 900, drift: 2.2, drive: 5.5, turn: .07, dmg: 8, kb: 5, hitEvery: 45, r: 1, rideY: .4 }; // item Perahu Layar: 15 detik, di air bergerak sendiri acak, bisa dinaiki dan dikemudikan pemiliknya
function boatMesh(col) { const g = new THREE.Group();
  const hullM = pm('boatHull', () => toon('#a8683a')), deck = pm('boatDeck', () => toon('#d9a56a')), sailM = pm('boatSail', () => new THREE.MeshLambertMaterial({ color: '#fbfbf6', side: THREE.DoubleSide })), strM = pm('boatStripe' + col, () => toon(col)), mastM = pm('boatMast', () => toon('#6a4022'));
  const hull = withOutline(new THREE.Mesh(geo('boatHullG', () => { const sh = new THREE.Shape(); sh.moveTo(-.5, -.9); sh.lineTo(.5, -.9); sh.quadraticCurveTo(.62, .3, 0, 1.15); sh.quadraticCurveTo(-.62, .3, -.5, -.9); const q = new THREE.ExtrudeGeometry(sh, { depth: .38, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2 }); q.rotateX(Math.PI / 2); q.translate(0, .19, 0); return q; }), hullM), 1.03); g.add(hull);
  const dk = new THREE.Mesh(geo('boatDeckG', () => new THREE.BoxGeometry(.8, .04, 1.4)), deck); dk.position.set(0, .2, -.1); g.add(dk);
  const st = new THREE.Mesh(geo('boatStripeG', () => new THREE.BoxGeometry(1.08, .07, 1.5)), strM); st.position.set(0, .05, -.15); g.add(st);
  const mast = new THREE.Mesh(geo('boatMastG', () => new THREE.CylinderGeometry(.035, .045, 1.9, 8)), mastM); mast.position.set(0, 1.15, .1); g.add(mast);
  const sail = new THREE.Mesh(geo('boatSailG', () => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([0, .35, 0, 0, 1.95, 0, 0, .35, -1.05], 3)); q.computeVertexNormals(); return q; }), sailM); sail.position.set(0, 0, .08); g.add(sail); g.userData.sail = sail;
  const jib = new THREE.Mesh(geo('boatJibG', () => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([0, .45, .15, 0, 1.75, .15, 0, .4, .95], 3)); q.computeVertexNormals(); return q; }), pm('boatJib' + col, () => new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide }))); g.add(jib);
  const flag = new THREE.Mesh(geo('boatFlag', () => new THREE.PlaneGeometry(.25, .14)), strM); flag.position.set(0, 2.08, -.02); g.add(flag);
  return g; }
function spawnBoat(f) { autoAim(f, 12, 1.2); const F = fwd(f), sc = scaleOf(f);
  const p = { boat: true, pos: new THREE.Vector3(f.pos.x + F.x * .8, f.pos.y + 1.4 * sc, f.pos.z + F.z * .8), vel: new THREE.Vector3(F.x * 8, 5, F.z * 8), owner: f, life: BOAT_T.life, state: 'terbang', head: { x: F.x, z: F.z }, hitAt: new Map(), r: BOAT_T.r, rideY: BOAT_T.rideY, turnT: 60, spin: 0, col: '#2a8fd6', dmg: BOAT_T.dmg, shape: 'perahu' };
  p.id = ++G.uid; p.mesh = new THREE.Group(); p.mesh.add(boatMesh('#2a8fd6')); fxGroup.add(p.mesh); p.mesh.position.copy(p.pos); G.proj.push(p); sfx('throw'); }
function updateBoat(p) {
  const T = BOAT_T, f = p.owner; p.life--; if (p.life <= 0) { p.dead = true; return; }
  if (p.state === 'terbang') { p.vel.y -= 14 * DT; p.pos.addScaledVector(p.vel, DT); const gy = groundAt(p.pos.x, p.pos.z, p.pos.y + .5); if (gy > -Infinity && p.pos.y <= gy + .05) { p.pos.y = gy; p.state = pointWet(p.pos.x, p.pos.z, gy) ? 'air' : 'darat'; if (p.state === 'air') { for (let i = 0; i < 10; i++) G.parts.push(mkPart(p.pos.x, p.pos.y + .2, p.pos.z, i % 2 ? '#ffffff' : '#7fd7ff', rnd(-2, 2), rnd(1, 3), rnd(-2, 2), 20, .08)); pop(p.pos.x, p.pos.y + 2.4, p.pos.z, 'PERAHU BERLAYAR!', '#7fd7ff'); } } if (p.pos.y < -12) p.dead = true; }
  else {
    const wet = pointWet(p.pos.x, p.pos.z, p.pos.y + .05); if (p.state === 'darat' && wet) p.state = 'air'; if (p.state === 'air' && !wet) p.state = 'darat';
    const rd = p.rider && p.rider.ride === p ? p.rider : null; let spd = 0;
    if (p.state === 'air') {
      if (rd && rd.human) { const inp = rd.rideIn || { x: 0, z: 0 }, il = Math.hypot(inp.x, inp.z); if (il > .15) { const want = Math.atan2(inp.x, inp.z), cur = Math.atan2(p.head.x, p.head.z); let d = Math.atan2(Math.sin(want - cur), Math.cos(want - cur)); const ny = cur + clamp(d, -T.turn * 1.5, T.turn * 1.5); p.head = { x: Math.sin(ny), z: Math.cos(ny) }; spd = T.drive * Math.min(1, il); } } // dikemudikan
      else { if (--p.turnT <= 0) { p.turnT = rnd(50, 130) | 0; p.wantYaw = Math.atan2(p.head.x, p.head.z) + rnd(-1.6, 1.6); } if (p.wantYaw != null) { const cur = Math.atan2(p.head.x, p.head.z); let d = Math.atan2(Math.sin(p.wantYaw - cur), Math.cos(p.wantYaw - cur)); const ny = cur + clamp(d, -T.turn * .5, T.turn * .5); p.head = { x: Math.sin(ny), z: Math.cos(ny) }; } spd = T.drift; } // berlayar sendiri, arah acak
      const nx = p.pos.x + p.head.x * spd * DT, nz = p.pos.z + p.head.z * spd * DT;
      if (spd > 0 && pointWet(nx + p.head.x * .7, nz + p.head.z * .7, p.pos.y + .05)) { p.pos.x = nx; p.pos.z = nz; } else if (spd > 0 && !rd) { p.wantYaw = Math.atan2(-p.head.x, -p.head.z) + rnd(-.8, .8); p.turnT = 90; } // tepi air: putar balik
      const gy = groundAt(p.pos.x, p.pos.z, p.pos.y + .5); if (gy > -Infinity) p.pos.y = gy;
      if (spd > 0 && G.t % 4 === 0) G.parts.push(mkPart(p.pos.x - p.head.x * .9, p.pos.y + .1, p.pos.z - p.head.z * .9, '#ffffff', rnd(-.5, .5), rnd(.3, 1), rnd(-.5, .5), 18, .06));
    }
    p.spd = spd;
    if (spd > 0 && f) for (const o of enemiesOf(f)) { if (o.ko || o.out || o.ride === p || !hitsCyl(o, p.pos.x, p.pos.y + .4, p.pos.z, p.r)) continue; if ((p.hitAt.get(o) ?? -999) > G.t - T.hitEvery) continue; p.hitAt.set(o, G.t); applyHit(f.out ? null : f, o, T.dmg, new THREE.Vector3(p.head.x, 0, p.head.z), T.kb, 3, { proj: true }); pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'KETABRAK PERAHU!', '#7fd7ff'); }
  }
  const bob = p.state === 'air' ? Math.sin(G.t * .08 + p.id) * .05 : 0; p.mesh.position.set(p.pos.x, p.pos.y + bob, p.pos.z); p.mesh.rotation.y = Math.atan2(p.head.x, p.head.z); p.mesh.rotation.z = p.state === 'air' ? Math.sin(G.t * .05 + p.id) * .06 : 0;
  const sl = p.mesh.children[0] && p.mesh.children[0].userData.sail; if (sl) sl.rotation.y = Math.sin(G.t * .03 + p.id) * .25;
  if (p.life < 90) p.mesh.visible = (p.life >> 3) % 2 === 0;
}
const KRL_T = { speed: 9, life: 420, maxLife: 720, dmg: 10, kb: 8, cars: 3, gap: 22, rideY: 1.2 }; // item KRL: 3 gerbong, 7 detik (lebih lama kalau di rel)
function trainLay(p, f) { // jurus Rel sambil naik kereta: rel muncul di belakang kereta
  const gy = groundAt(p.pos.x, p.pos.z, p.pos.y + .3), pt = [R2(p.pos.x), R2(gy > -Infinity ? gy : p.pos.y - .55), R2(p.pos.z)];
  let r = p.layRail;
  if (!r || r.dead || r.closed) { r = { id: ++G.uid, owner: f.slot, t: TPL.rel.life, pts: [], segs: [], closed: false }; G.rails.push(r); p.layRail = r; railAddPoint(r, pt); return; }
  const l = r.pts[r.pts.length - 1]; if (Math.hypot(pt[0] - l[0], pt[2] - l[2]) >= TPL.rel.step) railAddPoint(r, pt);
}
function driveTrain(p, f) { // dikendalikan Fatih: kembali true kalau kereta sudah digerakkan di sini
  const inp = f.rideIn || { x: 0, z: 0 }, il = Math.hypot(inp.x, inp.z), ix = il > .01 ? inp.x / il : 0, iz = il > .01 ? inp.z / il : 0, dist = DRIVE.speed * Math.min(1, il) * DT;
  if (f.railT > 0) { // mode rel: bebas ke mana saja, rel dipasang di belakang
    p.onRail = null; p.life = Math.max(p.life, 60);
    if (il < .15) return true;
    const want = Math.atan2(ix, iz), cur = Math.atan2(p.head.x, p.head.z); let d = want - cur; d = Math.atan2(Math.sin(d), Math.cos(d)); const ny = cur + clamp(d, -DRIVE.turn * 2, DRIVE.turn * 2);
    p.head = { x: Math.sin(ny), z: Math.cos(ny) };
    const free = (nx, nz) => { const gy = groundAt(nx, nz, p.pos.y + .9); return SOLIDS.some(b => !b.off && b !== SOLIDS[0] && nx > b.x1 - .4 && nx < b.x2 + .4 && nz > b.z1 - .4 && nz < b.z2 + .4 && p.pos.y < b.top - .3) || gy === -Infinity || gy > p.pos.y - .55 + .7 ? null : gy; };
    for (const [mx2, mz2] of [[p.head.x, p.head.z], [p.head.x, 0], [0, p.head.z]]) { // terhalang pohon atau tembok: meluncur menyamping
      const nx = p.pos.x + mx2 * dist, nz = p.pos.z + mz2 * dist, gy = (Math.abs(mx2) + Math.abs(mz2)) > .2 ? free(nx, nz) : null;
      if (gy !== null) { p.pos.x = nx; p.pos.z = nz; p.pos.y = gy + .55; trainLay(p, f); break; }
    }
    return true;
  }
  if (p.layRail && !p.layRail.dead) { const r = p.layRail, l = r.pts[r.pts.length - 1], gy = groundAt(p.pos.x, p.pos.z, p.pos.y + .3); if (!r.closed && Math.hypot(p.pos.x - l[0], p.pos.z - l[2]) > .2) railAddPoint(r, [R2(p.pos.x), R2(gy > -Infinity ? gy : p.pos.y - .55), R2(p.pos.z)]); p.layRail = null; } // ujung rel tepat di bawah kereta
  if (!p.onRail || p.onRail.r.dead) { const R = railFind(p.pos, p.head); if (R) p.onRail = R; else return false; } // tanpa rel: tidak bisa dikendalikan
  p.life = Math.max(p.life, 60);
  if (il < .15) return true; // di rel tanpa tombol arah: berhenti
  const R2x = railFind(p.pos, { x: ix, z: iz }); // belok ke rel lain yang searah tombol
  if (R2x && R2x.r !== p.onRail.r) { const [a, b] = railSeg(R2x.r, R2x.i), sx = (b[0] - a[0]) * R2x.dir, sz = (b[2] - a[2]) * R2x.dir, sl = Math.hypot(sx, sz) || 1; if ((sx * ix + sz * iz) / sl > .75) p.onRail = R2x; }
  if (p.head.x * ix + p.head.z * iz < -.2) p.onRail.dir *= -1; // tombol ke belakang: mundur
  if (!railMove(p, dist)) { /* ujung rel: berhenti di ujung */ }
  return true;
}
const OKGAS_MEL = [523, 659, 784, 659, 880, 784, 659, 587, 523, 587, 659, 784, 1047, 880, 784, 659]; // nada joget buatan sendiri (pentatonik riang)
function jogetNote(i) { if (muted) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, f0 = OKGAS_MEL[i % OKGAS_MEL.length];
  for (const [fq, ty, v] of [[f0, 'square', .035], [f0 / 2, 'triangle', .05]]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = ty; o.frequency.setValueAtTime(fq, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .18); } } catch (e) { } }
function jogetVibes(f) { // selama Ok Gas: tulisan "ok gas!!" dan not musik melayang, plus nada joget
  const n = TPL.joget.frames - f.jogetT;
  if (n % 30 === 0) { const sx = (n / 30) % 2 ? .35 : -.35; pop(f.pos.x + sx, f.pos.y + 3.1, f.pos.z, 'ok gas!!', '#ffd23a'); pop(f.pos.x - sx, f.pos.y + 3.6, f.pos.z, 'ok gas!!', '#ff8a3a'); }
  if (n % 9 === 0) { const a = Math.random() * 6.28, r = .7 + Math.random() * .5; pop(f.pos.x + Math.sin(a) * r, f.pos.y + 1.6 + Math.random() * .9, f.pos.z + Math.cos(a) * r, Math.random() < .5 ? '♪' : '♫', ['#7dff9b', '#9be7ff', '#ff9bd6', '#fff27d'][(n / 9 | 0) % 4]); }
  if (n % 14 === 0) jogetNote(n / 14 | 0);
}
function pingReady(f, o) { const s = o.wStreak && o.wStreak.get(f); return !!s && s.n >= OKGAS_T.streak; }
function pingUse(f, o) { const s = o.wStreak && o.wStreak.get(f); if (s) s.n = 0; } // tiap pentalan menghabiskan hitungan: butuh 3 pukulan beruntun lagi
function jogetTick(f) { // joget berputar: lawan yang tersenggol terpental-pental
  const tp = TPL.joget; if (f.ko || f.out) { f.jogetT = 0; return; } f.jogetT--; jogetVibes(f);
  for (const k of RES_T) if (f[k] > 0) f[k] = 0; if (f.hitstun > 0) f.hitstun = 0; if (f.tiedBy) { const p = f.tiedBy; p.caught = p.caught.filter(o => o !== f); f.tiedBy = null; } if (f.tieMesh) { fxGroup.remove(f.tieMesh); f.tieMesh = null; } f.tiedT = 0; // kebal efek magic selama joget
  const R = tp.r * scaleOf(f);
  for (const o of enemiesOf(f)) { if (o.ko || o.out || o.sucked || Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) > R || Math.abs(o.pos.y - f.pos.y) > 1.8) continue;
    const inK = G.kebuns && G.kebuns.some(K => K.owner === f && K.t > 0 && Math.hypot(o.pos.x - K.x, o.pos.z - K.z) < K.R + .5); // di dalam Domain Sawit: pingpong dengan pagar sawit
    if ((f.jogetHit.get(o) ?? -999) > G.t - tp.every) continue; f.jogetHit.set(o, G.t);
    const d = new THREE.Vector3(o.pos.x - f.pos.x, 0, o.pos.z - f.pos.z); if (d.lengthSq() < .01) d.set(1, 0, 0); d.normalize();
    const jc = f.jogetCnt || (f.jogetCnt = new Map()), n = (jc.get(o) || 0) + 1; // gebukan ke-1 dan ke-2 cuma damage, ke-3 mental, lalu hitung ulang dari nol
    if (n >= OKGAS_T.streak) { jc.set(o, 0); applyHit(f, o, tp.dmg, d, tp.kb, tp.kbV); pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'MENTAL!', '#ffcc33'); if (inK) { o.ping = { x: d.x * ULT_TPL.kebun.pingSpeed, z: d.z * ULT_TPL.kebun.pingSpeed, t: 60 }; o.vel.set(0, 0, 0); } } /* di Domain Sawit: meluncur lurus ke pagar sawit */
    else { jc.set(o, n); applyHit(f, o, tp.dmg, d, 0, 0, { soft: true }); o.ping = null; } } /* gebukan ke-1 dan ke-2: cuma damage, lawan tidak tertahan, tidak tersentak, tetap bebas bergerak */
  if (G.t % 6 === 0) hitShades(f, f.pos.x, f.pos.y + 1, f.pos.z, R, null, 1, tp.dmg);
  if (G.units && G.t % tp.every === 0) for (const u of enemyUnitsOf(f)) if ((u.kind === 'creep' || u.kind === 'neutral') && Math.hypot(u.x - f.pos.x, u.z - f.pos.z) < R + u.r) yoyoHit(f, u, tp.dmg);
  if (G.t % 8 === 0) G.parts.push(mkPart(f.pos.x + rnd(-1, 1), f.pos.y + rnd(.3, 2), f.pos.z + rnd(-1, 1), pick(['#ffcc33', '#ff5a7a', '#5ad1ff', '#7dff9b']), rnd(-1, 1), rnd(1, 2.5), rnd(-1, 1), 26, .08)); // konfeti joget
}
function kopdesMesh() { // Kopdes: warung koperasi kecil berdinding krem, atap hijau, papan nama, pintu, dan jendela beratap belang
  const g = new THREE.Group(), wall = pm('kdWall', () => toon('#f3e6c4')), roofM = pm('kdRoof', () => toon('#2f8a3a')), trim = pm('kdTrim', () => toon('#ffffff')), door = pm('kdDoor', () => toon('#6a3f22')), glass = pm('kdGlass', () => toon('#8fd3ff', { emissive: '#1a3a50' }));
  const sign = pm('kdSign', () => toon('#ffffff', { map: canvasTex('kopdesSign', 256, 64, (c, w, h) => { c.fillStyle = '#c62828'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.font = 'bold 42px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('KOPDES', w / 2, h / 2 + 2); }) }));
  const awn = pm('kdAwn', () => toon('#ffffff', { map: canvasTex('kopdesAwn', 64, 16, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#c62828'; c.fillRect(i * w / 8, 0, w / 8, h); } }) }));
  const body = withOutline(new THREE.Mesh(geo('kdBody', () => new THREE.BoxGeometry(2.4, 1.8, 2)), wall), 1.02); body.position.y = .9; g.add(body);
  const roof = withOutline(new THREE.Mesh(geo('kdRoofG', () => { const sh = new THREE.Shape(); sh.moveTo(-1.45, 0); sh.lineTo(1.45, 0); sh.lineTo(0, .9); sh.lineTo(-1.45, 0); const q = new THREE.ExtrudeGeometry(sh, { depth: 2.3, bevelEnabled: false }); q.translate(0, 0, -1.15); return q; }), roofM), 1.02); roof.position.y = 1.8; g.add(roof);
  const dr = new THREE.Mesh(geo('kdDoorG', () => new THREE.BoxGeometry(.6, 1.15, .04)), door); dr.position.set(-.5, .58, 1.01); g.add(dr);
  const wn = new THREE.Mesh(geo('kdWin', () => new THREE.BoxGeometry(.8, .55, .04)), glass); wn.position.set(.5, .95, 1.01); g.add(wn);
  const aw = new THREE.Mesh(geo('kdAwnG', () => new THREE.BoxGeometry(1, .05, .45)), awn); aw.position.set(.5, 1.32, 1.2); aw.rotation.x = .35; g.add(aw);
  const sg = new THREE.Mesh(geo('kdSignG', () => new THREE.BoxGeometry(1.6, .4, .05)), sign); sg.position.set(0, 1.6, 1.04); g.add(sg);
  for (const x of [-1.2, 1.2]) { const p = new THREE.Mesh(geo('kdTrimG', () => new THREE.BoxGeometry(.08, 1.8, .08)), trim); p.position.set(x, .9, 1.0); g.add(p); }
  return g; }
function spawnKopdes(f, under) {
  const T = TPL.kopdes, F = fwd(f), x = f.pos.x + (under ? 0 : F.x * 2.2), z = f.pos.z + (under ? 0 : F.z * 2.2), gy = groundAt(x, z, f.pos.y + 2), y = gy > -Infinity ? gy : f.pos.y;
  const old = G.shades.find(s => s.kopdes && !s.dead && s.owner === f); if (old) old.dead = true; // satu Kopdes per Dr. Wo
  const K = { id: ++G.shadeSeq, kind: 'kopdes', kopdes: true, owner: f, team: f.team, x, y, z, yaw: f.yaw + Math.PI, hp: T.hp, maxHp: T.hp, life: T.life, anim: 0, inside: [], cd: 0, riseT: under ? T.rise : 0 }; G.shades.push(K);
  { const cy = Math.abs(Math.cos(K.yaw)), sy = Math.abs(Math.sin(K.yaw)), hx = (cy * 1.2 + sy * 1) * .92, hz = (sy * 1.2 + cy * 1) * .92; // Kopdes = bangunan: padat, bisa dinaiki, menghalangi pandangan, bisa jadi tempat nyangkut sawit
    K.solid = { x1: x - hx, x2: x + hx, z1: z - hz, z2: z + hz, top: y + (under ? .05 : T.roofY), bottom: y - .2, kind: 'kopdes', K }; SOLIDS.push(K.solid); }
  sfx('build'); pop(x, y + 3.6, z, 'KOPDES BUKA!', '#7dff9b'); ring(x, y + .06, z, T.R, '#7dff9b'); return K;
}
const KD_HOLD = ['hitstun', 'windSlowT', ...RES_T]; // efek yang ditahan selama ritual memanggil Kopdes
function kdRitualGuard(f) { // ritual memanggil Kopdes tidak bisa dibatalkan: damage tetap masuk, efek (stun, domba, beku, dll) ditahan lalu terasa setelah ritual selesai
  if (!f.kdRitual && f.lungeAct) { lungeGuard(f); return; }
  const a = f.kdRitual; if (!a) return;
  if (f.ko || f.out || f.sucked) { f.kdRitual = null; f.kdHeld = null; return; }
  const H = f.kdHeld || (f.kdHeld = {});
  if (a.t >= a.dur) { f.kdRitual = null; let any = false; for (const k in H) if (H[k] > 0) { f[k] = Math.max(f[k] || 0, H[k]); any = true; } if (H.hsMagic) f.hsMagic = true; f.kdHeld = null; if (any) { if (f.hitstun > 0 || f.sheepT > 0 || f.frozenT > 0 || f.stoneT > 0) f.act = null; pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'EFEK MASUK!', '#ff9a5a'); } return; }
  if (f.act !== a) f.act = a; if (f.pullT > 0) f.pullT = 0;
  for (const k of KD_HOLD) if (f[k] > 0) { if (k === 'hitstun' && f.hsMagic) H.hsMagic = true; H[k] = Math.max(H[k] || 0, f[k]); f[k] = 0; } }
const LUNGE_BREAK = ['frozenT', 'sheepT', 'stoneT', 'rootT']; // efek yang benar-benar membatalkan jurus: beku, domba, batu, tertahan (bungkam, lambat, buta tidak)
function lungeGuard(f) { // Tusukan Langit: dorongan, terjeda, dan tarikan tidak membatalkan luncuran; pusing, beku, domba, batu dan sejenisnya membatalkan
  const a = f.lungeAct; if (f.ko || f.out || f.sucked || f.act && f.act !== a) { f.lungeAct = null; return; }
  const stun = f.hitstun > (f.flinchHs || 0) + 1 || f.tiedT > 0 || f.palmPin; f.flinchHs = 0;
  if (stun || LUNGE_BREAK.some(k => f[k] > 0)) { f.lungeAct = null; f.act = null; f.vel.x *= .2; f.vel.z *= .2; pop(f.pos.x, f.pos.y + 2.6, f.pos.z, 'LUNCURAN BATAL', '#ff8a8a'); return; }
  if (a.end || a.t >= a.dur) { f.lungeAct = null; return; }
  if (f.act !== a) f.act = a; if (f.pullT > 0) f.pullT = 0; if (f.hitstun > 0) f.hitstun = 0; // terjeda biasa diabaikan selama meluncur
}
function kopdesSealTex() { return canvasTex('kopdesSeal', 512, 512, (c, w, h) => { // retakan tanah dan segel: lingkaran dibagi 8, garis kasar dari luar ke dalam dengan bekas gores
  const cx = w / 2, cy = h / 2, R = w * .36, rng = seeded(4242), rr = () => rng() * 2 - 1; c.clearRect(0, 0, w, h); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = 'rgba(30,18,10,.95)'; // retakan tanah bercabang
  for (let k = 0; k < 12; k++) { let a = k / 12 * 6.283 + rr() * .2, r = R * .15, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y);
    while (r < w * .49) { r += 14 + rng() * 12; a += rr() * .25; x = cx + Math.cos(a) * r; y = cy + Math.sin(a) * r; c.lineTo(x, y); c.lineWidth = Math.max(1.5, 7 - r / w * 11);
      if (rng() < .22) { const b = a + rr() * .9, l = 18 + rng() * 26; c.moveTo(x, y); c.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); c.moveTo(x, y); } }
    c.stroke(); }
  const ink = (lw, col) => { c.strokeStyle = col; c.lineWidth = lw; // lingkaran segel, agak kasar
    c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.283, r = R + Math.sin(i * 1.7) * 2 + rr() * 2.5; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; let r = R * 1.22; c.beginPath(); c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); // garis pembagi 8 dari luar lingkaran ke dalam, tidak lurus
      while (r > R * .12) { r -= 9 + rng() * 7; const aa = a + rr() * .035; c.lineTo(cx + Math.cos(aa) * r + rr() * 2.2, cy + Math.sin(aa) * r + rr() * 2.2); } c.stroke();
      for (let q = 0; q < 5; q++) { const rq = R * (.25 + rng() * .95), aq = a + rr() * .04, px = cx + Math.cos(aq) * rq, py = cy + Math.sin(aq) * rq, ta = aq + 1.571 + rr() * .6, tl = 6 + rng() * 10; // geretan kecil di sepanjang garis
        c.beginPath(); c.moveTo(px - Math.cos(ta) * tl, py - Math.sin(ta) * tl); c.lineTo(px + Math.cos(ta) * tl * .6, py + Math.sin(ta) * tl * .6); c.stroke(); } } };
  ink(11, 'rgba(255,90,40,.35)'); ink(5, 'rgba(12,8,6,.95)');
}); }
function kopdesSeal(f, a) { // segel dan retakan di tanah selama gerakan memanggil
  const gy = groundAt(f.pos.x, f.pos.z, f.pos.y + 2), y = gy > -Infinity ? gy : f.pos.y;
  const m = new THREE.Mesh(geo('kdSealG', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ map: kopdesSealTex(), transparent: true, opacity: 0, depthWrite: false })); m.position.set(f.pos.x, y + .05, f.pos.z); m.rotation.y = f.yaw; m.scale.setScalar(.5); fxGroup.add(m);
  (G.kdSeals || (G.kdSeals = [])).push({ f, a, m, t: 0, done: false }); }
function updateKdSeals() { if (!G.kdSeals || !G.kdSeals.length) return; const T = TPL.kopdes;
  for (const S of G.kdSeals) { S.t++; if (!S.done && S.a.K) S.done = true;
    if (!S.done && (S.f.act !== S.a || S.f.ko)) { S.fade = S.fade || 1; } // digagalkan: segel memudar, Kopdes tidak muncul
    const grow = Math.min(1, S.t / T.cast); S.m.scale.setScalar(1.2 + 4.6 * grow); const life = S.done ? S.t - T.cast : 0, fadeOut = S.fade ? Math.max(0, 1 - (S.fade++) / 20) : S.done ? Math.max(0, 1 - Math.max(0, life - 40) / 60) : 1;
    S.m.material.opacity = Math.min(1, grow * 1.3) * fadeOut; if (fadeOut <= 0) { fxGroup.remove(S.m); S.m.material.dispose(); S.dead = true; } }
  G.kdSeals = G.kdSeals.filter(S => !S.dead); }
function kopdesExit(f, K) { f.sucked = null; K.inside = K.inside.filter(o => o !== f); const a = Math.random() * 6.28; f.pos.set(K.x + Math.sin(K.yaw) * 1.6 + Math.sin(a) * .3, K.y + .1, K.z + Math.cos(K.yaw) * 1.6 + Math.cos(a) * .3); f.vel.set(0, 0, 0); f.inv = Math.max(f.inv || 0, 20); pop(f.pos.x, f.pos.y + 2.4, f.pos.z, 'KELUAR KOPDES', '#7dff9b'); }
function kopdesEject(K) { K.ejected = true; if (K.solid) { K.solid.off = true; const si = SOLIDS.indexOf(K.solid); if (si >= 0) SOLIDS.splice(si, 1); K.solid = null; } for (const o of K.inside.slice()) if (o.sucked === K) kopdesExit(o, K); K.inside = []; spark(K.x, K.y + 1, K.z, '#f3e6c4', 16); }
function kopdesStep(K) {
  const T = TPL.kopdes; K.life--; K.anim++; if (K.solid) K.solid.top = K.y + Math.max(.05, T.roofY - 2.8 * (K.riseT / T.rise)); if (K.riseT > 0) { K.riseT--; K.rose = true; if (K.riseT % 3 === 0) for (let i = 0; i < 3; i++) G.parts.push(mkPart(K.x + rnd(-1.4, 1.4), K.y + .1, K.z + rnd(-1.2, 1.2), pick(['#6a5040', '#8a7060', '#3a2a20']), rnd(-1.5, 1.5), rnd(2, 4), rnd(-1.5, 1.5), 24, .14)); } if (K.hp <= 0 || K.life <= 0 || !K.owner) { K.dead = true; kopdesEject(K); pop(K.x, K.y + 2.6, K.z, K.hp <= 0 ? 'KOPDES ROBOH' : 'KOPDES TUTUP', '#f3e6c4'); return; }
  if (G.t % 60 === 0 && G.net !== 'client') { const f = K.owner;
    for (const o of G.fighters) { if (o.ko || o.out || Math.hypot(o.pos.x - K.x, o.pos.z - K.z) > T.R || Math.abs(o.pos.y - K.y) > 3) continue;
      if (o.team === K.team) { if (o.hp < o.maxHp) { const add = Math.min(T.regen, o.maxHp - o.hp); o.hp += add; pop(o.pos.x, o.pos.y + 2.4, o.pos.z, '+' + add, '#7dff9b'); } }
    }
    ring(K.x, K.y + .06, K.z, T.R, '#7dff9b'); }
}
function sawitMesh() { // dua tandan sawit dihubungkan tali (bukan tombak)
  const g = new THREE.Group(), fr = pm('sawitFr', () => toon('#a8321a', { emissive: '#2a0804' })), frD = pm('sawitFrD', () => toon('#2a120a')), stalk = pm('sawitSt', () => toon('#6a5a2a')), rope = pm('sawitRope', () => toon('#c9a66b'));
  for (const sx of [-1, 1]) { const b = new THREE.Group();
    const core = new THREE.Mesh(geo('sawitCore', () => new THREE.SphereGeometry(.2, 12, 10)), frD); core.scale.set(1, 1.2, 1); b.add(core);
    for (let i = 0; i < 22; i++) { const a = i * 2.39996, y = 1 - (i + .5) / 22 * 2, rr = Math.sqrt(1 - y * y); const f2 = new THREE.Mesh(geo('sawitFruit', () => new THREE.SphereGeometry(.06, 7, 6)), i % 3 ? fr : frD); f2.position.set(Math.cos(a) * rr * .21, y * .25, Math.sin(a) * rr * .21); b.add(f2); }
    const st = new THREE.Mesh(geo('sawitStalk', () => new THREE.CylinderGeometry(.03, .045, .16, 6)), stalk); st.position.y = .3; b.add(st);
    b.position.x = sx * .55; b.rotation.z = sx * -.4; g.add(b); }
  const r = new THREE.Mesh(geo('sawitRopeG', () => new THREE.CylinderGeometry(.018, .018, .8, 6).rotateZ(Math.PI / 2)), rope); r.position.y = .12; g.add(r);
  return g; }
function sawitBunch() { // satu tandan sawit (buat yang nancap di tembok atau batang)
  const b = new THREE.Group(), fr = pm('sawitFr', () => toon('#a8321a', { emissive: '#2a0804' })), frD = pm('sawitFrD', () => toon('#2a120a')), stalk = pm('sawitSt', () => toon('#6a5a2a'));
  const core = new THREE.Mesh(geo('sawitCore', () => new THREE.SphereGeometry(.2, 12, 10)), frD); core.scale.set(1, 1.2, 1); b.add(core);
  for (let i = 0; i < 22; i++) { const a = i * 2.39996, y = 1 - (i + .5) / 22 * 2, rr = Math.sqrt(1 - y * y); const f2 = new THREE.Mesh(geo('sawitFruit', () => new THREE.SphereGeometry(.06, 7, 6)), i % 3 ? fr : frD); f2.position.set(Math.cos(a) * rr * .21, y * .25, Math.sin(a) * rr * .21); b.add(f2); }
  const st = new THREE.Mesh(geo('sawitStalk', () => new THREE.CylinderGeometry(.03, .045, .16, 6)), stalk); st.position.y = .3; b.add(st);
  return b; }
const PIN_UP = new THREE.Vector3(0, 1, 0);
function pinVisStart(o, ax, ay, az, nx, nz, trunk) { // nyangkut: tandan kanan atas dan kiri bawah nancap di tembok atau batang, tali menyilang mengikat badan
  pinVisEnd(o); const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl; const rx = nz, rz = -nx, g = new THREE.Group(), rope = pm('pinRopeM', () => toon('#b08a4a')), ropeG = geo('pinRope', () => new THREE.CylinderGeometry(.035, .035, 1, 6).translate(0, .5, 0));
  const V = { g, anchors: [], ropes: [], rx, rz, nx, nz };
  for (const [sr, su] of [[1, .62], [-1, -.55]]) { const b = sawitBunch(), px = ax + rx * sr * .62 - nx * .04, py = ay + su, pz = az + rz * sr * .62 - nz * .04; b.position.set(px, py, pz); b.quaternion.setFromUnitVectors(PIN_UP, new THREE.Vector3(-nx, .25 * -su, -nz).normalize()); g.add(b);
    const r = new THREE.Mesh(ropeG, rope); g.add(r); V.anchors.push(new THREE.Vector3(px, py, pz)); V.ropes.push({ m: r, sr, su }); }
  if (trunk) { const ring = new THREE.Mesh(geo('pinTrunkRing', () => new THREE.TorusGeometry(.37, .045, 6, 18).rotateX(Math.PI / 2)), rope); ring.position.set(trunk.x, ay, trunk.z); g.add(ring); const ring2 = ring.clone(); ring2.position.y = ay - .35; g.add(ring2); } // tali melilit batang
  fxGroup.add(g); o.pinVis = V; o.yaw = Math.atan2(nx, nz); pinVisUpdate(o); }
function pinVisUpdate(o) { const V = o.pinVis; if (!V) return; V.g.visible = !o.ko && !o.out; o.yaw = Math.atan2(V.nx, V.nz); // punggung menempel tembok, menghadap ke depan
  for (let i = 0; i < V.ropes.length; i++) { const R = V.ropes[i], a = V.anchors[i], b = new THREE.Vector3(o.pos.x - V.rx * R.sr * .18, o.pos.y + 1.05 - R.su * .35, o.pos.z - V.rz * R.sr * .18), d = b.clone().sub(a), L = d.length() || .01; // tali menyilang ke sisi badan yang berlawanan
    R.m.position.copy(a); R.m.scale.set(1, L, 1); R.m.quaternion.setFromUnitVectors(PIN_UP, d.divideScalar(L)); } }
function pinVisEnd(o) { if (o.pinVis) { fxGroup.remove(o.pinVis.g); o.pinVis = null; } }
function tieMesh() { // tali yang melilit lawan yang kena sawit
  const g = new THREE.Group(), rope = pm('sawitRope', () => toon('#c9a66b'));
  for (const y of [.75, 1.05]) { const t = new THREE.Mesh(geo('tieRing', () => new THREE.TorusGeometry(.42, .035, 6, 20).rotateX(Math.PI / 2)), rope); t.position.y = y; g.add(t); }
  return g; }
function spawnSawit(f, j) {
  const tp = TPL.sawit, F = fwd(f), sc = scaleOf(f);
  const p = { sawit: true, pos: new THREE.Vector3(f.pos.x + F.x * .8, f.pos.y + 1.1 * sc, f.pos.z + F.z * .8), dir: { x: F.x, z: F.z }, owner: f, dist: 0, oilD: 0, caught: [], life: 200, col: j.warna, shape: 'sawit', spin: 0 };
  p.id = ++G.uid; p.mesh = new THREE.Group(); p.mesh.add(sawitMesh()); p.mesh.position.copy(p.pos); fxGroup.add(p.mesh); G.proj.push(p); sfx('throw');
}
function palmPinStart(o, K, tr) { // nyangkut di monster sawit 3 detik: diikat tali ke batang, kalau dipentalkan ditarik balik
  palmPinEnd(o); const tp = TPL.sawit; o.palmPin = { K, tr, t: tp.stun, x: o.pos.x, z: o.pos.z, ox: 0, oz: 0, oy: 0 }; o.hitstun = Math.max(o.hitstun, tp.stun); o.hsMagic = true; o.tiedT = tp.stun;
  if (!o.tieMesh) { o.tieMesh = tieMesh(); fxGroup.add(o.tieMesh); }
  const nx = o.pos.x - tr.x, nz = o.pos.z - tr.z, nl = Math.hypot(nx, nz) || 1; pinVisStart(o, tr.x + nx / nl * .3, tr.y + 1.2, tr.z + nz / nl * .3, nx, nz, { x: tr.x, z: tr.z }); // tandan nancap di batang monster, tali melilit batang
}
function palmPinRope(o) { pinVisUpdate(o); const pp = o.palmPin; if (!pp || !pp.rope) return; const a = new THREE.Vector3(pp.tr.x, pp.tr.y + 1.3, pp.tr.z), b = new THREE.Vector3(o.pos.x, o.pos.y + 1.1, o.pos.z), d = b.clone().sub(a), L = d.length() || .01;
  pp.rope.position.copy(a); pp.rope.scale.set(1, L, 1); pp.rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(L)); }
function palmPinEnd(o) { const pp = o.palmPin; if (!pp) return; if (pp.rope) fxGroup.remove(pp.rope); o.palmPin = null; pinVisEnd(o); }
function sawitRelease(p, pinned) { // sawit berhenti: lawan yang terseret lepas, kalau nancap di pohon atau bangunan pusing 3 detik
  const tp = TPL.sawit;
  for (const o of p.caught) { o.tiedBy = null; if (o.tieMesh) { fxGroup.remove(o.tieMesh); o.tieMesh = null; } if (o.ko || o.out) continue;
    o.hitstun = Math.max(o.hitstun, pinned ? tp.stun : tp.endStun); o.hsMagic = true; o.vel.set(0, 0, 0); if (pinned) { o.tiedT = tp.stun; pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'NANCAP! PUSING', '#ffb347'); } }
  if (pinned) { spark(p.pos.x, p.pos.y, p.pos.z, '#ffb347', 14); sfx('boom'); }
  p.dead = true;
}
function updateSawit(p) {
  const tp = TPL.sawit, f = p.owner, step = tp.speed * DT; p.life--;
  if (!f || f.out) { sawitRelease(p, false); return; }
  const nx = p.pos.x + p.dir.x * step, nz = p.pos.z + p.dir.z * step;
  const wall = SOLIDS.find(b => !b.off && b !== SOLIDS[0] && nx > b.x1 && nx < b.x2 && nz > b.z1 && nz < b.z2 && p.pos.y < b.top && p.pos.y > (b.bottom ?? -99));
  if (wall) { const caught = p.caught.slice(); for (const o of caught) { o.pos.x = p.pos.x - p.dir.x * .45; o.pos.z = p.pos.z - p.dir.z * .45; } sawitRelease(p, true); // nancap di pohon, peti, tembok, atau menara
    for (const o of caught) { if (o.ko || o.out) continue; if (!o.tieMesh) { o.tieMesh = tieMesh(); fxGroup.add(o.tieMesh); } const tree = wall.tree || wall.kind === 'pohon' ? { x: (wall.x1 + wall.x2) / 2, z: (wall.z1 + wall.z2) / 2 } : null; pinVisStart(o, p.pos.x + p.dir.x * .12, o.pos.y + 1.15, p.pos.z + p.dir.z * .12, -p.dir.x, -p.dir.z, tree); }
    return; }
  if (G.kebuns) for (const K of G.kebuns) { if (K.t <= 20 || ULT_TPL.kebun.frames - K.t < 20) continue; // nancap di monster sawit: tetap nyangkut dan dipukuli
    const hitT = K.trees.find(t => Math.hypot(t.x - nx, t.z - nz) < .6), dk = Math.hypot(nx - K.x, nz - K.z);
    if (p.sx === undefined) { p.sx = p.pos.x; p.sz = p.pos.z; } const din = Math.hypot(p.sx - K.x, p.sz - K.z) < K.R; // dari dalam: lewat pinggir arena; dari luar: masuk pinggir arena
    const tr = hitT || (p.caught.length && (Math.abs(dk - K.R) < .65 || (din ? dk > K.R : dk < K.R)) ? K.trees.reduce((b, t) => Math.hypot(t.x - nx, t.z - nz) < Math.hypot(b.x - nx, b.z - nz) ? t : b) : null); // lewat sela antar monster tetap nyangkut ke monster terdekat
    if (tr) { const rx = (tr.x - K.x) / K.R, rz = (tr.z - K.z) / K.R, sd = Math.hypot(p.pos.x - K.x, p.pos.z - K.z) <= K.R ? -1 : 1; // dari dalam nyangkut di sisi dalam, dari luar di sisi luar
      const caught = p.caught.slice(); sawitRelease(p, true);
      for (const o of caught) { if (o.ko || o.out) continue; o.pos.x = tr.x + rx * sd * .75; o.pos.z = tr.z + rz * sd * .75; o.vel.set(0, 0, 0); palmPinStart(o, K, tr); }
      return; } }
  p.pos.x = nx; p.pos.z = nz; p.dist += step; p.oilD += step;
  const gy = groundAt(p.pos.x, p.pos.z, p.pos.y + 1); if (gy > -Infinity) p.pos.y += ((gy + 1.1) - p.pos.y) * .3;
  if (p.oilD >= tp.oilEvery) { p.oilD = 0; addOil(p.pos.x, p.pos.z, gy > -Infinity ? gy : p.pos.y - 1.1); } // tumpahan minyak di jalur
  if (!p.caught.length) for (const o of enemiesOf(f)) { if (o.ko || o.out || o.sucked || !(o.shieldT > 0 || (o.frontT > 0 && frontOf(o, p.pos))) || !(hitsCyl(o, p.pos.x, p.pos.y, p.pos.z, tp.r + .45) || hitsCyl(o, p.pos.x, p.pos.y - 1.2, p.pos.z, tp.r + .45))) continue; // kena tameng dari depan: sawit memantul balik ke pelempar
    p.dir.x *= -1; p.dir.z *= -1; p.owner = o; p.dist = 0; p.life = Math.max(p.life, 90); p.sx = undefined; p.hitU = null; p.pos.x += p.dir.x * .5; p.pos.z += p.dir.z * .5; sfx('block'); spark(p.pos.x, p.pos.y, p.pos.z, o.frontT > 0 ? '#ffe58a' : '#9be7ff', 10); pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'SAWIT MEMANTUL!', '#ffe58a'); return; }
  for (const o of enemiesOf(f)) { if (o.ko || o.out || o.sucked || o.tiedBy || o.palmPin || (p.skip && p.skip.has(o)) || !(hitsCyl(o, p.pos.x, p.pos.y, p.pos.z, tp.r) || hitsCyl(o, p.pos.x, p.pos.y - 1.2, p.pos.z, tp.r))) continue; // lawan yang sedang terpental rendah tetap kena
    if (applyHit(f, o, tp.dmg, new THREE.Vector3(p.dir.x, 0, p.dir.z), 0, 0, {})) { if (o.lungeAct) { (p.skip || (p.skip = new Set())).add(o); continue; } o.tiedBy = p; p.caught.push(o); o.act = null; if (!o.tieMesh) { o.tieMesh = tieMesh(); fxGroup.add(o.tieMesh); } pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'KEIKET SAWIT!', '#ffb347'); } }
  hitShades(f, p.pos.x, p.pos.y, p.pos.z, tp.r, p, 1, tp.dmg);
  if (G.units) for (const u of enemyUnitsOf(f)) if ((u.kind === 'creep' || u.kind === 'neutral') && !(p.hitU || (p.hitU = new Set())).has(u) && Math.hypot(u.x - p.pos.x, u.z - p.pos.z) < tp.r + u.r) { p.hitU.add(u); yoyoHit(f, u, tp.dmg); }
  for (const o of p.caught) { if (o.ko || o.out) continue; o.pos.x = p.pos.x - p.dir.x * .3; o.pos.z = p.pos.z - p.dir.z * .3; const og = groundAt(o.pos.x, o.pos.z, o.pos.y + 1); if (og > -Infinity) o.pos.y = og; o.vel.set(0, 0, 0); o.hitstun = Math.max(o.hitstun, 10); o.act = null; }
  if (p.dist >= tp.range || p.life <= 0) { sawitRelease(p, false); return; }
  p.mesh.position.copy(p.pos); p.mesh.rotation.y += .35;
}
function addOil(x, z, y) { // minyak sawit tumpah: licin seperti es selama 8 detik
  if (!G.oils) G.oils = []; const tp = TPL.sawit;
  const m = new THREE.Mesh(geo('oilDisc', () => new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2)), new THREE.MeshStandardMaterial({ color: '#c8901a', emissive: '#3a2400', roughness: .05, metalness: .3, transparent: true, opacity: .72, depthWrite: false }));
  m.scale.setScalar(tp.oilR * rnd(.85, 1.15)); m.position.set(x + rnd(-.2, .2), y + .03, z + rnd(-.2, .2)); m.renderOrder = 3; fxGroup.add(m);
  G.oils.push({ x: m.position.x, z: m.position.z, y, r: m.scale.x, life: tp.oilLife, m });
}
function onOil(f) { if (!G || !G.oils || !f.onGround) return false; for (const o of G.oils) if (Math.abs(f.pos.y - o.y) < .45 && Math.hypot(f.pos.x - o.x, f.pos.z - o.z) < o.r) return true; return false; }
function updateOils() { if (!G.oils || !G.oils.length) return; for (const o of G.oils) { o.life--; o.m.material.opacity = .72 * Math.min(1, o.life / 60); if (o.life <= 0) { fxGroup.remove(o.m); o.m.material.dispose(); } } G.oils = G.oils.filter(o => o.life > 0); }
function spawnHook(f, j, range) { // range: jangkauan lain (item Rante Kail)
  const tp = TPL.kait, F = fwd(f), sc = scaleOf(f);
  const p = { pos: new THREE.Vector3(f.pos.x + F.x * .7, f.pos.y + 1.15 * sc, f.pos.z + F.z * .7), vel: new THREE.Vector3(F.x * tp.speed, 0, F.z * tp.speed), g: 0, r: .3, dmg: tp.dmg, kb: 0, shape: 'kait', col: j.warna, owner: f, life: 200, spin: 0, hook: 'out', dist: 0, range: range || 0 };
  p.id = ++G.uid; p.mesh = projMesh('kait', p.col, .3); p.mesh.position.copy(p.pos); G.proj.push(p); sfx('throw');
}
function updateHook(p) {
  const f = p.owner, tp = TPL.kait;
  if (!f || f.ko || f.out) { p.dead = true; return; }
  const hand = new THREE.Vector3(f.pos.x, f.pos.y + 1.15 * scaleOf(f), f.pos.z);
  if (p.hook === 'out') {
    const step = tp.speed * DT; p.pos.addScaledVector(p.vel, DT); p.dist += step;
    hitShades(f, p.pos.x, p.pos.y, p.pos.z, p.r, p, 1, p.dmg); // kait juga kena Panglima Bara
    for (const o of enemiesOf(f)) {
      if (!hitsCyl(o, p.pos.x, p.pos.y, p.pos.z, p.r)) continue;
      if (applyHit(f, o, p.dmg, p.vel.clone().normalize(), 0, 0, { fixed: true }) && !o.lungeAct) { p.hook = 'tarik'; p.tgt = o; p.t = 0; o.hitstun = Math.max(o.hitstun, 40); pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'KENA KAIT!', p.col); }
      else p.hook = 'balik';
      break;
    }
    if (p.hook === 'out') {
      const wall = groundAt(p.pos.x, p.pos.z, p.pos.y + .6) > p.pos.y - .2 || SOLIDS.some(b => !b.off && p.pos.x > b.x1 - .2 && p.pos.x < b.x2 + .2 && p.pos.z > b.z1 - .2 && p.pos.z < b.z2 + .2 && p.pos.y < b.top + .1 && p.pos.y > (b.bot ?? -1));
      if (wall) { p.hook = 'nempel'; p.t = 0; p.anchor = p.pos.clone(); f.pullT = 60; f.act = null; sfx('block'); pop(p.pos.x, p.pos.y + .6, p.pos.z, 'NYANGKUT!', p.col); }
      else if (p.dist > (p.range || tp.range)) p.hook = 'balik';
    }
  } else if (p.hook === 'tarik') {
    const o = p.tgt, F = fwd(f), dest = new THREE.Vector3(f.pos.x + F.x * 1.3, f.pos.y, f.pos.z + F.z * 1.3), d = new THREE.Vector3(dest.x - o.pos.x, 0, dest.z - o.pos.z), L = d.length();
    p.t++; o.hitstun = Math.max(o.hitstun, 12); o.act = null;
    if (L < .6 || p.t > 50 || o.ko || o.out) { o.vel.x = o.vel.z = 0; p.dead = true; }
    else { d.multiplyScalar(Math.min(18, L * 9) / L); o.vel.x = d.x; o.vel.z = d.z; o.vel.y = Math.max(o.vel.y, 0); }
    p.pos.set(o.pos.x, o.pos.y + 1.1, o.pos.z);
  } else if (p.hook === 'nempel') { // Ruciken ketarik ke titik kait
    p.t++; const d = new THREE.Vector3(p.anchor.x - f.pos.x, 0, p.anchor.z - f.pos.z), L = d.length();
    if (L < 1.1 || p.t > 45 || f.hitstun > 0) { f.pullT = 0; f.vel.x *= .3; f.vel.z *= .3; p.dead = true; }
    else { d.multiplyScalar(tp.pull / L); f.vel.x = d.x; f.vel.z = d.z; f.vel.y = clamp((p.anchor.y - .9 - f.pos.y) * 4, -4, 9); f.pullT = 2; if (L > (p.lastL ?? 99) - .01 && p.t > 6) { f.pullT = 0; p.dead = true; } p.lastL = L; }
    p.pos.copy(p.anchor);
  } else {
    const d = hand.clone().sub(p.pos), L = d.length(); if (L < 1) p.dead = true; else p.pos.addScaledVector(d, Math.min(1, tp.speed * 1.3 * DT / L));
  }
  p.mesh.position.copy(p.pos); p.mesh.rotation.y = f.yaw;
  drawChain(p, hand, p.pos);
}
function drawChain(holder, a, b) {
  if (!holder.chain) { holder.chain = new THREE.Mesh(geo('chain', () => new THREE.CylinderGeometry(.03, .03, 1, 5).rotateX(Math.PI / 2).translate(0, 0, .5)), pm('chainM', () => new THREE.MeshBasicMaterial({ color: '#cfd8e3' }))); fxGroup.add(holder.chain); }
  const L = a.distanceTo(b); holder.chain.position.copy(a); holder.chain.lookAt(b); holder.chain.scale.set(1, 1, Math.max(.01, L));
}
function spawnWandShot(f) { // pukulan peri: bintang dari tongkat, mengarah ke lawan terdekat di depan
  const F = fwd(f), from = new THREE.Vector3(f.pos.x + F.x * .6, f.pos.y + 1.3, f.pos.z + F.z * .6);
  let best = null, bd = 18; for (const o of enemiesOf(f)) { if (o.invisT > 0 || !teamSees(f.team, o)) continue; const d = o.pos.distanceTo(f.pos), dx = o.pos.x - f.pos.x, dz = o.pos.z - f.pos.z; if (d < bd && (dx * F.x + dz * F.z) / (Math.hypot(dx, dz) || 1) > .3) { bd = d; best = o; } }
  const dir = best ? new THREE.Vector3(best.pos.x, best.pos.y + 1, best.pos.z).sub(from).normalize() : new THREE.Vector3(F.x, -.25, F.z).normalize();
  const basic = !(f.fairyT > 0), T = TPL.tembak_tongkat;
  if (basic && best && bd > T.range + .6) best = null; // tembakan biasa: jarak pendek
  const dir2 = basic && !best ? new THREE.Vector3(F.x, -.08, F.z).normalize() : dir;
  const p = basic ? { pos: from, vel: dir2.multiplyScalar(T.speed), g: 0, r: .22, dmg: T.dmg, kb: .4, shape: 'bintang', col: f.d.warnaSerang, owner: f, life: Math.round(T.range / T.speed * 60), spin: 10, normal: true }
    : { pos: from, vel: dir.multiplyScalar(22), g: 0, r: .28, dmg: ULT_TPL.peri.shotDmg, kb: 0, shape: 'bintang', col: f.d.pamungkas.warna, owner: f, life: 60, spin: 8, hold: true };
  p.id = ++G.uid; p.mesh = projMesh('bintang', p.col, p.r); p.mesh.position.copy(p.pos); G.proj.push(p); sfx('throw');
}
function spawnBasket(f, j, opt = {}) {
  const tp = TPL.basket, sc = scaleOf(f), F = fwd(f), r = tp.size * sc;
  const p = opt.cos
    ? { pos: new THREE.Vector3(opt.x, f.pos.y + 1.3, opt.z), vel: new THREE.Vector3(0, -9, 0), g: 22, r, dmg: 0, kb: 0, shape: 'basket', col: '#ff8a2a', owner: f, life: 40, spin: 6, bounce: true, cos: true }
    : { pos: new THREE.Vector3(f.pos.x + F.x * .7, f.pos.y + 1.0 * sc, f.pos.z + F.z * .7), vel: new THREE.Vector3(F.x * tp.speed, 0, F.z * tp.speed), g: 0, r, dmg: tp.dmg, kb: tp.kb, shape: 'basket', col: '#ff8a2a', owner: f, life: tp.flat, total: tp.life, spin: 14, bounce: true, walls: 0, hitAt: new Map() };
  if (!opt.cos && G.domain && inDomain(f.pos.x, f.pos.z)) { const D = G.domain; p.pos.x = clamp(p.pos.x, D.x1 + r, D.x2 - r); p.pos.z = clamp(p.pos.z, D.z1 + r, D.z2 - r); } // dilempar dari dalam lapangan: mulai di dalam lapangan juga
  p.id = ++G.uid; p.mesh = projMesh('basket', p.col, r); p.mesh.position.copy(p.pos); G.proj.push(p);
  if (!opt.cos) sfx('throw');
}
function spawnTennis(f) { // item Bola Tenis: lemparan mantul seperti bola basket Kazuki, sedikit lebih kecil
  const tp = TPL.basket, sc = scaleOf(f), F = fwd(f), r = .3 * sc;
  const p = { pos: new THREE.Vector3(f.pos.x + F.x * .7, f.pos.y + 1.0 * sc, f.pos.z + F.z * .7), vel: new THREE.Vector3(F.x * tp.speed, 0, F.z * tp.speed), g: 0, r, dmg: 6, kb: tp.kb, shape: 'tenis', col: '#d8f03a', owner: f, life: tp.flat, total: tp.life, spin: 16, bounce: true, walls: 0, hitAt: new Map() };
  p.id = ++G.uid; p.mesh = projMesh('tenis', p.col, r); p.mesh.position.copy(p.pos); G.proj.push(p); sfx('throw');
}
function bounceProj(p, prev) {
  // bola lempar terbang lurus dan mantul di setiap bangunan; tiap kali mantul, waktunya disambung lagi (batas total 10 detik)
  const r = p.r, LIST = G.domain && !p.cos ? SOLIDS.concat(G.domain.walls) : SOLIDS;
  for (let si = 0; si < LIST.length; si++) {
    const b = LIST[si]; if (b.off) continue;
    if (p.pos.x < b.x1 - r || p.pos.x > b.x2 + r || p.pos.z < b.z1 - r || p.pos.z > b.z2 + r || p.pos.y < b.bottom - r || p.pos.y > b.top + r) continue;
    if (p.cos) { if (prev.y >= b.top + r - .05) { p.pos.y = b.top + r; p.vel.y = Math.abs(p.vel.y) * .6; } return; }
    if (prev.y >= b.top + r - .02 && p.vel.y <= 0) { p.pos.y = b.top + r; p.vel.y = Math.abs(p.vel.y); continue; } // menyentuh atap bangunan: lewat di atasnya
    const outX = prev.x <= b.x1 - r + .001 || prev.x >= b.x2 + r - .001, outZ = prev.z <= b.z1 - r + .001 || prev.z >= b.z2 + r - .001;
    if (!outX && !outZ) continue; // sudah di dalam (misal dilempar sambil nempel tembok): biarkan keluar dulu
    if (outX) { p.vel.x = -p.vel.x; p.pos.x = prev.x; }
    if (outZ) { p.vel.z = -p.vel.z; p.pos.z = prev.z; }
    p.walls++; p.life = Math.min(p.total, TPL.basket.flat); p.hitAt.clear();
    sfx('hit'); spark(p.pos.x, p.pos.y, p.pos.z, '#ffb36b', 6);
    return true;
  }
}
function updateProj() {
  for (const p of G.proj) {
    if (p.bounce) {
      p.life--; if (p.total != null && --p.total <= 0) p.dead = true;
      if (!p.cos && G.domain) { // di dalam arena: bola 2x lebih cepat dan tidak habis selama arena masih ada
        const inside = inDomain(p.pos.x, p.pos.z), base = TPL.basket.speed * (inside ? ULT_TPL.arena.ballMul : 1), hv = Math.hypot(p.vel.x, p.vel.z);
        if (hv > .01) { p.vel.x *= base / hv; p.vel.z *= base / hv; }
        if (inside) { p.total = Math.max(p.total, G.domain.t); p.life = Math.max(p.life, 30); }
      }
      const N = p.cos ? 1 : 4; // dipecah 4 langkah supaya bola cepat tidak menembus tembok tipis
      for (let k = 0; k < N && !p.dead; k++) {
        const prev = p.pos.clone(); p.vel.y -= p.g * DT / N; p.pos.addScaledVector(p.vel, DT / N);
        bounceProj(p, prev); kebunBounce(p);
        if (!p.cos && G.domain && inDomain(prev.x, prev.z) && !inDomain(p.pos.x, p.pos.z)) { const D = G.domain; // bola di dalam lapangan tidak bisa keluar
          if (p.pos.x <= D.x1 || p.pos.x >= D.x2) p.vel.x = -p.vel.x; if (p.pos.z <= D.z1 || p.pos.z >= D.z2) p.vel.z = -p.vel.z;
          p.pos.x = clamp(p.pos.x, D.x1 + .05, D.x2 - .05); p.pos.z = clamp(p.pos.z, D.z1 + .05, D.z2 - .05); p.hitAt.clear(); }
        if (!p.cos) hitProps(p.owner, p.pos.x, p.pos.y, p.pos.z, p.r, p, 1);
        if (!p.cos) for (const o of G.fighters) {
          if (o === p.owner || o.ko || o.out || (p.owner && o.team === p.owner.team)) continue;
          if ((p.hitAt.get(o) || -999) > G.t - TPL.basket.perHit) continue;
          if (hitsCyl(o, p.pos.x, p.pos.y, p.pos.z, p.r)) {
            p.hitAt.set(o, G.t);
            if (o.shieldT > 0 || (o.frontT > 0 && frontOf(o, p.pos))) { p.vel.x *= -1; p.vel.z *= -1; p.owner = o; p.hitAt.clear(); sfx('block'); break; }
            const dir = new THREE.Vector3(p.vel.x, 0, p.vel.z); if (dir.lengthSq() < .01) dir.set(o.pos.x - p.pos.x, 0, o.pos.z - p.pos.z); if (dir.lengthSq() < .0001) dir.set(1, 0, 0); dir.normalize();
            applyHit(p.owner && !p.owner.out ? p.owner : null, o, p.dmg, dir, p.kb, 4, { proj: true, blind: p.shape === 'gelap', fixed: !!p.fixedDmg, normal: !!p.normal });
            break;
          }
        }
      }
      p.mesh.position.copy(p.pos); p.mesh.rotation.x += p.spin * DT; p.mesh.rotation.z += p.spin * .4 * DT;
      if (!p.cos && G.t % 2) G.parts.push(mkPart(p.pos.x, p.pos.y, p.pos.z, '#ffb36b', 0, 0, 0, 10, .1));
      if (p.pos.y < -15) p.dead = true;
      if ((p.dead || p.life <= 0) && !p.cos) spark(p.pos.x, p.pos.y, p.pos.z, p.col, 6);
      if (p.dead || p.life <= 0) fxGroup.remove(p.mesh);
      continue;
    }
    if (p.train) { updateTrain(p); if (p.dead) fxGroup.remove(p.mesh); continue; }
    if (p.boat) { updateBoat(p); if (p.dead) fxGroup.remove(p.mesh); continue; }
    if (p.sawit) { updateSawit(p); if (p.dead) fxGroup.remove(p.mesh); continue; }
    if (p.field) { updateMagnet(p); if (p.dead) fxGroup.remove(p.mesh); continue; }
    if (p.shape === 'misil') { p.life--; updateMissile(p); continue; }
    if (p.pierce) { updatePierce(p); continue; }
    if (p.hook) { p.life--; updateHook(p); if (p.dead || p.life <= 0) { fxGroup.remove(p.mesh); if (p.chain) fxGroup.remove(p.chain); } continue; }
    p.life--; p.vel.y -= p.g * DT; p.pos.addScaledVector(p.vel, DT); kebunBounce(p);
    p.mesh.position.copy(p.pos);
    if (p.shape === 'api') p.mesh.rotation.set(0, Math.atan2(p.vel.x, p.vel.z), 0), p.mesh.children[0].rotation.x = Math.PI / 2;
    else { p.mesh.rotation.y += p.spin * DT; p.mesh.rotation.x += p.spin * .5 * DT; }
    if (p.shape === 'gelap') { p.mesh.scale.setScalar(p.r * (1 + Math.sin(G.t * .5) * .1)); if (p.mesh.userData.ring) p.mesh.userData.ring.rotation.z += .25; if (G.t % 2) G.parts.push(mkPart(p.pos.x, p.pos.y, p.pos.z, G.t % 4 ? '#1a0b2e' : p.col, rnd(-.7, .7), rnd(-.7, .7), rnd(-.7, .7), 16, .1)); }
    if (p.shape === 'energi') { p.mesh.scale.setScalar(p.r * (1 + Math.sin(G.t * .6) * .12)); if (G.t % 2) G.parts.push(mkPart(p.pos.x, p.pos.y, p.pos.z, p.col, rnd(-.6, .6), rnd(-.6, .6), rnd(-.6, .6), 14, .08)); }
    if (p.normal && p.owner && G.items.length && hitItems(p.owner, p.pos.x, p.pos.y, p.pos.z, p.r, p)) p.dead = true; // tembakan biasa juga bisa memecah item
    for (const o of G.fighters) {
      if (o === p.owner || o.ko || o.out || p.dead || (p.owner && o.team === p.owner.team)) continue;
      if (hitsCyl(o, p.pos.x, p.pos.y, p.pos.z, p.r)) {
        if (o.shieldT > 0 || (o.frontT > 0 && frontOf(o, p.pos))) { p.vel.x *= -1.1; p.vel.z *= -1.1; p.owner = o; sfx('block'); spark(p.pos.x, p.pos.y, p.pos.z, o.frontT > 0 ? '#ffe58a' : '#9be7ff', 6); if (o.frontT > 0) pop(o.pos.x, o.pos.y + 2.3, o.pos.z, 'MEMANTUL!', '#ffe58a'); break; }
        const at = p.owner && !p.owner.out ? p.owner : null;
        const dir = new THREE.Vector3(p.vel.x, 0, p.vel.z); if (dir.lengthSq() < .01) dir.set(o.pos.x - p.pos.x, 0, o.pos.z - p.pos.z); if (dir.lengthSq() < .0001) dir.set(1, 0, 0); dir.normalize();
        const ok = applyHit(at, o, p.dmg, dir, p.kb, p.hold ? 0 : 4, { proj: true, blind: p.shape === 'gelap', fixed: !!p.fixedDmg, normal: !!p.normal });
        if (ok && p.hold) { o.slowT = ULT_TPL.peri.holdT; o.rootT = ULT_TPL.peri.rootT; o.vel.x = o.vel.z = 0; pop(o.pos.x, o.pos.y + 2.4, o.pos.z, 'TERTAHAN', '#ffb6e6'); }
        p.dead = true; break;
      }
    }
    if (!p.dead && hitProps(p.owner, p.pos.x, p.pos.y, p.pos.z, p.r, p, 1)) p.dead = true;
    if (!p.dead && groundAt(p.pos.x, p.pos.z, p.pos.y + .6) > p.pos.y) { hitProps(p.owner, p.pos.x, Math.min(p.pos.y, .5), p.pos.z, p.r + .3, p, 1); p.dead = true; }
    if (p.pos.y < -15) p.dead = true;
    if (p.dead) spark(p.pos.x, p.pos.y, p.pos.z, p.col, 6);
    if ((p.dead || p.life <= 0) && p.splash && !p.splashed) { p.splashed = true; addPuddle(p.pos.x, p.pos.z, TPL.bolaair.pud, p.pos.y - 1.2); for (let k = 0; k < 14; k++) G.parts.push(mkPart(p.pos.x, p.pos.y, p.pos.z, k % 3 ? '#4fb8ff' : '#ffffff', rnd(-4, 4), rnd(1, 5), rnd(-4, 4), 20, .13)); sfx('hit'); } // bola air pecah jadi genangan
    if (p.dead || p.life <= 0) fxGroup.remove(p.mesh);
  }
  G.proj = G.proj.filter(p => !p.dead && p.life > 0);
}

/* ---- tanah & tabrakan ---- */
function groundAt(x, z, fromY) { // permukaan tertinggi di bawah fromY
  let best = -Infinity;
  if (STAGE.terrain && Math.abs(x) < STAGE.bounds.x2 && Math.abs(z) < STAGE.bounds.z2) { const h = STAGE.terrain(x, z); if (h <= fromY + .05) best = h; } // tanah bergelombang Perang Menara
  for (const s of SOLIDS) if (!s.off && x > s.x1 && x < s.x2 && z > s.z1 && z < s.z2 && s.top <= fromY + .05 && s.top > best) best = s.top;
  for (const s of ONEWAY) if (x > s.x1 && x < s.x2 && z > s.z1 && z < s.z2 && s.top <= fromY + .05 && s.top > best) best = s.top;
  return best;
}
function collide(f, prevY) {
  const was = f.onGround; f.onGround = false; const R = .42, E = .18;
  if (STAGE.terrain) terrainCollide(f, was);
  for (const s of SOLIDS) {
    if (s.off) continue;
    if (f.pos.x < s.x1 - R || f.pos.x > s.x2 + R || f.pos.z < s.z1 - R || f.pos.z > s.z2 + R) continue;
    const onTopArea = f.pos.x > s.x1 - E && f.pos.x < s.x2 + E && f.pos.z > s.z1 - E && f.pos.z < s.z2 + E;
    if (onTopArea && f.vel.y <= 0 && prevY >= s.top - .05 && f.pos.y <= s.top) { f.pos.y = s.top; f.vel.y = 0; f.onGround = true; f.jumps = 0; continue; }
    if (f.pos.y < s.top - .05 && f.pos.y >= s.top - .55 && f.vel.y <= 1 && f.pos.y >= s.bottom - .1 && onTopArea) { f.pos.y = s.top; f.vel.y = 0; f.onGround = true; f.jumps = 0; continue; } // naik undakan rendah
    if (f.pos.y < s.top - .05 && f.pos.y + 1.6 > s.bottom) { // dorong keluar ke sisi terdekat
      const pen = [f.pos.x - (s.x1 - R), (s.x2 + R) - f.pos.x, f.pos.z - (s.z1 - R), (s.z2 + R) - f.pos.z];
      const m = Math.min(...pen), i = pen.indexOf(m);
      if (i === 0) f.pos.x = s.x1 - R; else if (i === 1) f.pos.x = s.x2 + R; else if (i === 2) f.pos.z = s.z1 - R; else f.pos.z = s.z2 + R;
      if (i < 2) f.vel.x = 0; else f.vel.z = 0;
    }
  }
  for (const s of ONEWAY) {
    if (f.dropT > 0) continue;
    if (f.pos.x > s.x1 && f.pos.x < s.x2 && f.pos.z > s.z1 && f.pos.z < s.z2 && f.vel.y <= 0 && prevY >= s.top - .05 && f.pos.y <= s.top) { f.pos.y = s.top; f.vel.y = 0; f.onGround = true; f.jumps = 0; }
  }
}
function terrainCollide(f, was) { // Perang Menara: jalan naik turun tanjakan; tebing lebih dari 0,55 m tidak bisa didaki
  const B = STAGE.bounds; f.pos.x = clamp(f.pos.x, B.x1 + .6, B.x2 - .6); f.pos.z = clamp(f.pos.z, B.z1 + .6, B.z2 - .6); // tepi map
  let h = STAGE.terrain(f.pos.x, f.pos.z);
  if (h - f.pos.y > .55) { f.pos.x -= f.vel.x * DT; f.pos.z -= f.vel.z * DT; f.vel.x = 0; f.vel.z = 0; h = STAGE.terrain(f.pos.x, f.pos.z); }
  if (f.pos.y <= h + .02 || (was && f.vel.y <= .5 && f.pos.y - h < .3)) { f.pos.y = h; if (f.vel.y < 0 || was) f.vel.y = Math.min(0, f.vel.y); f.onGround = true; f.jumps = 0; }
}
function separate() {
  const L = G.fighters.filter(f => !f.out && !f.ko);
  if (G.units) { // Perang Menara: pasukan dan creep netral tidak bisa ditembus
    const U = G.units.filter(u => !u.dead && (u.kind === 'creep' || u.kind === 'neutral'));
    for (const f of L) for (const u of U) { const dx = f.pos.x - u.x, dz = f.pos.z - u.z, d = Math.hypot(dx, dz), m = .42 + u.r; if (d < m && d > .0001 && Math.abs(f.pos.y - u.y) < 1.6) { const push = m - d; f.pos.x += dx / d * push * .8; f.pos.z += dz / d * push * .8; u.x -= dx / d * push * .2; u.z -= dz / d * push * .2; } }
    for (let i = 0; i < U.length; i++) for (let j = i + 1; j < U.length; j++) { const a = U[i], b = U[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), m = (a.r + b.r) * .9; if (d < m && d > .0001) { const push = (m - d) / 2; a.x -= dx / d * push; a.z -= dz / d * push; b.x += dx / d * push; b.z += dz / d * push; } }
  }
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j]; if (a.phaseT > 0 || b.phaseT > 0) continue; const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz);
    if (d < .85 && Math.abs(a.pos.y - b.pos.y) < 1.4 && d > .0001) { const push = (.85 - d) / 2; a.pos.x -= dx / d * push; a.pos.z -= dz / d * push; b.pos.x += dx / d * push; b.pos.z += dz / d * push; }
  }
}

/* ---- jalannya aksi ---- */
/* ---- jurus Atahiro ---- */
function holdAim(f, c, ai) { // sambil menahan jurus: diam tapi bisa membidik; dalam Wujud Cahaya juga bisa berjalan
  const mv = !ai && (Math.abs(c.mx || 0) > .2 || Math.abs(c.mz || 0) > .2);
  if (f.glowT > 0 && mv) { const sp = f.run * ULT_TPL.cahaya.speedMul * .8; f.vel.x = c.mx * sp; f.vel.z = c.mz * sp; }
  else { f.vel.x = 0; f.vel.z = 0; }
  if (mv) { const want = Math.atan2(c.mx, c.mz); let dd = want - f.yaw; while (dd > Math.PI) dd -= Math.PI * 2; while (dd < -Math.PI) dd += Math.PI * 2; f.yaw += clamp(dd, -.07, .07); }
  else if (ai && f.act && f.act.t % 10 === 0) autoAim(f, 30, 1.2);
}
function fajarPower(t) { // kekuatan Sinar Fajar menurut lama ditahan (frame)
  const tp = TPL.sinarfajar, h = clamp(t, 0, tp.maxHold), q = h / tp.maxHold;
  return { q, dmg: Math.round(tp.base + tp.perSec * h / 60), r: tp.r0 + (tp.r1 - tp.r0) * q };
}
function fireFajar(f, j, t) { fireFajarFrom(f, j, t, f.pos.x, f.pos.y, f.pos.z, f.yaw); }
function fireFajarFrom(f, j, t, x0, y0, z0, yaw) {
  const tp = TPL.sinarfajar, P = fajarPower(t), F = { x: Math.sin(yaw), z: Math.cos(yaw) }, sc = scaleOf(f);
  const p = { pos: new THREE.Vector3(x0 + F.x * 1.6, y0 + 1.3 * sc, z0 + F.z * 1.6), vel: new THREE.Vector3(F.x * tp.speed, 0, F.z * tp.speed), g: 0, r: P.r * sc, dmg: P.dmg, fixedDmg: true, kb: tp.kb + (tp.kbMax - tp.kb) * P.q, shape: 'fajar', col: j.warna, owner: f, life: Math.round(tp.range / tp.speed * 60), spin: 0, pierce: new Set() };
  p.id = ++G.uid; p.mesh = projMesh('fajar', j.warna, p.r); p.mesh.position.copy(p.pos); G.proj.push(p);
  sfx(P.q > .45 ? 'boom' : 'energi'); G.shake = Math.max(G.shake, .1 + .3 * P.q);
  pop(x0, y0 + 2.9 + mountY(f), z0, Math.round(P.dmg * HPX) + ' DAMAGE', j.warna);
}
function startCaster(f, j, i) { // Wujud Cahaya: bayangan cahaya tinggal di tempat dan mengisi Sinar Fajar sendiri sampai penuh, Atahiro bebas bergerak
  const C = { id: ++G.uid, x: f.pos.x, y: f.pos.y, z: f.pos.z, yaw: f.yaw, t: 0, i, j };
  // arah bayangan dikunci di bidikan Atahiro saat Sinar Fajar ditekan
  (f.casters || (f.casters = [])).push(C); sfx('energi'); pop(f.pos.x, f.pos.y + 3 + mountY(f), f.pos.z, 'BAYANGAN CAHAYA', j.warna);
}
function updateCaster(f) { // tiap bayangan tetap di arah bidikan Atahiro saat dipanggil, mengisi 5 detik penuh, menembak, lalu hilang
  if (!f.casters || !f.casters.length) return;
  if (f.ko || f.out) { f.casters = []; return; }
  const tp = TPL.sinarfajar;
  f.casters = f.casters.filter(C => {
    C.t++;
    if (C.t % 60 === 0) pop(C.x, C.y + 3.3 + mountY(f), C.z, fajarPower(C.t).dmg + '', C.j.warna);
    if (C.t < tp.maxHold) return true;
    fireFajarFrom(f, C.j, C.t, C.x, C.y, C.z, C.yaw);
    for (let k = 0; k < 14; k++) G.parts.push(mkPart(C.x + rnd(-.8, .8), C.y + rnd(.5, 3), C.z + rnd(-.8, .8), '#ffffff', rnd(-1, 1), rnd(0, 2), rnd(-1, 1), 22, .12));
    return false;
  });
}
function hentakCenter(f, t) { // titik pusat Hentakan Pental: makin lama ditahan makin jauh di depan
  const tp = TPL.hentak, F = fwd(f), d = tp.near + (tp.far - tp.near) * clamp((t - 4) / tp.maxHold, 0, 1);
  return { d, x: f.pos.x + F.x * d, z: f.pos.z + F.z * d };
}
function flapBird(g, t) { const m = g.children[0]; if (m && m.userData.swirl) m.userData.swirl.rotation.z = t * .35; if (m && m.userData.plasma) m.userData.plasma.forEach((q, k) => { const w = 1 + Math.sin(t * .9 + k * 2.1) * .12; q.scale.z = (k ? 1.25 - k * .17 : 1) * (1 + Math.sin(t * .6 + k) * .2); q.scale.x = (k ? 1 - k * .25 : 1) * w; }); } // ekor plasma beriak
function updatePierce(p) { // gelombang tembus: mengenai setiap lawan di jalurnya satu kali
  p.life--; p.pos.addScaledVector(p.vel, DT); p.mesh.position.copy(p.pos);
  p.mesh.scale.setScalar(p.r); p.mesh.rotation.y = Math.atan2(p.vel.x, p.vel.z); flapBird(p.mesh, G.t);
  if (G.t % 2 === 0) for (let k = 0; k < 2; k++) G.parts.push(mkPart(p.pos.x + rnd(-p.r, p.r), p.pos.y + rnd(-p.r, p.r) * .7, p.pos.z + rnd(-p.r, p.r), k ? '#bff5e0' : '#ffffff', -p.vel.x * .12, rnd(-.4, .8), -p.vel.z * .12, 18, .12 + p.r * .06));
  const dir = new THREE.Vector3(p.vel.x, 0, p.vel.z).normalize(), at = p.owner && !p.owner.out ? p.owner : null;
  for (const o of G.fighters) {
    if (o === p.owner || o.ko || o.out || p.pierce.has(o) || (p.owner && o.team === p.owner.team)) continue;
    { const dx = o.pos.x - p.pos.x, dz = o.pos.z - p.pos.z, along = dx * dir.x + dz * dir.z, side = Math.abs(dx * dir.z - dz * dir.x); // area kena sabit: tipis ke depan, sangat lebar ke samping
      if (Math.abs(along) > p.r * .9 + .45 || side > p.r * 4 + .45 || p.pos.y < o.pos.y - .3 || p.pos.y > o.pos.y + 2.1 * scaleOf(o) + p.r * .3) continue; }
    p.pierce.add(o); applyHit(at, o, p.dmg, dir, p.kb, 3, { proj: true, fixed: true });
  }
  if (p.owner) for (const o of G.fighters) { // kena teman (dan Atahiro sendiri): sembuh setengah dari damage sabit
    if (o.ko || o.out || o.team !== p.owner.team || (p.healed || (p.healed = new Set())).has(o)) continue;
    const dx = o.pos.x - p.pos.x, dz = o.pos.z - p.pos.z, along = dx * dir.x + dz * dir.z, side = Math.abs(dx * dir.z - dz * dir.x);
    if (Math.abs(along) > p.r * .9 + .45 || side > p.r * 4 + .45 || p.pos.y < o.pos.y - .3 || p.pos.y > o.pos.y + 2.1 * scaleOf(o) + p.r * .3) continue;
    p.healed.add(o); const add = Math.min(Math.round(p.dmg / 2), o.maxHp - o.hp); if (add > 0) { o.hp += add; o.healT = 40; pop(o.pos.x, o.pos.y + 2.5 + mountY(o), o.pos.z, '+' + add, '#7dff9b'); }
  }
  hitProps(p.owner, p.pos.x, p.pos.y, p.pos.z, p.r, p, 1);
  if (groundAt(p.pos.x, p.pos.z, p.pos.y + .6) > p.pos.y + p.r * .5 || p.pos.y < -15) p.dead = true;
  if (p.dead || p.life <= 0) { spark(p.pos.x, p.pos.y, p.pos.z, p.col, 10); fxGroup.remove(p.mesh); }
}
function actUpdate(f) {
  const a = f.act; if (!a) return; a.t++;
  const F = fwd(f), sc = scaleOf(f);
  if ((a.kind === 'pukul' || a.kind === 'tongkat') && a.t === (atkStyle(f) === 'godam' || atkStyle(f) === 'ompreng' ? 8 : 5)) mobaAtkFx(f, a); // efek pukulan di semua mode
  if (a.kind === 'tongkat') { f.vel.x *= .9; f.vel.z *= .9; if (a.t === 5) spawnWandShot(f); }
  else if (a.kind === 'pukul') {
    if (a.t === 3) { const v = a.step === 3 ? 4.5 : 2.5; f.vel.x = F.x * v; f.vel.z = F.z * v; }
    if (a.t >= 4 && a.t <= 9) { if (a.step === 3) meleeHit(f, .85, .55, .7, 7, 8, 6); else meleeHit(f, .8, .45, 1.2, 4, 3, 2.5); }
  } else if (a.kind === 'udara') {
    if (a.t >= 5 && a.t <= 13) meleeHit(f, .75, .6, .5, 6, 6, 4);
    if (f.onGround && a.t > 3) f.act = null;
  } else if (a.kind === 'jurus') {
    const j = a.j, tp = a.tp;
    if (j.jenis === 'proyektil') { if (a.t === 9) spawnProj(f, j); }
    else if (j.jenis === 'pantul') { if (a.leap && a.t > 4 && f.onGround) landPantul(f, j); }
    else if (j.jenis === 'basket') { if (a.t === 9) spawnBasket(f, j); }
    else if (j.jenis === 'pulihtim') {
      f.vel.x *= .7; f.vel.z *= .7;
      if (a.t === 10) { ring(f.pos.x, f.pos.y + .1, f.pos.z, tp.radius, j.warna); sfx('heal');
        for (const o of G.fighters) { if (o.ko || o.out || o.team !== f.team || o.pos.distanceTo(f.pos) > tp.radius) continue; const add = Math.min(tp.amount, o.maxHp - o.hp); o.hp += add; if (o !== f) f.energy = Math.min(100, f.energy + add * .5 * chargeOf(f)); pop(o.pos.x, o.pos.y + 2.5, o.pos.z, '+' + Math.round(add), '#7dff9b'); for (let i = 0; i < 8; i++) G.parts.push(mkPart(o.pos.x + rnd(-.5, .5), o.pos.y + rnd(.2, 2), o.pos.z + rnd(-.5, .5), '#7dff9b', 0, 1.8, 0, 28, .12)); } }
    }
    else if (j.jenis === 'kait') { if (a.t === 6) spawnHook(f, j); }
    else if (j.jenis === 'sawit') { if (a.t === 6) spawnSawit(f, j); }
    else if (j.jenis === 'lokomotif') { if (a.t === 8) spawnTrain(f, 'loko', j.warna); }
    else if (j.jenis === 'magnet') { if (a.t === 6) spawnMagnet(f, j); }
    else if (j.jenis === 'beku') {
      f.vel.x *= .6; f.vel.z *= .6;
      if (a.t === 10) { // setengah lingkaran di depan
        sfx('block'); coldMist(f.pos.x, f.pos.y, f.pos.z, f.yaw, tp.radius); freezeWater(f, tp.radius);
        hitProps(f, f.pos.x + F.x * 2, f.pos.y + .5, f.pos.z + F.z * 2, 2.2, null, 2);
        for (const sh of enemyShades(f)) { const dx = sh.x - f.pos.x, dz = sh.z - f.pos.z; if (Math.hypot(dx, dz) > tp.radius || Math.abs(sh.y - f.pos.y) > 2 || (dx * F.x + dz * F.z) < -.2) continue;
          sh.hp -= shadeDmg(sh, tp.dmg); pop(sh.x, sh.y + 2.3, sh.z, shadeDmg(sh, tp.dmg), '#cfc6e6'); shadeFx(sh, { frozen: tp.frames }); if (sh.hp <= 0) { sh.dead = true; pop(sh.x, sh.y + 2.6, sh.z, 'bayangan hilang', '#b9a6ff'); } }
        for (const o of enemiesOf(f)) {
          const dx = o.pos.x - f.pos.x, dz = o.pos.z - f.pos.z, dd = Math.hypot(dx, dz);
          if (dd > tp.radius || Math.abs(o.pos.y - f.pos.y) > 2 || (dx * F.x + dz * F.z) < -.2) continue;
          if (applyHit(f, o, tp.dmg, new THREE.Vector3(dx, 0, dz).normalize(), .5, 0)) { o.frozenT = tp.frames; o.hitstun = 0; o.vel.x = o.vel.z = 0; pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'BEKU!', '#8fe3ff'); }
        }
      }
    }
    else if (j.jenis === 'layup') {
      const J = tp.frames; // 0..J: maju pegang bola + angin, semua serangan meleset; J: lompat; J+tp.slam: banting bola
      if (a.t < J) { f.vel.x = F.x * tp.speed; f.vel.z = F.z * tp.speed; }
      if (a.t === J) { f.vel.y = tp.jump; f.vel.x = F.x * 3; f.vel.z = F.z * 3; f.onGround = false; sfx('jump'); }
      if (a.t === J + tp.slam) { // bola dibanting ke bawah: stun di area kecil depan
        f.vel.x *= .3; f.vel.z *= .3;
        const cx = f.pos.x + F.x * 1.1, cz = f.pos.z + F.z * 1.1, gy = Math.max(groundAt(cx, cz, f.pos.y + .2), f.pos.y - 3);
        spawnBasket(f, j, { cos: true, x: cx, z: cz });
        if (G.domain && G.domain.owner === f && (a.inCourt || inDomain(f.pos.x, f.pos.z))) { spawnBasket(f, j); const D = G.domain, b = G.proj[G.proj.length - 1]; b.pos.x = clamp(b.pos.x, D.x1 + .5, D.x2 - .5); b.pos.z = clamp(b.pos.z, D.z1 + .5, D.z2 - .5); pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'BOLA KELUAR!', j.warna); } // di Lapangan Kazuki: hentakan terakhir melempar bola basket, selalu di dalam lapangan
        ring(cx, gy + .05, cz, tp.radius, j.warna); sfx('boom'); hitProps(f, cx, gy, cz, tp.radius, null, 2); G.shake = Math.max(G.shake, .22);
        for (let k = 0; k < 10; k++) G.parts.push(mkPart(cx, gy + .2, cz, k % 2 ? '#ffffff' : j.warna, Math.cos(k * .63) * tp.radius * 1.8, 1.5, Math.sin(k * .63) * tp.radius * 1.8, 16, .14));
        for (const o of enemiesOf(f)) {
          if (o.ko || o.out || Math.hypot(o.pos.x - cx, o.pos.z - cz) > tp.radius || Math.abs(o.pos.y - gy) > 2) continue;
          const dir = new THREE.Vector3(o.pos.x - cx, 0, o.pos.z - cz); if (dir.lengthSq() < .001) dir.set(F.x, 0, F.z); dir.normalize();
          if (applyHit(f, o, tp.dmg, dir, tp.kb, 1)) { o.hitstun = Math.max(o.hitstun, tp.stun); o.vel.x = o.vel.z = 0; pop(o.pos.x, o.pos.y + 2.4, o.pos.z, 'PUSING', '#ffd23f'); }
        }
      }
      if (a.t > J + tp.slam) { f.vel.x *= .8; f.vel.z *= .8; }
    }
    else if (j.jenis === 'dribel') { // Eurostep: langkah pertama serong kiri, langkah kedua serong kanan, menembus lawan
      if (a.t <= tp.frames) { const half = tp.frames / 2, sd = a.t < half ? -1 : 1, L = { x: F.z, z: -F.x }, sp = tp.speed * (f.superT > 0 ? 1.15 : 1);
        f.vel.x = (F.x + L.x * sd * tp.lat) * sp; f.vel.z = (F.z + L.z * sd * tp.lat) * sp; f.vel.y = Math.max(f.vel.y, 0);
        if (a.t === 2 || a.t === Math.round(half) + 1) { mobaAtkFx(f, { step: sd < 0 ? 1 : 2 }); sfx('dash'); } // sabetan tiap langkah
        if (a.t % 2) G.parts.push(mkPart(f.pos.x - F.x * .4, f.pos.y + rnd(.1, .5), f.pos.z - F.z * .4, j.warna, -F.x * 2, 0, -F.z * 2, 14, .1));
      } else { f.vel.x *= .6; f.vel.z *= .6; }
    }
    else if (j.jenis === 'terjang') {
      if (a.t <= tp.frames) {
        const sp = tp.speed * (f.superT > 0 ? 1.2 : 1); f.vel.x = F.x * sp; f.vel.z = F.z * sp; f.vel.y = Math.max(f.vel.y, 0); if (a.t < 8) f.inv = Math.max(f.inv, 2);
        meleeHit(f, .5, .6, 1, tp.dmg, tp.kb, 4.5);
        if (a.t % 2) G.parts.push(mkPart(f.pos.x - F.x * .4, f.pos.y + rnd(.2, 1.6), f.pos.z - F.z * .4, j.warna, -F.x * 2, 0, -F.z * 2, 18, .14));
      } else { f.vel.x *= .7; f.vel.z *= .7; }
    }
    else if (j.jenis === 'domba') { f.vel.x *= .5; f.vel.z *= .5;
      if (a.t === 8) { const tgs = dombaTargets(f);
        for (let k = 0; k < 10; k++) G.parts.push(mkPart(f.pos.x + F.x * 1, f.pos.y + 1.4, f.pos.z + F.z * 1, k % 2 ? '#c77dff' : '#ffffff', F.x * 9 + rnd(-1, 1), rnd(-1, 1), F.z * 9 + rnd(-1, 1), 16, .12));
        for (const best of tgs) { if (best.pos) turnSheep(best, tp.frames); else sheepShade(best); } if (!tgs.length) pop(f.pos.x, f.pos.y + 2.5, f.pos.z, 'meleset', '#c77dff'); }
    }
    else if (j.jenis === 'ular') { f.vel.x *= .6; f.vel.z *= .6; if (a.t === 5) spawnSnake(f, j); }
    else if (j.jenis === 'dara') { f.vel.x *= .7; f.vel.z *= .7; }
    else if (j.jenis === 'perisai') {
      if (a.lockYaw == null) a.lockYaw = f.yaw; // arah tameng terkunci; tetap bisa jalan (menyamping/mundur) dengan kecepatan 50%
      if (a.t < tp.frames) { const c = f.ctrl || {}, froz = f.frozenT > 0 || f.rootT > 0 || f.stoneT > 0; let mx = froz ? 0 : c.mx || 0, mz = froz ? 0 : (STAGE.side ? 0 : c.mz || 0); const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
        const sp = f.run * .5 * (f.sheepT > 0 ? .5 : 1); if (ml > .1) { f.vel.x = mx * sp; f.vel.z = mz * sp; } else { f.vel.x *= .5; f.vel.z *= .5; } f.yaw = a.lockYaw; }
      else { const u = a.t - tp.frames; f.yaw = a.lockYaw; if (u === 0) { f.frontT = 0; const c = f.ctrl || {}; a.aimX = c.mx || 0; a.aimZ = STAGE.side ? 0 : c.mz || 0; sfx('dash'); } // sesudah menameng: melesat pendek, lompat setengah, hantam tameng ke atas
        if (u < tp.dash) { f.vel.x = F.x * tp.dashSp; f.vel.z = F.z * tp.dashSp; f.phaseT = 3; const nr = a.near || (a.near = new Set()); for (const o of enemiesOf(f)) if (Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) < 1.4 && Math.abs(o.pos.y - f.pos.y) < 2) nr.add(o); } /* yang dilewati saat melesat ikut kena hantaman */ else { f.vel.x *= .8; f.vel.z *= .8; }
        if (u === tp.dash - 2 && !(f.rootT > 0 || f.frozenT > 0)) { f.vel.y = Math.max(f.vel.y, tp.jumpV); f.onGround = false; }
        if (u === tp.bashAt) { const c = f.ctrl || {}; let hx = (c.mx || 0) || a.aimX, hz = (STAGE.side ? 0 : c.mz || 0) || a.aimZ; const hl = Math.hypot(hx, hz); if (hl > .2) { hx /= hl; hz /= hl; } else { hx = 0; hz = 0; } // arah tombol saat menghantam: geser sedikit ke arah itu
          sfx('boom'); G.shake = Math.max(G.shake, .2); const cx = f.pos.x + F.x * .9, cz = f.pos.z + F.z * .9;
          for (let k = 0; k < 14; k++) { const an = rnd(0, Math.PI * 2), sp = rnd(1.5, 4); G.parts.push(mkPart(cx + Math.sin(an) * .5, f.pos.y + 2 * sc, cz + Math.cos(an) * .5, k % 2 ? '#ffffff' : j.warna, Math.sin(an) * sp, rnd(5, 9), Math.cos(an) * sp, 20, .16)); }
          hitProps(f, cx, f.pos.y + 1.5, cz, 1.6, null, 2);
          for (const o of enemiesOf(f)) { const dx = o.pos.x - cx, dz = o.pos.z - cz, d = Math.hypot(dx, dz); if ((d > tp.radius * sc && !(a.near && a.near.has(o) && d < tp.radius * sc + 2.5)) || o.pos.y - f.pos.y > 3 || f.pos.y - o.pos.y > 2.5) continue;
            const oF = fwd(o), faceUp = oF.x * F.x + oF.z * F.z < 0; // saling berhadapan = kena dari depan: jatuh terlentang; membelakangi: tengkurap
            if (applyHit(f, o, tp.dmg, new THREE.Vector3(hx, 0, hz), 0, 0)) { if (!o.jogetT && !o.kdRitual && !(o.superT > 0)) o.act = null; if (o.stoneT > 0 || o.jogetT > 0) continue; o.vel.x = hx * tp.kbH; o.vel.z = hz * tp.kbH; o.vel.y = Math.max(o.vel.y, tp.kbV / (o.weight || 1)); o.onGround = false; o.phaseT = Math.max(o.phaseT || 0, 40); o.flopT = tp.flop; o.flopDir = faceUp ? -1 : 1; o.hitstun = Math.max(o.hitstun, tp.flop); o.bashAt = G.t; o.bashXZ = [o.pos.x, o.pos.z]; pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'TERLEMPAR!', j.warna); } } } }
    }
    else if (j.jenis === 'tusuk') { // tusukan melesat: tahan tombol terus maju sampai 65% jarak Kurir Kilat, semua lawan yang ditabrak terpental
      const c = f.ctrl || {}, ai = !f.human && !f.remote, range = TPL.lesat.range * tp.rangeMul;
      const hold = ai ? a.dist < range * .9 : !!(c.sh && c.sh[a.i]);
      if (!a.end && (a.t <= tp.minFrames || hold) && a.dist < range) {
        const sp = tp.speed; f.vel.x = F.x * sp; f.vel.z = F.z * sp; f.vel.y = Math.max(f.vel.y, 0); a.dist += sp * DT; f.phaseT = 3;
        const sc = scaleOf(f), hx = f.pos.x + F.x * 1.2, hy = f.pos.y + 1.05 * sc, hz = f.pos.z + F.z * 1.2;
        hitProps(f, hx, hy, hz, .9 * sc, a, 1); hitShades(f, hx, hy, hz, .9 * sc, a, 1, tp.dmg);
        for (const o of enemiesOf(f)) { if (a.hits.has(o) || !hitsCyl(o, hx, hy, hz, .9 * sc)) continue; a.hits.add(o); const oF = fwd(o), faceUp = oF.x * F.x + oF.z * F.z < 0; if (applyHit(f, o, tp.dmg, F.clone(), tp.kb, tp.kbV)) { if (!o.jogetT && !o.kdRitual && !(o.superT > 0)) o.act = null; if (o.stoneT > 0 || o.jogetT > 0) continue; o.vel.x = F.x * tp.kbH; o.vel.z = F.z * tp.kbH; o.vel.y = Math.max(o.vel.y, tp.kbV / (o.weight || 1)); o.onGround = false; o.flopT = tp.flop; o.flopDir = faceUp ? -1 : 1; o.phaseT = Math.max(o.phaseT || 0, 30); o.tusukAt = G.t; } } /* korban terlempar lurus ke atas lalu jatuh terlentang/tengkurap */
      } else { if (!a.end) { a.end = a.t; a.dur = a.t + 10; } f.vel.x *= .6; f.vel.z *= .6; }
    }
    else if (j.jenis === 'sinarsuci') {
      const c = f.ctrl || {}, ai = !f.human && !f.remote;
      let hold = !!(c.sh && c.sh[a.i]);
      if (ai) { hold = a.t < tp.aiMax && G.fighters.some(o => o !== f && !o.ko && !o.out && (o.team !== f.team || o.hp < o.maxHp) && beamHits(f, o, tp) || G.shades.some(sh => !sh.dead && sh.team !== f.team && beamHits(f, { pos: { x: sh.x, y: sh.y, z: sh.z } }, tp))); }
      if (!a.end && (a.t <= 10 || hold)) {
        f.vel.x = 0; f.vel.z = 0; if (!f.onGround) f.vel.y = Math.max(f.vel.y, -1); a.beam = true;
        if (!ai && (Math.abs(c.mx) > .2 || Math.abs(c.mz) > .2)) { const want = Math.atan2(c.mx, c.mz); let dd = want - f.yaw; while (dd > Math.PI) dd -= Math.PI * 2; while (dd < -Math.PI) dd += Math.PI * 2; f.yaw += clamp(dd, -.06, .06); } // bisa membidik, tidak bisa jalan
        if (G.net !== 'client') for (const sh of G.shades) { // sinar: unit panggilan lawan (bayangan, klon, Panglima Bara, Kopdes) kena damage 5 kali
          if (sh.dead || sh.team === f.team || !beamHits(f, { pos: { x: sh.x, y: sh.y, z: sh.z } }, tp)) continue;
          if (a.t % tp.every) continue; const d5 = shadeDmg(sh, tp.dmg * tp.unitMul * (G.units ? MOBA.skillMul : 1)); sh.hp -= d5; pop(sh.x, sh.y + 2.3, sh.z, Math.round(d5 * 10) / 10, '#fff2b0'); /* sinar: damage 5 kali ke unit panggilan */
          if (sh.hp <= 0) { sh.dead = true; pop(sh.x, sh.y + 2.6, sh.z, sh.kind === 'panglima' ? 'Panglima Bara kalah' : sh.kopdes ? 'KOPDES ROBOH' : 'BAYANGAN LENYAP!', '#fff2b0'); for (let k = 0; k < 10; k++) G.parts.push(mkPart(sh.x, sh.y + rnd(.3, 2), sh.z, k % 2 ? '#fff2b0' : '#2a2238', rnd(-3, 3), rnd(1, 4), rnd(-3, 3), 22, .12)); sfx('energi'); }
        }
        if (a.t % tp.every === 0) for (const o of G.fighters) { // sinar tembus: damage atau heal, tanpa efek pukul
          if (o === f || o.ko || o.out || !beamHits(f, o, tp)) continue;
          if (o.team === f.team) { if (o.hp < o.maxHp) { const hl = tp.heal * (G.units ? MOBA.skillMul : 1); o.hp = Math.min(o.maxHp, o.hp + hl); pop(o.pos.x, o.pos.y + 2.4, o.pos.z, '+' + Math.round(hl * 10) / 10, '#7dff9b'); } } /* Perang Menara: heal ikut pengali jurus */
          else applyHit(f, o, tp.dmg, F.clone(), 0, 0, { soft: true, fixed: true, shade: true, beam: true });
        }
      } else { a.beam = false; if (!a.end) { a.end = a.t; a.dur = a.t + 6; } }
    }
    else if (j.jenis === 'sinarfajar') { // isi cahaya sambil ditahan (maks 5 detik), lepas = gelombang cahaya melesat jauh
      const c = f.ctrl || {}, ai = !f.human && !f.remote;
      const hold = ai ? a.t < a.aiHold : !!(c.sh && c.sh[a.i]);
      if (!a.end && (a.t <= tp.minHold || hold) && a.t < tp.maxHold) {
        a.beam = true; if (a.aimYaw === undefined) a.aimYaw = f.yaw; f.yaw = a.aimYaw; f.vel.x = 0; f.vel.z = 0; if (!f.onGround) f.vel.y = Math.max(f.vel.y, -1); f.fajarAct = a; // arah dikunci di bidikan awal sampai dilepas // dicatat: kalau tertahan/terkena stun, isian ini langsung ditembakkan
        if (a.t % 60 === 0) pop(f.pos.x, f.pos.y + 3.3 + mountY(f), f.pos.z, fajarPower(a.t).dmg + '', j.warna);
      } else if (!a.end) { a.end = a.t; a.beam = false; a.dur = a.t + 14; f.fajarAct = null; fireFajar(f, j, a.t); f.cd[a.i] = Math.round(cdOf(j) * (f.glowT > 0 ? ULT_TPL.cahaya.cdMul : 1)); } // jeda dihitung sejak cahaya dilepas
      else { f.vel.x *= .6; f.vel.z *= .6; }
    }
    else if (j.jenis === 'hentak') { // tekan = hentakan langsung di depan; tahan = titik pusatnya bergeser menjauh
      const c = f.ctrl || {}, ai = !f.human && !f.remote;
      if (a.want == null) { const tg = f.aiPlan && f.aiPlan.tg; a.want = ai && tg ? clamp(Math.hypot(tg.pos.x - f.pos.x, tg.pos.z - f.pos.z) - .6, tp.near, tp.far) : tp.near; }
      const C = hentakCenter(f, a.t), hold = ai ? C.d < a.want : !!(c.sh && c.sh[a.i]);
      if (!a.end && (a.t <= 4 || hold) && a.t < tp.maxHold + 24) { a.beam = true; holdAim(f, c, ai); }
      else if (!a.end) {
        a.end = a.t; a.beam = false; a.dur = a.t + 16; f.cd[a.i] = Math.round(cdOf(j) * (f.glowT > 0 ? ULT_TPL.cahaya.cdMul : 1));
        const gy0 = groundAt(C.x, C.z, f.pos.y + 3), cy = gy0 > -Infinity ? gy0 : f.pos.y;
        windBomb(C.x, cy, C.z, tp.radius); sfx('boom'); G.shake = Math.max(G.shake, .3);
        for (const o of enemiesOf(f)) { // Air Bomb: lawan terpental menjauh dari titik pusat dan lambat 25% 3 detik (tanpa damage, tanpa stun)
          const dx = o.pos.x - C.x, dz = o.pos.z - C.z; if (dx * dx + dz * dz > tp.radius * tp.radius || Math.abs(o.pos.y - cy) > 2.2) continue;
          const dir = new THREE.Vector3(dx, 0, dz); if (dir.lengthSq() < 1) { dir.set(o.pos.x - f.pos.x, 0, o.pos.z - f.pos.z); if (dir.lengthSq() < .001) dir.copy(F); } dir.normalize(); // dekat titik pusat: terlempar menjauhi Atahiro
          if (applyHit(f, o, 0, dir, tp.kb, tp.kbV, { push: true })) { o.windSlowT = tp.slowT; pop(o.pos.x, o.pos.y + 2.9 + mountY(o), o.pos.z, 'LAMBAT', j.warna); }
        }
      } else { f.vel.x *= .6; f.vel.z *= .6; }
    }
    else if (j.jenis === 'gegas') { // lari +50% 3 detik untuk diri sendiri dan teman di dekatnya
      f.vel.x *= .7; f.vel.z *= .7;
      if (a.t === 18) { ring(f.pos.x, f.pos.y + .08, f.pos.z, tp.radius, j.warna); sfx('boom'); G.shake = Math.max(G.shake, .2); if (mountY(f)) for (let k = 0; k < 12; k++) G.parts.push(mkPart(f.pos.x + F.x * 1.3 + rnd(-.5, .5), f.pos.y + .1, f.pos.z + F.z * 1.3 + rnd(-.5, .5), '#d9c19a', rnd(-3, 3), rnd(1, 3), rnd(-3, 3), 20, .14));
        for (const o of G.fighters) { if (o.ko || o.out || o.team !== f.team || Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) > tp.radius) continue; o.hasteT = tp.frames; pop(o.pos.x, o.pos.y + 2.6 + mountY(o), o.pos.z, 'LARI +50%', j.warna); }
        { const sx = f.pos.x + F.x * 1.3, sz = f.pos.z + F.z * 1.3; // hentakan kaki onta: lawan di depan kaki kena stun 0,75 detik
          for (const o of enemiesOf(f)) { if (Math.hypot(o.pos.x - sx, o.pos.z - sz) > tp.stunR || Math.abs(o.pos.y - f.pos.y) > 1.6) continue;
            if (applyHit(f, o, 0, new THREE.Vector3(0, 0, 1), 0, 0, { push: true })) { o.hitstun = Math.max(o.hitstun, tp.stun); o.act = null; o.vel.x = o.vel.z = 0; pop(o.pos.x, o.pos.y + 2.4 + mountY(o), o.pos.z, 'PUSING', '#ffd23f'); } } }
        for (let k = 0; k < 14; k++) { const an = k / 14 * Math.PI * 2; G.parts.push(mkPart(f.pos.x + Math.cos(an) * tp.radius * .3, f.pos.y + .3, f.pos.z + Math.sin(an) * tp.radius * .3, k % 2 ? '#ffffff' : j.warna, Math.cos(an) * 8, .6, Math.sin(an) * 8, 16, .12)); } }
    }
    else if (j.jenis === 'bolaair') { if (a.t === 9) spawnWaterBall(f, j); }
    else if (j.jenis === 'ombak') { // Gelombang Air: tahan = terus melesat jadi ombak, tembus lawan dan pohon, jejaknya jadi air 8 detik
      const c = f.ctrl || {}, ai = !f.human && !f.remote;
      const hold = ai ? a.dist < tp.range * .85 : !!(c.sh && c.sh[a.i]);
      if (!a.end && (a.t <= tp.minFrames || hold) && a.dist < tp.range) {
        a.beam = true; f.vel.x = F.x * tp.speed; f.vel.z = F.z * tp.speed; f.vel.y = Math.max(f.vel.y, 0); a.dist += tp.speed * DT; f.inv = Math.max(f.inv, 2); f.phaseT = 3;
        const hx = f.pos.x + F.x * .6, hy = f.pos.y + .8, hz = f.pos.z + F.z * .6;
        hitProps(f, hx, hy, hz, tp.hitR, a, 2); hitShades(f, hx, hy, hz, tp.hitR, a, 1, tp.dmg);
        for (const o of enemiesOf(f)) { if (a.hits.has(o) || !hitsCyl(o, hx, hy, hz, tp.hitR)) continue; a.hits.add(o); applyHit(f, o, tp.dmg, F.clone(), tp.kb, tp.kbV); }
        if (a.dist - (a.lastPud ?? -9) >= tp.every) { a.lastPud = a.dist; addPuddle(f.pos.x, f.pos.z, tp.pud, f.pos.y); }
        for (let k = 0; k < 2; k++) G.parts.push(mkPart(f.pos.x + F.x * .8 + rnd(-1, 1) * F.z, f.pos.y + rnd(.3, 1.6), f.pos.z + F.z * .8 - rnd(-1, 1) * F.x, k ? '#ffffff' : '#4fb8ff', F.x * 3 + rnd(-1, 1), rnd(1, 3), F.z * 3 + rnd(-1, 1), 16, .12));
      } else { if (!a.end) { a.end = a.t; a.dur = a.t + 8; a.beam = false; addPuddle(f.pos.x, f.pos.z, tp.pud * 1.2, f.pos.y); } f.vel.x *= .6; f.vel.z *= .6; }
    }
    else if (j.jenis === 'kopdes') { // memanggil Kopdes: tangan kanan menekan tanah, retakan dan segel menyebar, lalu Kopdes terangkat dari bawah dengan Dr. Wo di atap
      if (a.t < tp.cast) { f.vel.x *= .5; f.vel.z *= .5; if (a.t % 4 === 0) G.parts.push(mkPart(f.pos.x + rnd(-1.5, 1.5), f.pos.y + .1, f.pos.z + rnd(-1.5, 1.5), '#5a4030', 0, rnd(1, 2.2), 0, 20, .1)); }
      if (a.t === tp.cast) { a.K = spawnKopdes(f, true); if (a.i != null && f.kdCd) f.cd[a.i] = f.kdCd; G.shake = Math.max(G.shake, .25); sfx('boom'); }
      if (a.K && !a.K.dead && a.t >= tp.cast) { const K = a.K; f.pos.set(K.x, K.y - 2.8 * (K.riseT / tp.rise) + tp.roofY, K.z); f.vel.set(0, 0, 0); f.onGround = true; f.yaw = K.yaw + Math.PI;
        if (a.t === a.dur - 1) { const F2 = fwd(f); f.vel.set(F2.x * 4.5, 6, F2.z * 4.5); f.onGround = false; } } // selesai berpose: lompat turun dari atap
    }
    else if (j.jenis === 'klon') {
      f.vel.x *= .6; f.vel.z *= .6;
      if (a.t % 3 === 0 && a.t < tp.cast) G.parts.push(mkPart(f.pos.x + rnd(-.5, .5), f.pos.y + rnd(.3, 1.8), f.pos.z + rnd(-.5, .5), '#2a1a3e', 0, 1.2, 0, 22, .14));
      if (a.t === tp.cast) spawnClone(f);
    }
    else if (j.jenis === 'lesat') {
      const c = f.ctrl || {}, ai = !f.human && !f.remote;
      const hold = ai ? a.dist < tp.range * .85 : !!(c.sh && c.sh[a.i]);
      if (!a.end && (a.t <= tp.minFrames || hold) && a.dist < tp.range) {
        const sp = tp.speed; f.vel.x = F.x * sp; f.vel.z = F.z * sp; f.vel.y = Math.max(f.vel.y, 0); a.dist += sp * DT; f.inv = Math.max(f.inv, 2); f.phaseT = 3; // tembus: menembus badan jagoan lain
        const sc = scaleOf(f), hx = f.pos.x + F.x * .5, hy = f.pos.y + 1 * sc, hz = f.pos.z + F.z * .5;
        hitProps(f, hx, hy, hz, .8 * sc, a, 1);
        for (const o of enemiesOf(f)) {
          if (a.hits.has(o) || !hitsCyl(o, hx, hy, hz, .8 * sc)) continue;
          a.hits.add(o);
          if (applyHit(f, o, tp.dmg, F.clone(), 1.5, 1, { soft: true })) { o.shSlowT = tp.slowT; spawnShade(f, o); pop(o.pos.x, o.pos.y + 2.8, o.pos.z, 'BAYANGAN!', '#b9a6ff'); }
        }
        if (a.t % 2) G.parts.push(mkPart(f.pos.x - F.x * .4, f.pos.y + rnd(.2, 1.6), f.pos.z - F.z * .4, '#1a1426', -F.x * 2, 0, -F.z * 2, 20, .16));
      } else {
        if (!a.end) { a.end = a.t; a.dur = a.t + 7; }
        f.vel.x *= .6; f.vel.z *= .6;
      }
    }
    else if (j.jenis === 'roket') {
      if (a.t === 3) { f.vel.y = tp.power; f.vel.x = F.x * 3; f.vel.z = F.z * 3; f.onGround = false; f.jumps = Math.min(f.jumps, 1); sfx('jump'); }
      if (a.t >= 3 && a.t <= 18) { meleeHit(f, .5, .6, 1.8, tp.dmg, 3, tp.kb + 2); G.parts.push(mkPart(f.pos.x, f.pos.y, f.pos.z, j.warna, rnd(-.5, .5), -2, rnd(-.5, .5), 16, .13)); }
    }
    else if (j.jenis === 'hantam') {
      if (a.t === 1 && f.onGround) { f.vel.y = 8; f.onGround = false; }
      if (a.t >= 12 && !a.done) a.slam = true;
      if (a.slam) { f.vel.y = -18; f.vel.x *= .8; f.vel.z *= .8; }
      if (a.slam && f.onGround) {
        ring(f.pos.x, f.pos.y + .05, f.pos.z, tp.radius, j.warna); G.shake = .35; sfx('boom');
        radialHit(f, f.pos.x, f.pos.y, f.pos.z, tp.radius, 1.2, tp.dmg, tp.kb, 7);
        a.dur = a.t + 10; a.slam = false; a.done = true;
      }
    }
    else if (j.jenis === 'ledakan') {
      f.vel.x *= .8; f.vel.z *= .8;
      if (a.t === 14) { ring(f.pos.x, f.pos.y + 1, f.pos.z, tp.radius, j.warna, true); sfx('boom'); G.shake = .3; radialHit(f, f.pos.x, f.pos.y, f.pos.z, tp.radius, 2.2, tp.dmg, tp.kb, 7); }
    }
    else if (j.jenis === 'pulih') {
      f.vel.x *= .7; f.vel.z *= .7; f.hp = Math.min(f.maxHp, f.hp + tp.amount / 45);
      if (a.t % 4 === 0) G.parts.push(mkPart(f.pos.x + rnd(-.5, .5), f.pos.y + rnd(.3, 2), f.pos.z + rnd(-.5, .5), '#7dff9b', 0, 1.6, 0, 30, .12));
    }
    else if (j.jenis === 'sinar') {
      f.vel.x *= .6; f.vel.z *= .6; if (!f.onGround) f.vel.y = Math.max(f.vel.y, -1);
      if (a.t >= 14 && a.t < 14 + tp.hits * 6) {
        a.beam = true; if ((a.t - 14) % 6 === 0) a.hits.clear();
        for (let k = 1; k <= 8; k++) { const dd = k / 8 * tp.length; const px = f.pos.x + F.x * dd, pz = f.pos.z + F.z * dd, py = f.pos.y + 1.2 * sc; hitProps(f, px, py, pz, .4 * sc, a, 1); for (const o of enemiesOf(f)) if (!a.hits.has(o) && hitsCyl(o, px, py, pz, .4 * sc)) { a.hits.add(o); applyHit(f, o, tp.dmg, F.clone(), tp.kb * .5, 1.5); } }
      } else a.beam = false;
    }
  } else if (a.kind === 'ledakanBesar') {
    f.vel.set(0, Math.max(f.vel.y, -.5), 0);
    if (a.t === 20) { const u = ULT_TPL.ledakan_besar; ring(f.pos.x, f.pos.y + 1, f.pos.z, u.radius, f.d.pamungkas.warna, true); ring(f.pos.x, f.pos.y + .1, f.pos.z, u.radius * .7, '#ffffff'); G.shake = .8; sfx('boom'); radialHit(f, f.pos.x, f.pos.y, f.pos.z, u.radius, 4, u.dmg, u.kb, 10); }
  }
  if (f.act && f.act.t >= f.act.dur) { if (f.act.kind === 'pukul') f.comboT = 26; f.act = null; }
}

/* ---- AI komputer ---- */
function aiItems(f, c, dist) { // komputer memakai item di slot kalau keadaannya cocok
  const sl = f.slots; if (!sl || (!sl[0] && !sl[1])) return;
  for (let k = 0; k < 2; k++) { const it = sl[k]; if (!it) continue;
    const use = it === 'esteh' ? f.hp < f.maxHp * .55 : it === 'mata' ? dist === null : it === 'sepatu' ? dist === null || dist > 8 : it === 'roket' ? dist !== null && dist < 14 : it === 'pedang' ? dist !== null && dist < 4 && !(f.swordT > 0) : it === 'tameng' ? dist !== null && dist < 3 && !(f.shieldT > 0) : it === 'petasan' ? dist !== null && dist < 2.8 : it === 'tenis' ? dist !== null && dist > 2.5 && dist < 14 : it === 'bolaair' ? dist !== null && dist > 2 && dist < 14 : it === 'meteor' ? dist !== null && dist < 7 : it === 'obat' ? f.hp < f.maxHp * .35 : it === 'love' ? true : it === 'kristales' ? dist !== null && dist < 4.5 : it === 'krl' ? dist !== null && dist > 3 && dist < 14 : it === 'perahu' ? dist !== null && dist < 8 : it === 'ghost' ? f.hp < f.maxHp * .4 && dist !== null && dist < 6 : it === 'kail' ? dist !== null && dist > 5 && dist < 16 : it === 'palu' ? dist !== null && dist < 4 && !(f.hammerT > 0) : it === 'petir' ? dist !== null && dist < 12 : it === 'jampasir' ? f.cd.filter(c => c > 180).length >= 2 || f.ultCd > 600 : false;
    if (use && Math.random() < .5) { c.it[k] = 1; return; } }
}
function aiRoam(f, c) { // tidak ada lawan yang kelihatan: kejar tempat terakhir lawan terlihat, kalau tidak ada jelajahi arena
  const P = f.aiPlan, B = STAGE.bounds;
  if (groundAt(f.pos.x, f.pos.z, f.pos.y + .1) === -Infinity) { const rp = STAGE.respawn, l = Math.hypot(f.pos.x - rp[0], f.pos.z - rp[2]) || 1; c.mx = (rp[0] - f.pos.x) / l; c.mz = (rp[2] - f.pos.z) / l; if (f.vel.y < 0 && f.jumps < 2) c.jump = 1; return; } // jatuh: balik ke tengah
  if (P.tg && !P.tg.out && !P.tg.ko) { P.last = { x: P.tg.pos.x, z: P.tg.pos.z, t: G.t }; P.tg = null; }
  let go = P.last && G.t - P.last.t < 300 ? P.last : null;
  if (!go && G.items.length) { const sl = f.slots || []; let bi = null, bd = 15; for (const it of G.items) { if (it.life <= 0 || !it.ground) continue; if (SLOT_ITEM[it.k] && (sl.includes(it.k) || (sl[0] && sl[1]))) continue; const d = Math.hypot(it.pos.x - f.pos.x, it.pos.z - f.pos.z); if (d < bd) { bd = d; bi = it; } } if (bi) go = { x: bi.pos.x, z: bi.pos.z }; } // ambil item terdekat yang masih bisa disimpan
  if (!go) { if (!P.roam || G.t > P.roamT || Math.hypot(P.roam.x - f.pos.x, P.roam.z - f.pos.z) < 2) { const near = enemiesOf(f).sort((p, q) => p.pos.distanceTo(f.pos) - q.pos.distanceTo(f.pos))[0]; // kira-kira arah lawan (meleset sampai 12 m), supaya map besar tidak kosong terlalu lama
      P.roam = near && Math.random() < .65 ? { x: clamp(near.pos.x + rnd(-12, 12), B.x1 + (B.x2 - B.x1) * .1, B.x2 - (B.x2 - B.x1) * .1), z: clamp(near.pos.z + rnd(-12, 12), B.z1 + (B.z2 - B.z1) * .1, B.z2 - (B.z2 - B.z1) * .1) } : { x: B.x1 + (B.x2 - B.x1) * (.15 + Math.random() * .7), z: B.z1 + (B.z2 - B.z1) * (.15 + Math.random() * .7) }; P.roamT = G.t + 240; } go = P.roam; }
  const dx = go.x - f.pos.x, dz = go.z - f.pos.z, d = Math.hypot(dx, dz); if (d < 1.5) { if (go === P.last) P.last = null; return; }
  const under = groundAt(f.pos.x + dx / d * .9, f.pos.z + dz / d * .9, f.pos.y + .1); if (under === -Infinity) { P.roamT = 0; return; } // jangan jalan ke luar arena
  c.mx = dx / d; c.mz = dz / d; if (Math.hypot(f.vel.x, f.vel.z) < .4 && G.t % 40 === 0 && f.onGround) c.jump = 1;
}
function foeUnitsSeen(f, maxD) { // unit lawan (Kopdes, monster sawit permanen) yang kelihatan tim f
  const L = [];
  for (const sh of G.shades || []) if (sh.kopdes && !sh.dead && !(sh.riseT > 0) && sh.team !== f.team && sh.solid) L.push({ u: sh, x: sh.x, z: sh.z, ty: sh.solid.top, r: 1.2 });
  for (const tr of G.palmBonus || []) if (!tr.dead && tr.team !== f.team) L.push({ u: tr, x: tr.x, z: tr.z, ty: tr.y + 1.8, r: .45 });
  return L.filter(q => Math.hypot(q.x - f.pos.x, q.z - f.pos.z) < maxD && (!fogOn() || visSources(f.team).some(s => s.eye || canSeeAt(s, q.x, q.ty + .3, q.z, q.ty, () => true)))); }
function aiHitUnit(f, c, q, D) { // serang unit lawan: dekati, hadapkan, pukul (atau tembak kalau jagoan jarak jauh)
  const dx = q.x - f.pos.x, dz = q.z - f.pos.z, d = Math.hypot(dx, dz) || .001, gap = d - q.r, far = f.d.serang === 'jarak' && !(f.fairyT > 0) && !(f.sheepT > 0), reach = far ? TPL.tembak_tongkat.range * .8 : .9;
  if (gap > reach) { c.mx = dx / d; c.mz = dz / d; if (Math.hypot(f.vel.x, f.vel.z) < .4 && G.t % 40 === 0 && f.onGround) c.jump = 1; return; }
  f.yaw = Math.atan2(dx, dz); if (Math.random() < D.aggr && !(f.atkCd > 0)) c.atk = 1;
  f.d.jurus.forEach((j, i) => { if (f.cd[i] <= 0 && Math.random() < D.skill * 3 && (j.jenis === 'proyektil' || j.jenis === 'sinar' || j.jenis === 'meteor') && gap > 1.5) c.s[i] = 1; }); }
const GATE_ESC = ['lesat', 'dribel', 'ombak', 'terjang', 'gegas', 'pantul', 'bayang']; // jurus gerak yang dipakai komputer untuk kabur dari Gerbang Langit
function aiGateDodge(f) { // Gerbang Langit lawan terbuka: kabur dulu dari jangkauan hisapan (boleh pakai jurus gerak), jangan mengejar ke dalam; sudah aman baru bertarung dari luar
  if (!G.gates || !G.gates.length || f.ai === 'diam' || f.sucked) return;
  const T = ULT_TPL.gerbang, safe = T.R + 2.5; let g = null, gd = 1e9;
  for (const q of G.gates) { if (q.dead || !q.owner || q.owner.team === f.team) continue; const d = Math.hypot(q.x - f.pos.x, q.z - f.pos.z); if (d < gd) { gd = d; g = q; } }
  if (!g) return; const c = f.ctrl, B = STAGE.bounds, m = 1.6; let ax = (f.pos.x - g.x) / (gd || 1), az = (f.pos.z - g.z) / (gd || 1);
  if (B) { if ((f.pos.x < B.x1 + m && ax < 0) || (f.pos.x > B.x2 - m && ax > 0)) ax = 0; if ((f.pos.z < B.z1 + m && az < 0) || (f.pos.z > B.z2 - m && az > 0)) az = 0; const l0 = Math.hypot(ax, az); if (l0 < .2) { ax = -(f.pos.z - g.z); az = f.pos.x - g.x; } const l1 = Math.hypot(ax, az) || 1; ax /= l1; az /= l1; } // jangan kabur sampai jatuh dari arena
  if (gd < safe) { c.mx = STAGE.side ? (Math.sign(ax) || 1) : ax; c.mz = STAGE.side ? 0 : az; c.atk = 0; c.guard = 0; f.aiPlan.gateFlee = true;
    if (!f.act && !(f.hitstun > 0)) { const idx = f.d.jurus.findIndex((j, i) => GATE_ESC.includes(j.jenis) && !(f.cd[i] > 0) && (!G.units || (f.sk && f.sk[i] > 0))); const ex = f.pos.x + ax * 4.5, ez = f.pos.z + az * 4.5; if (idx >= 0 && (!B || (ex > B.x1 + 1 && ex < B.x2 - 1 && ez > B.z1 + 1 && ez < B.z2 - 1))) { f.yaw = Math.atan2(ax, az); c.s = [0, 0, 0, 0]; c.s[idx] = 1; } } c.jump = 0; } // jangan lompat: yang melayang tersedot jauh lebih kuat
  else { f.aiPlan.gateFlee = false; if (c.s && gd < safe + 6) for (let i = 0; i < 4; i++) if (c.s[i] && f.d.jurus[i] && [...GATE_ESC, 'tusuk', 'kunang', 'layup'].includes(f.d.jurus[i].jenis)) c.s[i] = 0; // jurus yang membawa masuk ke hisapan tidak dipakai
    const l = Math.hypot(c.mx || 0, c.mz || 0); if (l > .1) { const nx = f.pos.x + c.mx / l * 1.5, nz = f.pos.z + c.mz / l * 1.5; if (Math.hypot(nx - g.x, nz - g.z) < safe) { const tx = -az, tz = ax, sg = Math.sign(c.mx * tx + c.mz * tz) || 1; c.mx = tx * sg * .6; c.mz = STAGE.side ? 0 : tz * sg * .6; } } } // jangan melangkah masuk: geser menyamping di luar jangkauan
}
function aiThink(f) {
  const c = f.ctrl; Object.assign(c, blankCtrl()); if (f.ai === 'diam') return;
  const D = [{ react: .3, aggr: .45, skill: .015, guard: .08 }, { react: .6, aggr: .7, skill: .03, guard: .22 }, { react: .9, aggr: .9, skill: .055, guard: .45 }][f.diff];
  const foes = enemiesOf(f).filter(o => (!(o.invisT > 0) || f.eyeT > 0) && teamSees(f.team, o)); // komputer juga hanya tahu lawan yang kelihatan timnya
  if (!foes.length) { aiItems(f, c, null); const us = foeUnitsSeen(f, 30); if (us.length) { const D0 = [{ aggr: .45, skill: .015 }, { aggr: .7, skill: .03 }, { aggr: .9, skill: .055 }][f.diff]; aiHitUnit(f, c, us.reduce((a, b) => Math.hypot(b.x - f.pos.x, b.z - f.pos.z) < Math.hypot(a.x - f.pos.x, a.z - f.pos.z) ? b : a), D0); return; } aiRoam(f, c); return; } // tidak ada jagoan lawan yang kelihatan: serang unit lawan yang kelihatan (Kopdes, monster sawit)
  let tg = f.aiPlan.tg;
  if (!tg || tg.ko || tg.out || (tg.invisT > 0 && !(f.eyeT > 0)) || !foes.includes(tg) || Math.random() < .01) { tg = foes.reduce((a, b) => b.pos.distanceTo(f.pos) < a.pos.distanceTo(f.pos) ? b : a); f.aiPlan.tg = tg; }
  const dx = tg.pos.x - f.pos.x, dz = tg.pos.z - f.pos.z, dy = tg.pos.y - f.pos.y, dist = Math.hypot(dx, dz) || .001;
  aiItems(f, c, dist);
  const under = groundAt(f.pos.x, f.pos.z, f.pos.y + .1);
  if (under === -Infinity) { // jatuh: balik ke tengah
    const rp = STAGE.respawn, l = Math.hypot(f.pos.x - rp[0], f.pos.z - rp[2]) || 1; c.mx = (rp[0] - f.pos.x) / l; c.mz = (rp[2] - f.pos.z) / l;
    if (f.vel.y < 0) { if (f.jumps < 2) c.jump = 1; else { const ri = f.d.jurus.findIndex(j => j.jenis === 'roket' || j.jenis === 'terjang' || j.jenis === 'lesat'); if (ri >= 0 && f.cd[ri] <= 0) { f.yaw = Math.atan2(c.mx, c.mz); c.s[ri] = 1; } } }
    return;
  }
  if (Math.random() > D.react) { c.mx = f.aiPlan.mx || 0; c.mz = f.aiPlan.mz || 0; return; }
  if (dist > 1.2) { c.mx = dx / dist; c.mz = dz / dist; }
  else if (dist < .6 && Math.random() < .3) { c.mx = -dx / dist; c.mz = -dz / dist; }
  const nx = f.pos.x + c.mx * 1.1, nz = f.pos.z + c.mz * 1.1;
  if (f.onGround && groundAt(nx, nz, f.pos.y + .1) < f.pos.y - 2.5 && dy > -1) { c.mx = 0; c.mz = 0; }
  if (dy > .8 && dist < 4 && f.onGround && Math.random() < .5) c.jump = 1;
  if (!f.onGround && dy > .5 && f.vel.y < 0 && f.jumps < 2) c.jump = 1;
  if (tg.act && dist < 2 && Math.abs(dy) < 1 && Math.random() < D.guard) { c.guard = 1; c.mx = c.mz = 0; }
  else if ((f.d.serang === 'jarak' && !(f.fairyT > 0) && !(f.sheepT > 0) ? dist < TPL.tembak_tongkat.range && !(f.atkCd > 0) : dist < 1.4) && Math.abs(dy) < 1 && Math.random() < D.aggr) c.atk = 1;
  f.d.jurus.forEach((j, i) => { if (j.jenis === 'kunang' && f.orb && !f.orb.dead && Math.random() < .25 && (Math.hypot(f.orb.x - tg.pos.x, f.orb.z - tg.pos.z) < 2.2 || (f.hp < f.maxHp * .35 && f.orb.t > 40))) c.s[i] = 1; }); // pindah ke bola kunang: mengejar atau kabur
  f.d.jurus.forEach((j, i) => {
    if (f.cd[i] > 0 || Math.random() > D.skill * 6) return;
    const level = Math.abs(dy) < 1;
    if (j.jenis === 'proyektil' && dist > 3 && dist < 14 && level) c.s[i] = 1;
    if (j.jenis === 'sinar' && dist > 2 && dist < 8 && level) c.s[i] = 1;
    if (j.jenis === 'terjang' && dist > 2.5 && dist < 7 && level) c.s[i] = 1;
    if (j.jenis === 'dribel' && dist < 7 && level) c.s[i] = 1;
    if (j.jenis === 'jejakapi' && !f.trailOn && dist < 8) c.s[i] = 1;
    if (j.jenis === 'meteor' && dist < 7) c.s[i] = 1;
    if (j.jenis === 'klon' && dist < 14) c.s[i] = 1;
    if (j.jenis === 'domba' && dist < 5.5 && level) c.s[i] = 1;
    if (j.jenis === 'ular' && dist < 12 && level) c.s[i] = 1;
    if (j.jenis === 'dara' && dist < 3.5 && !(f.doveT > 0)) c.s[i] = 1;
    if (j.jenis === 'perisai' && (dist < 3 || G.proj.some(p => p.owner && p.owner.team !== f.team && Math.hypot(p.pos.x - f.pos.x, p.pos.z - f.pos.z) < 5))) c.s[i] = 1;
    if (j.jenis === 'tusuk' && dist < 7 && level) c.s[i] = 1;
    if (j.jenis === 'sinarsuci' && dist < 20 && level) c.s[i] = 1;
    if (j.jenis === 'lesat' && dist > 2.5 && dist < 11 && level) c.s[i] = 1;
    if (j.jenis === 'roket' && dist < 1.4 && dy > .3 && dy < 3) c.s[i] = 1;
    if (j.jenis === 'basket' && dist > 3 && dist < 13 && level) c.s[i] = 1;
    if (j.jenis === 'layup' && dist > 1.5 && dist < 7 && level) c.s[i] = 1;
    if ((j.jenis === 'hantam' || j.jenis === 'ledakan') && dist < 2.4 && Math.abs(dy) < 1.5) c.s[i] = 1;
    if (j.jenis === 'tameng' && tg.act && dist < 2.5) c.s[i] = 1;
    if (j.jenis === 'pulih' && f.hp < f.maxHp * .45 && dist > 6) c.s[i] = 1;
    if (j.jenis === 'rel' && dist < 7) c.s[i] = 1;
    if (j.jenis === 'lokomotif' && dist > 3 && dist < 9 && level) c.s[i] = 1;
    if (j.jenis === 'magnet' && dist > 2.5 && dist < 7 && level) c.s[i] = 1;
    if (j.jenis === 'pulihtim' && (f.hp < f.maxHp * .6 || G.fighters.some(o => o !== f && o.team === f.team && !o.ko && !o.out && o.hp < o.maxHp * .5 && o.pos.distanceTo(f.pos) < 6))) c.s[i] = 1;
    if (j.jenis === 'hilang' && f.hp < f.maxHp * .45 && dist < 5) c.s[i] = 1;
    if (j.jenis === 'kait' && dist > 4 && dist < 12 && level) c.s[i] = 1;
    if (j.jenis === 'beku' && dist < 5.6 && level) c.s[i] = 1;
    if (j.jenis === 'sinarfajar' && dist > 3 && dist < 28 && level) c.s[i] = 1;
    if (j.jenis === 'hentak' && dist < 10 && level) c.s[i] = 1;
    if (j.jenis === 'ombak' && dist > 2 && dist < 11 && level) c.s[i] = 1;
    if (j.jenis === 'bolaair' && dist > 2.5 && dist < 13 && level) c.s[i] = 1;
    if (j.jenis === 'sawit' && dist > 3 && dist < 14 && level) c.s[i] = 1;
    if (j.jenis === 'joget' && dist < 2.6 && level) c.s[i] = 1;
    if (j.jenis === 'kopdes' && f.hp < f.maxHp * .6) c.s[i] = 1;
    if (j.jenis === 'yoyo' && dist < 8.5) c.s[i] = 1;
    if (j.jenis === 'kunang' && !f.orb && dist > 3 && dist < 13 && level) c.s[i] = 1;
    if (j.jenis === 'sunyi' && dist < 3.3 && level) c.s[i] = 1;
    if (j.jenis === 'bayang' && dist < 3 && (tg.act || f.hp < f.maxHp * .35)) c.s[i] = 1;
    if (j.jenis === 'pantul' && (f.pantulT > 0 || (dist > 2 && dist < 7.5)) && level) c.s[i] = 1;
    if (j.jenis === 'gegas' && (dist > 8 || f.hp < f.maxHp * .4 || G.fighters.some(o => o !== f && o.team === f.team && !o.ko && !o.out && o.pos.distanceTo(f.pos) < TPL.gegas.radius))) c.s[i] = 1;
  });
  if ((f.maxMana ? f.ultLv > 0 && f.mana >= MOBA.mana.ult : f.energy >= 100) && !(f.ultCd > 0) && Math.random() < .05 + .05 * f.diff) c.ult = 1;
  f.aiPlan.mx = c.mx; f.aiPlan.mz = c.mz;
}

/* ---- update petarung ---- */
function updateFighter(f) {
  f.anim++; kdRitualGuard(f);
  if (f.fajarAct && f.act !== f.fajarAct) { const a = f.fajarAct; f.fajarAct = null; // Sinar Fajar terputus (stun, beku, domba, dll): isian yang sudah ditahan langsung lepas, tidak hangus
    if (!a.end && !f.ko && !f.out && !f.sucked && f.d.jurus[a.i] === a.j) { a.end = a.t; fireFajarFrom(f, a.j, a.t, f.pos.x, f.pos.y, f.pos.z, a.aimYaw ?? f.yaw); f.cd[a.i] = Math.round(cdOf(a.j) * (f.glowT > 0 ? ULT_TPL.cahaya.cdMul : 1)); pop(f.pos.x, f.pos.y + 3.3 + mountY(f), f.pos.z, 'LEPAS!', a.j.warna); } }
  { const c = f.ctrl || {}, ai = !f.human && !f.remote, inK = f.sucked && f.sucked.kopdes, kTap = ai ? (inK ? f.hp >= f.maxHp * .9 : f.hp < f.maxHp * .4 && !!c.atk) : c.atk; // Kopdes: tekan pukul di dekat Kopdes tim sendiri untuk masuk, tekan lagi untuk keluar
    if (f.sucked && f.sucked.kopdes) { const K = f.sucked; if (kTap || K.dead) { kopdesExit(f, K); c.atk = 0; f.atkCd = Math.max(f.atkCd || 0, 12); } else { f.pos.set(K.x, K.y, K.z); f.vel.set(0, 0, 0); f.act = null; f.hitstun = 0; f.anim++; for (let i = 0; i < 4; i++) if (f.cd[i] > 0) f.cd[i]--; if (f.cdForm) for (const k in f.cdForm) if (k !== (f.form || 'asli')) { const C = f.cdForm[k]; for (let i = 0; i < 4; i++) if (C[i] > 0) C[i]--; } if (f.ultCd > 0) f.ultCd--; return; } } // di dalam Kopdes: jeda jurus dan pamungkas tetap berjalan
    else if (kTap && !f.sucked && !f.ko && !f.out && G.shades) { const K = G.shades.find(s => s.kopdes && !s.dead && s.team === f.team && Math.hypot(s.x - f.pos.x, s.z - f.pos.z) < TPL.kopdes.enterR && Math.abs(s.y - f.pos.y) < 1.5); if (K && !(f.atkCd > 0)) { c.atk = 0; f.sucked = K; K.inside.push(f); f.act = null; f.invisT = 0; pop(K.x, K.y + 2.8, K.z, 'MASUK KOPDES', '#7dff9b'); sfx('jump'); return; } } }
  if (f.sucked) { const g = f.sucked; f.pos.set(g.x, g.y - 1, g.z); f.vel.set(0, 0, 0); f.act = null; f.hitstun = 0; return; } // terhisap gerbang: menunggu gerbang tertutup
  if (f.frontT > 0) f.frontT--;
  for (let i = 0; i < 4; i++) if (f.cd[i] > 0) f.cd[i]--;
  if (f.cdForm) for (const k in f.cdForm) if (k !== (f.form || 'asli')) { const C = f.cdForm[k]; for (let i = 0; i < 4; i++) if (C[i] > 0) C[i]--; } // jeda wujud lain tetap berjalan
  if (f.ultCd > 0) f.ultCd--; if (f.ultMsgT > 0) f.ultMsgT--; if (f.phaseT > 0) f.phaseT--; if (f.flopT > 0) { if (f.onGround || f.flopT > 45) f.flopT--; f.hitstun = Math.max(f.hitstun, f.flopT); } /* selama di udara tertahan, lalu berbaring sesudah mendarat */ if (f.terrorT > 0) f.terrorT--; if (f.sheepT > 0) f.sheepT--; if (f.stoneT > 0) f.stoneT--; if (f.doveT > 0) f.doveT--; f.holyT = G.gates.some(g => g.owner === f) ? 2 : 0;
  if (f.layupT > 0 && !(f.act && f.act.j && f.act.j.jenis === 'layup')) f.layupT = 0; else if (f.layupT > 0) f.layupT--;
  if (f.missT > 0) f.missT--; if (f.pushT > 0) f.pushT--;
  if (f.shSlowT > 0) f.shSlowT--; if (f.blindT > 0) f.blindT--;
  if (f.invisT > 0) f.invisT--; if (f.frozenT > 0) f.frozenT--; if (f.rootT > 0) f.rootT--; if (f.slowT > 0) { f.slowT--; if (f.anim % 6 === 0) G.parts.push(mkPart(f.pos.x + rnd(-.4, .4), f.pos.y + rnd(.2, 1.8), f.pos.z + rnd(-.4, .4), '#ffb6e6', 0, .5, 0, 20, .1)); }
  if (f.fairyT > 0) { f.fairyT--; if (f.anim % 4 === 0) G.parts.push(mkPart(f.pos.x + rnd(-.6, .6), f.pos.y + rnd(.3, 2), f.pos.z + rnd(-.6, .6), f.d.pamungkas.warna, 0, -.6, 0, 24, .1)); }
  if (f.inv > 0) f.inv--; if (f.shieldT > 0) { f.shieldT--; if (!f.shieldT) f.shieldItem = false; } if (f.swordT > 0) f.swordT--; if (f.hammerT > 0) f.hammerT--; if (f.eyeT > 0) f.eyeT--; if (f.comboT > 0) f.comboT--; if (f.atkCd > 0) f.atkCd--; { const er = TIPE[tipeOf(f.d)].effRes; if (er) { f.resAcc = (f.resAcc || 0) + er / (1 - er); if (f.resAcc >= 1) { f.resAcc -= 1; for (const k of RES_T) if (f[k] > 1) f[k]--; if (f.hsMagic && f.hitstun > 1) f.hitstun--; } } } // Tameng dan Buku: efek magic berjalan 10% / 15% lebih cepat habis if (f.dropT > 0) f.dropT--;
  if (f.flash > 0) f.flash--; if (f.speedT > 0) f.speedT--; if (f.dmgShowT > 0) f.dmgShowT--; if (f.hasteT > 0) f.hasteT--; if (f.glowT > 0) f.glowT--; if (f.windSlowT > 0) { f.windSlowT--; if (f.anim % 8 === 0) G.parts.push(mkPart(f.pos.x + rnd(-.4, .4), f.pos.y + rnd(.2, 1.6), f.pos.z + rnd(-.4, .4), '#bfe9ff', 0, .4, 0, 20, .1)); }
  if (f.superT > 0) { f.superT--; if (f.anim % 3 === 0) G.parts.push(mkPart(f.pos.x + rnd(-.6, .6), f.pos.y + rnd(0, 2.4), f.pos.z + rnd(-.6, .6), f.d.pamungkas.warna, 0, 1.8, 0, 22, .1)); }
  if (f.rainT > 0) {
    f.rainT--;
    if (f.rainT % 7 === 0) {
      const foes = enemiesOf(f), tg = foes.length && Math.random() < .5 ? pick(foes).pos : null;
      const bb = STAGE.bounds, x = tg ? tg.x + rnd(-1.5, 1.5) : rnd(bb.x1 + .5, bb.x2 - .5), z = tg ? tg.z + rnd(-1.5, 1.5) : rnd(bb.z1 + .5, bb.z2 - .5), r = .4;
      const p = { pos: new THREE.Vector3(x, 14, z), vel: new THREE.Vector3(0, -11, 0), g: 2, r, dmg: 7, kb: 4, shape: f.rainShape, col: f.d.pamungkas.warna, owner: f, life: 160, spin: rnd(3, 6) };
      p.id = ++G.uid; p.mesh = projMesh(f.rainShape, p.col, r); p.mesh.position.copy(p.pos); G.proj.push(p);
    }
  }
  if (f.copyT > 0 && G.net !== 'client') { f.copyT--; if (f.copyT <= 0 || f.ko) { f.copyT = 0; f.morphT = 0; if (f.form === 'copy') applyForm(f, 'asli'); f.ultCd = ultCdOf(f); pop(f.pos.x, f.pos.y + 2.8, f.pos.z, 'WAKTU TIRU HABIS', '#7fd7ff'); } }
  if (f.morphT > 0) { f.morphT--; f.vel.x *= .7; f.vel.z *= .7; if (f.morphT === 0 && f.morphTo && f.copyT > 0) applyForm(f, f.morphTo); } // ganti wujud butuh setengah detik
  const prevY = f.pos.y;
  if (f.ride && (f.ko || f.ride.dead)) f.ride = null;
  if (f.pullT > 0 && !f.ko) { f.pullT--; f.pos.addScaledVector(f.vel, DT); collide(f, prevY); if (f.pos.y < -10) ringOut(f); return; }
  if (f.ko) {
    f.casters = [];
    f.koT--; f.vel.y -= GRAV * DT; f.pos.addScaledVector(f.vel, DT); collide(f, prevY);
    if (f.onGround) { f.vel.x *= .85; f.vel.z *= .85; }
    if (f.koT <= 0 || f.pos.y < -14) { if (f.lives > 1) reviveFighter(f); else { f.lives = 0; f.out = true; } }
    return;
  }
  const c = f.ctrl;
  if (G.units) { c.jump = 0; mobaAttackCtrl(f, c); } // Perang Menara: tidak ada lompat, serangan biasa otomatis
  if (f.stoneT > 0) { Object.assign(c, blankCtrl()); f.act = null; f.vel.x = 0; f.vel.z = 0; f.hitstun = 0; } // jadi batu: tidak bisa apa-apa
  if (f.morphT > 0) { Object.assign(c, blankCtrl()); f.act = null; }
  if (f.ritualT > 0) { f.ritualT--; Object.assign(c, blankCtrl()); f.act = null; f.vel.x *= .5; f.vel.z *= .5; } // ritual Gerbang Langit: diam menembakkan cahaya ke atas
  if (f.hitstun > 0) f.hitstun--; if (f.guardBreak > 0) f.guardBreak--;
  const busy = !!f.act, canAct = f.hitstun <= 0 && f.guardBreak <= 0 && !G.over;
  f.guarding = canAct && !busy && !!c.guard && f.onGround && f.guardSt > 0;
  if (f.guarding) { f.guardSt -= .9; f.vel.x *= .7; f.vel.z *= .7; if (f.guardSt <= 0) { f.guardBreak = 70; f.guarding = false; pop(f.pos.x, f.pos.y + 2.6, f.pos.z, 'TANGKISAN PECAH', '#ff8a8a'); sfx('big'); } }
  else f.guardSt = Math.min(100, f.guardSt + .5);
  const wet0 = inWater(f), arus = wet0 && f.d.pasif && f.d.pasif.jenis === 'arus', wet = wet0 && !arus; // pasif Arus: di air tidak melambat
  if (arus && !f.ko && f.anim % TPL.arus.regenEvery === 0 && f.hp < f.maxHp) { f.hp = Math.min(f.maxHp, f.hp + TPL.arus.regen); f.healT = Math.max(f.healT || 0, 20); }
  const spd = f.run * (f.inFire && f.d.pasif && f.d.pasif.jenis === 'bara' ? 1.2 : 1) * (f.dribT > 0 ? TPL.dribel.speedMul : 1) * (f.dribSlowT > 0 ? TPL.dribel.slowMul : 1) * (f.sheepT > 0 ? .5 : 1) * (f.terrorT > 0 && !G.gates.length ? ULT_TPL.teror.ownerSpeed : 1) * (f.holyT > 0 ? 1.5 : 1) * (f.superT > 0 ? ULT_TPL.mode_super.speedMul : 1) * (f.speedT > 0 ? 1.4 : 1) * (f.hasteT > 0 ? TPL.gegas.mul : 1) * (f.glowT > 0 ? ULT_TPL.cahaya.speedMul : 1) * (f.windSlowT > 0 ? TPL.hentak.slowMul : 1) * (f.fairyT > 0 ? ULT_TPL.peri.speedMul : 1) * (inOwnMagnet(f) ? TPL.magnet.selfSpeed : 1) * (inFoeMagnet(f) ? TPL.magnet.foeSlow : 1) * (f.railT > 0 ? TPL.rel.speedMul : 1) * (G.domain && G.domain.owner === f && inDomain(f.pos.x, f.pos.z) ? ULT_TPL.arena.ownerSpeed : 1) * (f.slowT > 0 ? .45 : 1) * (f.tieSlowT > 0 ? ULT_TPL.benang.slowMul : 1) * (f.flowT > 0 ? 1 + TPL.gayabebas.mul * (f.flowN || 0) : 1) * (f.shSlowT > 0 ? TPL.lesat.slowMul : 1) * (wet ? (G.units ? MOBA.river : .45) : 1);
  if (c.it && f.slots) for (let k = 0; k < 2; k++) if (c.it[k] && f.slots[k] && !f.ko && f.hitstun <= 0 && !(f.sheepT > 0) && !(f.stoneT > 0) && !(f.frozenT > 0) && !(f.doomT > 0) && !G.over) useSlot(f, k); // pakai item di slot
  if (canAct && !f.guarding) {
    if (!busy) {
      const froz = f.frozenT > 0 || f.rootT > 0; let mx = froz ? 0 : c.mx, mz = froz ? 0 : c.mz; const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
      const ice = onIce(f), k = f.onGround ? (ice ? .035 : .3) : f.fairyT > 0 ? .25 : .1;
      if (!(f.pushT > 0 && !f.onGround)) { f.vel.x += (mx * spd - f.vel.x) * k; f.vel.z += (mz * spd - f.vel.z) * k; } // terlempar bom angin: melayang mengikuti dorongan sampai mendarat
      if (ml > .15) { const ty = Math.atan2(mx, mz); let d = ty - f.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); f.yaw += d * .35; }
      if (c.jump && f.fairyT > 0) { f.fairyUp = f.fairyUp ? 0 : 3.5; sfx('jump'); }
      else if (c.jump && !froz) {
        if (f.onGround) { f.vel.y = f.jumpV; f.onGround = false; f.jumps = 1; sfx('jump'); }
        else if (f.jumps < 2) { f.vel.y = f.jumpV * .92; f.jumps = 2; sfx('jump'); for (let i = 0; i < 6; i++) G.parts.push(mkPart(f.pos.x, f.pos.y, f.pos.z, '#ffffff', rnd(-2, 2), rnd(-1, 0), rnd(-2, 2), 14, .1)); }
      }
      if (c.atk && !froz) startAttack(f);
      else if (c.ult && (f.energy >= 100 || f.copyT > 0)) useUlt(f);
      else for (let i = 0; i < 4; i++) if (c.s[i]) { useSkill(f, i); break; }
    } else if (f.act.kind === 'pukul' && c.atk && f.act.t > 7 && f.comboStep < 3 && !f.act.sheep) { f.comboT = 1; startAttack(f); }
  } else if (f.onGround) { const fr = onIce(f) ? .985 : .82; f.vel.x *= fr; f.vel.z *= fr; }
  if (f.onGround && busy && f.act && f.act.kind !== 'jurus') { const fr = onIce(f) ? .97 : .85; f.vel.x *= fr; f.vel.z *= fr; }
  actUpdate(f); updateCaster(f);
  if (wet && !G.units) { f.vel.x *= .9; f.vel.z *= .9; if (G.t % 7 === 0 && Math.hypot(f.vel.x, f.vel.z) > 1) G.parts.push(mkPart(f.pos.x, .15, f.pos.z, '#bfe6ff', rnd(-1, 1), 2.2, rnd(-1, 1), 16, .12)); }
  if (f.fairyT > 0) { // terbang: melayang di atas tanah, tidak jatuh
    const gy = groundAt(f.pos.x, f.pos.z, f.pos.y + .1); if (gy > -Infinity) f.fairyBase = gy;
    const ty = (f.fairyBase ?? 0) + 2.4 + (f.fairyUp || 0) + Math.sin(f.anim * .08) * .2; f.vel.y = clamp((ty - f.pos.y) * 3, -6, 8);
  } else if (f.frozenT > 0 && f.onGround) { f.vel.x *= .5; f.vel.z *= .5; f.vel.y -= GRAV * DT; }
  else { f.vel.y -= GRAV * DT; if (f.vel.y < -22) f.vel.y = -22; }
  f.pos.addScaledVector(f.vel, DT);
  collide(f, prevY);
  rideStep(f, c);
  if (f.pos.y < -10 || Math.abs(f.pos.x) > 60 || Math.abs(f.pos.z) > 60) ringOut(f);
}
function reviveFighter(f) { // nyawa berkurang satu, bangkit lagi di salah satu titik muncul
  if (G.units) { f.ko = false; f.out = false; f.koT = 0; f.hp = f.maxHp; f.act = null; f.hitstun = 0; f.guarding = false; f.vel.set(0, 0, 0); f.superT = 0; const sp = STAGE.spawns[f.team * 5 + ((Math.random() * 5) | 0)]; f.pos.set(sp[0], 4, sp[1]); f.inv = 120; f.aiPlan.back = false; pop(f.pos.x, f.pos.y + 2.5, f.pos.z, f.d.nama + ' HIDUP LAGI', '#7dff9b'); sfx('heal'); return; }
  if (!G.kill) f.lives--; f.ko = false; f.out = false; f.koT = 0; f.hp = f.maxHp; f.doveT = 0; f.doveHits = 0; f.act = null; f.hitstun = 0; f.guarding = false; f.vel.set(0, 0, 0); f.superT = 0;
  const sps = STAGE.spawns, sp = sps[(Math.random() * sps.length) | 0];
  f.pos.set(sp[0] + rnd(-1, 1), 4, sp[1] + rnd(-1, 1)); f.inv = 150;
  if (G.domain) G.domain.trapped = G.domain.trapped.filter(o => o !== f);
  pop(f.pos.x, f.pos.y + 2.5, f.pos.z, G.kill ? f.d.nama + ' BANGKIT LAGI' : f.d.nama + ' BANGKIT! sisa ' + f.lives + ' nyawa', '#7dff9b'); sfx('heal');
}
function ringOut(f) {
  if (f.dummy) { const rp = STAGE.respawn; f.pos.set(rp[0], rp[1], rp[2]); f.vel.set(0, 0, 0); return; }
  f.hp -= 20; pop(0, 5, 0, f.d.nama + ' JATUH! -' + 20 * HPX, '#ff8a8a'); G.shake = .4; sfx('big');
  if (f.lastHitBy && !f.lastHitBy.ko) f.lastHitBy.energy = Math.min(100, f.lastHitBy.energy + 25 * chargeOf(f.lastHitBy));
  if (f.hp <= 0) { f.hp = 0; creditKill(f); G.banner = { text: 'KO!', t: 70 }; sfx('ko'); if (f.lives > 1) { reviveFighter(f); return; } f.lives = 0; f.ko = true; f.out = true; return; }
  const rp = STAGE.respawn; f.pos.set(rp[0] + rnd(-2, 2), rp[1], rp[2] + rnd(-1, 1)); f.vel.set(0, 0, 0); f.inv = 120; f.act = null; f.hitstun = 0;
}

/* ---- barang ---- */
const ITEMS = ['esteh', 'bintang', 'kristal', 'sepatu', 'petasan', 'kristal', 'pedang', 'tameng', 'mata', 'roket', 'tenis', 'bolaair', 'jampasir', 'meteor', 'obat', 'palu', 'petir', 'love', 'ghost', 'kail', 'kristales', 'krl', 'perahu'];
const itemPool = () => STAGE.moba || (G && G.kill) ? ITEMS.filter(k => k !== 'love') : ITEMS; // di Perang Menara tidak ada nyawa, jadi tidak ada item love
const ITEM_T = { pedang: 600, pedangDmg: 1.4, pedangKb: 1.8, tameng: 360, mata: 1200, mataHeal: 25, roket: 3, roketDmg: 9, roketSpd: 13, roketLife: 300, bomR: 3.4, bomDmg: 12, bomKb: 13, bomKbV: 6, metN: 3, metR: 6, metFire: 300, metFireR: 1.6, metDmg: 9, metStun: 60, metHitR: 1.7, treeDrop: .2, palu: 600, paluChance: .15, paluStun: 60, petirSlow: 120, ghost: 300, kailRange: 17, esR: 5 }; // kristal es: bekukan semua lawan dalam 5 m seperti jurus beku Ruciken // ghost: menghilang 5 detik; rante kail: tarik seperti kait Ruciken dengan jangkauan 17 m (kait Ruciken 11 m) // palu 10 detik: pukulan 15% bikin pusing 1 detik; petir: semua lawan lambat 75% selama 2 detik // treeDrop: peluang pohon rusak menjatuhkan item
function itemMesh(k) {
  const g = new THREE.Group();
  if (k === 'esteh') { const c = new THREE.Mesh(geo('iCup', () => new THREE.CylinderGeometry(.22, .17, .5, 14)), pm('iTea', () => toon('#c97a2b'))); const s = new THREE.Mesh(geo('iStraw', () => new THREE.CylinderGeometry(.03, .03, .4, 6)), pm('iStrawM', () => toon('#ff5a5a'))); s.position.set(.06, .35, 0); g.add(c, s); }
  else if (k === 'bintang') { const m = new THREE.Mesh(PGEO.bintang, pm('iStar', () => toon('#ffcc33', { emissive: '#664400' }))); m.scale.setScalar(.38); g.add(m); }
  else if (k === 'pedang') { const bl = new THREE.Mesh(geo('iBlade', () => new THREE.BoxGeometry(.09, .7, .03)), pm('iBladeM', () => toon('#e6edf5', { emissive: '#334455' }))); bl.position.y = .2; const gd = new THREE.Mesh(geo('iGuard', () => new THREE.BoxGeometry(.32, .06, .08)), pm('iGuardM', () => toon('#ffcc33'))); gd.position.y = -.16; const hd = new THREE.Mesh(geo('iHilt', () => new THREE.CylinderGeometry(.04, .04, .2, 8)), pm('iHiltM', () => toon('#6b3d1f'))); hd.position.y = -.28; g.add(bl, gd, hd); g.rotation.z = .5; }
  else if (k === 'tameng') { const sh = new THREE.Mesh(geo('iShield', () => new THREE.CylinderGeometry(.3, .3, .07, 20)), pm('iShieldM', () => toon('#4aa8ff', { emissive: '#103050' }))); sh.rotation.x = Math.PI / 2; const bs = new THREE.Mesh(geo('iBoss', () => new THREE.SphereGeometry(.09, 10, 8)), pm('iBossM', () => toon('#ffcc33'))); bs.position.z = .05; g.add(sh, bs); }
  else if (k === 'mata') { const w = new THREE.Mesh(geo('iEye', () => new THREE.SphereGeometry(.26, 16, 12)), pm('iEyeM', () => toon('#ffffff', { emissive: '#333333' }))); const ir = new THREE.Mesh(geo('iIris', () => new THREE.SphereGeometry(.13, 12, 10)), pm('iIrisM', () => toon('#7a3cff', { emissive: '#2a0f66' }))); ir.position.z = .22; ir.scale.z = .45; const pu = new THREE.Mesh(geo('iPupil', () => new THREE.SphereGeometry(.06, 10, 8)), pm('iPupilM', () => toon('#111111'))); pu.position.z = .27; pu.scale.z = .4; g.add(w, ir, pu); }
  else if (k === 'tenis') { const b = new THREE.Mesh(geo('iTenis', () => new THREE.SphereGeometry(.24, 16, 12)), pm('tenisM', () => toon('#d8f03a', { emissive: '#3a4400' }))); const sm2 = new THREE.Mesh(geo('iTenisSeam', () => new THREE.TorusGeometry(.24, .018, 6, 32)), pm('tenisSeamM', () => toon('#ffffff'))); sm2.rotation.x = Math.PI / 2.6; g.add(b, sm2); }
  else if (k === 'roket') { const rg = misilMesh(); rg.rotation.x = -Math.PI / 2; rg.scale.setScalar(1.6); g.add(rg); }
  else if (k === 'kristal') { const m = new THREE.Mesh(geo('iCrys', () => new THREE.OctahedronGeometry(.3)), pm('iCrysM', () => toon('#b98cff', { emissive: '#3a1f66' }))); m.scale.set(1, 1.5, 1); g.add(m); }
  else if (k === 'sepatu') { const m = new THREE.Mesh(geo('iShoe', () => new THREE.BoxGeometry(.5, .25, .3)), pm('iShoeM', () => toon('#3aa0ff'))); const s = new THREE.Mesh(geo('iSole', () => new THREE.BoxGeometry(.52, .08, .32)), pm('iSoleM', () => toon('#ffffff'))); s.position.y = -.12; g.add(m, s); }
  else if (k === 'perahu') { const b = boatMesh('#2a8fd6'); b.scale.setScalar(.3); b.position.y = -.25; g.add(b); } // perahu layar mini
  else if (k === 'krl') { const t = trainMesh('krlHead', '#ffffff'); t.scale.setScalar(.28); t.position.y = -.1; g.add(t); } // KRL mini
  else if (k === 'kristales') { const im = pm('iIceM', () => new THREE.MeshStandardMaterial({ color: '#bff0ff', emissive: '#2a8ac0', emissiveIntensity: .5, transparent: true, opacity: .8, roughness: .05, metalness: .1 }));
    for (const [x, y, z, sc, rz] of [[0, .05, 0, 1, 0], [.14, -.05, .04, .6, -.5], [-.13, -.06, -.03, .65, .45], [.03, -.1, .14, .45, .2]]) { const c = new THREE.Mesh(geo('iIceC', () => new THREE.OctahedronGeometry(.16)), im); c.position.set(x, y, z); c.scale.set(sc, sc * 2, sc); c.rotation.z = rz; g.add(c); }
    const gl = glowSprite('#9fe8ff', .7); gl.material.opacity = .5; g.add(gl); g.userData.glow = gl; } // kristal es biru bening
  else if (k === 'ghost') { const wm = pm('iGhostM', () => new THREE.MeshStandardMaterial({ color: '#f4f6ff', emissive: '#4a5a8a', emissiveIntensity: .3, transparent: true, opacity: .82, roughness: .6 }));
    const hd = new THREE.Mesh(geo('iGhostHead', () => new THREE.SphereGeometry(.24, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2)), wm); hd.position.y = .08; const bd = new THREE.Mesh(geo('iGhostBody', () => new THREE.CylinderGeometry(.24, .28, .3, 16, 1, true)), wm); bd.position.y = -.07;
    for (let i = 0; i < 6; i++) { const a = i * 1.047, t = new THREE.Mesh(geo('iGhostTail', () => new THREE.ConeGeometry(.07, .12, 6).rotateX(Math.PI)), wm); t.position.set(Math.sin(a) * .22, -.27, Math.cos(a) * .22); g.add(t); }
    for (const x of [-.08, .08]) { const e = new THREE.Mesh(geo('iGhostEye', () => new THREE.SphereGeometry(.04, 8, 6)), pm('iGhostEyeM', () => new THREE.MeshBasicMaterial({ color: '#1a1a2a' }))); e.position.set(x, .12, .21); g.add(e); } g.add(hd, bd); } // hantu kain putih
  else if (k === 'kail') { const cm = pm('iChainM', () => new THREE.MeshStandardMaterial({ color: '#9aa2ac', roughness: .35, metalness: .7 }));
    for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(geo('iChainLink', () => new THREE.TorusGeometry(.06, .018, 6, 12)), cm); l.position.y = .32 - i * .1; l.rotation.y = i % 2 ? Math.PI / 2 : 0; l.scale.y = 1.4; g.add(l); }
    const hk = new THREE.Mesh(geo('iHookCurve', () => new THREE.TorusGeometry(.13, .028, 6, 16, Math.PI * 1.3)), cm); hk.position.set(.05, -.14, 0); hk.rotation.z = Math.PI * .85; const tip = new THREE.Mesh(geo('iHookTip', () => new THREE.ConeGeometry(.045, .12, 6)), cm); tip.position.set(.17, -.08, 0); tip.rotation.z = -.4;
    const sh = new THREE.Mesh(geo('iHookShank', () => new THREE.CylinderGeometry(.025, .025, .2, 6)), cm); sh.position.set(-.08, .02, 0); g.add(hk, tip, sh); } // rante dengan kail
  else if (k === 'love') { const m = new THREE.Mesh(PGEO.hati, pm('iLoveM', () => toon('#ff3b6b', { emissive: '#6a0a24' }))); m.scale.setScalar(.36); const gl = glowSprite('#ff7a9a', .8); gl.material.opacity = .5; g.add(gl, m); g.userData.glow = gl; } // love merah: tambah 1 nyawa
  else if (k === 'palu') { const hd = new THREE.Mesh(geo('iHamHead', () => new THREE.BoxGeometry(.42, .2, .2)), pm('iHamHeadM', () => new THREE.MeshStandardMaterial({ color: '#8a929c', roughness: .4, metalness: .6 }))); hd.position.y = .22; const hn = new THREE.Mesh(geo('iHamHandle', () => new THREE.CylinderGeometry(.04, .045, .6, 8)), pm('iHamHandleM', () => toon('#8a5a2b'))); hn.position.y = -.08; g.add(hd, hn); g.rotation.z = .3; }
  else if (k === 'petir') { const m = new THREE.Mesh(PGEO.petir, pm('iBoltM', () => new THREE.MeshBasicMaterial({ color: '#ffe94a' }))); m.scale.setScalar(.34); const gl = glowSprite('#fff27a', .9); gl.material.opacity = .7; g.add(gl, m); g.userData.glow = gl; } // gambar petir menyala
  else if (k === 'obat') { const bx = new THREE.Mesh(geo('iMed', () => new THREE.BoxGeometry(.5, .34, .3)), pm('iMedM', () => toon('#f4f4f4'))); const cv = pm('iMedX', () => toon('#e63946', { emissive: '#5a0a10' }));
    for (const z of [.152, -.152]) { const a = new THREE.Mesh(geo('iMedXa', () => new THREE.BoxGeometry(.2, .06, .01)), cv), b = new THREE.Mesh(geo('iMedXb', () => new THREE.BoxGeometry(.06, .2, .01)), cv); a.position.z = b.position.z = z; g.add(a, b); }
    const hd = new THREE.Mesh(geo('iMedH', () => new THREE.TorusGeometry(.08, .02, 6, 12, Math.PI)), pm('iMedHM', () => toon('#9a9a9a'))); hd.position.y = .17; g.add(bx, hd); } // kotak obat putih dengan palang merah
  else if (k === 'bolaair') { const b = new THREE.Mesh(geo('iWater', () => new THREE.SphereGeometry(.26, 18, 14)), pm('iWaterM', () => new THREE.MeshStandardMaterial({ color: '#3aa8ff', emissive: '#0a3a6a', transparent: true, opacity: .78, roughness: .15 }))); const hl = new THREE.Mesh(geo('iWaterHl', () => new THREE.SphereGeometry(.06, 8, 6)), pm('iWaterHlM', () => new THREE.MeshBasicMaterial({ color: '#ffffff' }))); hl.position.set(-.09, .11, .17); g.add(b, hl); }
  else if (k === 'jampasir') { const glass = pm('iHgGlass', () => new THREE.MeshStandardMaterial({ color: '#dff3ff', transparent: true, opacity: .35, roughness: .1, depthWrite: false })), sand = pm('iHgSand', () => toon('#f2c45a', { emissive: '#5a3a08' })), wood = pm('iHgWood', () => toon('#7a4a22'));
    const up = new THREE.Mesh(geo('iHgCone', () => new THREE.CylinderGeometry(.2, .025, .26, 16)), glass); up.position.y = .14; const dn = up.clone(); dn.rotation.x = Math.PI; dn.position.y = -.14;
    const st = new THREE.Mesh(geo('iHgSandT', () => new THREE.CylinderGeometry(.1, .02, .12, 12)), sand); st.position.y = .08; const sb = new THREE.Mesh(geo('iHgSandB', () => new THREE.CylinderGeometry(.02, .17, .12, 12)), sand); sb.position.y = -.21;
    const fl = new THREE.Mesh(geo('iHgFlow', () => new THREE.CylinderGeometry(.008, .008, .2, 4)), sand); fl.position.y = -.06; g.add(up, dn, st, sb, fl);
    for (const y of [.3, -.3]) { const cap = new THREE.Mesh(geo('iHgCap', () => new THREE.CylinderGeometry(.25, .25, .05, 16)), wood); cap.position.y = y; g.add(cap); }
    for (let i = 0; i < 3; i++) { const a = i * 2.094, po = new THREE.Mesh(geo('iHgPost', () => new THREE.CylinderGeometry(.018, .018, .6, 5)), wood); po.position.set(Math.sin(a) * .22, 0, Math.cos(a) * .22); g.add(po); } }
  else if (k === 'meteor') { const r = new THREE.Mesh(geo('iStar2', () => new THREE.DodecahedronGeometry(.26, 0)), pm('iStar2M', () => toon('#4a5470', { emissive: '#1a2a6a' }))); g.add(r);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(geo('iStar2C', () => new THREE.OctahedronGeometry(.08)), pm('iStar2CM', () => new THREE.MeshBasicMaterial({ color: '#9fe8ff' }))); const a = i * 2.1; c.position.set(Math.sin(a) * .22, .1 - i * .08, Math.cos(a) * .22); c.scale.y = 1.8; g.add(c); } }
  else { const m = new THREE.Mesh(geo('iBomb2', () => new THREE.SphereGeometry(.3, 20, 16)), pm('iBomb2M', () => new THREE.MeshStandardMaterial({ color: '#16161a', roughness: .35, metalness: .4 }))); const cap = new THREE.Mesh(geo('iBombCap', () => new THREE.CylinderGeometry(.09, .1, .1, 12)), pm('iBombCapM', () => new THREE.MeshStandardMaterial({ color: '#3a3a40', roughness: .5, metalness: .5 }))); cap.position.y = .3;
    const fz = new THREE.Mesh(geo('iFuse2', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, .34, 0), new THREE.Vector3(.04, .44, 0), new THREE.Vector3(.12, .5, 0), new THREE.Vector3(.2, .49, 0)]), 10, .018, 5)), pm('iFuse2M', () => toon('#c8a46a')));
    const sp = new THREE.Mesh(geo('iFuseSpark', () => new THREE.SphereGeometry(.045, 8, 6)), pm('iFuseSparkM', () => new THREE.MeshBasicMaterial({ color: '#ffd23a' }))); sp.position.set(.2, .49, 0); g.userData.spark = sp; g.add(m, cap, fz, sp); } // bom bulat hitam bersumbu
  const halo = new THREE.Mesh(geo('iHalo', () => new THREE.RingGeometry(.4, .5, 24)), pm('iHaloM', () => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false })));
  halo.rotation.x = -Math.PI / 2; halo.position.y = -.35; g.add(halo);
  fxGroup.add(g); return g;
}
const SLOT_ITEM = { esteh: 1, sepatu: 1, petasan: 1, pedang: 1, tameng: 1, mata: 1, roket: 1, tenis: 1, bolaair: 1, jampasir: 1, meteor: 1, obat: 1, palu: 1, petir: 1, love: 1, ghost: 1, kail: 1, kristales: 1, krl: 1, perahu: 1 }; // item yang disimpan di 2 slot; bintang dan kristal langsung terpakai
const ITEM_NM = { perahu: 'Perahu Layar', krl: 'KRL', kristales: 'Kristal Es', ghost: 'Ghost', kail: 'Rante Kail', love: 'Love', palu: 'Palu', petir: 'Petir', obat: 'Kotak Obat', bolaair: 'Bola Air', jampasir: 'Jam Pasir', meteor: 'Meteor', esteh: 'Es Teh', sepatu: 'Sepatu', petasan: 'Bom', pedang: 'Pedang', tameng: 'Tameng', mata: 'Mata Elang', roket: 'Roket', tenis: 'Bola Tenis' };
const ITEM_IKON = { perahu: '⛵', krl: '🚆', kristales: '🧊', ghost: '👻', kail: '⛓️', love: '❤️', palu: '🔨', petir: '⚡', obat: '🩹', bolaair: '💧', jampasir: '⏳', meteor: '🌑', esteh: '🧋', sepatu: '👟', petasan: '💣', pedang: '🗡️', tameng: '🛡️', mata: '👁️', roket: '🚀', tenis: '🎾' };
function useSlot(f, k) { // pakai item di slot k: efeknya sama seperti dulu saat dipungut
  const it = f.slots[k]; if (!it) return; f.slots[k] = null; sfx('item');
  const P = [f.pos.x, f.pos.y + 2.6 + mountY(f), f.pos.z];
  if (it === 'esteh') { const add = Math.min(20, f.maxHp - f.hp); f.hp += add; f.healT = 20; pop(...P, '+' + Math.round(add) + ' darah', '#7dff9b'); }
  else if (it === 'pedang') { f.swordT = ITEM_T.pedang; pop(...P, 'PEDANG! LEBIH KUAT', '#e6edf5'); }
  else if (it === 'tameng') { f.shieldT = Math.max(f.shieldT, ITEM_T.tameng); f.shieldItem = true; pop(...P, 'TAMENG!', '#4aa8ff'); }
  else if (it === 'mata') { f.eyeT = ITEM_T.mata; const add = Math.min(ITEM_T.mataHeal, f.maxHp - f.hp); f.hp += add; pop(...P, 'MATA! +' + Math.round(add) + ' darah, semua kelihatan', '#b98cff'); }
  else if (it === 'roket') { spawnMissiles(f); pop(...P, 'ROKET x3!', '#ff7a3d'); }
  else if (it === 'sepatu') { f.speedT = 480; pop(...P, 'LARI KENCANG!', '#8fd3ff'); }
  else if (it === 'tenis') { autoAim(f, 16, 1.2); spawnTennis(f); }
  else if (it === 'petasan') { const T = ITEM_T, x = f.pos.x, y = f.pos.y, z = f.pos.z; ring(x, y + .8, z, T.bomR, '#ff7a3d', true); ring(x, y + .06, z, T.bomR, '#ffd23a'); spark(x, y + .8, z, '#ffb347', 20); sfx('boom'); G.shake = .35; pop(...P, 'BOM!', '#ff7a3d');
    for (let i = 0; i < 14; i++) G.parts.push(mkPart(x, y + .6, z, i % 3 ? '#2a2a2e' : '#ff7a2a', rnd(-5, 5), rnd(2, 6), rnd(-5, 5), 26, .14));
    for (const o of enemiesOf(f)) { if (o.ko || o.out || Math.hypot(o.pos.x - x, o.pos.z - z) > T.bomR || Math.abs(o.pos.y - y) > 2.5) continue; const dir = new THREE.Vector3(o.pos.x - x, 0, o.pos.z - z); if (dir.lengthSq() < .01) dir.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)); dir.normalize(); if (applyHit(f, o, T.bomDmg, dir, T.bomKb, T.bomKbV)) { o.pushT = 40; pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'TERDORONG!', '#ffb347'); } }
    for (const u of enemyUnitsOf(f)) if ((u.kind === 'creep' || u.kind === 'neutral') && Math.hypot(u.x - x, u.z - z) < T.bomR + u.r) yoyoHit(f, u, T.bomDmg); } // bom: meledak di sekitar, lawan terdorong keluar
  else if (it === 'perahu') { spawnBoat(f); pop(...P, '⛵ PERAHU LAYAR!', '#7fd7ff'); }
  else if (it === 'krl') { autoAim(f, 16, 1.2); const L = spawnTrain(f, 'krl', '#d62828'); pop(...P, '🚆 KRL DATANG! naik bareng tim', '#ff8a8a'); if (L && !f.ride) { f.ride = L; f.rideIn = { x: 0, z: 0 }; f.act = null; f.pos.set(L.pos.x, L.pos.y + KRL_T.rideY, L.pos.z); } } // KRL: kamu langsung naik di kepala kereta, teman setim bisa ikut naik
  else if (it === 'kristales') { const tp = TPL.beku, R = ITEM_T.esR, x = f.pos.x, y = f.pos.y, z = f.pos.z; sfx('block'); coldMist(x, y, z, f.yaw, R); coldMist(x, y, z, f.yaw + Math.PI, R); { const yw = f.yaw; freezeWater(f, R); f.yaw = yw + Math.PI; freezeWater(f, R); f.yaw = yw; } ring(x, y + .06, z, R, '#8fe3ff'); pop(...P, '🧊 KRISTAL ES!', '#8fe3ff');
    for (const sh of enemyShades(f)) { if (Math.hypot(sh.x - x, sh.z - z) > R || Math.abs(sh.y - y) > 2) continue; sh.hp -= shadeDmg(sh, tp.dmg); shadeFx(sh, { frozen: tp.frames }); if (sh.hp <= 0) { sh.dead = true; pop(sh.x, sh.y + 2.6, sh.z, 'bayangan hilang', '#b9a6ff'); } }
    for (const o of enemiesOf(f)) { const dx = o.pos.x - x, dz = o.pos.z - z; if (o.ko || o.out || Math.hypot(dx, dz) > R || Math.abs(o.pos.y - y) > 2) continue; if (applyHit(f, o, tp.dmg, new THREE.Vector3(dx, 0, dz).normalize(), .5, 0)) { o.frozenT = tp.frames; o.hitstun = 0; o.vel.x = o.vel.z = 0; pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'BEKU!', '#8fe3ff'); } } } // kristal es: lingkaran penuh 5 m
  else if (it === 'ghost') { f.invisT = ITEM_T.ghost; sfx('dash'); pop(...P, '👻 MENGHILANG 5 DETIK', '#e6dcff'); for (let i = 0; i < 14; i++) G.parts.push(mkPart(f.pos.x + rnd(-.5, .5), f.pos.y + rnd(.2, 2), f.pos.z + rnd(-.5, .5), '#e6dcff', rnd(-1, 1), rnd(.5, 2), rnd(-1, 1), 26, .1)); }
  else if (it === 'kail') { autoAim(f, ITEM_T.kailRange, 1.2); spawnHook(f, { warna: '#9aa2ac' }, ITEM_T.kailRange); pop(...P, 'RANTE KAIL!', '#c9d2dc'); }
  else if (it === 'love') { f.lives = (f.lives || 0) + 1; pop(...P, '❤️ +1 NYAWA! jadi ' + f.lives, '#ff7a9a'); sfx('heal'); for (let i = 0; i < 14; i++) G.parts.push(mkPart(f.pos.x, f.pos.y + 1.2, f.pos.z, i % 2 ? '#ff3b6b' : '#ffd0dc', rnd(-2, 2), rnd(1, 3.5), rnd(-2, 2), 30, .09)); }
  else if (it === 'palu') { f.hammerT = ITEM_T.palu; pop(...P, 'PALU! PUKULAN BISA BIKIN PUSING', '#c9d2dc'); }
  else if (it === 'petir') { let n = 0; for (const o of enemiesOf(f)) { if (o.ko || o.out) continue; const sc = scaleOf(o), hy = o.pos.y + 1.9 * sc; G.bolts.push({ id: ++G.uid, a: [o.pos.x + rnd(-1, 1), hy + 9, o.pos.z + rnd(-1, 1)], b: [o.pos.x, hy, o.pos.z], t: 0, item: true }); o.dribSlowT = Math.max(o.dribSlowT || 0, ITEM_T.petirSlow); n++; pop(o.pos.x, o.pos.y + 2.8, o.pos.z, 'TERSAMBAR PETIR! LAMBAT', '#ffe94a'); }
    sfx('boom'); G.shake = Math.max(G.shake, .25); pop(...P, 'PETIR! ' + n + ' lawan tersambar', '#ffe94a'); } // petir: semua lawan tersambar di kepala, gerak dan serangan 75% lebih lambat 2 detik
  else if (it === 'obat') { const add = f.maxHp - f.hp; f.hp = f.maxHp; if (f.maxMana) f.mana = f.maxMana; f.healT = 30; pop(...P, 'KOTAK OBAT! DARAH PENUH +' + Math.round(add), '#7dff9b'); for (let i = 0; i < 18; i++) G.parts.push(mkPart(f.pos.x + rnd(-.5, .5), f.pos.y + rnd(.2, 1.8), f.pos.z + rnd(-.5, .5), i % 2 ? '#7dff9b' : '#ffffff', rnd(-.6, .6), rnd(1.5, 3), rnd(-.6, .6), 30, .09)); }
  else if (it === 'bolaair') { autoAim(f, 16, 1.2); spawnWaterBall(f, { warna: '#3aa8ff' }); pop(...P, 'BOLA AIR!', '#7fd7ff'); }
  else if (it === 'jampasir') { f.cd = [0, 0, 0, 0]; f.cdForm = null; f.ultCd = 0; pop(...P, 'JAM PASIR! SEMUA JEDA SIAP', '#f2c45a'); for (let i = 0; i < 16; i++) G.parts.push(mkPart(f.pos.x, f.pos.y + 1, f.pos.z, i % 2 ? '#f2c45a' : '#fff2c0', rnd(-2, 2), rnd(1, 4), rnd(-2, 2), 30, .08)); }
  else if (it === 'meteor') { spawnStarRocks(f); pop(...P, 'METEOR x2!', '#9fe8ff'); }
}
function dropItem(k, x, y, z) { // item jatuh ke tanah (misalnya dari jagoan yang KO)
  if (!G || G.net === 'client') return; const it = { id: ++G.uid, k, pos: new THREE.Vector3(x, y + 1.2, z), vy: 3, life: 900, ground: false }; it.mesh = itemMesh(k); G.items.push(it); }
function hitItems(f, x, y, z, r, act) { // pukulan biasa ke item di tanah: 2 kali kena = hancur
  if (!G.items || !G.items.length || !act) return 0; const hs = act.itemHits || (act.itemHits = new Set()); let n = 0;
  for (const it of G.items) { if (it.life <= 0 || hs.has(it) || Math.hypot(it.pos.x - x, it.pos.z - z) > r + .45 || Math.abs(it.pos.y - y) > 1.6) continue;
    hs.add(it); n++; it.hits = (it.hits || 0) + 1; spark(it.pos.x, it.pos.y, it.pos.z, '#ffffff', 6); sfx('hit');
    if (it.hits >= 2) { it.life = 0; fxGroup.remove(it.mesh); pop(it.pos.x, it.pos.y + 1, it.pos.z, (ITEM_NM[it.k] || 'ITEM').toUpperCase() + ' HANCUR', '#ffb36b'); for (let k = 0; k < 12; k++) G.parts.push(mkPart(it.pos.x, it.pos.y, it.pos.z, k % 2 ? '#ffffff' : '#ffb36b', rnd(-3, 3), rnd(1, 4), rnd(-3, 3), 22, .12)); }
    else pop(it.pos.x, it.pos.y + 1, it.pos.z, 'retak 1/2', '#ffd9a8'); }
  return n;
}
function updateItems() {
  if (G.cfg.mode !== 'latihan' && --G.itemT <= 0) {
    if (STAGE.follow) G.itemT -= 200;
    G.itemT = rnd(480, 780) | 0; const k = pick(itemPool());
    const iz = STAGE.itemZone, bb = iz && Math.random() < iz.p ? iz : STAGE.bounds, it = { id: ++G.uid, k, pos: new THREE.Vector3(rnd(bb.x1 + 1, bb.x2 - 1), 14, STAGE.side ? 0 : rnd(bb.z1 + 1, bb.z2 - 1)), vy: 0, life: 900, ground: false };
    it.mesh = itemMesh(k); G.items.push(it);
  }
  for (const it of G.items) {
    it.life--;
    if (!it.ground) { it.vy = Math.max(it.vy - 9 * DT, -6); const py = it.pos.y; it.pos.y += it.vy * DT; const gy = groundAt(it.pos.x, it.pos.z, py - .4); if (gy > -Infinity && it.pos.y <= gy + .4) { it.pos.y = gy + .4; it.ground = true; } if (it.pos.y < -12) it.life = 0; }
    it.mesh.position.copy(it.pos); it.mesh.position.y += Math.sin(G.t * .08) * .08; it.mesh.rotation.y += .04;
    it.mesh.visible = !(it.life < 120 && (it.life >> 3) % 2); if (it.denyT > 0) it.denyT--;
    if (it.mesh.userData.glow) it.mesh.userData.glow.material.opacity = .45 + .35 * Math.abs(Math.sin(G.t * .15));
    if (it.mesh.userData.spark) { it.mesh.userData.spark.scale.setScalar(.7 + Math.random() * .8); if (G.t % 3 === 0) { const w = it.mesh.userData.spark.getWorldPosition(new THREE.Vector3()); G.parts.push(mkPart(w.x, w.y, w.z, Math.random() < .5 ? '#ffd23a' : '#ff7a2a', rnd(-1, 1), rnd(.5, 2), rnd(-1, 1), 10, .035)); } } // sumbu bom memercik
    for (const f of G.fighters) {
      if (f.ko || f.out || it.life <= 0) continue;
      if (Math.hypot(f.pos.x - it.pos.x, f.pos.z - it.pos.z) < .8 && it.pos.y > f.pos.y - .5 && it.pos.y < f.pos.y + 2.2) {
        const P = [f.pos.x, f.pos.y + 2.6, f.pos.z];
        if (SLOT_ITEM[it.k]) { // item simpanan: masuk slot kosong, tidak bisa simpan dua item yang sama
          const sl = f.slots || (f.slots = [null, null]);
          if (sl.includes(it.k) || (sl[0] && sl[1])) { if (!(it.denyT > 0) || it.denyBy !== f) { pop(...P, sl.includes(it.k) ? 'SUDAH PUNYA ' + ITEM_NM[it.k].toUpperCase() : 'SLOT PENUH', '#ffb3b3'); it.denyT = 60; it.denyBy = f; } continue; }
          sl[sl[0] ? 1 : 0] = it.k; it.life = 0; sfx('item'); pop(...P, ITEM_IKON[it.k] + ' ' + ITEM_NM[it.k] + ' disimpan', '#ffffff'); continue; }
        it.life = 0; sfx('item');
        if (it.k === 'bintang') { f.energy = Math.min(100, f.energy + 50); pop(...P, '+50 bintang', '#ffcc33'); }
        else if (it.k === 'kristal') { f.energy = Math.min(100, f.energy + 35); pop(...P, '+35 pamungkas', '#c9a8ff'); for (let i = 0; i < 10; i++) G.parts.push(mkPart(f.pos.x, f.pos.y + 1, f.pos.z, '#c9a8ff', rnd(-2, 2), rnd(1, 3), rnd(-2, 2), 26, .12)); }
      }
    }
    if (it.life <= 0) fxGroup.remove(it.mesh);
  }
  G.items = G.items.filter(i => i.life > 0);
}

/* ---- efek ---- */
const PART_G = new THREE.BoxGeometry(1, 1, 1);
const partMats = new Map();
function partMat(col) { if (!partMats.has(col)) partMats.set(col, new THREE.MeshBasicMaterial({ color: col })); return partMats.get(col); }
function mkPart(x, y, z, col, vx, vy, vz, life, s) { const m = new THREE.Mesh(PART_G, partMat(col)); m.position.set(x, y, z); m.scale.setScalar(s); fxGroup.add(m); return { m, vx, vy, vz, life, max: life, s }; }
function spark(x, y, z, col, n) { emit(['sp', R2(x), R2(y), R2(z), col, n]); for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), b = rnd(-1, 1), s = rnd(2, 6); G.parts.push(mkPart(x, y, z, col, Math.cos(a) * s, b * s, Math.sin(a) * s, rnd(12, 24) | 0, rnd(.06, .14))); } }
function makeIceBlock() { // es batu: balok bening keputihan dengan pinggiran putih, retakan, dan kristal kecil
  const g = new THREE.Group();
  const body = new THREE.Mesh(geo('iceBody', () => { const b = new THREE.BoxGeometry(1.25, 2.35, 1.25, 2, 3, 2); const v = b.attributes.position; for (let i = 0; i < v.count; i++) { const x = v.getX(i), y = v.getY(i), z = v.getZ(i), h = Math.sin(x * 7.1 + y * 3.3) * Math.cos(z * 5.7 - y * 2.1); v.setXYZ(i, x * (1 + .06 * h), y + .04 * h, z * (1 - .05 * h)); } b.computeVertexNormals(); return b; }),
    pm('iceBodyM', () => new THREE.MeshPhongMaterial({ color: '#eaf8ff', emissive: '#7fc6e8', emissiveIntensity: .25, specular: '#ffffff', shininess: 90, transparent: true, opacity: .5, depthWrite: false })));
  body.position.y = 1.15; g.add(body);
  const frostIn = new THREE.Mesh(geo('iceCore', () => new THREE.BoxGeometry(1.05, 2.15, 1.05)), pm('iceCoreM', () => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .14, depthWrite: false, side: THREE.BackSide })));
  frostIn.position.y = 1.15; g.add(frostIn);
  const edges = new THREE.LineSegments(geo('iceEdges', () => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.25, 2.35, 1.25))), pm('iceEdgeM', () => new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85 })));
  edges.position.y = 1.15; g.add(edges);
  const cracks = new THREE.LineSegments(geo('iceCracks', () => { const pts = [], add = (a, b) => pts.push(...a, ...b); const f = .63;
    add([-.4, .5, f], [.05, .15, f]); add([.05, .15, f], [.35, .45, f]); add([.05, .15, f], [-.05, -.35, f]); add([-.05, -.35, f], [.3, -.7, f]);
    add([f, .7, -.3], [f, .2, .1]); add([f, .2, .1], [f, -.2, -.2]); add([-f, -.1, .3], [-f, .4, -.1]); add([-.3, .9, -f], [.2, .3, -f]);
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); return bg; }), pm('iceCrackM', () => new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6 })));
  cracks.position.y = 1.15; g.add(cracks);
  for (const [x, z, h, r] of [[.5, .45, .55, .1], [-.45, .5, .4, .2], [.42, -.5, .45, -.15], [-.5, -.4, .6, .05], [.05, .55, .3, .3]]) {
    const c = new THREE.Mesh(geo('iceShard', () => new THREE.ConeGeometry(.13, 1, 5)), pm('iceShardM', () => new THREE.MeshPhongMaterial({ color: '#f6fcff', emissive: '#9fdcf5', emissiveIntensity: .3, shininess: 100, transparent: true, opacity: .75, depthWrite: false })));
    c.scale.set(1, h, 1); c.position.set(x, h / 2 - .02, z); c.rotation.z = r; c.rotation.x = -r * .6; g.add(c); }
  fxGroup.add(g); return g;
}
let _mistTex = null;
function mistTex() { // gumpalan kabut lembut: pinggiran memudar, tidak tampak seperti bola
  if (_mistTex) return _mistTex; if (typeof document === 'undefined' || !document.createElement) return null;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext && c.getContext('2d'); if (!x) return null;
  for (let k = 0; k < 6; k++) { const cx = 64 + Math.cos(k * 1.05) * 18, cy = 64 + Math.sin(k * 1.05) * 14, g = x.createRadialGradient && x.createRadialGradient(cx, cy, 0, cx, cy, 46); if (!g) continue; g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.6, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  _mistTex = new THREE.CanvasTexture(c); return _mistTex;
}
function freezeWater(f, R) { // Napas Salju membekukan air di area setengah lingkaran (tuan rumah saja)
  if (!G || G.net === 'client') return; const F = fwd(f), x0 = f.pos.x, z0 = f.pos.z;
  const inArea = (x, z) => { const dx = x - x0, dz = z - z0, d = Math.hypot(dx, dz); return d <= R && (dx * F.x + dz * F.z) >= -.2 * (d || 1); };
  const L = ENV && ENV.lake;
  if (L && L.state === 'air') { const r = L.r; let hit = false; for (let gx = r.x1; gx <= r.x2 && !hit; gx += .8) for (let gz = r.z1; gz <= r.z2 && !hit; gz += .8) if (inArea(gx, gz)) hit = true;
    if (hit) { L.state = 'es'; L.hits = 0; L.t = 0; pop((r.x1 + r.x2) / 2, 2, (r.z1 + r.z2) / 2, 'DANAU MEMBEKU', '#d6f1ff'); } } // danau aslinya es: tetap beku
  let np = 0; for (const p of G.puddles || []) { if (p.ice) continue; const dx = p.x - x0, dz = p.z - z0, d = Math.hypot(dx, dz), near = Math.max(0, d - p.r * .7);
    if (near <= R && (d <= p.r || (dx * F.x + dz * F.z) >= -.2 * d)) { p.ice = 1; p.life = Math.max(p.life, TPL.beku.iceLife); np++; } } // genangan Aqua ikut jadi es licin
  if (np) pop(f.pos.x + F.x * 3, 2.4, f.pos.z + F.z * 3, 'GENANGAN MEMBEKU', '#d6f1ff');
  if (!STAGE.water || !STAGE.water.length) return;
  const cells = []; if (!G.iceCells) G.iceCells = new Map();
  for (let i = Math.floor((x0 - R) / ICE_CELL); i <= Math.ceil((x0 + R) / ICE_CELL); i++) for (let k = Math.floor((z0 - R) / ICE_CELL); k <= Math.ceil((z0 + R) / ICE_CELL); k++) {
    const x = i * ICE_CELL, z = k * ICE_CELL; if (!inArea(x, z)) continue;
    if (!STAGE.water.some(r => x > r.x1 - .3 && x < r.x2 + .3 && z > r.z1 - .3 && z < r.z2 + .3)) continue; cells.push([i, k]); }
  if (cells.length) { const id = (G.icePatchSeq = (G.icePatchSeq || 0) + 1); addIcePatch(id, cells, TPL.beku.iceLife); emit(['ip', id, cells.flat(), TPL.beku.iceLife]); pop(f.pos.x + F.x * 3, 2.2, f.pos.z + F.z * 3, 'AIR MEMBEKU', '#d6f1ff'); }
}
function addIcePatch(id, cells, life) { // es di atas air: bisa diinjak dan licin, mencair lagi setelah waktunya
  if (!G.icePatches) G.icePatches = []; if (!G.iceCells) G.iceCells = new Map();
  const pos = [], h = ICE_CELL / 2, y = .09;
  for (const [i, k] of cells) { const x = i * ICE_CELL, z = k * ICE_CELL; G.iceCells.set(i + ',' + k, id); pos.push(x - h, y, z - h, x - h, y, z + h, x + h, y, z + h, x - h, y, z - h, x + h, y, z + h, x + h, y, z - h); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#dff3ff', transparent: true, opacity: .78, depthWrite: false }));
  const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(pos.map((v, n) => n % 3 === 1 ? v + .01 : v), 3));
  const cols = []; for (let n = 0; n < pos.length / 3; n++) { const x = pos[n * 3], z = pos[n * 3 + 2], v = .5 + .5 * Math.sin(x * 1.7 + z * 2.3) * Math.cos(x * .9 - z * 1.3); cols.push(.86 + .14 * v, .95 + .05 * v, 1); }
  g2.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const shine = new THREE.Mesh(g2, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .55, depthWrite: false })); m.add(shine);
  m.renderOrder = 3; shine.renderOrder = 4; fxGroup.add(m); G.icePatches.push({ id, cells, life, max: life, m });
}
function updateIcePatches() {
  if (!G || !G.icePatches || !G.icePatches.length) return;
  for (const P of G.icePatches) { P.life--; const k = Math.min(1, P.life / 90); P.m.material.opacity = .78 * k; P.m.children[0].material.opacity = .55 * k;
    if (P.life === 90) pop(P.cells[0][0] * ICE_CELL, 1.6, P.cells[0][1] * ICE_CELL, 'es mulai mencair', '#bfe6ff');
    if (P.life <= 0) { for (const [i, k] of P.cells) if (G.iceCells.get(i + ',' + k) === P.id) G.iceCells.delete(i + ',' + k); fxGroup.remove(P.m); P.m.geometry.dispose(); P.m.material.dispose(); } }
  G.icePatches = G.icePatches.filter(P => P.life > 0);
}
function coldMist(x, y, z, yaw, R) { // hawa dingin: kabut putih setengah lingkaran + lapisan embun beku di tanah
  emit(['cm', R2(x), R2(y), R2(z), R2(yaw), R]);
  if (!G.mists) G.mists = [];
  const gy = groundAt(x, z, y + .3), fy = (gy > -Infinity ? gy : y) + .05;
  const frost = new THREE.Mesh(geo('frostHalf', () => new THREE.CircleGeometry(1, 40, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: '#e6f7ff', transparent: true, opacity: .55, depthWrite: false }));
  frost.position.set(x, fy, z); frost.rotation.y = yaw; frost.scale.setScalar(.3); fxGroup.add(frost); G.mists.push({ m: frost, life: 110, max: 110, grow: R, frost: true });
  for (let i = 0; i < 34; i++) { const an = yaw + rnd(-1.5, 1.5), rr = rnd(.6, R); let sz = rnd(.45, .95);
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex(), color: i % 3 ? '#f4fbff' : '#d6f1ff', transparent: true, opacity: 0, depthWrite: false })); sz *= 2.6;
    m.position.set(x + Math.sin(an) * rr * .35, fy + rnd(.2, .7), z + Math.cos(an) * rr * .35); m.scale.setScalar(sz * .4); fxGroup.add(m);
    G.mists.push({ m, life: rnd(60, 95) | 0, max: 95, sz, tx: x + Math.sin(an) * rr, tz: z + Math.cos(an) * rr, vy: rnd(.15, .45), a0: rnd(.22, .4) }); }
  for (let i = 0; i < 18; i++) { const an = yaw + rnd(-1.5, 1.5), sp = rnd(3, 6); G.parts.push(mkPart(x + Math.sin(an) * .6, fy + rnd(.3, 1.2), z + Math.cos(an) * .6, i % 2 ? '#ffffff' : '#aee8ff', Math.sin(an) * sp, rnd(-.2, .6), Math.cos(an) * sp, rnd(22, 34) | 0, .07)); }
}
function updateMists() {
  if (!G.mists || !G.mists.length) return;
  for (const p of G.mists) { p.life--; const k = 1 - p.life / p.max;
    if (p.frost) { p.m.scale.setScalar(Math.min(p.grow, p.m.scale.x + (p.grow - p.m.scale.x) * .3)); p.m.material.opacity = .55 * Math.min(1, p.life / 40); }
    else { if (p.follow) { const F = p.follow.pos, dx = F.x - p.fx, dy = F.y - p.fy, dz = F.z - p.fz; p.fx = F.x; p.fy = F.y; p.fz = F.z; p.m.position.x += dx; p.m.position.y += dy; p.m.position.z += dz; p.tx += dx; p.tz += dz; } // asap ikut kepala jagoan
      p.m.position.x += (p.tx - p.m.position.x) * .08; p.m.position.z += (p.tz - p.m.position.z) * .08; p.m.position.y += p.vy * DT; p.m.scale.setScalar(p.sz * (.4 + k * .9)); p.m.material.opacity = p.a0 * 2 * Math.min(1, k * 6) * Math.min(1, p.life / 30); }
    if (p.life <= 0) { fxGroup.remove(p.m); p.m.material.dispose(); } }
  G.mists = G.mists.filter(p => p.life > 0);
}
function windBomb(x, y, z, R) { // ledakan angin: kubah bening mengembang, pusaran garis angin, debu ke segala arah
  emit(['wb', R2(x), R2(y), R2(z), R]);
  const g = new THREE.Group(); g.position.set(x, y, z);
  const dome = new THREE.Mesh(geo('wbDome', () => new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * .5)), new THREE.MeshBasicMaterial({ color: '#eaf6ff', transparent: true, opacity: .35, depthWrite: false, side: THREE.DoubleSide }));
  const sw = new THREE.Group(), sm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let k = 0; k < 6; k++) { const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14, a = k / 6 * Math.PI * 2 + u * 2.2; pts.push(new THREE.Vector3(Math.cos(a) * (.15 + u * .85), .15 + Math.sin(u * Math.PI) * .45 + (k % 2) * .25, Math.sin(a) * (.15 + u * .85))); }
    sw.add(new THREE.Mesh(geo('wbArc' + k, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .035, 5, false)), sm)); }
  const gr = new THREE.Mesh(geo('rr', () => new THREE.RingGeometry(.85, 1, 40)), new THREE.MeshBasicMaterial({ color: '#cfeaff', transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false })); gr.rotation.x = -Math.PI / 2; gr.position.y = .06;
  g.add(dome, sw, gr); g.scale.setScalar(.3); fxGroup.add(g); (G.winds || (G.winds = [])).push({ g, dome, sw, gr, R, life: 26 });
  for (let k = 0; k < 22; k++) { const an = k / 22 * Math.PI * 2, sp = rnd(9, 14); G.parts.push(mkPart(x, y + rnd(.1, .6), z, k % 3 ? '#e7dcc8' : '#ffffff', Math.cos(an) * sp, rnd(.5, 2.5), Math.sin(an) * sp, 20, .17)); }
}
function updateWinds() { if (!G.winds || !G.winds.length) return;
  for (const w of G.winds) { w.life--; const q = 1 - w.life / 26, s = w.R * (.3 + .7 * (1 - Math.pow(1 - q, 3)));
    w.g.scale.set(s, s * .55, s); w.sw.rotation.y += .25; w.dome.material.opacity = .35 * (1 - q); w.sw.children[0].material.opacity = .85 * (1 - q); w.gr.material.opacity = .8 * (1 - q);
    if (w.life <= 0) fxGroup.remove(w.g); }
  G.winds = G.winds.filter(w => w.life > 0); }
function ring(x, y, z, r, col, sphere) {
  emit(['rg', R2(x), R2(y), R2(z), r, col, sphere ? 1 : 0]);
  const mat = sphere ? new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false })
    : new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false });
  const m = new THREE.Mesh(sphere ? geo('rs', () => new THREE.SphereGeometry(1, 20, 14)) : geo('rr', () => new THREE.RingGeometry(.85, 1, 40)), mat);
  if (!sphere) m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z); m.scale.setScalar(.2); fxGroup.add(m);
  G.rings.push({ m, r, life: 22, sphere });
}
function popScale(text) { if (typeof text === 'number') return String(Math.round(text * HPX)); const m = /^([+-]?)(\d+(?:\.\d+)?)( darah)?$/.exec(String(text)); return m ? m[1] + Math.round(parseFloat(m[2]) * HPX) + (m[3] || '') : String(text); } // angka damage dan pulih di layar memakai skala 1.000
function pop(x, y, z, text, col) { text = popScale(text); emit(['po', R2(x), R2(y), R2(z), String(text), col]); G.pops.push({ p: new THREE.Vector3(x, y, z), text: String(text), col, life: 50 }); }
function layupWind() {
  for (const f of G.fighters) {
    const a = f.act; if (!a || a.kind !== 'jurus' || !a.j || a.j.jenis !== 'layup' || a.t >= TPL.layup.frames || f.out) continue;
    for (let k = 0; k < 4; k++) { // angin berputar: dua pita naik mengelilingi Kazuki
      const ang = G.t * .4 + k * Math.PI / 2 + rnd(-.15, .15), rr = 1.15 + rnd(-.12, .12), y = f.pos.y + .15 + ((G.t * .05 + k * .25) % 1) * 2.1;
      G.parts.push(mkPart(f.pos.x + Math.cos(ang) * rr, y, f.pos.z + Math.sin(ang) * rr, k % 2 ? '#ffffff' : '#8fd6ff', -Math.sin(ang) * 6, .8, Math.cos(ang) * 6, 16, .14));
    }
  }
}
function updateFx() {
  layupWind(); envVisual(); updateMists(); updateIcePatches();
  for (const p of G.parts) { p.life--; p.m.position.x += p.vx * DT; p.m.position.y += p.vy * DT; p.m.position.z += p.vz * DT; p.vx *= .94; p.vy *= .94; p.vz *= .94; p.m.scale.setScalar(p.s * Math.max(.2, p.life / p.max)); if (p.life <= 0) fxGroup.remove(p.m); }
  G.parts = G.parts.filter(p => p.life > 0);
  for (const r of G.rings) { r.life--; const s = r.m.scale.x + (r.r - r.m.scale.x) * .25; r.m.scale.setScalar(s); r.m.material.opacity = (r.sphere ? .45 : .9) * r.life / 22; if (r.life <= 0) { fxGroup.remove(r.m); r.m.material.dispose(); } }
  G.rings = G.rings.filter(r => r.life > 0); updateWinds();
  for (const p of G.pops) { p.life--; p.p.y += .02; }
  G.pops = G.pops.filter(p => p.life > 0);
}

/* ---- pose ---- */
/* ===== bayangan hitam lawan (dari jurus lesat) ===== */
let SHADE_MAT = null;
function shadeMesh(d) {
  const P = buildModel(d, {}); SHADE_MAT = SHADE_MAT || toon('#0b0910', { emissive: '#05030a' });
  P.root.traverse(o => { if (o.isMesh && o.material && !(o.material.side === THREE.BackSide)) o.material = SHADE_MAT; });
  scene.add(P.root); return P;
}
function spawnShade(owner, o, kind = 'lesat') {
  const T = kind === 'teror' ? ULT_TPL.teror : null, tp = TPL.lesat.shade, old = G.shades.find(sh => !sh.dead && sh.owner === owner && sh.tgt === o && sh.kind === kind);
  const hp = T ? Math.max(4, Math.round(o.hp * T.hpPct)) : tp.hp, life = T ? T.life : tp.life;
  if (old) { old.life = life; old.hp = hp; return old; }
  const F = fwd(o), side = T ? (Math.random() < .5 ? -1 : 1) : 0, sh = { id: ++G.shadeSeq, kind, owner, team: owner.team, tgt: o, x: o.pos.x - F.x * 1.6 + F.z * side * .8, y: o.pos.y, z: o.pos.z - F.z * 1.6 - F.x * side * .8, yaw: o.yaw, hp, maxHp: hp, life, cd: T ? 20 : 30, punchT: 0, anim: 0,
    speedMul: T ? T.speedMul : tp.speedMul, every: T ? T.every : tp.every, reach: T ? T.reach : tp.reach, dmg: T ? Math.max(1, Math.round(T.baseAtk * (o.dmgMul || 1) * T.atkPct * 10) / 10) : tp.dmg };
  sh.y = groundAt(sh.x, sh.z, sh.y + 1.5); if (!isFinite(sh.y) || sh.y < -5) { sh.x = o.pos.x; sh.z = o.pos.z; sh.y = o.pos.y; }
  G.shades.push(sh); spark(sh.x, sh.y + 1, sh.z, '#2a2238', 10); return sh;
}
function spawnClone(f) {
  const T = TPL.klon, F = fwd(f), es = enemiesOf(f);
  const sh = { id: ++G.shadeSeq, kind: 'klon', owner: f, model: f, team: f.team, tgt: es.length ? es[Math.random() * es.length | 0] : null, x: f.pos.x + F.z * 1.2, y: f.pos.y, z: f.pos.z - F.x * 1.2, yaw: f.yaw, vy: 0,
    hp: Math.max(5, Math.round(f.maxHp * T.hpPct)), life: T.life, cd: 20, cdB: 40, punchT: 0, shootT: 0, anim: 0, reach: T.reach, dmg: Math.round(5 * (f.dmgMul || 1) * T.atkPct * 10) / 10 };
  sh.maxHp = sh.hp; const gy = groundAt(sh.x, sh.z, sh.y + 1.5); if (!(gy > -5)) { sh.x = f.pos.x; sh.z = f.pos.z; }
  G.shades.push(sh); spark(sh.x, sh.y + 1, sh.z, '#2a2238', 14); pop(f.pos.x, f.pos.y + 2.9, f.pos.z, 'KLON BAYANGAN!', '#b48cff'); return sh;
}
function frontOf(o, p) { const F = fwd(o), dx = p.x - o.pos.x, dz = p.z - o.pos.z; return dx * F.x + dz * F.z > 0; }
function beamHits(f, o, tp) { // apakah o berada di jalur sinar f
  const F = fwd(f), sc = scaleOf(f), dx = o.pos.x - f.pos.x, dz = o.pos.z - f.pos.z, along = dx * F.x + dz * F.z, side = Math.abs(dx * F.z - dz * F.x);
  return along > .2 && along < tp.length * sc && side < tp.width + .45 && Math.abs((o.pos.y + 1) - (f.pos.y + 1.2 * sc)) < 1.4;
}
function cloneStep(sh) {
  const T = TPL.klon, me = sh.owner;
  if (sh.life <= 0 || me.out) { sh.dead = true; return; }
  if (sh.cdB > 0) sh.cdB--; if (sh.shootT > 0) sh.shootT--;
  sh.vy -= GRAV * DT; sh.y += sh.vy * DT;
  const gy = groundAt(sh.x, sh.z, sh.y + .4);
  if (gy > -50 && sh.y <= gy) { sh.y = gy; sh.vy = 0; sh.air = false; } else sh.air = true;
  if (sh.y < -12) { sh.dead = true; return; }
  if (shadeTick(sh)) return;
  let o = sh.tgt; if (!o || o.ko || o.out || !shadeVisible(o, me)) { const es = enemiesOf(me).filter(e => !e.ko && !e.out && shadeVisible(e, me)); sh.tgt = o = es.length ? es[Math.random() * es.length | 0] : null; }
  if (!o) { sh.moving = false; return; }
  const dx = o.pos.x - sh.x, dz = o.pos.z - sh.z, d = Math.hypot(dx, dz) || .001;
  sh.yaw = Math.atan2(dx, dz); sh.moving = d > sh.reach * .8 && sh.shootT <= 0 && !(sh.rootT > 0);
  if (sh.moving) { const st = Math.min(d - sh.reach * .7, me.run * (sh.slowT > 0 ? .5 : 1) * DT), nx = sh.x + dx / d * st, nz = sh.z + dz / d * st, ng = groundAt(nx, nz, sh.y + .4); // jangan jalan ke luar arena
    if (ng > sh.y - 2.5) { sh.x = nx; sh.z = nz; } else sh.moving = false; }
  if (!sh.air && ((o.pos.y - sh.y > 1.2 && d < 6) || Math.random() < .006)) { sh.vy = T.jumpV; sh.air = true; }
  if (--sh.cd <= 0 && d < sh.reach && Math.abs(o.pos.y - sh.y) < 1.6) {
    sh.cd = T.punchEvery; sh.punchT = 10;
    if (sh.blindT > 0 && Math.random() < TPL.proyektil.blindMiss) { if (!o.missT) { pop(o.pos.x, o.pos.y + 2.3, o.pos.z, 'MISS (GELAP)', '#b48cff'); o.missT = 12; } }
    else applyHit(me, o, sh.dmg, new THREE.Vector3(dx / d, 0, dz / d), 4, 3, { fixed: true, shade: true });
  } else if (d > 4 && d < 13 && sh.cdB <= 0 && !sh.air) { sh.cdB = T.orbEvery; sh.shootT = 14; cloneOrb(sh, dx / d, dz / d); }
}
function cloneOrb(sh, ux, uz) { // klon juga menembakkan bola hitam
  const tp = TPL.proyektil, me = sh.owner, j = me.d.jurus.find(j => j.bentuk === 'gelap') || { warna: '#9b5cff' }, r = tp.size * 1.6;
  const p = { pos: new THREE.Vector3(sh.x + ux * .7, sh.y + 1.25, sh.z + uz * .7), vel: new THREE.Vector3(ux * tp.speed, 0, uz * tp.speed), g: 0, r, dmg: (j.dmg || tp.dmg) * TPL.klon.atkPct, fixedDmg: true, kb: tp.kb * .6, shape: 'gelap', col: j.warna, owner: me, life: 120, spin: rnd(4, 8) };
  p.id = ++G.uid; p.mesh = projMesh('gelap', j.warna, r); p.mesh.position.copy(p.pos); G.proj.push(p); sfx('energi');
}
function openGate(f) { // gerbang cahaya menghisap 4 detik; yang terhisap kalah serentak saat gerbang tertutup
  const T = ULT_TPL.gerbang, F = fwd(f), bb = STAGE.bounds;
  const x = clamp(f.pos.x + F.x * T.dist, bb.x1 + 3, bb.x2 - 3), z = clamp(f.pos.z + F.z * T.dist, bb.z1 + 3, bb.z2 - 3), gy = groundAt(x, z, f.pos.y + 4);
  const g = { id: ++G.uid, owner: f, x, z, gy: gy > -50 ? gy : f.pos.y, y: (gy > -50 ? gy : f.pos.y) + 3.4, yaw: f.yaw + Math.PI, t: T.frames, pre: T.pre, caught: [] };
  G.gates.push(g); f.ritualT = T.ritual; f.yaw = Math.atan2(x - f.pos.x, z - f.pos.z) || f.yaw; sfx('ult'); G.banner = { text: 'GERBANG LANGIT TERBUKA 4 DETIK LAGI!', t: 110 };
}
function gateSuckTrees(g) {
  const T = ULT_TPL.gerbang, x = g.x, z = g.z;
  if (ENV) for (const t0 of ENV.trees) if (t0.state === 'up' && Math.hypot(t0.x - x, t0.z - z) < T.R * .8) { t0.state = 'hisap'; t0.t = 0; t0.dir = Math.atan2(x - t0.x, z - t0.z); t0.solid.off = true; t0.gx = x; t0.gz = z; }
}
function updateGates() {
  if (!G.gates.length) return;
  const T = ULT_TPL.gerbang;
  for (const g of G.gates) {
    if (g.pre > 0) { // ritual dan gerbang membuka: belum menghisap, lawan masih bisa kabur
      g.pre--; if (g.pre % 60 === 0 && g.pre > 0) pop(g.x, g.gy + 1.5, g.z, (g.pre / 60) + ' ', '#ffcc33'); /* hitung mundur detik: bukan angka damage */
      if (g.pre === T.pre - T.ritual) { G.shake = Math.max(G.shake, .3); sfx('boom'); }
      if (g.pre === 0) { gateSuckTrees(g); G.shake = Math.max(G.shake, .4); sfx('ult'); pop(g.x, g.y + 3.6, g.z, 'GERBANG TERBUKA!', '#ffe58a'); }
      continue;
    }
    g.t--;
    for (const o of G.fighters) {
      if (o.sucked || o.ko || o.out || o.team === g.owner.team || o.dummy && false) continue;
      const dx = g.x - o.pos.x, dz = g.z - o.pos.z, d = Math.hypot(dx, dz); if (d > T.R) continue;
      const strong = !o.onGround || o.hitstun > 0, pull = (strong ? T.strong : T.weak) * (1 - d / T.R * .4);
      const st = Math.min(d, pull * DT); o.pos.x += dx / (d || 1) * st; o.pos.z += dz / (d || 1) * st;
      if (strong) { o.vel.y = Math.max(o.vel.y, (g.y - 1 - o.pos.y) * 1.5); o.vel.x *= .9; o.vel.z *= .9; }
      if (d < T.capR && Math.abs(o.pos.y - (g.y - 1)) < 3) { o.sucked = g; g.caught.push(o); o.act = null; pop(g.x, g.y + 2, g.z, 'TERHISAP!', '#ffe58a'); sfx('big'); }
    }
    { const suck = (q, isU) => { // pasukan, creep netral, dan bayangan lawan (Panglima Bara, klon, dll) ikut terhisap
        const dx = g.x - q.x, dz = g.z - q.z, d = Math.hypot(dx, dz); if (d > T.R) return; const pull = T.strong * .8 * (1 - d / T.R * .4), st = Math.min(d, pull * DT); q.x += dx / (d || 1) * st; q.z += dz / (d || 1) * st;
        if (d < T.capR + (q.r || 0)) { q.sucked = g; (g.caughtU || (g.caughtU = [])).push(q); if (isU && q.mesh) q.mesh.visible = false; if (!isU && q.P) q.P.root.visible = false; pop(g.x, g.y + 2, g.z, 'TERHISAP!', '#ffe58a'); } };
      if (G.units && G.net !== 'client') for (const u of G.units) if (!u.dead && !u.sucked && (u.kind === 'creep' || u.kind === 'neutral') && u.team !== g.owner.team) suck(u, true);
      for (const sh of G.shades || []) if (!sh.dead && !sh.sucked && sh.x !== undefined && sh.team !== g.owner.team) suck(sh, false); }
    if (g.t <= 0) { // gerbang tertutup: yang terhisap kalah serentak
      for (const o of g.caught) { o.sucked = null; const F2 = { x: Math.sin(g.yaw), z: Math.cos(g.yaw) }; o.pos.set(g.x + F2.x * 1.5, g.y - 1, g.z + F2.z * 1.5); o.inv = 0; o.shieldT = 0; if (G.units) { const dmg = o.maxHp * (.3 + .1 * ((g.owner.ultLv || 1) - 1)) * (1 - (o.armorPct || 0) / 200); o.hp -= dmg; pop(o.pos.x, o.pos.y + 2.6, o.pos.z, Math.round(dmg), '#ffe58a'); o.hitstun = Math.max(o.hitstun || 0, 45); o.act = null; } else o.hp = 0; checkKO(o, g.owner); } // Perang Menara: bukan langsung kalah, tapi kena 30% darah (+10% per level pamungkas)
      for (const q of g.caughtU || []) { q.sucked = null; if (q.kind === 'creep' || q.kind === 'neutral') { if (!q.dead) killUnit(q, g.owner.out ? null : g.owner); } else q.dead = true; } // pasukan dan bayangan yang terhisap ikut hilang
      { const n = g.caught.length + (g.caughtU || []).length; if (n) { G.banner = { text: n + ' TERHISAP!', t: 80 }; G.shake = .6; } }
      g.dead = true;
    }
  }
  for (const g of G.gates) if (g.dead) dropGateMeshes(g);
  G.gates = G.gates.filter(g => !g.dead);
}
function gateMesh() {
  const grp = new THREE.Group(), white = pm('gateW', () => toon('#fbf7ea', { emissive: '#3a3420' })), gold = pm('gateG', () => toon('#f2c94c', { emissive: '#4a3600' }));
  for (const sx of [-1, 1]) { const pil = withOutline(new THREE.Mesh(geo('gatePil', () => new THREE.BoxGeometry(.6, 7.2, .6)), white), 1.03); pil.position.set(sx * 2.9, 0, 0); grp.add(pil); const cap = new THREE.Mesh(geo('gateCap', () => new THREE.BoxGeometry(.9, .35, .9)), gold); cap.position.set(sx * 2.9, 3.7, 0); grp.add(cap); }
  const top = withOutline(new THREE.Mesh(geo('gateTop', () => new THREE.BoxGeometry(7, .7, .8)), gold), 1.03); top.position.y = 3.9; grp.add(top);
  const arch = new THREE.Mesh(geo('gateArch', () => new THREE.TorusGeometry(2.6, .18, 8, 24, Math.PI)), gold); arch.position.y = 1.2; grp.add(arch);
  const swT = canvasTex('gateSwirl', 128, 128, (c, w, h) => { const g2 = c.createRadialGradient && c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); if (g2 && g2.addColorStop) { g2.addColorStop(0, '#ffffff'); g2.addColorStop(.35, '#fff2b0'); g2.addColorStop(1, 'rgba(255,214,90,0)'); c.fillStyle = g2; } else c.fillStyle = '#fff2b0'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; for (let k = 0; k < 6; k++) { c.beginPath(); for (let a = 0; a < 5; a += .2) { const r = a * 11; c.lineTo(w / 2 + Math.cos(a + k) * r, h / 2 + Math.sin(a + k) * r); } c.stroke(); } });
  const sw = new THREE.Mesh(geo('gateSw', () => new THREE.PlaneGeometry(5.4, 6.6)), new THREE.MeshBasicMaterial({ map: swT, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); grp.add(sw); grp.userData.sw = sw;
  scene.add(grp); return grp;
}
function syncGates() {
  for (const g of G.gates) {
    if (!g.mesh) g.mesh = gateMesh();
    const T = ULT_TPL.gerbang, el = T.pre - (g.pre || 0), holeY = g.y + 9;
    if (!g.ring) { g.ring = new THREE.Mesh(geo('gateRing', () => new THREE.RingGeometry(.92, 1, 48).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: .6, depthWrite: false, side: THREE.DoubleSide })); g.disc = new THREE.Mesh(geo('gateDisc', () => new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide })); scene.add(g.ring, g.disc);
      g.hole = new THREE.Mesh(geo('gateHole', () => new THREE.CircleGeometry(1, 40).rotateX(Math.PI / 2)), new THREE.MeshBasicMaterial({ map: canvasTex('gateSwirl', 128, 128, () => {}), color: '#fff6c8', transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); scene.add(g.hole); }
    for (const m of [g.ring, g.disc]) { m.position.set(g.x, g.gy + .06, g.z); m.scale.setScalar(T.R); }
    g.ring.material.opacity = g.pre > 0 ? .45 + Math.sin(G.t * .35) * .35 : .5; g.disc.material.opacity = g.pre > 0 ? .1 + Math.sin(G.t * .35) * .06 : .14;
    const hk = Math.max(0, Math.min(1, (el - (T.pre - T.holeAt)) / 30)) * Math.min(1, g.t / 12); g.hole.visible = hk > 0; g.hole.position.set(g.x, holeY + .5, g.z); g.hole.scale.setScalar(.1 + hk * 3.4); g.hole.rotation.y += .05;
    const desc = Math.max(0, Math.min(1, (el - (T.pre - T.holeAt) - 20) / 70)), open = g.pre > 0 ? Math.max(0, Math.min(1, (el - (T.pre - 50)) / 50)) : 1;
    g.mesh.visible = desc > 0; g.mesh.position.set(g.x, holeY - (holeY - g.y) * desc, g.z); g.mesh.rotation.y = g.yaw; const k = Math.min(.3 + desc * .7, g.t / 12); g.mesh.scale.setScalar(Math.max(.05, k));
    g.mesh.userData.sw.scale.set(Math.max(.02, open), Math.max(.02, open), 1);
    g.mesh.userData.sw.rotation.z += .08; g.mesh.userData.sw.material.opacity = .65 + Math.sin(G.t * .4) * .25;
    if (!(g.pre > 0) && G.t % 2 === 0) for (let k2 = 0; k2 < 2; k2++) { const an = rnd(0, 6.28), r = rnd(5, ULT_TPL.gerbang.R); G.parts.push(mkPart(g.x + Math.cos(an) * r, rnd(.3, 3), g.z + Math.sin(an) * r, '#fff2b0', -Math.cos(an) * r * 1.4, (g.y - 1.5) * .8, -Math.sin(an) * r * 1.4, 36, .1)); }
  }
  for (const m of (G.gateMeshesOld || [])) scene.remove(m); G.gateMeshesOld = [];
}
function dropGateMeshes(g) { for (const m of [g.mesh, g.ring, g.disc, g.hole]) if (m) scene.remove(m); }
const RAY_X = new THREE.Vector3(-1, 0, 0), RAY_D = new THREE.Vector3();
function sheepMesh() { // domba bulu putih buatan sendiri
  const g = new THREE.Group(), wool = pm('sheepWool', () => toon('#f6f2ea')), face = pm('sheepFace', () => toon('#3d3a3a'));
  for (const [x, y, z, r] of [[0, .75, 0, .45], [0, .8, .3, .36], [0, .82, -.3, .36], [.22, .9, 0, .32], [-.22, .9, 0, .32], [0, 1.05, 0, .3]]) { const b = withOutline(new THREE.Mesh(geo('sheepPuff', () => new THREE.SphereGeometry(1, 12, 10)), wool), 1.04); b.scale.setScalar(r); b.position.set(x, y, z); g.add(b); }
  const head = new THREE.Group(); const hm = withOutline(new THREE.Mesh(geo('sheepHead', () => new THREE.BoxGeometry(.32, .3, .36)), face), 1.05); head.add(hm); const tuft = new THREE.Mesh(geo('sheepPuff', () => new THREE.SphereGeometry(1, 12, 10)), wool); tuft.scale.setScalar(.16); tuft.position.set(0, .18, -.02); head.add(tuft);
  for (const sx of [-1, 1]) { const ear = new THREE.Mesh(geo('sheepEar', () => new THREE.BoxGeometry(.18, .06, .1)), face); ear.position.set(sx * .22, .06, -.04); ear.rotation.z = sx * -.4; head.add(ear); const eye = new THREE.Mesh(geo('sheepEye', () => new THREE.SphereGeometry(.035, 6, 4)), pm('sheepEyeM', () => new THREE.MeshBasicMaterial({ color: '#ffffff' }))); eye.position.set(sx * .09, .05, .18); head.add(eye); }
  head.position.set(0, .95, .55); g.add(head); const legs = [];
  for (const [x, z] of [[.2, .25], [-.2, .25], [.2, -.25], [-.2, -.25]]) { const piv = new THREE.Group(); piv.position.set(x, .45, z); const l = new THREE.Mesh(geo('sheepLeg', () => new THREE.CylinderGeometry(.06, .06, .45, 6).translate(0, -.22, 0)), face); piv.add(l); g.add(piv); legs.push(piv); }
  g.userData = { head, legs }; scene.add(g); return g;
}
function makeRayFx() { // berkas sinar emas-putih: bidang tipis bersilang yang memancar ke belakang dari satu titik terang
  const tex = canvasTex('rayStreak', 256, 32, (c, w, h) => { const g = c.createLinearGradient && c.createLinearGradient(0, 0, w, 0); if (g && g.addColorStop) { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,236,170,.9)'); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; } else c.fillStyle = '#fff2c0'; c.fillRect(0, h * .35, w, h * .3); c.globalAlpha = .45; c.fillRect(0, h * .2, w * .6, h * .6); });
  const flareTex = canvasTex('rayFlare', 64, 64, (c, w, h) => { const g = c.createRadialGradient && c.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2); if (g && g.addColorStop) { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,235,160,.8)'); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; } else c.fillStyle = '#fff2c0'; c.fillRect(0, 0, w, h); });
  const grp = new THREE.Group(), rays = [];
  for (let k = 0; k < 14; k++) {
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: k % 3 === 0 ? '#ffffff' : k % 3 === 1 ? '#ffe9a6' : '#ffcf6b', transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const ray = new THREE.Group(); const len = 2.4 + (k % 5) * .7, wid = .2 + (k % 4) * .08;
    for (const rz of [0, Math.PI / 2]) { const pl = new THREE.Mesh(geo('rayPlane', () => new THREE.PlaneGeometry(1, 1).translate(-.5, 0, 0)), mat); pl.scale.set(len, wid, 1); pl.rotation.x = rz; ray.add(pl); }
    ray.userData = { mat, base: .55 + (k % 4) * .12, spin: (k * 2.4) % 6.28, tilt: .22 + (k % 5) * .11, len };
    grp.add(ray); rays.push(ray);
  }
  const flare = new THREE.Mesh(geo('rayFlareP', () => new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ map: flareTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); flare.scale.setScalar(1.3); grp.add(flare);
  grp.userData = { rays, flare }; scene.add(grp); return grp;
}
function updateRayFx(grp, f) {
  const sc = scaleOf(f), Fx = Math.sin(f.yaw), Fz = Math.cos(f.yaw);
  grp.position.set(f.pos.x + Fx * 1.5 * sc, f.pos.y + 1.05 * sc, f.pos.z + Fz * 1.5 * sc); grp.rotation.set(0, f.yaw - Math.PI / 2, 0); // sumbu -x lokal = ke belakang
  for (const r of grp.userData.rays) { const u = r.userData, a = u.spin + G.t * .09, st = Math.sin(u.tilt); RAY_D.set(-Math.cos(u.tilt), st * Math.sin(a), st * Math.cos(a)); r.quaternion.setFromUnitVectors(RAY_X, RAY_D); r.rotateX(a * 2);
    r.scale.x = .8 + Math.sin(G.t * .5 + u.spin) * .25; u.mat.opacity = u.base * (.7 + Math.sin(G.t * .7 + u.spin * 3) * .3); }
  const fl = grp.userData.flare; fl.lookAt(camera.position); fl.scale.setScalar(1.1 + Math.sin(G.t * .8) * .25);
}
function turnSheep(o, frames) { o.sheepT = Math.max(o.sheepT || 0, frames); o.act = null; o.guarding = false; pop(o.pos.x, o.pos.y + 2.6, o.pos.z, 'MBEEEK!', '#ffffff'); for (let k = 0; k < 12; k++) G.parts.push(mkPart(o.pos.x, o.pos.y + 1, o.pos.z, k % 2 ? '#e6dcff' : '#ffffff', rnd(-3, 3), rnd(1, 4), rnd(-3, 3), 22, .2)); sfx('pop'); }
function spawnSnake(f, j) { const tp = TPL.ular, F = fwd(f), sc = scaleOf(f); G.snakes.push({ id: ++G.uid, owner: f, team: f.team, ox: f.pos.x + F.x * .8, oz: f.pos.z + F.z * .8, y: f.pos.y + 1.1 * sc, dx: F.x, dz: F.z, t: 0, x: f.pos.x, z: f.pos.z, hits: new Set(), col: j.warna || '#5dff8a' }); sfx('energi'); }
const auraLive = f => f.d.pasif && f.d.pasif.jenis === 'aura_pulih' && (f.d.pamungkas.jenis !== 'peri' || f.auraOn); // Ruciken: aura baru menyala setelah Wujud Peri pertama, lalu aktif terus
function updateAuras() { // aura penyembuh pasif (Ruciken): tiap detik menyembuhkan diri sendiri dan teman dalam jangkauan
  const T = TPL.aura_pulih; if (G.t % T.every) return;
  for (const f of G.fighters) { if (!auraLive(f) || f.ko || f.out || f.sucked) continue;
    for (const o of G.fighters) { if (o.ko || o.out || o.team !== f.team || o.hp >= o.maxHp) continue; const dx = o.pos.x - f.pos.x, dz = o.pos.z - f.pos.z; if (dx * dx + dz * dz > T.radius * T.radius || Math.abs(o.pos.y - f.pos.y) > 4) continue;
      const add = Math.min(T.amount, o.maxHp - o.hp); o.hp += add; o.healT = 20; if (o !== f) f.energy = Math.min(100, f.energy + add * .5 * chargeOf(f)); } }
}
function updateSnakes() {
  if (!G.snakes.length) return; const tp = TPL.ular;
  for (const n of G.snakes) {
    n.t++; const d = n.t * tp.speed * DT, lat = Math.sin(n.t * tp.freq) * tp.amp; n.x = n.ox + n.dx * d + n.dz * lat; n.z = n.oz + n.dz * d - n.dx * lat;
    if (n.t > tp.life || SOLIDS.some(b => !b.off && b !== SOLIDS[0] && n.x > b.x1 && n.x < b.x2 && n.z > b.z1 && n.z < b.z2 && n.y < b.top && n.y > (b.bottom || -1))) { n.dead = true; continue; }
    hitShades(n.owner, n.x, n.y, n.z, tp.r, n, 1, tp.dmg); hitProps(n.owner, n.x, n.y, n.z, tp.r, n, 1);
    for (const o of G.fighters) { if (o.team === n.team || o.ko || o.out || n.hits.has(o) || !hitsCyl(o, n.x, n.y, n.z, tp.r)) continue;
      if (o.frontT > 0 && frontOf(o, { x: n.x, z: n.z })) { n.ox = n.x; n.oz = n.z; n.t = 1; n.dx *= -1; n.dz *= -1; n.owner = o; n.team = o.team; n.hits.clear(); sfx('block'); break; } // tameng cahaya memantulkan ular
      n.hits.add(o); if (applyHit(n.owner, o, tp.dmg, new THREE.Vector3(n.dx, 0, n.dz), 2.5, 2, { proj: true, fixed: true }) && n.owner) n.owner.energy = Math.min(100, n.owner.energy + tp.sp * chargeOf(n.owner)); }
  }
  for (const n of G.snakes) if (n.dead) dropSnake(n);
  G.snakes = G.snakes.filter(n => !n.dead);
}
const glowTex = () => canvasTex('glowDot', 64, 64, (c, w, h) => { const g = c.createRadialGradient && c.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2); if (g && g.addColorStop) { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; } else c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); });
function glowSprite(col, size) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(size); return sp; }
const SN_N = 22, SN_S = 8; // badan ular: tabung menyambung yang mengikuti jejak kepalanya
function snakeTube(mat) { const g = new THREE.BufferGeometry(), pos = new Float32Array(SN_N * SN_S * 3), idx = [];
  for (let k = 0; k < SN_N - 1; k++) for (let j = 0; j < SN_S; j++) { const a = k * SN_S + j, b = k * SN_S + (j + 1) % SN_S, c = a + SN_S, d = b + SN_S; idx.push(a, c, b, b, c, d); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m; }
function snakeMesh(col) { const g = new THREE.Group();
  const bodyM = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .92, depthWrite: false, side: THREE.DoubleSide }), glowM = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const body = snakeTube(bodyM), glow = snakeTube(glowM); scene.add(body); scene.add(glow);
  const head = new THREE.Mesh(geo('snHead2', () => { const h = new THREE.SphereGeometry(.17, 14, 10); h.scale(.9, .62, 1.35); return h; }), bodyM); head.position.z = .06; g.add(head);
  if (THREE.Sprite) g.add(glowSprite(col, .9));
  const eyeM = pm('snEye', () => new THREE.MeshBasicMaterial({ color: '#fff7a8' })); for (const sx of [-1, 1]) { const e = new THREE.Mesh(geo('snEyeG2', () => new THREE.SphereGeometry(.035, 6, 4)), eyeM); e.position.set(sx * .09, .07, .2); g.add(e); }
  const tongue = new THREE.Mesh(geo('snTongue', () => new THREE.BoxGeometry(.025, .01, .16)), pm('snTongueM', () => new THREE.MeshBasicMaterial({ color: '#ff5a7a' }))); tongue.position.set(0, -.02, .32); g.add(tongue);
  g.userData = { body, glow, trail: [] }; scene.add(g); return g; }
const _snT = new THREE.Vector3(), _snS = new THREE.Vector3(), _snU = new THREE.Vector3(), _snUp = new THREE.Vector3(0, 1, 0);
function shapeSnake(U) { const tr = U.trail; if (tr.length < 2) return; const step = 1.4;
  const at = f => { const i = Math.min(tr.length - 1, Math.floor(f)), j = Math.min(tr.length - 1, i + 1), u = Math.min(1, f - Math.floor(f)); return [tr[i][0] + (tr[j][0] - tr[i][0]) * u, tr[i][1] + (tr[j][1] - tr[i][1]) * u, tr[i][2] + (tr[j][2] - tr[i][2]) * u]; };
  for (const [mesh, scl] of [[U.body, 1], [U.glow, 1.5]]) { const pos = mesh.geometry.attributes.position.array;
    for (let k = 0; k < SN_N; k++) { const p = at(k * step), pa = at(Math.max(0, k * step - 1)), pb = at(k * step + 1);
      _snT.set(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]); if (_snT.lengthSq() < 1e-6) _snT.set(0, 0, 1); _snT.normalize(); _snS.crossVectors(_snT, _snUp).normalize(); _snU.crossVectors(_snS, _snT);
      const r = (.025 + .11 * Math.pow(1 - k / (SN_N - 1), .7)) * scl;
      for (let j = 0; j < SN_S; j++) { const a = j / SN_S * Math.PI * 2, cs = Math.cos(a) * r, sn = Math.sin(a) * r * .8, o = (k * SN_S + j) * 3; pos[o] = p[0] + _snS.x * cs + _snU.x * sn; pos[o + 1] = p[1] + _snS.y * cs + _snU.y * sn; pos[o + 2] = p[2] + _snS.z * cs + _snU.z * sn; } }
    mesh.geometry.attributes.position.needsUpdate = true; } }
function syncSnakes() {
  for (const n of G.snakes) { if (!n.mesh) n.mesh = snakeMesh(n.col || '#5dff8a'); const m = n.mesh, U = m.userData; const px = m.position.x, pz = m.position.z;
    m.position.set(n.x, n.y, n.z); if (U.trail.length) { const yaw = Math.atan2(n.x - px, n.z - pz); if (isFinite(yaw) && (Math.abs(n.x - px) + Math.abs(n.z - pz)) > 1e-4) m.rotation.y = yaw; }
    U.trail.unshift([n.x, n.y, n.z]); if (U.trail.length > 34) U.trail.pop(); shapeSnake(U); }
}
function dropSnake(n) { if (n.mesh) { const U = n.mesh.userData; for (const k of ['body', 'glow']) if (U[k]) { scene.remove(U[k]); U[k].geometry.dispose(); U[k].material.dispose(); } scene.remove(n.mesh); n.mesh = null; } }
function clearSnakes() { if (!G || !G.snakes) return; for (const n of G.snakes) dropSnake(n); G.snakes = []; for (const d of (G.doves || [])) for (const b of d.birds || []) scene.remove(b.m); G.doves = []; for (const b of (G.bolts || [])) { if (b.line) scene.remove(b.line); if (b.ring) scene.remove(b.ring); if (b.orb) scene.remove(b.orb); } G.bolts = []; G.greenFlash = 0; }
function doveEscape(o) { // serangan ke-3: Sadara pindah acak, badan lama jadi burung merpati
  const T = TPL.dara, bb = STAGE.bounds, ox = o.pos.x, oy = o.pos.y, oz = o.pos.z; let spot = null;
  for (let k = 0; k < 50 && !spot; k++) { const an = rnd(0, 6.28), r = rnd(T.minR, T.radius), x = ox + Math.cos(an) * r, z = oz + Math.sin(an) * r; if (x < bb.x1 + 1 || x > bb.x2 - 1 || z < bb.z1 + 1 || z > bb.z2 - 1) continue;
    const gy = groundAt(x, z, oy + 12); if (gy < -2) continue; const probe = { pos: { x, y: gy, z }, onGround: true }; if (inWater(probe)) continue; spot = [x, gy, z]; }
  if (!spot) spot = [ox, oy, oz];
  G.doves.push({ id: ++G.uid, x: ox, y: oy, z: oz, t: 0 }); o.flickAt = G.t; o.pos.set(spot[0], spot[1] + .05, spot[2]); o.vel.set(0, 0, 0); o.hitstun = 0; o.act = null; o.doveT = 0; o.doveHits = 0; o.inv = Math.max(o.inv, 30); { const di = o.d.jurus.findIndex(j => j.jenis === 'dara'); if (di >= 0) o.cd[di] = Math.max(o.cd[di] || 0, 300); } // sesudah pindah (flicker), tameng baru bisa dipasang lagi 5 detik kemudian
  pop(spot[0], spot[1] + 2.5, spot[2], 'PINDAH!', '#ffffff'); sfx('energi');
}
function syncBolts() { // petir hijau suram Ada Kadabra
  for (const b of G.bolts) { b.t++;
    if (!b.line) { b.line = new THREE.Group(); b.mats = [new THREE.MeshBasicMaterial({ color: b.item ? '#fff27a' : '#7dff8a', transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending }), new THREE.MeshBasicMaterial({ color: b.item ? '#4a8aff' : '#1f5a2c', transparent: true, opacity: .55, depthWrite: false })]; scene.add(b.line); }
    if (b.t % 3 === 1) { while (b.line.children.length) b.line.remove(b.line.children[0]); const A = new THREE.Vector3(...b.a), B = new THREE.Vector3(...b.b), N = 10;
      for (const [w, mat, jit] of [[.09, b.mats[0], .5], [.22, b.mats[1], .7], [.05, b.mats[0], .9]]) { let prev = A.clone(); for (let k = 1; k <= N; k++) { const q = A.clone().lerp(B, k / N); if (k < N) q.add(new THREE.Vector3(rnd(-jit, jit), rnd(-jit, jit), rnd(-jit, jit))); const len = prev.distanceTo(q);
          const seg = new THREE.Mesh(geo('boltSeg', () => new THREE.CylinderGeometry(1, 1, 1, 5).translate(0, .5, 0).rotateX(Math.PI / 2)), mat); seg.position.copy(prev); seg.lookAt(q); seg.scale.set(w, w, len); b.line.add(seg); prev = q; } } }
    const k = Math.max(0, 1 - b.t / ULT_TPL.kadabra.bolt); b.mats[0].opacity = .95 * k; b.mats[1].opacity = .55 * k;
    if (b.t < 20 && b.t % 2 === 0) for (let q = 0; q < 3; q++) G.parts.push(mkPart(b.b[0], b.b[1], b.b[2], b.item ? (q % 2 ? '#ffffff' : '#ffe94a') : q % 2 ? '#1c2e1f' : '#5dff8a', rnd(-3, 3), rnd(0, 3), rnd(-3, 3), 26, .2));
    if (!b.ring) { b.ring = new THREE.Mesh(geo('kRing', () => new THREE.RingGeometry(.85, 1, 48).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: b.item ? '#fff27a' : '#7dff8a', transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); b.ring.position.set(b.b[0], b.b[1] - 1, b.b[2]); scene.add(b.ring); b.orb = glowSprite(b.item ? '#fff27a' : '#5dff8a', 1); b.orb.position.set(b.b[0], b.b[1], b.b[2]); scene.add(b.orb); G.greenFlash = 1; }
    { const q = Math.min(1, b.t / 28); b.ring.scale.setScalar(1 + q * (b.item ? 2 : 22)); b.ring.material.opacity = .9 * (1 - q); b.orb.scale.setScalar(b.item ? 1 + Math.sin(Math.min(1, b.t / 18) * Math.PI) * 2 : 2 + Math.sin(Math.min(1, b.t / 18) * Math.PI) * 9); b.orb.material.opacity = Math.max(0, 1 - b.t / 26); }
    if (b.t >= ULT_TPL.kadabra.bolt) { scene.remove(b.line); scene.remove(b.ring); scene.remove(b.orb); b.dead = true; } }
  G.bolts = G.bolts.filter(b => !b.dead);
}
function makeDoveBird() { // burung dara putih kecil: badan, kepala, paruh, dua sayap
  const wm = pm('doveW', () => toon('#ffffff')), bm = pm('doveB', () => toon('#e9eef5')), km = pm('doveK', () => toon('#f2a33a')), em = pm('doveE', () => new THREE.MeshBasicMaterial({ color: '#222222' }));
  const g = new THREE.Group(), b = withOutline(new THREE.Mesh(geo('doveBody', () => new THREE.SphereGeometry(.14, 8, 6)), bm), 1.08); b.scale.set(.8, .8, 1.4); g.add(b);
  const h = withOutline(new THREE.Mesh(geo('doveHead', () => new THREE.SphereGeometry(.085, 8, 6)), bm), 1.08); h.position.set(0, .08, .17); g.add(h);
  const beak = new THREE.Mesh(geo('doveBeak', () => new THREE.ConeGeometry(.025, .07, 5).rotateX(Math.PI / 2)), km); beak.position.set(0, .07, .27); g.add(beak);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(geo('doveEye', () => new THREE.SphereGeometry(.014, 5, 4)), em); e.position.set(sx * .05, .11, .22); g.add(e); }
  const tail = new THREE.Mesh(geo('doveTail', () => new THREE.ConeGeometry(.07, .16, 5).rotateX(-Math.PI / 2)), wm); tail.position.set(0, .02, -.22); g.add(tail);
  const wings = []; for (const sx of [-1, 1]) { const w = new THREE.Mesh(geo('doveWing2', () => new THREE.PlaneGeometry(.34, .16).translate(.17, 0, 0)), pm('doveWD', () => toon('#ffffff', { side: THREE.DoubleSide }))); w.scale.x = sx; w.userData.sx = sx; w.position.y = .04; g.add(w); wings.push(w); }
  g.userData.wings = wings; return g; }
function syncDoves() {
  for (const d of G.doves) { d.t++;
    if (!d.birds) { d.birds = []; const wm = pm('doveW', () => toon('#ffffff')), bm = pm('doveB', () => toon('#e9eef5')); for (let k = 0; k < 7; k++) { const g = new THREE.Group(); const b = new THREE.Mesh(geo('doveBody', () => new THREE.SphereGeometry(.14, 8, 6)), bm); b.scale.set(.8, .8, 1.4); g.add(b);
        for (const sx of [-1, 1]) { const w = new THREE.Mesh(geo('doveWing', () => new THREE.PlaneGeometry(.34, .16).translate(.17, 0, 0)), wm); w.material.side = THREE.DoubleSide; w.scale.x = sx; w.userData.sx = sx; g.add(w); }
        const an = k / 7 * 6.28 + rnd(-.3, .3); g.position.set(d.x, d.y + .6 + rnd(0, 1.2), d.z); g.userData = { vx: Math.cos(an) * rnd(2, 4), vy: rnd(3, 5), vz: Math.sin(an) * rnd(2, 4) }; g.rotation.y = Math.atan2(g.userData.vx, g.userData.vz); scene.add(g); d.birds.push({ m: g }); } }
    for (const b of d.birds) { const g = b.m, u = g.userData; g.position.x += u.vx * DT; g.position.y += u.vy * DT; g.position.z += u.vz * DT; u.vy *= .99; g.children.forEach(c => { if (c.userData.sx) c.rotation.z = c.userData.sx * Math.sin(G.t * .9 + d.id) * .9; }); g.visible = d.t < 100; }
    if (d.t >= 100) { for (const b of d.birds) scene.remove(b.m); d.dead = true; } }
  G.doves = G.doves.filter(d => !d.dead);
}
function spawnAfterimage(f) {
  const g = f.P.root.clone(true), mat = pm('afterImg' + (G.t % 6), () => new THREE.MeshBasicMaterial({ color: '#6a4cff', transparent: true, opacity: .45, depthWrite: false }));
  const m2 = mat.clone(); g.traverse(o => { if (o.isMesh) o.material = m2; }); g.position.copy(f.P.root.position); g.quaternion.copy(f.P.root.quaternion); g.scale.copy(f.P.root.scale);
  scene.add(g); (G.afterimgs || (G.afterimgs = [])).push({ g, m: m2, t: 20 });
}
function updateAfterimages() {
  if (!G || !G.afterimgs) return;
  for (const a of G.afterimgs) { a.t--; a.m.opacity = .45 * a.t / 20; a.m.color.setHSL(.72, .8, .35 + .25 * a.t / 20); if (a.t <= 0) { scene.remove(a.g); a.m.dispose(); } }
  G.afterimgs = G.afterimgs.filter(a => a.t > 0);
}
function clearGates() { if (!G || !G.gates) return; for (const g of G.gates) dropGateMeshes(g); G.gates = []; }
function updateShades() {
  if (!G.shades.length) return;
  const tp = TPL.lesat.shade;
  for (const sh of G.shades) {
    if (sh.dead) { if (sh.kopdes && !sh.ejected) kopdesEject(sh); continue; }
    if (sh.sucked) { sh.x = sh.sucked.x; sh.z = sh.sucked.z; continue; }
    if (sh.kind === 'kopdes') { kopdesStep(sh); continue; }
    sh.life--; sh.anim++; if (sh.punchT > 0) sh.punchT--;
    if (sh.kind === 'klon') { cloneStep(sh); continue; }
    if (sh.kind === 'panglima') { panglimaStep(sh); continue; }
    const o = sh.tgt;
    if (sh.life <= 0 || o.out) { sh.dead = true; continue; }
    if (shadeTick(sh)) continue;
    if (o.ko || o.inv > 0 || !shadeVisible(o, sh.owner)) { sh.moving = false; continue; } // lawan menghilang: bayangan diam, tidak bisa memukul
    const dx = o.pos.x - sh.x, dz = o.pos.z - sh.z, d = Math.hypot(dx, dz);
    sh.yaw = Math.atan2(dx, dz); sh.moving = d > sh.reach * .8 && !(sh.rootT > 0);
    if (sh.moving) { const st = Math.min(d - sh.reach * .7, o.run * sh.speedMul * (sh.slowT > 0 ? .5 : 1) * DT); sh.x += dx / d * st; sh.z += dz / d * st; }
    const gy = groundAt(sh.x, sh.z, Math.max(sh.y, o.pos.y) + 1.2); sh.y = isFinite(gy) && gy > -5 ? gy : o.pos.y;
    if (--sh.cd <= 0 && d < sh.reach && Math.abs(o.pos.y - sh.y) < 1.8) {
      sh.cd = sh.every; sh.punchT = 10;
      if (sh.blindT > 0 && Math.random() < TPL.proyektil.blindMiss) { if (!o.missT) { pop(o.pos.x, o.pos.y + 2.3, o.pos.z, 'MISS (GELAP)', '#b48cff'); o.missT = 12; } }
      else if (sh.kind === 'teror') { // pukulan bayangan teror: kena efek pukul + awan gelap 1,5 detik
        const T = ULT_TPL.teror, dir = new THREE.Vector3(dx / (d || 1), 0, dz / (d || 1));
        applyHit(sh.owner, o, sh.dmg, dir, T.kb, 2, { fixed: true, shade: true, blindT: T.blindT });
      } else { // pukulan kecil: 1 damage, tanpa efek apa pun
        o.hp = Math.max(0, o.hp - sh.dmg); o.lastHitBy = sh.owner;
        pop(o.pos.x, o.pos.y + 2.4, o.pos.z, '-' + sh.dmg, '#8f86a8'); checkKO(o, sh.owner);
      }
    }
  }
  for (const sh of G.shades) if (sh.dead && sh.iceMesh) { fxGroup.remove(sh.iceMesh); sh.iceMesh = null; }
  for (const sh of G.shades) if (sh.dead && sh.P) { spark(sh.x, sh.y + 1, sh.z, '#2a2238', 8); scene.remove(sh.P.root); disposeModel(sh.P); sh.P = null; }
  G.shades = G.shades.filter(sh => !sh.dead);
}
function syncShades() {
  for (const sh of G.shades) {
    if (sh.kind === 'kopdes') { if (!sh.P) { sh.P = { root: kopdesMesh(), own: [], mats: [] }; scene.add(sh.P.root); } sh.P.root.position.set(sh.x, sh.y, sh.z); sh.P.root.rotation.y = sh.yaw; sh.P.root.visible = !sh.sucked; if (sh.riseT > 0) { sh.P.root.position.y = sh.y - 2.8 * (sh.riseT / TPL.kopdes.rise); sh.P.root.scale.setScalar(1); } else { const sc = Math.min(1, (TPL.kopdes.life - sh.life + 1) / 12); sh.P.root.scale.setScalar(sh.rose ? 1 : sc); } continue; } // Kopdes terangkat dari bawah tanah
    const mdl = sh.model || sh.tgt;
    if (!sh.P) { sh.P = sh.kind === 'panglima' ? (() => { const P = buildSmoothDemon(mdl.d); scene.add(P.root); return P; })() : shadeMesh(mdl.d);
      if (sh.kind === 'klon' && sh.P.head) { const em = pm('klonEye', () => new THREE.MeshBasicMaterial({ color: '#d9c2ff' })); for (const sx of [-1, 1]) { const e = new THREE.Mesh(geo('terEyeS', () => new THREE.SphereGeometry(.07, 8, 6)), em); e.position.set(sx * .13, .03, .31); e.scale.set(1, .7, 1); sh.P.head.add(e); } }
      if (sh.kind === 'teror' && sh.P.head) { const em = pm('terEye', () => new THREE.MeshBasicMaterial({ color: '#ff2a2a' })), gm = pm('terEyeG', () => new THREE.MeshBasicMaterial({ color: '#ff3030', transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false }));
        for (const sx of [-1, 1]) { const e = new THREE.Mesh(geo('terEyeS', () => new THREE.SphereGeometry(.07, 8, 6)), em); e.position.set(sx * .13, .03, .31); const g = new THREE.Mesh(geo('terEyeS', () => new THREE.SphereGeometry(.07, 8, 6)), gm); g.scale.setScalar(1.6); e.add(g); sh.P.head.add(e); } } }
    if (sh.sucked) { sh.P.root.visible = false; continue; } // terhisap Gerbang Langit
    const P = sh.P; P.root.position.set(sh.x, sh.y, sh.z); P.root.rotation.y = sh.yaw; P.root.scale.setScalar(scaleOf(mdl) * (sh.kind === 'panglima' ? 1.25 : 1));
    if (sh.frozenT > 0) { if (!sh.iceMesh) sh.iceMesh = makeIceBlock(); sh.iceMesh.visible = true; sh.iceMesh.position.set(sh.x, sh.y, sh.z); sh.iceMesh.rotation.y = sh.yaw; } else if (sh.iceMesh) sh.iceMesh.visible = false;
    const T = sh.anim, s = Math.sin(T * .3), p = { t: T, armF: Math.PI / 2 - .15, armB: Math.PI / 2 - .15, legF: 0, legB: 0, tilt: .1, face: 'normal', squash: 1, bob: 0 };
    if (sh.moving) { p.legF = s * .8; p.legB = -s * .8; p.armF = Math.PI / 2 - s * .9; p.armB = Math.PI / 2 + s * .9; p.tilt = .15; p.bob = Math.abs(s) * .05; }
    if (sh.punchT > 0) { if (sh.kind === 'panglima') { p.armF = sh.punchT > 7 ? -2.7 : .1; p.elbF = sh.punchT > 7 ? .9 : .1; p.tilt = sh.punchT > 7 ? -.1 : .35; p.face = 'serang'; } else { p.armF = -.1; p.tilt = .25; } }
    if (sh.shootT > 0) { p.armF = -.5; p.armB = -.5; p.spreadB = -.5; p.tilt = .15; p.legF = .4; p.legB = -.5; }
    if (sh.air) { p.legF = .9; p.legB = -.3; p.armF = -1.2; p.armB = .6; }
    if (sh.kind === 'panglima' && sh.stunT > 0) { const hs = Math.min(1, sh.stunT / 12); p.tilt = -.25 - hs * .3; p.armF = -1.6 - hs * .4; p.armB = -1.9 - hs * .4; p.elbF = p.elbB = .5; p.spreadF = p.spreadB = .25 + .25 * hs; p.legF = .3 + hs * .2; p.legB = -.2; p.kneeF = .3; p.kneeB = .5; p.face = 'sakit'; } // kena pukul: tersentak dan tertahan seperti jagoan
    applyPose(P, p); if (sh.kind === 'panglima') glbSkin(P, mdl.d);
  }
}
function clearShades() { if (!G || !G.shades) return; for (const sh of G.shades) { if (sh.P) { scene.remove(sh.P.root); disposeModel(sh.P); } if (sh.iceMesh) fxGroup.remove(sh.iceMesh); } G.shades = []; }
function poseFor(f) {
  const T = f.anim, a = f.act;
  const p = { t: T, armF: Math.PI / 2 - .15, armB: Math.PI / 2 - .15, legF: 0, legB: 0, tilt: 0, face: 'normal', squash: 1, bob: 0 };
  if (f.ko) { p.face = 'ko'; p.tilt = -1.3; p.armF = -1; p.armB = -2; p.legF = .8; p.legB = -.6; return p; }
  { const on = f.flopT > 0 && !f.ko; f.flopK = (f.flopK || 0) + ((on ? 1 : 0) - (f.flopK || 0)) * (on ? .18 : .25); // kena hantaman tameng: terlentang (kena dari depan) atau tengkurap (kena dari belakang)
    if (f.flopK > .05 && !f.ko) { const k = f.flopK, d = f.flopDir || -1; p.face = 'sakit'; p.tilt = d * 1.5 * k; p.bob = .12 * k; p.armF = d < 0 ? -2.6 : .2; p.armB = d < 0 ? -2.4 : .3; p.spreadF = p.spreadB = .6; p.elbF = p.elbB = .4; p.legF = d < 0 ? .15 : -.15; p.legB = d < 0 ? -.1 : .1; p.kneeF = p.kneeB = .25; return p; } }
  if (f.win) { p.face = 'senang'; p.armF = -Math.PI / 2 - .1 + Math.sin(T * .25) * .2; p.armB = -2.6; p.bob = Math.abs(Math.sin(T * .15)) * .25; return p; }
  if (f.hitstun > 0) { const hs = Math.min(1, f.hitstun / 12); p.face = 'sakit'; p.tilt = -.25 - hs * .3; p.armF = -1.6 - hs * .4; p.armB = -1.9 - hs * .4; p.elbF = p.elbB = .5; p.spreadF = p.spreadB = .25 + .25 * hs; p.legF = .3 + hs * .2; p.legB = -.2; p.kneeF = .3; p.kneeB = .5; return p; } // kena pukul: badan tersentak ke belakang lalu pulih pelan, tanpa getaran
  if (f.ritualT > 0) { p.face = 'serang'; p.armF = -2.95; p.armB = -2.7; p.spreadF = -.1; p.spreadB = .15; p.tilt = -.08; p.bob = Math.sin(T * .3) * .04; return p; } // pedang diangkat ke langit
  if (f.bayangT > 0 && !f.act) { p.face = 'normal'; p.armF = p.armB = 1.9; p.elbF = p.elbB = 1.6; p.spreadF = p.spreadB = -.4; p.squash = .85; p.kneeF = p.kneeB = 1; p.legF = p.legB = -.4; p.bob = Math.sin(T * .15) * .05 + .1; return p; } // Geser Bayang: meringkuk transparan
  if (f.guarding) { p.face = 'serang'; p.armF = -.2; p.armB = -.2; p.spreadF = -.5; p.spreadB = -.5; p.tilt = .05; return p; }
  if (f.jogetT > 0) { // Ok Gas: tangan terbuka lebar ke samping, siku ditekuk, telapak setinggi dada; berputar patah-patah sambil lompat kecil
    const beat = 14, n = Math.floor(T / beat), k = (T % beat) / beat, turn = Math.min(1, k / .35), hop = k < .5 ? Math.sin(k / .5 * Math.PI) : 0, side = n % 2 ? 1 : -1, sway = Math.sin(T / beat * Math.PI);
    p.face = 'senang'; p.twist = (n + turn) * Math.PI / 4 + sway * .14;
    p.armF = p.armB = .85; p.elbF = 1.3 + side * .25; p.elbB = 1.3 - side * .25; p.spreadF = 1 + side * .12; p.spreadB = 1 - side * .12; // lengan atas terbuka lebar, lengan bawah ke depan, tangan setinggi dada
    p.legF = .12; p.legB = -.12; p.kneeF = p.kneeB = .35 + hop * .25; p.bob = hop * .16 - .04; p.squash = 1 - (k > .45 && k < .6 ? .06 : 0); p.tilt = .05; return p; }
  const sp = Math.hypot(f.vel.x, f.vel.z);
  if (f.fairyT > 0 && !f.onGround) { p.legF = .25; p.legB = -.15; p.armF = .9; p.armB = 1.9; p.spreadB = .5; p.bob = Math.sin(T * .1) * .06; }
  else if (!f.onGround) { p.legF = -.7; p.legB = .4; p.armF = -.4; p.armB = -2.3; p.elbF = p.elbB = .3; }
  else if (sp > .8 && f.d.tampilan.lari === 'ninja') { const s = Math.sin(T * .34); p.legF = s * 1.0; p.legB = -s * 1.0; p.armF = Math.PI / 2 + 1.35 + s * .06; p.armB = Math.PI / 2 + 1.35 - s * .06; p.spreadF = .18; p.spreadB = .18; p.elbF = p.elbB = 0; p.tilt = .5; p.bob = Math.abs(s) * .05 - .06; } // lari condong, kedua tangan lurus ke belakang (sikut tidak menekuk)
  else if (sp > .8) { const s = Math.sin(T * .3); p.legF = s * .8; p.legB = -s * .8; p.armF = Math.PI / 2 - s * .9; p.armB = Math.PI / 2 + s * .9; p.elbF = .45 + Math.max(0, s) * .6; p.elbB = .45 + Math.max(0, -s) * .6; p.tilt = .12; p.bob = Math.abs(s) * .05; } // sikut lebih menekuk saat tangan terayun ke depan
  else { const b = Math.sin(T * .08) * .06; p.armF += b; p.armB -= b; p.bob = b * .3; }
  if (f.d.tampilan.tunggangan === 'onta' && f.onGround && !f.fairyT) { // di atas onta: tangan memegang tali dan tongkat, tidak berayun seperti lari
    if (sp > .8) { const s = Math.sin(T * .3); p.armF = .55 + s * .06; p.armB = .45 - s * .06; p.tilt = .06; p.bob = Math.abs(s) * .02; } else { p.armB = Math.PI / 2 - .5; }
  }
  if (f.d.tampilan.senjata === 'tameng-pedang' && f.onGround && !a && !(f.fairyT > 0) && f.d.tampilan.tunggangan !== 'onta') { // jalan kesatria pedang-tameng: tameng di depan dada, pedang rendah di samping, lutut sedikit ditekuk, langkah pendek dan mantap
    const mv = sp > .8 ? 1 : 0, s = mv ? Math.sin(T * .26) : 0;
    p.armB = .8; p.spreadB = -.22; p.elbB = 1.0; p.armF = 1.15 + s * .1; p.spreadF = .14; p.elbF = .5; p.twist = s * .08;
    p.legF = mv ? s * .6 : .2; p.legB = mv ? -s * .6 : -.2; p.kneeF = .25 + Math.max(0, s) * .35; p.kneeB = .25 + Math.max(0, -s) * .35; p.tilt = .04 + .08 * mv; p.bob = -.05 + Math.abs(s) * .04; }
  const ball = f.d.tampilan.aksesori.includes('basket');
  if (ball && f.onGround && !a) { // jalan atau diam sambil dribel
    const ph = (T * (sp > .8 || a ? .055 : .035)) % 1, h = Math.abs(Math.sin(ph * Math.PI));
    p.dribble = ph; p.armF = Math.PI / 2 - .75 + (1 - h) * .45; p.spreadF = .3;
  }
  if (a) {
    p.face = 'serang'; const k = a.kind, tt = a.t;
    if (ball && k === 'jurus' && a.j.jenis === 'basket' && tt >= 8) p.noBall = true;
    if (k === 'jurus' && a.j.jenis === 'layup') {
      const J = TPL.layup.frames, S = J + TPL.layup.slam;
      if (tt < J) { // dribel silang: bola dipindah kanan-kiri lewat bawah sambil lari
        const C = 18, ph = (tt % C) / C, sd = Math.floor(tt / C) % 2 ? -1 : 1, cx = Math.cos(ph * Math.PI), h = Math.abs(cx), x = sd * .42 * cx;
        p.dribble = ph; p.dribH = h; p.dribX = x; p.dribZ = .1;
        const reach = Math.PI / 2 - .8 + (1 - h) * .5;
        if (x >= 0) { p.armF = reach; p.spreadF = .25; p.armB = .55; p.spreadB = -.25; } else { p.armB = reach; p.spreadB = .25; p.armF = .55; p.spreadF = -.25; }
        p.tilt = .3; p.legF = Math.sin(tt * .34) * .8; p.legB = -p.legF; p.bob = Math.abs(Math.sin(tt * .34)) * .05 - .05;
      }
      else if (tt < S) { p.armF = -2.9; p.armB = -1.3; p.spreadB = -.2; p.legF = -1.1; p.legB = .4; p.tilt = -.1; } // lompat slam dunk satu tangan, bola di atas
      else { p.armF = 1.3; p.armB = .9; p.legF = -.3; p.legB = .3; p.tilt = .4; p.noBall = true; } // bola dibanting ke bawah
      return p;
    }
    if ((k === 'pukul' || k === 'tongkat') && mobaAtkPose(f, a, p, tt)) return p; // gaya pukulan tiap jagoan, di semua mode
    if (k === 'tongkat') { p.armF = tt < 5 ? -.8 : .15; p.tilt = .1; }
    else if (k === 'pukul') { if (a.step === 3) { p.legF = -1.4; p.legB = .2; p.tilt = -.2; p.armF = -.6; } else if (a.step === 2) { p.armB = tt < 11 ? 0 : 1; p.armF = 1.3; p.tilt = .15; } else { p.armF = tt < 11 ? 0 : .8; p.tilt = .15; } }
    else if (k === 'udara') { p.face = 'serang'; p.legF = -1.6; p.legB = .5; p.armF = .6; p.armB = -2.4; p.spreadB = .4; p.tilt = tt < 8 ? tt * .5 : 4 + (tt - 8) * .12; p.twist = Math.sin(tt * .3) * .3; }
    else if (k === 'jurus') {
      const je = a.j.jenis;
      if (je === 'proyektil') { if (a.j.bentuk === 'energi' || a.j.bentuk === 'gelap') { p.armF = tt < 8 ? -.6 : .05; p.armB = tt < 8 ? -.6 : .2; p.spreadB = -.5; p.tilt = tt < 8 ? -.1 : .2; p.legF = .4; p.legB = -.5; } else { p.armF = tt < 8 ? -2.6 : .1; p.tilt = tt < 8 ? -.12 : .15; } }
      else if (je === 'perisai') { if (tt < TPL.perisai.frames) { const wk = Math.hypot(f.vel.x, f.vel.z) > .6 ? Math.sin(G.t * .3) * .25 : 0; p.armB = .15; p.spreadB = -.35; p.elbB = .55; p.armF = .1; p.spreadF = -.15; p.elbF = .6; p.tilt = .28; p.legF = .5 + wk; p.legB = -.45 - wk; p.kneeF = .6; p.kneeB = .75; p.bob = -.12; p.shieldBig = 1; } /* tangan memajukan tameng, lutut menekuk seperti mendorong */ else { const u = tt - TPL.perisai.frames, T = TPL.perisai, up = Math.min(1, Math.max(0, (u - T.dash + 3) / 6)); p.armB = .4 - up * 3.2; p.spreadB = -.2 + up * .1; p.elbB = .6 - up * .5; p.armF = -.2 - up * .4; p.spreadF = .3; p.elbF = .8; p.tilt = .45 - up * .6; p.legF = u < T.dash ? .9 : .4 + up * .4; p.legB = u < T.dash ? -.7 : -.2 - up * .3; p.kneeF = .7 - up * .4; p.kneeB = .8 - up * .5; } } /* melesat merunduk, lalu lompat dan menghantamkan tameng ke atas */
      else if (je === 'tusuk') { const lunging = !a.end; p.armF = lunging ? -.05 : 1.0; p.spreadF = -.1; p.armB = .5; p.tilt = lunging ? .4 : .1; p.legF = tt >= 5 ? 1.0 : .3; p.legB = -.8; }
      else if (je === 'sinarsuci') { p.armF = -.15; p.armB = -.15; p.spreadF = -.25; p.spreadB = -.25; p.tilt = .05; p.legF = .4; p.legB = -.4; }
      else if (je === 'kopdes') { const T = TPL.kopdes; // memanggil Kopdes: jongkok, tangan kanan menekan tanah; di atap: tangan kanan memegang atap, tangan kiri terangkat, kaki agak terbuka
        if (tt < T.cast) { const k = Math.min(1, tt / 10); p.tilt = .45 * k; p.armF = Math.PI / 2 - .25 - .15 * k; p.spreadF = .15; p.elbF = .2; p.armB = .9; p.spreadB = .35; p.legF = p.legB = .75 * k; p.kneeF = p.kneeB = 1.35 * k; p.bob = -.38 * k; p.legSpread = .32 * k; }
        else { p.tilt = .3; p.armF = Math.PI / 2 - .35; p.spreadF = .15; p.elbF = .25; p.armB = -1.62; p.spreadB = .4; p.elbB = .08; p.legF = p.legB = .55; p.kneeF = p.kneeB = 1.05; p.bob = -.26; p.legSpread = .4; p.face = 'serang'; }}
      else if (je === 'klon') { p.armF = .35; p.armB = .35; p.spreadF = -.45; p.spreadB = -.45; p.tilt = -.05; p.face = 'serang'; p.legF = .15; p.legB = -.15; }
      else if (je === 'terjang' || je === 'lesat') { p.armF = 0; p.armB = Math.PI * .9; p.tilt = .45; p.legF = .7; p.legB = -.9; }
      else if (je === 'yoyo') { p.armF = tt < 6 ? -2.4 : -1.4; p.tilt = .1; }
      else if (je === 'dribel') { const half = TPL.dribel.frames / 2, sd = tt < half ? -1 : 1, ph = (tt % half) / half, st = Math.sin(ph * Math.PI); p.twist = sd * .35; p.tilt = .35; p.legF = sd < 0 ? .9 * st : -.6 * st; p.legB = sd < 0 ? -.6 * st : .9 * st; p.kneeF = p.kneeB = .5 + .5 * st; p.bob = st * .3; p.armF = .9 + sd * .5; p.armB = 1.4 - sd * .5; p.elbF = p.elbB = .6; p.spreadF = sd < 0 ? .6 : -.2; p.noBall = false; } // Eurostep: dua langkah lebar menyilang
      else if (je === 'jejakapi') { p.armF = p.armB = -2.2; p.spreadF = p.spreadB = 1; p.elbF = p.elbB = .8; p.bob = .1; p.face = 'serang'; }
      else if (je === 'meteor') { p.armF = p.armB = tt < 12 ? -2.9 : -1.2; p.spreadF = p.spreadB = tt < 12 ? .3 : .8; p.tilt = tt < 12 ? -.2 : .3; p.kneeF = p.kneeB = tt < 12 ? .2 : .7; p.face = 'serang'; }
      else if (je === 'kunang') { p.armF = tt < 5 ? -2.2 : .05; p.elbF = tt < 5 ? 1.2 : .05; p.spreadF = .1; p.armB = 1.3; p.tilt = .2; p.legF = .5; p.legB = -.4; p.kneeB = .5; }
      else if (je === 'sunyi') { p.armF = p.armB = tt < 6 ? -2.8 : -1.6; p.spreadF = p.spreadB = tt < 6 ? .2 : 1.3; p.bob = tt < 6 ? .25 : 0; p.kneeF = p.kneeB = tt < 6 ? .9 : .2; p.squash = tt >= 6 && tt < 10 ? .9 : 1; }
      else if (je === 'bayang') { p.armF = p.armB = 1.9; p.elbF = p.elbB = 1.6; p.spreadF = p.spreadB = -.4; p.squash = .85; p.kneeF = p.kneeB = 1; p.legF = p.legB = -.4; }
      else if (je === 'pantul') { p.armF = -2.6; p.armB = -2.6; p.spreadF = .5; p.spreadB = .5; p.legF = -1.2; p.legB = -.6; p.tilt = .2; }
      else if (je === 'roket') { p.armF = -Math.PI / 2 + .1; p.armB = Math.PI / 2; p.legF = .3; p.legB = -.5; }
      else if (je === 'hantam') { p.armF = -2.6; p.armB = -2.6; if (a.slam) { p.armF = 1.4; p.armB = 1.4; } }
      else if (je === 'tameng' || je === 'ledakan') { p.armF = -1.2; p.armB = -1.2; p.spreadF = .9; p.spreadB = .9; }
      else if (je === 'pulih') { p.armF = -2.5; p.spreadF = -.35; p.face = 'senang'; }
      else if (je === 'pulihtim') { p.armF = -2.6; p.armB = -2.6; p.spreadF = .4; p.spreadB = .4; p.face = 'senang'; }
      else if (je === 'kait') { p.armF = tt < 6 ? -2.4 : .05; p.tilt = tt < 6 ? -.1 : .15; }
      else if (je === 'beku') { p.armF = tt < 10 ? -.6 : .2; p.armB = tt < 10 ? -.6 : .2; p.spreadF = tt < 10 ? -.3 : .9; p.spreadB = tt < 10 ? -.3 : .9; }
      else if (je === 'sinar') { p.armF = 0; p.armB = 0; p.spreadF = -.25; p.spreadB = -.25; p.tilt = -.05; }
      else if (je === 'sinarfajar') { p.armF = -.3; p.armB = .15; p.spreadB = -.35; p.tilt = .06; p.staffLean = a.beam ? 1.35 : .7; } // tongkat diacungkan ke depan, cahaya terkumpul di ujungnya
      else if (je === 'hentak') { if (a.beam) { p.armF = -2.5; p.armB = .3; p.staffLean = -.2; } else { p.armF = .05; p.armB = .4; p.tilt = .18; p.staffLean = 1.0; } }
      else if (je === 'bolaair') { p.armF = tt < 8 ? -2.6 : .1; p.tilt = tt < 8 ? -.12 : .15; }
      else if (je === 'ombak') { p.armF = 0; p.armB = 0; p.tilt = .5; p.legF = .7; p.legB = -.9; }
      else if (je === 'gegas') { p.armF = -2.7; p.armB = -2.5; p.spreadB = .4; p.face = 'senang'; p.staffLean = 0; p.stomp = tt; } // onta mengangkat kaki depan lalu menghentak
    } else if (k === 'ledakanBesar') { p.armF = -2.4; p.armB = -2.4; p.spreadF = .5; p.spreadB = .5; }
  }
  return p;
}

/* ---- loop pertandingan ---- */
function step() {
  if (!G || paused) return;
  G.t++;
  if (G.banner && G.banner.t > 0) G.banner.t--;
  if (G.cutin) { G.cutin.t--; if (G.cutin.t <= 0) G.cutin = null; } // pemberitahuan saja, permainan tetap jalan
  if (G.hitstop > 0) { G.hitstop--; return; }
  const me = G.fighters[G.me];
  me.ctrl = readHuman();
  for (const f of G.fighters) if (f.remote && !f.ko && !f.out) f.ctrl = remoteCtrl(f);
  for (const f of G.fighters) if (!f.human && !f.remote && !f.ko && !f.out) { if (--f.aiT <= 0) { if (G.units) aiMoba(f); else aiThink(f); aiGateDodge(f); f.aiT = [10, 6, 3][f.diff] + (Math.random() * 4 | 0); } else { const c = f.ctrl; c.jump = c.atk = c.ult = 0; c.s = [0, 0, 0, 0]; c.it = [0, 0]; } }
  if (G.rusuh) for (const f of G.fighters) { if (f.ctrl) f.ctrl.mz = 0; for (const k of RES_T) if (f[k] > 1) f[k]--; } // Arena Rusuh: gerak cuma kiri-kanan; efek magic setengah lama
  for (const f of G.fighters) if (!f.out) updateFighter(f);
  if (G.rusuh) { for (const f of G.fighters) { f.pos.z = 0; f.vel.z = 0; } rusuhStep(); }
  if (G.puddles) { for (const p of G.puddles) p.life--; G.puddles = G.puddles.filter(p => p.life > 0); }
  separate(); updateAuras(); updateRails(); updateOils(); updateKebuns(); updatePalms(); updateKdSeals(); updateProj(); updateYoyos(); updateLintang(); updateBara(); FLAME_T.value = G.t / 60; updateSnakes(); updateShades(); updateGates(); updateItems(); updateDomain(); envStep(); mobaStep(); updateFx();
  if (G.shake > 0) G.shake *= .88;
  if (G.timer > 0 && !G.over) G.timer--;
  if (!G.over) {
    const alive = G.fighters.filter(f => !f.out && (!f.ko || f.lives > 1)), meDead = me.out || (me.ko && me.lives <= 1);
    const teamsAlive = new Set(alive.map(f => f.team));
    if (G.cfg.mode !== 'latihan' && !G.units && (teamsAlive.size <= 1 || G.timer === 0 || meDead && G.cfg.mode === 'duel')) {
      G.over = true; G.endT = 110;
      let win = alive.length === 1 ? alive[0] : null;
      if (G.kill) win = G.fighters.reduce((a, b) => { const sa = (a.kills || 0) * 1000 - (a.deaths || 0), sb = (b.kills || 0) * 1000 - (b.deaths || 0); return sb > sa ? b : a; }); // paling banyak kill, seri: paling sedikit kalah
      else if (!win) { const cand = alive.length ? alive : G.fighters; win = cand.reduce((a, b) => b.lives + b.hp / b.maxHp > a.lives + a.hp / a.maxHp ? b : a); }
      if (G.timer === 0) G.banner = { text: 'WAKTU HABIS!', t: 90 };
      G.winner = win; for (const f of alive) if (f.team === win.team) { f.win = true; f.act = null; }
    }
  } else if (--G.endT <= 0) showResult();
  pressed.clear();
}

/* ================= GAMBAR ================= */
const camState = { init: false, pos: new THREE.Vector3(), look: new THREE.Vector3() };
/* Benda tersembunyi, misalnya ranjau untuk jagoan penanam ranjau nanti: masukkan { mesh, team } ke G.hiddenObjs.
   Benda itu hanya kelihatan untuk tim pemiliknya dan untuk pemain yang sedang memegang item Mata. */
function canSeeHidden(viewer, team) { return !!viewer && (viewer.team === team || viewer.eyeT > 0); }
function syncHidden() { const vw = G.fighters[G.me]; for (const o of G.hiddenObjs) if (o.mesh) o.mesh.visible = canSeeHidden(vw, o.team); }
const MIST_COL = new THREE.Color('#6f8a72');
function syncDim() { // redup subuh saat Dark Terror aktif, lalu berangsur normal
  if (!G) return;
  if (!G.litBase || G.litBase.stage !== STAGE) G.litBase = { stage: STAGE, hc: LIGHTS.hl.color.clone(), hg: LIGHTS.hl.groundColor.clone(), hi: LIGHTS.hl.intensity, dc: LIGHTS.dl.color.clone(), di: LIGHTS.dl.intensity, fog: scene.fog ? scene.fog.color.clone() : null, fn: scene.fog ? scene.fog.near : 0, ff: scene.fog ? scene.fog.far : 0 };
  if (G.dimT > 0 && G.net !== 'client') G.dimT--;
  const holy = G.gates && G.gates.length > 0, b0 = G.brightK || 0; G.brightK = b0 + ((holy ? 1 : 0) - b0) * (holy ? .04 : .02); if (G.brightK < .002 && !holy) G.brightK = 0; // Gerbang Langit menerangi arena, menang dari redup Cyo
  const tgt = G.dimT > 0 && !holy ? 1 : 0, k0 = G.dimK || 0; G.dimK = k0 + (tgt - k0) * (tgt > k0 ? .05 : .015); if (G.dimK < .002 && !tgt) G.dimK = 0;
  const k = G.dimK, B = G.litBase, dawn = DIM_COL;
  LIGHTS.hl.color.copy(B.hc).lerp(dawn.sky, k * .8); LIGHTS.hl.groundColor.copy(B.hg).lerp(dawn.ground, k * .8); LIGHTS.hl.intensity = B.hi * (1 - .5 * k);
  LIGHTS.dl.color.copy(B.dc).lerp(dawn.sun, k * .8); LIGHTS.dl.intensity = B.di * (1 - .75 * k);
  if (scene.fog && B.fog) scene.fog.color.copy(B.fog).lerp(dawn.fog, k * .85);
  if (skyMesh) skyMesh.material.color.setRGB(1, 1, 1).lerp(dawn.skyTint, k * .8);
  if (sunMesh && sunMesh.material) sunMesh.material.opacity = 1 - .7 * k, sunMesh.material.transparent = true;
  const bk = G.brightK, BR = DIM_COL;
  if (bk > 0) { LIGHTS.hl.color.lerp(BR.holy, bk * .6); LIGHTS.hl.intensity *= 1 + .45 * bk; LIGHTS.dl.color.lerp(BR.holy, bk * .5); LIGHTS.dl.intensity *= 1 + .35 * bk; if (scene.fog) scene.fog.color.lerp(BR.holyFog, bk * .6); if (sunMesh && sunMesh.material) sunMesh.material.opacity = Math.min(1, sunMesh.material.opacity + bk); }
  if (G.greenFlash > 0) { const gk = G.greenFlash; LIGHTS.hl.color.lerp(DIM_COL.green, gk * .7); LIGHTS.hl.intensity *= 1 + .6 * gk; LIGHTS.dl.color.lerp(DIM_COL.green, gk * .6); if (scene.fog) scene.fog.color.lerp(DIM_COL.green, gk * .5); G.greenFlash = Math.max(0, gk - .025); }
  const mt = G.kebuns && G.kebuns.some(K => K.t > 20) ? 1 : 0, m0 = G.mistK || 0; G.mistK = m0 + (mt - m0) * (mt > m0 ? .03 : .02); if (G.mistK < .002 && !mt) G.mistK = 0; // Domain Sawit: kabut tipis kehijauan yang mencekam
  const mk = G.mistK; if (scene.fog && B.fog) { scene.fog.near = B.fn * (1 - .9 * mk); scene.fog.far = B.ff * (1 - .6 * mk); if (mk > 0) scene.fog.color.lerp(MIST_COL, mk * .7); }
  if (mk > 0) { LIGHTS.hl.intensity *= 1 - .18 * mk; LIGHTS.dl.intensity *= 1 - .22 * mk; LIGHTS.hl.color.lerp(MIST_COL, mk * .25); }
  let mi = $('#mist'); if (!mi && mk > 0) { mi = document.createElement('div'); mi.id = 'mist'; document.body.appendChild(mi); }
  if (mi) { const o = (mk * .75).toFixed(3); if (mi.style.opacity !== o) mi.style.opacity = o; }
  const gf = $('#kflash'); if (gf) { const o = ((G.greenFlash || 0) * .55).toFixed(3); if (gf.style.opacity !== o) gf.style.opacity = o; }
  const sh = $('#shine'); if (sh) { const o = (bk * .3).toFixed(3); if (sh.style.opacity !== o) sh.style.opacity = o; }
  const ov = $('#dawn'); if (ov) { const o = (k * .55).toFixed(3); if (ov.style.opacity !== o) ov.style.opacity = o; }
}
function setGlowForm(P, on) { // Wujud Cahaya: badan setengah tembus pandang dan bercahaya
  if (!!P.glowOn === on || P.ghost) return; P.glowOn = on;
  for (const m of P.mats) { if (m.userData.op0 == null) { m.userData.op0 = m.opacity; m.userData.tr0 = m.transparent; } m.transparent = on ? true : m.userData.tr0; m.opacity = on ? Math.min(m.userData.op0, .5) : m.userData.op0; m.needsUpdate = true; }
  P.root.traverse(o => { if (o.material === OUTLINE) o.visible = !on; });
  for (const m of P.mats) if (m.color && !m.map && m.emissive) { if (m.userData.col0 == null) m.userData.col0 = m.color.getHex(); m.color.setHex(on ? 0xffffff : m.userData.col0); } // jadi putih
}
const _tipV = new THREE.Vector3();
function chargeOrbAt(o, P, t, col, f, sc) { // bola cahaya yang membesar di ujung tongkat selama Sinar Fajar diisi
  const P0 = fajarPower(t); o.visible = true;
  if (P.staffTip) { P.root.updateMatrixWorld(true); P.staffTip.getWorldPosition(_tipV); } else _tipV.set(f.pos.x + Math.sin(f.yaw) * 1.2, f.pos.y + 1.6 * sc, f.pos.z + Math.cos(f.yaw) * 1.2);
  o.position.copy(_tipV); o.scale.setScalar((.25 + P0.r * .55) * sc * (1 + Math.sin(G.t * .9) * .1));
  if (G.t % 2 === 0) { const an = rnd(0, 6.28), rr = 1.2 + P0.q; G.parts.push(mkPart(_tipV.x + Math.cos(an) * rr, _tipV.y + rnd(-.6, .6), _tipV.z + Math.sin(an) * rr, G.t % 4 ? col : '#ffffff', -Math.cos(an) * rr * 3, 0, -Math.sin(an) * rr * 3, 14, .08)); }
}
function aquaFx(f, P, sc) { // ombak saat Gelombang Air, putaran air saat ganti wujud, arus dan tetesan air
  const a = f.act, wave = !!(a && a.j && a.j.jenis === 'ombak' && a.beam);
  if (wave) {
    if (!f.waveMesh) { const g = new THREE.Group(), wm = new THREE.MeshBasicMaterial({ color: '#3fa9f5', transparent: true, opacity: .62, side: THREE.DoubleSide, depthWrite: false }), wm2 = new THREE.MeshBasicMaterial({ color: '#9fe0ff', transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false }), foam = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85, depthWrite: false });
      const sheet = new THREE.Mesh(geo('waveSheet', () => { const gg = new THREE.CylinderGeometry(1.4, 1.6, 1.8, 24, 4, true, -1.25, 2.5); const p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), z = p.getZ(i), k = (y + .9) / 1.8; p.setX(i, x * (1 + k * .12)); p.setZ(i, z + k * k * .55); } gg.computeVertexNormals(); return gg.translate(0, .9, 0); }), wm);
      const inner = new THREE.Mesh(geo('waveSheet2', () => new THREE.CylinderGeometry(1.05, 1.25, 1.3, 20, 1, true, -1.1, 2.2).translate(0, .65, 0)), wm2);
      const crest = new THREE.Mesh(geo('waveCrest', () => new THREE.TorusGeometry(1.55, .12, 6, 24, 2.5).rotateX(Math.PI / 2).rotateY(-Math.PI / 2 - 1.25)), foam); crest.position.set(0, 1.78, .5);
      g.add(sheet, inner, crest); g.userData = { sheet, crest }; scene.add(g); f.waveMesh = g; }
    const g = f.waveMesh; g.visible = true; g.position.set(f.pos.x - Math.sin(f.yaw) * .4, f.pos.y, f.pos.z - Math.cos(f.yaw) * .4); g.rotation.y = f.yaw; g.scale.set(sc, sc * (1 + Math.sin(G.t * .5) * .08), sc);
    P.root.visible = false; // Aqua berubah jadi ombak
    if (G.t % 2 === 0) for (let k = 0; k < 2; k++) G.parts.push(mkPart(f.pos.x + rnd(-1.4, 1.4), f.pos.y + rnd(1, 2), f.pos.z + rnd(-1.4, 1.4), k ? '#ffffff' : '#7fd0ff', rnd(-1, 1), rnd(1.5, 3), rnd(-1, 1), 16, .12));
  } else if (f.waveMesh) f.waveMesh.visible = false;
  if (P.waterFx) P.waterFx.rotation.y += .06;
  if (P.waterTex) { P.waterTex.offset.y = (P.waterTex.offset.y + .025) % 1; P.waterTex.offset.x = (P.waterTex.offset.x + .006) % 1; P.waterLower.rotation.y += .04; const q = (G.t * .03) % 1; P.waterFoam.scale.setScalar(.85 + q * .5); P.waterFoam.material.opacity = .75 * (1 - q); const gr = f.onGround; P.waterFoam.visible = gr; P.waterLower.children[3].visible = gr; }
  if ((P.waterFx || P.waterTint) && !wave && G.t % 9 === 0) G.parts.push(mkPart(f.pos.x + rnd(-.35, .35), f.pos.y + rnd(.4, 1.9) * sc, f.pos.z + rnd(-.35, .35), '#7fd0ff', 0, -1.2, 0, 22, .07));
  if (f.morphT > 0) { P.root.scale.multiplyScalar(1 - Math.abs(Math.sin(G.t * .35)) * .25); for (let k = 0; k < 3; k++) { const an = G.t * .4 + k * 2.1, r = .9 * sc; G.parts.push(mkPart(f.pos.x + Math.cos(an) * r, f.pos.y + rnd(.2, 2.4) * sc, f.pos.z + Math.sin(an) * r, k % 2 ? '#ffffff' : '#3fa9f5', -Math.sin(an) * 2, 1, Math.cos(an) * 2, 18, .12)); } }
}
function hideAtahiroFx(f) { if (f.waveMesh) f.waveMesh.visible = false; for (const k of ['chargeOrb', 'hentakMark']) if (f[k]) f[k].visible = false; if (f.out && f.casterGhosts) for (const P2 of f.casterGhosts.values()) { P2.root.visible = false; P2.orb.visible = false; } }
function atahiroFx(f, P, sc) { // isi Sinar Fajar di ujung tongkat, penanda Hentakan Pental, kilau Wujud Cahaya, angin lari cepat
  const a = f.act, je = a && a.j ? a.j.jenis : '';
  { // bayangan cahaya (bisa lebih dari satu sekaligus) yang mengisi Sinar Fajar sendiri
    const cs = f.casters || [], gh = f.casterGhosts || (f.casterGhosts = new Map());
    for (const C of cs) { let P2 = gh.get(C.id); const col = (C.j || f.d.jurus[0]).warna;
      if (!P2) { P2 = buildModel(f.d, {}); setGlowForm(P2, true); for (const m of P2.mats) { if (m.emissive) m.emissive.setHex(0xe8e8e8); m.opacity = Math.min(m.opacity, .38); } scene.add(P2.root); P2.orb = projMesh('energi', col, 1); gh.set(C.id, P2); }
      P2.root.visible = !f.out; P2.root.position.set(C.x, C.y, C.z); P2.root.rotation.y = C.yaw; P2.root.scale.setScalar(sc);
      applyPose(P2, { t: G.t, armF: -.3, armB: .15, spreadB: -.35, tilt: .06, staffLean: 1.35, legF: 0, legB: 0, face: 'serang' });
      chargeOrbAt(P2.orb, P2, C.t, col, f, sc); }
    for (const [id, P2] of gh) if (!cs.some(C => C.id === id)) { scene.remove(P2.root); fxGroup.remove(P2.orb); disposeModel(P2); gh.delete(id); }
  }
  if (je === 'sinarfajar' && a.beam) { if (!f.chargeOrb) f.chargeOrb = projMesh('energi', a.j.warna, 1); chargeOrbAt(f.chargeOrb, P, a.t, a.j.warna, f, sc); }
  else if (f.chargeOrb) f.chargeOrb.visible = false;
  if (je === 'hentak' && a.beam) {
    if (!f.hentakMark) { const g = new THREE.Group(), col = a.j.warna;
      g.add(new THREE.Mesh(geo('hmRing', () => new THREE.RingGeometry(.9, 1, 48).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide })));
      g.add(new THREE.Mesh(geo('hmFill', () => new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .16, depthWrite: false })));
      const sw = new THREE.Mesh(geo('hmSwirl', () => new THREE.RingGeometry(.25, .32, 24, 1, 0, Math.PI * 1.4).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide })); g.add(sw); g.userData.sw = sw;
      scene.add(g); f.hentakMark = g; }
    const C = hentakCenter(f, a.t), gy = groundAt(C.x, C.z, f.pos.y + 3), m = f.hentakMark;
    m.visible = true; m.position.set(C.x, (gy > -Infinity ? gy : f.pos.y) + .05, C.z); m.scale.setScalar(TPL.hentak.radius * (1 + Math.sin(G.t * .4) * .03)); m.userData.sw.rotation.y -= .2;
  } else if (f.hentakMark) f.hentakMark.visible = false;
  if (f.glowT > 0) {
    if (G.t % 5 === 0) G.parts.push(mkPart(f.pos.x + rnd(-.8, .8), f.pos.y + rnd(.3, 2.4 + mountY(f)), f.pos.z + rnd(-1, 1), '#ffffff', 0, 1.1, 0, 22, .07)); }
  if (f.hasteT > 0 && Math.hypot(f.vel.x, f.vel.z) > 2 && G.t % 3 === 0) { const b = Math.atan2(f.vel.x, f.vel.z); G.parts.push(mkPart(f.pos.x - Math.sin(b) * .6 + rnd(-.3, .3), f.pos.y + rnd(.2, 1.4), f.pos.z - Math.cos(b) * .6 + rnd(-.3, .3), '#dff7ff', -Math.sin(b) * 3, .2, -Math.cos(b) * 3, 14, .08)); }
}
function syncVisuals() {
  if (!G.glbPre) { G.glbPre = 1; glbPreload(G.fighters); } // muat model .glb yang dipakai pertandingan ini
  syncSlashes(); mobaVisual(); syncPuddles(); syncDim(); syncHidden(); updateFog(); syncSnakes(); syncDoves(); syncBolts(); syncShades(); syncGates(); updateAfterimages();
  for (const f of G.fighters) {
    const P = f.P, viewer = G.fighters[G.me], friendly = f === viewer || (viewer && viewer.team === f.team), hidden = (f.invisT > 0 && !friendly && !(viewer && viewer.eyeT > 0)) || (!friendly && !viewerSees(f)); // tak terlihat: menghilang atau tertutup kabut
    const vis = !f.out && !hidden && !(f.ride && f.ride.train && !f.ride.dead) && !(f.inv > 0 && !f.dummy && !f.ko && (f.inv >> 2) % 2); // naik kereta: badan di dalam kereta, yang kelihatan gambar kepala di atasnya
    P.root.visible = vis; setGhost(P, (f.invisT > 0 && friendly) || f.bayangT > 0); setGlowForm(P, f.glowT > 0 && !(f.invisT > 0));
    if (!P.sword && f.swordT > 0) { const sw = new THREE.Group(); const bl = new THREE.Mesh(geo('hBlade', () => new THREE.BoxGeometry(.07, .75, .025)), pm('iBladeM', () => toon('#e6edf5', { emissive: '#334455' }))); bl.position.y = -.42; const gd = new THREE.Mesh(geo('hGuard', () => new THREE.BoxGeometry(.24, .05, .06)), pm('iGuardM', () => toon('#ffcc33'))); gd.position.y = -.05; sw.add(bl, gd); sw.position.set(0, -.68, .1); sw.rotation.x = -Math.PI / 2; handAdd(P, sw); P.sword = sw; }
    if (P.sword) P.sword.visible = f.swordT > 0;
    if (!P.hammer && f.hammerT > 0) { const hm = new THREE.Group(); const hd = new THREE.Mesh(geo('hHamHead', () => new THREE.BoxGeometry(.32, .16, .16)), pm('iHamHeadM', () => new THREE.MeshStandardMaterial({ color: '#8a929c', roughness: .4, metalness: .6 }))); hd.position.y = -.5; const hn = new THREE.Mesh(geo('hHamHandle', () => new THREE.CylinderGeometry(.03, .035, .55, 8)), pm('iHamHandleM', () => toon('#8a5a2b'))); hn.position.y = -.24; hm.add(hd, hn); hm.position.set(0, -.68, .1); hm.rotation.x = -Math.PI / 2; handAdd(P, hm); P.hammer = hm; }
    if (P.hammer) P.hammer.visible = f.hammerT > 0 && !(f.swordT > 0); // palu di tangan selama item Palu aktif
    if (P.wrench) { const on = f.railT > 0; P.wrench.visible = !(f.swordT > 0 || f.hammerT > 0) && (on || f.d.jurus.some(j => j.jenis === 'rel')); P.wrM.emissive.set(on ? (G.t % 20 < 10 ? '#ffc23a' : '#ffaa22') : '#2a3038'); P.wrM.color.set(on ? '#fff2c2' : '#c9d1db'); if (P.wrGlow) P.wrGlow.visible = on; } // menyala saat jurus Rel
    if (P.kit) { P.kit.sw.visible = !(f.swordT > 0 || f.hammerT > 0); const shAct = f.act && f.act.kind === 'jurus' && f.act.j && f.act.j.jenis === 'perisai', T = TPL.perisai, frT = shAct && f.act.t < T.frames ? 1 : 0; P.kit.up = shAct && f.act.t >= T.frames ? Math.min(1, Math.max(0, (f.act.t - T.frames - T.dash + 3) / 6)) : 0; P.kit.fr += (frT - P.kit.fr) * .3; } // posisi tameng diatur di applyPose
    if (f.frontT > 0 && !f.out && !hidden) { if (!f.frontMesh) { f.frontMesh = new THREE.Mesh(geo('frontWall2', () => new THREE.SphereGeometry(1.25, 18, 10, 0, Math.PI, 0, Math.PI)), new THREE.MeshBasicMaterial({ color: '#ffe58a', transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); scene.add(f.frontMesh); }
      const sc2 = scaleOf(f); f.frontMesh.visible = true; f.frontMesh.position.set(f.pos.x + Math.sin(f.yaw) * .35, f.pos.y + 1.05 * sc2, f.pos.z + Math.cos(f.yaw) * .35); f.frontMesh.rotation.y = f.yaw; f.frontMesh.scale.setScalar(sc2 * (1 + Math.sin(G.t * .5) * .04)); }
    else if (f.frontMesh) f.frontMesh.visible = false;
    if (f.ritualT > 0 && !f.out) { if (!f.pillar) { f.pillar = new THREE.Mesh(geo('pillar', () => new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).translate(0, .5, 0)), new THREE.MeshBasicMaterial({ color: '#fff2b0', transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); scene.add(f.pillar); }
      f.pillar.visible = true; const pw = .3 + Math.sin(G.t * 1.1) * .06; f.pillar.position.set(f.pos.x, f.pos.y + 1.6, f.pos.z); f.pillar.scale.set(pw, 30, pw); }
    else if (f.pillar) f.pillar.visible = false;
    { const on = !hidden && !f.out && f.act && f.act.j && f.act.j.jenis === 'tusuk' && Math.hypot(f.vel.x, f.vel.z) > 6; // berkas sinar cahaya memancar dari ujung tusukan
      if (on && !f.rayFx) f.rayFx = makeRayFx(); if (f.rayFx) { f.rayFx.visible = !!on; if (on) updateRayFx(f.rayFx, f); } }
    if (!hidden && ((f.act && f.act.j && f.act.j.jenis === 'lesat' && Math.hypot(f.vel.x, f.vel.z) > 8 && G.t % 3 === 0) || (f.terrorT > 0 && !G.gates.length && Math.hypot(f.vel.x, f.vel.z) > 2 && G.t % 5 === 0))) spawnAfterimage(f); // jejak bayangan Cyo saat melesat
    if (f.sheepT > 0 && !f.out && !hidden) { if (!f.sheepMesh) f.sheepMesh = sheepMesh(); const sm = f.sheepMesh, sc4 = scaleOf(f); sm.visible = true; P.root.visible = false;
      sm.position.set(f.pos.x, f.pos.y, f.pos.z); sm.rotation.y = f.yaw; sm.scale.setScalar(sc4); const butt = f.act ? Math.sin(Math.min(1, f.act.t / 8) * Math.PI) : 0; sm.userData.head.position.z = .55 + butt * .35; sm.userData.legs.forEach((l, k) => l.rotation.x = Math.sin(G.t * .5 + k * Math.PI) * Math.min(1, Math.hypot(f.vel.x, f.vel.z) / 3) * .6); }
    else if (f.sheepMesh) { f.sheepMesh.visible = false; }
    if (auraLive(f) && !f.ko && !f.out && !hidden) { // lingkaran aura penyembuh di tanah
      if (!f.auraRing) { const am = new THREE.MeshBasicMaterial({ color: f.d.pasif.warna, transparent: true, opacity: .32, depthWrite: false, side: THREE.DoubleSide }); const g = new THREE.Group();
        const rim = new THREE.Mesh(geo('auraRim', () => new THREE.RingGeometry(.96, 1, 64).rotateX(-Math.PI / 2)), am); g.add(rim);
        const fill = new THREE.Mesh(geo('auraFill', () => new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: f.d.pasif.warna, transparent: true, opacity: .07, depthWrite: false })); g.add(fill);
        const pulse = new THREE.Mesh(geo('auraPulse', () => new THREE.RingGeometry(.9, 1, 48).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: f.d.pasif.warna, transparent: true, opacity: .4, depthWrite: false, side: THREE.DoubleSide })); g.add(pulse);
        g.userData.pulse = pulse; scene.add(g); f.auraRing = g; }
      const ar = f.auraRing, R = TPL.aura_pulih.radius, gy = groundAt(f.pos.x, f.pos.z, f.pos.y + .1); ar.visible = true; ar.position.set(f.pos.x, (gy > -Infinity ? gy : f.pos.y) + .04, f.pos.z); ar.scale.setScalar(R);
      const q = (G.t % TPL.aura_pulih.every) / TPL.aura_pulih.every; ar.userData.pulse.scale.setScalar(.15 + q * .85); ar.userData.pulse.material.opacity = .45 * (1 - q);
    } else if (f.auraRing) f.auraRing.visible = false;
    if (f.healT > 0) { f.healT--; if (G.t % 4 === 0) G.parts.push(mkPart(f.pos.x + rnd(-.4, .4), f.pos.y + rnd(.3, 1.8), f.pos.z + rnd(-.4, .4), '#7dffb0', 0, 1.6, 0, 22, .1)); }
    if (f.doveT > 0 && !f.out && !hidden) { // dua burung dara terbang mengitari Sadara selama tameng aktif
      if (!f.doveBuddies) { const grp = new THREE.Group(); for (let k = 0; k < 2; k++) grp.add(makeDoveBird()); scene.add(grp); f.doveBuddies = grp; }
      const dg = f.doveBuddies, sc5 = scaleOf(f); dg.visible = true; dg.position.set(f.pos.x, f.pos.y, f.pos.z);
      dg.children.forEach((b, k) => { const a = G.t * .055 + k * Math.PI, r = .95 * sc5, y = (1.55 + Math.sin(G.t * .09 + k * 2) * .25) * sc5; b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); b.rotation.set(0, -a, 0); b.scale.setScalar(sc5);
        b.userData.wings.forEach(w => { w.rotation.z = w.userData.sx * (Math.sin(G.t * .7 + k * 1.7) * .9 + .2); }); });
    } else if (f.doveBuddies) f.doveBuddies.visible = false;
    if (false) { if (!f.doveRing) { f.doveRing = new THREE.Mesh(geo('doveRing', () => new THREE.TorusGeometry(.9, .04, 6, 28)), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6, depthWrite: false })); scene.add(f.doveRing); }
      f.doveRing.visible = true; f.doveRing.position.set(f.pos.x, f.pos.y + .9 + Math.sin(G.t * .1) * .3, f.pos.z); f.doveRing.rotation.x = Math.PI / 2 + Math.sin(G.t * .07) * .3; f.doveRing.rotation.z += .05; }
    else if (f.doveRing) f.doveRing.visible = false;
    if (f.stoneT > 0 && !f.out && !(f.sheepT > 0)) { if (!f.stoneMesh) { const g = P.root.clone(true), sm = pm('stoneMat2', () => toon('#cfc8bb', { emissive: '#2a2722' })); g.traverse(o2 => { if (o2.isMesh && o2.material !== OUTLINE) o2.material = sm; else if (o2.isSprite) { o2.material = o2.material.clone(); o2.material.color.set('#9b958a'); } }); scene.add(g); f.stoneMesh = g; }
      f.stoneMesh.visible = true; f.stoneMesh.position.copy(P.root.position); f.stoneMesh.position.set(f.pos.x, f.pos.y, f.pos.z); f.stoneMesh.rotation.y = f.yaw; f.stoneMesh.scale.copy(P.root.scale); P.root.visible = false; }
    else if (f.stoneMesh) { scene.remove(f.stoneMesh); f.stoneMesh = null; }
    if (P.staff) P.staff.visible = !(f.swordT > 0 || f.hammerT > 0);
    if (f.sucked) { P.root.visible = false; f.blob.visible = false; continue; }
    if (P.tray) P.tray.visible = !(f.jogetT > 0) && !(f.act && f.act.kind === 'jurus' && f.act.j.jenis === 'kopdes'); // Ok Gas dan memanggil Kopdes: tanpa ompreng
    if (f.blindT > 0 && !hidden && !f.out && G.t % 3 === 0) { if (!G.mists) G.mists = []; const sc = scaleOf(f), hy = f.pos.y + (1.82 + mountY(f)) * sc; // menutupi mata dan wajah // kena Bola Hitam Pekat: asap hitam mengepul dari kepala
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex(), color: G.t % 8 ? '#0c0c0e' : '#2a2a30', transparent: true, opacity: 0, depthWrite: false, depthTest: false })); m.renderOrder = 6; m.position.set(f.pos.x + rnd(-.15, .15), hy, f.pos.z + rnd(-.15, .15)); m.scale.setScalar(.4); fxGroup.add(m); // kabut lembut seperti napas salju Ruciken, tapi hitam
      const an = rnd(0, 6.28); G.mists.push({ m, life: rnd(40, 55) | 0, max: 55, sz: rnd(.9, 1.3) * 1.5 * sc, tx: f.pos.x + Math.sin(an) * .22, tz: f.pos.z + Math.cos(an) * .22, vy: rnd(.03, .15), a0: rnd(.45, .65), follow: f, fx: f.pos.x, fy: f.pos.y, fz: f.pos.z });
      if (G.t % 8 === 0) G.parts.push(mkPart(f.pos.x, hy, f.pos.z, '#1a1a1e', rnd(-1, 1), rnd(.4, 1), rnd(-1, 1), 26, .06)); }
    if (P.holyWings) { const on = f.holyT > 0; P.holyWings.visible = on; if (on) P.holyWings.children.forEach(w => { w.rotation.y = w.userData.sx * (.35 + Math.sin(G.t * .18) * .2); w.rotation.z = Math.sin(G.t * .18) * .08 * w.userData.sx; }); }
    if (P.fairy) { const on = f.fairyT > 0; P.fairy.wings.visible = on; P.fairy.wand.visible = on || f.d.serang === 'jarak'; if (on) P.fairy.wings.children.forEach(w => { w.rotation.y = w.userData.sx * (.3 + Math.sin(G.t * .7) * .45); }); }
    if (f.frozenT > 0 && !f.out && !hidden) { if (!f.iceMesh) f.iceMesh = makeIceBlock(); f.iceMesh.visible = true; const gy = groundAt(f.pos.x, f.pos.z, f.pos.y + .3); f.iceMesh.position.set(f.pos.x, Math.max(f.pos.y, gy > -Infinity ? gy : f.pos.y), f.pos.z); f.iceMesh.rotation.y = f.yaw; const pk = Math.min(1, (TPL.beku.frames - f.frozenT) / 8); f.iceMesh.scale.set(1, .35 + .65 * pk, 1); } else if (f.iceMesh) f.iceMesh.visible = false;
    if (f.out || hidden) hideAtahiroFx(f);
    if (hidden) { f.blob.visible = false; if (f.shieldMesh) f.shieldMesh.visible = false; continue; }
    if (f.out) { f.blob.visible = false; if (f.shieldMesh) f.shieldMesh.visible = false; if (f.beamMesh) f.beamMesh.visible = false; if (f.rayFx) f.rayFx.visible = false; if (f.sheepMesh) f.sheepMesh.visible = false; if (f.doveRing) f.doveRing.visible = false; if (f.doveBuddies) f.doveBuddies.visible = false; if (f.auraRing) f.auraRing.visible = false; if (f.stoneMesh) f.stoneMesh.visible = false; if (f.pillar) f.pillar.visible = false; if (f.frontMesh) f.frontMesh.visible = false; continue; }
    P.root.position.copy(f.pos); P.root.rotation.y = f.yaw;
    const sc = scaleOf(f); P.root.scale.setScalar(sc);
    applyPose(P, poseFor(f)); glbSkin(P, f.d); if (P.whip) updateWhip(f, P);
    setSuper(P, f.superT > 0);
    if (f.superT > 0) P.aura.material.opacity = .18 + .08 * Math.sin(G.t * .3);
    P.cup.visible = !!(f.act && f.act.kind === 'jurus' && f.act.j.jenis === 'pulih');
    const em = f.flash > 0 ? (Math.round(0x66 * f.flash / 6) << 16 | Math.round(0x30 * f.flash / 6) << 8 | Math.round(0x30 * f.flash / 6)) : f.glowT > 0 ? 0xd8d8d8 : 0x000000; for (const m of P.mats) if (m.emissive && m !== P.tipMat) m.emissive.setHex(em);
    if (P.sprite) P.sprite.mat.color.setHex(em ? 0xff9a9a : 0xffffff);
    const gy = groundAt(f.pos.x, f.pos.z, f.pos.y + .1);
    if (gy > -Infinity) { f.blob.visible = true; f.blob.position.set(f.pos.x, gy + .02, f.pos.z); f.blob.scale.setScalar(clamp(1 - (f.pos.y - gy) / 8, .35, 1) * sc * (P.mount ? 2.3 : 1)); } else f.blob.visible = false;
    if (f.shieldT > 0 || f.guarding) {
      if (!f.shieldMesh) { f.shieldMesh = new THREE.Mesh(geo('shield', () => new THREE.SphereGeometry(1, 20, 14)), new THREE.MeshBasicMaterial({ color: '#9be7ff', transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(f.shieldMesh); }
      const tj = f.d.jurus.find(j => j.jenis === 'tameng');
      f.shieldMesh.material.color.set(f.shieldT > 0 && tj ? tj.warna : '#9be7ff');
      f.shieldMesh.visible = true; f.shieldMesh.position.set(f.pos.x, f.pos.y + 1.05 * sc, f.pos.z);
      f.shieldMesh.scale.setScalar(1.25 * sc * (f.guarding ? .6 + .4 * f.guardSt / 100 : 1));
    } else if (f.shieldMesh) f.shieldMesh.visible = false;
    atahiroFx(f, P, sc); aquaFx(f, P, sc);
    if (f.act && f.act.beam && !(f.act.j && (f.act.j.jenis === 'sinarfajar' || f.act.j.jenis === 'hentak' || f.act.j.jenis === 'ombak'))) {
      if (!f.beamMesh) { f.beamMesh = new THREE.Mesh(geo('beam', () => new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).rotateX(Math.PI / 2).translate(0, 0, .5)), new THREE.MeshBasicMaterial({ color: f.act.j.warna, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); scene.add(f.beamMesh); }
      f.beamMesh.visible = true; f.beamMesh.position.set(f.pos.x + Math.sin(f.yaw) * .5, f.pos.y + 1.2 * sc, f.pos.z + Math.cos(f.yaw) * .5); f.beamMesh.rotation.y = f.yaw;
      const holy = f.act.j && f.act.j.jenis === 'sinarsuci', w = (holy ? .36 : .28) * sc * (1 + Math.sin(G.t * 1.3) * .15); f.beamMesh.scale.set(w, w, (holy ? TPL.sinarsuci.length : TPL.sinar.length) * (holy ? sc : 1));
    } else if (f.beamMesh) f.beamMesh.visible = false;
  }
}
function cleanupFighterExtras() { if (!G) return; for (const f of G.fighters) { if (f.shieldMesh) scene.remove(f.shieldMesh); if (f.beamMesh) scene.remove(f.beamMesh); for (const k of ['rayFx', 'pillar', 'frontMesh', 'sheepMesh', 'doveRing', 'doveBuddies', 'auraRing', 'stoneMesh', 'hentakMark', 'waveMesh']) if (f[k]) scene.remove(f[k]); if (f.chargeOrb) fxGroup.remove(f.chargeOrb); if (f.casterGhosts) { for (const P2 of f.casterGhosts.values()) { scene.remove(P2.root); fxGroup.remove(P2.orb); } f.casterGhosts = null; } } }
function updateCamera() {
  const L = G.fighters.filter(f => !f.out), bb = STAGE.bounds;
  const c = new THREE.Vector3(); let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9, dist;
  const me = G.fighters[G.me];
  if (STAGE.follow && me && !me.out) { // map luas: kamera ikut jagoanmu, lawan terdekat ikut dibingkai
    let near = null, nd = 1e9; for (const o of L) { if (o === me || o.ko) continue; const d = o.pos.distanceTo(me.pos); if (d < nd) { nd = d; near = o; } }
    c.set(me.pos.x, clamp(me.pos.y, -2, 8), me.pos.z);
    if (near && nd < 9) c.lerp(new THREE.Vector3(near.pos.x, clamp(near.pos.y, -2, 8), near.pos.z), .35);
    dist = clamp(11 + (near && nd < 9 ? nd * .6 : 0), 11, 16) * (camera.aspect < 1.2 ? 1.3 : 1);
    c.x = clamp(c.x, bb.x1 + 2, bb.x2 - 2); c.z = clamp(c.z, bb.z1 + 1, bb.z2 - 1); c.y = clamp(c.y, 0, 6);
  } else {
    L.forEach(f => { c.x += f.pos.x; c.y += clamp(f.pos.y, -2, 6); c.z += f.pos.z; minX = Math.min(minX, f.pos.x); maxX = Math.max(maxX, f.pos.x); minZ = Math.min(minZ, f.pos.z); maxZ = Math.max(maxZ, f.pos.z); });
    if (L.length) c.divideScalar(L.length);
    c.x = clamp(c.x, bb.x1 + 3, bb.x2 - 3); c.z = clamp(c.z, bb.z1 + 1.5, bb.z2 - 2.5); c.y = clamp(c.y, 0, 3);
    const spread = Math.max((maxX - minX) / Math.min(camera.aspect, 1.9) * 1.25, (maxZ - minZ) * 1.1, 6);
    dist = clamp(5 + spread * 1.05, 9, 24) * (camera.aspect < 1.2 ? 1.35 : 1);
  }
  let tp = STAGE.follow ? new THREE.Vector3(c.x, c.y + dist * .82, c.z + dist * .78) : new THREE.Vector3(c.x * .8, c.y + dist * .55, c.z + dist * .95), tl = new THREE.Vector3(c.x, c.y + .9, c.z - .5);
  if (STAGE.side) { const sp = Math.max(maxX - minX, 8), dz = clamp(6 + sp / Math.min(camera.aspect, 2) * 1.15, 11, 22), cx = clamp(c.x, bb.x1 + 6, bb.x2 - 6), cy = clamp(c.y, 1, 4); tp = new THREE.Vector3(cx, cy + 2.6, dz); tl = new THREE.Vector3(cx, cy + 1.4, 0); } // Arena Rusuh: kamera dari samping
  if (!camState.init) { camState.pos.copy(tp); camState.look.copy(tl); camState.init = true; }
  camState.pos.lerp(tp, .06); camState.look.lerp(tl, .1);
  camera.position.copy(camState.pos);
  if (G.shake > .02) camera.position.add(new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(G.shake));
  camera.lookAt(camState.look);
}
let idleT = 0;
function renderWorld() {
  animateStage();
  if (G) { syncVisuals(); updateCamera(); if (window.__camFix) { camera.position.copy(window.__camFix.p); camera.lookAt(window.__camFix.l); } } // __camFix: kamera tetap untuk uji tampilan
  else { idleT += .002; camera.position.set(Math.sin(idleT) * 20, 9, Math.cos(idleT) * 20); camera.lookAt(0, 1, 0); }
  renderer.render(scene, camera);
}

/* ---- HUD 2D di atas 3D ---- */
const hud = $('#hud'), hc = hud.getContext('2d');
let HS = 1, HW = 960, HH = 540;
const SLOT_COL = ['#ffcc33', '#ff6b6b', '#6bc8ff', '#7dff9b', '#ff8af0', '#ffa94d', '#b18cff', '#4dd6c9', '#e8e8e8', '#c9e86b'];
const TEAM_COL = ['#ff5a5a', '#4aa8ff'], TEAM_NAMA = ['Merah', 'Biru'];
const colOf = f => G && G.teams ? TEAM_COL[f.team] || '#fff' : SLOT_COL[f.slot];
function rr2(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const _v = new THREE.Vector3();
function insideBadges(hc) { // penanda siapa yang ada di dalam Kopdes atau di kereta/kendaraan; kelihatan kedua tim selama kendaraannya kelihatan
  const vw = G.fighters[G.me], groups = new Map();
  for (const f of G.fighters) { if (f.out || f.ko) continue; const V = f.sucked && f.sucked.kopdes ? f.sucked : f.ride; if (!V || V.dead) continue; if (!groups.has(V)) groups.set(V, []); groups.get(V).push(f); }
  for (const [V, L] of groups) { const isK = !!V.kopdes, x = isK ? V.x : V.pos.x, z = isK ? V.z : V.pos.z, top = isK ? (V.solid ? V.solid.top : V.y + 2.45) : V.pos.y + 1.6, y = top + (isK ? 1.1 : V.train ? 1.3 : 2.9);
    const friendly = vw && L.some(o => o.team === vw.team); if (!friendly && !viewerSeesPoint(x, top + .3, z)) continue;
    const s = toScreen(x, y, z); if (!s.ok) continue; const R = 18, gap = 4, w = L.length * (R * 2 + gap) - gap; let cx = s.x - w / 2 + R;
    hc.fillStyle = 'rgba(20,12,40,.72)'; rr2(hc, s.x - w / 2 - 6, s.y - R - 6, w + 12, R * 2 + 12, 14); hc.fill();
    hc.beginPath(); hc.moveTo(s.x - 6, s.y + R + 6); hc.lineTo(s.x + 6, s.y + R + 6); hc.lineTo(s.x, s.y + R + 13); hc.fill();
    for (const o of L) { hc.save(); hc.beginPath(); hc.arc(cx, s.y, R - 2, 0, 7); hc.clip(); hc.fillStyle = '#3a2870'; hc.fillRect(cx - R, s.y - R, R * 2, R * 2); if (o.portrait) hc.drawImage(o.portrait, cx - R + 1, s.y - R + 1, R * 2 - 2, R * 2 - 2); hc.restore(); // gambar kepala jagoan
      hc.beginPath(); hc.arc(cx, s.y, R - 1, 0, 7); hc.lineWidth = 3; hc.strokeStyle = colOf(o); hc.stroke(); if (o.slot === G.me) { hc.beginPath(); hc.arc(cx, s.y, R + 1.5, 0, 7); hc.lineWidth = 1.5; hc.strokeStyle = '#ffffff'; hc.stroke(); } cx += R * 2 + gap; } } }
function toScreen(x, y, z) { _v.set(x, y, z).project(camera); return { x: (_v.x + 1) / 2 * HW, y: (1 - _v.y) / 2 * HH, ok: _v.z < 1 }; }
function drawHUD() {
  hc.setTransform(1, 0, 0, 1, 0, 0); hc.clearRect(0, 0, hud.width, hud.height);
  if (!G) return;
  const dpr = hud.width / VW; hc.setTransform(HS * dpr, 0, 0, HS * dpr, 0, 0);
  hc.textAlign = 'center';
  for (const f of G.fighters) {
    const vw = G.fighters[G.me]; if (f.out || f.ko || (f.sucked && f.sucked.kopdes) || (f.ride && f.ride.train && !f.ride.dead) || (f.invisT > 0 && f.team !== vw.team && !(vw.eyeT > 0)) || !viewerSees(f)) continue;
    const s = toScreen(f.pos.x, f.pos.y + (2.55 + mountY(f)) * scaleOf(f), f.pos.z); if (!s.ok) continue;
    if (vw.eyeT > 0 && f.team !== vw.team) { const bw = 46, fr = Math.max(0, f.hp) / f.maxHp; hc.fillStyle = 'rgba(20,10,40,.8)'; hc.fillRect(s.x - bw / 2, s.y - 24, bw, 7); hc.fillStyle = fr > .5 ? '#7dff9b' : fr > .25 ? '#ffd23f' : '#ff6b6b'; hc.fillRect(s.x - bw / 2 + 1, s.y - 23, (bw - 2) * fr, 5); if (f.invisT > 0) { hc.font = '800 12px "Baloo 2",system-ui'; hc.fillStyle = '#c9a8ff'; hc.fillText('👁 menghilang', s.x, s.y - 28); } }
    hc.fillStyle = colOf(f); hc.font = '800 14px "Baloo 2",system-ui';
    hc.fillText(f.slot === G.me ? 'KAMU' : f.dummy ? 'LATIHAN' : f.isPlayer ? (f.pname || f.d.nama).slice(0, 12) + (f.mic ? ' 🎤' : '') : 'KOM', s.x, s.y);
    hc.beginPath(); hc.moveTo(s.x - 5, s.y + 3); hc.lineTo(s.x + 5, s.y + 3); hc.lineTo(s.x, s.y + 9); hc.fill();
  }
  insideBadges(hc); mobaHud(hc);
  for (const p of G.pops) { const s = toScreen(p.p.x, p.p.y, p.p.z); if (!s.ok) continue; hc.globalAlpha = Math.min(1, p.life / 15); hc.font = '800 22px "Baloo 2",system-ui'; hc.lineWidth = 4; hc.strokeStyle = '#000'; hc.strokeText(p.text, s.x, s.y); hc.fillStyle = p.col; hc.fillText(p.text, s.x, s.y); }
  hc.globalAlpha = 1;
  if (G.domain) { hc.textAlign = 'center'; hc.font = '800 20px "Baloo 2",system-ui'; hc.lineWidth = 4; hc.strokeStyle = '#000'; const tx = '🏀 ' + G.domain.owner.d.pamungkas.nama + ' ' + Math.ceil(G.domain.t / 60); const dy = G.fighters.length > 4 ? 150 : 128; hc.strokeText(tx, HW / 2, dy); hc.fillStyle = '#ffb36b'; hc.fillText(tx, HW / 2, dy); }
  const n = G.fighters.length, w = Math.min(230, (HW - 100) / n - 8);
  if (n > 4) { // dua baris kotak kecil
    const per = Math.ceil(n / 2), cw = Math.min(170, (HW - 24) / per - 6);
    G.fighters.forEach((f, i) => {
      const row = i < per ? 0 : 1, col = row ? i - per : i, x = (HW - (per * (cw + 6) - 6)) / 2 + col * (cw + 6), y = 6 + row * 42;
      hc.globalAlpha = f.out ? .4 : 1; hc.fillStyle = 'rgba(20,10,40,.72)'; rr2(hc, x, y, cw, 38, 9); hc.fill(); hc.strokeStyle = colOf(f); hc.lineWidth = f.slot === G.me ? 3 : 1.5; hc.stroke();
      hc.save(); rr2(hc, x + 3, y + 3, 32, 32, 7); hc.clip(); hc.fillStyle = '#3a2870'; hc.fillRect(x + 3, y + 3, 32, 32); if (f.portrait) hc.drawImage(f.portrait, x + 3, y + 3, 32, 32); hc.restore();
      hc.fillStyle = '#fff'; hc.font = '800 11px "Baloo 2",system-ui'; hc.textAlign = 'left';
      hc.fillText((f.slot === G.me ? 'KAMU' : f.isPlayer && f.pname ? f.pname : f.d.nama).slice(0, 10) + (f.mic ? ' 🎤' : ''), x + 39, y + 13);
      const hw = cw - 44, hpR = clamp(f.hp / f.maxHp, 0, 1);
      hc.fillStyle = '#3b1020'; rr2(hc, x + 39, y + 17, hw, 7, 3); hc.fill(); hc.fillStyle = hpR > .5 ? '#57d98a' : hpR > .25 ? '#ffcc33' : '#ff5a5a'; if (hpR > 0) { rr2(hc, x + 39, y + 17, Math.max(5, hw * hpR), 7, 3); hc.fill(); }
      hc.fillStyle = f.maxMana ? '#4aa8ff' : f.energy >= 100 && !(f.ultCd > 0) ? '#ffcc33' : f.energy >= 100 ? '#9a8a5a' : '#d9a520'; if (f.energy > 0) { rr2(hc, x + 39, y + 27, Math.max(4, hw * .55 * f.energy / 100), 5, 2); hc.fill(); }
      hc.textAlign = 'right'; hc.font = '9px system-ui'; let hs = ''; if (f.lv) hs = 'Lv ' + f.lv; else if (G.kill) hs = '⚔️ ' + (f.kills || 0) + ' kill'; else for (let k = 0; k < Math.max(3, f.lives); k++) hs += k < f.lives ? '❤️' : '🖤'; hc.fillText(hs, x + cw - 3, y + 33);
    });
  } else G.fighters.forEach((f, i) => {
    let x = (HW - (n * (w + 8) - 8)) / 2 + i * (w + 8); if (n === 2) x = i === 0 ? 12 : HW - 12 - w;
    const y = 8; hc.globalAlpha = f.out ? .4 : 1;
    hc.fillStyle = 'rgba(20,10,40,.72)'; rr2(hc, x, y, w, 54, 12); hc.fill(); hc.strokeStyle = colOf(f); hc.lineWidth = 2; hc.stroke();
    hc.save(); rr2(hc, x + 4, y + 4, 46, 46, 10); hc.clip(); hc.fillStyle = '#3a2870'; hc.fillRect(x + 4, y + 4, 46, 46); if (f.portrait) hc.drawImage(f.portrait, x + 4, y + 4, 46, 46); hc.restore();
    hc.fillStyle = '#fff'; hc.font = '800 15px "Baloo 2",system-ui'; hc.textAlign = 'left'; hc.fillText((f.isPlayer && f.pname && f.slot !== G.me ? f.pname : f.d.nama + (f.alt ? ' ' + (i + 1) : '')).slice(0, 14) + (f.mic ? ' 🎤' : ''), x + 56, y + 18);
    const hw = w - 62, hpR = clamp(f.hp / f.maxHp, 0, 1);
    hc.fillStyle = '#3b1020'; rr2(hc, x + 56, y + 23, hw, 11, 5); hc.fill();
    hc.fillStyle = hpR > .5 ? '#57d98a' : hpR > .25 ? '#ffcc33' : '#ff5a5a'; if (hpR > 0) { rr2(hc, x + 56, y + 23, Math.max(8, hw * hpR), 11, 5); hc.fill(); }
    if (!f.dummy) { hc.textAlign = 'right'; hc.font = '13px system-ui'; let hs = ''; if (f.lv) hs = 'Lv ' + f.lv; else if (G.kill) hs = '⚔️ ' + (f.kills || 0) + ' kill'; else for (let k = 0; k < Math.max(3, f.lives); k++) hs += k < f.lives ? '❤️' : '🖤'; hc.fillText(hs, x + w - 6, y + 18); hc.textAlign = 'left'; }
    if (f.dummy) { if (f.dmgShowT > 0) { hc.fillStyle = '#ffcc33'; hc.font = '800 12px "Baloo 2"'; hc.fillText('kombo ' + Math.round(f.dmgShow * HPX), x + 56, y + 49); } }
    else { hc.fillStyle = '#2a1840'; rr2(hc, x + 56, y + 38, hw, 8, 4); hc.fill(); hc.fillStyle = f.maxMana ? '#4aa8ff' : f.energy >= 100 && !(f.ultCd > 0) ? (G.t >> 3) % 2 ? '#fff3b0' : '#ffcc33' : f.energy >= 100 ? '#9a8a5a' : '#d9a520'; if (f.energy > 0) { rr2(hc, x + 56, y + 38, Math.max(6, hw * f.energy / 100), 8, 4); hc.fill(); } }
  });
  hc.globalAlpha = 1;
  if (G.timer >= 0) {
    hc.textAlign = 'center'; hc.font = '800 30px "Baloo 2",system-ui'; hc.fillStyle = G.timer < 600 ? '#ff6b6b' : '#fff'; hc.lineWidth = 5; hc.strokeStyle = '#1d1238';
    const tx = n === 2 ? HW / 2 : (STAGE.follow ? HW / 2 : HW - 34), ty = n === 2 ? 46 : n > 4 ? 124 : (STAGE.follow ? 98 : 96); const tsec = Math.ceil(G.timer / 60), ttx = G.kill ? Math.floor(tsec / 60) + ':' + String(tsec % 60).padStart(2, '0') : tsec; hc.strokeText(ttx, tx, ty); hc.fillText(ttx, tx, ty);
  }
  if (STAGE.follow) { // peta kecil
    const bb = STAGE.bounds, mw = 140, mh = mw * (bb.z2 - bb.z1) / (bb.x2 - bb.x1), mx0 = HW - mw - 12, my0 = 70;
    const X = x => mx0 + (x - bb.x1) / (bb.x2 - bb.x1) * mw, Z = z => my0 + (z - bb.z1) / (bb.z2 - bb.z1) * mh;
    hc.globalAlpha = .85; hc.fillStyle = 'rgba(20,30,60,.55)'; rr2(hc, mx0 - 3, my0 - 3, mw + 6, mh + 6, 8); hc.fill();
    hc.fillStyle = 'rgba(255,255,255,.35)'; for (const s2 of SOLIDS.slice(1)) if (s2.kind !== 'tanah' && s2.kind !== 'markas' && !(s2.spot)) hc.fillRect(X(s2.x1), Z(s2.z1), Math.max(2, X(s2.x2) - X(s2.x1)), Math.max(2, Z(s2.z2) - Z(s2.z1)));
    hc.fillStyle = ENV && ENV.lake && ENV.lake.state === 'air' ? 'rgba(40,120,220,.6)' : 'rgba(140,210,255,.45)'; for (const r of STAGE.ice) hc.fillRect(X(r.x1), Z(r.z1), X(r.x2) - X(r.x1), Z(r.z2) - Z(r.z1));
    if (G.fog2 && G.fogMesh && G.fogMesh.visible) { const F2 = G.fog2, B2 = STAGE.bounds; hc.fillStyle = 'rgba(5,8,22,.6)'; for (let r = 0; r < F2.rows; r++) for (let c = 0; c < F2.cols; c++) if (F2.cur[r * F2.cols + c] > .5) { const x = B2.x1 + c * F2.C, z = B2.z1 + r * F2.C; hc.fillRect(X(x), Z(z), X(x + F2.C) - X(x) + .5, Z(z + F2.C) - Z(z) + .5); } } // kabut di peta kecil
    mobaMinimap(hc, X, Z);
    for (const f of G.fighters) { const inK = f.sucked && f.sucked.kopdes ? f.sucked : null, me0 = G.fighters[G.me]; // di dalam Kopdes: tetap muncul di peta kecil di posisi Kopdes, kelihatan selama Kopdes kelihatan
      if (f.out || f.ko || (f.invisT > 0 && f.team !== me0.team && !(me0.eyeT > 0)) || (inK ? !(f.team === me0.team || viewerSeesPoint(inK.x, (inK.solid ? inK.solid.top : inK.y + 2.45) + .3, inK.z)) : !viewerSees(f))) continue; hc.fillStyle = colOf(f); hc.beginPath(); hc.arc(X(f.pos.x), Z(f.pos.z), f.slot === G.me ? 5 : 4, 0, 7); hc.fill(); if (f.slot === G.me) { hc.strokeStyle = '#fff'; hc.lineWidth = 2; hc.stroke(); } }
    hc.globalAlpha = 1;
  }
  if (G.cutin) {
    const c = G.cutin, inK = Math.min(1, (120 - c.t) / 10), outK = Math.min(1, c.t / 12), bw = Math.min(520, HW * .86), bh = 64;
    const bx = (HW - bw) / 2 + (1 - inK) * (HW - (HW - bw) / 2), by = 70; // spanduk kecil di atas, permainan tetap jalan
    hc.save(); hc.globalAlpha = outK;
    hc.fillStyle = c.col; rr2(hc, bx, by, bw, bh, 16); hc.fill(); hc.lineWidth = 4; hc.strokeStyle = '#2a1640'; hc.stroke();
    if (c.img) { hc.save(); rr2(hc, bx + 6, by + 4, bh - 8, bh - 8, 12); hc.clip(); hc.drawImage(c.img, bx - 6, by - 10, bh + 20, bh + 20); hc.restore(); }
    hc.textAlign = 'left'; hc.font = '800 27px "Baloo 2",system-ui'; hc.lineWidth = 6; hc.strokeStyle = '#2a1640';
    const tx = bx + bh + 6; hc.strokeText(c.name.toUpperCase(), tx, by + 32); hc.fillStyle = '#fff'; hc.fillText(c.name.toUpperCase(), tx, by + 32);
    hc.font = '800 15px "Baloo 2",system-ui'; hc.fillStyle = '#2a1640'; hc.fillText(c.f.d.nama + ' pakai jurus pamungkas!', tx + 2, by + 52);
    hc.restore();
  }
  if (G.banner && G.banner.t > 0) {
    const b = G.banner, k = Math.min(1, (80 - b.t) / 8 + .3);
    hc.save(); hc.translate(HW / 2, HH / 2 - 10); hc.scale(k, k); hc.rotate(-.05);
    hc.font = '800 76px "Baloo 2",system-ui'; hc.textAlign = 'center'; hc.lineWidth = 10; hc.strokeStyle = '#3a1450'; hc.strokeText(b.text, 0, 0); hc.fillStyle = '#ffcc33'; hc.fillText(b.text, 0, 0); hc.restore();
  }
}

/* ================= FOTO KARAKTER (kartu, potret, pratinjau) ================= */
const thumbR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
thumbR.setPixelRatio(1); thumbR.setSize(256, 256);
const thumbScene = new THREE.Scene(); addLights(thumbScene);
const thumbCam = new THREE.PerspectiveCamera(30, 1, .1, 50);
let thumbSize = [256, 256];
function thumbSetSize(w, h) { if (thumbSize[0] !== w || thumbSize[1] !== h) { thumbR.setSize(w, h); thumbSize = [w, h]; } thumbCam.aspect = w / h; thumbCam.updateProjectionMatrix(); }
const HERO_POSE = { t: 0, armF: -.1, armB: -.3, spreadB: -.5, legF: .5, legB: -.6, face: 'serang', tilt: .15 };
let liveModels = [], liveKey = '';
function hideLive(h) { liveModels.forEach(m => m.P.root.visible = !h); }
function snapshotChar(d, alt, kind, pose) {
  const out = document.createElement('canvas'); out.width = out.height = 256;
  hideLive(true);
  const P = buildModel(d, { alt }); thumbScene.add(P.root);
  const up = P.seatY || 0; if (up && kind !== 'portrait') P.root.scale.setScalar(.56); // penunggang onta dikecilkan supaya muat di kartu
  thumbSetSize(256, 256);
  if (kind === 'portrait') { applyPose(P, { t: 0, armF: 1.4, armB: 1.4, legF: 0, legB: 0, face: 'normal' }); P.root.rotation.y = .35; thumbCam.position.set(0, 1.75 + up, 2.1); thumbCam.lookAt(0, 1.62 + up, 0); }
  else if (kind === 'hero') {
    applyPose(P, HERO_POSE); setSuper(P, true); P.root.rotation.y = .9; thumbCam.position.set(0, 1.25, 5.4); thumbCam.lookAt(0, 1.15, 0);
    const sig = d.jurus.find(j => j.bentuk === 'energi' || j.bentuk === 'gelap');
    if (sig) { initPGeoOnce(); const orb = projMesh(sig.bentuk, sig.warna, .38); fxGroup.remove(orb); orb.position.set(.55, 1.25, .45); thumbScene.add(orb); P.extra = orb; }
  }
  else { applyPose(P, pose || { t: 0, armF: 1.3, armB: 1.6, legF: .15, legB: -.15, face: 'normal' }); P.root.rotation.y = kind === 'foe' ? -.5 : .5; thumbCam.position.set(0, 1.25, 5.4); thumbCam.lookAt(0, 1.05, 0); }
  thumbR.render(thumbScene, thumbCam);
  out.getContext('2d').drawImage(thumbR.domElement, 0, 0, 256, 256);
  thumbScene.remove(P.root); if (P.extra) thumbScene.remove(P.extra); disposeModel(P);
  hideLive(false);
  return out;
}
function setLive(list) {
  const key = list.map(x => JSON.stringify(x.d) + x.x).join('|'); if (key === liveKey) return; liveKey = key;
  liveModels.forEach(m => { thumbScene.remove(m.P.root); disposeModel(m.P); });
  liveModels = list.map(x => { const P = buildModel(x.d, {}); P.root.position.x = x.x; P.root.rotation.y = x.yaw; thumbScene.add(P.root); return { P, ...x }; });
}
function renderLive(target, w, h, camPos, look, poseFn) {
  thumbSetSize(w, h); thumbCam.position.set(...camPos); thumbCam.lookAt(...look);
  const t = performance.now() / 16;
  liveModels.forEach((m, i) => { applyPose(m.P, poseFn(t, i)); if (m.d) glbSkin(m.P, m.d); });
  thumbR.render(thumbScene, thumbCam);
  const c = target.getContext('2d'); c.clearRect(0, 0, target.width, target.height); c.drawImage(thumbR.domElement, 0, 0, target.width, target.height);
}
let pgInit = false; function initPGeoOnce() { if (!pgInit) { initPGeo(); pgInit = true; } }

/* ================= KENDALI ================= */
const keys = new Set(), pressed = new Set();
const KEYMAPS = { // pilihan tombol laptop di menu, disimpan di perangkat masing-masing
  qwer: { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Space: 'jump', KeyD: 'jump', KeyA: 'atk', KeyS: 'guard', KeyQ: 's0', KeyW: 's1', KeyE: 's2', KeyR: 's3', KeyT: 'ult', Digit1: 'i0', Digit2: 'i1', Digit3: 'u0', Digit4: 'u1', Digit5: 'u2', Digit6: 'u3', Digit7: 'u4' }, // jalan pakai panah, jurus Q W E R
  wasd: { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'jump', KeyJ: 'atk', KeyK: 's0', KeyL: 's1', KeyI: 's2', KeyO: 's3', KeyU: 'guard', KeyP: 'ult', Digit1: 'i0', Digit2: 'i1', Digit3: 'u0', Digit4: 'u1', Digit5: 'u2', Digit6: 'u3', Digit7: 'u4' } // jalan pakai W A S D, jurus K L I O
};
let keyMode = localStorage.getItem('ag_keys') === 'wasd' ? 'wasd' : 'qwer', KEYMAP = KEYMAPS[keyMode];
const skillKeys = () => keyMode === 'wasd' ? 'KLIO' : 'QWER';
addEventListener('keydown', e => {
  if (e.code === 'Escape' && G && !G.over) { togglePause(); return; }
  if (e.code === 'KeyF' && G && G.cfg.online && !e.repeat) { toggleMic(); return; }
  const k = KEYMAP[e.code]; if (!k || !G || document.querySelector('.scr.on')) return;
  e.preventDefault(); if (!keys.has('k:' + k)) pressed.add(k); keys.add('k:' + k);
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) keys.delete('k:' + k); });
addEventListener('blur', () => keys.clear());
const held = k => { for (const v of keys) if (v.endsWith(':' + k)) return true; return false; };
const joy = { x: 0, y: 0, id: null };
function readHuman() {
  let mx = (held('right') ? 1 : 0) - (held('left') ? 1 : 0), mz = (held('down') ? 1 : 0) - (held('up') ? 1 : 0);
  if (joy.id !== null) { mx = joy.x; mz = joy.y; }
  return { mx, mz, jump: pressed.has('jump'), atk: pressed.has('atk'), atkHeld: held('atk'), s: [0, 1, 2, 3].map(i => pressed.has('s' + i)), sh: [0, 1, 2, 3].map(i => held('s' + i) ? 1 : 0), guard: held('guard'), ult: pressed.has('ult'), it: [pressed.has('i0'), pressed.has('i1')] };
}
function setupTouch() {
  $$('.tbUp').forEach(el => { el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); pressed.add('u' + el.dataset.i); }); el.addEventListener('contextmenu', e => e.preventDefault()); }); // tombol + jurus Perang Menara
  $$('.tb').forEach(el => {
    const k = el.dataset.k;
    el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); if (!keys.has('t' + e.pointerId + ':' + k)) pressed.add(k); keys.add('t' + e.pointerId + ':' + k); el.classList.add('dn'); });
    const up = e => { keys.delete('t' + e.pointerId + ':' + k); if (![...keys].some(v => v.endsWith(':' + k) && v[0] === 't')) el.classList.remove('dn'); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
    el.addEventListener('contextmenu', e => e.preventDefault());
  });
  const base = $('#joy'), knob = $('#joyK');
  const move = e => {
    const r = base.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2;
    let dx = (e.clientX - cx) / R, dy = (e.clientY - cy) / R; if (forceLand) [dx, dy] = [dy, -dx]; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    const dz = Math.hypot(dx, dy) < .18; joy.x = dz ? 0 : dx; joy.y = dz ? 0 : dy;
    knob.style.transform = `translate(${dx * R * .55}px,${dy * R * .55}px)`;
  };
  base.addEventListener('pointerdown', e => { e.preventDefault(); base.setPointerCapture(e.pointerId); joy.id = e.pointerId; move(e); });
  base.addEventListener('pointermove', e => { if (e.pointerId === joy.id) move(e); });
  const end = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; };
  base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end); base.addEventListener('lostpointercapture', end);
}
function setupTouchLabels(f) {
  { const ux = $('#tX'); if (ux) ux.innerHTML = G && G.rusuh ? '<span class="e">⚡</span>WUJUD SUPER' : '<span class="e">🌟</span>PAMUNGKAS'; } // Arena Rusuh: tombol pamungkas jadi Wujud Super
  for (let i = 0; i < 4; i++) {
    const el = $('#tS' + i), j = f.d.jurus[i]; el.style.display = j ? 'flex' : 'none'; el.textContent = ''; if (!j) continue;
    const e = document.createElement('span'); e.className = 'e'; e.textContent = j.ikon || (j.jenis === 'proyektil' ? BENTUK_IKON[j.bentuk] : JENIS_IKON[j.jenis]);
    const w = j.nama.split(' '), two = w.length > 1 && w[0].length <= 4 && w[1].length <= 6; // nama dua kata pendek (Air Bomb, Wind Shoot) tampil dua baris
    const l = document.createElement('span'); l.textContent = two ? w[0] + '\n' + w[1] : w[0].slice(0, 9); if (two) { l.style.whiteSpace = 'pre'; l.style.fontSize = '11px'; } el.append(e, l);
  }
  for (let i = 0; i < 4; i++) $('#tS' + i).classList.remove('pasif', 'on', 'lock');
  const ps = f.d.pasif, n = f.d.jurus.length; if (ps && n < 4) { // tombol pasif ikut tampil (tidak bisa ditekan, menyala saat aktif)
    const el = $('#tS' + n); el.style.display = 'flex'; el.classList.add('pasif');
    const e = document.createElement('span'); e.className = 'e'; e.textContent = PASIF_IKON[ps.jenis] || '✨';
    const l = document.createElement('span'); l.textContent = ps.nama.split(' ')[0].slice(0, 9); el.append(e, l); }
}
const PASIF_IKON = { bara: '🔥', arus: '🌀', aura_pulih: '💚', gayabebas: '💨' };
function pasifState(f) { const ps = f.d.pasif; if (!ps) return ''; if (ps.jenis === 'arus') return inWater(f) ? 'on' : ''; if (ps.jenis === 'aura_pulih') return auraLive(f) ? 'on' : 'lock'; if (ps.jenis === 'gayabebas') return f.flowT > 0 ? 'on' : ''; if (ps.jenis === 'bara') return f.inFire ? 'on' : ''; return 'on'; }
function layoutTouch() {
  const vw = VW, vh = VH, u = Math.min(vw, vh) / 100;
  const S = clamp(u * 16, 50, 80), sm = S * .82;
  const set = (id, x, y, s) => { const el = $(id); el.style.left = (x - s / 2) + 'px'; el.style.top = (y - s / 2) + 'px'; el.style.width = el.style.height = s + 'px'; };
  const J = S * 2.1; set('#joy', 18 + J / 2, vh - 18 - J / 2, J);
  const rx = vw - 14 - S * .62, ry = vh - 14 - S * .62;
  set('#tA', rx - S * .2, ry - S * .05, S * 1.15); set('#tU', rx - S * 1.5, ry + S * .12, S); { const tu = $('#tU'); if (tu) tu.style.visibility = G && G.units ? 'hidden' : ''; } // Perang Menara: tanpa tombol lompat
  set('#tS0', rx - S * .1, ry - S * 1.28, sm); set('#tS1', rx - S * 1.15, ry - S * 1.12, sm);
  set('#tS2', rx - S * 2.2, ry - S * .85, sm); set('#tS3', rx - S * 2.65, ry + S * .2, sm);
  set('#tG', rx - S * 3.55, ry + S * .25, sm * .85); set('#tX', rx - S * .6, ry - S * 2.35, sm);
  set('#tI0', rx - S * 1.8, ry - S * 2.35, sm * .78); set('#tI1', rx - S * 2.65, ry - S * 2.35, sm * .78); // 2 slot item di kanan, sebaris di kiri tombol pamungkas
}
function drawSkillBar() { // laptop: kotak jurus dengan sisa detik cooldown
  if (!G || isTouch || document.querySelector('.scr.on')) return;
  const f = G.fighters[G.me]; if (!f || f.out) return;
  { const W = 46, y0 = HH - W - 12; for (let k = 0; k < 2; k++) { const x = 16 + k * (W + 8), it = f.slots && f.slots[k]; // 2 slot item di kiri bawah (tombol 1 dan 2)
    hc.fillStyle = it ? 'rgba(0,0,0,.5)' : 'rgba(0,0,0,.25)'; hc.beginPath(); hc.roundRect ? hc.roundRect(x, y0, W, W, 10) : hc.rect(x, y0, W, W); hc.fill();
    hc.textAlign = 'center'; hc.font = '22px system-ui'; hc.globalAlpha = it ? 1 : .35; hc.fillText(it ? ITEM_IKON[it] : '＋', x + W / 2, y0 + 30); hc.globalAlpha = 1;
    hc.font = '800 12px "Baloo 2",system-ui'; hc.fillStyle = '#ffd84a'; hc.fillText(String(k + 1), x + 8, y0 + 13); } }
  const ps = f.d.pasif, n = f.d.jurus.length + (ps ? 1 : 0), W = 58, gap = 8, x0 = HW / 2 - (n * (W + gap) - gap) / 2, y0 = HH - W - 12;
  if (ps) { const x = x0 + (n - 1) * (W + gap), st = pasifState(f); // kotak pasif: menyala saat aktif, terkunci sebelum syaratnya terpenuhi
    hc.fillStyle = st === 'on' ? 'rgba(89,200,255,.38)' : 'rgba(0,0,0,.3)'; hc.beginPath(); hc.roundRect ? hc.roundRect(x, y0, W, W, 12) : hc.rect(x, y0, W, W); hc.fill();
    hc.setLineDash([5, 4]); hc.lineWidth = 2; hc.strokeStyle = st === 'on' ? '#9fe4ff' : 'rgba(255,255,255,.45)'; hc.stroke(); hc.setLineDash([]);
    hc.textAlign = 'center'; hc.font = '26px system-ui'; hc.globalAlpha = st === 'lock' ? .35 : 1; hc.fillText(PASIF_IKON[ps.jenis] || '✨', x + W / 2, y0 + 34); hc.globalAlpha = 1;
    if (st === 'lock') { hc.font = '16px system-ui'; hc.fillText('🔒', x + W - 12, y0 + 18); }
    hc.font = '800 11px "Baloo 2",system-ui'; hc.fillStyle = '#ffd84a'; hc.fillText('pasif', x + W / 2, y0 + W - 5); }
  f.d.jurus.forEach((j, i) => {
    const x = x0 + i * (W + gap), tot = (TPL[j.jenis] || {}).cd || 1, left = f.cd[i];
    hc.fillStyle = 'rgba(0,0,0,.45)'; hc.beginPath(); hc.roundRect ? hc.roundRect(x, y0, W, W, 12) : hc.rect(x, y0, W, W); hc.fill();
    hc.textAlign = 'center'; hc.font = '26px system-ui'; hc.globalAlpha = left > 0 ? .4 : 1;
    hc.fillText(j.ikon || (j.jenis === 'proyektil' ? BENTUK_IKON[j.bentuk] : JENIS_IKON[j.jenis]), x + W / 2, y0 + 34); hc.globalAlpha = 1;
    if (left > 0) {
      hc.fillStyle = 'rgba(0,0,0,.5)'; hc.beginPath(); hc.moveTo(x + W / 2, y0 + W / 2); hc.arc(x + W / 2, y0 + W / 2, W * .48, -Math.PI / 2, -Math.PI / 2 + left / tot * Math.PI * 2); hc.closePath(); hc.fill();
      hc.font = '800 22px "Baloo 2",system-ui'; hc.lineWidth = 4; hc.strokeStyle = '#000'; hc.fillStyle = '#fff';
      hc.strokeText(Math.ceil(left / 60), x + W / 2, y0 + 38); hc.fillText(Math.ceil(left / 60), x + W / 2, y0 + 38);
    }
    hc.font = '800 12px "Baloo 2",system-ui'; hc.fillStyle = '#ffd84a'; hc.fillText(skillKeys()[i], x + 9, y0 + 14);
  });
}
function updateTouchState() {
  if (!G) return; const f = G.fighters[G.me];
  for (let i = 0; i < 4; i++) {
    const el = $('#tS' + i), j = f.d.jurus[i], on = f.cd[i] > 0; el.classList.toggle('cd', on);
    if (!j) { if (el.classList.contains('pasif')) { const st = pasifState(f); el.classList.toggle('on', st === 'on'); el.classList.toggle('lock', st === 'lock'); el.dataset.s = st === 'lock' ? '🔒' : ''; } continue; } const tot = cdOf(j);
    el.style.setProperty('--cdp', on ? (f.cd[i] / tot * 360).toFixed(0) + 'deg' : '0deg'); el.dataset.s = on ? Math.ceil(f.cd[i] / 60) : '';
    if (f.sk) { const lk = !(f.sk[i] > 0); el.classList.toggle('locked', lk); if (lk) el.dataset.s = '🔒'; el.dataset.lv = f.sk[i] > 0 ? '●'.repeat(f.sk[i]) : ''; } else { el.classList.remove('locked'); el.dataset.lv = ''; }
  }
  for (let k = 0; k < 2; k++) { const el = $('#tI' + k), it = f.slots && f.slots[k], key = it || ''; if (el.dataset.it !== key) { el.dataset.it = key; el.innerHTML = ''; const e = document.createElement('span'); e.className = 'e'; e.textContent = it ? ITEM_IKON[it] : '＋'; const l = document.createElement('span'); l.textContent = it ? ({ tenis: 'Tenis', esteh: 'Es Teh', bolaair: 'Bola Air', jampasir: 'Jam Pasir', obat: 'Obat', perahu: 'Perahu' }[it] || ITEM_NM[it].split(' ')[0]) : 'kosong'; el.append(e, l); } el.classList.toggle('kosong', !it); }
  for (let i = 0; i < 5; i++) { const up = $('#tUp' + i), b = $(i === 4 ? '#tX' : '#tS' + i); if (!up || !b) continue; const ok = !!(f.sk && canUpSkill(f, i) && !f.ko); up.style.display = ok ? 'block' : 'none'; if (ok) { up.style.left = (parseFloat(b.style.left) + parseFloat(b.style.width) - 22) + 'px'; up.style.top = (parseFloat(b.style.top) - 10) + 'px'; } } // tombol + untuk buka atau naikkan jurus
  { const x = $('#tX'); if (f.sk) { x.classList.toggle('locked', !(f.ultLv > 0)); x.dataset.lv = f.ultLv > 0 ? '●'.repeat(f.ultLv) : ''; } else { x.classList.remove('locked'); x.dataset.lv = ''; } }
  const uOn = f.ultCd > 0, cp = f.copyT > 0, uRdy = f.maxMana ? f.ultLv > 0 && f.mana >= MOBA.mana.ult : f.energy >= 100; $('#tX').classList.toggle('rdy', (uRdy && !uOn) || cp); $('#tX').classList.toggle('cd', !cp && (!uRdy || uOn));
  $('#tX').style.setProperty('--cdp', uOn ? (f.ultCd / ultCdOf(f) * 360).toFixed(0) + 'deg' : '0deg'); $('#tX').dataset.s = cp ? Math.ceil(f.copyT / 60) : uOn ? Math.ceil(f.ultCd / 60) : '';
}
let isTouch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
addEventListener('touchstart', () => { if (!isTouch) { isTouch = true; refreshTouchVis(); } }, { passive: true });
function refreshTouchVis() { $('#touch').classList.toggle('on', !!(isTouch && G && !document.querySelector('.scr.on'))); }

/* ================= LAYAR ================= */
let rotOk = false;
let forceLand = false, VW = innerWidth, VH = innerHeight;
function resize() {
  // di HP, gameplay selalu menyamping: kalau HP dipegang tegak, tampilan game diputar 90 derajat
  const portrait = innerHeight > innerWidth, fl = !!(isTouch && portrait && G && !document.querySelector('.scr.on'));
  forceLand = fl; if (document.documentElement && document.documentElement.classList) document.documentElement.classList.toggle('forceLand', fl);
  const bs = document.body ? document.body.style : {}; if (fl) { bs.width = innerHeight + 'px'; bs.height = innerWidth + 'px'; bs.transform = `translateX(${innerWidth}px) rotate(90deg)`; } else { bs.width = bs.height = bs.transform = ''; }
  const vw = fl ? innerHeight : innerWidth, vh = fl ? innerWidth : innerHeight; VW = vw; VH = vh;
  renderer.setSize(vw, vh); camera.aspect = vw / vh; camera.fov = vw / vh < 1.2 ? 55 : 40; camera.updateProjectionMatrix();
  const dpr = Math.min(2, devicePixelRatio || 1);
  hud.width = Math.round(vw * dpr); hud.height = Math.round(vh * dpr); hud.style.width = vw + 'px'; hud.style.height = vh + 'px';
  HS = clamp(Math.min(vw / 960, vh / 540), .55, 1.6); HW = vw / HS; HH = vh / HS;
  layoutTouch();
  $('#rot').style.display = 'none';
}
addEventListener('resize', resize);
const resizeSoon = () => { resize(); setTimeout(resize, 150); setTimeout(resize, 500); }; // sebagian HP baru memberi ukuran layar yang benar sesaat setelah diputar
{ // kunci zoom: Safari di iPhone mengabaikan user-scalable=no, jadi cubit dan ketuk dua kali dicegah di sini
  const stop = e => { if (e.cancelable) e.preventDefault(); };
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, stop, { passive: false }));
  document.addEventListener('touchmove', e => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) stop(e); }, { passive: false });
  document.addEventListener('dblclick', stop, { passive: false });
  let lastEnd = 0; document.addEventListener('touchend', e => { const t = performance.now(), tg = e.target; if (t - lastEnd < 320 && !(tg && tg.closest && tg.closest('input,textarea,select,a,button,.btn,.card,.tb,#joy'))) stop(e); lastEnd = t; }, { passive: false });
  if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (visualViewport.scale > 1.01) { window.scrollTo(0, 0); } }); // kalau sempat ter-zoom, layar dikembalikan
  addEventListener('scroll', () => { if (window.scrollX || window.scrollY) window.scrollTo(0, 0); }, { passive: true }); // layar tidak ikut bergeser saat bilah alamat muncul/hilang
}
addEventListener('orientationchange', resizeSoon); if (window.screen && screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', resizeSoon); if (window.visualViewport) visualViewport.addEventListener('resize', resize);
$('#bRotOk').onclick = () => { rotOk = true; resize(); };
function showScreen(id) { $$('.scr').forEach(s => s.classList.toggle('on', s.id === id)); { const ov = $('#dawn'), sh = $('#shine'); if (ov && id) ov.style.opacity = '0'; if (sh && id) sh.style.opacity = '0'; } refreshTouchVis(); resize(); }
function togglePause() {
  if (!G || G.over) return;
  if (G.cfg.online) { const on = $('#sPause').classList.contains('on'); showScreen(on ? null : 'sPause'); $('#bRestart').style.display = 'none'; $('#bResume').textContent = '▶ Kembali ke game'; return; }
  $('#bRestart').style.display = ''; $('#bResume').textContent = '▶ Lanjut';
  paused = !paused; showScreen(paused ? 'sPause' : null);
}
function leaveMatch() { cleanupFighterExtras(); clearWorld(); G = null; $('#pauseBtn').style.display = 'none'; $('#micBtn').style.display = 'none'; }
$('#pauseBtn').onclick = togglePause;
$('#bResume').onclick = () => { paused = false; showScreen(null); };
$('#bQuitRoom') && ($('#bQuitRoom').onclick = () => { leaveMatch(); showRoom(); });
$('#bRestart').onclick = () => { paused = false; const cfg = G.cfg; cleanupFighterExtras(); startMatch(cfg); };
$('#bQuit').onclick = () => { paused = false; if (G && G.cfg.online) { netLeave(); return; } leaveMatch(); showScreen('sMenu'); };
$$('[data-go]').forEach(b => b.onclick = () => { if (b.dataset.go === 'sMenu') { if (NET.cli) { netLeave(); return; } leaveMatch(); } showScreen(b.dataset.go); });
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = 'none', ms); }
function tryFullscreen() {
  if (!isTouch) return; const el = document.documentElement;
  try { const r = (el.requestFullscreen || el.webkitRequestFullscreen || function () { }).call(el); if (r && r.then) r.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => { })).catch(() => { }); } catch (e) { }
}

/* ================= MENU ================= */
$('#bPlay').onclick = () => { buildSelect(); showScreen('sSelect'); };
$('#bMake').onclick = () => openCreator();
$('#bHelp').onclick = () => showScreen('sHelp');
function setMuteLabel() { $('#bMute').textContent = muted ? '🔇 Suara: mati' : '🔊 Suara: nyala'; }
$('#bMute').onclick = () => { muted = !muted; localStorage.setItem('ag_mute', muted ? '1' : '0'); setMuteLabel(); };
const KEY_HELP = {
  qwer: ['<b>Tombol panah</b>: jalan ke segala arah', '<b>Spasi</b> atau <b>D</b>: lompat (tekan lagi di udara = lompat dua kali)', '<b>A</b>: pukul &nbsp; <b>S</b> (tahan tombolnya): menangkis', '<b>Q W E R</b>: jurus 1 sampai 4 &nbsp; <b>T</b>: pamungkas'],
  wasd: ['<b>W A S D</b> atau <b>tombol panah</b>: jalan ke segala arah', '<b>Spasi</b>: lompat (tekan lagi di udara = lompat dua kali)', '<b>J</b>: pukul &nbsp; <b>U</b> (tahan tombolnya): menangkis', '<b>K L I O</b>: jurus 1 sampai 4 &nbsp; <b>P</b>: pamungkas']
};
function setKeysLabel() {
  $('#bKeys').textContent = keyMode === 'wasd' ? '⌨️ Tombol laptop: WASD + KLIO' : '⌨️ Tombol laptop: Panah + QWER';
  $('#helpKeys').innerHTML = [...KEY_HELP[keyMode], '<b>F</b>: nyalakan atau matikan mic (main online)', '<b>Esc</b>: jeda', '<small>Ganti susunan tombol lewat tombol ⌨️ di menu awal.</small>'].map(s => '<li>' + s + '</li>').join('');
}
$('#bKeys').onclick = () => { keyMode = keyMode === 'wasd' ? 'qwer' : 'wasd'; KEYMAP = KEYMAPS[keyMode]; keys.clear(); localStorage.setItem('ag_keys', keyMode); setKeysLabel(); toast(keyMode === 'wasd' ? 'Jalan pakai W A S D, jurus K L I O' : 'Jalan pakai panah, jurus Q W E R'); };
const COVER = [ // cover pembuka: semua jagoan bawaan dengan pose ekspresif (digambar beberapa kali saat menu dibuka, lalu diam supaya ringan)
  ['ruciken', -4.6, -1.3, { armF: -1.0, elbF: .6, armB: 1.4, face: 'senang', legF: .15, legB: -.15 }],
  ['sadara', -3.0, -1.3, { armF: -1.5, armB: -1.5, spreadF: .4, spreadB: .4, face: 'serang', legF: .2, legB: -.2 }],
  ['fatih', -1.35, -1.3, { armF: -1.2, elbF: 1.9, armB: 1.3, spreadB: .2, face: 'senang', legF: .2, legB: -.2 }],
  ['drwo', 0, -1.3, { armF: .85, armB: .85, elbF: 1.55, elbB: 1.05, spreadF: 1.12, spreadB: .88, face: 'senang', kneeF: .45, kneeB: .45, legF: .12, legB: -.12, bob: -.04, tilt: .05 }],
  ['robo-kardus', 1.35, -1.3, { armF: 0, armB: 0, spreadF: -.2, spreadB: -.2, face: 'serang', legF: .3, legB: -.3 }],
  ['kinan', 2.9, -1.3, { armF: .2, spreadF: 1.0, armB: 1.5, face: 'senang', legF: .25, legB: -.25 }],
  ['atahiro', 4.3, -1.6, { armF: -1.0, armB: 1.3, face: 'serang' }],
  ['kazuki', -3.35, .3, { armF: -1.55, armB: -1.35, spreadF: .25, spreadB: .25, legF: -.5, legB: .35, kneeF: .6, kneeB: .3, bob: .45, face: 'senang' }],
  ['lintang', -2.15, .3, { armF: .1, elbF: .1, armB: 1.6, face: 'serang', twist: -.25, legF: .4, legB: -.35, kneeF: .3 }],
  ['cyo', -.9, .5, { armF: -.15, elbF: .2, armB: 1.9, spreadB: -.3, legF: .5, legB: -.45, kneeF: .4, kneeB: .2, tilt: .2, twist: .3, face: 'serang' }],
  ['zynx-id', .9, .5, { armF: -1.45, elbF: .3, spreadF: .1, armB: .8, elbB: 1.0, spreadB: -.22, legF: .4, legB: -.4, kneeF: .3, kneeB: .3, face: 'serang', tilt: .06 }],
  ['bara', 2.15, .3, { armF: -1.4, elbF: .5, armB: 1.2, spreadB: .5, legF: .3, legB: -.3, face: 'serang', tilt: .1 }],
  ['aqua', 3.35, .3, { armF: -1.0, armB: -1.0, spreadF: .9, spreadB: .9, legF: .2, legB: -.2, face: 'senang' }]];
let coverN = 0, coverKey = '';
function drawMenuHero() {
  const list = allChars(), pick = COVER.map(([id, x, z, pose]) => ({ d: list.find(c => c.id === id), x, z, pose })).filter(c => c.d), key = pick.map(c => c.d.id).join();
  if (key !== coverKey) { coverKey = key; coverN = 0; liveKey = ''; }
  if (coverN > 90 || (coverN > 3 && coverN % 30)) { coverN++; return; } coverN++; // digambar ulang sebentar saat terbuka (tekstur dan model termuat), lalu diam
  setLive(pick.map(c => ({ d: c.d, x: c.x, yaw: -c.x * .07 })));
  liveModels.forEach((m, i) => { m.P.root.position.z = pick[i].z; m.P.root.position.y = pick[i].z < 0 ? .45 : 0; }); // barisan belakang berdiri lebih tinggi
  renderLive($('#menuHero'), 840, 400, [0, 2.2, 10.4], [0, 1.45, 0], (t, i) => ({ t: 0, face: 'normal', ...pick[i].pose }));
}

/* ================= PILIH JAGOAN ================= */
const SEL = { mine: 'cyo', foe: 'acak', mode: 'duel', diff: 1, stage: 'salju', killMin: 5 };
const cardCache = new Map();
function cardImg(d, foe) { const k = JSON.stringify(d) + foe; if (!cardCache.has(k)) cardCache.set(k, snapshotChar(d, null, foe ? 'foe' : 'card')); return cardCache.get(k); }
function cardFor(d, foe) {
  const el = document.createElement('div'); el.className = 'card' + (foe ? ' foe' : '');
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 160; cvs.getContext('2d').drawImage(cardImg(d, foe), 0, 0, 160, 160);
  const b = document.createElement('b'); b.textContent = d.nama;
  const s = document.createElement('small'); s.textContent = d.julukan || (d.pembuat ? 'buatan ' + d.pembuat : '');
  const tp = document.createElement('i'); tp.textContent = TIPE[tipeOf(d)].ikon; tp.title = 'Tipe ' + TIPE[tipeOf(d)].nama; tp.style.cssText = 'position:absolute;top:4px;left:6px;font-style:normal;font-size:13px'; el.style.position = 'relative'; // tanda tipe jagoan di pojok kartu
  el.append(cvs, b, s, tp); return el;
}
const MODE_NM = { duel: '1 lawan 1', rame: 'Rame-rame', tim: '2 lawan 2', latihan: 'Latihan', menara: 'Perang Menara 5 lawan 5', kill: 'Banyak-banyakan Kill', rusuh: 'Arena Rusuh' }, STAGE_NM = { rusuh: 'Panggung Rusuh', salju: 'Lembah Salju', gudang: 'Atap Gudang', hutan: 'Hutan Air Terjun', gurun: 'Padang Pasir', lembah: 'Lembah Tiga Jalur' }, DIFF_NM = ['Gampang', 'Sedang', 'Susah'];
function updateOptSum(list) { const el = $('#optSum'); if (!el) return; list = list || allChars();
  const parts = [MODE_NM[SEL.mode] || SEL.mode]; if (SEL.mode !== 'latihan') parts.push(SEL.mode === 'menara' ? STAGE_NM.lembah : SEL.mode === 'rusuh' ? STAGE_NM.rusuh : STAGE_NM[SEL.stage] || SEL.stage, DIFF_NM[SEL.diff] || '');
  if (SEL.mode === 'duel') { const f = list.find(c => c.id === SEL.foe); parts.push('Lawan: ' + (f ? f.nama : 'Acak')); }
  el.textContent = '⚙️ ' + parts.filter(Boolean).join(' · ') + ' (ketuk untuk ubah)'; }
function buildSelect() {
  const list = allChars(); if (!list.some(c => c.id === SEL.mine)) SEL.mine = list[0].id;
  const gm = $('#gMine'); gm.textContent = '';
  for (const d of oriSort(list)) {
    if (!ORI.includes(d.id) && !gm.querySelector('.stripSep')) gm.append(stripSep());
    const el = cardFor(d, false); if (d.id === SEL.mine) el.classList.add('sel');
    el.onclick = () => { SEL.mine = d.id; buildSelect(); };
    if (CUSTOM.some(c => c.id === d.id)) { const ed = document.createElement('span'); ed.className = 'del'; ed.textContent = '✏️'; ed.onclick = e => { e.stopPropagation(); openCreator(d); }; el.append(ed); }
    gm.append(el);
  }
  const gf = $('#gFoe'); gf.textContent = '';
  const acak = document.createElement('div'); acak.className = 'card foe' + (SEL.foe === 'acak' ? ' sel' : '');
  const ac = document.createElement('div'); ac.style.cssText = 'aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;font-size:54px'; ac.textContent = '🎲';
  const ab = document.createElement('b'); ab.textContent = 'Acak'; acak.append(ac, ab); acak.onclick = () => { SEL.foe = 'acak'; buildSelect(); }; gf.append(acak);
  for (const d of oriSort(list)) { if (!ORI.includes(d.id) && !gf.querySelector('.stripSep')) gf.append(stripSep()); const el = cardFor(d, true); if (d.id === SEL.foe) el.classList.add('sel'); el.onclick = () => { SEL.foe = d.id; buildSelect(); }; gf.append(el); }
  $('#foeBox').style.display = SEL.mode === 'duel' ? '' : 'none'; $('#diffBox').style.display = SEL.mode === 'latihan' ? 'none' : ''; $('#stageBox').style.display = SEL.mode === 'latihan' || SEL.mode === 'menara' || SEL.mode === 'rusuh' ? 'none' : ''; { const rb = $('#rusuhBox'); if (rb) rb.style.display = SEL.mode === 'rusuh' ? '' : 'none'; } { const mb = $('#menaraBox'); if (mb) mb.style.display = SEL.mode === 'menara' ? '' : 'none'; } { const kb = $('#killBox'); if (kb) kb.style.display = SEL.mode === 'kill' ? '' : 'none'; }
  const d = list.find(c => c.id === SEL.mine), box = $('#skillInfo'); box.textContent = ''; box.scrollTop = 0;
  { const hc = $('#heroC'); if (hc && hc.getContext) { const x = hc.getContext('2d'); x.clearRect(0, 0, 256, 256); x.drawImage(cardImg(d, false), 0, 0, 256, 256); }
    $('#heroName').textContent = TIPE[tipeOf(d)].ikon + ' ' + d.nama; $('#heroName').title = 'Tipe ' + TIPE[tipeOf(d)].nama; $('#heroSub').textContent = d.julukan || (d.pembuat ? 'buatan ' + d.pembuat : '');
    { const T = TIPE[tipeOf(d)]; $('#heroSub').textContent = T.ikon + ' Tipe ' + T.nama + (d.julukan ? ' · ' + d.julukan : ''); }
    const t = statsOf(d), sg = $('#heroStats'); sg.textContent = ''; for (const [ik, nm, v] of [['❤️', 'HP', t.hpShow], ['🛡️', 'Armor', t.armor + ' (' + String(t.armorPct).replace('.', ',') + '%)'], ['👟', 'Cepat', String(t.speed.toFixed(1)).replace('.', ',')], t.far ? ['🪄', 'Tembak', t.atkShow + '/dtk · ' + String(t.range).replace('.', ',') + ' m'] : ['👊', 'Serang', t.atkShow]]) { const sp = document.createElement('span'); sp.textContent = `${ik} ${nm} ${v}`; sg.append(sp); } }
  updateOptSum(list);
  if (d.cerita) { const p = document.createElement('p'); p.textContent = d.cerita; box.append(p); }
  const ul = document.createElement('ul');
  const li = (ik, nm, kt) => { const l = document.createElement('li'); const b = document.createElement('b'); b.textContent = ik + ' ' + nm; l.append(b, document.createTextNode(' — ' + kt)); ul.append(l); };
  { const T = TIPE[tipeOf(d)]; li(T.ikon, 'Tipe ' + T.nama, T.ket); }
  li('👊', d.pukulan + ' (A)', tipeOf(d) === 'buku' ? 'Pukulan biasa jarak jauh, otomatis ke lawan dalam jangkauan.' : tipeOf(d) === 'tameng' ? 'Pukulan biasa satu per satu, tanpa kombo. Di udara jadi tendangan.' : 'Pukulan biasa. Tekan beruntun untuk kombo tiga pukulan, di udara jadi tendangan.');
  d.jurus.forEach((j, i) => li(j.ikon || (j.jenis === 'proyektil' ? BENTUK_IKON[j.bentuk] : JENIS_IKON[j.jenis]), j.nama + ' (' + skillKeys()[i] + ')', (j.ket || JENIS_LABEL[j.jenis]) + ' Jeda ' + String(Math.round(cdOf(j) / 6) / 10).replace('.', ',') + ' detik.'));
  if (d.pasif) li('💚', d.pasif.nama + ' (pasif)', d.pasif.ket || 'Kemampuan pasif yang selalu aktif.');
  li('🌟', d.pamungkas.nama + ' (T)', d.pamungkas.ket || 'Jurus pamungkas, bisa dipakai kalau bar bintang penuh.');
  const how = document.createElement('p'); how.className = 'statHow'; const t0 = statsOf(d); how.textContent = `Armor ${t0.armor} poin mengurangi ${String(t0.armorPct).replace('.', ',')}% damage pukulan dan jurus (poin ÷ (poin + 120)). Darah dan damage memakai skala 1.000. Kecepatan dalam meter per detik. Serangan adalah damage satu kombo 3 pukulan.`;
  box.append(ul, how);
  { const sel = $('#gMine .card.sel'); if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
}
$$('#cMode .chip').forEach(b => b.onclick = () => { SEL.mode = b.dataset.v; $$('#cMode .chip').forEach(x => x.classList.toggle('on', x === b)); buildSelect(); });
$$('#cKillT .chip').forEach(b => b.onclick = () => { SEL.killMin = +b.dataset.v; $$('#cKillT .chip').forEach(x => x.classList.toggle('on', x === b)); buildSelect(); });
$$('#cDiff .chip').forEach(b => b.onclick = () => { SEL.diff = +b.dataset.v; $$('#cDiff .chip').forEach(x => x.classList.toggle('on', x === b)); updateOptSum(); });
$$('#cStage .chip').forEach(b => b.onclick = () => { SEL.stage = b.dataset.v; $$('#cStage .chip').forEach(x => x.classList.toggle('on', x === b)); updateOptSum(); });
$('#bFight').onclick = () => {
  const list = allChars(), mine = list.find(c => c.id === SEL.mine), others = list.filter(c => c.id !== mine.id);
  const pool = others.length ? others : [mine]; let foes;
  if (SEL.mode === 'latihan') foes = [list.find(c => c.id === 'robo-kardus') || pool[0]];
  else if (SEL.mode === 'duel') foes = [SEL.foe === 'acak' ? pick(pool) : list.find(c => c.id === SEL.foe)];
  else { const bag = []; foes = [...Array(SEL.mode === 'menara' ? 9 : SEL.mode === 'rusuh' ? 3 : SEL.stage === 'gurun' ? 9 : SEL.stage === 'hutan' ? 7 : 3)].map(() => { if (!bag.length) bag.push(...pool.slice().sort(() => Math.random() - .5)); return bag.pop(); }); }
  tryFullscreen(); startMatch({ mine, foes, mode: SEL.mode, diff: SEL.diff, killMin: SEL.killMin, stage: SEL.mode === 'latihan' ? 'gudang' : SEL.mode === 'menara' ? 'lembah' : SEL.mode === 'rusuh' ? 'rusuh' : SEL.stage });
};

/* ================= HASIL ================= */
function showResult(netSlot) {
  const w = netSlot != null ? G.fighters[netSlot] : G.winner, me = G.fighters[G.me];
  const title = G.teams ? (w.team === me.team ? 'TIMMU MENANG!' : 'TIM ' + TEAM_NAMA[w.team].toUpperCase() + ' MENANG') : (w === me ? 'KAMU MENANG!' : w.d.nama.toUpperCase() + ' MENANG');
  if (G.net === 'host') netResult(w.slot);
  $('#winT').textContent = title;
  $('#winQ').textContent = G.kill ? G.fighters.slice().sort((a, b) => (b.kills || 0) - (a.kills || 0) || (a.deaths || 0) - (b.deaths || 0)).slice(0, 5).map((f, i) => (i + 1) + '. ' + f.d.nama + ' ' + (f.kills || 0) + ' kill').join('  ·  ') : '"' + w.d.kataMenang + '"';
  const img = snapshotChar(w.d, w.alt, 'card', { t: 0, armF: -Math.PI / 2 - .2, armB: -2.6, legF: .1, legB: -.1, face: 'senang' });
  const c = $('#winC').getContext('2d'); c.clearRect(0, 0, 360, 300); c.drawImage(img, 30, 0, 300, 300);
  $('#pauseBtn').style.display = 'none'; $('#micBtn').style.display = 'none';
  const on = !!G.cfg.online; $('#bAgain').style.display = !on || G.net === 'host' ? '' : 'none'; $('#againWait').style.display = on && G.net !== 'host' ? '' : 'none';
  $('#bReselect').textContent = on ? '👥 Kembali ke ruang' : '👥 Ganti jagoan';
  showScreen('sResult');
}
$('#bAgain').onclick = () => { if (G && G.cfg.online) { netBackToLobby(); return; } const cfg = G.cfg; cleanupFighterExtras(); startMatch(cfg); };
$('#bReselect').onclick = () => { if (G && G.cfg.online) { leaveMatch(); showRoom(); return; } leaveMatch(); buildSelect(); showScreen('sSelect'); };

/* ================= BIKIN KARAKTER ================= */
let editing = null;
const JENIS_OPTS = Object.keys(TPL);
function buildJurusRows(js) {
  const box = $('#fJurus'); box.textContent = '';
  for (let i = 0; i < 4; i++) {
    const j = js[i] || { nama: '', jenis: ['proyektil', 'terjang', 'roket', 'pulih'][i], bentuk: 'bola', warna: '#ffffff' };
    const row = document.createElement('div'); row.className = 'jr';
    row.innerHTML = `<div><label>Jurus ${i + 1} (${skillKeys()[i]})</label><input type="text" maxlength="22" class="jn" placeholder="nama jurus"></div>
      <div><label>Jenis</label><select class="jj">${JENIS_OPTS.map(k => `<option value="${k}">${JENIS_IKON[k]} ${JENIS_LABEL[k]}</option>`).join('')}</select></div>
      <div><label>Bentuk lemparan</label><select class="jb">${BENTUK.map(k => `<option value="${k}">${BENTUK_IKON[k]} ${k}</option>`).join('')}</select></div>
      <div><label>Warna</label><input type="color" class="jw"></div>`;
    row.querySelector('.jn').value = j.nama; row.querySelector('.jj').value = j.jenis; row.querySelector('.jb').value = j.bentuk || 'bola'; row.querySelector('.jw').value = j.warna || '#ffffff';
    row.dataset.ket = j.ket || ''; row.dataset.ikon = j.ikon || ''; row.dataset.lengkung = j.lengkung ? '1' : '';
    const syncB = () => row.querySelector('.jb').disabled = row.querySelector('.jj').value !== 'proyektil';
    row.querySelector('.jj').addEventListener('change', syncB); syncB(); box.append(row);
  }
}
function fillForm(d) {
  const t = d.tampilan;
  $('#fNama').value = d.nama === 'Tanpa Nama' ? '' : d.nama; $('#fJul').value = d.julukan; $('#fBy').value = d.pembuat; $('#fWin').value = d.kataMenang;
  $('#fKepala').value = t.kepala; $('#fRambut').value = t.rambut; $('#fBaju').value = t.baju; $('#fLengan').value = t.lengan; $('#fCelana').value = t.celana; $('#fBadan').value = t.badan; $('#fSenyum').value = t.senyum; $('#fKaosKakiOn').checked = !!t.kaosKaki; $('#fKaosKaki').value = t.kaosKaki || '#b9d98a'; $('#fMotif').value = t.motif; $('#fSepatu').value = t.sepatu; $('#fUban').value = t.uban; $('#vUban').textContent = t.uban + '%'; $('#fWDalam').value = t.warnaDalam;
  $('#fKulit').value = t.kulit; $('#fWRambut').value = t.warnaRambut; $('#fWBaju').value = t.warnaBaju; $('#fWMotif').value = t.warnaMotif; $('#fWCelana').value = t.warnaCelana; $('#fWSepatu').value = t.warnaSepatu;
  $$('#fAks .chip').forEach(b => b.classList.toggle('on', t.aksesori.includes(b.dataset.v)));
  for (const k of ['cepat', 'kuat', 'lompat', 'tahan']) $('#f' + k[0].toUpperCase() + k.slice(1)).value = d.status[k];
  $('#fPukul').value = d.pukulan; if ($('#fTipe')) $('#fTipe').value = tipeOf(d); buildJurusRows(d.jurus);
  $('#fUNama').value = d.pamungkas.nama; $('#fUJenis').value = d.pamungkas.jenis; $('#fUHujan').value = d.pamungkas.hujan || 'bintang'; $('#fUWarna').value = d.pamungkas.warna;
  $('#fCode').value = ''; updatePts();
}
function readForm() {
  return sanitize({
    id: editing ? editing.id : undefined, nama: $('#fNama').value, julukan: $('#fJul').value, pembuat: $('#fBy').value, kataMenang: $('#fWin').value,
    cerita: editing ? editing.cerita : '', pukulan: $('#fPukul').value, tipe: ($('#fTipe') || {}).value,
    tampilan: { kepala: $('#fKepala').value, rambut: $('#fRambut').value, baju: $('#fBaju').value, lengan: $('#fLengan').value, celana: $('#fCelana').value, badan: $('#fBadan').value, senyum: $('#fSenyum').value, kaosKaki: $('#fKaosKakiOn').checked ? $('#fKaosKaki').value : '', sepatu: $('#fSepatu').value, uban: +$('#fUban').value, warnaDalam: $('#fWDalam').value, motif: $('#fMotif').value, kulit: $('#fKulit').value, warnaRambut: $('#fWRambut').value, warnaBaju: $('#fWBaju').value, warnaMotif: $('#fWMotif').value, warnaCelana: $('#fWCelana').value, warnaSepatu: $('#fWSepatu').value, aksesori: $$('#fAks .chip.on').map(b => b.dataset.v) },
    status: { cepat: +$('#fCepat').value, kuat: +$('#fKuat').value, lompat: +$('#fLompat').value, tahan: +$('#fTahan').value },
    jurus: $$('#fJurus .jr').map(r => ({ nama: r.querySelector('.jn').value || JENIS_LABEL[r.querySelector('.jj').value], jenis: r.querySelector('.jj').value, bentuk: r.querySelector('.jb').value, warna: r.querySelector('.jw').value, ket: r.dataset.ket, ikon: r.dataset.ikon, lengkung: !!r.dataset.lengkung })),
    pamungkas: { nama: $('#fUNama').value, jenis: $('#fUJenis').value, hujan: $('#fUJenis').value === 'ledakan_besar' ? '' : $('#fUHujan').value, warna: $('#fUWarna').value, ket: editing ? editing.pamungkas.ket : '' }
  });
}
function updatePts() {
  let tot = 0; for (const k of ['Cepat', 'Kuat', 'Lompat', 'Tahan']) { const v = +$('#f' + k).value; tot += v; $('#v' + k).textContent = v; }
  { const sn = $('#fStatNum'); if (sn) sn.textContent = statsText({ status: { cepat: +$('#fCepat').value, kuat: +$('#fKuat').value, lompat: +$('#fLompat').value, tahan: +$('#fTahan').value } }); }
  const left = MAX_POIN - tot; $('#ptsLeft').textContent = left >= 0 ? `(sisa poin: ${left})` : `(kelebihan ${-left} poin, kurangi ya)`; $('#ptsLeft').style.color = left >= 0 ? '' : '#ff6b6b';
  return left;
}
['Cepat', 'Kuat', 'Lompat', 'Tahan'].forEach(k => $('#f' + k).addEventListener('input', updatePts));
$('#fUban').addEventListener('input', () => $('#vUban').textContent = $('#fUban').value + '%');
$$('#fAks .chip').forEach(b => b.onclick = () => { if (!b.classList.contains('on') && $$('#fAks .chip.on').length >= 3) { toast('Maksimal 3 aksesori'); return; } b.classList.toggle('on'); });
$('#fUHujan').innerHTML = BENTUK.map(k => `<option value="${k}">${BENTUK_IKON[k]} ${k}</option>`).join('');
function openCreator(d) {
  editing = d || null;
  fillForm(d || sanitize({ nama: '', status: { cepat: 3, kuat: 3, lompat: 3, tahan: 3 }, tampilan: { rambut: 'kuncir', baju: 'kaos', motif: 'bintang', warnaBaju: '#ff6fb1', warnaMotif: '#ffffff', kulit: '#e0ac7e', warnaRambut: '#2a1d14', warnaCelana: '#334155', warnaSepatu: '#ffffff', aksesori: [] }, jurus: [{ jenis: 'proyektil', bentuk: 'bintang', warna: '#ffd23f', nama: '' }, { jenis: 'terjang', warna: '#8fd3ff', nama: '' }, { jenis: 'roket', warna: '#ff6fb1', nama: '' }, { jenis: 'tameng', warna: '#9be7ff', nama: '' }], pamungkas: { nama: '', jenis: 'hujan', hujan: 'bintang', warna: '#ffcc33' } }));
  showScreen('sMake');
}
function saveFromForm() {
  if (updatePts() < 0) { toast('Poin kekuatan kelebihan. Totalnya maksimal ' + MAX_POIN + '.'); return null; }
  if (!$('#fNama').value.trim()) { toast('Kasih nama dulu ya'); $('#fNama').focus(); return null; }
  const d = readForm(); if (ROSTER.some(r => r.id === d.id)) d.id = 'k-' + Date.now().toString(36);
  addCustom(d); editing = d; toast(d.nama + ' disimpan di HP ini'); return d;
}
$('#bSave').onclick = () => saveFromForm();
$('#bSavePlay').onclick = () => { const d = saveFromForm(); if (d) { SEL.mine = d.id; buildSelect(); showScreen('sSelect'); } };
$('#bShare').onclick = async () => {
  if (!$('#fNama').value.trim()) { toast('Kasih nama dulu ya'); return; }
  const link = shareLink(readForm()); $('#fCode').value = link;
  try { await navigator.clipboard.writeText(link); toast('Link disalin. Tempel di WA ya!'); } catch (e) { $('#fCode').select(); toast('Salin link di kotak kode ya'); }
};
$('#bImport').onclick = () => { try { const d = decodeChar($('#fCode').value); editing = null; fillForm(d); toast('Kode terbaca: ' + d.nama + '. Tekan Simpan.'); } catch (e) { toast('Kode tidak terbaca. Pastikan disalin lengkap.'); } };
let pvT = 0;
function drawPreview() {
  if (!$('#sMake').classList.contains('on')) return;
  if (++pvT % 2) return;
  let d; try { d = readForm(); } catch (e) { return; }
  setLive([{ d, x: 0, yaw: .45 }]);
  renderLive($('#pvC'), 300, 300, [0, 1.3, 5.6], [0, 1.05, 0], t => {
    const ph = (t / 90 | 0) % 3;
    return ph === 0 ? { t, armF: Math.PI / 2 - .15 + Math.sin(t * .08) * .08, armB: Math.PI / 2 - .15, legF: 0, legB: 0, face: 'normal' }
      : ph === 1 ? { t, armF: 0, armB: 1.9, legF: .3, legB: -.3, face: 'serang', tilt: .12 } : { t, armF: -Math.PI / 2 - .2, armB: -2.5, legF: 0, legB: 0, face: 'senang', bob: Math.abs(Math.sin(t * .15)) * .2 };
  });
  $('#pvName').textContent = d.nama + (d.julukan ? ' — ' + d.julukan : '');
}

/* ================= MAIN ONLINE (sampai 10 HP) =================
   Ruang & sambungan awal lewat server MQTT umum (sama seperti Expression Puzzle).
   Data game dan suara mic lewat WebRTC langsung antar-HP. Tuan rumah menjalankan pertandingan,
   HP lain mengirim tombol dan menampilkan keadaan dari tuan rumah. Kalau sambungan langsung gagal,
   data game lewat server MQTT (lebih lambat), suara tidak tersedia. */
const NET = { cli: null, code: '', base: '', host: false, lobby: null, peers: new Map(), inputs: new Map(), relayIds: new Set(), relay: false,
  cnt: {}, lastSnap: null, snapAt: 0, micStream: null, micOn: false, hear: true, teamOnly: false, matchN: 0, timers: [], lastLobbyAt: 0, myChar: null };
const NET_PREFIX = 'arenagelud-cyo/v1/';
const ALPH = 'ACDEFHJKLMNPQRTUVWXY3479';
const BROKERS = [{ u: 'wss://public.cloud.shiftr.io:443', user: 'public', pass: 'public' }, { u: 'wss://broker.emqx.io:8084/mqtt' }, { u: 'wss://broker.hivemq.com:8884/mqtt' }];
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const ME = { id: localStorage.getItem('ag_id') || rid(10), name: localStorage.getItem('ag_name') || '' };
localStorage.setItem('ag_id', ME.id);
function loadMqtt() { return window.mqtt ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement('script'); s.src = '../expression-puzzle/mqtt.min.js'; s.onload = res; s.onerror = rej; document.head.append(s); }); }
function mqConnect(b) {
  return new Promise((res, rej) => {
    let done = false; const o = { clientId: 'ag_' + rid(12), keepalive: 30, reconnectPeriod: 2500, connectTimeout: 6000, clean: true }; if (b.user) { o.username = b.user; o.password = b.pass; }
    const c = window.mqtt.connect(b.u, o); const to = setTimeout(() => { if (!done) { done = true; c.end(true); rej(new Error('timeout')); } }, 7000);
    c.once('connect', () => { if (done) return; done = true; clearTimeout(to); res(c); }); c.on('error', () => { });
  });
}
const brokerFor = c => ALPH.indexOf(c[0]) % BROKERS.length;
function makeCode(bi) { for (; ;) { const c = Array.from({ length: 4 }, () => ALPH[Math.floor(Math.random() * ALPH.length)]).join(''); if (brokerFor(c) === bi) return c; } }
const mqPub = (topic, obj, opt = { qos: 0 }) => NET.cli && NET.cli.connected && NET.cli.publish(NET.base + topic, typeof obj === 'string' ? obj : JSON.stringify(obj), opt);
const toHost = o => { if (NET.host) onHostMsg(o); else mqPub('/c', o, { qos: 1 }); };
function netMsg(m) { const b = $('#netMsg'); if (b) { b.textContent = m || ''; b.style.display = m ? '' : 'none'; } }
function myCharData() { const list = allChars(); if (NET.myCharObj && NET.myCharObj.id === NET.myChar) return NET.myCharObj; return NET.myChar && list.find(c => c.id === NET.myChar) || list.find(c => c.id === SEL.mine) || list[0]; }
function takenBy(L, id, exceptId) { return L.players.find(p => p.id !== exceptId && p.char && p.char.id === id); }
function variantChar(base, owner, pid) { // jagoan dengan warna baru kalau semua jagoan sudah dipakai
  const d = JSON.parse(JSON.stringify(base)), hue = () => '#' + [0, 0, 0].map(() => (60 + Math.random() * 170 | 0).toString(16).padStart(2, '0')).join('');
  d.id = 'acak-' + pid.slice(0, 10); d.nama = ('Jagoan ' + owner).slice(0, 22); d.julukan = 'Kembaran ' + base.nama;
  d.tampilan.warnaBaju = hue(); d.tampilan.warnaMotif = hue(); d.tampilan.warnaCelana = hue(); d.tampilan.warnaRambut = hue();
  return sanitize(d);
}
function freeCharFor(L, pid, owner) { const free = allChars().filter(c => !takenBy(L, c.id, pid)); return free.length ? free[0] : variantChar(pick(allChars()), owner, pid); }

function wireMq() {
  const c = NET.cli;
  c.on('message', (t, buf) => {
    const s = buf.toString(), sub = t.slice(NET.base.length);
    if (sub === '/l') { if (!s) { if (!NET.host) roomClosed(); return; } let m; try { m = JSON.parse(s); } catch (e) { return; } onLobby(m); }
    else if (sub === '/c' && NET.host) { let m; try { m = JSON.parse(s); } catch (e) { return; } onHostMsg(m); }
    else if (sub === '/sig/' + ME.id) { let m; try { m = JSON.parse(s); } catch (e) { return; } onSignal(m); }
    else if (sub === '/s' && !NET.host && NET.relay) { let m; try { m = JSON.parse(s); } catch (e) { return; } onSnap(m); }
  });
  c.on('offline', () => netMsg('Koneksi putus, mencoba menyambung lagi…'));
  c.on('connect', () => { netMsg(''); subAll(); if (NET.host) pubLobby(); else hello(); });
}
function subAll() { const c = NET.cli; c.subscribe(NET.base + '/l', { qos: 1 }); c.subscribe(NET.base + '/sig/' + ME.id, { qos: 1 }); if (NET.host) c.subscribe(NET.base + '/c', { qos: 1 }); if (NET.relay) c.subscribe(NET.base + '/s', { qos: 0 }); }
function hello() { const d = myCharData(); toHost({ k: 'hi', id: ME.id, name: ME.name, char: d, mic: NET.micOn }); }
function saveName() { const n = ($('#onName').value || '').trim().slice(0, 16); if (!n) { netMsg('Isi nama dulu ya.'); $('#onName').focus(); return false; } ME.name = n; localStorage.setItem('ag_name', n); return true; }
async function createRoom() {
  if (!saveName()) return; netMsg('Menyiapkan ruang…');
  try { await loadMqtt(); } catch (e) { netMsg('Gagal memuat alat sambungan. Cek internet.'); return; }
  let bi = -1; for (let i = 0; i < BROKERS.length; i++) { try { NET.cli = await mqConnect(BROKERS[i]); bi = i; break; } catch (e) { } }
  if (!NET.cli) { netMsg('Tidak bisa tersambung ke server permainan. Cek internet lalu coba lagi.'); return; }
  NET.code = makeCode(bi); NET.base = NET_PREFIX + NET.code; NET.host = true;
  NET.lobby = { v: 1, host: ME.id, seq: 0, phase: 'lobby', stage: 'gurun', mode: 'bebas', cpus: [], diff: 1, players: [{ id: ME.id, name: ME.name, char: myCharData(), team: 0, mic: false, seen: Date.now() }], match: null, result: null };
  wireMq(); subAll(); pubLobby(); setRoomURL();
  NET.timers.push(setInterval(() => pubLobby(true), 8000), setInterval(hostLiveness, 4000));
  netMsg(''); showRoom();
}
async function joinRoom(code) {
  code = (code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 4 || [...code].some(ch => !ALPH.includes(ch))) { netMsg('Kode ruang 4 huruf/angka, misal ACDE.'); return; }
  if (!saveName()) return; netMsg('Menyambung ke ruang ' + code + '…');
  try { await loadMqtt(); NET.cli = await mqConnect(BROKERS[brokerFor(code)]); } catch (e) { NET.cli = null; }
  if (!NET.cli) { netMsg('Tidak bisa tersambung ke server permainan. Cek internet lalu coba lagi.'); return; }
  NET.code = code; NET.base = NET_PREFIX + code; NET.host = false;
  wireMq(); subAll(); hello(); setRoomURL(); NET.lastLobbyAt = Date.now();
  NET.timers.push(setInterval(hello, 8000), setInterval(() => { if (Date.now() - NET.lastLobbyAt > 25000) netMsg(NET.lobby ? 'Tuan rumah terputus. Tunggu sebentar, atau keluar.' : 'Ruang ' + code + ' belum ada atau sudah tutup. Cek lagi kodenya.'); }, 3000));
  netMsg(''); showRoom();
}
function setRoomURL() { const u = new URL(location.href); u.search = ''; u.searchParams.set('room', NET.code); history.replaceState(null, '', u); }
function roomLink() { return location.origin + location.pathname.replace(/index\.html$/, '') + '?room=' + NET.code; }
function roomClosed() { toast('Ruang ditutup tuan rumah.', 3500); netLeave(true); }
function netLeave(silent) {
  if (NET.cli) {
    try { if (NET.host) NET.cli.publish(NET.base + '/l', '', { qos: 1, retain: true }); else NET.cli.publish(NET.base + '/c', JSON.stringify({ k: 'bye', id: ME.id }), { qos: 1 }); } catch (e) { }
    const c = NET.cli; setTimeout(() => { try { c.end(true); } catch (e) { } }, 800);
  }
  NET.timers.forEach(clearInterval); NET.timers = [];
  for (const p of NET.peers.values()) closePeer(p);
  NET.peers.clear(); NET.inputs.clear(); NET.relayIds.clear(); NET.cli = null; NET.lobby = null; NET.host = false; NET.relay = false; NET.code = '';
  if (NET.micStream) { NET.micStream.getTracks().forEach(t => t.stop()); NET.micStream = null; NET.micOn = false; }
  history.replaceState(null, '', location.pathname);
  if (G && G.cfg.online) leaveMatch();
  showScreen('sMenu');
}

/* ---- tuan rumah: data ruang ---- */
function pubLobby(beat) {
  const L = NET.lobby; if (!beat) L.seq++;
  mqPub('/l', L, { qos: 1, retain: true });
  onLobby(JSON.parse(JSON.stringify(L)));
}
function hostLiveness() {
  const L = NET.lobby, now = Date.now(); let ch = false;
  L.players = L.players.filter(p => { if (p.id === ME.id) { p.seen = now; return true; } if (now - p.seen > 25000) { ch = true; dropPlayer(p.id); return false; } return true; });
  if (ch) pubLobby();
}
function dropPlayer(id) { const p = NET.peers.get(id); if (p) { closePeer(p); NET.peers.delete(id); } if (G && G.net === 'host') for (const f of G.fighters) if (f.remote === id) { f.remote = null; f.ai = 'cpu'; f.isPlayer = false; } }
function onHostMsg(m) {
  if (!m || typeof m.id !== 'string' || m.id.length > 24) return;
  const L = NET.lobby; let p = L.players.find(x => x.id === m.id);
  if (m.k === 'hi') {
    let d; try { d = sanitize(m.char); } catch (e) { return; }
    const name = String(m.name || 'Pemain').slice(0, 16);
    if (!p) {
      if (L.players.length >= 10) return;
      if (takenBy(L, d.id, m.id)) d = freeCharFor(L, m.id, name); // jagoan sudah dipakai: kasih yang masih kosong
      const t0 = L.players.filter(x => x.team === 0).length, t1 = L.players.length - t0;
      p = { id: m.id, name, char: d, team: t0 <= t1 ? 0 : 1, mic: !!m.mic, seen: Date.now() }; L.players.push(p); pubLobby();
    } else {
      p.seen = Date.now();
      if (takenBy(L, d.id, m.id)) d = p.char; // tolak ganti ke jagoan milik orang lain
      const changed = p.name !== name || JSON.stringify(p.char) !== JSON.stringify(d) || p.mic !== !!m.mic;
      p.name = name; p.char = d; p.mic = !!m.mic; if (changed) pubLobby();
    }
  } else if (!p) return;
  else if (m.k === 'team') { p.team = p.team ? 0 : 1; pubLobby(); }
  else if (m.k === 'mic') { p.mic = !!m.on; pubLobby(); }
  else if (m.k === 'bye') { L.players = L.players.filter(x => x.id !== m.id); dropPlayer(m.id); pubLobby(); }
  else if (m.k === 'relay') { NET.relayIds.add(m.id); }
  else if (m.k === 'in') { p.seen = Date.now(); NET.inputs.set(m.id, { m, at: performance.now() }); }
}
function hostStart() {
  const L = NET.lobby, list = allChars();
  const maxP = (STAGES[L.stage] || {}).maxP || 4;
  const cpus = L.cpus || [];
  if (L.players.length + cpus.length > maxP) { toast('Map ini muat ' + maxP + ' jagoan, sekarang ada ' + (L.players.length + cpus.length) + '. Hapus komputer, atau pilih Hutan Air Terjun (8) atau Padang Pasir (10).'); return; }
  const slots = L.players.map(p => ({ pid: p.id, name: p.name, team: L.mode === 'tim' ? p.team : null, char: p.char }))
    .concat(cpus.map(c => ({ pid: null, name: '', team: L.mode === 'tim' ? c.team : null, char: c.char })));
  if (slots.length < 2) { toast('Butuh minimal 2 jagoan. Ajak teman atau tambah komputer.'); return; }
  if (L.mode === 'tim' && (!slots.some(s => s.team === 0) || !slots.some(s => s.team === 1))) { toast('Tiap tim butuh minimal 1 jagoan. Tambah komputer ke tim yang kosong.'); return; }
  slots.forEach((s, i) => { if (s.team == null) s.team = i; });
  L.match = { n: (L.match ? L.match.n : 0) + 1, stage: L.stage, mode: L.mode === 'tim' ? 'tim' : 'rame', diff: L.diff, slots };
  L.phase = 'main'; L.result = null; pubLobby();
}
function netResult(slot) { if (!NET.host || !NET.lobby) return; NET.lobby.phase = 'hasil'; NET.lobby.result = { slot, n: NET.lobby.match.n }; pubLobby(); }
function netBackToLobby() { if (!NET.host) return; NET.lobby.phase = 'lobby'; NET.lobby.result = null; pubLobby(); }

/* ---- semua HP: perubahan ruang ---- */
function onLobby(L) {
  if (NET.lobby && L.seq < NET.lobby.seq && L.host === NET.lobby.host && !NET.host) return;
  NET.lobby = NET.host ? NET.lobby : L; NET.lastLobbyAt = Date.now();
  const view = NET.host ? NET.lobby : L;
  // sambungan langsung ke tiap pemain lain (id lebih kecil yang menawarkan)
  const want = p => { if (view.players.length <= 4 || p.id === view.host || ME.id === view.host) return true; const me = view.players.find(x => x.id === ME.id); return view.mode === 'tim' && me && me.team === p.team; };
  for (const p of view.players) if (p.id !== ME.id && !NET.peers.has(p.id) && ME.id < p.id && want(p)) createPeer(p.id, true);
  for (const [id, pr] of NET.peers) { const p = view.players.find(x => x.id === id); if (!p || !want(p)) { closePeer(pr); NET.peers.delete(id); } }
  if (view.phase === 'main' && view.match && view.match.n !== NET.matchN) {
    const iam = view.match.slots.findIndex(s => s.pid === ME.id);
    NET.matchN = view.match.n;
    if (iam >= 0) startOnlineMatch(view.match, iam);
  } else if (view.phase === 'hasil' && view.result && G && G.cfg.online && G.net === 'client' && !$('#sResult').classList.contains('on')) {
    showResult(view.result.slot);
  } else if (view.phase === 'lobby' && G && G.cfg.online) { leaveMatch(); showRoom(); }
  if ($('#sRoom').classList.contains('on')) renderRoom();
  applyAudioRouting();
}
function startOnlineMatch(M, iam) {
  NET.cnt = {}; NET.lastSnap = null; NET.inputs.clear();
  const list = M.slots.map(s => ({ d: sanitize(s.char), human: s.pid === ME.id, remote: s.pid && s.pid !== ME.id ? s.pid : null, ai: s.pid ? null : 'cpu', team: s.team, name: s.name }));
  startMatch({ online: true, list, meIndex: iam, stage: M.stage, mode: M.mode, diff: M.diff }, !NET.host);
  G.fighters.forEach((f, i) => { f.pid = M.slots[i].pid; });
  if (!NET.host) { // kalau sambungan langsung ke tuan rumah belum terbuka dalam 6 detik, lewat server
    const hp = () => NET.peers.get(NET.lobby.host);
    setTimeout(() => { if (G && G.net === 'client' && !(hp() && hp().open)) { NET.relay = true; NET.cli.subscribe(NET.base + '/s', { qos: 0 }); toHost({ k: 'relay', id: ME.id }); toast('Sambungan langsung tidak tembus, main lewat server (agak lambat). Suara tidak tersedia.', 4500); } }, 6000);
  }
}

/* ---- WebRTC: data game + suara ---- */
function createPeer(id, initiator) {
  const pc = new RTCPeerConnection({ iceServers: ICE });
  const peer = { id, pc, dc: null, open: false, audio: null, queue: [], remoteSet: false };
  NET.peers.set(id, peer);
  pc.onicecandidate = e => { if (e.candidate) mqPub('/sig/' + id, { from: ME.id, t: 'ice', d: e.candidate.toJSON() }, { qos: 1 }); };
  pc.ontrack = e => {
    if (!peer.audio) { peer.audio = document.createElement('audio'); peer.audio.autoplay = true; peer.audio.setAttribute('playsinline', ''); document.body.append(peer.audio); }
    peer.audio.srcObject = e.streams[0] || new MediaStream([e.track]); peer.audio.play().catch(() => { }); applyAudioRouting();
  };
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') peer.open = false; };
  if (initiator) {
    const tr = pc.addTransceiver('audio', { direction: 'sendrecv' });
    if (NET.micStream) tr.sender.replaceTrack(NET.micStream.getAudioTracks()[0]);
    peer.dc = pc.createDataChannel('g', { ordered: false, maxRetransmits: 0 }); wireDC(peer);
    pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => mqPub('/sig/' + id, { from: ME.id, t: 'offer', d: pc.localDescription }, { qos: 1 })).catch(() => { });
  } else pc.ondatachannel = e => { peer.dc = e.channel; wireDC(peer); };
  return peer;
}
function wireDC(peer) {
  const dc = peer.dc;
  dc.onopen = () => { peer.open = true; };
  dc.onclose = () => { peer.open = false; };
  dc.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } if (m.k === 's' && !NET.host) onSnap(m); else if (m.k === 'in' && NET.host) { m.id = peer.id; onHostMsg(m); } };
}
async function onSignal(m) {
  if (!m || typeof m.from !== 'string') return;
  let peer = NET.peers.get(m.from);
  try {
    if (m.t === 'offer') {
      if (peer) closePeer(peer);
      peer = createPeer(m.from, false);
      await peer.pc.setRemoteDescription(m.d); peer.remoteSet = true;
      for (const tr of peer.pc.getTransceivers()) if (tr.receiver.track && tr.receiver.track.kind === 'audio') { tr.direction = 'sendrecv'; if (NET.micStream) await tr.sender.replaceTrack(NET.micStream.getAudioTracks()[0]); }
      const ans = await peer.pc.createAnswer(); await peer.pc.setLocalDescription(ans);
      mqPub('/sig/' + m.from, { from: ME.id, t: 'answer', d: peer.pc.localDescription }, { qos: 1 });
      for (const c of peer.queue) await peer.pc.addIceCandidate(c); peer.queue = [];
    } else if (m.t === 'answer' && peer && !peer.remoteSet) {
      await peer.pc.setRemoteDescription(m.d); peer.remoteSet = true;
      for (const c of peer.queue) await peer.pc.addIceCandidate(c); peer.queue = [];
    } else if (m.t === 'ice' && peer) {
      if (peer.remoteSet) await peer.pc.addIceCandidate(m.d); else peer.queue.push(m.d);
    }
  } catch (e) { }
}
function closePeer(p) { try { p.dc && p.dc.close(); } catch (e) { } try { p.pc.close(); } catch (e) { } if (p.audio) { p.audio.srcObject = null; p.audio.remove(); } }
async function toggleMic() {
  if (!NET.micOn) {
    try {
      if (!NET.micStream) NET.micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (e) { toast('Mic tidak bisa dipakai. Izinkan mic di browser dulu ya.', 3500); return; }
    const tr = NET.micStream.getAudioTracks()[0]; tr.enabled = true;
    for (const p of NET.peers.values()) for (const s of p.pc.getSenders()) if (!s.track || s.track.kind === 'audio') s.replaceTrack(tr).catch(() => { });
    NET.micOn = true;
  } else { NET.micStream.getAudioTracks().forEach(t => t.enabled = false); NET.micOn = false; }
  unlockAudio(); toHost({ k: 'mic', id: ME.id, on: NET.micOn }); updateMicBtn();
}
function unlockAudio() { for (const p of NET.peers.values()) if (p.audio) p.audio.play().catch(() => { }); }
function applyAudioRouting() {
  const L = NET.lobby; if (!L) return;
  const myTeam = (L.players.find(p => p.id === ME.id) || {}).team;
  for (const p of NET.peers.values()) {
    if (!p.audio) continue;
    let team = (L.players.find(x => x.id === p.id) || {}).team;
    if (G && G.cfg.online) { const f = G.fighters.find(x => x.pid === p.id), me = G.fighters[G.me]; if (f && me) team = f.team === me.team ? myTeam : -1; }
    const big = L.players.length > 4; // ruang besar: suara hanya antar teman setim (mode 2 tim)
    p.audio.muted = !NET.hear || (NET.teamOnly && L.mode === 'tim' && team !== myTeam) || (big && !(L.mode === 'tim' && team === myTeam));
  }
}
function updateMicBtn() {
  const t = NET.micOn ? '🎤 Mic nyala' : '🔇 Mic mati';
  const a = $('#micBtn'); if (a) a.textContent = t;
  const b = $('#rMic'); if (b) b.textContent = NET.micOn ? '🎤 Mic: nyala (ketuk untuk matikan)' : '🔇 Mic: mati (ketuk untuk nyalakan)';
  const c = $('#rHear'); if (c) c.textContent = NET.hear ? '🔈 Dengar suara: nyala' : '🔇 Dengar suara: mati';
  const d = $('#rTeamOnly'); if (d) d.textContent = NET.teamOnly ? '👥 Suara: teman setim saja' : '📢 Suara: semua pemain';
}

/* ---- tuan rumah: tombol dari HP lain & kirim keadaan ---- */
function remoteCtrl(f) {
  const c = blankCtrl(), r = NET.inputs.get(f.remote);
  if (!r || performance.now() - r.at > 1500) return c;
  const m = r.m; c.mx = clamp(+m.mx || 0, -1, 1); c.mz = clamp(+m.mz || 0, -1, 1); c.guard = !!m.g;
  const prev = f.prevCnt || (f.prevCnt = {}), cnt = m.c || {};
  const edge = k => { const v = cnt[k] | 0, was = prev[k] | 0; prev[k] = v; return v > was && was !== undefined; };
  c.jump = edge('jump'); c.atk = edge('atk'); c.ult = edge('ult'); c.s = [edge('s0'), edge('s1'), edge('s2'), edge('s3')]; c.it = [edge('i0'), edge('i1')];
  const hb = m.h | 0; c.sh = [0, 1, 2, 3].map(i => (hb >> i) & 1 || c.s[i] ? 1 : 0);
  return c;
}
const R2 = v => Math.round(v * 100) / 100;
const ACTK = ['', 'pukul', 'udara', 'jurus', 'ledakanBesar', 'tongkat'];
function makeSnap() {
  const f = G.fighters.map(o => {
    const a = o.act, fl = (o.flopT > 0 ? 268435456 : 0) | (o.flopDir > 0 ? 536870912 : 0) | (o.auraOn ? 134217728 : 0) | (o.stoneT > 0 ? 67108864 : 0) | (o.sheepT > 0 ? 16777216 : 0) | (o.doveT > 0 ? 33554432 : 0) | (o.holyT > 0 ? 8388608 : 0) | (o.terrorT > 0 ? 4194304 : 0) | (o.ritualT > 0 ? 2097152 : 0) | (o.frontT > 0 ? 524288 : 0) | (o.sucked ? 1048576 : 0) | (o.blindT > 0 ? 262144 : 0) | (o.railT > 0 ? 131072 : 0) | (o.swordT > 0 ? 32768 : 0) | (o.eyeT > 0 ? 65536 : 0) | (o.invisT > 0 ? 4096 : 0) | (o.frozenT > 0 ? 8192 : 0) | (o.fairyT > 0 ? 16384 : 0) | (o.onGround ? 1 : 0) | (o.ko ? 2 : 0) | (o.out ? 4 : 0) | (o.win ? 8 : 0) | (o.guarding ? 16 : 0) | (o.hitstun > 0 ? 32 : 0) | (o.shieldT > 0 ? 64 : 0) | (o.superT > 0 ? 128 : 0) | (o.glowT > 0 ? 256 : 0) | (o.hasteT > 0 ? 512 : 0) | (a && a.slam ? 1024 : 0) | (a && a.beam ? 2048 : 0);
    return [R2(o.pos.x), R2(o.pos.y), R2(o.pos.z), R2(o.yaw), R2(o.vel.x), R2(o.vel.z), fl, Math.round(o.hp * 10) / 10, Math.round(o.energy), a ? ACTK.indexOf(a.kind) : 0, a ? a.t : 0, a ? a.step || 0 : 0, a && a.j ? o.d.jurus.indexOf(a.j) : -1, o.cd[0], o.cd[1], o.cd[2], o.cd[3], o.anim, Math.round(o.guardSt), Math.round(o.dmgShowT > 0 ? o.dmgShow : 0), o.inv, o.flash, o.lives, Math.round(o.ultCd || 0), o.casters && o.casters.length ? o.casters.map(C => [C.id, R2(C.x), R2(C.y), R2(C.z), R2(C.yaw), C.t, o.d.jurus.indexOf(C.j)]) : 0, o.form === 'copy' && o.copyOf ? o.copyOf.slot : -1, o.copyT || 0, o.morphT > 0 ? 1 : 0, (o.slots || []).map(k => k || '').join(',')];
  });
  const D = G.domain;
  const ENVS = ENV ? { s: ENV.snow.map(S => [R2(S.x), R2(S.z), R2(S.y), ['diam', 'marah', 'bangun', 'pulang'].indexOf(S.state), R2(S.yaw), S.atkT]), t: ENV.trees.map(T => [['up', 'jatuh', 'tumbang', 'tumbuh', 'hisap', 'hilang', 'hangus'].indexOf(T.state), T.t, R2(T.dir)]), l: ENV.lake ? [ENV.lake.hits, ENV.lake.state === 'air' ? 1 : 0, ENV.lake.t] : 0 } : 0;
  return { k: 's', n: G.t, t: G.timer, env: ENVS, dm: D ? [R2(D.x1), R2(D.x2), R2(D.z1), R2(D.z2), R2(D.y), D.t, D.owner.slot] : 0, b: G.banner && G.banner.t > 0 ? [G.banner.text, G.banner.t] : 0, c: G.cutin ? [G.cutin.f.slot, G.cutin.t] : 0, o: G.over && G.winner ? G.winner.slot : -1,
    rl: (G.railVer || 0) !== G.railSent || G.t % 90 === 0 ? (G.railSent = G.railVer || 0, (G.rails || []).map(r => [r.id, r.closed ? 1 : 0, r.pts.map(q => [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10, Math.round(q[2] * 10) / 10])])) : 0,
    sn: G.snakes.map(n => [n.id, R2(n.x), R2(n.y), R2(n.z), n.col]), dv: G.doves.map(d => [d.id, R2(d.x), R2(d.y), R2(d.z)]), zb: G.bolts.map(b => [b.id, ...b.a.map(R2), ...b.b.map(R2)]),
    gt: G.gates.map(g => [g.id, R2(g.x), R2(g.y), R2(g.z), R2(g.yaw), g.t, g.pre || 0, R2(g.gy)]),
    dk: G.dimT || 0, pd: (G.puddles || []).map(p => [p.id, R2(p.x), R2(p.z), R2(p.y), R2(p.r), p.life, p.ice ? 1 : 0]),
    sd: G.shades.map(sh => [sh.id, R2(sh.x), R2(sh.y), R2(sh.z), R2(sh.yaw), G.fighters.indexOf(sh.model || sh.tgt), (sh.moving ? 1 : 0) | (sh.punchT > 0 ? 2 : 0) | (sh.air ? 4 : 0) | (sh.shootT > 0 ? 8 : 0) | (sh.frozenT > 0 ? 16 : 0), sh.team, sh.kind === 'teror' ? 1 : sh.kind === 'klon' ? 2 : 0]),
    f, p: G.proj.filter(p => !(p.train && p.mesh && !p.mesh.visible)).map(p => [p.id, R2(p.pos.x), R2(p.pos.y), R2(p.pos.z), p.shape, p.col, R2(p.r), p.owner ? p.owner.slot : -1]), i: G.items.map(it => [it.id, it.k, R2(it.pos.x), R2(it.pos.y), R2(it.pos.z), it.mesh.visible ? 1 : 0]), e: G.evq.splice(0) };
}
function netTickHost() {
  if (!G || G.net !== 'host') return;
  if (G.t % (G.fighters.length > 4 ? 4 : 3) === 0) {
    const s = JSON.stringify(makeSnap());
    for (const p of NET.peers.values()) if (p.open && p.dc.readyState === 'open') { try { p.dc.send(s); } catch (e) { } }
    if (NET.relayIds.size && G.t % 6 === 0) mqPub('/s', s);
  }
}
function emit(ev) { if (G && G.net === 'host') { G.evq.push(ev); if (G.evq.length > 60) G.evq.shift(); } }

/* ---- HP pemain: kirim tombol & tampilkan keadaan ---- */
function onSnap(m) { if (!G || G.net !== 'client') return; if (NET.lastSnap && m.n <= NET.lastSnap.n && m.n > NET.lastSnap.n - 600) return; NET.lastSnap = m; NET.snapAt = performance.now(); NET.snapNew = true; }
function clientStep() {
  G.t++;
  const h = readHuman();
  for (const k of pressed) NET.cnt[k] = (NET.cnt[k] | 0) + 1;
  pressed.clear();
  const hostPeer = NET.peers.get(NET.lobby && NET.lobby.host);
  if (G.t % (NET.relay ? 6 : 2) === 0) {
    const msg = { k: 'in', id: ME.id, mx: R2(h.mx), mz: R2(h.mz), g: h.guard ? 1 : 0, h: h.sh.reduce((b, v, i) => b | (v ? 1 << i : 0), 0), c: NET.cnt };
    if (!NET.relay && hostPeer && hostPeer.open) { try { hostPeer.dc.send(JSON.stringify(msg)); } catch (e) { } } else if (NET.relay) mqPub('/c', msg);
  }
  const s = NET.lastSnap;
  if (s) {
    if (NET.snapNew) {
      NET.snapNew = false;
      G.timer = s.t; G.banner = s.b ? { text: s.b[0], t: s.b[1] } : null;
      if (s.c) { const cf = G.fighters[s.c[0]]; if (!G.cutin || G.cutin.f !== cf) G.cutin = { f: cf, t: s.c[1], name: cf.d.pamungkas.nama, col: cf.d.pamungkas.warna, img: cf.heroImg || (cf.heroImg = snapshotChar(cf.d, cf.alt, 'hero')) }; else G.cutin.t = s.c[1]; } else G.cutin = null;
      if (s.o >= 0) { G.over = true; G.winner = G.fighters[s.o]; }
      if (s.env && ENV) {
        s.env.s.forEach((a, i) => { const S = ENV.snow[i]; if (!S) return; S.x = a[0]; S.z = a[1]; S.y = a[2]; S.state = ['diam', 'marah', 'bangun', 'pulang'][a[3]]; S.yaw = a[4]; S.atkT = a[5]; });
        s.env.t.forEach((a, i) => { const T = ENV.trees[i]; if (!T) return; T.state = ['up', 'jatuh', 'tumbang', 'tumbuh', 'hisap', 'hilang', 'hangus'][a[0]]; T.t = a[1]; T.dir = a[2]; T.solid.off = T.state !== 'up'; });
        if (s.env.l && ENV.lake) { ENV.lake.hits = s.env.l[0]; ENV.lake.state = s.env.l[1] ? 'air' : 'es'; ENV.lake.t = s.env.l[2]; }
      }
      if (s.rl) { // rel dari tuan rumah
        G.rails = G.rails || []; const keep = new Set(s.rl.map(a => a[0]));
        for (const r of G.rails) if (!keep.has(r.id)) railRemove(r);
        G.rails = G.rails.filter(r => keep.has(r.id));
        for (const a of s.rl) { let r = G.rails.find(x => x.id === a[0]); if (!r) { r = { id: a[0], pts: [], segs: [], closed: false }; G.rails.push(r); }
          if (r.pts.length !== a[2].length || r.closed !== !!a[1]) { railRemove(r); r.pts = []; r.closed = false; for (const q of a[2]) { const n = r.pts.length; r.pts.push(q); if (n) r.segs.push(railSegMesh(r.pts[n - 1], q)); } if (a[1] && r.pts.length > 2) { r.closed = true; r.segs.push(railSegMesh(r.pts[r.pts.length - 1], r.pts[0])); } } }
      }
      G.dimT = s.dk || 0; G.puddles = (s.pd || []).map(a => ({ id: a[0], x: a[1], z: a[2], y: a[3], r: a[4], life: a[5], ice: a[6] || 0 }));
      { const ids = new Set((s.sn || []).map(a => a[0])); for (const n of G.snakes) if (!ids.has(n.id)) dropSnake(n); G.snakes = G.snakes.filter(n => ids.has(n.id)); for (const a of s.sn || []) { let n = G.snakes.find(x => x.id === a[0]); if (!n) { n = { id: a[0], col: a[4] }; G.snakes.push(n); } n.x = a[1]; n.y = a[2]; n.z = a[3]; } }
      for (const a of s.zb || []) if (!(G.boltSeen || (G.boltSeen = new Set())).has(a[0])) { G.boltSeen.add(a[0]); G.bolts.push({ id: a[0], a: a.slice(1, 4), b: a.slice(4, 7), t: 0 }); }
      for (const a of s.dv || []) if (!G.doves.some(d => d.id === a[0]) && !(G.doveSeen || (G.doveSeen = new Set())).has(a[0])) { G.doveSeen.add(a[0]); G.doves.push({ id: a[0], x: a[1], y: a[2], z: a[3], t: 0 }); }
      if (s.dm) { const m = s.dm; if (!G.domain || G.domain.x1 !== m[0] || G.domain.z1 !== m[2]) { const ow = G.fighters[m[6]]; G.domain = { x1: m[0], x2: m[1], z1: m[2], z2: m[3], y: m[4], t: m[5], owner: ow, trapped: [], walls: [] }; buildDomainMesh(G.domain, ow ? ow.d.pamungkas.warna : '#ff8a2a'); } else G.domain.t = m[5]; }
      else if (G.domain) endDomain();
      { const ids = new Set((s.gt || []).map(a => a[0])); for (const g of G.gates) if (!ids.has(g.id)) dropGateMeshes(g); G.gates = G.gates.filter(g => ids.has(g.id));
        for (const a of s.gt || []) { let g = G.gates.find(x => x.id === a[0]); if (!g) { g = { id: a[0] }; G.gates.push(g); } g.x = a[1]; g.y = a[2]; g.z = a[3]; g.yaw = a[4]; g.t = a[5]; g.pre = a[6] || 0; g.gy = a[7] != null ? a[7] : a[2] - 3.4; } }
      { const keep = new Set((s.sd || []).map(a => a[0]));
        for (const sh of G.shades) if (!keep.has(sh.id) && sh.iceMesh) { fxGroup.remove(sh.iceMesh); sh.iceMesh = null; }
        for (const sh of G.shades) if (!keep.has(sh.id) && sh.P) { spark(sh.x, sh.y + 1, sh.z, '#2a2238', 8); scene.remove(sh.P.root); disposeModel(sh.P); sh.P = null; }
        G.shades = G.shades.filter(sh => keep.has(sh.id));
        for (const a of s.sd || []) { const tg = G.fighters[a[5]]; if (!tg) continue; let sh = G.shades.find(x => x.id === a[0]);
          if (!sh) { sh = { id: a[0], tgt: tg, anim: 0, punchT: 0, kind: a[8] === 2 ? 'klon' : a[8] ? 'teror' : 'lesat' }; G.shades.push(sh); }
          sh.x = a[1]; sh.y = a[2]; sh.z = a[3]; sh.yaw = a[4]; sh.team = a[7]; sh.moving = !!(a[6] & 1); sh.punchT = a[6] & 2 ? 5 : 0; sh.air = !!(a[6] & 4); sh.shootT = a[6] & 8 ? 5 : 0; sh.frozenT = a[6] & 16 ? 2 : 0; sh.anim++; } }
      s.f.forEach((a, i) => {
        const f = G.fighters[i]; if (!f) return;
        if (typeof a[28] === 'string') f.slots = a[28].split(',').map(k => k || null);
        if (a[25] != null) { const want = a[25] >= 0 ? 'copy' : 'asli'; if (want !== (f.form || 'asli') || (want === 'copy' && f.copyOf !== G.fighters[a[25]])) { if (want === 'copy') f.copyOf = G.fighters[a[25]]; applyForm(f, want); } f.copyT = a[26] || 0; f.morphT = a[27] ? 5 : 0; }
        f.tgt = f.tgt || new THREE.Vector3(); f.tgt.set(a[0], a[1], a[2]); f.tgtYaw = a[3]; (f.tgtVel || (f.tgtVel = new THREE.Vector3())).set(a[4], 0, a[5]); f.tgtAt = performance.now(); // posisi dari tuan rumah + kecepatannya, buat gerak halus di antara kiriman
        if (!f.seen || f.tgt.distanceTo(f.pos) > 4) { f.pos.copy(f.tgt); f.yaw = a[3]; f.seen = true; }
        f.vel.set(a[4], 0, a[5]); const fl = a[6];
        f.onGround = !!(fl & 1); f.ko = !!(fl & 2); f.out = !!(fl & 4); f.win = !!(fl & 8); f.guarding = !!(fl & 16); f.hitstun = fl & 32 ? 5 : 0; f.shieldT = fl & 64 ? 5 : 0; f.superT = fl & 128 ? 5 : 0; f.invisT = fl & 4096 ? 5 : 0; f.railT = fl & 131072 ? 5 : 0; f.frontT = fl & 524288 ? 5 : 0; f.ritualT = fl & 2097152 ? 5 : 0; f.terrorT = fl & 4194304 ? 5 : 0; f.holyT = fl & 8388608 ? 5 : 0; f.sheepT = fl & 16777216 ? 5 : 0; f.stoneT = fl & 67108864 ? 5 : 0; f.auraOn = !!(fl & 134217728); f.flopT = fl & 268435456 ? 5 : 0; f.flopDir = fl & 536870912 ? 1 : -1; f.doveT = fl & 33554432 ? 5 : 0; f.sucked = fl & 1048576 ? (f.sucked || {}) : null; f.blindT = fl & 262144 ? 5 : 0; f.swordT = fl & 32768 ? 5 : 0; f.eyeT = fl & 65536 ? 5 : 0; f.frozenT = fl & 8192 ? 5 : 0; f.fairyT = fl & 16384 ? 5 : 0; f.glowT = fl & 256 ? 5 : 0; f.hasteT = fl & 512 ? 5 : 0;
        f.hp = a[7]; f.energy = a[8];
        const aj = a[12] >= 0 ? f.d.jurus[a[12]] : null;
        f.act = a[9] && !(ACTK[a[9]] === 'jurus' && !aj) ? { kind: ACTK[a[9]], t: a[10], step: a[11], j: aj, slam: !!(fl & 1024), beam: !!(fl & 2048), hits: new Set() } : null;
        f.cd = [a[13], a[14], a[15], a[16]]; f.anim = a[17]; f.guardSt = a[18]; f.dmgShow = a[19]; f.dmgShowT = a[19] > 0 ? 70 : 0; f.inv = a[20]; f.flash = a[21]; if (a[23] != null) f.ultCd = a[23]; f.casters = a[24] ? a[24].map(q => ({ id: q[0], x: q[1], y: q[2], z: q[3], yaw: q[4], t: q[5], j: f.d.jurus[q[6]] || f.d.jurus[0] })) : []; if (a[22] != null) f.lives = a[22];
      });
      syncClientMeshes(s);
      for (const e of s.e || []) playEvent(e);
    }
    clientSmooth(h);
  }
  if (G.cutin) { G.cutin.t--; if (G.cutin.t <= 0) G.cutin = null; }
  if (G.banner && G.banner.t > 0) G.banner.t--;
  updateFx();
  if (G.shake > 0) G.shake *= .88;
  // mic: tandai siapa yang nyalakan mic
  if (NET.lobby) for (const f of G.fighters) { const p = NET.lobby.players.find(x => x.id === f.pid); f.mic = !!(p && p.mic); }
}
const _pv = new THREE.Vector3();
function clientSmooth(h) { // HP pemain: gerak halus di antara kiriman tuan rumah; jagoan sendiri langsung bergerak saat ditekan lalu pelan-pelan disamakan dengan tuan rumah
  const now = performance.now();
  for (const f of G.fighters) { if (!f.tgt) continue; const e = Math.min(.2, (now - (f.tgtAt || now)) / 1000); _pv.copy(f.tgt); if (f.tgtVel && !f.ko) _pv.addScaledVector(f.tgtVel, e);
    const mine = f.slot === G.me && !f.act && !(f.hitstun > 0) && !f.ride && !f.sucked && !f.ko && !f.out && !(f.stoneT > 0) && !(f.frozenT > 0) && !(f.sheepT > 0) && h && Math.hypot(h.mx, h.mz) > .15;
    if (mine) { const l = Math.hypot(h.mx, h.mz), k = Math.min(1, l) * (f.act && f.act.j && f.act.j.jenis === 'perisai' ? .5 : 1); /* menameng: jalan setengah kecepatan */ f.pos.x += h.mx / l * k * f.run * DT; if (!STAGE.side) f.pos.z += h.mz / l * k * f.run * DT; f.pos.x += (_pv.x - f.pos.x) * .08; f.pos.z += (_pv.z - f.pos.z) * .08; f.pos.y += (_pv.y - f.pos.y) * .35; f.yaw = Math.atan2(h.mx, h.mz); }
    else { f.pos.lerp(_pv, f.slot === G.me ? .25 : .3); let d = f.tgtYaw - f.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); f.yaw += d * .4; }
    f.anim++; }
  if (G.pmap) for (const m of G.pmap.values()) { const u = m.userData; if (!u.sp || !u.v) continue; const e = Math.min(.2, (now - u.st) / 1000); _pv.set(u.sp[0] + u.v[0] * e, u.sp[1] + u.v[1] * e, u.sp[2] + u.v[2] * e); m.position.lerp(_pv, .5); } // bola dan jurus melaju halus
}
function syncClientMeshes(s) {
  const seen = new Set();
  G.pmap = G.pmap || new Map();
  for (const a of s.p) {
    seen.add(a[0]); let m = G.pmap.get(a[0]);
    if (!m) { m = projMesh(a[4], a[5], a[6]); G.pmap.set(a[0], m); m.userData.shape = a[4]; }
    { const u = m.userData, now = performance.now(); if (u.sp && u.st) { const dt = Math.max(.02, (now - u.st) / 1000); u.v = [(a[1] - u.sp[0]) / dt, (a[2] - u.sp[1]) / dt, (a[3] - u.sp[2]) / dt]; if (Math.abs(u.v[0]) + Math.abs(u.v[2]) > 60) u.v = null; } u.sp = [a[1], a[2], a[3]]; u.st = now; if (!u.v) m.position.set(a[1], a[2], a[3]); } if (!['misil', 'loko', 'sinkHead', 'sinkCar', 'krlHead', 'krlCar', 'magnet', 'fajar'].includes(a[4])) m.rotation.y += .25; else if (a[4] === 'magnet') m.rotation.y += .1;
    if (a[4] === 'fajar') { flapBird(m, G.t); if (G.t % 2) G.parts.push(mkPart(a[1] + rnd(-a[6], a[6]), a[2], a[3] + rnd(-a[6], a[6]), G.t % 4 ? '#bff5e0' : '#ffffff', 0, rnd(-.3, .6), 0, 16, .12 + a[6] * .06)); }
    if (['loko', 'sinkHead', 'sinkCar', 'krlHead', 'krlCar', 'fajar'].includes(a[4])) { const lp = m.userData.lp; if (lp && (Math.abs(a[1] - lp[0]) + Math.abs(a[3] - lp[2]) > .01)) m.rotation.y = Math.atan2(a[1] - lp[0], a[3] - lp[2]); m.userData.lp = [a[1], a[2], a[3]]; }
    if (a[4] === 'misil') { const lp = m.userData.lp; if (lp) m.lookAt(a[1] + (a[1] - lp[0]) * 5, a[2] + (a[2] - lp[1]) * 5, a[3] + (a[3] - lp[2]) * 5); m.userData.lp = [a[1], a[2], a[3]]; if (G.t % 2) G.parts.push(mkPart(a[1], a[2], a[3], '#cfcfcf', rnd(-.3, .3), rnd(0, .5), rnd(-.3, .3), 18, .1)); }
    if (a[4] === 'kait' && G.fighters[a[7]]) { const ow = G.fighters[a[7]]; m.userData.chainH = m.userData.chainH || {}; drawChain(m.userData.chainH, new THREE.Vector3(ow.pos.x, ow.pos.y + 1.15, ow.pos.z), m.position); }
    if (a[4] === 'energi' && G.t % 2) G.parts.push(mkPart(a[1], a[2], a[3], a[5], rnd(-.6, .6), rnd(-.6, .6), rnd(-.6, .6), 14, .08));
  }
  for (const [id, m] of G.pmap) if (!seen.has(id)) { fxGroup.remove(m); if (m.userData.chainH && m.userData.chainH.chain) fxGroup.remove(m.userData.chainH.chain); G.pmap.delete(id); }
  const seenI = new Set(); G.imap = G.imap || new Map();
  for (const a of s.i) {
    seenI.add(a[0]); let m = G.imap.get(a[0]);
    if (!m) { m = itemMesh(a[1]); G.imap.set(a[0], m); }
    m.position.set(a[2], a[3] + Math.sin(G.t * .08) * .08, a[4]); m.rotation.y += .04; m.visible = !!a[5];
  }
  for (const [id, m] of G.imap) if (!seenI.has(id)) { fxGroup.remove(m); G.imap.delete(id); }
}
function playEvent(e) {
  if (!Array.isArray(e)) return;
  if (e[0] === 'sp') spark(e[1], e[2], e[3], e[4], e[5]);
  else if (e[0] === 'rg') ring(e[1], e[2], e[3], e[4], e[5], e[6]);
  else if (e[0] === 'wb') windBomb(e[1], e[2], e[3], e[4]);
  else if (e[0] === 'cm') coldMist(e[1], e[2], e[3], e[4], e[5]);
  else if (e[0] === 'ip') { const c = []; for (let n = 0; n + 1 < e[2].length; n += 2) c.push([e[2][n], e[2][n + 1]]); addIcePatch(e[1], c, e[3]); }
  else if (e[0] === 'po') G.pops.push({ p: new THREE.Vector3(e[1], e[2], e[3]), text: String(e[4]), col: e[5], life: 50 }); // angkanya sudah diskala tuan rumah
  else if (e[0] === 'sf') sfx(e[1]);
  else if (e[0] === 'sh') G.shake = Math.max(G.shake, e[1]);
}

/* ---- layar Main Online & ruang ---- */
function openOnline(code) {
  $('#onName').value = ME.name || ''; $('#onCode').value = code || '';
  netMsg(''); showScreen('sOnline');
}
function showRoom() { showScreen('sRoom'); renderRoom(); }
function cpuCharFor(L, skip) { const used = new Set(L.players.map(p => p.char && p.char.id).concat((L.cpus || []).filter(c => c !== skip).map(c => c.char.id))); const list = allChars(), cur = skip && skip.char.id, free = list.filter(c => !used.has(c.id) && c.id !== cur), other = list.filter(c => c.id !== cur); return free.length ? pick(free) : pick(other.length ? other : list); }
function addCpu(team) {
  const L = NET.lobby; if (!NET.host || !L) return; L.cpus = L.cpus || [];
  const cap = (STAGES[L.stage] || {}).maxP || 4; if (L.players.length + L.cpus.length >= cap) { toast('Map ini sudah penuh (' + cap + ' jagoan).'); return; }
  L.cpus.push({ id: 'c' + (NET.cpuSeq = (NET.cpuSeq || 0) + 1) + '-' + Date.now() % 1000, team: team ?? 0, char: cpuCharFor(L) }); pubLobby();
}
function cpuAct(id, what) {
  const L = NET.lobby; if (!NET.host || !L) return; const c = (L.cpus || []).find(x => x.id === id); if (!c) return;
  if (what === 'hapus') L.cpus = L.cpus.filter(x => x !== c); else if (what === 'tim') c.team = c.team ? 0 : 1; else if (what === 'ganti') c.char = cpuCharFor(L, c);
  pubLobby();
}
function chipSet(box, val, on) { $$(box + ' .chip').forEach(b => b.classList.toggle('on', b.dataset.v === String(val))); $$(box + ' .chip').forEach(b => b.disabled = !on); }
function renderRoom() {
  const L = NET.lobby; if (!L) { $('#rCode').textContent = NET.code || '----'; return; }
  $('#rCode').textContent = NET.code;
  const pl = $('#rPlayers'); pl.textContent = '';
  const cpus = L.cpus || [], cap = (STAGES[L.stage] || {}).maxP || 4, total = L.players.length + cpus.length, NS = Math.max(cap, total);
  const note = $('#rSlotNote'); if (note) { note.textContent = total + ' dari ' + cap + ' jagoan (' + L.players.length + ' pemain, ' + cpus.length + ' komputer) · ' + (STAGES[L.stage] || {}).nama + (cap < 10 ? ' muat ' + cap + ' pemain. ' + (NET.host ? 'Pilih map Padang Pasir di bawah untuk sampai 10 pemain.' : 'Tuan rumah bisa pilih Padang Pasir untuk sampai 10 pemain.') : ' muat sampai 10 pemain.'); note.classList.toggle('warn', total > cap); }
  const tc = $('#rTeamCount'); if (tc) { if (L.mode === 'tim') { const n = t => L.players.filter(p => p.team === t).length + cpus.filter(c => c.team === t).length; tc.innerHTML = ''; [0, 1].forEach(t => { const sp = document.createElement('span'); sp.className = 'tcount'; sp.style.background = TEAM_COL[t]; sp.textContent = 'Tim ' + TEAM_NAMA[t] + ': ' + n(t); tc.append(sp); }); tc.style.display = ''; } else tc.style.display = 'none'; }
  for (let i = 0; i < NS; i++) {
    const p = L.players[i], el = document.createElement('div'); el.className = 'pslot';
    if (p) {
      const d = sanitize(p.char), img = document.createElement('canvas'); img.width = img.height = 64; img.getContext('2d').drawImage(cardImg(d, false), 0, 0, 64, 64);
      const tx = document.createElement('div');
      const nm = document.createElement('b'); nm.textContent = p.name + (p.id === ME.id ? ' (kamu)' : '') + (p.id === L.host ? ' · tuan rumah' : '');
      const sm = document.createElement('small'); sm.textContent = d.nama + (p.mic ? ' · 🎤 mic nyala' : '') + (L.mode === 'tim' ? ' · Tim ' + TEAM_NAMA[p.team] : '');
      tx.append(nm, sm); el.append(img, tx);
      if (L.mode === 'tim') el.style.borderColor = TEAM_COL[p.team];
      const pr = NET.peers.get(p.id); if (p.id !== ME.id) { const st = document.createElement('span'); st.className = 'pst'; st.textContent = pr && pr.open ? '🟢' : '⏳'; st.title = pr && pr.open ? 'tersambung langsung' : 'menyambung…'; el.append(st); }
    } else if (cpus[i - L.players.length]) {
      const c = cpus[i - L.players.length], d = sanitize(c.char), img = document.createElement('canvas'); img.width = img.height = 64; img.getContext('2d').drawImage(cardImg(d, false), 0, 0, 64, 64);
      const tx = document.createElement('div'), nm = document.createElement('b'), sm = document.createElement('small');
      nm.textContent = '🤖 Komputer'; sm.textContent = d.nama + (L.mode === 'tim' ? ' · Tim ' + TEAM_NAMA[c.team] : ''); tx.append(nm, sm); tx.style.flex = '1'; el.append(img, tx); el.classList.add('cpu');
      if (L.mode === 'tim') el.style.borderColor = TEAM_COL[c.team];
      if (NET.host) { const bx = document.createElement('div'); bx.className = 'cpubtn';
        const mk = (t, w, ttl) => { const b = document.createElement('button'); b.textContent = t; b.title = ttl; b.onclick = () => cpuAct(c.id, w); bx.append(b); };
        if (L.mode === 'tim') mk('🔁', 'tim', 'pindah tim'); mk('🎲', 'ganti', 'ganti jagoan'); mk('✕', 'hapus', 'hapus komputer'); el.append(bx); }
    } else { const sm = document.createElement('small'); sm.textContent = 'kosong'; el.append(sm); el.classList.add('empty'); }
    pl.append(el);
  }
  const host = NET.host;
  $('#rHost').style.display = host ? '' : 'none'; $('#rWait').style.display = host ? 'none' : '';
  $('#rWait').textContent = L.phase === 'main' ? 'Pertandingan sedang jalan. Kamu ikut di ronde berikutnya.' : 'Menunggu tuan rumah menekan Mulai…';
  chipSet('#rStage', L.stage, host); chipSet('#rMode', L.mode, host); chipSet('#rDiff', L.diff, host);
  $('#rAddCpu').style.display = L.mode === 'tim' ? 'none' : ''; $('#rAddCpu0').style.display = $('#rAddCpu1').style.display = L.mode === 'tim' ? '' : 'none';
  $('#rTeam').style.display = L.mode === 'tim' ? '' : 'none'; $('#rTeamOnly').style.display = L.mode === 'tim' ? '' : 'none';
  // pilih jagoan
  const meP = L.players.find(p => p.id === ME.id);
  if (meP && meP.char && meP.char.id !== myCharData().id && Date.now() - (NET.pickAt || 0) > 2500) { // tuan rumah memberi jagoan lain
    NET.myChar = meP.char.id; NET.myCharObj = meP.char; toast('Jagoan itu sudah dipakai orang lain. Kamu pakai ' + meP.char.nama + '.');
  }
  const takenKey = L.players.map(p => p.id + ':' + (p.char && p.char.id)).join(',');
  const key = allChars().map(c => c.id).join(',') + '|' + myCharData().id + '|' + takenKey;
  const g = $('#rChars'); if (!g.dataset.built || g.dataset.key !== key) {
    g.textContent = ''; const cur = myCharData();
    const shown = allChars(); if (!shown.some(c => c.id === cur.id)) shown.unshift(cur);
    for (const d of shown) {
      const el = cardFor(d, false), who = takenBy(L, d.id, ME.id);
      if (d.id === cur.id) el.classList.add('sel');
      if (who) { el.classList.add('taken'); const t = document.createElement('small'); t.className = 'takenby'; t.textContent = 'dipakai ' + who.name; el.append(t); }
      el.onclick = () => { if (takenBy(NET.lobby, d.id, ME.id)) { toast('Jagoan ini sudah dipakai ' + takenBy(NET.lobby, d.id, ME.id).name + '. Pilih yang lain atau bikin jagoan sendiri.'); return; } NET.myChar = d.id; NET.myCharObj = d; NET.pickAt = Date.now(); hello(); renderRoom(); };
      g.append(el);
    }
    g.dataset.built = '1'; g.dataset.key = key;
  }
  updateMicBtn();
}
function setupOnlineUI() {
  $('#bOnline').onclick = () => openOnline('');
  $('#onCreate').onclick = () => createRoom();
  $('#onJoin').onclick = () => joinRoom($('#onCode').value);
  $('#rLeave').onclick = () => netLeave();
  $('#rCopy').onclick = async () => { try { await navigator.clipboard.writeText(roomLink()); toast('Link ruang disalin'); } catch (e) { toast(roomLink(), 5000); } };
  $('#rWA').onclick = () => { window.open('https://wa.me/?text=' + encodeURIComponent('Ayo gelud bareng di Arena Gelud! Kode ruang ' + NET.code + ': ' + roomLink()), '_blank'); };
  $$('#rStage .chip').forEach(b => b.onclick = () => { if (NET.host) { NET.lobby.stage = b.dataset.v; pubLobby(); } });
  $$('#rMode .chip').forEach(b => b.onclick = () => { if (NET.host) { NET.lobby.mode = b.dataset.v; pubLobby(); } });
  $$('#rDiff .chip').forEach(b => b.onclick = () => { if (NET.host) { NET.lobby.diff = +b.dataset.v; pubLobby(); } });
  $('#rAddCpu').onclick = () => addCpu(0); $('#rAddCpu0').onclick = () => addCpu(0); $('#rAddCpu1').onclick = () => addCpu(1);
  $('#rTeam').onclick = () => toHost({ k: 'team', id: ME.id });
  $('#rStart').onclick = () => { unlockAudio(); hostStart(); };
  $('#rMic').onclick = () => toggleMic();
  $('#micBtn').onclick = () => toggleMic();
  $('#rHear').onclick = () => { NET.hear = !NET.hear; applyAudioRouting(); updateMicBtn(); unlockAudio(); };
  $('#rTeamOnly').onclick = () => { NET.teamOnly = !NET.teamOnly; applyAudioRouting(); updateMicBtn(); };
  addEventListener('pointerdown', unlockAudio, { passive: true });
}

/* ================= MULAI ================= */
const BUILD = 178; // naikkan setiap update, sama dengan version.json
async function checkUpdate() { // kalau browser masih memakai halaman lama, muat ulang sekali ke versi terbaru
  try {
    const j = await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json();
    if (j && j.v > BUILD && sessionStorage.getItem('ag_reload') !== String(j.v)) {
      sessionStorage.setItem('ag_reload', String(j.v)); const u = new URL(location.href); u.searchParams.set('u', j.v); location.replace(u.toString());
    }
  } catch (e) { }
}
function registerSW() { // simpan file game di HP; file selalu dicoba ambil terbaru dulu, simpanan hanya dipakai kalau tidak ada sinyal
  try { if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { }
}
const AQ = { max: Math.min(devicePixelRatio || 1, 1.75), min: 1, cur: Math.min(devicePixelRatio || 1, 1.75), t: 0, sum: 0, n: 0, good: 0, told: false };
function autoQuality(dt) { // kualitas gambar otomatis: kalau patah-patah, ketajaman layar diturunkan sedikit; kalau lancar lagi, dinaikkan pelan-pelan
  if (!G || G.over || !(dt > 0) || dt > 500) return; AQ.sum += dt; AQ.n++; AQ.t += dt; if (AQ.t < 2000) return;
  const fps = 1000 / (AQ.sum / AQ.n); AQ.t = AQ.sum = AQ.n = 0;
  if (fps < 42 && AQ.cur > AQ.min) { AQ.cur = Math.max(AQ.min, +(AQ.cur - .25).toFixed(2)); renderer.setPixelRatio(AQ.cur); resize(); AQ.good = 0; if (!AQ.told) { AQ.told = true; toast('Gambar dibuat sedikit lebih ringan supaya lancar'); } }
  else if (fps > 57) { if (++AQ.good >= 3 && AQ.cur < AQ.max) { AQ.cur = Math.min(AQ.max, +(AQ.cur + .25).toFixed(2)); renderer.setPixelRatio(AQ.cur); resize(); AQ.good = 0; } } else AQ.good = 0; }
async function boot() {
  checkUpdate(); registerSW();
  initPGeoOnce(); buildSky(); setStage('gudang'); setupTouch(); setupOnlineUI(); loadCustom(); setMuteLabel(); setKeysLabel(); resize();
  try { const r = await fetch('fighters.json?v=' + BUILD, { cache: 'no-cache' }); const j = await r.json(); ROSTER = (j.jagoan || []).map(sanitize); } catch (e) { ROSTER = []; }
  if (!ROSTER.length) ROSTER = [sanitize({ id: 'cyo', nama: 'Cyo' })];
  const q = new URLSearchParams(location.search).get('f');
  if (q) {
    try { const d = decodeChar(q); if (ROSTER.some(r => r.id === d.id)) d.id = 'k-' + d.id; addCustom(d); SEL.mine = d.id; history.replaceState(null, '', location.pathname); buildSelect(); showScreen('sSelect'); toast('Karakter ' + d.nama + ' sudah masuk! Ayo main.', 3500); }
    catch (e) { toast('Link karakter tidak terbaca'); }
  }
  const qr = new URLSearchParams(location.search).get('room'); if (qr && !q) { openOnline(qr); if (ME.name) joinRoom(qr); }
  $('#loading').style.display = 'none';
  let acc = 0, last = performance.now();
  const loop = now => {
    autoQuality(now - last); acc += Math.min(100, now - last); last = now;
    while (acc >= 1000 / 60) { if (G && G.net === 'client') clientStep(); else { step(); netTickHost(); } acc -= 1000 / 60; }
    renderWorld(); drawHUD(); drawSkillBar(); updateTouchState();
    if ($('#sMenu').classList.contains('on')) drawMenuHero();
    drawPreview();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
window.__AG = { get renderer() { return renderer; }, AQ, startAttack, statsOf, buildModel, foeUnitsSeen, applyHit, addFire, spawnStarRocks, pingReady, pingUse, poseFor, dropItem, checkKO, useSkill, teamSees, unitSeen, damageUnit, get G() { return G; }, get STAGE() { return STAGE; }, startMatch, allChars, sanitize, encodeChar, decodeChar, SEL, useUlt, pressed, keys, camera, NET, onSnap, makeSnap };
boot();
