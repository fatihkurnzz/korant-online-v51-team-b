q=[l.rstrip('\n') for l in open('q.txt') if l.strip()]; y=[l.rstrip('\n') for l in open('bst_isler.txt')]; k=next(i for i,l in enumerate(q) if 'kar2.sh' in l)
open('q.txt','w').write('\n'.join(q[:k]+y+q[k:])+'\n'); print(k,len(q)+8)
