// API cagrilarinin SUNUCU tarafi CPU maliyeti (ayni surecte gercek HTTP, bellek deposu): process.cpuUsage farki (yuk bagimsiz).
// Kullanim: cd sunucu && node /home/claude/wt4/o_reg/docs/fable/regresyon/api_cpu_olcum.mjs
import { createServer } from '/home/claude/wt4/o_reg/sunucu/sunucu.mjs';
import { MemoryStore } from '/home/claude/wt4/o_reg/oyun-son/shared/memstore.js';
import { Battle } from '/home/claude/wt4/o_reg/oyun-son/shared/battle.js';
const AUTHM = await import('/home/claude/wt4/o_reg/sunucu/auth.mjs');
let T = Date.parse('2026-11-27T13:15:00+03:00'); const now = () => T;
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
const listen = s => new Promise(ok => s.listen(0, '127.0.0.1', () => ok(s.address().port)));
const setupOf = b => ({ party: b.party, waves: b.waves, seed: b.seed, enrageTurn: b.enrageTurn, turnCap: b.turnCap, restoreOnWave: !!b.opts.restoreOnWave, lead: !!b.lead, v: b.eng || 1, bdw: b.opts.bdw || null, drawOnCap: b.opts.drawOnCap === true, bannerRounds: b.opts.bannerRounds === true, ...(b.opts.race === true ? { race: true } : {}) });
const ST = {}; const rec = (k, ms, ok) => (ST[k] ||= []).push(+ms.toFixed(2));
const R = +process.argv[2] || 12, sonuc = { tekrar: R };
for (let n = 0; n < R; n++) {
  AUTHM._resetThrottle(); const st = new MemoryStore(), S = createServer(st, { bots: true, static: false, sweepMs: 0, build: 'k1', now, apiRps: 0 }), port = await listen(S);
  const call = async (path, body, tok, k) => { const t = cpu(); const r = await fetch(`http://127.0.0.1:${port}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-DD-Session': 's1', 'X-DD-Build': 'k1', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(body) }); const j = await r.json(); if (k) rec(k, cpu() - t); return j; };
  const u = 'bench' + n; const tok = (await call('/api/auth/register', { user: u, pass: 'gizli1234' })).token;
  await call('/api/char', { type: 'char.create', name: 'Bench' + n, race: 'sancak', cls: 'warrior', gender: 'm' }, tok, 'char.create');
  const act = (type, a = {}, k) => call('/api/act', { type, ...a }, tok, k);
  // PvE 1-1
  const b = (await act('battle.start', { mode: 'stage', stage: '1-1' }, 'pve.battle.start')).result.battle; const bt = new Battle(setupOf(b)); let r = bt.advance(), i = 0; const acts = [];
  while (!r.over) { const c = bt.autoChoice(); const a = await act('battle.act', { id: b.id, i, c }, 'pve.battle.act'); acts.push(c); r = bt.advance(c, a.result.nz); i++; T += 2500; }
  T += 60000; await act('battle.finish', { id: b.id, actions: acts }, 'pve.battle.finish');
  // Sv.50'ye yama (testin yaptigi gibi, depo uzerinden)
  const pid = [...(await st.query ? [] : [])]; 
  sonuc.not_arena = 'Meydan icin Sv.50 yamasi depoya yazilir (sunucu_kip.js ile ayni).';
  const { charCurrent } = await import('/home/claude/wt4/o_reg/oyun-son/shared/account.js'); const id = await charCurrent(st, 'u:' + u); const rec0 = await st.byId(id);
  rec0.state.lvl = 50; rec0.state.xp = 0; rec0.state.akce += 200000; rec0.state.createdAt -= 10 * 86400000; await st.commit([{ t: 'player', id, state: rec0.state, ver: rec0.ver }]);
  await act('ping', {}, 'ping');
  await act('arena.list', {}, 'arena.list.ilk'); await act('arena.list', {}, 'arena.list.ikinci'); await act('arena.list', { refresh: true }, 'arena.list.yenile');
  const ab = (await act('battle.start', { mode: 'arena', opp: 0 }, 'arena.battle.start')).result.battle; const bt2 = new Battle(setupOf(ab)); let r2 = bt2.advance(), j = 0; const acts2 = [];
  while (!r2.over) { const c = bt2.autoChoice(); const a = await act('battle.act', { id: ab.id, i: j, c }, 'arena.battle.act'); acts2.push(c); r2 = bt2.advance(c, a.result.nz); j++; T += 2500; }
  T += 120000; await act('battle.finish', { id: ab.id, actions: acts2 }, 'arena.battle.finish');
  S.close();
}
const stat = a => { a = [...a].sort((x, y) => x - y); return { n: a.length, ort: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2), p50: a[a.length >> 1], p95: a[Math.floor(a.length * .95)], maks: a.at(-1) }; };
sonuc.cpu_ms = Object.fromEntries(Object.entries(ST).map(([k, v]) => [k, stat(v)]));
console.log(JSON.stringify(sonuc, null, 1));
