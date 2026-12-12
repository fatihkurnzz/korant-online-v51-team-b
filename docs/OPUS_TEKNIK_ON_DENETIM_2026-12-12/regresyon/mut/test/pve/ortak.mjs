// PvE / grup / etkinlik ölçümleri için ortak yardımcılar (Fable PvE turu, 2026-11-30).
// Kural yeniden yazılmaz: oyuncu gerçek botPlayer + item.equip ile kurulur, savaş gerçek apply(battle.start) → setupOf →
// autoPlay → apply(battle.finish) yoluyla oynanır. Eşit bütçeli eşya planları önceki turların PLANS_R33.json'undan
// (Sv 12/30/50/65 × standard4/rare7; rare5 = rare7 planı +5'e kırpılmış). Diğer seviyelerde botPlayer kalite q kullanılır.
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const MODS = ['bots', 'paths', 'content', 'hero', 'items', 'game', 'battle', 'rng', 'skills', 'zones', 'modes', 'rules', 'pvp',
  'kule', 'solo', 'grup', 'anit', 'nobet', 'coop', 'memstore', 'world', 'avci', 'baskin', 'clan', 'hisar', 'meta'];
export async function yukle(root) {
  const R = resolve(root);
  return Object.assign({}, ...await Promise.all(MODS.map(n => import(pathToFileURL(resolve(R, 'shared', n + '.js'))))));
}
export const PATHS8 = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran'];
export const PAIRS = [['sur', 'yaran'], ['agu', 'nisanci'], ['otaci', 'bozan'], ['alaz', 'boran']];

export function wilson(k, n, z = 1.959964) {
  if (!n) return [0, 0];
  const p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = (z * Math.sqrt((p * (1 - p) + z * z / (4 * n)) / n)) / d;
  return [+(100 * Math.max(0, c - h)).toFixed(1), +(100 * Math.min(1, c + h)).toFixed(1)];
}
export const pct = (k, n) => (n ? +(100 * k / n).toFixed(1) : null);
export const mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
export function meanCi(a) { // normal yaklaşım, %95
  const n = a.length, m = mean(a); if (n < 2) return [m, m, m];
  const sd = Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1)), h = 1.959964 * sd / Math.sqrt(n);
  return [m, m - h, m + h];
}

let PLANS = null;
const planMap = () => PLANS || (PLANS = new Map(JSON.parse(readFileSync(resolve(HERE, 'PLANS_R33.json'), 'utf8')).map(p => [[p.L, p.stratum, p.path].join(':'), p])));
export const PLAN_LEVELS = [12, 30, 50, 65];

