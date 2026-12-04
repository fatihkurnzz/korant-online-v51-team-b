#!/usr/bin/env python3
"""B2-01 (Opus) son hedefli düzeltme: R28 ve R29 kısıtlarını BİRLİKTE gözeterek uzmanlık katsayısı (y) ve eşleşme düzeltmesi (X) ayarı.

Fren (z) tavanda kalan sert hücreler ve rol skoru ihlalleri için ürün kuralı değiştirilmez (tavan %10, zayıf kurulum güçlendirilmez);
yalnız var olan eşleşme dengesi kaldıraçları (MEYDAN_UZMAN y ve X) kullanılır. Bu kaldıraçlar olağan × olağan (R28) hücrelerini de
kaydırdığından her adım R28 hücre/rol aralığını tahminle korur; doğruluk artımlı ölçüm + son tam R28/R29 doğrulamasıyla sınanır.

Kullanım: python3 -I son_duzelt.py <tablo.mjs> <birlesik_matris_dizini> <R28_HEDEFLERI.json> <cikti.mjs> [rapor.json]
Model: hücre olasılığı p, katsayı farkı Δ (üs farkı) için probit(p') ≈ probit(p) + Δ/SIGC (SIGC = 0,08; geliştirici ölçümü:
y'de 0,01 ≈ 0,125 probit).
Seçim: turnuva en iyi yanıtı (iki katman ortalaması, başlangıç 'alt', yinelemeli) — OLCUM ile aynı kural.
  1) R29 seçili sert hücre (katman başına, < 0,27 ya da > 0,73): X[katman][çift] ile hedef 0,30/0,70'e, yalnız R28 olağan hücresi
     ([0,30; 0,70]) ve aynı çiftin seçili diğer katmanı bant içinde kalıyorsa.
  2) Rol skoru (R28 olağan ve R29 seçili; iki katman ortalaması) aralık dışı ya da kenara 1 puandan yakın: y (iki katman) ile her
     ikisini de [min+1, max−1] içine alacak en küçük kaydırma; kesişim yoksa en çok ihlali gideren kaydırma.
"""
import json, re, sys
from statistics import NormalDist
sys.path.insert(0, __import__('os').path.dirname(__file__))
import artimli as A

P, PROF, ST = A.P, A.PROF, ['standard4', 'rare7']
SIGC = 0.08; nd = NormalDist(); pr = lambda p: nd.inv_cdf(min(0.99, max(0.01, p))); cdf = nd.cdf
PAIRS = [(P[i], P[j]) for i in range(8) for j in range(i + 1, 8)]

src, mdir, hedef_yolu, out = sys.argv[1:5]; rap_yolu = sys.argv[5] if len(sys.argv) > 5 else None
R = json.load(open(hedef_yolu))['roles']; RNG = {a: (R[a]['score_min'], R[a]['score_max']) for a in P}
s = open(src).read(); u0 = s.index('export const MEYDAN_UZMAN')
rapor = {'X': [], 'y': [], 'cozulemeyen': [], 'secim': {}}

for L in range(12, 66):
    t = A.yukle(mdir, L); B = [tuple(x) for x in t['B']]; idx = {b: i for i, b in enumerate(B)}
    W = {}
    for m in t['matches']:
        k = (m['stratum'], m['i'], m['j']); w, n = W.get(k, (0.0, 0))
        W[k] = (w + (1 if m['winner'] == 'i' else 0.5 if m['winner'] == 'D' else 0), n + 1)
    def sc(st, x, y):
        if (st, x, y) in W: w, n = W[(st, x, y)]; return w / n
        w, n = W[(st, y, x)]; return 1 - w / n
    agg = lambda a, pa, b, pb: sum(sc(st, idx[(a, pa)], idx[(b, pb)]) for st in ST) / 2
    cur = {a: 'alt' for a in P}
    for _ in range(8):
        nw = {a: max(PROF, key=lambda q: (sum(agg(a, q, b, cur[b]) for b in P if b != a), q == 'default')) for a in P}
        if nw == cur: break
        cur = nw
    rapor['secim'][L] = cur
    m_ = re.compile(r'\n  %d: (\[.*?\]),?\n' % L).search(s, u0); row = json.loads(m_.group(1))
    X = row[4]
    # 1) R29 seçili sert hücreler → X
    for k, (a, b) in enumerate(PAIRS):
        for ti, st in enumerate(ST):
            v = sc(st, idx[(a, cur[a])], idx[(b, cur[b])])
            if 0.27 <= v <= 0.73: continue
            hedef = 0.30 if v < 0.27 else 0.70
            d = SIGC * (pr(hedef) - pr(v))  # a lehine üs kayması (+ → a güçlenir)
            r28 = sc(st, idx[(a, 'default')], idx[(b, 'default')]); r28y = cdf(pr(r28) + d / SIGC)
            if not (0.30 <= r28y <= 0.70):
                rapor['cozulemeyen'].append(f'L{L} {st} {a}:{cur[a]}-{b}:{cur[b]} {round(100*v)} (R28 olağan {round(100*r28)}→{round(100*r28y)})'); continue
            old = X[ti][k]; X[ti][k] = round(max(-0.8, min(0.8, old + d)), 3)
            rapor['X'].append(f'L{L} {st} {a}-{b} R29 {round(100*v)} R28 {round(100*r28)} X {old}->{X[ti][k]}')
    # 2) rol skorları → y (iki katman birlikte)
    for a in P:
        lo, hi = RNG[a]
        r28 = 100 * sum(agg(a, 'default', b, 'default') for b in P if b != a) / 7
        r29 = 100 * sum(agg(a, cur[a], b, cur[b]) for b in P if b != a) / 7
        ilo, ihi = lo + 1, hi - 1
        if ilo <= r28 <= ihi and ilo <= r29 <= ihi: continue
        alt_s, ust_s = max(ilo - r28, ilo - r29), min(ihi - r28, ihi - r29)  # izinli puan kayması aralığı
        dp = 0.0 if alt_s <= 0 <= ust_s else (alt_s if alt_s > 0 else ust_s)
        if alt_s > ust_s:  # kesişim yok: yalnız gerçek ihlali (kenar payı değil) gider
            dp = (lo - min(r28, r29)) if min(r28, r29) < lo else (hi - max(r28, r29)) if max(r28, r29) > hi else 0.0
            rapor['cozulemeyen'].append(f'L{L} rol {a} R28 {round(r28,1)} R29 {round(r29,1)} aralık {lo}-{hi}')
        if dp == 0: continue
        dy = SIGC * dp / 100 / 0.40 * 8 / 7  # ortalama hücre eğimi φ(0)≈0,40; rakip tarafı da aynı farkı görür (7/8 düzeltmesi)
        i = P.index(a)
        for r in (0, 1): row[r][i] = round(max(-0.6, min(0.6, row[r][i] + dy)), 3)
        rapor['y'].append(f'L{L} {a} R28 {round(r28,1)} R29 {round(r29,1)} aralık {lo}-{hi} → Δ{round(dp,1)} puan, y +{round(dy,3)}')
    s = s[:m_.start(1)] + json.dumps(row, separators=(',', ':')) + s[m_.end(1):]
open(out, 'w').write(s)
print(f"X {len(rapor['X'])} · y {len(rapor['y'])} · çözülemeyen {len(rapor['cozulemeyen'])}")
if rap_yolu: json.dump(rapor, open(rap_yolu, 'w'), ensure_ascii=False, indent=1)
