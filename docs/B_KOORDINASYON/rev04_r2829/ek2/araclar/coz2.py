# Dayanıklılık çözücüsü: MC riskli hücrelere yasal yerel kaldıraç (z karşı-fren, d kurulum freni, x çift freni, y uzmanlık) uygular.
import json,subprocess,math,sys,os
P=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']; PF={'alt':1,'off':2}
Phi=lambda z:0.5*(1+math.erf(z/math.sqrt(2)))
def Pinv(p):
  lo,hi=-8,8
  for _ in range(60):
    m=(lo+hi)/2; lo,hi=(m,hi) if Phi(m)<p else (lo,m)
  return (lo+hi)/2
SIG=0.15; ESIK=float(os.environ.get('ESIK','0.02')); TUR=int(os.environ.get('TUR','8'))
KS=json.load(open('/home/user/korant-online-v51-team-b/test/denge/KS1_KABUL_TANIMI.json'))['specialist']['roles']
tab=json.loads(subprocess.run(['node','-e',"import('/home/user/korant-online-v51-team-b/oyun-son/shared/meydan-denge.js').then(M=>console.log(JSON.stringify({K:Object.fromEntries(Object.entries(M.MEYDAN_KURULUM.K).map(([L,R])=>[L,{d:R.d,z:R.z}]))})))"],capture_output=True,text=True).stdout)['K']
patch=json.load(open(sys.argv[1])); 
for k in 'xyzd': patch.setdefault(k,[])
def run(p):
  json.dump(p,open('_p.json','w')); subprocess.run(['node','mc.mjs','all','_p.json'],env={**os.environ,'DUMP':'_d.json','ESIK':'9'},stdout=subprocess.DEVNULL,check=True); return json.load(open('_d.json'))
def getd(L,pf,a,si):
  for e in patch['d']:
    if e[0]==L and e[1]==pf and e[2]==a: return e[3+si]
  return tab[str(L)]['d'][pf-1][si][P.index(a)]
def setd(L,pf,a,si,v):
  v=round(max(-0.2,min(0,v)),3)
  for e in patch['d']:
    if e[0]==L and e[1]==pf and e[2]==a: e[3+si]=v; return
  e=[L,pf,a,tab[str(L)]['d'][pf-1][0][P.index(a)],tab[str(L)]['d'][pf-1][1][P.index(a)]]; e[3+si]=v; patch['d'].append(e)
def getz(L,pf,a,o,si):
  for e in patch['z']:
    if e[0]==L and e[1]==pf and e[2]==a and e[3]==o: return e[4+si]
  return tab[str(L)]['z'][pf-1][si][P.index(a)*8+P.index(o)]
def setz(L,pf,a,o,si,v):
  v=round(max(-0.2,min(0,v)),3)
  for e in patch['z']:
    if e[0]==L and e[1]==pf and e[2]==a and e[3]==o: e[4+si]=v; return
  z=tab[str(L)]['z'][pf-1]; i=P.index(a)*8+P.index(o); e=[L,pf,a,o,z[0][i],z[1][i]]; e[4+si]=v; patch['z'].append(e)
def addx(L,a,b,si,dv):
  if P.index(a)>P.index(b): a,b,dv=b,a,-dv
  for e in patch['x']:
    if e[0]==L and e[1]==a+'-'+b: e[2+si]=round(e[2+si]+dv,3); return
  e=[L,a+'-'+b,0,0]; e[2+si]=round(dv,3); patch['x'].append(e)
def addy(L,a,dv):
  for e in patch['y']:
    if e[0]==L and e[1]==a: e[2]=round(e[2]+dv,3); e[3]=round(e[3]+dv,3); return
  patch['y'].append([L,a,round(dv,3),round(dv,3)])
for it in range(TUR):
  o=run(patch); print('tur',it,'E=%.2f'%o['EV'],flush=True)
  n=0
  for lv in o['JS']:
    L=lv['L']
    for k,(pr,m) in sorted(lv['neden'].items(),key=lambda kv:-kv[1][0]):
      if pr<ESIK: continue
      n+=1
      if k.startswith('uzm '):
        a=k[4:]; lo,hi=KS[a]['absolute_score_inclusive']; tgt=(lo+3.5) if m<(lo+hi)/2 else (hi-3.5)
        addy(L,a,SIG*(Pinv(tgt/100)-Pinv(m/100))*1.2*0.7); continue
      cift,st=k.split('/'); si=0 if st=='sta' else 1; A,B=cift.split('-'); a,pa=A.split('.'); b,pb=B.split('.')
      if m<0.5: a,pa,b,pb,m=b,pb,a,pa,1-m     # a kazanan
      need=SIG*(Pinv(0.70)-Pinv(min(m,0.995)))  # <0, kazananın ln avantajındaki gerekli düşüş
      step=need*0.7
      if pa!='def':   # kazanan olağan dışı → rakibe özgü karşı-fren (z), tavan: d+z ≥ −0,2
        pf=PF[pa]; d=getd(L,pf,a,si); z=min(0,getz(L,pf,a,b,si)); oda=-0.2-(d+z)
        if oda<-0.004: setz(L,pf,a,b,si,z+max(step,oda)); continue
      if pb!='def':   # kaybeden olağan dışı → seçilmemesi için genel fren (d)
        pf=PF[pb]; d=getd(L,pf,b,si)
        if d>-0.196: setd(L,pf,b,si,d-0.04); continue
      addx(L,a,b,si,step*0.6)   # iki taraf da olağan ya da frenler tavanda → çift freni (x)
  if not n: break
json.dump(patch,open(sys.argv[2],'w')); print(json.dumps(patch))
