# XP A/B özeti: kol (ofc var/yok) × rota × kademe: n, ulaşamayan, ortalama first65, medyan, P10/P90, Δ (yok − var, eşli tohum/yol), bant durumu, sandık XP payı
import json, glob, sys, statistics as S, collections
D = sys.argv[1]; HEDEF = [40, 36, 32, 28]; AD = ['Normal', 'Bronz', 'Gümüş', 'Platin']
rows = {}
for f in glob.glob(D + '/k_o*_*.json'):
    d = json.load(open(f)); o = f.split('/')[-1].split('_')[1]
    for r in d['rows']:
        xp_t = sum(max(0, v.get('xp', 0)) for v in r['ledger'].values()) or 1
        rows[(o, d['rota'], r['path'], r['tier'], d['seedOffset'])] = dict(f65=r['first65'], ofc_lvl=r['ledger'].get('offline_chest', {}).get('lvl', 0), ofc_tas=r['ledger'].get('offline_chest', {}).get('stone0', 0), ofc_akce=r['ledger'].get('offline_chest', {}).get('akce', 0), days=len(r['days']))
def pct(v, q): v = sorted(v); k = (len(v) - 1) * q; f = int(k); c = min(f + 1, len(v) - 1); return v[f] + (v[c] - v[f]) * (k - f)
out = {'kademe': [], 'yol': [], 'eksik': []}
for rota in ['aktif', 'k4x4']:
    for t in range(4):
        rec = {}
        for o in ['o0', 'o1']:
            v = [x['f65'] for k, x in rows.items() if k[0] == o and k[1] == rota and k[3] == t and x['f65']]; miss = sum(1 for k, x in rows.items() if k[0] == o and k[1] == rota and k[3] == t and not x['f65'])
            rec[o] = dict(n=len(v), ulasmayan=miss, ort=round(S.mean(v), 2) if v else None, medyan=pct(v, .5) if v else None, P10=round(pct(v, .1), 1) if v else None, P90=round(pct(v, .9), 1) if v else None)
        es = [rows[('o1',) + k[1:]]['f65'] - x['f65'] for k, x in rows.items() if k[0] == 'o0' and k[1] == rota and k[3] == t and ('o1',) + k[1:] in rows and x['f65'] and rows[('o1',) + k[1:]]['f65']]
        ofc = [x['ofc_akce'] for k, x in rows.items() if k[0] == 'o0' and k[1] == rota and k[3] == t]
        h = HEDEF[t]; b = rec['o1']['ort']
        out['kademe'].append(dict(rota=rota, kademe=AD[t], hedef=h, var=rec['o0'], yok=rec['o1'], delta_ort=round(S.mean(es), 2) if es else None, delta_min=min(es) if es else None, delta_max=max(es) if es else None, n_es=len(es),
                                  sandik_akce_ort=round(S.mean(ofc)) if ofc else None, sandik_seviye_ort=round(S.mean([x['ofc_lvl'] for k, x in rows.items() if k[0] == 'o0' and k[1] == rota and k[3] == t]), 2), var_bant='İÇİNDE' if rec['o0']['ort'] and abs(rec['o0']['ort'] - h) <= 1 else 'DIŞINDA', yok_bant='İÇİNDE' if b and abs(b - h) <= 1 else 'DIŞINDA'))
    for p in sorted({k[2] for k in rows}):
        out['yol'].append(dict(rota=rota, yol=p, **{f'{AD[t]}_var': round(S.mean([x['f65'] for k, x in rows.items() if k[:4] == ('o0', rota, p, t) and x['f65']] or [0]), 2) for t in range(4)}, **{f'{AD[t]}_yok': round(S.mean([x['f65'] for k, x in rows.items() if k[:4] == ('o1', rota, p, t) and x['f65']] or [0]), 2) for t in range(4)}))
out['toplam_kosu'] = len(rows)
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
print('rota kademe hedef | var: ort (n,ulaşmayan) bant | yok: ort (n,ulaşmayan) bant | Δort [min..max] | sandık XP ort')
for x in out['kademe']: print(x['rota'], x['kademe'], x['hedef'], '|', x['var']['ort'], (x['var']['n'], x['var']['ulasmayan']), x['var_bant'], '|', x['yok']['ort'], (x['yok']['n'], x['yok']['ulasmayan']), x['yok_bant'], '|', x['delta_ort'], [x['delta_min'], x['delta_max']], '|', x['sandik_akce_ort'], x['sandik_seviye_ort'])
print('toplam', len(rows))
