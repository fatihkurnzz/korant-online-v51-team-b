// V7 F06 (sessiz atlama: OFL): yayında tutulan lisans metinleri gerçekten yerinde mi ve ilgili dosyaları kapsıyor mu?
//   node --experimental-default-type=module test/birim/v7_lisans_metinleri.mjs [oyun-son]
// Neden: test/statik/referans.mjs lisans metinlerini "başvurusuz, bilerek tutulur" sayar; silinseler ya da boşalsalar hiçbir adım kalmıyordu.
// Hukuki uygunluk hükmü DEĞİLDİR: yalnız metnin varlığını, lisans adını ve klasördeki yazı tipi ailelerinin bir metne bağlandığını denetler.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
const kok = resolve(process.argv[2] || 'oyun-son');
const oku = f => { const p = join(kok, f); assert.ok(existsSync(p), `lisans metni yok: ${f}`); return readFileSync(p, 'utf8'); };
const METIN = [
  ['fonts/OFL.txt', /SIL Open Font License/i, 2000],
  ['fonts/OFL-SourceSerif4.txt', /SIL Open Font License/i, 2000],
  ['fonts/LICENSE-Roboto.txt', /SIL Open Font License/i, 2000],
  ['audio/v51/LICENSE-ACE-STEP-MIT.txt', /MIT License/i, 300],
];
for (const [f, re, enAz] of METIN) { const s = oku(f); assert.match(s, re, `${f}: lisans adı yok`); assert.ok(s.length >= enAz, `${f}: metin kısaltılmış (${s.length} < ${enAz})`); }
// Yazı tipi aileleri → metin: klasördeki her woff2 ailesi tanımlı bir lisans metnine bağlı olmalı (yeni aile eklenip metni unutulursa kalır)
const AILE = { cinzel: ['fonts/OFL.txt', /Cinzel/i], roboto: ['fonts/LICENSE-Roboto.txt', /Roboto/i], 'source-serif-4': ['fonts/OFL-SourceSerif4.txt', /Source|Google|Adobe/i] };
const aileler = new Set(readdirSync(join(kok, 'fonts')).filter(f => f.endsWith('.woff2')).map(f => f.replace(/-latin.*$/, '')));
for (const a of aileler) { assert.ok(AILE[a], `lisans eşlemesi olmayan yazı tipi ailesi: ${a}`); assert.match(oku(AILE[a][0]), AILE[a][1], `${AILE[a][0]}: ${a} ailesini anmıyor`); }
// three.js eklentileri: gömülü MIT metni (CLAUDE.md 06.12 kaydı: tam lisans korunur)
assert.match(oku('vendor/three/addons.js'), /Permission is hereby granted/, 'vendor/three/addons.js: MIT metni yok');
console.log('GECTI v7_lisans_metinleri', METIN.length, 'metin,', aileler.size, 'yazı tipi ailesi');
