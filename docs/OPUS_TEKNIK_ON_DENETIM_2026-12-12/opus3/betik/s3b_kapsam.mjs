// OPUS3-S3b: gerçek ağaçta (bd6491ac) paketin statik+dinamik göreli import kapanışı durum.json girdilerinin alt kümesi mi?
// node s3b_kapsam.mjs <kopya_kök> <çıktı.json>
import fs from 'node:fs'; import path from 'node:path';
const [K, OUT] = process.argv.slice(2); const OY = path.join(K, 'oyun-son'); const D = JSON.parse(fs.readFileSync(path.join(K, 'tools/paket/durum.json'), 'utf8'));
const html = fs.readFileSync(path.join(OY, 'kaynak.html'), 'utf8');
const giris = [...new Set([...html.matchAll(/["'(]\.?\/?((?:js|shared)\/[\w./-]+\.js)/g)].map(m => m[1]))];
const gor = new Set(), dinamik = new Set(), kuy = giris.map(r => [r, 's']);
const RE = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"`](\.{1,2}\/[^'"`?]+?\.js)(?:\?[^'"`]*)?['"`]/g;
while (kuy.length) { const [r, tur] = kuy.pop(); if (gor.has(r)) continue; const p = path.join(OY, r); if (!fs.existsSync(p)) continue; gor.add(r); if (tur === 'd') dinamik.add(r);
  const s = fs.readFileSync(p, 'utf8'); for (const m of s.matchAll(RE)) { const dyn = /import\s*\(/.test(m[0]); kuy.push([path.posix.normalize(path.posix.join(path.posix.dirname(r), m[1])), dyn ? 'd' : tur]); } }
const set = new Set(D.girdiler), yalniz = new Set(D.kaynak_yalniz || []);
const eksik = [...gor].filter(r => !set.has(r) && !/(^|\/)pk-/.test(r));
const out = { giris, kapanis: gor.size, dinamik: dinamik.size, girdi: D.girdiler.length, kapanista_olup_girdide_olmayan: eksik.length, ornek: eksik.slice(0, 40), bunlardan_dinamik: eksik.filter(r => dinamik.has(r)).length, bunlardan_kaynak_yalniz: eksik.filter(r => yalniz.has(r)).length };
fs.writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out).slice(0, 1500));
