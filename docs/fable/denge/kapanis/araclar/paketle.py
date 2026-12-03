import hashlib,json,os,subprocess,sys,zipfile,pathlib,zlib
repo=pathlib.Path(sys.argv[1]); out=pathlib.Path(sys.argv[2]); LIM=27_500_000
files=subprocess.run(['git','ls-files','-z'],cwd=repo,capture_output=True).stdout.decode().split('\0'); files=[f for f in files if f]
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
ext_stored={'.webp','.ogg','.m4a','.mp3','.mp4','.webm','.jpg','.jpeg','.png','.woff2','.glb','.zip'}
def csize(f):
    p=repo/f; n=p.stat().st_size
    return n+150 if p.suffix.lower() in ext_stored else len(zlib.compress(p.read_bytes(),9))+150
parts=[[]]; cur=0
for f in sorted(files):
    c=csize(f)
    if cur+c>LIM and parts[-1]: parts.append([]); cur=0
    parts[-1].append(f); cur+=c
N=len(parts); allm=[]; names=[]
for i,fl in enumerate(parts,1):
    name=f'KORANT_V51_FABLE_NIHAI_TESLIM_{i:02}of{N:02}.zip'; names.append(name); man=[]
    with zipfile.ZipFile(out/name,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for f in fl:
            p=repo/f; man.append({'yol':f,'bayt':p.stat().st_size,'sha256':sha(p)})
            z.write(p,f,compress_type=zipfile.ZIP_STORED if p.suffix.lower() in ext_stored else zipfile.ZIP_DEFLATED)
        z.writestr(f'MANIFEST_PARCA_{i:02}.json',json.dumps({'parca':i,'toplam':N,'dosyalar':man},ensure_ascii=False,indent=0))
    allm+=man
    print(name,(out/name).stat().st_size,len(fl))
(out/'MANIFEST_TUM.json').write_text(json.dumps({'parca_sayisi':N,'dosya_sayisi':len(allm),'dosyalar':allm},ensure_ascii=False,indent=0))
