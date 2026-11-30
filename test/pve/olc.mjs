// Fable PvE ölçüm matrisi: bölge aşamaları (kademeler dahil), zindanlar, Avcı Seferi, etkinlik boss'ları, Akın ve
// grup modlarının doğal kurulumu. Her savaş gerçek dispatch'ten geçer (ortak.mjs: savas).
//   node --experimental-default-type=module test/pve/olc.mjs <oyun-son> <sistem> <çıktı.json>
//   sistem: stage | tier | depth | kule | seal | rift | well | baskin | clanboss | akin | banner | anit | siege
//   ortam: N (hücre başına tohum, yol başına), OFF (tohum ofseti; ayar ve doğrulama ayrı OFF kullanır), GEAR, LEVELS, PATHS
import { writeFileSync } from 'node:fs';
import { yukle, oyuncu, savas, odul, wilson, pct, mean, meanCi, PATHS8, T0, HAFTASONU, arg, list } from './ortak.mjs';

const [root, sys, outPath] = process.argv.slice(2);
if (!root || !sys) { console.error('kullanım: olc.mjs <oyun-son> <sistem> [çıktı.json]'); process.exit(2); }
const M = await yukle(root);
const N = +arg('N', 24), OFF = +arg('OFF', 7100000), paths = list('PATHS', PATHS8.join(','));
const hash = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ (typeof x === 'number' ? x : [...String(x)].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7)), 2654435761) >>> 0), 2166136261 ^ OFF) >>> 0;
const rows = [];
let battles = 0, replayChecks = 0;
const t0 = Date.now();

// Bir hücreyi N tohumla koşar. kur(p,k) → {args, now, pre}; olcu(r) → satır ek alanları
function hucre(meta, mk, kur, olcu = () => ({})) {
  const acc = { wins: 0, turns: [], deaths: 0, capped: 0, fac: { ocak: [0, 0], sancak: [0, 0] }, ek: [] , od: {} };
  for (let k = 0; k < N; k++) {
    const fac = k % 2 ? 'ocak' : 'sancak', seed = hash(sys, meta.L, meta.gear, meta.path, meta.sub ?? '', k);
    const p = mk(fac, hash('p', meta.L, meta.path, k) % 100000);
    const { args, now = T0, pre } = kur(p, k);
    if (pre) pre(p);
    const r = savas(M, p, args, now, seed, { kontrolReplay: k === 0 });
    battles++; if (k === 0) replayChecks++;
    const win = olcu.win ? olcu.win(r) : r.sum.winner === 'A';
    acc.wins += win; acc.turns.push(r.sum.turns); acc.deaths += r.sum.deaths || 0; acc.capped += r.capped;
    acc.fac[fac][0] += win; acc.fac[fac][1]++;
    const o = odul(r.res); for (const [kk, v] of Object.entries(o)) acc.od[kk] = (acc.od[kk] || 0) + v;
    acc.ek.push(olcu(r));
  }
  const [lo, hi] = wilson(acc.wins, N);
  const row = { sys, ...meta, N, wins: acc.wins, win: pct(acc.wins, N), lo, hi, turns: +mean(acc.turns).toFixed(1), deaths: +(acc.deaths / N).toFixed(2), capped: acc.capped,
    ocak: pct(...acc.fac.ocak), sancak: pct(...acc.fac.sancak), odul: Object.fromEntries(Object.entries(acc.od).map(([k, v]) => [k, +(v / N).toFixed(2)])) };
  // sayısal ek alanların ortalaması ve güven aralığı
  for (const key of Object.keys(acc.ek[0] || {})) { const a = acc.ek.map(x => x[key]).filter(x => typeof x === 'number'); if (a.length) { const [m, l, h] = meanCi(a); row[key] = +m.toFixed(3); row[key + '_ci'] = [+l.toFixed(3), +h.toFixed(3)]; } }
  rows.push(row);
  return row;
}
const plain = (path, L, gear) => (fac, k) => oyuncu(M, path, L, gear, k, fac);
const gears = (d) => list('GEAR', d);
const levels = (d) => list('LEVELS', d).map(Number);

