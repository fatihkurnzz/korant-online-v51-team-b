// Köz: 65 günlük benzetimdeki GERÇEK eşya dağılımıyla eski kural (boss hasarı ≥ %50 → 1 Köz) ile katkı sistemi (katki.js) karşılaştırması.
// Girdi: EKONOMI_65.mjs (SNAP) günlük oyuncu anlık görüntüleri. Hafta sonu günlerinin (Dünya Baskını açık) her birinde, o günün
// sonundaki kaydın kopyasıyla günlük hak kadar (BASKIN.tries) gerçek baskın savaşı oynanır (ortak.mjs savas: battle.start → autoPlay →
// battle.finish; katkı sunucu tekrarından). Eski ve yeni ödül AYNI savaştan hesaplanır (savaş sonucu iki kuralda aynı).
//   node --experimental-default-type=module test/pve/koz_gercek.mjs <oyun-son> <snap dizini> <çıktı.jsonl>   (ortam: OFF tohum ofseti)
import { readFileSync, readdirSync, appendFileSync, existsSync } from 'node:fs'; import { join } from 'node:path';
import { yukle, savas, arg } from './ortak.mjs';
const [root, dir, out] = process.argv.slice(2); const M = await yukle(root); const OFF = +arg('OFF', 0);
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map(l => { const r = JSON.parse(l); return `${r.dosya}:${r.day}`; }) : []);
const H = 3600000;
for (const f of readdirSync(dir).filter(x => x.startsWith('snap_') && x.endsWith('.jsonl')).sort()) {
  const lines = readFileSync(join(dir, f), 'utf8').split('\n').filter(Boolean);
  for (const l of lines) {
    const S = JSON.parse(l), now = S.at + H; // günün son oturumundan bir saat sonra (aynı gün)
    if (!M.raidOpen(now) || S.p.lvl < M.BASKIN.lvl || done.has(`${f}:${S.day}`)) continue;
    const eq = Object.values(S.p.heroes.h0.eq).map(id => S.p.items.find(i => i.id === id)).filter(Boolean);
    const rows = [];
    for (let k = 0; k < M.BASKIN.tries; k++) {
      const p = JSON.parse(JSON.stringify(S.p)); p.pots = { hp: Math.max(2, p.pots?.hp || 0), mp: Math.max(2, p.pots?.mp || 0) };
      const r = savas(M, p, { mode: 'baskin' }, now, (OFF + S.day * 7919 + k * 104729 + S.tier * 31 + f.length) >>> 0);
      const kt = r.res.katki || {}; rows.push({ bd: +r.sum.bossDamage.toFixed(4), eski: r.sum.bossDamage >= 0.5 ? 1 : 0, pay: kt.pay ?? null, ok: kt.ok ? 1 : 0, sc: kt.sc ?? null });
    }
    appendFileSync(out, JSON.stringify({ dosya: f, path: S.path, tier: S.tier, day: S.day, lvl: S.p.lvl, esya: eq.map(i => [i.b, i.g, i.p]), savas: rows }) + '\n');
  }
}
console.error('koz_gercek bitti');
