#!/usr/bin/env python3
"""Verify legal source/spend/balance ledgers over the three H1 horizons."""
import argparse
from collections import Counter
import itertools
import json
from pathlib import Path
from b2_h1_ledger_run import ROUTE_SEEDS


SOURCE_NAMES = ('personal','raid_mail','monthly','akin','depth','nobet','drops')
SCENARIOS = ('low','middle','high')
HORIZONS = (65,180,365)


def read_rows(raw):
    with raw.open() as source:
        return [json.loads(line) for line in source]


def analyze(raw, scenario, tier, horizons=HORIZONS):
    if not __debug__:
        raise RuntimeError('Defter doğrulaması Python -O altında çalıştırılamaz')
    daily = read_rows(raw)
    assert [r['day'] for r in daily] == list(range(1,max(horizons)+1))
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
                    assert (event['barrier'],event['count']) in ((1,2),(2,2),(3,7))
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
    for h in horizons:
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


def route_attempts(daily):
    """Track actual event order; a same-day spend before Akın must count."""
    attempts, spent = [], 0
    for row in daily:
        for event in row['events']:
            if event['source'] == 'anvil':
                count = event['spent']['ember']
                if type(count) is not int or count < 0:
                    raise ValueError('Geçersiz Köz harcaması')
                spent += count
            elif event['source'] == 'akin_attempt':
                attempts.append({**event, 'day': row['day'], 'prior_ember_spend': spent})
        if spent != row['spent']['ember']:
            raise ValueError('Köz harcaması olay sırasıyla uyuşmuyor')
    return attempts


def normal_route(directory):
    routes=[]
    for i,seed in enumerate(ROUTE_SEEDS):
        stem=directory/f'route-{seed}'
        raw=stem.with_suffix('.jsonl')
        summary,first=analyze(raw,'low',0,(65,))
        receipt=json.loads(stem.with_suffix('.receipt.json').read_bytes())
        assert len(receipt['rows'])==1 and receipt['rows'][0]['paid']==0
        assert receipt['rows'][0]['bronzeDays']==0 and receipt['seedOffset']==seed
        race='ocak' if i%2 else 'sancak'
        daily=read_rows(raw)
        assert all(row['seed']==seed and row['race']==race and row['path']=='sur' for row in daily)
        attempts=route_attempts(daily)
        assert all(a['level']>=50 and a['day']%3==0 for a in attempts)
        successes=[a for a in attempts if a['score']>=500]
        end=summary[65]
        assert len(successes)==end['sources']['akin']
        assert not end['sources']['nobet'] and not end['sources']['raid_mail']
        assert end['personal_collected_exact']==0
        assert not any(event['source']=='raid_week' for row in daily for event in row['events'])
        routes.append({'seed':seed,'faction':race,'first_any':first,
                       'first_akin':successes[0] if successes else None,
                       'attempts':len(attempts),'akin_embers':len(successes),
                       'drop_embers':end['sources']['drops'],
                       'balance':end['balance'],'spendable_received':sum(end['sources'].values())})
    n=len(routes)
    successes=sum(r['akin_embers']>=1 for r in routes)
    unassisted=sum(r['first_akin'] is not None and r['first_akin']['prior_ember_spend']==0 for r in routes)
    return {'observed':n,'received_one_any':sum(r['spendable_received']>=1 for r in routes),
            'received_one_from_akin_alone':successes,
            'received_one_from_akin_before_any_ember_spend':unassisted,
            'held_one_at_day_65':sum(r['balance']>=1 for r in routes),
            'gate':n>1 and unassisted==n,'rows':routes}


def main():
    if not __debug__:
        raise RuntimeError('Defter doğrulaması Python -O altında çalıştırılamaz')
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('directory',type=Path)
    p.add_argument('--routes',type=Path,help='Normal rota için ayrı kayıt dizini')
    p.add_argument('--partial',action='store_true')
    args=p.parse_args()
    out={}
    for scenario,tier in itertools.product(SCENARIOS,range(4)):
        key=f'{scenario}-{tier}'
        raw=args.directory/(key+'.jsonl')
        if not raw.is_file() and args.partial:
            continue
        summary,_=analyze(raw,scenario,tier)
        out[key]=summary
    route_directory=args.routes or args.directory
    route_complete=all((route_directory/f'route-{seed}.jsonl').is_file() for seed in ROUTE_SEEDS)
    if not route_complete and not args.partial:
        p.error('Normal rota kayıtları eksik.')
    route=normal_route(route_directory) if route_complete else None
    zero={}
    for scenario in SCENARIOS:
        for h in HORIZONS:
            for kind,tiers in {'normal':[0],'premium':[1,2,3]}.items():
                rows=[out[f'{scenario}-{t}'][h] for t in tiers if f'{scenario}-{t}' in out]
                zero[f'{scenario}/{kind}/{h}']={'zero':sum(x['first_spendable_day'] is None for x in rows),
                                               'observed':len(rows)}
    print(json.dumps({'horizons':HORIZONS,'scenarios':out,'zero_received':zero,
                      'normal_route':route,'complete':len(out)==12 and route_complete,
                      'gate3':len(out)==12 and bool(route and route['gate'])},indent=2))


if __name__=='__main__':
    main()
