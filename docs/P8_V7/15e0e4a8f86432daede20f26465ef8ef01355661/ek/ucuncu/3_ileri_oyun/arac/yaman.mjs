// Üçüncü tur iş 3 teşhisi (ilerleme DEĞİL): kayıttan her tohumda TAZE KOPYA açar, yasal ön komutları uygular, aşamayı oynar; kayda yazmaz.
// Kullanım: node yaman.mjs <oyun-son> <kayıt.json> <stage> <tier> <N> <politika oto|mc> [onKomutlar.json]
// mc: "dikkatli oyuncu" — her kararda adayları (yetenek×hedef, iksir) K kez ileri oynatır (bilinmeyen gelecek zarlar rastgele,
//     geçmiş hamle ve nonce'lar bilinen) ve en yüksek kazanma oranı/değer veren hamleyi seçer. Zar sonucunu önceden görmez.
import { readFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const [ROOT, KAYIT, STAGE, TIER, N, POL = 'oto', ON] = process.argv.slice(2);
const R = resolve(ROOT), imp = n => import(pathToFileURL(resolve(R, 'shared', n + '.js')));
const M = Object.assign({}, ...await Promise.all(['memstore', 'world', 'battle', 'modes', 'rng', 'mana'].map(imp)));
const raw = JSON.parse(readFileSync(KAYIT, 'utf8')), on = ON ? JSON.parse(readFileSync(ON, 'utf8')) : [];
const K = +(process.env.K || 6), DER = +(process.env.DER || 40);
const ortam = (now, tohum) => { const r = M.rng(tohum >>> 0), z = M.rng((tohum ^ 0x5bd1e995) >>> 0); return { now, rand: r, nonce: () => Math.floor(z() * 4294967296), dev: false, bots: true, kor: true, localRunes: true, guard: false, acct: 'local' }; };
function adaylar(m) { const u = m.pending; if (!u) return []; const out = [];
  for (const id of m.usable(u)) for (const t of m.targetsFor(u, id)) out.push([id, t]);
  for (const k of ['hp', 'mp']) if (m.canDrink?.(u, k)) out.push(['@' + k, 0]);
  return out; }
function oyna(setup, acts, nzs, aday, rnd) { // geçmişi bilinen nonce'larla yeniden kur, adayı rastgele nonce ile uygula, sonra oto ile DER adım
  const m = new M.Battle(setup); let r = m.advance();
  for (let i = 0; i < acts.length; i++) r = m.advance(acts[i], nzs[i]);
  r = m.advance(aday, Math.floor(rnd() * 4294967296));
  for (let s = 0; s < DER && !r.over; s++) r = m.advance(m.autoChoice(), Math.floor(rnd() * 4294967296));
  const me = m.units.find(x => x.side === 'A');
  return r.over ? (r.over === 'A' || m.over === 'A' ? 100 : -100) : m.worth(m, me); }
const say = {}; let kaz = 0, kod = {}, sure = performance.now(), hamle = [];
for (let i = 0; i < +N; i++) {
  const s = new M.MemoryStore(); s.load(raw.dump); let now = 1800500000000, t = 7000000 + i * 1000;
  const g = async o => { now += 3000; Date.now = () => now; try { return { ok: 1, r: (await M.dispatch(s, 1, o, ortam(now, ++t))).result }; } catch (e) { if (!e?.code) throw e; return { ok: 0, kod: e.code }; } };
  for (const c of on) { const x = await g(c); if (!x.ok && i === 0) console.error('ön komut reddi', JSON.stringify(c), x.kod); }
  { const q = (await s.byId(1)).state; for (const k of ['hp', 'mp']) { const n = Math.max(0, (M.POT?.cap ?? 2) - (q.pots?.[k] || 0)); for (let j = 0; j < n; j++) await g({ type: 'npc.pot', k, n: 1 }); } }
  const st = await g({ type: 'battle.start', stage: STAGE, ...(+TIER ? { tier: +TIER } : {}) });
  if (!st.ok) { kod[st.kod] = (kod[st.kod] || 0) + 1; continue; }
  const b = st.r.battle, setup = M.setupOf(b), m = new M.Battle(setup); let r = m.advance(); const acts = [], nzs = [];
  const rnd = M.rng((9100000 + i) >>> 0);
  while (!r.over) {
    let c = m.autoChoice();
    if (POL === 'mc' && m.pending?.side === 'A') { const A = adaylar(m); if (A.length > 1) { let best = c, bv = -Infinity;
      for (const a of A) { let v = 0; for (let k = 0; k < K; k++) { try { v += oyna(setup, acts, nzs, a, rnd); } catch { v = -Infinity; break; } } if (v > bv) { bv = v; best = a; } } c = best; } }
    const h = await g({ type: 'battle.act', id: b.id, i: acts.length, c }); if (!h.ok) { kod['act:' + h.kod] = (kod['act:' + h.kod] || 0) + 1; break; }
    if (m.pending?.side === 'A') { const u = m.pending, k = c[0] + (c[0][0] === '@' ? '' : (u.hp / u.maxHp < 0.4 ? ' <%40' : '')); say[k] = (say[k] || 0) + 1; }
    acts.push(c); nzs.push(h.r.nz); r = m.advance(c, h.r.nz);
  }
  const f = await g({ type: 'battle.finish', id: b.id, actions: acts });
  if (f.r?.win) kaz++; hamle.push(acts.length);
}
console.log(JSON.stringify({ asama: STAGE, tier: +TIER, politika: POL, K, DER, on: ON || null, N: +N, kazanma: kaz, oran: +(kaz / N).toFixed(3), retler: kod, sn: Math.round((performance.now() - sure) / 1000), secimler: say, hamleMedyan: hamle.sort((a, b) => a - b)[hamle.length >> 1] }));