// botPlayer'ı istenen yolla bulur (yol tohumdan seçilir)
export function botOf(M, path, L, q, fac, k) {
  const cls = M.CLASS_KEYS.indexOf(M.PATHS[path].cls);
  for (let j = 0; j < 400; j++) {
    const p = M.botPlayer((100000 + k * 1600 + 4 * j + cls) >>> 0, L, q, fac, 'default');
    if (L < 12 || p.heroes.h0.path === path) { delete p.bot; p.tut.end = 'skip'; return p; }
  }
  throw Error('yol bulunamadı ' + path);
}
// gear: 'standard4' | 'rare5' | 'rare7' (eşit bütçe planı, yalnız PLAN_LEVELS) ya da 'q0.3' gibi botPlayer kalitesi
export function oyuncu(M, path, L, gear, k, fac) {
  if (gear.startsWith('q')) { const p = botOf(M, path, L, +gear.slice(1), fac, k); hazirla(p); return p; }
  const p = botOf(M, path, L, 1, fac, k), h = p.heroes.h0;
  const plan = planMap().get([L, gear === 'rare5' ? 'rare7' : gear, path].join(':')) || araPlan(M, L, gear === 'rare5' ? 'rare7' : gear, path);
  if (!plan) throw Error(`plan yok ${L} ${gear} ${path}`);
  h.eq = {}; p.items = [];
  const arr = plan.items.map(x => ({ slot: x.slot, it: { id: p.nextItem++, b: x.b, g: x.g, p: gear === 'rare5' ? Math.min(5, x.p) : x.p } }));
  p.items = arr.map(x => x.it);
  const req = {};
  for (const { it } of arr) for (const [key, v] of Object.entries(M.rqOf(it) || {})) req[key] = Math.max(req[key] || 0, v);
  for (const { slot, it } of arr.filter(x => !M.rqOf(x.it))) M.apply(p, { type: 'item.equip', slot, id: it.id }, { now: 0 });
  const T = M.statTotals(p, 'h0');
  for (const [key, v] of Object.entries(req)) {
    let need = Math.max(0, v - (T[key] || 0));
    for (const donor of Object.keys(h.pts)) {
      if (donor === key) continue;
      const move = Math.min(need, h.pts[donor] || 0, Math.max(0, (T[donor] || 0) - (req[donor] || 0)));
      if (move) { h.pts[donor] -= move; h.pts[key] = (h.pts[key] || 0) + move; T[donor] -= move; T[key] = (T[key] || 0) + move; need -= move; }
    }
  }
  for (const { slot, it } of arr.filter(x => M.rqOf(x.it))) M.apply(p, { type: 'item.equip', slot, id: it.id }, { now: 0 });
  if (Object.keys(h.eq).length !== arr.length) throw Error(`eşya giyilemedi ${path} ${L} ${gear}`);
  hazirla(p);
  return p;
}
// pve5: plan seviyeleri dışındaki Sv (25, 40 …) için ara plan: en yakın plan seviyesinin aynı yuva/taban/kalite/artı dağılımı,
// kademe tierForLevel(L) ile değiştirilir (aynı "Standart +4"/"Nadir +7" bütçe biçimi, o seviyenin kademesinde). Yalnız önceden
// "plan yok" hatası veren çağrılarda devreye girer.
function araPlan(M, L, stratum, path) {
  if (PLAN_LEVELS.includes(L) || !M.tierForLevel) return null;
  const near = PLAN_LEVELS.filter(x => x > 12).sort((a, b) => Math.abs(a - L) - Math.abs(b - L) || a - b)[0];
  const src = planMap().get([near, stratum, path].join(':'));
  if (!src) return null;
  const t = M.tierForLevel(L);
  return { ...src, L, items: src.items.map(x => ({ ...x, b: x.b.replace(/^([waj]:[^:]+:)\d+/, `$1${t}`) })) };
}
function hazirla(p) { p.pots = { hp: 2, mp: 2 }; p.energy = 500; p.akce = 1000000; p.seals = 5; }

// Tek savaş: gerçek dispatch. pre(p) savaş öncesi durum ayarı. Dönen: özet + ödül
export function savas(M, p, args, now, seed, { kontrolReplay = false } = {}) {
  const env = { now, rand: M.rng(seed >>> 0), dev: false };
  const b = M.apply(p, { type: 'battle.start', ...args }, env).battle;
  const s = M.setupOf(b), r = M.autoPlay(s);
  if (kontrolReplay) { const rr = M.replay(s, r.actions); if (!rr.ok || JSON.stringify(rr.summary) !== JSON.stringify(r.summary)) throw Error('replay uyuşmadı'); }
  const akce0 = p.akce;
  const res = M.apply(p, { type: 'battle.finish', id: b.id, actions: r.actions }, { now, rand: M.rng((seed + 1) >>> 0), dev: false });
  if (p.battle) throw Error('savaş kapanmadı');
  return { b, s, sum: r.summary, res, akceDelta: p.akce - akce0, capped: r.summary.turns >= s.turnCap };
}
// Ödülün özeti: kalemler (taş, yakut, eşya, köz, parça …)
export function odul(res) {
  const o = { akce: res.akce || 0, xp: res.xp || 0 };
  for (const x of res.loot || []) { const k = x.t === 'stone' ? `stone${x.g ?? 0}` : x.t; o[k] = (o[k] || 0) + (x.t === 'item' ? 1 : x.n || 1); }
  return o;
}
export const T0 = Date.parse('2026-12-02T13:00:00+03:00'); // çarşamba 13:00 (Akın saati 12, 16 …; 13 değil)
export const HAFTASONU = Date.parse('2026-12-05T12:00:00+03:00'); // cumartesi 12:00 (Akın: 12 % 4 = 0)
export const arg = (k, d) => (process.env[k] !== undefined && process.env[k] !== '' ? process.env[k] : d);
export const list = (k, d) => String(arg(k, d)).split(',').filter(Boolean);
