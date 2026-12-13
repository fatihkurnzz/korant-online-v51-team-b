// DS-12: savaş RNG'si ile ödül/kurulum RNG'si (env.rand) aynı akışı paylaşıyor mu?
// Yöntem: gerçek game.apply (battle.start → battle.act × n → battle.finish), env.rand ve env.nonce SAYAÇLI tohumlu üreteçler.
//  (1) her evrede env.rand / env.nonce tüketimi sayılır; (2) aynı start + aynı nonce dizisi, finish'te FARKLI env.rand akışı ve araya
//  'UI' tüketimi (k ek çağrı) → savaş özeti ve olay sayısı aynı mı, yalnız ganimet mi değişiyor?
// node ds12_rng.mjs <oyun-son> <çıktı.json>
import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import fs from 'node:fs';
const [kokArg, cikti] = process.argv.slice(2); const kok = resolve(kokArg);
const L = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const O = { bots: await L('bots'), game: await L('game'), modes: await L('modes'), hero: await L('hero'), rng: await L('rng'), content: await L('content'), battle: await L('battle') };
const now = Date.parse('2026-11-28T12:15:00+03:00');
const sayacli = (seed) => { const g = O.rng.rng(seed); const f = () => { f.n++; return g(); }; f.n = 0; return f; };
const STAGES = ['1-5', '2-15', '3-20', '4-12'];
const KIPLER = [['stage', s => ({ mode: 'stage', stage: STAGES[s % 4], tier: 0 })], ['depth', () => ({ mode: 'depth' })], ['kule', () => ({ mode: 'kule' })], ['rift', () => ({ mode: 'rift' })], ['akin', () => ({ mode: 'akin' })], ['well', () => ({ mode: 'well' })], ['seal', () => ({ mode: 'seal' })], ['banner', () => ({ mode: 'banner' })]];
const kur = (seed, lvl) => { const p = O.bots.botPlayer(seed, lvl, 0.9, 'sancak'); delete p.bot; p.tut && (p.tut.end = 'skip'); p.createdAt = now - 30 * 86400000; p.energy = 999; p.seals = 5; p.pots = { hp: 5, mp: 5 };
  if (p.daily) p.daily.day = O.content.dayKey(now); if (p.weekly) p.weekly.week = O.content.weekKey(now); p.depth = seed % 30; p.kule = seed % 20;
  p.stages ||= {}; p.tstages ||= {}; p.p35TierLegacy = [1, 1]; for (const z of [1, 2, 3, 4]) for (let n = 1; n <= 25; n++) { p.stages[`${z}-${n}`] = 3; for (const t of [1, 2]) (p.tstages[t] ||= {})[`${z}-${n}`] = 3; } return p; };
const kopya = o => JSON.parse(JSON.stringify(o));
const kosu = (p0, req, finishSeed, uiEk) => {
  const p = kopya(p0); const rS = sayacli(11), nz = sayacli(22), sayac = {};
  const env = (rand, extra = {}) => ({ now, rand, dev: true, kor: true, nonce: () => Math.floor(nz() * 4294967296) >>> 0, guard: false, ...extra });
  const st = O.game.apply(p, { type: 'battle.start', ...req }, env(rS)); sayac.start = { rand: rS.n }; const b = p.battle;
  const bt = new O.battle.Battle(O.modes.setupOf(b)); let r = bt.advance(), i = 0; const rA = sayacli(33); const n0 = nz.n;
  while (!r.over && i < 5000) { const c = bt.autoChoice(); const res = O.game.apply(p, { type: 'battle.act', id: b.id, i, c }, env(rA)); const nzv = res?.result?.nz ?? res?.nz ?? p.battle.nz[i]; r = bt.advance(c, nzv); i++; }
  sayac.act = { rand: rA.n, nonce: nz.n - n0, hamle: i };
  const rF = sayacli(finishSeed); for (let k = 0; k < uiEk; k++) rF(); const f0 = rF.n;
  const fin = O.game.apply(p, { type: 'battle.finish', id: b.id }, env(rF, { now: now + 3600000 })); sayac.finish = { rand: rF.n - f0 };
  const R = fin.result || fin; const loot = JSON.stringify(R.loot || []);
  return { sayac, ozet: JSON.stringify({ win: R.win, stars: R.stars, xp: R.xp, turns: bt.summary().turns, wave: bt.summary().wave }), loot, akce: R.akce };
};
const out = { kok, sonuc: [], hata: [] };
for (let s = 0; s < 40; s++) {
  const [kip, mk] = KIPLER[s % KIPLER.length]; const seed = 9100 + s * 31; const req = mk(s);
  try {
    const p0 = kur(seed, [20, 30, 45, 60][s % 4]);
    const A = kosu(p0, req, 101, 0), B = kosu(p0, req, 202, 0), C = kosu(p0, req, 101, 7);
    out.sonuc.push({ kip, seed, sayacA: A.sayac, savasAyni_AB: A.ozet === B.ozet, savasAyni_AC: A.ozet === C.ozet, ganimetFarkli_AB: A.loot !== B.loot, ganimetFarkli_AC: A.loot !== C.loot, ozet: A.ozet });
  } catch (e) { out.hata.push({ kip, seed, e: String(e.code || e.message).slice(0, 120) }); }
}
const S = out.sonuc; out.toplam = { n: S.length, savasHepAyni: S.every(x => x.savasAyni_AB && x.savasAyni_AC), actRandToplam: S.reduce((a, x) => a + x.sayacA.act.rand, 0), actNonce: S.reduce((a, x) => a + x.sayacA.act.nonce, 0), hamle: S.reduce((a, x) => a + x.sayacA.act.hamle, 0), finishRandMin: Math.min(...S.map(x => x.sayacA.finish.rand)), finishRandMax: Math.max(...S.map(x => x.sayacA.finish.rand)), ganimetDegisen_AB: S.filter(x => x.ganimetFarkli_AB).length, ganimetDegisen_AC: S.filter(x => x.ganimetFarkli_AC).length, hata: out.hata.length };
fs.writeFileSync(cikti, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out.toplam), JSON.stringify(out.hata.slice(0, 5)));
