// Köz: 65 günlük benzetimdeki GERÇEK eşya dağılımıyla eski kural (boss hasarı ≥ %50 → 1 Köz) ile katkı sistemi (katki.js) karşılaştırması.
// Girdi: EKONOMI_65.mjs (SNAP) günlük oyuncu anlık görüntüleri. Hafta sonu günlerinin (Dünya Baskını açık) her birinde, o günün
// sonundaki kaydın kopyasıyla günlük hak kadar (BASKIN.tries) gerçek baskın savaşı oynanır (ortak.mjs savas: battle.start → autoPlay →
// battle.finish; katkı sunucu tekrarından). Eski ve yeni ödül AYNI savaştan hesaplanır (savaş sonucu iki kuralda aynı).
//   node --experimental-default-type=module test/pve/koz_gercek.mjs <oyun-son> <snap dizini> <çıktı.jsonl>   (ortam: OFF tohum ofseti, N savaş/anlık görüntü)
// Günlük hak 3'tür; N > 3 beklenen değeri daha az gürültüyle ölçer (toplam = anlık görüntü ortalaması × 3 × hafta sonu günü).
import { readFileSync, readdirSync, appendFileSync, existsSync } from 'node:fs'; import { join } from 'node:path';
import { yukle, savas, arg } from './ortak.mjs';
const [root, dir, out] = process.argv.slice(2); const M = await yukle(root); const OFF = +arg('OFF', 0), N = +arg('N', 0); // N: anlık görüntü başına savaş (varsayılan günlük hak; beklenen değer için artırılabilir)
const seedIndex = process.env.SEED_INDEX === undefined ? null : Number(process.env.SEED_INDEX);
if (seedIndex !== null && (!Number.isInteger(seedIndex) || seedIndex < 0 || seedIndex >= 32768 || !N || N > 1024)) {
  throw new Error('SEED_INDEX veya anlık görüntü tohum sayısı geçersiz');
}
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map(l => { const r = JSON.parse(l); return `${r.dosya}:${r.day}`; }) : []);
const SECIM = arg('SECIM', '') ? new Set(JSON.parse(readFileSync(arg('SECIM', ''), 'utf8'))) : null; // katmanlı örnekleme: yalnız bu 'dosya:gün' anlık görüntüleri
const H = 3600000, hs = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261) % 1000003;
for (const f of readdirSync(dir).filter(x => x.startsWith('snap_') && x.endsWith('.jsonl')).sort()) {
  const lines = readFileSync(join(dir, f), 'utf8').split('\n').filter(Boolean);
  for (const l of lines) {
    const S = JSON.parse(l), now = S.at + H; // günün son oturumundan bir saat sonra (aynı gün)
    if (!M.raidOpen(now) || S.p.lvl < M.BASKIN.lvl || done.has(`${f}:${S.day}`) || (SECIM && !SECIM.has(`${f}:${S.day}`))) continue;
    const eq = Object.values(S.p.heroes.h0.eq).map(id => S.p.items.find(i => i.id === id)).filter(Boolean);
    const rows = [];
    const pJson = JSON.stringify(S.p);
    for (let k = 0; k < (N || M.BASKIN.tries); k++) {
      const p = JSON.parse(pJson); p.pots = { hp: Math.max(2, p.pots?.hp || 0), mp: Math.max(2, p.pots?.mp || 0) };
      // An odd multiplier permutes uint32 keys. Separate trajectories, dates and repeats occupy disjoint keys.
      const seed = seedIndex === null
        ? (OFF + S.day * 7919 + k * 104729 + hs(f)) >>> 0
        : (OFF + Math.imul(((seedIndex * 128 + S.day - 1) * 1024 + k), 0x9e3779b1)) >>> 0;
      const r = savas(M, p, { mode: 'baskin' }, now, seed);
      const kt = r.res.katki || {}; rows.push({ bd: +r.sum.bossDamage.toFixed(4), eski: r.sum.bossDamage >= 0.5 ? 1 : 0, pay: kt.pay ?? null, ...(kt.payUnits === undefined ? {} : { payUnits: kt.payUnits }), ok: kt.ok ? 1 : 0, sc: kt.sc ?? null, D: kt.D, H: kt.H, A: kt.A, M: kt.M, C: kt.C, acts: kt.acts, eff: kt.eff, bHp: kt.bHp, ...(seedIndex === null ? {} : { seed }) });
    }
    appendFileSync(out, JSON.stringify({ dosya: f, path: S.path, tier: S.tier, day: S.day, lvl: S.p.lvl, esya: eq.map(i => [i.b, i.g, i.p]), savas: rows }) + '\n');
  }
}
console.error('koz_gercek bitti');
