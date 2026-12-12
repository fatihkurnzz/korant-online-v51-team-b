# Teknik ses ölçümü (DİNLEME DEĞİL). python3 -I olc.py <oyun-son> <manifest.json> <çıktı.json>
import sys, os, json, re, subprocess, hashlib, glob
import numpy as np
from multiprocessing import Pool
OY, MAN, OUT = [os.path.abspath(a) for a in sys.argv[1:4]]
SR=48000
def sh(c): return subprocess.run(c, capture_output=True)
def probe(p):
    j=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-show_streams','-of','json',p]))
    a=next(s for s in j['streams'] if s['codec_type']=='audio'); f=j['format']
    return dict(kodek=a['codec_name'],profil=a.get('profile'),sr=int(a['sample_rate']),kanal=int(a['channels']),sure=float(f['duration']),
      bps=int(f.get('bit_rate') or 0),start=float(a.get('start_time') or 0),kap=f['format_name'],tags={**f.get('tags',{}),**a.get('tags',{})},
      nb_frames=a.get('nb_frames'),dur_ts=a.get('duration_ts'),tb=a.get('time_base'),sample_fmt=a.get('sample_fmt'))
def dec(p,ch,editlist=True):
    on=[] if editlist else ['-ignore_editlist','1']
    r=sh(['ffmpeg','-hide_banner','-nostdin','-loglevel','error']+on+['-i',p,'-f','f32le','-ac',str(ch),'-ar',str(SR),'-'])
    return np.frombuffer(r.stdout,dtype='<f4').reshape(-1,ch)
def ebur(p):
    r=sh(['ffmpeg','-hide_banner','-nostdin','-i',p,'-af','ebur128=peak=true','-f','null','-']).stderr.decode()
    s=r[r.rfind('Summary:'):]
    g=lambda k:(lambda m:float(m.group(1)) if m else None)(re.search(k+r':\s+(-?[\d.]+)',s))
    return dict(lufs=g('I'),lra=g('LRA'),tp=g('Peak'))
db=lambda v: round(20*np.log10(v),2) if v>0 else None
def one(p):
    rel=os.path.relpath(p,OY); pr=probe(p); x=dec(p,pr['kanal'])
    e=ebur(p); ab=np.abs(x)
    sp=float(ab.max()) if len(x) else 0
    clip=int((ab>=0.999).sum()); clip_run=0
    if clip:
        m=(ab.max(axis=1)>=0.999).astype(np.int8); d=np.diff(np.concatenate([[0],m,[0]])); s=np.nonzero(d==1)[0]; en=np.nonzero(d==-1)[0]; clip_run=int((en-s).max())
    dc=[round(float(c),6) for c in x.mean(axis=0)]
    # sessizlik: |x|<1e-3
    mx=ab.max(axis=1) if len(x) else np.array([0]); ses=np.nonzero(mx>=1e-3)[0]
    bas=round(ses[0]/48,1) if len(ses) else None; son=round((len(mx)-1-ses[-1])/48,1) if len(ses) else None
    # döngü dikişi: son 20ms vs ilk 20ms
    k=int(SR*0.02); mono=x.mean(axis=1)
    rms=lambda a: float(np.sqrt(np.mean(a.astype(np.float64)**2)))
    ilk,sonk=mono[:k],mono[-k:]
    sic=float(np.max(np.abs(x[0]-x[-1])))  # tek örnek sıçraması (son->ilk)
    typ=float(np.percentile(np.abs(np.diff(mono)),99)) if len(mono)>2 else 0
    # sınır çevresi 40 örnek içinde en büyük ardışık fark (son örnek -> ilk örnek)
    seam=float(np.max(np.abs(x[0]-x[-1])))
    # gapless: edit list vs ham
    xr=dec(p,pr['kanal'],False)
    lufs_fark=None
    res=dict(yol=rel,boyut=os.path.getsize(p),sha256=hashlib.sha256(open(p,'rb').read()).hexdigest(),**{k_:pr[k_] for k_ in ('kodek','profil','sr','kanal','bps','kap','start','nb_frames','dur_ts','tb')},
      sure_container=round(pr['sure'],4),sure_cozulen=round(len(x)/SR,4),sure_editlist_yok=round(len(xr)/SR,4),editlist_fark_ms=round((len(xr)-len(x))/48,2),
      lufs=e['lufs'],lra=e['lra'],tp_dbtp=e['tp'],ornek_tepe_dbfs=db(sp),clip_ornek=clip,clip_en_uzun_ardisik=clip_run,dc=dc,
      bas_sessiz_ms=bas,son_sessiz_ms=son,ilk20_rms_db=db(rms(ilk)),son20_rms_db=db(rms(sonk)),dikis_ornek_sicrama=round(seam,5),p99_ardisik_fark=round(typ,5),
      dikis_orani=round(seam/typ,2) if typ>0 else None,tags={k_:v for k_,v in pr['tags'].items() if k_.lower() in('encoder','iTunSMPB','handler_name')})
    return res
if __name__=='__main__':
    fs=sorted(f for f in glob.glob(OY+'/**/*',recursive=True) if f.lower().endswith(('.mp3','.ogg','.m4a','.wav','.opus','.aac','.flac')))
    with Pool(4) as P: R=P.map(one,fs)
    json.dump(R,open(OUT,'w'),ensure_ascii=False,indent=1); print(len(R))
