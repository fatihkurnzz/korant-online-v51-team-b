#!/usr/bin/env python3
# Köz katkı payı ayarı: koz_olc.mjs ham satırlarından (D, H, A, M, C, acts, eff, bHp) katki.js kozPay'in aynısını hesaplar,
# eski kuralın (boss hasarı >= %50) Köz oranıyla karşılaştırır. Ağırlıklandırma: Sv 30/50/65 eşit, eşya dağılımı WEIGHTS.
#   python3 test/pve/koz_ayar.py <ham.jsonl> [ara]     ara: parametre taraması (ayar tohumunda); yoksa yalnız katki.js değerleri
import json, sys, itertools, collections, math

P8 = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran']
WEIGHTS = {'esit': {'standard4': 1/3, 'rare5': 1/3, 'rare7': 1/3}, 'std_rare7': {'standard4': 0.5, 'rare7': 0.5}}
# katki.js KATKI ile aynı tutulmalı (test/birim/katki.mjs denetler). koz2 (son ayar): bonus = bonusCap · x / (x + kap), x = max(0, puan − lo)
K0 = dict(minActs=5, minEff=0.6, minSc=0.03, w=dict(H=1, A=1, M=1, C=1), cap=dict(H=0.1, A=0.1, M=0.1, C=0.05, sup=0.15),
          base=2, bonusCap=131, lo=0.155, kap=2.5)

def pay(r, K):
    B = max(1, r['bHp']); acts = r['acts']; effR = r['eff'] / acts if acts else 0
    d = max(0, r['D']) / B
    sup = min(K['cap']['sup'], sum(min(K['cap'][c], K['w'][c] * max(0, r[c]) / B) for c in 'HAMC'))
    sc = d + sup
    if acts < K['minActs'] or effR < K['minEff'] or not r['D'] > 0 or sc < K['minSc']: return 0, sc
    return K['base'] + math.floor(bonusHam(sc, K) + 0.5), sc  # JS Math.round ile aynı (yarım yukarı)

def bonusHam(sc, K):  # azalan verimli (içbükey) bonus, yuvarlamasız; katki.js kozBonusHam ile aynı işlem sırası
    x = max(0, sc - K['lo'])
    return K['bonusCap'] * x / (x + K['kap'])

def evalK(R, K, show=False):
    g = collections.defaultdict(list)
    for r in R: g[(r['L'], r['gear'], r['path'])].append(r)
    cells = sorted({(r['L'], r['gear']) for r in R})
    out = {'cells': {}, 'tot': {}}
    for (L, gear) in cells:
        rowsN, rowsO = {}, {}
        for p in P8:
            rs = g[(L, gear, p)]
            if not rs: continue
            rowsN[p] = sum(pay(r, K)[0] for r in rs) / len(rs) / 10  # yüzde (Köz/savaş × 100)
            rowsO[p] = 100 * sum(r['old'] for r in rs) / len(rs)
        out['cells'][(L, gear)] = (rowsN, rowsO)
    for wn, W in WEIGHTS.items():
        on = oo = ws = 0
        for (L, gear), (n, o) in out['cells'].items():
            if gear not in W: continue
            w = W[gear] / 3; ws += w
            on += w * sum(n.values()) / len(n); oo += w * sum(o.values()) / len(o)
        out['tot'][wn] = (on / ws if ws else 0, oo / ws if ws else 0)
    out['spreadN'] = max(max(n.values()) - min(n.values()) for n, o in out['cells'].values())
    out['spreadO'] = max(max(o.values()) - min(o.values()) for n, o in out['cells'].values())
    if show:
        for (L, gear), (n, o) in out['cells'].items():
            print(f"Sv{L} {gear:9s} yeni " + ' '.join(f"{p}:{n[p]:5.1f}" for p in P8) + f" | ort {sum(n.values())/8:5.1f} yayılım {max(n.values())-min(n.values()):5.1f}")
            print(f"{'':15s} eski " + ' '.join(f"{p}:{o[p]:5.1f}" for p in P8) + f" | ort {sum(o.values())/8:5.1f} yayılım {max(o.values())-min(o.values()):5.1f}")
        for wn, (a, b) in out['tot'].items(): print(f"toplam ({wn}): yeni {a:.2f} / eski {b:.2f} Köz-%/savaş  oran {a/b if b else float('nan'):.3f}")
        print(f"en büyük hücre içi yayılım: yeni {out['spreadN']:.1f} / eski {out['spreadO']:.1f} puan")
    return out

if __name__ == '__main__':
    R = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
    if len(sys.argv) > 2 and sys.argv[2] == 'ara':
        best = []
        for base, cap_, lo, kap in itertools.product([0, 1, 2, 3], [20, 40, 60, 80], [0.05, 0.1, 0.15, 0.2], [0.25, 0.5, 1.0, 2.0]):
            K = {**K0, 'base': base, 'bonusCap': cap_, 'lo': lo, 'kap': kap}
            o = evalK(R, K); a, b = o['tot']['esit']
            if abs(a / b - 1) <= 0.02: best.append((o['spreadN'], base, cap_, lo, kap, round(a / b, 3), round(o['tot']['std_rare7'][0] / o['tot']['std_rare7'][1], 3)))
        for x in sorted(best)[:25]: print(x)
    else:
        evalK(R, K0, show=True)
