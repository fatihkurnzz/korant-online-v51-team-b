#!/usr/bin/env python3
"""REV04 R29 hedefli yerel katsayı yaması (08.12.2026). Yalnız yamada adı geçen seviye satırlarını değiştirir; diğer satırlar bayt düzeyinde aynı kalır.
Kullanım: python3 -I tools/denge/rev04_yerel_yama.py YAMA.json HEDEF/shared/meydan-denge.js
YAMA biçimi (değerler ln birimi; MEYDAN_UZMAN.lim, xlim, MEYDAN_KURULUM.cap/ww ve güçlendirme yasağı DEĞİŞMEZ):
  "y": [[seviye, uzmanlık, ΔyStandart, ΔyNadir]]          → MEYDAN_UZMAN.S[seviye][0|1][uzmanlık] += Δ
  "x": [[seviye, "a-b", ΔxStandart, ΔxNadir]]             → MEYDAN_UZMAN.S[seviye][4][0|1][PAIRS(a,b)] += Δ (sert karşı-üstünlük freni)
  "d": [[seviye, profil(1=alt,2=offense), uzmanlık, dStandart, dNadir]] → MEYDAN_KURULUM.K[seviye].d[profil-1][0|1][uzmanlık] = d (≤ 0)
  "z": [[seviye, profil(1=alt,2=offense), uzmanlık, rakip, zStandart, zNadir]] → MEYDAN_KURULUM.K[seviye].z[profil-1][0|1][uzmanlık*8+rakip] = z (≤ 0; kurulum × rakip uzmanlığı karşı-freni, 09.12.2026 ek2)
"""
import json, re, sys
P = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran']
PAIRS = [a + '-' + b for i, a in enumerate(P) for b in P[i + 1:]]
yama = json.load(open(sys.argv[1])); hedef = sys.argv[2]; s = open(hedef).read()
def blok(bas, son):
    a = s.index(bas); b = s.index(son, a); return a, b
def satir_degis(metin, L, f):
    pat = re.compile(r"^  %d: (.*?)(,?)$" % L, re.M); m = pat.findall(metin); assert len(m) == 1, L
    v = f(json.loads(m[0][0])); yeni = json.dumps(v, separators=(',', ':'), ensure_ascii=False)
    return pat.sub(lambda g: "  %d: %s%s" % (L, yeni, g.group(2)), metin)
r3 = lambda v: round(v + 0.0, 3)
a, b = blok("export const MEYDAN_UZMAN = ", "\n} };"); U = s[a:b]
for L, p, dS, dR in yama.get('y', []):
    def f(row, p=p, dS=dS, dR=dR):
        i = P.index(p); row[0][i] = r3(row[0][i] + dS); row[1][i] = r3(row[1][i] + dR); return row
    U = satir_degis(U, L, f)
for L, pr, dS, dR in yama.get('x', []):
    def f(row, pr=pr, dS=dS, dR=dR):
        k = PAIRS.index(pr); assert isinstance(row[4][0], list); row[4][0][k] = r3(row[4][0][k] + dS); row[4][1][k] = r3(row[4][1][k] + dR)
        assert all(abs(v) <= 0.8 for v in row[4][0] + row[4][1]), 'xlim'; return row
    U = satir_degis(U, L, f)
s = s[:a] + U + s[b:]
a, b = blok("export const MEYDAN_KURULUM = { K: {", "\n}, wq:"); Kb = s[a:b]
for L, pf, p, vS, vR in yama.get('d', []):
    assert vS <= 0 and vR <= 0 and vS >= -0.2 and vR >= -0.2, 'fren yalnız aşağı ve cap içinde'
    def f(row, pf=pf, p=p, vS=vS, vR=vR):
        i = P.index(p); row['d'][pf - 1][0][i] = vS; row['d'][pf - 1][1][i] = vR; return row
    Kb = satir_degis(Kb, L, f)
for L, pf, p, o, vS, vR in yama.get('z', []):
    assert vS <= 0 and vR <= 0 and vS >= -0.2 and vR >= -0.2, 'karşı-fren yalnız aşağı ve cap içinde'
    def f(row, pf=pf, p=p, o=o, vS=vS, vR=vR):
        i = P.index(p) * 8 + P.index(o); row['z'][pf - 1][0][i] = vS; row['z'][pf - 1][1][i] = vR; return row
    Kb = satir_degis(Kb, L, f)
s = s[:a] + Kb + s[b:]
open(hedef, 'w').write(s); print('yama uygulandı:', {k: len(v) for k, v in yama.items()})
