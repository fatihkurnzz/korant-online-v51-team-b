// Yayın kümesi (docs/fable/PERFORMANS.md, DOSYA_SINIRI.md): barındırmaya yüklenecek dosyalar = oyun-son − _tasarim − kaynak_yalniz
// (tools/paket/durum.json: paketlere girmiş kaynak modüller/stiller ve kaynak.html). Testler yayını BU kümeyle sunar.
// Kullanım: node tools/paket/yayin.mjs liste [oyun-son]          → her satıra bir yol
//           node tools/paket/yayin.mjs kopya <hedef> [oyun-son]  → kümeyi <hedef>'e kopyalar (aynı dosya sisteminde sabit bağ)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { yayinDosyalari } = await import(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../test/statik/referans.mjs'));
const [, , is = 'liste', a1, a2] = process.argv;
const KOK = path.resolve((is === 'kopya' ? a2 : a1) || path.join(path.dirname(fileURLToPath(import.meta.url)), '../../oyun-son'));
const L = yayinDosyalari(KOK);
if (is === 'liste') { console.log(L.join('\n')); process.exit(0); }
if (is !== 'kopya' || !a1) { console.error('kullanım: liste [oyun-son] | kopya <hedef> [oyun-son]'); process.exit(2); }
const H = path.resolve(a1); let bag = 0, kop = 0;
for (const r of L) { const s = path.join(KOK, r), d = path.join(H, r); fs.mkdirSync(path.dirname(d), { recursive: true });
  try { fs.rmSync(d, { force: true }); fs.linkSync(s, d); bag++; } catch { fs.copyFileSync(s, d); kop++; } }
console.log(JSON.stringify({ hedef: H, dosya: L.length, sabit_bag: bag, kopya: kop }));
