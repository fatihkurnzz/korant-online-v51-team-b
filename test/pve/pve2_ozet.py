# pve2 doğrulama özetleyici: /tmp/pve2/dog gibi bir dizindeki önce/sonra çıktılarından rapor tabloları üretir.
#   python3 test/pve/pve2_ozet.py <dizin>
import json, sys, os, glob, statistics as st, subprocess
D = sys.argv[1]; P8 = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran']
def J(n):
    p = os.path.join(D, n); return json.load(open(p)) if os.path.exists(p) else None
def tab(sys_, key, fmt=lambda r, k: f"{r[k]:.0f}", extra=None):
    a, b = J(f'{sys_}_once.json'), J(f'{sys_}_sonra.json')
    if not a or not b: print(f'## {sys_}: yok'); return
    print(f'## {sys_} ({key}; önce→sonra; OFF {b["OFF"]}, N {b["N"]})')
    ca = sum(r['capped'] for r in a['rows']); cb = sum(r['capped'] for r in b['rows'])
    print(f'tur sınırı: {ca} → {cb} / {len(b["rows"]) * b["N"]} savaş')
    ia = {(r['L'], r['gear'], r.get('sub', ''), r['path']): r for r in a['rows']}
    groups = {}
    for r in b['rows']: groups.setdefault((r['L'], r['gear'], r.get('sub', '')), []).append(r)
    print('| Sv | eşya | ' + ' | '.join(P8) + ' |'); print('|' + '---|' * 10)
    for g, rs in groups.items():
        m = {r['path']: r for r in rs}
        print(f'| {g[0]} | {g[1]}{(" " + str(g[2])) if g[2] != "" else ""} | ' + ' | '.join(f"{fmt(ia[(g[0], g[1], g[2], p)], key)}→{fmt(m[p], key)}" for p in P8 if p in m) + ' |')
tab('akin', 'score'); tab('akin', 'ember', lambda r, k: f"{100 * r[k]:.0f}")
tab('siege', 'score'); tab('siege', 'win')
tab('banner', 'win'); tab('anit', 'win')
# grup rol
a, b = J('grup_once.json'), J('grup_sonra.json')
if a and b:
    print(f'## grup rol (OFF {b["OFF"]}, N {b["N"]} çift)')
    print('| mod | Sv | çift | q | rol önce | rol sonra [%95] | taraf sonra |'); print('|---|---|---|---|---|---|---|')
    for x, y in zip(a['rows'], b['rows']):
        print(f"| {x['mode']} | {x['level']} | {x['path']}/{x['opponent']} | {x['q']} | {x['role_pct']} | {y['role_pct']} [{y['role_ci_lo']}–{y['role_ci_hi']}] | {y['side_pct']} |")
    for t, R in [('önce', a['rows']), ('sonra', b['rows'])]:
        pr = [r for r in R if r['path'] == 'otaci']; npr = [r for r in R if r['path'] != 'otaci']
        print(f"{t}: rol hedefte {sum(45 <= r['role_pct'] <= 55 for r in R)}/{len(R)}; rol CI 50'yi içeren {sum(r['role_ci_lo'] <= 50 <= r['role_ci_hi'] for r in R)}/{len(R)}; rahip çifti ort {st.mean(r['role_pct'] for r in pr):.1f} (min {min(r['role_pct'] for r in pr)}, maks {max(r['role_pct'] for r in pr)}); öbür çiftler ort |rol−50| {st.mean(abs(r['role_pct'] - 50) for r in npr):.1f}; taraf ort {st.mean(r['side_pct'] for r in R):.1f}, taraf CI 50'yi içeren {sum(r['side_ci_lo'] <= 50 <= r['side_ci_hi'] for r in R)}/{len(R)}")
# nobet
for n in ['nobet55', 'nobet38']:
    for t in ['once', 'sonra']:
        p = os.path.join(D, f'{n}_{t}.json')
        if os.path.exists(p):
            print(f'## {n} {t} (sınıf ölçütü)'); print(subprocess.run(['python3', os.path.join(os.path.dirname(__file__), 'nobet_sinif.py'), p, '15', os.path.join(D, f'{n}_{t}_sinif.json')], capture_output=True, text=True).stdout)
            d = json.load(open(p)); c = d['cells']; print(f"çift ölçütü (eski): |fark|<=10 {sum(x['within_10'] for x in c)}/{len(c)}")
