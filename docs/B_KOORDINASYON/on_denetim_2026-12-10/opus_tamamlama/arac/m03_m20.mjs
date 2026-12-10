import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const ROOT = resolve(process.argv[2]); const load = n => import(pathToFileURL(resolve(ROOT, 'shared', n + '.js')));
const S = await load('state'), G = await load('game'), Hm = await load('hero'), C = await load('content');
const p = S.newPlayer({ name: 'Deneme', faction: 'ocak', cls: 'warrior' }, Date.now()); const env = { now: Date.now(), rand: () => .5, dev: false };
G.apply(p, { type: 'tut.skip' }, env);
const out = { sv: p.lvl, yetenek_puani_bos: (await load('hero')).skillPointsFree?.(p, 'h0') ?? null };
try { G.apply(p, { type: 'skill.add', tree: Object.keys(C.TREES || {})[0] || 'hucum', n: 1 }, env); out.skill_add = 'KABUL'; } catch (e) { out.skill_add = 'RED ' + e.code + ' ' + e.message; }
try { G.apply(p, { type: 'wheel.spin' }, env); out.wheel_sv1 = 'KABUL'; } catch (e) { out.wheel_sv1 = 'RED ' + e.code + ' ' + e.message; }
out.UNLOCK_wheel = C.UNLOCK.wheel; console.log(JSON.stringify(out));
