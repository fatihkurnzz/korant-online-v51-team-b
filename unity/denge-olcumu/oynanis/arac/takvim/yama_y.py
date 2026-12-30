# Ölçüm kopyası: bölüm seviyeleri dışarıdan (BOLUM="z2;z3;z4", boşsa kilit yok ve eski set dağılımı) + oyuncu kilidi tanır.
import re,shutil
G='/dev/shm/k/oy_b/s/'; Y='/tmp/claude-0/s/333146627877/scratchpad/oynanis/yayma/'
def deg(f,*cift):
    t=open(G+f,encoding='utf-8-sig').read()
    for a,b in cift:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(G+f,'w',encoding='utf-8').write(t)
k=open(Y+'Kurallar_BolumSeviyesi.cs',encoding='utf-8').read()
i=k.index('internal static readonly int[][] BolumSeviyeleri={'); j=k.index('};',i)+2
k=k[:i]+'''internal static readonly int[][] BolumSeviyeleri=Oku_();
        static int[][] Oku_(){ string s=System.Environment.GetEnvironmentVariable("BOLUM"); if(string.IsNullOrEmpty(s)) return new[]{new[]{1},new[]{1},new[]{1},new[]{1}}; var l=new System.Collections.Generic.List<int[]>{new[]{1}}; foreach(var x in s.Split(';')) l.Add(System.Array.ConvertAll(x.Split(','),int.Parse)); return l.ToArray(); }'''+k[j:]
open(G+'motor/Kurallar_BolumSeviyesi.cs','w',encoding='utf-8').write(k)
deg('motor/Kurallar_calc.cs',('''                z6_z = Oku(z10_ayir, 0);
                z7_n = Oku(z10_ayir, 1);
''','''                z6_z = Oku(z10_ayir, 0);
                z7_n = Oku(z10_ayir, 1);
                if (AsamaSeviyeKilidi(z3_p, z6_z, z7_n, z5_tier) > 0)
                {
                    return Yanlis;
                }
'''))
deg('motor/Kurallar_GorevSeti.cs',('internal static readonly (string gorev,int set,string parca)[] GorevSetiDagilimi={','internal static readonly (string gorev,int set,string parca)[] GorevSetiDagilimi=Tasi_(new (string gorev,int set,string parca)[]{'),
 ('("m43",45,"kupe"),("m43",45,"kupe")};','''("m43",45,"kupe"),("m43",45,"kupe")});
        static (string gorev,int set,string parca)[] Tasi_((string gorev,int set,string parca)[] l){ if(string.IsNullOrEmpty(System.Environment.GetEnvironmentVariable("BOLUM"))) return l; var c=new List<(string gorev,int set,string parca)>(); foreach(var x in l){ if(x.gorev=="m40"){ c.Add(x); c.Add(("m40",45,"legs")); } else if(x.gorev=="m45") c.Add(("m33",45,x.parca)); else if(x.gorev=="m46") c.Add(("m35",45,x.parca)); else if(x.gorev!="m48") c.Add(x); } return c.ToArray(); }'''))
deg('Politika.cs',('bool SinirDene(){ string s=Sinir(); if(s==null) return false;','bool Kilitli(string s)=>s!=null&&Kd(s)==0&&K.AsamaSeviyeKilidi(p,s,0d)>0; bool SinirDene(){ string s=Sinir(); if(s==null||Kilitli(s)) return false;'),
 ('for(int i=0;i<300&&!Dolu&&!bitti&&Sinir()!=null;i++){','for(int i=0;i<300&&!Dolu&&!bitti&&Sinir()!=null&&!Kilitli(Sinir());i++){'))
print('YAYMA YAMASI TAMAM')
