// Teşhis (ilerleme DEĞİL): kayıttan her tohumda taze kopya açıp aynı savaşı oto seçimle oynatır; kayda geri yazmaz.
// Kullanım: node teshis.mjs <oyun-son> <kayıt.json> <stage> <tier|0> <N>
import { readFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const [ROOT, KAYIT, STAGE, TIER, N] = process.argv.slice(2);
const R = resolve(ROOT), imp = n => import(pathToFileURL(resolve(R, 'shared', n + '.js')));
const M = Object.assign({}, ...await Promise.all(['memstore', 'world', 'battle', 'modes', 'rng', 'mana'].map(imp)));
const raw = JSON.parse(readFileSync(KAYIT, 'utf8'));
const ortam = (now, tohum) => { const r = M.rng(tohum >>> 0), z = M.rng((tohum ^ 0x5bd1e995) >>> 0); return { now, rand: r, nonce: () => Math.floor(z() * 4294967296), dev: false, bots: true, kor: true, localRunes: true, guard: false, acct: 'local' }; };
let kaz = 0, tur = [], kalan = [], kod = {}, sag = 0;
const p0 = (() => { const s = new M.MemoryStore(); s.load(raw.dump); return s; })();
for (let i = 0; i < +N; i++) {
  const s = new M.MemoryStore(); s.load(raw.dump); let now = 1800500000000, t = 7000000 + i * 1000;
  const g = async o => { now += 3000; Date.now = () => now; try { return { ok: 1, r: (await M.dispatch(s, 1, o, ortam(now, ++t))).result }; } catch (e) { if (!e?.code) throw e; return { ok: 0, kod: e.code }; } };
  { const q = (await s.byId(1)).state; for (const k of ['hp', 'mp']) if ((q.pots?.[k] || 0) < 2 && q.akce >= M.potPrice(k, q.lvl) + 100) await g({ type: 'npc.pot', k, n: 2 - (q.pots?.[k] || 0) }); } // koşucu gibi: savaşa ≥2 iksirle gir
  const st = await g({ type: 'battle.start', stage: STAGE, ...(+TIER ? { tier: +TIER } : {}) });
  if (!st.ok) { kod[st.kod] = (kod[st.kod] || 0) + 1; continue; }
  const b = st.r.battle, m = new M.Battle(M.setupOf(b)); let r = m.advance(); const acts = [];
  while (!r.over) { const c = m.autoChoice(); const h = await g({ type: 'battle.act', id: b.id, i: acts.length, c }); if (!h.ok) break; acts.push(c); r = m.advance(c, h.r.nz); }
  const f = await g({ type: 'battle.finish', id: b.id, actions: acts });
  if (f.r?.win) kaz++;
  const dus = m.units.filter(u => u.side === 'B');
  const hp = dus.reduce((a, u) => a + Math.max(0, u.hp), 0), mx = dus.reduce((a, u) => a + u.maxHp, 0);
  if (m.units.some(u => u.side === 'A' && u.alive)) sag++;
  kalan.push(hp / mx); tur.push(acts.length);
}
const med = a => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
const st = (await p0.byId(1)).state;
const h0 = st.heroes?.[0] || {};
console.log(JSON.stringify({ kayit: KAYIT.split('/').pop(), sinif: st.cls, lvl: st.lvl, asama: STAGE, tier: +TIER, N: +N, kazanma: kaz, oran: +(kaz / N).toFixed(3), medyanHamle: med(tur), dusmanKalanCanMedyan: +med(kalan).toFixed(3), retler: kod, oyuncuSagBitis: sag, kahraman: { cls: h0.cls, lvl: st.lvl } }));
