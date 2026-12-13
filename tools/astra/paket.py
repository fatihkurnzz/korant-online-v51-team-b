import hashlib,json,sys,zipfile,tarfile,shutil,subprocess
from pathlib import Path
game=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]).resolve()
out.mkdir(exist_ok=True)
files={str(p.relative_to(game)):p for p in sorted(game.rglob('*')) if p.is_file()}
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
manifest={n:sha(p) for n,p in files.items()}
assert len(files)<=511
assert all(v==sha(Path('oyun-son')/n) for n,v in manifest.items())
print('Yayın',len(files))
src=Path(__file__).parent
bundle={'oyun/'+k:p for k,p in files.items()}
for name in ['Baslat.py','Baslat.ps1']:
 bundle[name]=src/name
(out/'manifest.json').write_text(json.dumps(dict(commit=subprocess.check_output(['git','rev-parse','HEAD']).decode().strip(),sha256=manifest),indent=1))
bundle['manifest.json']=out/'manifest.json'
with tarfile.open(out/'Astra.tar','w') as tar:
 for n,p in bundle.items():tar.add(p,arcname='Astra/'+n)
with tarfile.open(out/'Astra.tar') as tar:
 for n,p in bundle.items():
  assert tar.extractfile('Astra/'+n).read()==p.read_bytes()
groups=[]
for n,p in sorted(bundle.items(),key=lambda x:-x[1].stat().st_size):
 size=p.stat().st_size+300
 assert size<29900000,n
 for i,(s,l) in enumerate(groups):
  if s+size<29900000:break
 else:
  i=len(groups);groups.append((0,[]))
 s,l=groups[i];groups[i]=(s+size,l+[n])
for i,(_,names) in enumerate(groups):
 path=out/f'Astra-{i+1:02d}.zip'
 with zipfile.ZipFile(path,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=1) as z:
  for n in names:z.write(bundle[n],'Astra/'+n)
 with zipfile.ZipFile(path) as z:assert z.testzip() is None
 print(path.name,path.stat().st_size)
 assert path.stat().st_size<=30000000
