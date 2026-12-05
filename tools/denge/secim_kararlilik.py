#!/usr/bin/env python3
"""R29 turnuva secimi kararlilik cozumlemesi (K2 adim 1). Olcum tanimini DEGISTIRMEZ; yalniz okur.
Girdi: DENGE_KABUL=1 OLCUM=1 N=0 NT=<buyuk> ciktilari (turnuvalar[L].matches). Kullanim:
  secim_kararlilik.py <dizinA> <dizinB> [cikti.json]
Her seviye icin ayni mac satirlarindan NT=5/10/15/20/25 alt kumeleri (m<NT; kosucunun ic ice tohum yapisi) kurulur,
kosucudaki enIyiYanit() birebir uygulanir; yakinsama, dongu, secim marji ve tohum-ozyukleme (bootstrap) kararliligi olculur."""
import json, sys, os, random
PATHS=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
def matris(B, rows, ms):
    n=len(B); W=[[0.0]*n for _ in B]; C=[[0]*n for _ in B]
    for (i,j,m,w) in rows:
        k=ms.get(m,0)
        if not k: continue
        W[i][j]+=w*k; C[i][j]+=k; W[j][i]+=(1-w)*k; C[j][i]+=k
    return [[W[i][j]/C[i][j] if C[i][j] else None for j in range(n)] for i in range(n)]
def eniyi(B,M):
    cur={a:'alt' for a in PATHS}; val={}; ikinci={}; gecmis=[dict(cur)]; yak=False
    for it in range(8):
        nw={}; deg=False
        for a in PATHS:
            sk=[]
            for i,(p,pr) in enumerate(B):
                if p!=a: continue
                s=c=0
                for j,(q,qr) in enumerate(B):
                    if q!=a and qr==cur[q]: s+=M[i][j]; c+=1
                sk.append((s/c,pr))
            best=None
            for sc,pr in sk:
                if best is None or sc>best[0]+1e-9: best=(sc,pr)
            nw[a]=best[1]; val[a]=best[0]
            ikinci[a]=best[0]-max(sc for sc,pr in sk if pr!=best[1])
            if best[1]!=cur[a]: deg=True
        cur=nw; gecmis.append(dict(cur))
        if not deg: yak=True; break
    return cur,val,ikinci,yak,gecmis
def yukle(d,L):
    f=os.path.join(d,'L%d.json'%L)
    if not os.path.exists(f): return None
    j=json.load(open(f)); t=j['turnuvalar'][str(L)]
    rows=[(r['i'],r['j'],r['n'],0.5 if r['winner']=='D' else float(r['winner']=='i')) for r in t['matches']]
    return t['B'],rows,j['secimler'][str(L)],j['NT']
def main():
    dA,dB=sys.argv[1:3]; out={}; rnd=random.Random(20261205); REP=200
    for L in range(12,66):
        e={}
        for ad,d in (('A',dA),('B',dB)):
            y=yukle(d,L)
            if not y: continue
            B,rows,sec,NT=y; r={}
            for nt in (5,10,15,20,25):
                if nt>NT: continue
                cur,val,ik,yak,g=eniyi(B,matris(B,rows,{m:1 for m in range(nt)}))
                r[nt]={'sec':cur,'yakinsadi':yak,'marj':{a:round(100*ik[a],2) for a in PATHS},'adim':len(g)-1}
            assert r[NT]['sec']==sec,(L,ad)
            # bagimsiz ayrik NT=10 parcalari (m 0-9, 10-19) ve ozyukleme
            if NT>=20:
                r['ayrik10']=[eniyi(B,matris(B,rows,{m:1 for m in range(s,s+10)}))[0] for s in (0,10)]
            for nt in (10,NT):
                say={a:{} for a in PATHS}; yk=0
                for _ in range(REP):
                    ms={}
                    for _ in range(nt):
                        m=rnd.randrange(NT); ms[m]=ms.get(m,0)+1
                    cur,_,_,yak,_=eniyi(B,matris(B,rows,ms)); yk+=yak
                    for a in PATHS: say[a][cur[a]]=say[a].get(cur[a],0)+1
                r['boot%d'%nt]={'mod_pay':{a:round(max(say[a].values())/REP,3) for a in PATHS},'yakinsama':round(yk/REP,3)}
            e[ad]=r
        if e: out[L]=e
    # ozet
    def fark(k,fa,fb):
        n=t=0
        for L,e in out.items():
            if 'A' in e and 'B' in e:
                for a in PATHS:
                    t+=1; n+=fa(e['A'])[a]!=fb(e['B'])[a]
        return n,t
    oz={}
    for nt in (5,10,15,20,25):
        try: oz['A_B_farkli_NT%d'%nt]=fark(nt,lambda r:r[nt]['sec'],lambda r:r[nt]['sec'])
        except KeyError: pass
    for ad in 'AB':
        for x,y in ((10,25),(20,25)):
            n=t=0
            for L,e in out.items():
                if ad in e and x in e[ad] and y in e[ad]:
                    for a in PATHS: t+=1; n+=e[ad][x]['sec'][a]!=e[ad][y]['sec'][a]
            oz['%s_NT%d_vs_NT%d'%(ad,x,y)]=(n,t)
        n=t=0
        for L,e in out.items():
            if ad in e and 'ayrik10' in e[ad]:
                for a in PATHS: t+=1; n+=e[ad]['ayrik10'][0][a]!=e[ad]['ayrik10'][1][a]
        oz['%s_ayrik10_m0-9_vs_m10-19'%ad]=(n,t)
        for nt in (10,25):
            ys=[e[ad][nt]['yakinsadi'] for e in out.values() if ad in e and nt in e[ad]]
            oz['%s_yakinsamayan_NT%d'%(ad,nt)]=(ys.count(False),len(ys))
            ms=[e[ad][nt]['marj'][a] for e in out.values() if ad in e and nt in e[ad] for a in PATHS]
            oz['%s_marj<1puan_NT%d'%(ad,nt)]=(sum(m<1 for m in ms),len(ms))
            oz['%s_marj<2.5puan_NT%d'%(ad,nt)]=(sum(m<2.5 for m in ms),len(ms))
            bp=[e[ad]['boot%d'%nt]['mod_pay'][a] for e in out.values() if ad in e and 'boot%d'%nt in e[ad] for a in PATHS]
            oz['%s_boot%d_mod<0.8'%(ad,nt)]=(sum(b<0.8 for b in bp),len(bp))
    print(json.dumps(oz,indent=1))
    if len(sys.argv)>3: json.dump({'ozet':oz,'seviyeler':out},open(sys.argv[3],'w'))
main()
