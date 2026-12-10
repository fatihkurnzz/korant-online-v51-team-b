"""Hedefli tur A/B: seviye bazında KS1 (tek seviye; makro hariç) ihlalleri + otaci/alaz kritik eşleşmeler. kullanım: karsilastir.py <repo> <dirA> <dirB> <L1,L2,..>"""
import json, sys
sys.path.insert(0, sys.argv[1] + '/test/denge'); import r28_ozet
spec = json.load(open(sys.argv[1] + '/test/denge/KS1_KABUL_TANIMI.json'))
A, B, LV = sys.argv[2], sys.argv[3], [int(x) for x in sys.argv[4].split(',')]
def ozet(d, k, L):
    try: raw = json.load(open(f'{d}/{k}-L{L}.json'))
    except FileNotFoundError: return None
    r = r28_ozet.evaluate_ks1(raw['rows'], spec, incomplete_ok=True)
    ih = [i for i in r['ihlaller'] if i[0] != 'MAKRO']
    lv = r['seviyeler'][str(L)]
    ot = {k2: round(v['skor'], 1) for k2, v in lv['uzmanlik'].items() if k2 in ('otaci', 'alaz', 'nisanci', 'boran')}
    return {'ihlal': ih, 'uz': ot, 'sec': raw.get('secimler', {}).get(str(L), {}).get('standard4', {}).get('otaci')}
top = {'A': 0, 'B': 0}
for k in ('r29', 'r28'):
    for L in LV:
        a, b = ozet(A, k, L), ozet(B, k, L)
        for n, x in (('A', a), ('B', b)):
            if x: top[n] += len(x['ihlal'])
        print(k, L, 'A', a and (len(a['ihlal']), a['uz'], a['sec'], a['ihlal'][:3]), '| B', b and (len(b['ihlal']), b['uz'], b['sec'], b['ihlal'][:3]))
print('TOPLAM seviye ihlali', top)
