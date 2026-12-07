#!/usr/bin/env python3
"""B2 D-2 (07.12.2026) z2 — cift_fren2.py türevi: güncelleme rakip UZMANLIĞI yerine rakip KURULUMU (b, pb) hücresi başına
(MEYDAN_KURULUM.K[L].z2[pa][pb][katman][a*8+b]; motor kurulumFreniNorm + kurulumSinifi). Hücreler bağımsızdır: aynı (a,pa) için bir rakip profiline
karşı fren, aynı uzmanlığın başka profiline karşı geri almayla çakışmaz (cift_fren2 kısıtı). Kurallar aynı: yalnız V × V, net profil freni ≤ 0,
cap; ilk değer mevcut z (her pb için). Aşağıdaki özgün açıklama cift_fren2 içindir.

B2-01 (Opus) K15 (2. yöntem): KURULUM × RAKİP UZMANLIĞI freni (MEYDAN_KURULUM.K[L].z), TAM turnuva matrisiyle.

Seçili meta kurulumlarla yapılan güncelleme (cift_fren.py) yakınsamadı: bir kurulum frenlenince en iyi yanıt değişiyor ve önceden
ölçülmemiş kurulum çiftleri seçiliyor. Bu araç bütün kurulum çiftlerini (8 uzmanlık × 3 profil, katman başına) aynı anda ele alır;
böylece hangi kurulum seçilirse seçilsin eşleşme sert bandın içinde kalır.

Kullanım: python3 -I cift_fren2.py <girdi_tablo.mjs> <matris_dizini> <cikti_tablo.mjs> [rapor.json]
  matris_dizini: `DENGE_KABUL=1 OLCUM=1 NT=25 N=1 meydan_kalibre.mjs` çıktıları (turnuvalar[L].matches; dondurulmuş koşucu).

Kural (her katman t, her olağan dışı saldıran kurulum (a, pa ∈ {alt, offense}) ve rakip uzmanlığı b için; z[pa][t][a*8+b]):
  * Yalnız uygulanabilir kurulumlar (V: ortalaması uzmanlığın en iyi profiline DELTA=6 puan yakın; turnuva en iyi yanıtının küme
    değerli hâli, iki katman birlikte, yinelemeli). (a,pa) ∈ V; s_pb = (a,pa)'nın (b,pb)'ye karşı skoru, pb ∈ V_b. Üst/alt = max/min.
  * Üst > HI → z += SIG·(probit(HEDEF) − probit(Üst))  (aşağı, |adım| ≤ ADIM_MAX).
  * Değilse, etkin fren (ortalama d + z) < 0 ve alt < LO ise o rakibe karşı geri alınır: z += min(−(d+z), SIG·(probit(1−HEDEF) − probit(alt))),
    yalnız tahmini Üst ≤ HEDEF kalırsa (tur 1–3'te koşul yalnız z < 0 idi: ortalama frenden kaynaklanan durumlar geri alınmıyordu).
  * −CAP ≤ z ≤ +CAP; motor toplam freni [−cap, 0] tutar (olağan kurulum frenlenmez, hiçbir kurulum güçlendirilmez).
"""
import gzip, json, os, re, sys
import os as _os
SEVIYELER = [int(x) for x in _os.environ['ZSEVIYE'].split(',')] if _os.environ.get('ZSEVIYE') else list(range(12, 66))  # küçük set (varsayılan 54 seviye, davranış aynı)
from statistics import NormalDist

P = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran']
PROF = ['default', 'alt', 'offense']
ST = ['standard4', 'rare7']
HI, LO, HEDEF = 0.70, 0.30, 0.65
DELTA = float(os.environ.get('CF_DELTA', 0.06))
SIG = float(os.environ.get('CF_SIG', 0.12)); ADIM_MAX = float(os.environ.get('CF_ADIM', 0.12)); CAP = 0.2  # tur 1–3: 0,08 / 0,10
nd = NormalDist(); probit = lambda p: nd.inv_cdf(min(0.97, max(0.03, p))); cdf = nd.cdf

