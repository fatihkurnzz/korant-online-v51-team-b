import sys
p=sys.argv[1]; s=open(p).read()
R=[
("if (this.v >= 39 && this.soloPvp() && S.tree === 'ates' && S.sc === 'mag') {","if (this.v >= 39 && this.soloPvp() && this.sx() && S.tree === 'ates' && S.sc === 'mag') {"),
("if (this.v >= 39 && this.soloPvp() && S.tree === 'hancer') {","if (this.v >= 39 && this.soloPvp() && this.sx() && S.tree === 'hancer') {"),
("if (this.v >= 47 && this.soloPvp() && u.lvl > 20) {","if (this.v >= 47 && this.soloPvp() && this.sx() && u.lvl > 20) {"),
("if (this.v >= 50 && this.soloPvp() && u.lvl > 20 && S.tree === 'hancer' && S.sc !== 'mag') {","if (this.v >= 50 && this.soloPvp() && this.sx() && u.lvl > 20 && S.tree === 'hancer' && S.sc !== 'mag') {"),
("        if (S.tree==='yay' && S.sc!=='mag') {\n          const w47","        if (S.tree==='yay' && S.sc!=='mag' && this.sx()) {\n          const w47"),
("        if (S.sc==='mag' && ['ates','yildirim'].includes(S.tree)) {\n          const q=Math.max(1,u.mag), k=12*L","        if (S.sc==='mag' && ['ates','yildirim'].includes(S.tree) && this.sx()) {\n          const q=Math.max(1,u.mag), k=12*L"),
("S.tree==='hancer' ? 1+early*Math.min(.35,.045*u.maxHp/Math.max(1,u.atk))","S.tree==='hancer' ? (this.sx() ? 1+early*Math.min(.35,.045*u.maxHp/Math.max(1,u.atk)) : 1)"),
("if(S.tree==='hucum' && S.sc!=='mag' && (this.v<82 || u.specPath!=='yaran')) {\n          const add","if(S.tree==='hucum' && S.sc!=='mag' && this.sx() && (this.v<82 || u.specPath!=='yaran')) {\n          const add"),
("const eff=Math.max(u.atk,1.02*u.mag+(this.v>=66 ? 1.2*Math.max(0,u.mag-720) : 0));","const eff=Math.max(u.atk,1.02*u.mag+(this.v>=66 && this.sx() ? 1.2*Math.max(0,u.mag-720) : 0));"),
("if (u.specPath==='yaran' && S.tree==='hucum' && S.sc!=='mag') {\n          const eff=Math.max(u.atk,Math.min(1.8*u.atk,0.7*u.atk+0.1*u.maxHp));","if (u.specPath==='yaran' && S.tree==='hucum' && S.sc!=='mag' && this.sx()) {\n          const eff=Math.max(u.atk,Math.min(1.8*u.atk,0.7*u.atk+0.1*u.maxHp));"),
("if(this.v>=82 && this.soloPvp() && this.defSpec(u)==='otaci' && S.sc!=='mag' && u.lvl<50) {","if(this.v>=82 && this.soloPvp() && this.sx() && this.defSpec(u)==='otaci' && S.sc!=='mag' && u.lvl<50) {"),
("const eff=Math.max(u.atk,1.02*u.mag+1.2*Math.max(0,u.mag-720));\n          const raw=u.atk+wp*(eff-u.atk);\n          const compressed=raw+w*(a+.08*(raw-a)-raw);","const eff=Math.max(u.atk,1.02*u.mag+(this.sx() ? 1.2*Math.max(0,u.mag-720) : 0));\n          const raw=u.atk+wp*(eff-u.atk);\n          const compressed=this.sx() ? raw+w*(a+.08*(raw-a)-raw) : raw;"),
("      if(su==='sur' && !f.magic) {\n        const x=Math.max(0,Math.min(1,(u.atk-16*u.lvl)/(11*u.lvl)));","      if(su==='sur' && !f.magic && this.sx()) {\n        const x=Math.max(0,Math.min(1,(u.atk-16*u.lvl)/(11*u.lvl)));"),
("      if(this.defSpec(t)==='otaci' && f.magic) {\n        const w=Math.max(0,Math.min(1,(t.lvl-60)/5));\n        const x=Math.max(0,Math.min(1,(t.def-9*t.lvl)/(4*t.lvl)));","      if(this.defSpec(t)==='otaci' && f.magic && this.sx()) {\n        const w=Math.max(0,Math.min(1,(t.lvl-60)/5));\n        const x=Math.max(0,Math.min(1,(t.def-9*t.lvl)/(4*t.lvl)));"),
("      if(su==='sur' && !f.magic) {\n        const x=Math.max(0,Math.min(1,(u.atk-13*u.lvl)/(8*u.lvl)));","      if(su==='sur' && !f.magic && this.sx()) {\n        const x=Math.max(0,Math.min(1,(u.atk-13*u.lvl)/(8*u.lvl)));"),
("      if(t.specPath==='yaran' && f.magic) {\n        const w=Math.max(0,Math.min(1,(t.lvl-58)/7));","      if(t.specPath==='yaran' && f.magic && this.sx()) {\n        const w=Math.max(0,Math.min(1,(t.lvl-58)/7));"),
("      if(u.specPath==='nisanci' && !f.magic) {\n        const w=Math.max(0,Math.min(1,(u.lvl-58)/7));","      if(u.specPath==='nisanci' && !f.magic && this.sx()) {\n        const w=Math.max(0,Math.min(1,(u.lvl-58)/7));"),
]
for a,b in R:
    n=s.count(a)
    assert n==1,(n,a[:80])
    s=s.replace(a,b)
a="  defLvlT(u) {"
assert s.count(a)==1
s=s.replace(a,"  // v91: Meydan'da stata göre değişen (kurulum algılayan) araştırma çarpanları kapalı; bkz. SUR_VE_R29_KOK_MEKANIK.md\n  sx() { return this.v < 91; }\n"+a)
open(p,'w').write(s)
print('ok',len(R))
