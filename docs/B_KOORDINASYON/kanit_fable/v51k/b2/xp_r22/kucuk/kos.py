import subprocess, sys, os, json, pathlib, itertools
from concurrent.futures import ThreadPoolExecutor
S = pathlib.Path(sys.argv[1]); repo = sys.argv[2]; jobs = int(sys.argv[3]); cands = sys.argv[4].split(',')
out = S / 'sonuc.jsonl'
done = set()
if out.exists():
    for l in out.read_text().splitlines():
        r = json.loads(l); done.add((r['f'], r['path'], r['tier'], r['swap']))
PATHS = ['sur','agu','otaci','alaz','yaran','nisanci','bozan','boran']
work = [(f, p, t, s) for f in cands for t in (0,1,2,3) for p in PATHS for s in (0,1) if (f, p, t, s) not in done]
def one(w):
    f, p, t, s = w
    env = dict(os.environ, PATHS=p, TIERS=str(t), SWAP_FACTION=str(s), SEED_OFFSET='610000001', POLICY_CAP='70', DAYS='70', STOP_AT_65='1', TZ='UTC')
    r = subprocess.run(['nice','-n','5','node','--experimental-default-type=module', f'{repo}/test/pve/EKONOMI_65.mjs', str(S / ('f' + f.replace('.', '')))], env=env, capture_output=True, text=True)
    if r.returncode: return dict(f=f, path=p, tier=t, swap=s, hata=r.stderr[-500:])
    row = json.loads(r.stdout)['rows'][0]
    return dict(f=f, path=p, tier=t, swap=s, first65=row['first65'], race=row['race'])
with ThreadPoolExecutor(jobs) as ex, open(out, 'a') as fh:
    for res in ex.map(one, work):
        fh.write(json.dumps(res) + '\n'); fh.flush()
print('BITTI')
