// Meydan / Canlı Meydan bire bir savaşlarının (soloPvp; mode arena / live) motor değişikliğinden etkilenmediğinin kanıtı.
// İki kök (önce: değişiklik öncesi shared/, sonra: güncel shared/) aynı süreçte yüklenir; her savaş iki kökte aynı oyuncu,
// rakip ve tohumla gerçek dispatch'ten geçer (battle.start → setupOf → autoPlay → replay → battle.finish). Karşılaştırılan:
// özet (summary) + oto hamle listesi + kurulum (setup) + battle.finish çıktısının karması. Tek bayt fark = BAŞARISIZ.
//   node test/pve/meydan_degismez.mjs <önce-oyun-son> <sonra-oyun-son> [çıktı.json]
//   ortam: NA (arena savaşı, 400), NL (live savaşı, 100), OFF (tohum ofseti, 9310000)
// Önce kökü: mkdir -p /tmp/md_once && git archive <commit> oyun-son/shared | tar -x -C /tmp/md_once
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [onceArg, sonraArg, outPath] = process.argv.slice(2);
if (!onceArg || !sonraArg) { console.error('kullanım: meydan_degismez.mjs <önce-oyun-son> <sonra-oyun-son> [çıktı.json]'); process.exit(2); }
const NA = +(process.env.NA || 400), NL = +(process.env.NL || 100), OFF = +(process.env.OFF || 9310000);
const MODS = ['bots', 'paths', 'content', 'hero', 'game', 'battle', 'rng', 'modes'];
const yukle = async root => Object.assign({}, ...await Promise.all(MODS.map(n => import(pathToFileURL(resolve(root, 'shared', n + '.js')).href))));
const A = await yukle(onceArg), B = await yukle(sonraArg);
if (A.ENGINE_V !== B.ENGINE_V) { console.error('ENGINE_V farklı', A.ENGINE_V, B.ENGINE_V); process.exit(1); }
const PATHS = Object.keys(A.PATHS);
const now = Date.parse('2026-11-27T13:15:00+03:00'); // canlı pencere (13:00)
const sha = x => createHash('sha256').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex');
const h32 = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ x, 2654435761) >>> 0), 2166136261 ^ OFF) >>> 0;

function bot(M, path, L, q, fac, k, prof) {
  const cls = M.CLASS_KEYS.indexOf(M.PATHS[path].cls);
  for (let j = 0; j < 400; j++) {
    const p = M.botPlayer((200000 + k * 1600 + 4 * j + cls) >>> 0, L, q, fac, prof);
    if (L < 30 ? p.heroes.h0.cls === M.PATHS[path].cls : p.heroes.h0.path === path) { delete p.bot; p.tut.end = 'skip'; return p; }
  }
  throw Error('yol bulunamadı ' + path);
}
function savas(M, mode, i) {
  // Çeşitlilik: seviye 12–65, 8 yol × 8 yol, eşya kalitesi 0,2–1, profil default/pvpSolo, iki halk, tohum
  const r = h32(i, mode === 'arena' ? 1 : 2);
  const L = mode === 'live' ? 30 + (r % 36) : 12 + (r % 54);
  const pa = PATHS[(r >>> 6) % 8], pb = PATHS[(r >>> 9) % 8];
  const qa = 0.2 + ((r >>> 12) % 9) / 10, qb = 0.2 + ((r >>> 16) % 9) / 10;
  const prof = (r >>> 20) & 1 ? 'pvpSolo' : 'default', fa = (r >>> 21) & 1 ? 'ocak' : 'sancak', fb = fa === 'ocak' ? 'sancak' : 'ocak';
  const p = bot(M, pa, L, Math.min(1, qa), fa, OFF + 2 * i, prof), foe = bot(M, pb, L, Math.min(1, qb), fb, OFF + 2 * i + 1, prof);
  p.createdAt = now - 10 * 86400000; p.daily.day = M.dayKey(now); p.weekly.week = M.weekKey(now); p.daily.arena = 0; p.energy = 999;
  const o = { id: 'bot:1:1:1', name: 'Sabit', rating: 1000, faction: foe.faction, units: [M.heroUnit(foe, 'h0')] };
  if (mode === 'arena') p.arena.opp = [o]; else p.arena.liveOpp = o;
  const seed = h32(i, 77, mode === 'arena' ? 3 : 4);
  const b = M.apply(p, { type: 'battle.start', mode, opp: 0 }, { now, rand: M.rng(seed), dev: false }).battle;
  const s = M.setupOf(b), run = M.autoPlay(s), rr = M.replay(s, run.actions);
  if (!rr.ok || JSON.stringify(rr.summary) !== JSON.stringify(run.summary)) throw Error('replay uyuşmadı ' + mode + ' ' + i);
  const out = M.apply(p, { type: 'battle.finish', id: b.id, actions: run.actions }, { now, rand: M.rng(seed + 1), dev: false });
  return { meta: { mode, i, L, pa, pb, qa, qb, prof }, setup: sha(s), summary: sha(run.summary), actions: sha(run.actions), finish: sha(out), turns: run.summary.turns, winner: run.summary.winner, solo: new M.Battle(s).soloPvp() };
}
const rows = [], diffs = [];
let soloOk = 0;
const t0 = Date.now();
for (const [mode, n] of [['arena', NA], ['live', NL]]) for (let i = 0; i < n; i++) {
  const x = savas(A, mode, i), y = savas(B, mode, i);
  const same = x.setup === y.setup && x.summary === y.summary && x.actions === y.actions && x.finish === y.finish;
  if (!same) diffs.push({ ...x.meta, once: x, sonra: y });
  if (x.solo && y.solo) soloOk++;
  rows.push({ ...x.meta, same, turns: x.turns, winner: x.winner, h: sha([x.setup, x.summary, x.actions, x.finish]).slice(0, 16) });
}
const toplam = sha(rows.map(r => r.h));
const res = { once: resolve(onceArg), sonra: resolve(sonraArg), ENGINE_V: A.ENGINE_V, OFF, arena: NA, live: NL, battles: rows.length, soloPvp: soloOk, diffs: diffs.length, toplamKarma: toplam,
  dagilim: { seviye: [Math.min(...rows.map(r => r.L)), Math.max(...rows.map(r => r.L))], yolCifti: new Set(rows.map(r => r.pa + '/' + r.pb)).size, berabere: rows.filter(r => r.winner === 'D').length }, sec: Math.round((Date.now() - t0) / 1000), ilkFarklar: diffs.slice(0, 5), rows };
if (outPath) writeFileSync(outPath, JSON.stringify(res));
console.log(JSON.stringify({ ...res, rows: undefined, ilkFarklar: undefined }));
if (diffs.length) { console.error('BAŞARISIZ: ' + diffs.length + ' savaş farklı'); process.exit(1); }
if (soloOk !== rows.length) { console.error('BAŞARISIZ: soloPvp olmayan Meydan savaşı ' + (rows.length - soloOk)); process.exit(1); }
console.error('GEÇTİ: ' + rows.length + ' Meydan/Canlı Meydan savaşı bayt bayt aynı');
