// MYD ortak yardımcıları: dürüst savaş oynatma (kör tohum: battle.act başına nz), canlı pencere saati, hazırlık yaması.
import { Battle } from '../../oyun-son/shared/battle.js';
import { saat, DAY } from './ortam.mjs';
export const setupOf = b => ({ party: b.party, waves: b.waves, seed: b.seed, enrageTurn: b.enrageTurn, turnCap: b.turnCap, restoreOnWave: !!b.opts.restoreOnWave, lead: !!b.lead, v: b.eng || 1, bdw: b.opts.bdw || null, drawOnCap: b.opts.drawOnCap === true, bannerRounds: b.opts.bannerRounds === true });
// Hazırlık: seviye, öğretici geçildi, hesap yaşı (yalnız ön koşul)
export const hazir = (lvl = 40) => s => { s.lvl = lvl; s.energy = 999; s.tut = s.tut || {}; s.tut.end = 'skip'; s.createdAt = saat.T - 30 * DAY; s.akce = 1e6; };
// Canlı Meydan penceresi (13:xx / 21:xx, UTC+3): pencere dışına taşmak üzereyse ileri sar
export function pencere() {
  const h = new Date(saat.T + 3 * 3600000).getUTCHours(), m = new Date(saat.T + 3 * 3600000).getUTCMinutes();
  if ((h === 13 || h === 21) && m < 50) return;
  // bir sonraki pencere başı +5 dk
  const d0 = Math.floor((saat.T + 3 * 3600000) / DAY) * DAY - 3 * 3600000;
  for (const hh of [13, 21, 37]) { const t = d0 + hh * 3600000 + 5 * 60000; if (t > saat.T) { saat.T = t; return; } }
}
// Dürüst oyna: istemcinin yapacağı gibi her hamle battle.act; bitince battle.finish. k: sunucu örneği
export async function oyna(P, b, k = 0, sabir = 2000, kotu = false) {
  const bt = new Battle(setupOf(b)); let r = bt.advance(), i = 0;
  while (!r.over) {
    let c = bt.autoChoice();
    if (kotu) c = ['x'];
    let a = await P.act('battle.act', { id: b.id, i, c }, k);
    if (!a.j.ok && kotu) { c = bt.autoChoice(); a = await P.act('battle.act', { id: b.id, i, c }, k); }
    if (!a.j.ok) return { hata: a.j, i };
    r = bt.advance(c, a.j.result.nz); i++; saat.T += sabir;
  }
  const f = await P.act('battle.finish', { id: b.id }, k);
  return { f: f.j, tur: i, kazanan: bt.summary?.().winner };
}
export const sub = (x, ks) => Object.fromEntries(ks.map(k => [k, x?.[k]]));
