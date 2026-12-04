import csv, hashlib, json, subprocess
from pathlib import Path
from PIL import Image

raw = Path('/tmp/b3raw')
out = Path('/tmp/b3out')
audit = Path('/workspace/korant-b3-denetim')
ref_dir = audit/'docs/B_KOORDINASYON_ROL/sonnet/b3_devir_kanit/referans_p35_orijinal'
names = ['Bagimsiz_Canta_Elentha','Bagimsiz_Canta_Kragmir','Buyuk_Ors_Elentha','Buyuk_Ors_Kragmir',
         'Savas_Sonucu_Zafer_Elentha','Savas_Sonucu_Zafer_Kragmir']
ids=dict(zip(['009','010','019','020','089','090'],names))
def sha(bytes_): return hashlib.sha256(bytes_).hexdigest()
def git(*args): return subprocess.check_output(['git','-C',str(audit),*args])
def dump(name,obj): (out/name).write_text(json.dumps(obj,indent=2,ensure_ascii=False)+'\n')
def manifest(path): return {name.removeprefix('./'):h for h,name in (line.split(maxsplit=1) for line in path.read_text().splitlines())}
legacy = manifest(ref_dir.parent.parent/'SHA256SUMS')
tracking = {r['hedef_id'][4:]:r for r in csv.DictReader((raw/'ref.csv').open())}
target_hashes={tracking[id]['referans_sha256'] for id in ids}
trees = ['25da3a3','3092e1c','bc7ed84','7a9b13a','918a80d','origin/team-b/integration']
images={}
matches={}
for rev in trees:
    for row in git('ls-tree','-r','-z',rev).split(b'\0'):
        if not row: continue
        meta,path=row.decode().split('\t',1)
        _,kind,blob=meta.split()
        if kind=='blob' and Path(path).suffix.lower() in {'.jpg','.jpeg','.png','.webp'}:
            images.setdefault(blob,[]).append([rev,path])
for blob,paths in images.items():
    h=sha(git('cat-file','blob',blob))
    if h in target_hashes: matches[h]=paths
refs=[]
for id,name in ids.items():
    p=ref_dir/(name+'.jpg')
    with Image.open(p) as im:
        h=sha(p.read_bytes())
        csvrow=tracking[id]
        refs.append(dict(id='P35-'+id, jpg=p.name, format=im.format, dimensions=im.size, jpgSha256=h,
                         handoffMatch=any(k.endswith('/'+p.name) and v==h for k,v in legacy.items()),
                         csvPNG=csvrow['referans'], pngSha256=csvrow['referans_sha256'],
                         matches=matches.get(csvrow['referans_sha256'],[])))
dump('reference-hashes.json',dict(trees={rev:git('rev-parse',rev).decode().strip() for rev in trees},uniqueImageBlobs=len(images),entries=refs))
summary=json.loads((raw/'summary.json').read_text())
intro=[]
for evidence in sorted(raw.glob('*/measurement.json')):
    d=json.loads(evidence.read_text())
    media=d['media']
    loads=[(i,x) for i,x in enumerate(media) if x.get('event')=='kLoad' and x.get('url','').endswith('/audio/intro.ogg')]
    pairs=[dict(playerId=x['playerId'],load=i,play=j,url=x['url']) for i,x in loads
           for j,y in enumerate(media) if j>i and y['event']=='kPlay' and y['playerId']==x['playerId']]
    intro.append(dict(context=evidence.parent.name,pairs=pairs))
dump('intro-player-ids.json',intro)
old=manifest(raw/'codex-publication.sha256')
neon=manifest(raw/'neon-publication.sha256')
current=manifest(out/'PUBLICATION.sha256')
dump('publication-diff.json',dict(codexCount=len(old),neonCount=len(neon),currentCount=len(current),
    same=sum(neon.get(k)==v for k,v in current.items()),
    changed=[k for k in current.keys()&neon.keys() if current[k]!=neon[k]],
    currentOnly=sorted(current.keys()-neon.keys()),neonOnlyCount=len(neon.keys()-current.keys())))
assetPaths=sorted(p.removeprefix('oyun-son/') for p in git('diff','--name-only','a739719','3092e1c','--','oyun-son/img').decode().splitlines())
srcRefs={}
for path in assetPaths:
    hits=subprocess.run(['git','-C',str(audit),'grep','-I','-l','-F',Path(path).name,'3092e1c','--',
               'oyun-son/js','oyun-son/css','oyun-son/index.html','oyun-son/shared'],capture_output=True,text=True)
    srcRefs[path]=hits.stdout.splitlines()
inherited=[]
for context in summary['inheritedFromCodex']:
    path=raw/'codex'/context/'measurement.json'
    d=json.loads(path.read_text())
    nonbundled=[]
    for k,v in d['assets'].items():
        k=k.lstrip('/')
        if k=='index.html' or k.startswith(('js/pk-','css/pk-')) or not isinstance(v,dict): continue
        if v.get('sha256')!=neon.get(k): nonbundled.append(dict(path=k,codex=v.get('sha256'),neon=neon.get(k)))
    inherited.append(dict(context=context,sha=sha(path.read_bytes()),inputSha=d['inputSha'],metadata=d['metadata'],
        newWebpRequested=sorted(set('/'+p for p in assetPaths)&d['assets'].keys()),nonbundledAssetDiff=nonbundled,
        checks=d['checks']))
dump('inherited-contexts.json',dict(newWebps=srcRefs,oldManifestSha=sha((raw/'codex-publication.sha256').read_bytes()),
                                   newManifestSha=sha((raw/'neon-publication.sha256').read_bytes()),contexts=inherited))
audio=[]
for evidence in sorted(raw.glob('*/measurement.json')):
    d=json.loads(evidence.read_text())
    mode=d['identity']['mode']
    if mode not in ('notice','win','loss'): continue
    samples=d['audioTimeline']
    cue='bt.defeat' if mode=='loss' else 'bt.victory'
    indices=[i for i,s in enumerate(samples) if i>0 and not s['result'] and samples[i-1]['result']]
    i=indices[-1]
    started=next(s for s in samples if cue in s['active'])
    exit_=samples[i]
    before=samples[i-1]
    ended=next((s for s in samples if s['at']>started['at'] and cue not in s['active']),None)
    audio.append(dict(context=evidence.parent.name,cue=cue,firstActive=started,
                      finalResultTransition=exit_,previous=before,firstInactive=ended,
                      activeThroughExit=cue in exit_['active'],
                      earlierResultHides=[samples[j] for j in indices[:-1]]))
dump('raw-audio-adjudication.json',audio)
