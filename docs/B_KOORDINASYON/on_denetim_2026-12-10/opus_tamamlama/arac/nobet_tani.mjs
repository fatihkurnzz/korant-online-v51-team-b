import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const ROOT = resolve(process.argv[2]); const load = n => import(pathToFileURL(resolve(ROOT, 'shared', n + '.js')));
const { MemoryStore } = await load('memstore'), { dispatch } = await load('world'), { botPlayer } = await load('bots'), { rng } = await load('rng');
const { autoPlay } = await load('battle'), { setupOf } = await load('modes'), N = await load('nobet');
const start = Date.parse('2026-12-14T00:00:00+03:00'), MIN = 60000;
for (const [bots, nsav, araSn, bas] of [[true, 1, 60, 11.5], [true, 2, 60, 11.5], [true, 14, 60, 1], [false, 14, 60, 1]]) {
  const store = new MemoryStore(), p = botPlayer(551057, 60, .95, 'ocak'); delete p.bot; p.tut.end = 'skip'; p.createdAt = start - 30 * 86400000; p.akce = 1e7;
  const { id } = await store.create('fx', p); const clock = { now: start }; let seq = 0; const act = (type, a = {}) => dispatch(store, id, { type, ...a }, { now: clock.now, rand: rng(77000 + seq++), dev: false, guard: true, bots });
  const slotStart = start + N.NOBET.every * MIN; clock.now = slotStart - 2 * MIN; await act('nobet.join'); clock.now = slotStart + bas * MIN; let w = 0, boss = 0;
  for (let k = 0; k < nsav; k++) { const st = (await store.byId(id)).state; if (st.nobet?.over) break; const b = (await act('battle.start', { mode: 'nobet' })).result.battle; const sim = autoPlay(setupOf(b)); clock.now += araSn * 1000; const r = (await act('battle.finish', { id: b.id, actions: sim.actions })).result; w += sim.summary.winner === 'A'; boss += !!b.waves.flat().find(u => u.boss); if (k === 0) console.log(' ilk sonuç', JSON.stringify(r.nobet)); }
  clock.now = slotStart + (N.NOBET.runMin + 1) * MIN; const v = (await act('nobet.view')).result;
  let c; try { c = (await act('nobet.claim')).result.chest; } catch (e) { c = e.code + ': ' + e.message; }
  console.log(JSON.stringify({ bots, nsav, bas_dk: bas, boss_savasi: boss, kazanilan: w, waves: v.waves, won: v.won, lost: v.lost, over: v.over, parti: (v.parties || []).map(g => `${g.name}:${g.n}k ${g.done}/${g.quota} f=${g.failed} me=${g.members.some(x => x.me)}`).join(' | ').slice(0, 600), chestFor: v.chest, claim: c }));
}
