import json,struct,glob,os,hashlib,shutil,re
P='/tmp/claude-0/s/555753596084/scratchpad/Korant105/Assets/'; M=P+'StreamingAssets/modeller/'; C='/dev/shm/k/3b/paket/'
m=json.load(open('/dev/shm/k/tmp/parca.json'))
kul=sorted({v[2] for v in m.values() if v[2] not in('null','')})
for d in kul: shutil.copyfile(M+'Silah/'+d+'.glb',C+'Silah/'+d+'.glb')
# Standart duruş: masters/zirhlar kaynağındaki eklem konumları (metre, +Y yukarı, ön +Z, L = -X)
D={'hips':(0,1,0),'torso':(0,1,0),'head':(0,1.95,0)}
for y,s in(('L',-1),('R',1)):
    D['arm'+y]=(s*.44,1.78,0);D['elbow'+y]=(s*.44,1.38,0);D['leg'+y]=(s*.15,1,0);D['knee'+y]=D['foot'+y]=(s*.15,.51,0)
KOK={'etekO','pelerinU'}
def oku(b):
    n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n]),b[20+n:]
say=0
for f in sorted(glob.glob(M+'Zirh/*.glb')):
    b=open(f,'rb').read(); j,kalan=oku(b); e=json.loads(json.dumps(j))
    for x in j['nodes']:
        assert not {'translation','rotation','scale','matrix'}&set(x)
        if 'skin' in x: continue
        if 'mesh' in x: ek=x['name'].split('__')[1]
        elif x['name'] in KOK: ek='hips'
        else: assert x['name'] in('etekL','etekR','etekLK','etekRK','pelerinA'),x; continue
        x['translation']=[float(v) for v in D[ek]]
    s=json.dumps(j,ensure_ascii=False,separators=(',',':')).encode(); s+=b' '*(-len(s)%4)
    y=b[:8]+struct.pack('<I',20+len(s)+len(kalan))+struct.pack('<I',len(s))+b[16:20]+s+kalan
    ad=C+'Zirh/'+os.path.basename(f); open(ad,'wb').write(y)
    # denetim: ikili bölüm aynı, JSON yalnız translation kadar farklı
    j2,k2=oku(open(ad,'rb').read()); assert k2==kalan
    for x in j2['nodes']: x.pop('translation',None)
    assert j2==e; say+=1
for n in 'AB': shutil.copyfile(P+f'_Korant/Savas/Resources/KorantArazi/Donati{n}.png',C+f'OrtakYuzey/Donati{n}.png')
print(len(kul),'silah',say,'zırh dosyası'); 
