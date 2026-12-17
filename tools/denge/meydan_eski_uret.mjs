// Eski motor sürümlerinin (v91, v92) Meydan uzmanlık/kurulum tablolarını güncel tabloya göre FARK olarak üretir.
//   node tools/denge/meydan_eski_uret.mjs [--denetle]
// Neden: tablo v91–v93 boyunca motor sürümü artırılmadan değişti; o sürümlerde başlamış bire bir düello kayıtları güncel tabloyla
// farklı oynuyordu. Her sürüm için o sürümün SON commit'indeki tablo esas alınır (sürüm artmadan hemen önceki, kayıtta kalabilecek durum):
//   v91 → bddae7a4~1 (tablo 7df8675b) · v92 → 10be0432~1 (tablo ca728f7f) · v93 → güncel tablo (A4, 1d6124fb; v94'e dek değişmedi).
// Çıktı oyun-son/shared/meydan-denge-eski.js elle düzenlenmez. Git geçmişi gerekir; --denetle çıktının güncel olduğunu doğrular.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), HEDEF = path.join(KOK, 'oyun-son/shared/meydan-denge-eski.js');
const SURUM = { 91: 'bddae7a4~1', 92: '10be0432~1' };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'meydan-eski-'));
const yukle = async (ad, govde) => { const f = path.join(tmp, ad + '.mjs'); fs.writeFileSync(f, govde); return import(pathToFileURL(f)); };
const G = await yukle('guncel', fs.readFileSync(path.join(KOK, 'oyun-son/shared/meydan-denge.js'), 'utf8').replace(/^import .*$/gm, ''));
const es = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fark = (eski, yeni) => { const d = {}; for (const k of new Set([...Object.keys(eski), ...Object.keys(yeni)])) if (!es(eski[k], yeni[k])) d[k] = k in eski ? eski[k] : null; return d; };
const ust = o => Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v !== 'object' || v === null));
const cikti = {}, kayit = {};
for (const [v, c] of Object.entries(SURUM)) {
  const sha = execFileSync('git', ['-C', KOK, 'rev-parse', c], { encoding: 'utf8' }).trim();
  const E = await yukle('v' + v, execFileSync('git', ['-C', KOK, 'show', sha + ':oyun-son/shared/meydan-denge.js'], { encoding: 'utf8', maxBuffer: 1 << 26 }).replace(/^import .*$/gm, ''));
  cikti[v] = { U: { ...ust(E.MEYDAN_UZMAN), S: fark(E.MEYDAN_UZMAN.S, G.MEYDAN_UZMAN.S) }, K: { ...ust(E.MEYDAN_KURULUM), K: fark(E.MEYDAN_KURULUM.K, G.MEYDAN_KURULUM.K) } };
  if (!es(E.MEYDAN_DENGE, G.MEYDAN_DENGE)) throw new Error(`v${v}: v90 eşleşme tablosu (MEYDAN_DENGE) da farklı; kapsam dışı`);
  kayit[v] = sha;
}
const govde = `// OTOMATİK ÜRETİLİR (tools/denge/meydan_eski_uret.mjs); elle düzenlenmez.
// v91 ve v92 motor sürümlerinin SON commit'lerindeki Meydan uzmanlık (S) ve kurulum (K) tablolarının güncel tabloya göre farkı.
// Yalnız o sürümlerde başlamış bire bir düello kayıtlarının birebir tekrarı için kullanılır (meydan-denge.js eskiTablo); v93+ güncel tabloyu kullanır.
// Kaynak: ${Object.entries(kayit).map(([v, s]) => `v${v} = ${s}`).join(' · ')}. null = o sürümde bu seviye satırı yoktu.
export const MEYDAN_ESKI = ${JSON.stringify(cikti)};
`;
if (process.argv.includes('--denetle')) { const ayni = fs.existsSync(HEDEF) && fs.readFileSync(HEDEF, 'utf8') === govde; console.log(ayni ? 'meydan-denge-eski.js güncel' : 'meydan-denge-eski.js GÜNCEL DEĞİL'); fs.rmSync(tmp, { recursive: true }); process.exit(ayni ? 0 : 1); }
fs.writeFileSync(HEDEF, govde); fs.rmSync(tmp, { recursive: true });
console.log(JSON.stringify({ hedef: path.relative(KOK, HEDEF), bayt: govde.length, satir: Object.fromEntries(Object.entries(cikti).map(([v, t]) => [v, { S: Object.keys(t.U.S).length, K: Object.keys(t.K.K).length, ustU: ust(t.U), ustK: ust(t.K) }])) }));
