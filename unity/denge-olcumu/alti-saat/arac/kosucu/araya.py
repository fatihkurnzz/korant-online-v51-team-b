import sys
q=[l.rstrip('\n') for l in open('q.txt') if l.strip()]; y=[l.rstrip('\n') for l in open('puan_isler.txt')]; s=[i for i,l in enumerate(q) if 'kvs.sh' in l]; k=(s[-1]+1) if s else 0
out=q[:k]+y+q[k:]; open('q.txt','w').write('\n'.join(out)+'\n'); print(k,len(out))
