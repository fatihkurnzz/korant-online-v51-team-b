import sys
p=sys.argv[1]; s=open(p).read()
a="""export const OFF_ATK = 0.5; // Savaşçı sol el silahının saldırı payı
export function gearStats(p, hid) {
  const out = { atk: 0, mag: 0, def: 0, hp: 0, spd: 0, crit: 0, pen: 0 };
  let T = null;
  const war = clsOf(p, hid) === 'warrior';
  for (const [slot, id] of Object.entries(p.heroes[srcId(p, hid)].eq)) {
    const it = itemOf(p, id);
    if (!it) continue;
    if (rqOf(it) && !meetsRq(it, T ||= statTotals(p, hid))) continue;
    const s = itemStats(it);"""
b="""export const OFF_ATK = 0.5; // Savaşçı sol el silahının saldırı payı
// İki elle kavrama (Korant v91): sol el BOŞKEN sağ eldeki tek el silahı iki elle kavranır; silahın saldırı ve büyü değeri
// sol el payı kadar (×(1 + GRIP)) artar. Kalkan ya da ikinci silah takılıysa işlemez. Eşya ve karakter ekranında görünür.
export const GRIP = 0.5;
// Sağ eldeki tek el silahı iki elle mi kavranıyor? (sol el boş ya da sol eldeki eşyanın şartı karşılanmıyor)
export function gripOf(p, hid) {
  const h = p.heroes[srcId(p, hid)], w = itemOf(p, h.eq.wr), B = w && itemBase(w.b);
  if (!B || B.kind !== 'weapon' || B.hands !== 1 || !gearActive(p, hid, w)) return false;
  const l = itemOf(p, h.eq.wl);
  return !l || !gearActive(p, hid, l);
}
export function gearStats(p, hid) {
  const out = { atk: 0, mag: 0, def: 0, hp: 0, spd: 0, crit: 0, pen: 0 };
  let T = null;
  const war = clsOf(p, hid) === 'warrior', grip = gripOf(p, hid);
  for (const [slot, id] of Object.entries(p.heroes[srcId(p, hid)].eq)) {
    const it = itemOf(p, id);
    if (!it) continue;
    if (rqOf(it) && !meetsRq(it, T ||= statTotals(p, hid))) continue;
    const s = itemStats(it);
    if (grip && slot === 'wr') { if (s.atk) s.atk = Math.round(s.atk * (1 + GRIP)); if (s.mag) s.mag = Math.round(s.mag * (1 + GRIP)); }"""
assert s.count(a)==1
s=s.replace(a,b)
open(p,'w').write(s); print('grip ok')
