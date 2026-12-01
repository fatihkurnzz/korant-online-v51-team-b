import sys
p=sys.argv[1]; s=open(p).read()
R=[
("if (['hancer','yay'].includes(S.tree) && !(this.v >= 50 && S.tree==='hancer' && S.sc!=='mag')) m+= k*w*clamp(u.maxHp/Math.max(1,u.atk)/5-1,0,1);",
 "if (['hancer','yay'].includes(S.tree) && !(this.v >= 50 && S.tree==='hancer' && S.sc!=='mag') && !(S.tree==='yay' && !this.yayStat())) m+= k*w*clamp(u.maxHp/Math.max(1,u.atk)/5-1,0,1);"),
("        if (S.tree==='yay' && S.sc!=='mag') {\n          const w47","        if (S.tree==='yay' && S.sc!=='mag' && this.yayStat()) {\n          const w47"),
("      if(u.specPath==='nisanci' && !f.magic) {\n        const w=Math.max(0,Math.min(1,(u.lvl-58)/7));","      if(u.specPath==='nisanci' && !f.magic && this.yayStat()) {\n        const w=Math.max(0,Math.min(1,(u.lvl-58)/7));"),
]
for a,b in R:
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
a="  defLvlT(u) {"
assert s.count(a)==1
s=s.replace(a,"""  // v91: Keskin Nişancı (yay ağacı) hasarı yalnız saldırıyla doğrusal ölçeklenir. v47–v81 araştırma çarpanları (A68 yay payı, A71 yay,
  // A101) yay vuruşunu azami can / saldırı oranına bağlıyordu: can yığan nişancı daha çok vuruyor, saldırı kurulumu işlevsiz kalıyordu
  // (Sv30 ölçümü: saldırı kurulumu olağan rakiplere karşı %4–6). v≤90 kayıtları eski yoldan oynar.
  yayStat() { return this.v < 91; }
"""+a)
open(p,'w').write(s); print('yay ok')
