q=[l.rstrip('\n') for l in open('q.txt') if l.strip()]; k=[l for l in q if 'kar.sh' in l]; y=[l for l in q if 'gnyap' in l]; d=[l for l in q if l not in k and l not in y]; out=[]
while k or y or d:
    for L,n in((k,2),(y,1),(d,1)): out+=L[:n]; del L[:n]
open('q.txt','w').write('\n'.join(out)+'\n'); print(len(out))
