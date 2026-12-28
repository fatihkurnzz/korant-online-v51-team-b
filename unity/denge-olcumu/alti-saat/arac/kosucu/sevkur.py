B='10,13,16,20,23,26,30,33,36,40,43,46,50,53,56,60,62,65'; K='yaran|16,yaran|20,yaran|23,yaran|26,agu|10,agu|13,agu|16,agu|20,agu|23,alaz|13,boran|36'
HEP=','.join(map(str,range(10,66))); O=f"IK=gen28 bash olc.sh"; X=f"SEC=/dev/shm/k/b6/sec_all BANT={B} 'KOTU={K}'"
L=[]
def J(kl,cy,ns,dn,n,ek,rest): return [f"{O} {kl} {cy} {i} {ns} {dn} {n} {ek} {rest}" for i in range(ns)]
g=[J('sev','-',5,'dnpvp',16,'_iyi',f'{X} DB=iyi DL={HEP} TO=100000'),J('sev','-',5,'dnpvp',16,'_essiz',f'{X} DB=essiz DL={HEP} TO=100000'),J('sev','-',5,'dnpve',12,'_iyi',f'{X} DB=iyi DSV={HEP} TO=100000'),J('sev','-',5,'dnpve',12,'_essiz',f'{X} DB=essiz DSV={HEP} TO=100000'),J('sev','-',3,'dnpve',12,'_zayif',f'{X} DB=zayif DSV={HEP} TO=100000'),J('sev','-',3,'dnpvp',8,'_zayif',f'{X} DB=zayif DL={HEP} TO=100000'),
 J('sev','-',5,'dnpve',48,'_zor',f'ZOR=1 DB=orta,iyi,essiz,ust TO=100000'),J('dort/anit_serbest','-',7,'tana',120,'','KIP=anit DIZ=serbest DB=iyi,essiz KIT1=aday/secim_anit.txt SV=26,36,46,56,65 TO=100000'),J('dort/banner_serbest','-',7,'tana',120,'','KIP=banner DIZ=serbest DB=iyi,essiz KIT1=aday/secim_banner.txt SV=26,36,46,56,65 TO=100000'),
 J('dort/anit_sinif','-',7,'tana',120,'','KIP=anit DIZ=sinif DB=iyi,essiz KIT1=aday/secim_anit.txt SV=26,36,46,56,65 TO=100000'),J('dort/banner_sinif','-',7,'tana',120,'','KIP=banner DIZ=sinif DB=iyi,essiz KIT1=aday/secim_banner.txt SV=26,36,46,56,65 TO=100000'),
 J('gen','-',3,'cykip',10,'','DB=iyi,essiz TO=100000'),J('gen','-',5,'dnfark',8,'_etaki',f'{X} DB=etaki,ezirh DR=iyi DSV={B} TO=100000'),J('gen','-',3,'gnsev',1000,'_pvp','HED=pvp SV=10,15,20,25,30,35,40,45,50,55,60,65 TO=100000'),
 J('cps','hepsi',3,'dnpvp',12,'_cps','DB=iyi,essiz DL=10,15,20,25,30,35,40,45,50,55,60,65 TO=100000'),J('cps','sinif',3,'dnpve',24,'_cps','ZOR=1 DB=iyi,essiz TO=100000')]
import itertools
new=[x for t in itertools.zip_longest(*g) for x in t if x]
q=[l.rstrip('\n') for l in open('q.txt') if l.strip()]; out=[]
while q or new: out+=q[:2]; q=q[2:]; out+=new[:1]; new=new[1:]
open('q.txt','w').write('\n'.join(out)+'\n'); print(len(out))
