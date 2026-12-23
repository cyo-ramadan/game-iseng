#!/usr/bin/env node
// Ubah file JSON karakter Arena Gelud menjadi link yang bisa dikirim lewat WA.
// Pakai: node buat-link.mjs karakter.json   atau   cat karakter.json | node buat-link.mjs
import { readFileSync } from 'node:fs';

const BASE = process.env.ARENA_URL || 'https://cyo-ramadan.github.io/game-iseng/arena-gelud/';
const src = process.argv[2] ? readFileSync(process.argv[2], 'utf8') : readFileSync(0, 'utf8');
let data;
try { data = JSON.parse(src); } catch (e) { console.error('JSON tidak valid: ' + e.message); process.exit(1); }
if (!data || typeof data !== 'object' || !data.nama) { console.error('Karakter butuh minimal "nama".'); process.exit(1); }
if (!data.id) data.id = 'wa-' + String(data.nama).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 20) + '-' + Date.now().toString(36);
const code = Buffer.from(JSON.stringify(data), 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
console.log(BASE + '?f=' + code);
