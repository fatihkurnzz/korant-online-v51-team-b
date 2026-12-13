// NBT denetimi ortak yardımcıları: Kristal Nöbeti ORTAK ODA kurulumu (yeniden kullanılabilir).
// Kurulum yolu (yalnız ön koşul yaması + gerçek HTTP):
//   1) ortam(tur): iki gerçek HTTP sunucu örneği (createServer+listen), aynı depo (mem: tek nesne; pg: iki PgStore havuzu)
//   2) oyuncu(): HTTP /api/auth/register + /api/char (char.create)
//   3) kayıt yaması (ÖN KOŞUL): botPlayer(seed, lvl, q, 'sancak') → lvl/xp/heroes/items/nextItem; akçe 1e6, hesap yaşı 10 gün, öğretici atlandı
//   4) saat = start − 60 sn (start: 20 dakikanın katı; slotOf → phase 'reg'): her oyuncu HTTP nobet.join (100.000 akçe düşer)
//      (önceki engel 'closed': gerçek saatte kayıt penceresi dışında çağrılmıştı → sahte saat sunucuya opts.now ile verilir)
//   5) saat = start + 1 sn: her oyuncu HTTP coop.join → ilk çağrı lobi açar (coopidx/<br>:<start>:<parti>), partinin bütün gerçek
//      oyuncuları gelince maybeStart odayı 'run' yapar (lobbyMs 8 sn beklemeden). Parti: aynı ırk; rahip sayısı kadar parti (≤1 rahip → tek parti).
import { ortam, saat, paralel, kodlar } from './ortam.mjs';
import { botPlayer } from '../../oyun-son/shared/bots.js';
import { Battle } from '../../oyun-son/shared/battle.js';
import { clsOf, mainId } from '../../oyun-son/shared/roster.js';
export { ortam, saat, paralel, kodlar };
export const START = Date.parse('2026-12-13T12:20:00+03:00'); // 09:20 UTC = 20 dk katı
export const DAY = 86400000;
const seedCache = {};
export function seedFor(cls, k = 0, lvl = 55) { const key = cls + k; if (seedCache[key]) return seedCache[key]; let found = 0; for (let s = 1000 + k * 977; ; s++) { if (botPlayer(s, lvl, 1, 'sancak').heroes.h0.cls === cls) { if (found++ === 0) return (seedCache[key] = s); } } }
export const replay = room => { const b = new Battle(room.setup); let r = b.advance(); for (const a of room.acts) { if (r.over) break; r = b.advance(a.c, a.nz); } return { b, r }; };

// adlar: [{ ad, cls, f }]
export async function oyuncular(E, liste, { lvl = 55, q = 1, start = START } = {}) {
  const P = [];
  for (const [i, x] of liste.entries()) {
    const seed = seedFor(x.cls, i, lvl);
    const X = await E.oyuncu(x.ad, { race: x.f || 'sancak', yama: s => { const b = botPlayer(seed, lvl, q, x.f || 'sancak'); for (const k of ['lvl', 'xp', 'heroes', 'items', 'nextItem']) s[k] = b[k]; s.tut.end = 'skip'; s.akce = 1e6; s.createdAt = start - 10 * DAY; s.energy = 200; } });
    X.cls = clsOf(await X.kayit(), mainId(await X.kayit())); X.k = i % 2; P.push(X);
  }
  return P;
}
export async function kaydol(E, P, start = START) {
  saat.T = start - 60000; const out = [];
  for (const X of P) { const r = await X.act('nobet.join', {}, X.k); out.push({ pid: X.pid, ok: r.j.ok, code: r.j.code || null }); if (!r.j.ok) throw new Error('nobet.join ' + JSON.stringify(r.j)); }
  return out;
}
export async function odayaGir(E, P, start = START, T = start + 1000) {
  saat.T = T; let id; const out = [];
  for (const X of P) { const r = await X.act('coop.join', {}, X.k); out.push({ pid: X.pid, ok: r.j.ok, code: r.j.code || null, status: r.j.result?.status, id: r.j.result?.id }); if (!r.j.ok) throw new Error('coop.join ' + JSON.stringify(r.j)); id ??= r.j.result.id; }
  return { id, out };
}
export const oda = async (E, id) => (await E.st.get('coop', id))?.doc;
// Odayı oynat: kopuk (skip) oyuncuların sırası gelince saat turnAt+1'e alınır ve bağlı bir üye coop.view yoklar (zaman aşımı yapay hamlesi).
// dur(room, b) true dönerse durur. Döner: { room, adim, auto, insan, takildi }
export async function oynat(E, P, id, { skip = new Set(), dur = null, max = 2000, yoklayan = null } = {}) {
  const byPid = new Map(P.map(x => [String(x.pid), x])); let adim = 0, auto = 0, insan = 0, takildi = 0;
  const bagli = P.filter(x => !skip.has(String(x.pid)));
  while (adim++ < max) {
    let room = await oda(E, id); if (room.status !== 'run') return { room, adim, auto, insan, takildi };
    const { b, r } = replay(room); if (r.over) return { room, adim, auto, insan, takildi };
    if (dur && dur(room, b)) return { room, adim, auto, insan, takildi, durdu: 1 };
    const ctl = String(b.pending?.ctl), X = byPid.get(ctl);
    if (!X || skip.has(ctl)) {
      saat.T = Math.max(saat.T, room.turnAt) + 1; const Y = yoklayan || bagli[adim % Math.max(1, bagli.length)];
      if (!Y) return { room, adim, auto, insan, takildi, yoklayanYok: 1 };
      const n0 = room.acts.length; const v = await Y.act('coop.view', { id, from: n0 }, adim % 2);
      const r2 = await oda(E, id); if (r2.acts.length > n0) auto += r2.acts.length - n0; else if (r2.status === 'run') takildi++;
      if (!v.j.ok) throw new Error('view ' + JSON.stringify(v.j));
    } else {
      saat.T += 50; const c = b.autoChoice();
      const a = await X.act('coop.act', { id, i: room.acts.length, c }, adim % 2);
      if (a.j.ok) insan++; else if (a.j.code !== 'stale') throw new Error('act ' + JSON.stringify(a.j));
    }
  }
  return { room: await oda(E, id), adim, auto, insan, takildi, max: 1 };
}
export const nobetDoc = async (E, key) => (await E.st.get('nobet', key))?.doc;
export const yaz = (f, o) => { const fs = globalThis.__fs; fs.writeFileSync(f, typeof o === 'string' ? o : JSON.stringify(o, null, 1)); };
