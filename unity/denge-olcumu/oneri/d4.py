import sys; sys.path.insert(0,'/tmp/claude-0/s/333146627877/scratchpad/denge2'); import dort,collections
from dort import K,oku,sec,ikili,fazla,etki
def tablo(kls,ad):
    E=oku(kls); n=sum(len(e['v']) for e in E.values()); print('##',ad,n,'savaş')
    for kip in('anit','banner'):
        sv=(46,56,65) if kip=='banner' else None; T=sec(E,kip,'serbest',None,sv)  # Sancak Sv 40'ta açılır; 
        if T: print(kip.ljust(8),'serbest',' '.join('  -  ' if fazla(T,y) is None else f"{100*fazla(T,y)[0]:3.0f}±{100*fazla(T,y)[1]:<2.0f}" for y in K))
        T=sec(E,kip,'sinif',None,sv)
        if T: print(kip.ljust(8),'sinif  ',' '.join(f"{x}>{y} "+('-' if ikili(T,x,y) is None else f"{100*ikili(T,x,y)[0]:.0f}±{100*ikili(T,x,y)[1]:.0f}") for x,y in(('sur','yaran'),('agu','nisanci'),('otaci','bozan'),('alaz','boran'))))
if __name__=='__main__':
    print(' '*17+' '.join(y[:6].rjust(6) for y in K))
    for d in sys.argv[1:]: tablo('/dev/shm/k/m/h/'+d if d[0]!='/' else d,d[-24:])
