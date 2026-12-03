import hashlib, json, pathlib, stat, sys, zipfile
src=pathlib.Path(sys.argv[1]); outer=pathlib.Path(sys.argv[2]); out=pathlib.Path(sys.argv[3])
sha=lambda b: hashlib.sha256(b).hexdigest()
res={'dis_zip':{'dosya':outer.name,'bayt':outer.stat().st_size,'sha256':sha(outer.read_bytes()),'30MB_alti':outer.stat().st_size<=30_000_000}}
with zipfile.ZipFile(outer) as z: res['dis_zip']['crc']='OK' if z.testzip() is None else 'HATA'; res['dis_zip']['uye']=len(z.infolist())
pe=json.loads((src/'FABLE_PARCA_ENVANTERI.json').read_text())
# parça 1 içerik
p1=pe['parcalar'][0]['icerik']; bad=[]
for r in p1:
    f=src/r['yol']
    if not f.is_file(): bad.append((r['yol'],'YOK')); continue
    b=f.read_bytes()
    if len(b)!=r['bayt'] or sha(b)!=r['sha256']: bad.append((r['yol'],'UYUSMUYOR'))
listed={r['yol'] for r in p1}
actual={str(p.relative_to(src)) for p in src.rglob('*') if p.is_file()}
res['parca1']={'kayit':len(p1),'hatali':bad,'envanter_disi':sorted(actual-listed)}
# güncel girdi envanteri
inv=json.loads((src/'FABLE_GUNCEL_GIRDI_ENVANTERI.json').read_text())['envanter']
g=src/'GIRDILER'; var=[];yok=[]
for r in inv:
    f=g/r['dosya']
    if not f.is_file(): yok.append({'dosya':r['dosya'],'rol':r.get('rol'),'grup':r['grup']}); continue
    b=f.read_bytes(); e={'dosya':r['dosya'],'rol':r.get('rol'),'sha':sha(b)==r['sha256'],'bayt':len(b)==r['bayt']}
    if f.suffix=='.zip':
        with zipfile.ZipFile(f) as z:
            names=[i.filename for i in z.infolist()]
            unsafe=[n for i in z.infolist() for n in [i.filename] if n.startswith('/') or '..' in pathlib.PurePosixPath(n).parts or '\\' in n or stat.S_ISLNK(i.external_attr>>16)]
            folds={}
            col=[]
            for n in names:
                k=n.casefold()
                if k in folds and folds[k]!=n: col.append([folds[k],n])
                folds[k]=n
            e.update(crc=z.testzip() is None, uye=len([i for i in z.infolist() if not i.is_dir()]), beklenen_uye=r.get('zip_dosya_sayisi'), tekrar=len(names)-len(set(names)), guvensiz=unsafe, harf_cakisma=col, limit=len(b)<30_000_000)
    var.append(e)
res['girdi']={'toplam':len(inv),'mevcut':len(var),'eksik':len(yok),'mevcutlar':var,'eksikler':yok}
# parça haritası: eksik parçalar
res['eksik_parcalar']=[p['dosya'] for p in pe['parcalar'][1:]]
out.write_text(json.dumps(res,ensure_ascii=False,indent=1))
print(json.dumps({k:v for k,v in res.items() if k!='girdi'},ensure_ascii=False,indent=1))
print(json.dumps(res['girdi']['mevcutlar'],ensure_ascii=False,indent=1))
print('EKSIK rol dagilimi:',{ro:sum(1 for y in yok if y['rol']==ro) for ro in {y['rol'] for y in yok}})
