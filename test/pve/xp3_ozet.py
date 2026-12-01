#!/usr/bin/env python3
# XP3 özeti: XP_POLICY/EKONOMI_65 çıktı JSON'larından kademe başına 65. seviye günü (medyan, ortalama, P10, P90, en az/çok),
# yol başına ortalama, bölge girişleri (aşama sayısı 25/50/75/100) ve özellik açılış seviyelerine ulaşma günleri.
#   python3 test/pve/xp3_ozet.py '<glob>' [--cap 70] [--json çıktı.json]
import json, glob, sys, statistics as S, collections
TIER = ['Normal', 'Bronz', 'Gümüş', 'Platin']; HEDEF = [40, 36, 32, 28]
UNL = {25: 'Sv25 (Avcı Seferi, Salon)', 30: 'Sv30 (Derinlik, Mühür, Canlı)', 35: 'Sv35 (Gök Yarığı)', 40: 'Sv40 (Sancak, Kuşatma)', 60: 'Sv60 (Sınav)'}
def pct(v, q):
    v = sorted(v); k = (len(v) - 1) * q; f = int(k); c = min(f + 1, len(v) - 1); return v[f] + (v[c] - v[f]) * (k - f)
def oku(pat, cap=None):
    R = []
    for f in sorted(glob.glob(pat)):
        try: d = json.load(open(f))
        except Exception: continue
        if cap is not None and d.get('policyCap') != cap: continue
        for r in d['rows']:
            ds = r['days']; fz = lambda n: next((x['day'] for x in ds if x['stage'] >= n), None); fl = lambda L: next((x['day'] for x in ds if x['lvl'] >= L), None)
            R.append(dict(seed=d['seedOffset'], cap=d['policyCap'], path=r['path'], tier=r['tier'], f65=r['first65'], zone={z: fz(25 * (z - 1)) for z in (2, 3, 4)}, son=fz(100),
                          lv={L: fl(L) for L in (10, 20, 25, 30, 35, 40, 45, 50, 55, 60)}, fights=r['fights'], wins=r['wins'], bronze=r['bronzeDays'],
                          bronzeFrom=next((x['day'] for x in ds if x['tier'] == 1), None), ledger=r['ledger'], end=r['end'], days=len(ds)))
    return R
def ozet(R):
    out = {'n': len(R), 'kademe': {}, 'yol': {}, 'bolge': {}, 'seviye': {}}
    for t in range(4):
        v = [r['f65'] for r in R if r['tier'] == t and r['f65']]; miss = sum(1 for r in R if r['tier'] == t and not r['f65'])
        if not v: continue
        out['kademe'][TIER[t]] = dict(n=len(v), ulasmayan=miss, medyan=pct(v, .5), ortalama=round(S.mean(v), 2), P10=round(pct(v, .1), 1), P90=round(pct(v, .9), 1), min=min(v), max=max(v), hedef=HEDEF[t], sapma=round(S.mean(v) - HEDEF[t], 2))
    for p in sorted({r['path'] for r in R}):
        out['yol'][p] = {TIER[t]: round(S.mean([r['f65'] for r in R if r['path'] == p and r['tier'] == t and r['f65']] or [0]), 2) for t in range(4)}
        out['yol'][p]['Z4_gunu_Normal'] = round(S.mean([r['zone'][4] for r in R if r['path'] == p and r['tier'] == 0 and r['zone'][4]] or [0]), 1)
    for t in range(4):
        rr = [r for r in R if r['tier'] == t]
        if not rr: continue
        sp = [max(v) - min(v) for v in [[S.mean([r['f65'] for r in rr if r['path'] == p and r['seed'] == s and r['f65']] or [0]) for p in {x['path'] for x in rr}] for s in {x['seed'] for x in rr}]]
        out['kademe'][TIER[t]]['yol_yayilimi_tohum_ici_ort'] = round(S.mean(sp), 2) if sp else None
        m = [S.mean([r['f65'] for r in rr if r['path'] == p and r['f65']]) for p in {x['path'] for x in rr}]
        out['kademe'][TIER[t]]['yol_ortalamalari_yayilimi'] = round(max(m) - min(m), 2)
        out['bolge'][TIER[t]] = {f'Bölge {z}': round(S.mean([r['zone'][z] for r in rr if r['zone'][z]] or [0]), 2) for z in (2, 3, 4)}
        out['bolge'][TIER[t]]['100 aşama'] = round(S.mean([r['son'] for r in rr if r['son']] or [0]), 2)
        out['seviye'][TIER[t]] = {f'Sv{L}': round(S.mean([r['lv'][L] for r in rr if r['lv'][L]] or [0]), 2) for L in (10, 20, 25, 30, 35, 40, 45, 50, 55, 60)}
        bf = [r['bronzeFrom'] for r in rr if r['bronzeFrom']]
        if t == 1 and bf: out['kademe']['Bronz']['bronz_alim_gunu_ort'] = round(S.mean(bf), 2)
    return out
if __name__ == '__main__':
    a = sys.argv[1:]; cap = int(a[a.index('--cap') + 1]) if '--cap' in a else None
    o = ozet(oku(a[0], cap))
    if '--json' in a: json.dump(o, open(a[a.index('--json') + 1], 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(o, ensure_ascii=False, indent=1))
