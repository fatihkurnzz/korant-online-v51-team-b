// Node'da autoPlay ile tam savaş oynatır ve C# köprü testinin (MotorTest) karşılaştırması için JSON yazar.
// Kullanım (depo kökünden): node unity/tools/oto_oyna.mjs [kurulum.json yolu] [tohum1,tohum2,…] [zor]
// Çıktı: [{ seed, kurulum (kullanılan kurulumun JSON metni), actions, summary, olaylar: [her advance()'ın events JSON metni] }, …]
// Tohum verilmezse kurulumdaki tohum. 'zor': dalgalardaki yaratıkların canı ×5, saldırısı ×2,6 (uzun savaş, ölüm, iksir, diriltme
// yollarını da sınamak için; yalnız bu test kurulumu, oyun verisi değişmez). 'duello': partiden iki kahraman (tohum % 3'e göre çift) bire bir
// Meydan düellosu (soloPvp: drawOnCap, tek dalga, iki kahraman) — meydan-denge.js (Math.exp/log) ve akıllı oto yolunu sınar. Her tohumda autoPlay'in hamle listesi ve özeti, adım adım oynatılan savaşla da doğrulanır.
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const { Battle, autoPlay } = await import(pathToFileURL(resolve(ROOT, 'oyun-son', 'shared', 'battle.js')).href);
const yol = process.argv[2] || resolve(ROOT, 'unity', 'KorantKesit', 'Assets', 'StreamingAssets', 'kesit', 'kurulum.json');
const metin = readFileSync(yol, 'utf8');
const tohumlar = process.argv[3] ? process.argv[3].split(',').map(s => Number(s) >>> 0) : [JSON.parse(metin).seed];
const kip = process.argv[4] || '';
const zorla = s => kip === 'duello' ? { party: [s.party[[0, 1, 0][s.seed % 3]]], waves: [[s.party[[1, 2, 2][s.seed % 3]]]], seed: s.seed, turnCap: 80, drawOnCap: true, v: s.v }
  : kip === 'zor' ? { ...s, waves: s.waves.map(w => w.map(u => ({ ...u, maxHp: u.maxHp * 5, atk: Math.round(u.atk * 2.6), mag: Math.round((u.mag || 0) * 2.6) }))) } : s;

const sonuc = tohumlar.map(seed => {
  const kurulum = JSON.stringify(zorla({ ...JSON.parse(metin), seed })), kur = () => JSON.parse(kurulum);
  const ap = autoPlay(kur());
  const b = new Battle(kur()), olaylar = [], actions = [];
  let r = b.advance(); olaylar.push(JSON.stringify(r.events));
  while (!r.over) { const c = b.autoChoice(); actions.push(c); r = b.advance(c); olaylar.push(JSON.stringify(r.events)); }
  if (JSON.stringify(actions) !== JSON.stringify(ap.actions) || JSON.stringify(b.summary()) !== JSON.stringify(ap.summary)) throw new Error('autoPlay ile adım adım oynatma farklı: ' + seed);
  return { seed, kurulum, actions: ap.actions, summary: ap.summary, olaylar };
});
process.stdout.write(JSON.stringify(sonuc));
