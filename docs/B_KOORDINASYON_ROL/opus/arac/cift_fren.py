#!/usr/bin/env python3
"""B2-01 (Opus) K15: KURULUM × RAKİP UZMANLIĞI freni (MEYDAN_KURULUM.K[L].z) için R29 ölçüm döngüsü güncellemesi.

Kullanım: python3 -I cift_fren.py <girdi_tablo.mjs> <olcum_dizini> <cikti_tablo.mjs> [rapor.json]
  olcum_dizini: tools/denge/meydan_kalibre.mjs OLCUM=1 çıktıları (L12.json … L65.json; dondurulmuş 0c24d83 koşucusu).

Kural (yalnız aşağı, tavanlı):
  * Seçili meta kurulumlar arasında katman başına eşleşme skoru s (a = PAIRS sırasında önceki uzmanlık).
  * s > HI: baskın a; a'nın seçili profili olağan değilse z[pf(a)][katman][a*8+b] += SIG·(probit(HEDEF_HI) − probit(s)).
    s < LO: baskın b; aynı kural z[pf(b)][katman][b*8+a].
  * Baskın taraf olağan (default) kurulumdaysa o frenlenmez (R28 değişmez). Zayıf taraf olağan dışıysa onun o rakibe karşı freni geri
    alınır (z artar, ≤ +CAP); motor toplam freni min(0, ·) ile sınırladığı için hiçbir kurulum frensiz hâlinden güçlü olmaz
    (Rehber: "zayıf kurulumlar güçlendirilmez"). İki taraf da olağansa → raporda 'olagan_baskin'.
  * |adım| ≤ ADIM_MAX; −CAP ≤ z ≤ +CAP (motor toplam freni [−cap, 0] aralığında tutar).
"""
import json, math, re, sys
from statistics import NormalDist

P = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran']
PF = {'alt': 0, 'offense': 1}
ST = {'standard4': 0, 'rare7': 1}
HI, LO, HEDEF_HI, HEDEF_LO = 0.70, 0.30, 0.65, 0.35
SIG, ADIM_MAX, CAP = float(__import__("os").environ.get("CF_SIG", 0.10)), float(__import__("os").environ.get("CF_ADIM", 0.12)), 0.2  # tur 1–2: 0,06 / 0,08
nd = NormalDist()
probit = lambda p: nd.inv_cdf(min(0.97, max(0.03, p)))

src, olc, out = sys.argv[1], sys.argv[2], sys.argv[3]
rapor_yolu = sys.argv[4] if len(sys.argv) > 4 else None
s = open(src).read()
a0 = s.index('export const MEYDAN_KURULUM = { K: {')
rapor = {'guncellenen': [], 'olagan_baskin': [], 'sert_once': 0}
for L in range(12, 66):
    d = json.load(open(f'{olc}/L{L}.json'))
    sec = d['secimler'][str(L)]
    acc = {}
    for r in d['rows']:
        k = (r['stratum'], r['a'], r['b'])
        v = 1 if r['actual'] == 'a' else 0.5 if r['actual'] == 'D' else 0
        w, n = acc.get(k, (0, 0)); acc[k] = (w + v, n + 1)
    m = re.compile(r'\n  %d: (\{.*?\}),?\n' % L).search(s, a0)
    row = json.loads(m.group(1))
    z = row.get('z') or [[[0.0] * 64 for _ in range(2)] for _ in range(2)]
    for (st, a, b), (w, n) in acc.items():
        sc = w / n
        if LO <= sc <= HI:
            continue
        rapor['sert_once'] += sc < 0.25 or sc > 0.75
        dom, oth, hedef = (a, b, HEDEF_HI) if sc > HI else (b, a, HEDEF_HI)
        sd = sc if sc > HI else 1 - sc
        pf = sec[dom]
        if pf not in PF:
            pw = sec[oth]
            if pw in PF:  # zayıf taraf olağan dışı: o rakibe karşı frenini geri al (z > 0; motor toplamı ≤ 0 tutar → güçlendirme yok)
                idx = P.index(oth) * 8 + P.index(dom)
                step = min(ADIM_MAX, SIG * (probit(sd) - probit(hedef)))
                old = z[PF[pw]][ST[st]][idx]
                z[PF[pw]][ST[st]][idx] = round(min(CAP, old + step), 3)
                rapor['guncellenen'].append(f'L{L} {st} {oth}:{pw}<{dom}:{pf} {round(100 * sd, 1)} z {old}->{z[PF[pw]][ST[st]][idx]} (fren geri)')
            else:
                rapor['olagan_baskin'].append(f'L{L} {st} {dom}:{pf} > {oth}:{pw} {round(100 * sd, 1)}')
            continue
        idx = P.index(dom) * 8 + P.index(oth)
        step = max(-ADIM_MAX, SIG * (probit(hedef) - probit(sd)))
        old = z[PF[pf]][ST[st]][idx]
        z[PF[pf]][ST[st]][idx] = round(max(-CAP, min(CAP, old + step)), 3)
        rapor['guncellenen'].append(f'L{L} {st} {dom}:{pf}>{oth} {round(100 * sd, 1)} z {old}->{z[PF[pf]][ST[st]][idx]}')
    row['z'] = z
    s = s[:m.start(1)] + json.dumps(row, separators=(',', ':')) + s[m.end(1):]
open(out, 'w').write(s)
print(f"sert(önce) {rapor['sert_once']} · güncellenen {len(rapor['guncellenen'])} · olağan baskın {len(rapor['olagan_baskin'])}")
if rapor_yolu:
    json.dump(rapor, open(rapor_yolu, 'w'), ensure_ascii=False, indent=1)
