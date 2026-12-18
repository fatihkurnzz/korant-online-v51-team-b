// P8 A2-07 · Han arşivleyicisi (tools/kabul/han/han_arsivle.py): büyük `kesif` nesnesi düşmez, eksik alan sıfır sayılmaz,
// Keşif rotasında Keşif başlamadıysa durur, çıktı belirlenimci. Eski mühürlü kosular.jsonl.gz ve SHA256SUMS'a dokunulmaz.
//   node --experimental-default-type=module test/birim/han_arsiv.mjs <oyun-son>
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync, execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { createHash as sha } from 'node:crypto';
const KOK = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const ARAC = join(KOK, 'tools/kabul/han/han_arsivle.py');
let n = 0;
const tamam = (ad, f) => { f(); n++; console.log('GECTI', ad); };
const kesifSifir = { start: 0, claim: 0, red: [], asama: {} };
const kesifBuyuk = { start: 160, claim: 151, red: [], asama: Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`${1 + (i % 4)}-${10 + i}`, 3 + i])) };
const ham = (rota, kesif, ek = {}) => ({ checks: 2900, seedOffset: 610000001, policyCap: 70, rota, hanHak: 2, scope: 'deneme', kural: { share: 0.25 },
  rows: [{ rota, path: 'agu', race: 'sancak', tier: 'normal', begin: { lvl: 1 }, end: { lvl: 65 }, ledger: [{ g: 1 }], days: [{ d: 1 }], first65: 40,
    paid: 0, bronzeDays: 0, fights: 10, wins: 9, ...(kesif === undefined ? {} : { kesif }), han: { claim: 2 }, ...ek }] });
const kos = (dosyalar) => {
  const d = mkdtempSync(join(tmpdir(), 'han_arsiv_'));
  try {
    for (const [ad, j] of Object.entries(dosyalar)) writeFileSync(join(d, ad), JSON.stringify(j));
    const r = spawnSync('python3', ['-I', ARAC, d, join(d, 'cikti.jsonl.gz')], { encoding: 'utf8' });
    const veri = r.status === 0 ? readFileSync(join(d, 'cikti.jsonl.gz')) : null;
    return { rc: r.status, hata: r.stderr, veri, satir: veri ? gunzipSync(veri).toString('utf8').trim().split('\n').map(JSON.parse) : null };
  } finally { rmSync(d, { recursive: true, force: true }); }
};
tamam('büyük kesif (≥ 300 karakter) arşivde kalır, değerler birebir; aktif rotada sıfır kesif sıfır kalır', () => {
  assert.ok(JSON.stringify(kesifBuyuk).length >= 300);
  const R = kos({ 'h_1_agu_2_2_0_k4x4.json': ham('k4x4', kesifBuyuk), 'h_1_agu_2_2_0_aktif.json': ham('aktif', kesifSifir) });
  assert.equal(R.rc, 0, R.hata); assert.equal(R.satir.length, 2);
  const k = R.satir.find(x => x.rota === 'k4x4'), a = R.satir.find(x => x.rota === 'aktif');
  assert.deepEqual(k.kesif, kesifBuyuk); assert.deepEqual(a.kesif, kesifSifir);
  for (const x of R.satir) { assert.ok(!('days' in x) && !('ledger' in x)); assert.deepEqual(x.disarida, ['days', 'ledger']); }
});
tamam('eksik kesif sıfır sayılmaz: araç durur, çıktı yazılmaz', () => {
  const R = kos({ 'h_1_agu_2_2_0_k4x4.json': ham('k4x4', undefined) });
  assert.notEqual(R.rc, 0); assert.match(R.hata, /alan yok/); assert.equal(R.veri, null);
  const A = kos({ 'h_1_agu_2_2_0_aktif.json': ham('aktif', undefined) });
  assert.notEqual(A.rc, 0, 'aktif rotada da eksik alan sıfır sayılmamalı');
});
tamam('Keşif rotasında Keşif başlamadıysa durur', () => {
  const R = kos({ 'h_1_agu_2_2_0_k4x4.json': ham('k4x4', { ...kesifSifir }) });
  assert.notEqual(R.rc, 0); assert.match(R.hata, /Keşif başlatmamış/);
});
tamam('tanımsız yeni alan sessizce atılmaz', () => {
  const R = kos({ 'h_1_agu_2_2_0_aktif.json': ham('aktif', kesifSifir, { yeniAlan: 1 }) });
  assert.notEqual(R.rc, 0); assert.match(R.hata, /tanımsız alan/);
});
tamam('aynı girdi iki koşuda bayt-eş çıktı', () => {
  const g = { 'h_1_agu_2_2_0_k4x4.json': ham('k4x4', kesifBuyuk), 'h_2_otaci_3_3_0_aktif.json': ham('aktif', kesifSifir) };
  const a = kos(g), b = kos(g); assert.equal(sha('sha256').update(a.veri).digest('hex'), sha('sha256').update(b.veri).digest('hex'));
});
tamam('eski mühürlü arşiv ve SHA256SUMS değişmedi', () => {
  const d = join(KOK, 'docs/fable/kanit/v7/f04/han');
  const s = readFileSync(join(d, 'SHA256SUMS'), 'utf8').split('\n').filter(Boolean).map(l => l.split(/\s+/));
  // Mühürlü listedeki han_zaman.log kökteki .gitignore (*.log) nedeniyle hiç depoya girmedi; temiz klonda yoktur.
  // Yalnız depoda izlenmeyen *.log yokluğu kabul edilir (ve yazılır); diğer her dosya bulunmalı ve özeti birebir tutmalı.
  // Git yoksa (ör. git archive kopyası) izlenen küme yalnız eldeki dosyalardır; .log dışındaki her eksik yine hata verir.
  let izlenen;
  try { izlenen = new Set(execFileSync('git', ['-C', KOK, 'ls-files', '--', 'docs/fable/kanit/v7/f04/han'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean).map(x => x.split('/').pop())); }
  catch { izlenen = new Set(s.map(([, f]) => f).filter(f => existsSync(join(d, f)))); console.log('  not: git deposu yok; izlenen küme diskteki dosyalardan alındı'); }
  if (!izlenen.size) izlenen = new Set(s.map(([, f]) => f).filter(f => existsSync(join(d, f))));
  let dogrulanan = 0;
  for (const [h, f] of s) {
    if (!existsSync(join(d, f)) && f.endsWith('.log') && !izlenen.has(f)) { console.log(`  not: ${f} mühürlü listede, depoda izlenmiyor (.gitignore *.log); özeti doğrulanmadı`); continue; }
    assert.equal(sha('sha256').update(readFileSync(join(d, f))).digest('hex'), h, f); dogrulanan++;
  }
  assert.ok(s.some(([, f]) => f === 'kosular.jsonl.gz') && izlenen.has('kosular.jsonl.gz') && dogrulanan >= s.length - 1);
});
console.log(`han_arsiv: ${n} test GECTI`);
