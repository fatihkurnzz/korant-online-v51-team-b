#!/usr/bin/env python3
# pve4 yan etki karşılaştırması: olc.mjs / merdiven / olc_f / nobet çıktılarını (aynı tohum, önce ve sonra kök) satır satır karşılaştırır.
#   python3 test/pve/yan_karsilastir.py <dizin>    (dizinde <sistem>_once.json ve <sistem>_sonra.json)
import json, sys, os, glob
D = sys.argv[1]
def rows(d):
    if isinstance(d, dict):
        for k in ('rows', 'out', 'cells', 'results'):
            if k in d and isinstance(d[k], list): return d[k]
    return d if isinstance(d, list) else []
KEY = ('L', 'level', 'gear', 'q', 'path', 'other', 'phase', 'sub', 'who', 'floor', 'mode', 'pair', 'priest', 'role')
for f in sorted(glob.glob(os.path.join(D, '*_once.json'))):
    s = os.path.basename(f)[:-10]; g = os.path.join(D, s + '_sonra.json')
    if not os.path.exists(g): print(f'{s:10s} sonra yok'); continue
    A, B = rows(json.load(open(f))), rows(json.load(open(g)))
    key = lambda r: tuple(str(r.get(k)) for k in KEY)
    bm = {key(r): r for r in B}; same = diff = 0; ex = []
    for r in A:
        q = bm.get(key(r))
        if q is None: continue
        a = {k: v for k, v in r.items() if k not in ('sec', 'root')}; b = {k: v for k, v in q.items() if k not in ('sec', 'root')}
        if json.dumps(a, sort_keys=True) == json.dumps(b, sort_keys=True): same += 1
        else:
            diff += 1
            wk = 'win' if 'win' in r else 'f50' if 'f50' in r else None
            if wk and r.get(wk) != q.get(wk): ex.append(f"{'/'.join(str(r.get(k)) for k in ('L', 'level', 'gear', 'q', 'path', 'sub') if r.get(k) is not None)} {wk} {r.get(wk)}→{q.get(wk)}")
    print(f'{s:10s} satır {len(A)}: aynı {same}, farklı {diff}' + (f'; sonuç farkı {len(ex)}: ' + '; '.join(ex[:12]) + (' …' if len(ex) > 12 else '') if ex else ''))
