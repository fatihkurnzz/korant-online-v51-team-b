import hashlib,json,sys,tarfile
from pathlib import Path

old, old_pub, current_pub = map(Path,sys.argv[1:])

def sha(data):
    return hashlib.sha256(data).hexdigest()

def manifest(raw, prefix=''):
    files={}
    for line in raw.decode().splitlines():
        digest,name=line.split('  ',1)
        if prefix and not name.startswith(prefix):
            continue
        files[name[len(prefix):].lstrip('./')]=digest
    return files

outer=manifest((old/'SHA256SUMS').read_bytes())
assert all(sha((old/name).read_bytes())==digest for name,digest in outer.items())
was=manifest(old_pub.read_bytes(),'oyun-son/')
now=manifest(current_pub.read_bytes())
same=sorted(n for n,h in now.items() if was.get(n)==h)
changed=sorted(n for n,h in now.items() if n in was and was[n]!=h)
added=sorted(set(now)-set(was))
old_measurements=[]
inner_count=0
for name in outer:
    if not name.endswith('.tar.gz'):
        continue
    with tarfile.open(old/name) as archive:
        sums=next(x for x in archive.getnames() if x.count('/')==1 and x.endswith('/SHA256SUMS'))
        prefix=sums.rsplit('/',1)[0]+'/'
        for file,digest in manifest(archive.extractfile(sums).read()).items():
            assert sha(archive.extractfile(prefix+file).read())==digest,(name,file)
            inner_count+=1
            if not file.endswith('/measurement.json'):
                continue
            record=json.load(archive.extractfile(prefix+file))
            assets={x.lstrip('/') or 'index.html':h for x,h in record['assetHashes'].items()}
            old_measurements.append({'identity':record['identity'],'archive':name,'record':file,
                'old_result':record['ok'],'old_opening_played':next(c['ok'] for c in record['checks'] if c['name']=='opening-music-played'),
                'same_loaded_asset_bytes':[x for x,h in assets.items() if now.get(x)==h],
                'other_loaded_asset_bytes':[x for x,h in assets.items() if now.get(x)!=h]})
assert len(old_measurements)==96
print(json.dumps({'old_outer_verified':len(outer),'old_inner_verified':inner_count,'old_contexts':len(old_measurements),
                  'publication_exact_common':len(same),'exact_assets':same,'changed_at_same_path':changed,
                  'added_paths':added,'source_code_delta':['oyun-son/css/p35-kit.css','oyun-son/js/i18n/en-ui.js','oyun-son/js/p33-canli.js'],
                  'checks':old_measurements},indent=2))