src, mdir, out = sys.argv[1], sys.argv[2], sys.argv[3]
rapor_yolu = sys.argv[4] if len(sys.argv) > 4 else None
s = open(src).read(); a0 = s.index('export const MEYDAN_KURULUM = { K: {')
rapor = {'sert_hucre_once': 0, 'fren': 0, 'geri': 0, 'ornek': []}
for L in SEVIYELER:
    f = f'{mdir}/L{L}.json'; t = json.load(gzip.open(f + '.gz') if not os.path.exists(f) else open(f))['turnuvalar'][str(L)]
    B = [tuple(x) for x in t['B']]
    W = {}
    for m in t['matches']:
        k = (m['stratum'], m['i'], m['j']); w, n = W.get(k, (0.0, 0))
        W[k] = (w + (1 if m['winner'] == 'i' else 0.5 if m['winner'] == 'D' else 0), n + 1)
    def sc(st, x, y):  # x kurulumunun y'ye karşı skoru
        if (st, x, y) in W: w, n = W[(st, x, y)]; return w / n
        w, n = W[(st, y, x)]; return 1 - w / n
    idx = {b: i for i, b in enumerate(B)}
    # Uygulanabilir kurulum kümesi V (turnuvanın en iyi yanıt mantığı, küme değerli): ortalaması (iki katman, rakiplerin V
    # kurulumlarına karşı) o uzmanlığın en iyisine DELTA puan yakın profiller. Yalnız V × V eşleşmeleri hedeflenir (R29 seçili
    # kurulumları ölçer; zayıf kurulumlar güçlendirilmez, onlara karşı alınan yüksek skor fren gerekçesi değildir).
    V = {a: set(PROF) for a in P}
    for _ in range(10):
        av = {(a, pa): sum(sc(st, idx[(a, pa)], idx[(b, pb)]) for st in ST for b in P if b != a for pb in V[b]) /
             sum(1 for st in ST for b in P if b != a for pb in V[b]) for a in P for pa in PROF}
        nv = {a: {pa for pa in PROF if av[(a, pa)] >= max(av[(a, q)] for q in PROF) - DELTA} for a in P}
        if nv == V: break
        V = nv
    rapor.setdefault('V', {})[L] = {a: sorted(V[a]) for a in P}
    m_ = re.compile(r'\n  %d: (\{.*?\}),?\n' % L).search(s, a0); row = json.loads(m_.group(1))
    z = row.get('z') or [[[0.0] * 64 for _ in range(2)] for _ in range(2)]
    z2 = row.get('z2') or [[[list(z[pi][ti]) for ti in range(2)] for _ in range(3)] for pi in range(2)]
    for ti, st in enumerate(ST):
        for i in range(8):
            for j in range(i + 1, 8):
                for pa in V[P[i]]:
                    for pb in V[P[j]]:
                        v = sc(st, idx[(P[i], pa)], idx[(P[j], pb)]); rapor['sert_hucre_once'] += v < 0.25 or v > 0.75
        for ai, a in enumerate(P):
            for pi, pa in enumerate(PROF[1:]):
                if pa not in V[a]: continue
                for bi, b in enumerate(P):
                    if a == b: continue
                    for qi, pb in enumerate(PROF):
                        if pb not in V[b]: continue
                        v = sc(st, idx[(a, pa)], idx[(b, pb)]); k = ai * 8 + bi; old = z2[pi][qi][ti][k]
                        if v > HI:
                            step = max(-ADIM_MAX, SIG * (probit(HEDEF) - probit(v))); rapor['fren'] += 1
                        elif row['d'][pi][ti][ai] + old < 0 and v < LO:
                            step = min(-(row['d'][pi][ti][ai] + old), ADIM_MAX, SIG * (probit(1 - HEDEF) - probit(v)))
                            if step <= 0: continue
                            rapor['geri'] += 1
                        else:
                            continue
                        z2[pi][qi][ti][k] = round(max(-CAP, min(CAP, old + step)), 3)
                        if len(rapor['ornek']) < 80: rapor['ornek'].append(f'L{L} {st} {a}:{pa}>{b}:{pb} skor {round(100*v,1)} z2 {old}->{z2[pi][qi][ti][k]}')
    row['z2'] = z2; row.pop('z', None)
    s = s[:m_.start(1)] + json.dumps(row, separators=(',', ':')) + s[m_.end(1):]
open(out, 'w').write(s)
print(f"sert hücre V×V (önce) {rapor['sert_hucre_once']} · fren {rapor['fren']} · geri {rapor['geri']}")
if rapor_yolu: json.dump(rapor, open(rapor_yolu, 'w'), ensure_ascii=False, indent=1)
