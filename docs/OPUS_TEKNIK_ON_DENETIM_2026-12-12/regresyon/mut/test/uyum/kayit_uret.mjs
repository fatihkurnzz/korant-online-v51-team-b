// Replay uyumu kayıtlarını BİR KEZ üretir (git geçmişi gerektiren tek adım; çıktı depoya işlenir, sonra git gerekmez).
//   node --experimental-default-type=module test/uyum/kayit_uret.mjs KOK ETIKET CIKTI.json.gz [N=2] [OFF=910000]
// KOK: içinde shared/ bulunan eski kaynak kökü (örn. git archive <commit> oyun-son/shared | tar -x -C /tmp/x → /tmp/x/oyun-son).
// Her kayıt GERÇEK bir dispatch savaşıdır: game.apply(p, {type:'battle.start', …}) (kuşatma: MemoryStore + world.dispatch,
// önce clan.create). Eski motor savaşı otomatik oynar (autoPlay); kurulum (setup, kendi setup.v'si ile) + hamleler + eski motorun
// replay() özeti + tam olay akışının sha256'sı saklanır. test/uyum/replay_kayit.mjs bunları güncel motorda yeniden oynatır.
import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import fs from 'node:fs'; import zlib from 'node:zlib';
import { kanon, olayOzeti } from './kayit_ortak.mjs';
const [kokArg, etiket, cikti] = process.argv.slice(2, 5); const N = Number(process.argv[5] || 2), OFF = Number(process.argv[6] || 910000);
const kok = resolve(kokArg); const L = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const O = { bots: await L('bots'), game: await L('game'), battle: await L('battle'), modes: await L('modes'), hero: await L('hero'), rng: await L('rng'), content: await L('content'), world: await L('world'), memstore: await L('memstore') };
const now = Date.parse('2026-11-27T13:15:00+03:00');
const env = seed => ({ now, rand: O.rng.rng(seed), dev: false });
const KIPLER = [
  ['arena', () => ({ mode: 'arena', opp: 0 })], ['stage', () => ({ mode: 'stage', stage: '1-1' })], ['banner', () => ({ mode: 'banner' })],
  ['anit', () => ({ mode: 'anit' })], ['depth', () => ({ mode: 'depth' })], ['kule', () => ({ mode: 'kule' })], ['well', () => ({ mode: 'well' })],
  ['siege', null], // klan gerekir: world.dispatch ile clan.create → battle.start
];
const SEVIYE = [12, 20, 30, 40, 50, 65];
const kayitlar = [], stat = {};
const oyuncu = (seed, lvl, fac) => { const p = O.bots.botPlayer(seed, lvl, 0.6, fac); delete p.bot; if (p.tut) p.tut.end = 'skip'; p.createdAt = now - 30 * 86400000;
  p.energy = 999; if (p.daily) { p.daily.day = O.content.dayKey(now); p.daily.arena = 0; } if (p.weekly) p.weekly.week = O.content.weekKey(now); return p; };
async function kur(kip, mk, seed, lvl, fac) {
  const p = oyuncu(seed, lvl, fac);
  if (kip !== 'siege') {
    const foe = O.bots.botPlayer(seed + 4, lvl, 0.6, fac === 'ocak' ? 'sancak' : 'ocak');
    if (p.arena) p.arena.opp = [{ id: 'bot:1:1:1', name: 'F', rating: 1000, faction: foe.faction, units: [O.hero.heroUnit(foe, Object.keys(foe.heroes)[0])] }];
    return O.game.apply(p, { type: 'battle.start', ...mk(p) }, env(seed)).battle;
  }
  p.akce = 1000000; const store = new O.memstore.MemoryStore(); const { id } = await store.create('fixture', p); let sira = 0;
  const act = (type, args = {}) => O.world.dispatch(store, id, { type, ...args }, { now, rand: O.rng.rng(seed + 101 * sira++), dev: false, bots: false });
  await act('clan.create', { name: 'Kayit Obasi' });
  return (await act('battle.start', { mode: 'siege' })).result.battle;
}
for (const [kip, mk] of KIPLER) for (const lvl of SEVIYE) for (let n = 0; n < N; n++) for (const fac of ['sancak', 'ocak']) {
  const seed = (OFF + n * 7919 + lvl * 131 + (fac === 'ocak' ? 17 : 0)) >>> 0;
  const S = (stat[kip] ||= { kayit: 0, atlandi: 0, neden: {} });
  let b; try { b = await kur(kip, mk, seed, lvl, fac); if (!b) throw Object.assign(new Error('savaş yok'), { code: 'no-battle' }); }
  catch (e) { S.atlandi++; const c = e.code || String(e.message).slice(0, 40); S.neden[c] = (S.neden[c] || 0) + 1; continue; }
  const setup = O.modes.setupOf(b); if (setup.v !== O.battle.ENGINE_V) throw new Error(`${kip}: setup.v ${setup.v} ≠ ENGINE_V ${O.battle.ENGINE_V}`);
  const oto = O.battle.autoPlay(structuredClone(setup));
  const oz = olayOzeti(O.battle, setup, oto.actions);
  if (!oz.r.ok) throw new Error(`${kip} L${lvl} ${fac}: eski motor kendi hamlelerini reddetti (${oz.r.reason})`);
  if (kanon(oz.r.summary) !== kanon(oto.summary)) throw new Error(`${kip} L${lvl} ${fac}: autoPlay/replay özeti farklı (eski motor)`);
  // Kayıt JSON'dur: JSON gidiş-dönüşü (undefined düşer, Infinity → null …) eski motorda AYNI akışı vermeli
  const j = JSON.parse(JSON.stringify({ setup, actions: oto.actions })); const oz2 = olayOzeti(O.battle, j.setup, j.actions);
  if (!oz2.r.ok || oz2.hash !== oz.hash || oz2.ozetHash !== oz.ozetHash) throw new Error(`${kip} L${lvl} ${fac}: JSON gidiş-dönüşü akışı değiştirdi`);
  kayitlar.push({ mode: kip, level: lvl, faction: fac, seed, ref: b.ref ?? null, setup, actions: oto.actions, summary: oz.r.summary, summaryHash: oz.ozetHash, eventHash: oz.hash, events: oz.olay });
  S.kayit++;
}
const cikis = { etiket, motor: O.battle.ENGINE_V, uretildi: new Date().toISOString(), kaynak: process.env.KAYNAK || null, N, OFF, kipler: stat, kayitlar };
fs.writeFileSync(cikti, zlib.gzipSync(JSON.stringify(cikis), { level: 9 }));
console.log(JSON.stringify({ etiket, motor: O.battle.ENGINE_V, kayit: kayitlar.length, bayt: fs.statSync(cikti).size, kipler: stat }));
