// Kimlik koruması: shared/ içindeki bütün `name:` içerik adları onaylı tabanla (ad_tabani.json, commit 868623c) birebir aynı kalmalı.
// Ad değiştirmek onaylı kimlik kararıdır; bilinçli bir değişiklikte taban `YAZ=1` ile yeniden yazılır (onay kaydıyla birlikte).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OYUN, sayac } from './ortak.mjs';
const S = sayac('adlar'), TABAN = join(dirname(fileURLToPath(import.meta.url)), 'ad_tabani.json');
const adlar = [];
const gez = d => { for (const f of readdirSync(join(OYUN, d), { withFileTypes: true })) { if (f.isDirectory()) gez(`${d}/${f.name}`); else if (f.name.endsWith('.js')) for (const m of readFileSync(join(OYUN, d, f.name), 'utf8').matchAll(/\bname: *(['"`])((?:(?!\1).)*)\1/g)) adlar.push(`${d}/${f.name}\t${m[2]}`); } };
gez('shared'); adlar.sort();
if (process.env.YAZ) writeFileSync(TABAN, JSON.stringify(adlar, null, 0).replace(/","/g, '",\n"') + '\n');
const T = JSON.parse(readFileSync(TABAN, 'utf8'));
const say = L => L.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
const a = say(T), b = say(adlar);
for (const [k, n] of a) S.t(b.get(k) === n, `taban adı korunmuş: ${k}`, `taban ${n} · şimdi ${b.get(k) || 0}`);
for (const [k, n] of b) S.t(a.has(k), `tabanda olmayan yeni ad: ${k}`, n);
S.bitir({ ad: adlar.length, tekil: b.size });
