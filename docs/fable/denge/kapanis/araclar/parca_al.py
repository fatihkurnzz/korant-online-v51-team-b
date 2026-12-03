import hashlib, json, pathlib, stat, sys, zipfile, re
up=pathlib.Path(sys.argv[1]); dst=pathlib.Path(sys.argv[2]); pe=json.loads(pathlib.Path(sys.argv[3]).read_text())
sha=lambda b: hashlib.sha256(b).hexdigest()
want={p['dosya']:p['icerik'] for p in pe['parcalar']}
rep={}
for f in sorted(up.glob('*.zip')):
    m=re.search(r'(KORANT_V51_FABLE_NIHAI_(\d\d)of18\.zip)$',f.name)
    if not m: rep[f.name]='TANINMADI'; continue
    name,no=m.group(1),m.group(2); r={'yukleme':f.name,'bayt':f.stat().st_size,'limit':f.stat().st_size<=30_000_000}
    with zipfile.ZipFile(f) as z:
        r['crc']=z.testzip() is None
        infos=[i for i in z.infolist() if not i.is_dir()]
        for i in infos:
            p=pathlib.PurePosixPath(i.filename)
            assert not p.is_absolute() and '..' not in p.parts and '\\' not in i.filename and not stat.S_ISLNK(i.external_attr>>16), i.filename
        bad=[]; listed={x['yol']:x for x in want[name]}
        d=dst/('p'+no)
        for i in infos:
            b=z.read(i); x=listed.get(i.filename)
            if x is None:
                if i.filename!='FABLE_PARCA_ENVANTERI.json': bad.append(('ENVANTER_DISI',i.filename))
            elif len(b)!=x['bayt'] or sha(b)!=x['sha256']: bad.append(('UYUSMUYOR',i.filename))
            o=d/i.filename; o.parent.mkdir(parents=True,exist_ok=True)
            if not o.exists(): o.write_bytes(b)
        miss=sorted(set(listed)-{i.filename for i in infos})
        r.update(kayit=len(listed),hatali=bad,eksik=miss)
    rep.setdefault(no,[]).append(r)
have=sorted(k for k in rep if k.isdigit())
out={'gelen':have,'eksik':[f'{i:02}' for i in range(1,19) if f'{i:02}' not in have],'ayrinti':rep}
pathlib.Path(sys.argv[4]).write_text(json.dumps(out,ensure_ascii=False,indent=1))
print(json.dumps(out,ensure_ascii=False))
