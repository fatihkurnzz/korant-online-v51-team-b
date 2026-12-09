"""Hedefli tur değerlendirmesi: (1) yalnız ölçülen seviyeler KS1 (resmî evaluate_ks1, incomplete_ok);
(2) birleşik tanı: ölçülen seviyeler + kalan seviyeler taban (varsayılan T2) ham (dokunulmayan satırlar bayt-aynı); (3) öngörü–ölçüm."""
import json,gzip,sys,os,math
sys.path.insert(0,'/home/user/korant-online-v51-team-b/test/denge'); import r28_ozet
KS=json.load(open('/home/user/korant-online-v51-team-b/test/denge/KS1_KABUL_TANIMI.json'))
T1=os.environ.get('TABAN','/home/user/korant-online-v51-team-b/docs/B_KOORDINASYON/rev04_r2829/kanit/T2/ham/')
H=sys.argv[1]; pred=json.load(open(sys.argv[2])) if len(sys.argv)>2 else None
def load(p): return json.load(gzip.open(p) if p.endswith('.gz') else open(p))
olc={}
for pr in ['r28','r29']:
  for f in sorted(os.listdir(H)):
    if f.startswith(pr+'-L') and (f.endswith('.json') or f.endswith('.json.gz')):
      L=int(f.split('-L')[1].split('.')[0]); olc[(pr,L)]=load(os.path.join(H,f))
sonuc={}
for pr in ['r28','r29']:
  Ls=sorted(L for p,L in olc if p==pr); rows=[r for L in Ls for r in olc[(pr,L)]['rows']]
  o=r28_ozet.evaluate_ks1(rows,KS,incomplete_ok=True)
  print(f'== {pr} ölçülen {Ls}: status {o["status"]} ihlal {o["ihlal_sayisi"]}'); [print('   ',v) for v in o['ihlaller']]
  # birleşik
  allrows=list(rows)
  for L in range(12,66):
    if L not in Ls: allrows+=load(T1+f'{pr}-L{L}.json.gz')['rows']
  ob=r28_ozet.evaluate_ks1(allrows,KS,incomplete_ok=False)
  print(f'   birleşik (ölçülen + taban kalan): status {ob["status"]} ihlal {ob["ihlal_sayisi"]} ks1 {json.dumps(ob.get("ks1_ozet"),ensure_ascii=False)}')
  for v in ob['ihlaller']: print('     ',v)
  sonuc[pr]={'olculen':{'status':o['status'],'ihlaller':o['ihlaller'],'ks1':o.get('ks1_ozet')},'birlesik':{'status':ob['status'],'ihlaller':ob['ihlaller'],'ks1':ob.get('ks1_ozet'),'makro':ob.get('makro')}}
  if pr=='r29':
    for L in Ls: print('   seçim',L,olc[(pr,L)]['secimler'][str(L)])
# öngörü–ölçüm
if pred:
  Phi=lambda z:0.5*(1+math.erf(z/math.sqrt(2)))
  def Pinv(p):
    lo,hi=-8,8
    for _ in range(60):
      m=(lo+hi)/2; lo,hi=(m,hi) if Phi(m)<p else (lo,m)
    return (lo+hi)/2
  for pr in ['r28','r29']:
    dif=[];sh=[]
    for x in pred[pr]['pair']:
      if (pr,x['L']) not in olc: continue
      d=olc[(pr,x['L'])]; c=[0,0]
      for r in d['rows']:
        if r['stratum']==x['st'] and r['a']==x['a'] and r['b']==x['b']: c[0]+=1 if r['actual']=='a' else 0.5 if r['actual']=='D' else 0; c[1]+=1
      m=100*c[0]/c[1]; dif.append(m-x['p'])
    import statistics as S
    print(pr,'öngörü−ölçüm hücre: ort %.2f sd %.2f n %d'%(S.mean(dif),S.pstdev(dif),len(dif)))
json.dump(sonuc,open(os.path.join(H,'degerlendirme.json'),'w'),ensure_ascii=False,indent=1)
