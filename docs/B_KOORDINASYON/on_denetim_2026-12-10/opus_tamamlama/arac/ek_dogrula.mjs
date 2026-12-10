// ECON-02 (toplu seçim filtresi), ECON-06 (Su Verme aynı artıda karşılaştırma), COMB-01 (hız ×3 savaş eşitliği)
import fs from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const ROOT = resolve(process.argv[2]); const load = n => import(pathToFileURL(resolve(ROOT, 'shared', n + '.js')));
const IT = await load('items'), U = await load('util'), { botPlayer } = await load('bots'), { MemoryStore } = await load('memstore'), { dispatch } = await load('world'), { rng } = await load('rng'), { autoPlay } = await load('battle'), { setupOf } = await load('modes');
const R = {};
// ECON-02: botPlayer çantasındaki kuşanılmamış eşyalarda ui-town pickGrade süzgeci (x.g <= g && x.p === 0 && !x.r)
{ const p = botPlayer(31337, 30, .6, 'ocak'); for (const b of ['w:sword:2', 'a:warrior:2:helm', 'a:warrior:2:boots', 'j:ring:2']) { try { U.addItem(p, b, 0); } catch (e) { } }
  const eq = new Set(Object.values(p.heroes.h0.eq)); const bos = p.items.filter(x => !eq.has(x.id));
  R.ECON02_pickGrade = { kusanilmamis: bos.length, tur_arti: bos.map(x => `${IT.itemBase(x.b)?.kind || '?'}:${x.b}:+${x.p}`), g0_secilen: bos.filter(x => x.g <= 0 && x.p === 0 && !x.r).length, g1_secilen: bos.filter(x => x.g <= 1 && x.p === 0 && !x.r).length, dogru_suzgec_g1: bos.filter(x => x.g <= 1 && x.p <= IT.minPlus(x.b) && !x.r).length }; }
// ECON-06: aynı eşsiz, aynı artı; su verilmiş/verilmemiş
{ const out = []; const ids = Object.keys(IT.ITEMS || {}).length ? Object.keys(IT.ITEMS) : (IT.allBases ? IT.allBases() : []);
  const sec = ids.filter(b => b.startsWith('u:')).filter(b => ['staff', 'sword', 'dagger', 'bow'].includes(IT.itemBase(b)?.type)).slice(0, 0);
  for (const b of ['u:garp', 'u:ilkkivilcim', 'u:korasa', 'u:kamdegnegi', ...ids.filter(x => x.startsWith('u:') && IT.itemBase(x)?.type === 'sword').slice(0, 2)]) { if (!IT.itemBase(b)) { out.push({ b, yok: true }); continue; }
    const s = (p, r) => IT.itemStats({ id: 1, b, g: 2, p, ...(r ? { r: 1 } : {}) });
    out.push({ b, tip: IT.itemBase(b).type, p7: s(7, 0), p1: s(1, 0), p1_su: s(1, 1), p7_su: s(7, 1) }); }
  R.ECON06_ayni_arti = out; }
// COMB-01: aynı kurulum, oyuncu hızı ×3
{ const start = Date.parse('2026-12-14T00:00:00+03:00'); const store = new MemoryStore(), p = botPlayer(4242, 30, .9, 'ocak'); delete p.bot; p.tut.end = 'skip'; p.createdAt = start - 30 * 864e5; const { id } = await store.create('x', p);
  let seq = 0; const act = (type, a = {}) => dispatch(store, id, { type, ...a }, { now: start + 3600000, rand: rng(42 + seq++), dev: false, guard: true, bots: false });
  const res = []; for (const st of ['1-1', '1-2', '1-3']) { try { const b = (await act('battle.start', { stage: st })).result.battle; const s1 = setupOf(b), s2 = JSON.parse(JSON.stringify(s1)); for (const u of s2.party) u.spd = Math.round((u.spd || 100) * 3);
    const a1 = autoPlay(s1), a2 = autoPlay(s2); res.push({ st, v: s1.v, ayni_ozet: JSON.stringify(a1.summary) === JSON.stringify(a2.summary), ayni_hamle: JSON.stringify(a1.actions) === JSON.stringify(a2.actions), tur: [a1.summary.turns, a2.summary.turns] }); await act('battle.finish', { id: b.id, actions: a1.actions }); } catch (e) { res.push({ st, hata: e.code || e.message }); } }
  R.COMB01_hiz = res; }
fs.writeFileSync(process.argv[3], JSON.stringify(R, null, 1)); console.log(JSON.stringify(R).slice(0, 4000));
