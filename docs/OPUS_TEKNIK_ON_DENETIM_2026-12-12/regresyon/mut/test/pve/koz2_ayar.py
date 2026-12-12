#!/usr/bin/env python3
# Köz katkı sistemi son ayarı (koz2): adil taban + AZALAN VERİMLİ performans bonusu.
#   pay (binde Köz) = taban + round(bonusCap · x / (x + kap)),  x = max(0, puan − lo)   (geçerli katılımda; değilse 0)
# Girdi: koz_olc.mjs hücre satırları (Sv 30/50/65 × Standart +4 / Nadir +5 / Nadir +7 × 8 yol) ve koz_gercek.mjs satırları
# (65 günlük benzetimin GERÇEK eşya dağılımı; katmanlı 'taban.jsonl+yuksek.jsonl'). Pay, ham katkı türlerinden (D H A M C acts eff bHp)
# koz_ayar.pay ile yeniden hesaplanır (katki.js kozPay'in aynısı), yani satırları üreten katki.js sürümünden bağımsızdır.
#   python3 test/pve/koz2_ayar.py ara  <olc1.jsonl,olc2…> '<t1 taban+yuksek>;<t2 taban+yuksek>…'   parametre taraması (ayar tohumları)
#   python3 test/pve/koz2_ayar.py olc  <olc…> '<gercek…>' [base bonusCap lo kap]   a/b/c tabloları (JSON; c: oyuncu düzeyinde önyükleme GA)
import json, sys, os, math, itertools, collections, statistics as S
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from koz_ayar import pay, K0, P8
from koz_karsilastir import oku, topla

import numpy as np
GEARS = ['standard4', 'rare5', 'rare7']

def puan(r, K=K0):
    """koz_ayar.pay ile aynı puan ve geçerlilik (bonus biçiminden bağımsız)"""
    B = max(1, r['bHp']); acts = r['acts']; effR = r['eff'] / acts if acts else 0
    sc = max(0, r['D']) / B + min(K['cap']['sup'], sum(min(K['cap'][c], K['w'][c] * max(0, r[c]) / B) for c in 'HAMC'))
    ok = not (acts < K['minActs'] or effR < K['minEff'] or not r['D'] > 0 or sc < K['minSc'])
    return sc, ok

def payv(sc, ok, K):  # vektörel pay (binde); koz_ayar.pay / katki.js kozPay ile aynı
    x = np.maximum(0, sc - K['lo'])
    return np.where(ok, K['base'] + np.floor(K['bonusCap'] * x / (x + K['kap']) + 0.5), 0)

class Olc:
    def __init__(self, R):
        self.sc, self.ok = map(np.array, zip(*[puan(r) for r in R]))
        self.key = [(r['L'], r['gear'], r['path']) for r in R]
        self.idx = collections.defaultdict(list)
        for i, k in enumerate(self.key): self.idx[k].append(i)
        self.idx = {k: np.array(v) for k, v in self.idx.items()}
        self.levels = sorted({k[0] for k in self.key})

def a_b(O, K):
    pv = payv(O.sc, O.ok, K); A = {}
    for L in O.levels:
        H = {g: {p: pv[O.idx[(L, g, p)]].mean() / 10 for p in P8 if (L, g, p) in O.idx} for g in GEARS}
        okr = {g: min(O.ok[O.idx[(L, g, p)]].mean() for p in P8 if (L, g, p) in O.idx) for g in GEARS}
        m = {g: float(np.mean(list(H[g].values()))) for g in GEARS}
        sp = {g: max(H[g].values()) - min(H[g].values()) for g in GEARS}
        A[L] = dict(ort={g: round(v, 4) for g, v in m.items()}, n7n5=round(m['rare7'] / m['rare5'], 4), s4n5=round(m['standard4'] / m['rare5'], 4),
                    yayilim={g: round(float(v), 4) for g, v in sp.items()}, yayilimGoreli={g: round(float(sp[g] / m[g]), 3) if m[g] else 0 for g in GEARS},
                    gecerli={g: round(float(okr[g]), 3) for g in GEARS}, yol={g: {p: round(float(v), 3) for p, v in H[g].items()} for g in GEARS})
    return A

