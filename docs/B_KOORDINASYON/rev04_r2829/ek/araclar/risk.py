import json,sys,math
K=json.load(open('/home/user/korant-online-v51-team-b/test/denge/KS1_KABUL_TANIMI.json'))['specialist']['roles']
o=json.load(open(sys.argv[1])); sc=float(sys.argv[2]) if len(sys.argv)>2 else 1.0
Phi=lambda z:0.5*(1+math.erf(z/math.sqrt(2)))
for pr,sc_,ss in [('r28',3.9,1.45),('r29',3.6,1.9)]:
  E=0;lst=[]
  for x in o[pr]['pair']:
    s=sc_*sc*(1.4 if x.get('deg') else 1)
    p=Phi((20-x['p'])/s)+Phi((x['p']-80)/s); E+=p
    if p>0.03: lst.append((x['L'],x['a'][:3]+'-'+x['b'][:3],x['st'][:3],round(x['p'],1),round(p,2)))
  Es=0
  for x in o[pr]['sp']:
    lo,hi=K[x['a']]['absolute_score_inclusive']; p=Phi((lo-x['s'])/(ss*sc))+Phi((x['s']-hi)/(ss*sc)); Es+=p
    if p>0.03: lst.append((x['L'],x['a'],round(x['s'],1),round(p,2)))
  print(pr,'E[çift ihlal]=%.2f E[uzm ihlal]=%.2f'%(E,Es)); print('  ',lst)
