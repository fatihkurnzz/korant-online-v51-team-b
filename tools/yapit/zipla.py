# Yapıt ZIP paketi: yapit_cikti/ → yapit_paket/KORANT_V51_YAPIT_NNofMM.zip (her biri ≤30.000.000 B; index.html + MANIFEST ZIP 1) + SHA256SUMS.txt.
# Kullanım (depo kökünden, uret/partiler/dogrula sonrası): python3 -I tools/yapit/zipla.py   — kimlik.json ve parti_*.json yerel işaretlerdir, pakete girmez.
import os,zipfile,hashlib,sys
K='yapit_cikti'; O='yapit_paket'; LIM=30_000_000; PAY=29_000_000
os.makedirs(O,exist_ok=True)
for f in os.listdir(O): os.remove(os.path.join(O,f))
fs=[]
for r,_,n in os.walk(K):
  for x in n:
    p=os.path.relpath(os.path.join(r,x),K)
    if p=='kimlik.json' or (p.startswith('parti_') and p.endswith('.json')): continue
    fs.append(p)
once=['index.html','MANIFEST_SHA256.json']; fs=once+sorted(f for f in fs if f not in once)
assert len(fs)<=511, len(fs)
gr=[[]];bo=0
for p in fs:
  s=os.path.getsize(os.path.join(K,p))
  if gr[-1] and bo+s>PAY: gr.append([]);bo=0
  gr[-1].append(p);bo+=s
N=len(gr);sums=[]
for i,g in enumerate(gr,1):
  ad=f'KORANT_V51_YAPIT_{i:02d}of{N:02d}.zip';yol=os.path.join(O,ad)
  with zipfile.ZipFile(yol,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for p in g:
      zi=zipfile.ZipInfo(p,(2026,12,8,0,0,0)); zi.compress_type=zipfile.ZIP_DEFLATED
      z.writestr(zi,open(os.path.join(K,p),'rb').read())
  sz=os.path.getsize(yol); assert sz<=LIM,(ad,sz)
  sums.append((hashlib.sha256(open(yol,'rb').read()).hexdigest(),ad,sz,len(g)))
open(os.path.join(O,'SHA256SUMS.txt'),'w').write(''.join(f'{h}  {a}\n' for h,a,_,_ in sums))
for h,a,s,n in sums: print(a,s,n)
print('toplam',len(fs))
