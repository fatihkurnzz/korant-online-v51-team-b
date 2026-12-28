# kuyruk: dnsec önce, sonra 2 karakter + 1 geniş ölçüm sırayla
import sys
q=[l.strip() for l in open('/dev/shm/k/b6/q.txt') if l.strip()]; g=[l.strip() for l in open('/dev/shm/k/b6/ara.txt') if l.strip()]
s=[l for l in q if 'dnsec' in l]; k=[l for l in q if 'kar.sh' in l]; r=[l for l in q if l not in s and l not in k]; out=s+r
while k or g:
    out+=k[:2]; k=k[2:]; out+=g[:1]; g=g[1:]
    if not k: out+=g; g=[]
open('/dev/shm/k/b6/q.txt','w').write('\n'.join(out)+'\n'); print(len(out))
