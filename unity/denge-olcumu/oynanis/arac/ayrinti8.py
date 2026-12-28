import json,glob,sys,os,collections,statistics as st
B='/tmp/claude-0/s/333146627877/scratchpad/oynanis/'
Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
def oku(kip,y):
    R=[]
    for t in range(1,9):
        b=f'{B}{kip}/{y}-{t}'
        if not os.path.exists(b+'.son.json'): continue
        R.append(dict(t=t,gun=[json.loads(x) for x in open(b+'.gun.jsonl')],olay=[x.rstrip('\n').split('|',3) for x in open(b+'.olay.txt')],sefer=[x.strip().split('|') for x in open(b+'.sefer.txt')],asama=[x.split() for x in open(b+'.asama.txt')],ret=open(b+'.ret.txt').read(),son=json.load(open(b+'.son.json')),mq=[x.split() for x in open(b+'.mq.txt')]))
    return R
def m(l,n=0): return (round(st.median(l),n) if n else int(round(st.median(l)))) if l else '-'
def ozet(kip):
    print('=====',kip)
    for y in Y:
        R=oku(kip,y)
        if not R: continue
        gx=lambda k:[next((g['gun'] for g in r['gun'] if g['sv']>=k),99) for r in R]
        sb=[next(((g['gun'],g['sv']) for g in r['gun'] if g['sinir']=='bitti'),(99,99)) for r in R]
        dk=[sum(g['dk'] for g in r['gun']) for r in R]
        bo=[sum(1 for x in r['sefer'] if x[3]=='boss' and x[5]=='0') for r in R]; ka=[sum(1 for x in r['sefer'] if x[3]=='gate' and x[5]=='0') for r in R]
        mb=[sum(int(a[1])-int(a[2]) for a in r['asama']) for r in R]
        es=[sum(1 for o in r['olay'] if o[2]=='esya' and 'EŞSİZ düştü' in o[3]) for r in R]
        hm=[st.mean([float(x[8]) for x in r['sefer'] if x[3]=='boss' and x[5]=='1' ]) for r in R]
        print(y,len(R),'Sv10/20/30/40/50/60/65 gün',[m(gx(k)) for k in (10,20,30,40,50,60,65)],'sefer bitti',sb,'dk',m(dk),'ilk3gün dk',m([sum(g['dk'] for g in r['gun'][:3]) for r in R]),'boss yenilgi',bo,'kapı',ka,'eşsiz',es,'boss hamle',m(hm),'son güç',m([r['gun'][-1]['guc'] for r in R]))
for k in sys.argv[1:]: ozet(k)