for t in ['once', 'sonra']:
    p = os.path.join(D, f'coop_{t}.json')
    if os.path.exists(p):
        d = json.load(open(p)); print(f'## coop {t}'); print(json.dumps(d.get('cells', d.get('rows', ''))[:40])[:3000])
# F
for s in ['worm', 'yemin', 'destan']:
    a, b = J(f'f_{s}_once.json'), J(f'f_{s}_sonra.json')
    if not a or not b: continue
    print(f'## {s} (zafer %, önce→sonra; OFF {b["OFF"]}, N {b["N"]}); tur sınırı {sum(r["capped"] for r in a["rows"])} → {sum(r["capped"] for r in b["rows"])}')
    ia = {(r['L'], r['gear'], r.get('sub', ''), r['who']): r for r in a['rows']}; groups = {}
    for r in b['rows']: groups.setdefault((r['L'], r['gear'], r.get('sub', '')), []).append(r)
    for g, rs in groups.items():
        ws = [r['win'] for r in rs]; wa = [ia[(g[0], g[1], g[2], r['who'])]['win'] for r in rs]
        print(f"{s} Sv{g[0]} {g[1]} {g[2]}: " + ' '.join(f"{r['who']}:{ia[(g[0], g[1], g[2], r['who'])]['win']:.0f}→{r['win']:.0f}" for r in rs) + f"  | yayılım {max(wa) - min(wa):.0f}→{max(ws) - min(ws):.0f}")
# yan etki (dokunulmayan sistemler)
Y = os.path.join(D, 'yan')
if os.path.isdir(Y):
    print('## yan etki: dokunulmayan sistemler (önce/sonra aynı tohum)')
    for f in sorted(glob.glob(os.path.join(Y, '*_once.json'))):
        s = os.path.basename(f)[:-10]; g = f.replace('_once', '_sonra')
        if not os.path.exists(g): print(s, 'sonra yok'); continue
        a, b = json.load(open(f)), json.load(open(g))
        ra, rb = a.get('rows', a), b.get('rows', b)
        same = json.dumps(ra, sort_keys=True) == json.dumps(rb, sort_keys=True)
        print(f"{s}: {len(ra) if isinstance(ra, list) else '-'} satır, {a.get('battles', '-')} savaş → {'ÖZDEŞ' if same else 'FARKLI'}")
for s in ['baskin_dusuk', 'clanboss_dusuk']:
    a, b = J(f'{s}_once.json'), J(f'{s}_sonra.json')
    if not a or not b: continue
    print(f'## {s} (hasar payı / 8 yol ortalaması; aynı mı: {json.dumps(a["rows"]) == json.dumps(b["rows"])})')
    groups = {}
    for r in b['rows']: groups.setdefault((r['L'], r['gear'], r.get('sub', '')), []).append(r)
    for g, rs in groups.items():
        m = st.mean(r['bossDamage'] for r in rs)
        print(f"Sv{g[0]} {g[1]} {g[2]}: ort {m:.3f} | " + ' '.join(f"{r['path']}:{r['bossDamage'] / m:.2f}" for r in rs) + (f" | Köz% " + ' '.join(f"{100 * r.get('ember', 0):.0f}" for r in rs) if 'ember' in rs[0] else ''))
# XP
rows = {}
for f in glob.glob(os.path.join(D, 'xp_*_*.json')):
    t = 'once' if f.endswith('_once.json') else 'sonra'
    try: d = json.load(open(f))
    except Exception: continue
    for r in d['rows']: rows[(t, r['path'], r['tier'])] = r['first65']
if rows:
    print('## 65. seviyeye gün (önce → sonra)')
    for tier in range(4):
        a = [rows.get(('once', p, tier)) for p in P8]; b = [rows.get(('sonra', p, tier)) for p in P8]
        print(f"kademe {tier}: " + ' '.join(f"{p}:{x}→{y}" for p, x, y in zip(P8, a, b)) + (f" | ort {st.mean([x for x in a if x]):.1f} → {st.mean([y for y in b if y]):.1f}" if all(a) and all(b) else ''))
