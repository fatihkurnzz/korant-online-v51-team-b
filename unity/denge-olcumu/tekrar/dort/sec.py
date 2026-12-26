# aday kümelerden seçilenleri tek dosyada toplar: python3 sec.py cikti "uzm:sv,sv=aday;..."   (yazılmayanlar oyunun kendi seçimi)
import sys,glob
A={}
for ad in('ana','yan'):
    for l in open(f'aday/{ad}.txt'): p=l.strip().split('|'); A[ad,p[3],p[2]]=l
for ad in('el2','eld','el3'):
    for f in glob.glob('ham/kk_*/l0.txt'):
        for l in open(f):
            if l.startswith('KIT|'): p=l.strip().split('|'); A.setdefault((p[1]+'|'+p[4],p[3],p[2]),l)
def ac(ad,y,sv):
    if (ad,y,sv) in A: return A[ad,y,sv]
    pr=[l.strip().split('|') for l in open(f'aday/{ad}.txt')]; q=[p for p in pr if p[3]==y and p[2]==sv][0]; ls=q[4].split(',')
    c=[l for (k,yy,s),l in A.items() if yy==y and s==sv and k.split('|')[0]==q[1] and '|' in k and set(l.strip().split('|')[4].split(','))<=set(ls)]
    c=[l for l in c if [x for x in ls if x in l.strip().split('|')[4].split(',')]==l.strip().split('|')[4].split(',')]
    assert c,(ad,y,sv); return sorted(c,key=lambda l:[ls.index(x) for x in l.strip().split('|')[4].split(',')])[0]
o=[]
for t in sys.argv[2].split(';'):
    k,ad=t.split('='); y,svs=k.split(':'); o+=[ac(ad,y,sv) for sv in svs.split(',')]
open(sys.argv[1],'w').writelines(o); print(''.join(o))
