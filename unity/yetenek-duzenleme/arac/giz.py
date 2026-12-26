f='Scripts/Motor/Kurallar_skills.cs';s=open(f,encoding='utf-8').read()
g=', Cagir(_skills_st, D("invis"), D(%sd), D(1d), D("self"))'
for a,t in (('D("Hide"), D("self"), D(4d), D("buff"), Dizi(Cagir(_skills_st, D("ward"), D(1d), D(1d), D("self"))','1'),('D("Invisibility"), D("self"), D(6d), D("buff"), Dizi(Cagir(_skills_st, D("ward"), D(1d), D(1d), D("self")), Cagir(_skills_st, D("atkUp"), D(1d), D(1d), D("self"))','2')):
    assert s.count(a)==1;s=s.replace(a,a+g%t)
open(f,'w',encoding='utf-8').write(s)
