# koşu çıktısını okur; oku(kol) -> karakter listesi
import json,glob,os,re,statistics as st,collections
K='/dev/shm/k/oy_b/k/'; Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
AD=dict(sur='Sur Bekçisi',yaran='Zırh Yaran',agu='Ağu Ustası',nisanci='Keskin Nişancı',otaci='Otacı',bozan='Büyübozan',alaz='Alazcı',boran='Boran Bilgesi')
SIN=dict(sur='Savaşçı',yaran='Savaşçı',agu='Suikastçı',nisanci='Suikastçı',otaci='Şifacı',bozan='Şifacı',alaz='Büyücü',boran='Büyücü')
med=lambda l:st.median(l) if l else None
def oku(kol,hepsi=False):
    R=[]
    for f in sorted(glob.glob(K+kol+'/*.gun.jsonl')):
        a=f[:-len('.gun.jsonl')]; y,t=os.path.basename(a).split('-')
        if not hepsi and not os.path.exists(a+'.son.json'): continue
        sat=lambda e:[x.rstrip('\n').split('|') for x in open(a+e)] if os.path.exists(a+e) else []
        R.append(dict(kol=kol,y=y,t=t,gun=[json.loads(x) for x in open(f)],olay=sat('.olay.txt'),sefer=sat('.sefer.txt'),sv=sat('.sv.txt'),set=sat('.set.txt')))
    return R
def sv(r,k):  # k. seviyeye ilk vardığı satır
    for x in r['sv']:
        if int(x[0])>=k: return dict(sv=int(x[0]),gun=int(x[1]),dk=float(x[2]),guc=float(x[3])/1000,can=float(x[4]),atk=float(x[5]),mag=float(x[6]),df=float(x[7]),akce=float(x[8]),setler=x[9],sinir=x[10],esya=json.loads('|'.join(x[11:])))
def gunsv(r,k): return next((d for d in r['gun'] if d['sv']>=k),None)
def orsay(d):   # {hedef artı:(deneme,başarı)} közsüz+közlü, görev basışı hariç
    o=collections.defaultdict(lambda:[0,0])
    for q in('ors','orsK'):
        for h,(a,b) in d[q].items(): o[int(h)][0]+=a; o[int(h)][1]+=b
    return dict(o)
