#!/usr/bin/env python3
# 65 günlük ekonomi özeti (EKONOMI_65 çıktıları): kademe başına akçe / Yakut / taş giriş-çıkış (defter kategorileri), gün sonu bakiye
# eğrisi (enflasyon/kıtlık göstergesi), Bronz'un Yakut'la ilk alım günü ve etkin gün oranı, XP kaynak payları (cxp).
#   python3 test/pve/ekonomi_ozet.py '<glob>' [--json çıktı.json]
import json, glob, sys, statistics as S, collections
TIER = ['Normal', 'Bronz', 'Gümüş', 'Platin']
def main(pat):
    R = collections.defaultdict(list)
    for f in sorted(glob.glob(pat)):
        try: d = json.load(open(f))
        except Exception: continue
        for r in d['rows']: R[r['tier']].append(r)
    out = {}
    for t, rows in sorted(R.items()):
        o = out[TIER[t]] = {'n': len(rows), 'gun': S.mean(len(r['days']) for r in rows)}
        for cur in ('akce', 'yakut', 'stone0', 'stone1', 'stone2', 'ore'):
            gir, cik = collections.Counter(), collections.Counter()
            for r in rows:
                for k, l in r['ledger'].items():
                    v = l.get(cur, 0)
                    if v > 0: gir[k] += v / len(rows)
                    elif v < 0: cik[k] += -v / len(rows)
            G, C = sum(gir.values()), sum(cik.values())
            o[cur] = {'giris': round(G), 'cikis': round(C), 'net': round(G - C), 'cikis_orani': round(C / G, 3) if G else None,
                      'giris_kalem': {k: round(v) for k, v in gir.most_common(8)}, 'cikis_kalem': {k: round(v) for k, v in cik.most_common(8)}}
        for cur in ('akce', 'yakut'):
            o[cur]['bakiye_gun'] = {g: round(S.mean(r['days'][g - 1][cur] for r in rows if len(r['days']) >= g)) for g in (10, 20, 30, 40, 50, 65) if any(len(r['days']) >= g for r in rows)}
        xp = collections.Counter()
        for r in rows:
            for k, l in r['ledger'].items():
                if l.get('cxp', 0) > 0: xp[k] += l['cxp'] / len(rows)
        T = sum(xp.values()) or 1
        o['xp_kaynak_payi'] = {k: round(v / T, 4) for k, v in xp.most_common()}
        o['sv65_gunu'] = round(S.mean([r['first65'] for r in rows if r['first65']] or [0]), 2)
        if t == 1:
            bf = [next((x['day'] for x in r['days'] if x['tier'] == 1), None) for r in rows]
            o['bronz_ilk_gun'] = {'ort': round(S.mean([x for x in bf if x]), 2), 'min': min(x for x in bf if x), 'max': max(x for x in bf if x)}
            o['bronz_etkin_gun_orani'] = round(S.mean(r['bronzeDays'] / len(r['days']) for r in rows), 3)
            o['bronz_yenileme'] = round(S.mean(-r['ledger'].get('premium', {}).get('yakut', 0) / 500 for r in rows), 2)
    return out
if __name__ == '__main__':
    o = main(sys.argv[1])
    if '--json' in sys.argv: json.dump(o, open(sys.argv[sys.argv.index('--json') + 1], 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(o, ensure_ascii=False, indent=1))
