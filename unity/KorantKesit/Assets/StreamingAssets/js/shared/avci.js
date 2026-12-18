// P35-05: Dipsiz Kuyu'nun kimliği ve ödül kuralı korunur; yalnız rota kurulumu değişir.
import { GAME, UNLOCK } from './content.js';
import { MOBS, zoneForLevel, zoneNormals, mobUnit } from './zones.js';
import { RULES } from './rules.js';
import { rng, pickFrom } from './rng.js';
import { fail } from './util.js';
import { COEF } from './items.js';
export const AVCI_VERSION = 3;
export const AVCI_LEGACY_VERSION = 2;
export const AVCI_DEFAULT = Object.freeze([0, 0, 0]);
const levelAt = (lvl, i) => Math.min(GAME.maxLevel, Math.max(1, lvl - 3 + i));
const phaseAt = i => i < 3 ? 0 : i < 5 ? 1 : 2;
export function avciRoute(route = AVCI_DEFAULT) {
  if (!Array.isArray(route) || route.length !== 3 || ![0,1,2].every(i => route[i] === 0 || route[i] === 1)) fail('bad-avci-route', 'Üç geçerli av rotası seç.');
  return [...route];
}
function poolAt(lvl, i, branch) {
  const pool = [...new Set(zoneNormals(zoneForLevel(levelAt(lvl, i))))].filter(id => MOBS[id] && !MOBS[id].boss && !MOBS[id].tut && !MOBS[id].captain);
  const mid = Math.ceil(pool.length / 2);
  const list = branch ? pool.slice(mid) : pool.slice(0, mid);
  if (!list.length) fail('bad-avci-pool');
  return list;
}
export function avciPreview(lvl, phase, branch) {
  if (!Number.isInteger(lvl) || lvl < UNLOCK.well || lvl > GAME.maxLevel || ![0,1,2].includes(phase) || ![0,1].includes(branch)) return [];
  const ids = new Set();
  for (let i=0;i<RULES.well.waves;i++) if (phaseAt(i) === phase) for (const id of poolAt(lvl,i,branch)) ids.add(id);
  if (lvl === GAME.maxLevel && phase === 0 && branch === 1) ids.add('stegodon');
  return [...ids].map(id => ({id, name:MOBS[id].name, weak:MOBS[id].weak || null}));
}
// Recorded v2 plans retain the original route; v3 introduces the deep route.
export function avciPlan(lvl, route, seed, version = AVCI_VERSION) {
  if (version !== AVCI_LEGACY_VERSION && version !== AVCI_VERSION) fail('bad-avci-plan');
  if (!Number.isInteger(lvl) || lvl < UNLOCK.well || lvl > GAME.maxLevel || !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) fail('bad-avci-plan');
  const R=avciRoute(route), rand=rng(seed), deep=version===AVCI_VERSION && R[2]===1;
  return Array.from({length:RULES.well.waves},(_,i)=>{
    const lv=levelAt(lvl,i), pool=poolAt(lvl,i,R[phaseAt(i)]);
    return Array.from({length:4},(_,j)=>{
      const id=pickFrom(rand,pool);
      const u=mobUnit(lvl===GAME.maxLevel && R[0]===1 && i===0 && j===0 ? 'stegodon' : id,lv,j<(i>=5?2:1)?'e':'n');
      if (!deep || i < 8) return u;
      if (i === 8) return { ...u, maxHp: Math.round(u.maxHp * 1.30), atk: Math.round(u.atk * 1.35), mag: Math.round(u.mag * 1.35), pen: Math.max(u.pen || 0, 0.33) };
      const lead = j === 0;
      return { ...u,
        maxHp: Math.round(u.maxHp * (lead ? 2.12 : 1.85)),
        atk: Math.round(u.atk * (lead ? 2.15 : 1.95)),
        mag: Math.round(u.mag * (lead ? 2.15 : 1.95)),
        pen: Math.min(COEF.penCap, Math.max(u.pen || 0, lead ? 0.55 : 0.47)), // V7 GK3-05: motor zaten 0,50 tavanıyla kırpıyordu; kayıt gerçek değeri taşır
        crit: Math.min(lead ? 0.55 : 0.45, (u.crit || 0.05) + (lead ? 0.20 : 0.10)),
      };
    });
  });
}

// Sefer içi yerel kaptan; kimlik ve ödül rank/xr değişmez.
export function avciFinalCaptain(waves) {
  return waves.map((wave, i) => {
    if (i !== waves.length - 1) return wave;
    const leader = wave.findIndex(u => u.elite && !u.boss && !u.captain);
    if (leader < 0) fail('bad-avci-final');
    return wave.map((u, j) => j !== leader ? u : { ...u,
      name: `Av Kaptanı: ${MOBS[u.mob].name}`, captain: true,
      maxHp: Math.max(1, Math.round(u.maxHp * 1.60)),
      atk: Math.round(u.atk * 1.15), mag: Math.round(u.mag * 1.15),
      ccRes: Math.max(u.ccRes || 0, 0.4), focus: 0.6,
    });
  });
}

// Görsel sonuç sınıfı: ödül ve görev başarı bayrağından bağımsızdır.
export function avciResultKind(cleared) {
  if (!Number.isInteger(cleared) || cleared < 0 || cleared > RULES.well.waves) return null;
  return cleared === RULES.well.waves ? 'zafer' : cleared > 0 ? 'kismi' : 'maglubiyet';
}

// V3 istemci önizleme sözleşmesi (salt-okur): derin rota zorluğunu ve ödül eşitliğini açıklar; savaş kurallarını değiştirmez.
export function avciRouteMeta(phase, branch, version = AVCI_VERSION) {
  if (![0,1,2].includes(phase) || ![0,1].includes(branch) || (version !== AVCI_LEGACY_VERSION && version !== AVCI_VERSION)) return null;
  const deep = version === AVCI_VERSION && phase === 2 && branch === 1;
  return {
    version, phase, branch, deep,
    tier: deep ? 'derin' : 'standart',
    label: deep ? 'Derin Av Rotası' : 'Standart Rota',
    badge: deep ? 'Yüksek Zorluk' : null,
    affectedWaves: deep ? [9, 10] : [],
    rewardDiff: deep ? 'deep-clear-bonus' : 'none',
    rewardNote: deep
      ? 'Dalga başına 1 Bileği Taşı (kısmi ödül hakkı korunur). 10 dalganın tamamını bitirirsen +1 Usta Bileği Taşı. 9–10. dalgalar zırh delen yüksek zorluklu karşılaşmalardır.'
      : 'Standart zorluk ve standart ödül kuralı (dalga başına 1 Bileği Taşı; kısmi ödül hakkı korunur).',
  };
}
export function avciPreviewV3(lvl, phase, branch, version = AVCI_VERSION) {
  const meta = avciRouteMeta(phase, branch, version);
  return meta ? { ...meta, mobs: avciPreview(lvl, phase, branch) } : null;
}
