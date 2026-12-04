#!/usr/bin/env python3
"""Verify legal source/spend/balance ledgers over the three H1 horizons."""
import argparse
from collections import Counter
import itertools
import json
from pathlib import Path


SOURCE_NAMES = ('personal','raid_mail','monthly','akin','depth','nobet','drops')
SCENARIOS = ('low','middle','high')
HORIZONS = (65,180,365)


def read_rows(raw):
    with raw.open() as source:
        return [json.loads(line) for line in source]


def analyze(raw, scenario, tier):
    daily = read_rows(raw)
    assert [r['day'] for r in daily] == list(range(1,366))
    incoming, spent, credited = Counter(), Counter(), 0
    first = None
    for row in daily:
        assert row['scenario']==scenario and row['tier']==tier
        assert set(row['source'])==set(SOURCE_NAMES)
        for event in row['events']:
            if event['source'] in SOURCE_NAMES:
                incoming[event['source']]+=event['count']
                if first is None: first=(row['day'],event)
                if event['source']=='raid_mail':
                    assert event['count'] in (2,7) and event['barrier'] in (2,3)
            if event['source']=='anvil':
                spent.update(event['spent'])
                spent['attempts']+=1
                spent['level_loss']+=(event['result']=='drop')
        assert incoming==Counter(row['source'])
        assert spent['ember']==row['spent']['ember']
        assert spent['stones']==row['spent']['stones']
        assert spent['akce']==row['spent']['akce']
        assert spent['charm']==row['spent']['charms']
        assert spent['attempts']==row['spent']['attempts']
        assert spent['level_loss']==row['spent']['level_loss']
        assert row['balance']==sum(incoming.values())-spent['ember'] and row['balance']>=0
        assert row['personalUnits']//1024000==incoming['personal']
        assert row['fracUnits']==row['personalUnits']%1024000
        assert row['personalUnits']>=credited
        credited=row['personalUnits']
        if scenario=='low':
            assert not row['source']['raid_mail'] and not row['source']['nobet']
            assert not any(e['barrier'] for e in row['events'] if e['source']=='raid_week')
    summary={}
    for h in HORIZONS:
        x=daily[h-1]
        day_by_plus={}
        for plus,ts in sorted(x['reached'].items(),key=lambda k:int(k[0])):
            day_by_plus[plus]=next((r['day'] for r in daily[:h] if any(
                ev['at']==ts and ev['source']=='anvil' and ev['to']==int(plus) for ev in r['events'])),None)
            assert day_by_plus[plus] is not None
        summary[h]={'sources':x['source'],'spend':x['spent'],'balance':x['balance'],
                    'personal_collected_exact':x['personalUnits']/1024000,
                    'personal_banked_exact':x['fracUnits']/1024000,'upgrade_first_days':day_by_plus,
                    'first_spendable_day':first[0] if first and first[0]<=h else None,
                    'features':x['features'],'available':x['supply'],'source_policy':x['rules']}
    return summary,first


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('directory',type=Path)
    p.add_argument('--partial',action='store_true')
    args=p.parse_args()
    out={}
    normal_route=None
    for scenario,tier in itertools.product(SCENARIOS,range(4)):
        key=f'{scenario}-{tier}'
        raw=args.directory/(key+'.jsonl')
        if not raw.is_file() and args.partial:
            continue
        summary,first=analyze(raw,scenario,tier)
        out[key]=summary
        if key=='low-0':
            receipt=json.loads((args.directory/(key+'.receipt.json')).read_bytes())
            assert receipt['rows'][0]['paid']==0
            assert summary[65]['sources']['raid_mail']==0
            assert summary[65]['sources']['nobet']==0
            normal_route={'first':first,'gate':bool(first and first[0]<=65 and first[1]['source']
                                                   not in ('raid_mail','nobet'))}
    zero={}
    for scenario in SCENARIOS:
        for h in HORIZONS:
            for kind,tiers in {'normal':[0],'premium':[1,2,3]}.items():
                rows=[out[f'{scenario}-{t}'][h] for t in tiers if f'{scenario}-{t}' in out]
                zero[f'{scenario}/{kind}/{h}']={'zero':sum(x['first_spendable_day'] is None for x in rows),
                                               'observed':len(rows)}
    print(json.dumps({'horizons':HORIZONS,'scenarios':out,'zero_received':zero,
                      'normal_route':normal_route,'complete':len(out)==12,
                      'gate3':len(out)==12 and bool(normal_route and normal_route['gate'])},indent=2))


if __name__=='__main__':
    main()
