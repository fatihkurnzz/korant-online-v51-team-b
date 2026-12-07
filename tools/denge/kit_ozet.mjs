// B2 Ö2 · kit özeti: 54 seviye × 8 uzmanlık × 3 profil (default/control/damage) için v1 ↔ v2 kitlerinin karşılaştırması.
// Kahraman ürün yolundan kurulur (botPlayer 'pvpSolo': gerçek eşya/puan kuralları); her profil için açık yetenekler ve kahramanın
// azami canı aynı; yalnız kit sürümü değişir. Ölçütler: ölü yuva (salt şifa ve etkin solo şifası azami canın %10'undan küçük —
// Fable K2 tanımı), saldırı / şifa sayısı, v1 ≠ v2 farkı (rahip dışı uzmanlıkta fark = kapsam dışı değişiklik, 0 olmalı).
//   node --experimental-default-type=module tools/denge/kit_ozet.mjs <oyun-son> > kit_ozet.json
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son');
const al = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [{ botPlayer, soloPvpSkill }, { PATHS }, { CLASS_KEYS }, H, { SKILLS }, K] = await Promise.all(['bots', 'paths', 'content', 'hero', 'skills', 'kitsecici'].map(al));
const carpan = (yol, S) => (S?.tree === 'sifa' ? (yol === 'bozan' ? 0.44 : 0.29) : 1);
const saldiri = s => s.fx.some(f => f.k === 'dmg' || f.k === 'det');
const sifa = s => s.fx.some(f => f.k === 'heal');
function bot(path, L, k) {
  const cls = CLASS_KEYS.indexOf(PATHS[path].cls);
  for (let j = 0; j < 100; j++) { const p = botPlayer((100000 + k * 400 + 4 * j + cls) >>> 0, L, 1, k % 2 ? 'ocak' : 'sancak', 'pvpSolo'); if (p.heroes.h0.path === path) return p; }
  throw Error('yol yok');
}
const out = { hucre: 0, rahip_disi_fark: 0, uzmanlik: {}, ornek: [] };
for (const path of Object.keys(PATHS)) {
  const U = out.uzmanlik[path] = { hucre: 0, fark: 0, olu_yuvali_kit: { v1: 0, v2: 0 }, olu_yuva: { v1: 0, v2: 0 }, saldirisiz_kit: { v1: 0, v2: 0 }, ort_saldiri: { v1: 0, v2: 0 }, ort_sifa: { v1: 0, v2: 0 } };
  for (let L = 12; L <= 65; L++) {
    const p = bot(path, L, L), st = H.heroStats(p, 'h0'), open = H.unlockedSkills(p, 'h0').map(x => SKILLS[x]).filter(soloPvpSkill);
    for (const prof of ['default', 'control', 'damage']) {
      const ctl = prof === 'control', kah = { yol: path, maxHp: st.maxHp, healPct: st.mods.healPct };
      const kits = { v1: K.duelKit(open, ctl, 1, kah), v2: K.duelKit(open, ctl, 2, kah) };
      U.hucre++; out.hucre++;
      const fark = JSON.stringify(kits.v1) !== JSON.stringify(kits.v2);
      if (fark) { U.fark++; if (!['otaci', 'bozan'].includes(path)) out.rahip_disi_fark++; }
      for (const v of ['v1', 'v2']) {
        const S = kits[v].map(x => SKILLS[x]);
        const olu = S.filter(s => sifa(s) && !saldiri(s) && s.fx.filter(f => f.k === 'heal').reduce((a, f) => a + (f.flat || 0) + (f.pct || 0) * st.maxHp, 0) * carpan(path, s) < 0.10 * st.maxHp).length;
        U.olu_yuva[v] += olu; if (olu >= 2) U.olu_yuvali_kit[v]++;
        if (!S.some(saldiri)) U.saldirisiz_kit[v]++;
        U.ort_saldiri[v] += S.filter(saldiri).length; U.ort_sifa[v] += S.filter(sifa).length;
      }
      if (fark && out.ornek.length < 24 && (L % 8 === 0)) out.ornek.push({ path, L, prof, ...kits });
    }
  }
  for (const v of ['v1', 'v2']) { U.ort_saldiri[v] = +(U.ort_saldiri[v] / U.hucre).toFixed(2); U.ort_sifa[v] = +(U.ort_sifa[v] / U.hucre).toFixed(2); }
}
out.gecti = out.rahip_disi_fark === 0;
console.log(JSON.stringify(out, null, 1));
