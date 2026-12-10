// CONT-02: Kristal Nöbeti (kristalbekci/lavyurek) savaşı ve Tepegöz boss aşaması sonrası p.codex kaydı (gerçek dispatch)
import fs from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const ROOT = resolve(process.argv[2]); const load = n => import(pathToFileURL(resolve(ROOT, 'shared', n + '.js')));
const { MemoryStore } = await load('memstore'), { dispatch } = await load('world'), { botPlayer } = await load('bots'), { rng } = await load('rng'), { autoPlay } = await load('battle'), { setupOf } = await load('modes'), N = await load('nobet'), Z = await load('zones');
const start = Date.parse('2026-12-14T00:00:00+03:00'), MIN = 60000; const R = {};
const store = new MemoryStore(), p = botPlayer(551065, 65, .95, 'ocak'); delete p.bot; p.tut.end = 'skip'; p.createdAt = start - 30 * 864e5; p.akce = 1e7; p.codex = {};
const { id } = await store.create('fx', p); const clock = { now: start }; let seq = 0; const act = (type, a = {}) => dispatch(store, id, { type, ...a }, { now: clock.now, rand: rng(5 + seq++), dev: false, guard: true, bots: true });
const t0 = start + N.NOBET.every * MIN; clock.now = t0 - 2 * MIN; await act('nobet.join'); const gorulen = new Set();
for (let m = 1; m <= 14; m++) { clock.now = t0 + m * MIN; const st = (await store.byId(id)).state; if (st.nobet?.over) break; const b = (await act('battle.start', { mode: 'nobet' })).result.battle; for (const u of b.waves.flat()) gorulen.add(u.mob || u.id || u.k); const sim = autoPlay(setupOf(b)); clock.now += 45000; await act('battle.finish', { id: b.id, actions: sim.actions }); }
const st = (await store.byId(id)).state; R.nobet = { savasta_gorulen: [...gorulen].filter(Boolean).slice(0, 30), codex_anahtar: Object.keys(st.codex || {}), kristalbekci: st.codex?.kristalbekci ?? null, lavyurek: st.codex?.lavyurek ?? null };
// Tepegöz: hangi aşamada? zones içinde ara
const bossSt = []; for (let z = 1; z <= 4; z++) for (let s = 1; s <= 25; s++) { try { const d = (await load('modes')).stageDef(`${z}-${s}`); if (JSON.stringify(d).includes('tepegoz')) bossSt.push(`${z}-${s}`); } catch { } }
R.tepegoz_asama = bossSt; fs.writeFileSync(process.argv[3], JSON.stringify(R, null, 1)); console.log(JSON.stringify(R));