class Gercek:
    """Gerçek dağılım; birden çok tohum ';' ile (her tohum ayrı 32 oyunculuk benzetim; toplam tohum başına ortalanır).
    Güven aralığı OYUNCU (benzetim yörüngesi) düzeyinde önyüklemeyle: aynı oyuncunun günleri birbirine bağlıdır."""
    def __init__(self, arg):
        self.tohum = arg.split(';'); sc, ok, w, yor = [], [], [], []; self.eskiY = collections.defaultdict(float); self.snap = 0; self.savas = 0
        for ti, a in enumerate(self.tohum):
            for r in oku(a):
                n = len(r['savas']); y = (ti, r['dosya']); self.snap += 1; self.savas += n
                self.eskiY[y] += sum(x['eski'] for x in r['savas']) / n
                for x in r['savas']:
                    a_, b_ = puan(x); sc.append(a_); ok.append(b_); w.append(1 / n); yor.append(y)
        self.Y = sorted(self.eskiY); yi = {y: i for i, y in enumerate(self.Y)}
        self.sc, self.ok, self.w = np.array(sc), np.array(ok), np.array(w); self.yi = np.array([yi[y] for y in yor])
        self.eskiV = np.array([self.eskiY[y] for y in self.Y]); self.eski = self.eskiV.sum() / len(self.tohum)
    def yeniV(self, K):
        return np.bincount(self.yi, weights=payv(self.sc, self.ok, K) * self.w, minlength=len(self.Y)) / 1000
    def oran(self, K):
        return float(self.yeniV(K).sum() / len(self.tohum) / 1000 * 1000 / self.eski) if self.eski else float('nan')
    def ozet(self, K, B=4000):
        yv = self.yeniV(K); rng = np.random.default_rng(11); bs = []
        for _ in range(B):
            i = rng.integers(0, len(self.Y), len(self.Y)); e = self.eskiV[i].sum()
            if e > 0: bs.append(yv[i].sum() / e)
        tohumlar = {}
        for ti, t in enumerate(self.tohum):
            m = np.array([y[0] == ti for y in self.Y]); e, n = self.eskiV[m].sum() * 3, yv[m].sum() * 3
            tohumlar[t.split('/')[-1].split('_')[1] if '_' in t.split('/')[-1] else t] = dict(eski=round(float(e), 2), yeni=round(float(n), 2), oran=round(float(n / e), 3) if e else None)
        pay_ = sorted(float(v) for v in self.eskiV * 3); en = pay_[-3:]
        return dict(tohum=len(self.tohum), oyuncu=len(self.Y), anlik=self.snap, savas=self.savas,
                    eskiOyuncuBasina=round(float(self.eskiV.mean() * 3), 4), yeniOyuncuBasina=round(float(yv.mean() * 3), 4),
                    oran=round(float(yv.sum() / self.eskiV.sum()), 3), oranGA95_oyuncu=[round(float(np.percentile(bs, 2.5)), 3), round(float(np.percentile(bs, 97.5)), 3)],
                    eskiEnBuyuk3Oyuncu=[round(x, 2) for x in en], eskiPayEnBuyukOyuncu=round(en[-1] / max(1e-9, sum(pay_)), 3), tohumlar=tohumlar)

def coz_cap(Gv, K, hedef=1.0):
    """toplam oranını hedefe en yakın getiren tamsayı bonusCap (oran bonusCap'te tekdüze artar)"""
    lo, hi = 0, 4000
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if Gv.oran({**K, 'bonusCap': mid}) < hedef: lo = mid
        else: hi = mid
    return min((lo, hi), key=lambda c: abs(Gv.oran({**K, 'bonusCap': c}) - hedef))

if __name__ == '__main__':
    kip, olc, gercek = sys.argv[1:4]
    R = [json.loads(l) for f in olc.split(',') for l in open(f) if l.strip()]
    O = Olc(R); Gv = Gercek(gercek)
    if kip == 'ara':
        sonuc = []
        for base, lo, kap in itertools.product([1, 2, 3], [round(0.04 + 0.01 * i, 2) for i in range(23)], [0.2, 0.25, 0.3, 0.35, 0.5, 0.75, 1.0, 1.5, 2.5, 5.0]):
            K = {**K0, 'base': base, 'lo': lo, 'kap': kap}
            K['bonusCap'] = coz_cap(Gv, K)
            A = a_b(O, K); r = [A[L]['n7n5'] for L in sorted(A)]
            s = [A[L]['s4n5'] for L in sorted(A)]
            sonuc.append((base, lo, kap, K['bonusCap'], round(Gv.oran(K), 4), r, s, round(max(max(A[L]['yayilim'].values()) for L in A), 2)))
        print('--- hedef içinde (her seviyede 1,15–1,30):')
        for x in sonuc:
            if all(1.15 <= v <= 1.30 for v in x[5]): print(x)
    else:
        K = dict(K0) if len(sys.argv) < 8 else {**K0, 'base': int(sys.argv[4]), 'bonusCap': int(sys.argv[5]), 'lo': float(sys.argv[6]), 'kap': float(sys.argv[7])}
        A = a_b(O, K); T = Gv.ozet(K)
        # (a) önyükleme %95 GA: hücre içi savaşlar yeniden örneklenir (2000)
        rng = np.random.default_rng(7); pv = payv(O.sc, O.ok, K); bs = collections.defaultdict(list)
        for _ in range(2000):
            for L in O.levels:
                m = {g: np.mean([pv[rng.choice(O.idx[(L, g, p)], len(O.idx[(L, g, p)]))].mean() for p in P8]) for g in GEARS}
                bs[L].append((m['rare7'] / m['rare5'], m['standard4'] / m['rare5']))
        for L in O.levels:
            x = np.array(bs[L]); A[L]['n7n5GA95'] = [round(float(np.percentile(x[:, 0], 2.5)), 3), round(float(np.percentile(x[:, 0], 97.5)), 3)]
            A[L]['s4n5GA95'] = [round(float(np.percentile(x[:, 1], 2.5)), 3), round(float(np.percentile(x[:, 1], 97.5)), 3)]
        # eski kural (boss hasarı >= %50 → 1 Köz) aynı hücrelerde, karşılaştırma için
        eskiO = {}
        for L in O.levels:
            m = {g: np.mean([np.mean([R[i]['old'] for i in O.idx[(L, g, p)]]) * 100 for p in P8]) for g in GEARS}
            eskiO[L] = {g: round(float(v), 3) for g, v in m.items()}
        print(json.dumps({'K': {k: K[k] for k in ('base', 'bonusCap', 'lo', 'kap')}, 'N_olc': len(R), 'a_b': {str(L): v for L, v in A.items()}, 'eskiKuralHucre': {str(L): v for L, v in eskiO.items()}, 'c': T}, ensure_ascii=False, indent=1))
