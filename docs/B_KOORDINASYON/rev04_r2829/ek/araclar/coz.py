# Kenar payı çözücü: ana düzeltmeler + duvar riski p>ESIK olan hücrelere yerel x/y dürtüsü (öngörücüyle yinelemeli)
import json,subprocess,math,sys
K=json.load(open('/home/user/korant-online-v51-team-b/test/denge/KS1_KABUL_TANIMI.json'))['specialist']['roles']
Phi=lambda z:0.5*(1+math.erf(z/math.sqrt(2)))
def Pinv(p):
  lo,hi=-8,8
  for _ in range(60):
    m=(lo+hi)/2; lo,hi=(m,hi) if Phi(m)<p else (lo,m)
  return (lo+hi)/2
SIG=0.15; ESIK=float(sys.argv[3]) if len(sys.argv)>3 else 0.03
patch=json.load(open(sys.argv[1]))
def run(p):
  json.dump(p,open('_p.json','w')); subprocess.run(['node','predict.mjs','all','_p.json'],env={'PATH':'/usr/local/bin:/usr/bin:/bin','DUMP':'_d.json'},stdout=subprocess.DEVNULL,check=True); return json.load(open('_d.json'))
def risks(o):
  r=[]
  for pr,sc,ss in [('r28',3.9,1.45),('r29',3.6,1.9)]:
    for x in o[pr]['pair']:
      s=sc*(1.4 if x.get('deg') else 1); p=Phi((20-x['p'])/s)+Phi((x['p']-80)/s)
      if p>ESIK: r.append(('pair',pr,x,p))
    for x in o[pr]['sp']:
      lo,hi=K[x['a']]['absolute_score_inclusive']; p=Phi((lo-x['s'])/ss)+Phi((x['s']-hi)/ss)
      if p>ESIK: r.append(('sp',pr,x,p))
  return r
def add(lst,key,val):
  if max(abs(v) for v in val)<0.004: return
  val=[round(v/0.005)*0.005 if abs(v)>=0.005 else (0.005 if v>0 else -0.005 if v<0 else 0) for v in val]
  for e in lst:
    if tuple(e[:len(key)])==tuple(key): 
      for i in range(len(val)): e[len(key)+i]=round(e[len(key)+i]+val[i],4)
      return
  lst.append(list(key)+[round(v,4) for v in val])
for it in range(6):
  o=run(patch); rk=risks(o)
  E=sum(p for *_,p in rk)
  print('tur',it,'riskli',len(rk),'E~%.2f'%E,[(k,pr,x['L'],x['a'][:3]+('-'+x['b'][:3]+'/'+x['st'][:3] if k=='pair' else ''),round(x['p'] if k=='pair' else x['s'],1)) for k,pr,x,p in rk])
  if not rk: break
  done=set()
  for k,pr,x,p in rk:
    if k=='pair':
      key=(x['L'],x['a']+'-'+x['b'],x['st'])
      if key in done: continue
      done.add(key); v=x['p']/100; tgt=0.28 if v<0.5 else 0.72
      d=SIG*(Pinv(tgt)-Pinv(min(max(v,0.002),0.998)))
      add(patch.setdefault('x',[]),(x['L'],x['a']+'-'+x['b']),[d,0] if x['st']=='standard4' else [0,d])
    else:
      key=(x['L'],x['a'])
      if key in done: continue
      done.add(key); lo,hi=K[x['a']]['absolute_score_inclusive']; tgt=(lo+4) if x['s']<(lo+hi)/2 else (hi-4)
      d=SIG*(Pinv(tgt/100)-Pinv(x['s']/100))*1.3
      add(patch.setdefault('y',[]),(x['L'],x['a']),[d,d])
json.dump(patch,open(sys.argv[2],'w'),indent=0); print(json.dumps(patch))
