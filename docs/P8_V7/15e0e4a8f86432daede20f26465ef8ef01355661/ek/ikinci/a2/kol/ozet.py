# A2-08/09 özetleri: yalnız kayıtlı defter çıktılarından (jsonl) okur; eşik/yargı üretmez.
import json, sys, os, statistics as st, hashlib
OUT = sys.argv[1]; HED = sys.argv[2]
def oku(kol, prof):
    p = os.path.join(OUT, kol, prof + '.jsonl')
    if not os.path.exists(p): return None
    return [json.loads(l) for l in open(p)]
def gun(rows, d): return next(r for r in rows if r['day'] == d)
T0 = None
sonuc = {'A2-08': {}, 'A2-09': {}, 'girdiSha256': {}}
for kol in ['SAT', 'A1', 'A2', 'A3', 'A4', 'PARCALA']:
    for f in sorted(os.listdir(os.path.join(OUT, kol))):
        if f.endswith('.jsonl'): sonuc['girdiSha256'][kol + '/' + f] = hashlib.sha256(open(os.path.join(OUT, kol, f), 'rb').read()).hexdigest()
# A2-08
def raid(rows):
    ev = [e for r in rows for e in r['events'] if e.get('source') == 'raid_week']
    h = [e['human_damage'] for e in ev]
    return {'hafta': len(ev), 'hasarOrt': round(st.mean(h)) if h else 0, 'hasarMaks': max(h) if h else 0, 'barajHafta': sum(1 for e in ev if e.get('barrier', 0) > 0),
            'raidMailKoz365': gun(rows, 365)['source']['raid_mail']}
A08 = {}
for prof in ['low-0', 'low-1', 'low-2', 'low-3']:
    A08[prof] = {k: raid(oku(k if k != 'A0' else 'SAT', prof)) for k in ['A0', 'A1', 'A2', 'A3', 'A4']}
    a0 = A08[prof]['A0']
    A08[prof]['katki'] = {k: {m: a0[m] - A08[prof][k][m] for m in ['hasarOrt', 'hasarMaks', 'barajHafta', 'raidMailKoz365']} for k in ['A1', 'A2', 'A3', 'A4']}
    kk = A08[prof]['katki']; A08[prof]['etkilesim_hasarOrt'] = kk['A4']['hasarOrt'] - (kk['A1']['hasarOrt'] + kk['A2']['hasarOrt'] + kk['A3']['hasarOrt'])
sonuc['A2-08'] = A08
# A2-09
def kesit(rows, d):
    r = gun(rows, d); rc = r['reached']
    arti = max([int(k) for k, v in rc.items() if v <= r['at']] or [0])
    ilk = lambda n: next((x['day'] for x in rows if x['at'] >= rc[str(n)]), None) if str(n) in rc and rc[str(n)] <= r['at'] else None
    return {'akce': r['supply']['akce'], 'tas': r['supply']['stones'], 'koz': r['balance'], 'seviye': r['level'], 'silahArtisiEnAz': arti,
            'ilk7gun': ilk(7), 'ilk10gun': ilk(10), 'orsDeneme': r['spent']['attempts']}
A09 = {}
for prof in [f'{s}-{t}' for s in ['low', 'middle', 'high'] for t in range(4)]:
    sat, par = oku('SAT', prof), oku('PARCALA', prof)
    A09[prof] = {}
    for d in [65, 180, 365]:
        a, b = kesit(sat, d), kesit(par, d)
        A09[prof][d] = {'SAT': a, 'PARCALA': b, 'fark': {k: ([y - x for x, y in zip(a[k], b[k])] if isinstance(a[k], list) else (None if a[k] is None or b[k] is None else b[k] - a[k])) for k in a}}
sonuc['A2-09'] = A09
json.dump(sonuc, open(os.path.join(HED, 'a2_ozet.json'), 'w'), ensure_ascii=False, indent=1)
# markdown
L = ['## A2-08 katkı ayrıştırması (düşük profil, 365 gün, tohum 991300001)', '', '| Profil | Kol | Hasar ort. | Hasar maks. | Baraj haftası | raid_mail Köz (365) | A0−kol hasar ort. |', '|---|---|---:|---:|---:|---:|---:|']
for prof, v in A08.items():
    for k in ['A0', 'A1', 'A2', 'A3', 'A4']:
        x = v[k]; L.append(f"| {prof} | {k} | {x['hasarOrt']} | {x['hasarMaks']} | {x['barajHafta']} | {x['raidMailKoz365']} | {'' if k == 'A0' else v['katki'][k]['hasarOrt']} |")
    L.append(f"| {prof} | etkileşim (A0−A4 − Σtekil) | {v['etkilesim_hasarOrt']} |  |  |  |  |")
L += ['', '## A2-09 Sat ↔ Parçala (fark = PARCALA − SAT)', '', '| Profil | Gün | Akçe fark | Taş fark [K,İ,U] | Köz fark | Seviye fark | Silah artısı SAT→PAR | +7 ilk gün SAT/PAR | +10 ilk gün SAT/PAR | Örs deneme fark |', '|---|---:|---:|---|---:|---:|---|---|---|---:|']
for prof, v in A09.items():
    for d, x in v.items():
        f, a, b = x['fark'], x['SAT'], x['PARCALA']
        L.append(f"| {prof} | {d} | {f['akce']} | {f['tas']} | {f['koz']} | {f['seviye']} | {a['silahArtisiEnAz']}→{b['silahArtisiEnAz']} | {a['ilk7gun']}/{b['ilk7gun']} | {a['ilk10gun']}/{b['ilk10gun']} | {f['orsDeneme']} |")
open(os.path.join(HED, 'a2_tablolar.md'), 'w').write('\n'.join(L) + '\n')
print('\n'.join(L[:30]))
