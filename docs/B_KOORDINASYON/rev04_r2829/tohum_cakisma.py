"""REV04 R28/R29 açık tohum çakışma denetimi. Kullanım: tohum_cakisma.py <repo> <batu_tohum.json> <v4_tohum.json> <rev04_rez.json> <aday.json>
aday.json: [{"ad":..,"r28":..,"r29":..,"N":..,"NT":..,"levels":[..]}]"""
import json, sys
from pathlib import Path
repo = Path(sys.argv[1]); sys.path.insert(0, str(repo/'tools/kabul'))
import holdout_on_kontrol as H
iv = []  # (kaynak, bas, son)
for p in ['test/denge/TOHUM_KAYDI.json', 'docs/B_KOORDINASYON/kanit_fable2/TOHUM_KAYDI.json']:
    for k in json.loads((repo/p).read_text())['kayitlar']:
        adet = k.get('adet', 1); adim = k.get('adim', 0)
        for i in range(adet):
            pr = k['protokol']
            # Bilinmeyen tür: muhafazakâr r29 korumalı aralıkları; 'ozel' karma kafes yalnız taban; 'imza' savaşsız
            rng = H.KAYIT_ARALIK.get(pr) or ([(0, 2)] if pr == 'ozel' else [] if pr == 'imza' else H.KAYIT_ARALIK['r29'])
            for a, b in rng:
                iv.append((p, k['taban']+i*adim+a, k['taban']+i*adim+b))
b = json.loads(Path(sys.argv[2]).read_text())
for t in b['ekonomi_tohumlari']: iv.append(('batu-h1', t, t+H.EKONOMI_GENISLIK))
iv.append(('batu-baskin', b['baskin_tohumu'], b['baskin_tohumu']+2))
for s in json.loads(Path(sys.argv[3]).read_text())['seeds']:
    for r in s['derived_ranges']: iv.append(('V4:'+s['name'], r[0], r[1]))
for s in json.loads(Path(sys.argv[4]).read_text())['seeds']:
    for r in s['ranges']: iv.append(('REV04rez:'+s['purpose'], r[0], r[1]))
print('bilinen aralik:', len(iv))
def aday(c):
    out = [('R28', c['r28'], c['r28']+2*c['N'])]
    for L in c['levels']:
        s = c['r29']+L*100000
        out += [(f'R29t L{L}', s, s+2*c['NT']), (f'R29o L{L}', s+50000000, s+50000000+2*c['N'])]
    return out
top = 0
for c in json.loads(Path(sys.argv[5]).read_text()):
    a = aday(c); hit = []
    for (e, x, y) in a:
        for (k, p, q) in iv:
            if x < q and p < y and not k.startswith('REV04rez:'+c['ad']): hit.append((e, k, p, q))
    # kendi içi
    srt = sorted(a, key=lambda t: t[1]); ic = [(srt[i], srt[i+1]) for i in range(len(srt)-1) if srt[i][2] > srt[i+1][1]]
    print(c['ad'], 'aralik', len(a), 'cakisma', len(hit), 'ic', len(ic), hit[:5]); top += len(hit)+len(ic)
print('TOPLAM_CAKISMA', top); sys.exit(1 if top else 0)
