G='/tmp/claude-0/s/333146627877/scratchpad/denge2/gt/aday/'; H='/tmp/claude-0/s/333146627877/scratchpad/denge2/hc/'
o=[]
def ek(cy,ikili,ad,deney,n,parca,ns,*ort): 
    for s in range(ns if parca is None else parca): o.append(' '.join([cy,str(s),str(ns),ikili,ad,deney,str(n),*ort]))
A=f'KIT1={G}secim_anit.txt KIP=anit'; B=f'KIT1={G}secim_banner.txt KIP=banner SV=46,56,65'
for cy in('hepsi','sinif'): ek(cy,'ck','kip','cykip',12,None,8,'X=1')
o.append('ACIK 0 1 ck kip cykip 12 X=1'); o.pop()
ek('acik','ck','kip','cykip',12,None,8,'X=1')
ek('hepsi','ck','dkit','cydkit',14,None,40,'X=1')
for ad,k in(('as1',A+' DIZ=sinif'),('af1',A+' DIZ=serbest'),('bs1',B+' DIZ=sinif'),('bf1',B+' DIZ=serbest')): ek('hepsi','cm',ad,'tana',100,None,8,'TO=100000',k)
for ad,k in(('as2',A+' DIZ=sinif'),('af2',A+' DIZ=serbest'),('bs2',B+' DIZ=sinif'),('bf2',B+' DIZ=serbest')): ek('hepsi','cm',ad,'tana',150,None,8,'TO=200000',k)
ek('hepsi','cm','zayif','tana',100,None,8,'TO=300000',f'KIP=anit KIT1={G}secim_anit.txt DIZ=serbest SV=26,36 DB=o0,o1,o2')
open(H+'kuyruk2.txt','w').write('\n'.join(o)+'\n'); print(len(o))
