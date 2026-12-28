# Geniş ölçüm çözümlemesi: kazanma ~ eşleşme + kendi seçimleri − rakibin seçimleri (ceza terimli lojistik)
import json,glob,collections,numpy as np,scipy.sparse as sp,scipy.linalg as sl
G='/dev/shm/k/b6/h/gen/'; Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
AD=dict(sur='Sur',yaran='Yaran',agu='Ağu',nisanci='Nişancı',otaci='Otacı',bozan='Bozan',alaz='Alazcı',boran='Boran')
def oku(ad,sv=None):
    R=[]
    for f in sorted(glob.glob(G+ad+'_[0-9]*.jsonl')):
        for l in open(f):
            try: r=json.loads(l)
            except Exception: continue
            if sv is None or r['sv'] in sv: R.append(r)
    return R
def sonuc(r): return (r['hp'] if r['w']=='A' else 0.) if 'hp' in r else .5 if r['w']=='D' else float(r['w']=='A') # yaratıkta: kalan can payı (yenilgi 0)
class Mod:
    def __init__(s): s.ad={}; s.i=[];s.j=[];s.v=[];s.y=[];s.n=0; s.cnt=collections.Counter()
    def k(s,ad): return s.ad.setdefault(ad,len(s.ad))
    def ekle(s,ozl,y):
        for a,v in ozl:
            if v==0: continue
            s.i.append(s.n); s.j.append(s.k(a)); s.v.append(v); s.cnt[a]+=1
        s.y.append(y); s.n+=1
    def coz(s,lam=1.,cez=None):
        X=sp.csr_matrix((s.v,(s.i,s.j)),shape=(s.n,len(s.ad))); y=np.array(s.y); L=np.full(X.shape[1],lam)
        if cez:
            for a,k in s.ad.items():
                q=cez(a)
                if q is not None: L[k]=q
        b=np.zeros(X.shape[1])
        for it in range(30):
            p=1/(1+np.exp(-np.clip(X@b,-30,30))); W=p*(1-p)+1e-9; H=(X.T@X.multiply(W[:,None])).toarray()+np.diag(L); g=X.T@(y-p)-L*b; d=np.linalg.solve(H,g); b+=d
            if np.abs(d).max()<1e-6: break
        C=np.linalg.inv(H); s.b=b; s.C=C; s.p=p; return s
    def et(s,a): k=s.ad[a]; return s.b[k],np.sqrt(s.C[k,k])
    def grup(s,adlar):
        # grup içi ortalamaya göre etki (sayıyla ağırlıklı), yüzde puanı (0,5 civarında) ve hata payı (±1,96)
        ks=np.array([s.ad[a] for a in adlar]); w=np.array([s.cnt[a] for a in adlar],float); w/=w.sum(); A=np.eye(len(ks))-w[None,:]; e=A@s.b[ks]; V=A@s.C[np.ix_(ks,ks)]@A.T; return {a:(25*e[i],1.96*25*np.sqrt(V[i,i]),s.cnt[a]) for i,a in enumerate(adlar)}
def esl(y,z): return (('M',min(y,z),max(y,z)),1. if y<z else -1.) 
