#!/usr/bin/env python3
# Köz: gerçek eşya dağılımı (koz_gercek.mjs satırları) üzerinde eski kural (boss hasarı ≥ %50 → 1 Köz) ile katkı payının
# toplam karşılaştırması. Her anlık görüntünün beklenen değeri o günün savaşlarının ortalamasıdır; toplam = Σ (hafta sonu günü × günlük hak 3).
# Eski kural ikili olduğundan ayrıca "model" kestirimi: anlık görüntünün bd dağılımına normal uydurup P(bd ≥ 0,5). %95 güven aralığı
# anlık görüntüler üzerinden önyükleme (bootstrap, 2000).
#   python3 test/pve/koz_karsilastir.py <satırlar.jsonl> [base bonusCap lo hi]   ara: python3 ... <ayar.jsonl> ara <koz_olc ham.jsonl.gz>
import json, sys, gzip, math, random, statistics as S, collections, itertools, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from koz_ayar import pay, K0, evalK
TRIES = 3
def oku1(f): return [json.loads(l) for l in (gzip.open(f, 'rt') if f.endswith('.gz') else open(f)) if l.strip()]
def oku(arg):
    # arg: 'a.jsonl' ya da katmanlı 'taban1.jsonl,taban2.jsonl+yuksek.jsonl' (yüksek katmandaki anlık görüntünün savaşları tabanın yerine geçer)
    taban, _, yuksek = arg.partition('+')
    g = collections.OrderedDict()
    for f in taban.split(','):
        for r in oku1(f): g.setdefault((r['dosya'], r['day']), {**r, 'savas': []})['savas'] += r['savas']
    if yuksek:
        for r in oku1(yuksek): g[(r['dosya'], r['day'])] = {**r, 'savas': list(r['savas'])}
    return list(g.values())
def phi(x): return 0.5 * (1 + math.erf(x / math.sqrt(2)))
def snap(r, K):
    b = r['savas']; bd = [x['bd'] for x in b]
    m = S.mean(bd); sd = max(S.pstdev(bd), 0.02)
    yeni = S.mean(pay(x, K)[0] for x in b) / 1000
    return dict(path=r['path'], tier=r['tier'], lvl=r['lvl'], eski=S.mean(x['eski'] for x in b), eskiModel=1 - phi((0.5 - m) / sd), yeni=yeni)
def topla(R, K):
    X = [snap(r, K) for r in R]
    tot = lambda xs, k: sum(x[k] for x in xs) * TRIES
    out = {'anlik': len(X), 'savas': sum(len(r['savas']) for r in R), 'eski': round(tot(X, 'eski'), 2), 'eskiModel': round(tot(X, 'eskiModel'), 2), 'yeni': round(tot(X, 'yeni'), 2)}
    out['oran'] = round(out['yeni'] / out['eski'], 3) if out['eski'] else None
    out['oranModel'] = round(out['yeni'] / out['eskiModel'], 3) if out['eskiModel'] else None
    rnd = random.Random(7); bs = []
    for _ in range(2000):
        Y = [X[rnd.randrange(len(X))] for _ in X]; e = tot(Y, 'eski')
        if e: bs.append(tot(Y, 'yeni') / e)
    bs.sort(); out['oranGA95'] = [round(bs[int(.025 * len(bs))], 3), round(bs[int(.975 * len(bs))], 3)]
    yol = collections.defaultdict(list)
    for x in X: yol[x['path']].append(x)
    out['yol'] = {p: {'eski': round(tot(v, 'eski') / len(set((y['tier']) for y in v)), 2), 'yeni': round(tot(v, 'yeni') / len(set((y['tier']) for y in v)), 2),
                      'yeniSavasBasinaYuzde': round(100 * S.mean(y['yeni'] for y in v), 2), 'eskiSavasBasinaYuzde': round(100 * S.mean(y['eski'] for y in v), 2)} for p, v in sorted(yol.items())}
    ys = [v['yeniSavasBasinaYuzde'] for v in out['yol'].values()]; es = [v['eskiSavasBasinaYuzde'] for v in out['yol'].values()]
    out['yolYayilimiYeni'] = round(max(ys) - min(ys), 2); out['yolYayilimiEski'] = round(max(es) - min(es), 2)
    return out
if __name__ == '__main__':
    a = sys.argv[1:]; R = oku(a[0])
    if len(a) > 1 and a[1] == 'ara':
        O = oku1(a[2]); best = []
        for base, cap_, lo, hi in itertools.product([0, 5, 10, 15, 20], [100, 150, 200, 250, 300, 400], [0.2, 0.25, 0.3, 0.35, 0.4, 0.45], [0.6, 0.7, 0.8, 0.9, 1.0]):
            if hi <= lo: continue
            K = {**K0, 'base': base, 'bonusCap': cap_, 'lo': lo, 'hi': hi}
            t = topla(R, K)
            if t['oran'] and abs(t['oran'] - 1) <= 0.02:
                o = evalK(O, K); best.append((o['spreadN'], abs(t['oranModel'] - 1), base, cap_, lo, hi, t['oran'], t['oranModel'], t['yolYayilimiYeni']))
        for x in sorted(best)[:30]: print(x)
    else:
        K = dict(K0) if len(a) < 5 else {**K0, 'base': int(a[1]), 'bonusCap': int(a[2]), 'lo': float(a[3]), 'hi': float(a[4])}
        print(json.dumps({'K': {k: K[k] for k in ('base', 'bonusCap', 'lo', 'hi')}, **topla(R, K)}, ensure_ascii=False, indent=1))
