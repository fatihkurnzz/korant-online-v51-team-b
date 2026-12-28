SESSIZ=1
exec(open('/tmp/claude-0/s/333146627877/scratchpad/denge6/tablo6.py').read().split("if __name__=='__main__'")[0])
print('sv   '+' '.join(f'{y[:5]:>6}' for y in Y))
A={y:{} for y in Y}
for l in range(10,66):
    for y in Y: v=[x for b in D1 for x in D1[b].get((y,l),[])]; A[y][l]=(100*st.mean(v),len(v)) if v else (None,0)
    print(l,'  '.join(f"{A[y][l][0]:5.0f}" if A[y][l][0] is not None else '   - ' for y in Y),A['sur'][l][1])
for y in Y:
    s=[]
    for l in range(12,64):
        a=st.mean(A[y][q][0] for q in(l-2,l-1,l)); b=st.mean(A[y][q][0] for q in(l+1,l+2,min(65,l+3))); s.append((round(b-a),f'{l}→{l+1}'))
    print(y,sorted(s,key=lambda q:-abs(q[0]))[:6])
