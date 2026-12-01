import sys
p=sys.argv[1]; s=open(p).read()
a="    let cut = R ? Math.min(COEF.resCap, (R[u.wt] || 0) + (f.el ? R[f.el] || 0 : 0) + (f.magic ? R.magic || 0 : 0)) : 0; // magic: büyü hasarı direnci (Holy Animor)"
b="    let cut = R ? Math.min(COEF.resCap, this.wcCut(u, R) + (f.el ? R[f.el] || 0 : 0) + (f.magic ? R.magic || 0 : 0)) : 0; // magic: büyü hasarı direnci (Holy Animor)"
assert s.count(a)==1; s=s.replace(a,b)
a="  // v91: Meydan'da stata göre"
if a not in s: a="  defLvlT(u) {"
add="""  // Silah sınıfı savunması. v91 Meydan (bire bir düello) kuralı: savunanın silah sınıfı savunmalarının ORTALAMASI işler
  // (saldıranın silah sınıfından bağımsız). Neden: kolye kademesine göre dönen tek sınıf savunması, her kademe aralığında bir
  // silah sınıfını rakipsiz cezalandırıyordu (ör. Sv40–49 kılıç). Kural Meydan rehberinde yazılıdır. PvE ve grup kipleri değişmez.
  wcCut(u, R) { return this.v >= 91 && this.soloPvp() ? WC_KEYS.reduce((a, k) => a + (R[k] || 0), 0) / WC_KEYS.length : (R[u.wt] || 0); }
"""
assert s.count(a)==1; s=s.replace(a,add+a)
open(p,'w').write(s); print('wres ok')
s=open(p).read()
a="import { COEF, WFX_PCT } from './items.js';"
assert s.count(a)==1
s=s.replace(a,"import { COEF, WFX_PCT, WEAPON_CLASS } from './items.js';\nconst WC_KEYS = Object.keys(WEAPON_CLASS); // silah sınıfları (Meydan savunma ortalaması)")
open(p,'w').write(s); print('import ok')
