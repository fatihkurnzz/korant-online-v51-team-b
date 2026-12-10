// D-1 / S1 ölçüm aracı (Dünya Baskını kontrollü hayatta kalma baskısı). Ön kayıt: docs/B_KOORDINASYON/kanit_fable/b6/D1_S1_ON_KAYIT.md.
// Her savaş gerçek dispatch'ten geçer (battle.start → autoPlay → battle.finish; katkı sunucu tekrarından). Satırlar
// test/pve/koz_olc.mjs ile AYNI tohum karmasını ve alanları taşır (b2_koz_ozet.gear girdisi) ve ek olarak olay akışından
// hayatta kalma ölçüleri yazar: ölüm turu (toplam tur sayacı), en büyük tek boss vuruşu / kahraman azami canı, tam candan tek
// vuruşla ölüm, ulaşılan en yüksek öfke.
//   node tools/kabul/d1/s1_olc.mjs <oyun-son> <çıktı.jsonl>
//   ortam: S1K (kul_onyukle.mjs: kapali | from,full,turn,step,cap,hit; yalnız bu süreçte BASKIN.ofke), KIP (gear | zayif), N, OFF, LEVELS, GEAR (gear kipi), PATHS, ENRAGE (verilirse baskın kurulumuna yalnız bu süreçte
//          enrageTurn eklenir — ofke_onyukle.mjs; ürün kaynağı değişmez), Q (zayıf kip botPlayer kalitesi, varsayılan 0.3)
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { yukle, oyuncu, PATHS8, HAFTASONU, arg, list } from '../../../test/pve/ortak.mjs';
import { ofkeUygula } from './ofke_onyukle.mjs';
import { kulUygula } from './kul_onyukle.mjs';

const [root, outPath] = process.argv.slice(2);
if (!root || !outPath) { console.error('kullanım: s1_olc.mjs <oyun-son> <çıktı.jsonl>'); process.exit(2); }
const M = await yukle(root);
const KUL = await kulUygula(root, process.env.S1K); // üçüncü deneme (Kül Öfkesi): S1K verilmezse kaynaktaki BASKIN.ofke
const E = process.env.ENRAGE !== undefined && process.env.ENRAGE !== '' ? await ofkeUygula(root, Number(process.env.ENRAGE)) : 0;
const kip = arg('KIP', 'gear');
const N = +arg('N', 32), OFF = +arg('OFF', 7700000), paths = list('PATHS', PATHS8.join(','));
const levels = list('LEVELS', kip === 'zayif' ? '15,30,50,65' : '30,50,65').map(Number);
const gears = kip === 'zayif' ? [`q${arg('Q', '0.3')}`] : list('GEAR', 'standard4,rare5,rare7');
// koz_olc.mjs ile aynı karma (gear kipinde E=0 iken satırların ödeme alanları koz_olc ile bayt eşit olmalıdır)
const hash = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ (typeof x === 'number' ? x : [...String(x)].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7)), 2654435761) >>> 0), 2166136261 ^ OFF) >>> 0;
const done = new Set();
if (existsSync(outPath)) for (const l of readFileSync(outPath, 'utf8').split('\n')) if (l) { const r = JSON.parse(l); done.add([r.L, r.gear, r.path, r.k].join(':')); }

// Olay akışından hayatta kalma ölçüleri (tekrar oynatma: savaş sonucu değişmez)
function hayatta(s, actions) {
  const o = { olumTur: null, maxVurus: 0, tekVurus: 0, ofke: 0, kahramanCan: 0 };
  const hp = new Map();
  M.replay(s, actions, (b, events) => {
    for (const u of b.units) if (!hp.has(u.id)) hp.set(u.id, u.maxHp);
    const A = id => b.units.find(x => x.id === id);
    for (const ev of events) {
      if (ev.t === 'turn' && ev.enrage) o.ofke = Math.max(o.ofke, ev.enrage);
      if (ev.t === 'turn') for (const tk of ev.ticks || []) {
        const u = A(ev.u);
        if (u && u.side === 'A' && tk.hp !== undefined) { hp.set(u.id, tk.hp); if (tk.killed && o.olumTur === null) o.olumTur = b.turns; }
      }
      if (ev.t !== 'skill') continue;
      const src = A(ev.u);
      for (const f of ev.fx || []) {
        if (f.k !== 'dmg' || f.u === undefined) continue;
        const t = A(f.u);
        if (!t || t.side !== 'A') continue;
        const once = hp.get(t.id);
        if (src && src.boss && f.amt) {
          o.maxVurus = Math.max(o.maxVurus, f.amt / t.maxHp);
          if (f.killed && once >= t.maxHp) o.tekVurus++;
        }
        if (f.hp !== undefined) hp.set(t.id, f.hp);
        if (f.killed && o.olumTur === null) o.olumTur = b.turns;
      }
    }
  });
  const h = s.party[0];
  o.kahramanCan = h ? h.maxHp : 0;
  o.maxVurus = +o.maxVurus.toFixed(4);
  return o;
}

let n = 0; const t0 = Date.now();
for (const L of levels) for (const gear of gears) for (const path of paths) {
  const lines = [];
  for (let k = 0; k < N; k++) {
    if (done.has([L, gear, path, k].join(':'))) continue;
    const fac = k % 2 ? 'ocak' : 'sancak', seed = hash('baskin', L, gear, path, '', k);
    const p = oyuncu(M, path, L, gear, hash('p', L, path, k) % 100000, fac);
    const env = { now: HAFTASONU, rand: M.rng(seed >>> 0), dev: false };
    const b = M.apply(p, { type: 'battle.start', mode: 'baskin' }, env).battle;
    const s = M.setupOf(b), r = M.autoPlay(s);
    const hk = hayatta(s, r.actions);
    const res = M.apply(p, { type: 'battle.finish', id: b.id, actions: r.actions }, { now: HAFTASONU, rand: M.rng((seed + 1) >>> 0), dev: false });
    if (p.battle) throw Error('savaş kapanmadı');
    const kt = res.katki || null, sum = r.summary;
    lines.push(JSON.stringify({ L, gear, path, k, enrageTurn: s.enrageTurn || 0, ...(s.waves[0][0].ofke ? { kul: s.waves[0][0].ofke } : {}), bd: +sum.bossDamage.toFixed(5), old: sum.bossDamage >= 0.5 ? 1 : 0, turns: sum.turns, deaths: sum.deaths,
      ...hk,
      ...(kt ? { D: kt.D, H: kt.H, A: kt.A, M: kt.M, C: kt.C, Cn: kt.Cn, acts: kt.acts, eff: kt.eff, bHp: kt.bHp, ok: kt.ok ? 1 : 0, why: kt.why, sc: kt.sc, pay: kt.pay, ...(kt.payUnits === undefined ? {} : { payUnits: kt.payUnits }) } : {}) }));
    n++;
  }
  if (lines.length) appendFileSync(outPath, lines.join('\n') + '\n');
}
console.error(`s1_olc: ${n} savaş, ${Math.round((Date.now() - t0) / 1000)} sn, enrageTurn=${E}, kul=${JSON.stringify(KUL)}`);
