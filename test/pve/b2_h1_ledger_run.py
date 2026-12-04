#!/usr/bin/env python3
"""Run or resume the H1 ledger profiles and the independent-of-drop Normal route."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import fcntl
import itertools
import json
import os
from pathlib import Path
import subprocess
import tempfile

from b2_ekonomi import HERE, ROOT, save, sha

LEDGER_SEED = 991300001
ROUTE_SEEDS = tuple(1431000001 + 2000000 * i for i in range(16))


def run(output, humans, identity, job):
    label, server, tier, days, seed, swapped = job
    checkpoint = output / f'{label}.proof.json'
    if checkpoint.exists():
        proof = json.loads(checkpoint.read_text())
        assert proof['identity'] == identity and proof['job'] == list(job)
        assert all(sha(output / file) == digest for file, digest in proof['files'].items())
        print(f'{label}: doğrulanan kayıt noktası', flush=True)
        return True

    attempt = Path(tempfile.mkdtemp(prefix=f'{label}-', dir=output))
    ledger, receipt, stderr = (attempt / f'{label}.{ext}' for ext in ('jsonl','receipt.json','stderr'))
    command = ['node','test/pve/EKONOMI_65.mjs','oyun-son']
    settings = {'H1_HUMANS': str(humans), 'H1_SERVER':server, 'H1_LEDGER':str(ledger),
                'H1_ROUTE_ONLY':str(int(label.startswith('route-'))),
                'PATHS':'sur','TIERS':str(tier),'DAYS':str(days),'POLICY_CAP':'70',
                'SEED_OFFSET':str(seed),'SWAP_FACTION':str(swapped),'TZ':'UTC','LC_ALL':'C.UTF-8'}
    with receipt.open('wb') as out, stderr.open('wb') as err:
        rc = subprocess.run(command, cwd=ROOT, env={**os.environ, **settings}, stdout=out, stderr=err).returncode
    execution = attempt / f'{label}.execution.json'
    save(execution, {'command':command,'settings':settings,'exit':rc})
    print(f'{label}: rc={rc}', flush=True)
    if rc:
        return False
    with ledger.open() as raw:
        assert [json.loads(line)['day'] for line in raw] == list(range(1,days+1))
    for file in (ledger,receipt,stderr,execution):
        file.replace(output / file.name)
    attempt.rmdir()
    save(checkpoint, {'identity':identity,'job':job,
                      'files':{f.name:sha(output/f.name) for f in (ledger,receipt,stderr,execution)}})
    return True


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('humans', type=Path)
    parser.add_argument('--jobs', type=int, default=3)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--route-only', action='store_true')
    mode.add_argument('--profiles-only', action='store_true')
    args = parser.parse_args()
    output, humans = args.output.resolve(), args.humans.resolve()
    output.mkdir(parents=True,exist_ok=True)
    profiles = [(f'{s}-{t}',s,t,365,LEDGER_SEED,0)
                for s,t in itertools.product(('low','middle','high'),range(4))]
    routes = [(f'route-{seed}','low',0,65,seed,i%2) for i,seed in enumerate(ROUTE_SEEDS)]
    source = [*ROOT.joinpath('oyun-son/shared').glob('*.js'),
              HERE/'EKONOMI_65.mjs', HERE/'b2_h1_ledger.mjs', Path(__file__).resolve()]
    jobs = routes if args.route_only else profiles if args.profiles_only else profiles+routes
    manifest = {'jobs':[list(job) for job in jobs],
                'human_pool_sha256':sha(humans),
                'node':subprocess.check_output(['node','--version'],text=True).strip(),
                'inputs':{str(p.relative_to(ROOT)):sha(p) for p in sorted(source)}}
    record = output/'manifest.json'
    with (output/'run.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if record.exists() and json.loads(record.read_text()) != manifest:
            parser.error('Girdiler değişti. Farklı bir çıktı dizini kullan.')
        save(record,manifest)
        identity = sha(record)
        with ThreadPoolExecutor(max_workers=args.jobs) as pool:
            passed = list(pool.map(lambda job:run(output,humans,identity,job), jobs))
    return int(not all(passed))


if __name__ == '__main__':
    raise SystemExit(main())