if (sys === 'stage') {
  // Olağan kademe: her bölgenin her bloğundan 4. aşama (sıradan) ve 5. aşama (kapı/boss); oyuncu aşamanın seviyesinde.
  for (let z = 1; z <= 4; z++) for (let bi = 0; bi < 5; bi++) for (const n of [bi * 5 + 4, bi * 5 + 5]) {
    const def = M.stageDef(`${z}-${n}`); if (!def || def.lvl < 12) continue;
    for (const gear of gears('q0.2,q0.45,q0.8')) for (const path of paths)
      hucre({ L: def.lvl, gear, path, sub: def.id, kind: def.kind }, plain(path, def.lvl, gear), p => ({ args: { mode: 'stage', stage: def.id }, pre: p => { if (n > 1) p.stages[`${z}-${n - 1}`] = 3; else if (z > 1) p.stages[`${z - 1}-25`] = 3; } }));
  }
} else if (sys === 'tier') {
  // Çetin (1) ve Yaman (2) kademe, Sv 65, eşit bütçe planları. Önceki aşama açık sayılır.
  const sample = list('STAGES', '1-4,1-25,2-14,2-25,3-9,3-25,4-4,4-20,4-24,4-25');
  for (const tier of [1, 2]) for (const id of sample) {
    const def = M.stageDef(id, tier), [z, n] = id.split('-').map(Number);
    for (const gear of gears('standard4,rare5,rare7')) for (const path of paths)
      hucre({ L: 65, gear, path, sub: `${id}@${tier}`, kind: def.kind, tier }, plain(path, 65, gear), () => ({ args: { mode: 'stage', stage: id, tier }, pre: p => {
        const st = ((p.tstages ||= {})[tier] ||= {}); if (n > 1) st[`${z}-${n - 1}`] = 3; else if (z > 1) st[`${z - 1}-25`] = 3; else (tier === 1 ? p.stages : p.tstages[tier - 1] ||= {})['4-25'] = 3;
      } }));
  }
} else if (sys === 'depth') {
  const F = { 30: [2, 5], 50: [22, 25], 65: [37, 40, 45, 50, 53, 55, 58, 60] };
  for (const L of levels('30,50,65')) for (const f of F[L]) for (const gear of gears('standard4,rare5,rare7')) for (const path of paths)
    hucre({ L, gear, path, sub: f, boss: f % 5 === 0 }, plain(path, L, gear), () => ({ args: { mode: 'depth' }, pre: p => { delete p.depthC; p.depth = f - 1; } }));
} else if (sys === 'kule') {
  for (const f of list('FLOORS', '1,5,10,20,30,40,50,60').map(Number)) for (const gear of gears('standard4,rare5,rare7')) for (const path of paths)
    hucre({ L: 65, gear, path, sub: f, boss: f % 10 === 0 }, plain(path, 65, gear), () => ({ args: { mode: 'kule' }, pre: p => { p.kule = f - 1; } }));
} else if (sys === 'seal') {
  for (const L of levels('30,50,65')) for (const gear of gears('standard4,rare5,rare7')) for (const path of paths)
    hucre({ L, gear, path }, plain(path, L, gear), () => ({ args: { mode: 'seal' } }), r => ({ bossDamage: r.sum.bossDamage || 0 }));
} else if (sys === 'rift') {
  for (const L of levels('50,65')) for (const gear of gears('standard4,rare5,rare7')) for (const path of paths)
    hucre({ L, gear, path }, plain(path, L, gear), () => ({ args: { mode: 'rift' }, now: HAFTASONU }), r => ({ wave: r.sum.winner === 'A' ? 3 : r.sum.wave }));
} else if (sys === 'well') {
  // Rota: 3. seçim (route[2]=1) "Derin Av Rotası" (avci.js: aynı ödül, 9–10. dalga yüksek zorluk) ayrı hücre; ilk iki seçim
  // halk bitinden (k&1) bağımsız döner (önceki sürümde rota biti halkla karışıyordu).
  for (const L of levels('30,50,65')) for (const deep of [0, 1]) for (const gear of gears('standard4,rare5,rare7')) for (const path of paths)
    hucre({ L, gear, path, sub: deep ? 'derin' : 'std' }, plain(path, L, gear), (p, k) => ({ args: { mode: 'well', route: [k >> 1 & 1, k >> 2 & 1, deep] } }),
      Object.assign(r => ({ cleared: r.res.cleared, stones: r.res.loot.filter(x => x.t === 'stone').reduce((a, x) => a + x.n, 0) }), { win: r => r.sum.winner === 'A' }));
} else if (sys === 'baskin') {
  for (const L of levels('30,50,65')) for (const gear of gears('standard4,rare7')) for (const path of paths)
    hucre({ L, gear, path }, plain(path, L, gear), () => ({ args: { mode: 'baskin' }, now: HAFTASONU }),
      Object.assign(r => ({ bossDamage: r.sum.bossDamage, ember: r.res.loot.some(x => x.t === 'ember') ? 1 : 0, akce: r.res.akce }), { win: r => r.sum.bossDamage >= 0.5 }));
} else if (sys === 'clanboss') {
  for (const L of levels('30,50,65')) for (const diff of [0, 1, 2]) for (const gear of gears('standard4,rare7')) for (const path of paths)
    hucre({ L, gear, path, sub: diff }, plain(path, L, gear), () => ({ args: { mode: 'clanboss' }, pre: p => { p.clan = 'fixture'; p.hunt = { day: M.dayKey(T0), clan: 'fixture', diff }; } }),
      Object.assign(r => ({ bossDamage: r.sum.bossDamage, damage: r.res.damage, akce: r.res.akce }), { win: r => r.sum.bossDamage >= 0.999 }));
} else if (sys === 'akin') {
  for (const L of levels('30,50,65')) for (const gear of gears('standard4,rare5,rare7')) for (const path of paths)
    hucre({ L, gear, path }, plain(path, L, gear), () => ({ args: { mode: 'akin' }, now: HAFTASONU }),
      Object.assign(r => ({ score: r.res.score, kills: r.sum.kills.length, stone: r.res.score >= M.RULES.akin.stoneAt ? 1 : 0, ember: r.res.score >= M.RULES.akin.emberAt ? 1 : 0 }), { win: r => r.sum.winner === 'A' }));
} else if (sys === 'banner' || sys === 'anit' || sys === 'siege') {
  // Doğal kurulum: modun kendi müttefik/rakip üretimiyle (battle.start). Grup modlarında rakip partiyi motorun YZ'si oynar.
  const Ls = { banner: '40,50,65', anit: '20,35,50,65', siege: '40,50,65' }[sys];
  for (const L of levels(Ls)) for (const gear of gears('q0.3,q0.8')) for (const path of paths)
    hucre({ L, gear, path }, plain(path, L, gear), () => ({ args: { mode: sys }, pre: p => { p.clan = 'fixture'; } }),
      sys === 'banner' ? r => ({ points: r.res.points }) : sys === 'siege' ? r => ({ score: r.res.score, cleared: r.sum.winner === 'A' ? 4 : r.sum.wave }) : r => ({ monDown: r.res.anit?.monDown ? 1 : 0, share: r.res.anit?.share ?? 0 }));
} else { console.error('bilinmeyen sistem', sys); process.exit(2); }

const out = { sys, root, N, OFF, battles, replayChecks, sec: Math.round((Date.now() - t0) / 1000), rows };
if (outPath) writeFileSync(outPath, JSON.stringify(out));
// Kısa özet: hücre grubu (L, gear, sub) için yol bazında oran ve en büyük fark
const groups = new Map();
for (const r of rows) { const g = [r.L, r.gear, r.sub ?? ''].join(' '); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(r); }
for (const [g, rs] of groups) {
  const ws = rs.map(r => r.win), spread = Math.max(...ws) - Math.min(...ws);
  console.log(`${sys} ${g.padEnd(22)} ${rs.map(r => `${r.path}:${r.win}`).join(' ')}  | yayılım ${spread.toFixed(0)}${rs.some(r => r.capped) ? ' CAP' : ''}`);
}
console.error(`${sys}: ${battles} savaş, ${out.sec} sn`);
