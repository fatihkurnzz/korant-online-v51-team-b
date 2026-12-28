import json,glob,collections,statistics as st
D=collections.defaultdict(list)
D_='/tmp/claude-0/s/333146627877/scratchpad/denge6/'
exec(open(D_+'tablo6.py').read().split("if __name__=='__main__'")[0])
ex=0
A=collections.defaultdict(list)
for f in glob.glob('/dev/shm/k/b6/h/gen/dnfark_silah_*.jsonl')+glob.glob('/dev/shm/k/b6/h/gen/dnfark*_silah*.jsonl'):
    for l in open(f):
        r=json.loads(l); 
        if ex==0: print(f,r); ex=1
        A[(r.get('b'),r.get('y') or r.get('a'),r['sv'])].append(r)
print(len(A)); 
for y in('yaran','agu'):
    print(y,[(sv,round(100*(st.mean(float(q['w']=='A') for q in A[('esilah',y,sv)])-st.mean(float(q['w']=='A') for q in A[('iyi',y,sv)])))) for sv in sorted({k[2] for k in A}) if A[('esilah',y,sv)] and A[('iyi',y,sv)]])
E_=json.load(open('/dev/shm/k/b6/an2/esya_tablo.json')); S={l.split('|')[1]:int(l.split('|')[2]) for l in open('/dev/shm/k/b6/an2/stat.txt') if l.startswith('ST|')}
for y in('yaran','agu','nisanci','otaci','alaz','sur'):
    print(y); 
    for b in('alt','ust','tum'):
        print('  ',b,sorted([(S.get(q[0],0),q[1],round(q[2]),round(q[3])) for q in E_[f'pvp|{b}|sinif|{y}|wr'] if S.get(q[0],0)<=30 or '★' in q[1]])[:60])
