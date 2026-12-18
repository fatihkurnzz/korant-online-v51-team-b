import { readFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const [ROOT, KAYIT, ...ST] = process.argv.slice(2);
const R = resolve(ROOT), imp = n => import(pathToFileURL(resolve(R, 'shared', n + '.js')));
const M = Object.assign({}, ...await Promise.all(['memstore', 'world', 'battle', 'modes', 'rng'].map(imp)));
const raw = JSON.parse(readFileSync(KAYIT, 'utf8'));
for (const sx of ST) { const [stage, tier] = sx.split(':');
  const s = new M.MemoryStore(); s.load(raw.dump); const now = 1800500000000; Date.now = () => now;
  const r = M.rng(5), z = M.rng(6);
  const res = (await M.dispatch(s, 1, { type: 'battle.start', stage, ...(+tier ? { tier: +tier } : {}) }, { now, rand: r, nonce: () => Math.floor(z() * 4294967296), bots: true, kor: true, localRunes: true, guard: false, dev: false, acct: 'local' })).result;
  const b = res.battle, set = M.setupOf(b), m = new M.Battle(set);
  const us = m.units.map(u => ({ id: u.id, side: u.side, mon: u.mon || null, lvl: u.lvl, hp: u.maxHp, atk: u.atk, def: u.def, spd: u.spd }));
  console.log(sx, 'waves', JSON.stringify(b.waves.map(w => w.map(u => u.name + (u.boss ? '[B]' : '') + (u.elite ? '[E]' : '') + (u.captain ? '[K]' : '') + ':' + u.maxHp + '/' + u.atk))), 'enrage', b.enrageTurn, 'cap', b.turnCap, 'title', b.title, 'ref', JSON.stringify(b.ref)); if (0) console.log(sx, JSON.stringify({ keys: Object.keys(b).join(','), opts: Object.fromEntries(Object.entries(set).filter(([k, v]) => typeof v !== 'object')), units: us }).slice(0, 1500));
}
