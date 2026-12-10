// ECON-01: Kristal Nöbeti bir günde (72 yuva) gerçek dispatch ile: yuvaya kayıt → 1. dakikadan itibaren dakikada bir savaş (boss dahil)
// nöbet bitene ya da 15. dakikaya dek → 16. dakikada sandık. Net kaynak ve kazanılan yuva sayısı. Oyun kodu değişmez.
import fs from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const ROOT = resolve(process.argv[2]), OUT = process.argv[3]; const load = n => import(pathToFileURL(resolve(ROOT, 'shared', n + '.js')));
const { MemoryStore } = await load('memstore'), { dispatch } = await load('world'), { botPlayer } = await load('bots'), { rng } = await load('rng');
const { autoPlay } = await load('battle'), { setupOf } = await load('modes'), N = await load('nobet');
const start = Date.parse('2026-12-14T00:00:00+03:00'), MIN = 60000; const R = { kural: { fee: N.NOBET.fee, every: N.NOBET.every, chests: N.NOBET.chests }, kos: [] };
for (const [lvl, f, bots, slotN] of [[50, 'ocak', true, 72], [65, 'sancak', true, 72], [60, 'ocak', false, 24]]) {
  const store = new MemoryStore(), p = botPlayer(551000 + lvl, lvl, .95, f); delete p.bot; p.tut.end = 'skip'; p.createdAt = start - 30 * 86400000; p.akce = 3e7;
  const { id } = await store.create('fx', p); const clock = { now: start }; let seq = 0; const act = (type, a = {}) => dispatch(store, id, { type, ...a }, { now: clock.now, rand: rng(lvl * 1000 + seq++), dev: false, guard: true, bots });
  const w0 = (await store.byId(id)).state; const bas = { akce: w0.akce, yakut: w0.yakut, kor: w0.embers || 0, muhur: w0.seals || 0, tas: [...w0.stones] };
  const sat = []; let hata = {};
  for (let s = 0; s < slotN; s++) {
    const t0 = start + (s + 1) * N.NOBET.every * MIN; clock.now = t0 - 2 * MIN;
    try { await act('nobet.join'); } catch (e) { hata['join:' + e.code] = (hata['join:' + e.code] || 0) + 1; continue; }
    let sav = 0, boss = 0;
    for (let m = 1; m <= 14; m++) { clock.now = t0 + m * MIN; const st = (await store.byId(id)).state; if (st.nobet?.over) break;
      let b; try { b = (await act('battle.start', { mode: 'nobet' })).result.battle; } catch (e) { hata['start:' + e.code] = (hata['start:' + e.code] || 0) + 1; break; }
      const sim = autoPlay(setupOf(b)); clock.now += 45000; const r = (await act('battle.finish', { id: b.id, actions: sim.actions })).result; sav++; boss += !!b.waves.flat().find(u => u.boss); if (r.nobet?.won || r.nobet?.lost) break; }
    clock.now = t0 + 16 * MIN; let c = null; try { c = (await act('nobet.claim')).result.chest; } catch (e) { hata['claim:' + e.message] = (hata['claim:' + e.message] || 0) + 1; }
    sat.push({ s, sav, boss, sandik: c });
  }
  const w = (await store.byId(id)).state;
  R.kos.push({ lvl, f, bots, yuva: slotN, sandik: { blue: sat.filter(x => x.sandik === 'blue').length, green: sat.filter(x => x.sandik === 'green').length, yok: sat.filter(x => !x.sandik).length }, savas: sat.reduce((a, x) => a + x.sav, 0),
    net: { akce: w.akce - bas.akce, yakut: w.yakut - bas.yakut, kor: (w.embers || 0) - bas.kor, muhur: (w.seals || 0) - bas.muhur, tas: w.stones.map((v, i) => v - bas.tas[i]) }, hata, yuvalar: sat });
  console.log(JSON.stringify({ ...R.kos.at(-1), yuvalar: undefined }));
}
fs.writeFileSync(OUT, JSON.stringify(R, null, 1));
