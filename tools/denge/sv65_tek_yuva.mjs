// B2 · Sv65 Köz nedensel teşhisi — tek yasal yuva değişimi, AYNI savaş tohumu (REV02 §4).
// Zincir: Stat → gerçekleşen savaş olayı → D/H/A/M/C → ham katkı → bileşen tavanları → destek tavanı → ödeme.
// Her (uzmanlık, k) için resmî fikstürün Nadir +5 oyuncusu (PLANS_R33 rare7, artı min(5,p)) taban alınır; rare7 planında +5'ten
// yüksek olan HER yuva tek tek resmî +7 planındaki artısına çıkarılır (diğer yuvalar sabit), ayrıca tam rare7. Hepsi aynı tohumla
// gerçek dispatch (battle.start → autoPlay → battle.finish) ile oynanır. Salt ölçüm; kural, fikstür, ödeme değişmez.
//   node --experimental-default-type=module tools/denge/sv65_tek_yuva.mjs <oyun-son> <çıktı.jsonl>
//   ortam: K (eş başına savaş, varsayılan 200), OFF (geliştirici tohum tabanı), L (varsayılan 65), PATHS
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { yukle, oyuncu, savas, PATHS8, HAFTASONU, arg, list } from '../../test/pve/ortak.mjs';

const [root, out] = process.argv.slice(2);
if (!root || !out) { console.error('kullanım: sv65_tek_yuva.mjs <oyun-son> <çıktı.jsonl>'); process.exit(2); }
const M = await yukle(root);
const K = +arg('K', 200), OFF = +arg('OFF', 0), L = +arg('L', 65), paths = list('PATHS', PATHS8.join(','));
if (!OFF) throw Error('OFF (geliştirici tohum tabanı) zorunlu');
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map(l => { const r = JSON.parse(l); return `${r.path}:${r.k}`; }) : []);
const STAT = ['maxHp', 'atk', 'mag', 'def', 'spd', 'crit', 'critDmg', 'fire', 'bolt', 'pen', 'maxMp'];
for (const [pi, path] of paths.entries()) {
  for (let k = 0; k < K; k++) {
    if (done.has(`${path}:${k}`)) continue;
    const fac = k % 2 ? 'ocak' : 'sancak', pk = (pi * 7919 + k * 104729) % 100000;
    const p5 = oyuncu(M, path, L, 'rare5', pk, fac), p7 = oyuncu(M, path, L, 'rare7', pk, fac);
    const eq5 = p5.heroes.h0.eq, eq7 = p7.heroes.h0.eq;
    const fark = Object.keys(eq7).filter(s => {
      const a = p5.items.find(i => i.id === eq5[s]), b = p7.items.find(i => i.id === eq7[s]);
      if (!a || !b || a.b !== b.b || a.g !== b.g || a.id !== b.id) throw Error(`plan yuvası eşleşmiyor ${path} ${s}`);
      return b.p !== a.p;
    });
    const seed = (OFF + Math.imul(pi * 4096 + k, 0x9e3779b1)) >>> 0;
    const varyant = [['r5', null], ...fark.map(s => [`s:${s}`, s]), ['r7', '*']];
    const satirlar = [];
    for (const [ad, yuva] of varyant) {
      const p = JSON.parse(JSON.stringify(p5));
      const yuvalar = yuva === '*' ? fark : yuva ? [yuva] : [];
      for (const s of yuvalar) { const it = p.items.find(i => i.id === p.heroes.h0.eq[s]); it.p = p7.items.find(i => i.id === eq7[s]).p; }
      const st = M.heroStats(p, 'h0'), u = M.heroUnit(p, 'h0');
      const r = savas(M, p, { mode: 'baskin' }, HAFTASONU, seed);
      const kt = r.res.katki || {};
      const yuvaBilgi = yuvalar.map(s => { const it = p.items.find(i => i.id === p.heroes.h0.eq[s]); return [s, it.b, it.p, M.maxPlusOf(it)]; });
      satirlar.push(JSON.stringify({ path, k, fac, seed, varyant: ad, yuvalar: yuvaBilgi,
        stat: Object.fromEntries(STAT.map(x => [x, x === 'maxMp' ? u.maxMp : st[x]])), dr: st.mods.dr,
        D: kt.D, H: kt.H, A: kt.A, M: kt.M, C: kt.C, Cn: kt.Cn, acts: kt.acts, eff: kt.eff, foeActs: kt.foeActs, bHp: kt.bHp,
        ok: kt.ok ? 1 : 0, sc: kt.sc, payUnits: kt.payUnits, turns: r.sum.turns, deaths: r.sum.deaths, bd: r.sum.bossDamage }));
    }
    appendFileSync(out, satirlar.join('\n') + '\n');
  }
}
console.error('sv65_tek_yuva bitti');
