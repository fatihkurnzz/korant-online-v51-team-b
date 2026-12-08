import importlib.util,json,pathlib,tempfile,subprocess,sys
target=pathlib.Path(sys.argv[1]).resolve()
sys.dont_write_bytecode=True
spec=importlib.util.spec_from_file_location('target',target);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
count=0
with tempfile.TemporaryDirectory() as td:
 root=pathlib.Path(td)
 for d in m.DIZINLER:
  q=root/d/'sample.txt';q.parent.mkdir(parents=True,exist_ok=True);q.write_text('x')
 for f in m.DOSYALAR:
  q=root/f;q.parent.mkdir(parents=True,exist_ok=True);q.write_text('x')
 def run(*a):return subprocess.run([sys.executable,str(target),*a,'--kok',str(root)],capture_output=True,text=True)
 def chk(name,ok):
  global count
  assert ok,name
  count+=1;print('PASS',name)
 r=run('uret');chk('complete manifest generated',r.returncode==0);manifest=json.loads(r.stdout); mf=root/'m.json';mf.write_text(json.dumps(manifest))
 chk('complete equal manifest',run('denetle',str(mf)).returncode==0)
 f=root/m.DOSYALAR[0];f.unlink();chk('missing source in both cases rejected',run('uret').returncode==1 and run('denetle',str(mf)).returncode==1);f.write_text('x')
 f=root/m.DOSYALAR[-1];f.write_text('y');chk('changed source rejected',run('denetle',str(mf)).returncode==1);f.write_text('x')
 q=root/m.DIZINLER[0]/'sample.txt';q.unlink();chk('empty required directory rejected',run('uret').returncode==1);q.write_text('x')
 q.unlink();q.parent.rmdir();chk('missing required directory rejected',run('uret').returncode==1);q.parent.mkdir(parents=True);q.write_text('x')
 for label,edit in [('old schema',lambda a:a.update(sema='korant-b2-girdi/1')),('null digest',lambda a:a['girdiler'].__setitem__(m.DOSYALAR[0],None)),('missing manifest key',lambda a:(a['girdiler'].pop(m.DOSYALAR[0]),a.update(dosya_sayisi=len(a['girdiler'])))),('extra manifest key',lambda a:(a['girdiler'].__setitem__('extra','a'*64),a.update(dosya_sayisi=len(a['girdiler'])))),('wrong count',lambda a:a.update(dosya_sayisi=0)),('invalid digest',lambda a:a['girdiler'].__setitem__(m.DOSYALAR[0],'z'*64))]:
  a=json.loads(json.dumps(manifest));edit(a);mf.write_text(json.dumps(a));chk(label,run('denetle',str(mf)).returncode==1)
 mf.write_text('{"sema":"korant-b2-girdi/2","sema":"korant-b2-girdi/2","girdiler":{}}');chk('duplicate manifest key',run('denetle',str(mf)).returncode==1)
 mf.write_text('{');chk('malformed json',run('denetle',str(mf)).returncode==1)
 f=root/m.DOSYALAR[0];f.unlink();f.symlink_to(root/m.DOSYALAR[1]);chk('symlink file rejected',run('uret').returncode==1)
print(f'{count}/{count} synthetic cases PASS')
