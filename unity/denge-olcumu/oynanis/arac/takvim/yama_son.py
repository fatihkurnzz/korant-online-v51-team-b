# Son ölçüm kopyası: oyunun kendi kodu (kilit, ustalık, dönüş içinde); yalnız sanal oyuncu kilidi tanır, gün kaydına ustalık yazılır, USTGUN kadar 65 sonrası oynanır.
G='/dev/shm/k/oy_b/s/'
def deg(f,*cift):
    t=open(G+f,encoding='utf-8-sig').read()
    for a,b,*n in cift:
        assert t.count(a)==(n[0] if n else 1),(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(G+f,'w',encoding='utf-8').write(t)
deg('Politika.cs',('bool SinirDene(){ string s=Sinir(); if(s==null) return false;','bool Kilitli(string s)=>s!=null&&Kd(s)==0&&K.AsamaSeviyeKilidi(p,s,0d)>0; static readonly int USTGUN=int.Parse(Environment.GetEnvironmentVariable("USTGUN")??"0"); bool SinirDene(){ string s=Sinir(); if(s==null||Kilitli(s)) return false;'),
 ('for(int i=0;i<300&&!Dolu&&!bitti&&Sinir()!=null;i++){','for(int i=0;i<300&&!Dolu&&!bitti&&Sinir()!=null&&!Kilitli(Sinir());i++){'),
 ('if(Sinir()==null&&!bitti){ bitti=true; Olay("kademe","Yaman bitti, 65 sonrası "','if(Sinir()==null&&!bitti&&gunNo>=gun65+USTGUN){ bitti=true; Olay("kademe","Yaman bitti, 65 sonrası "',2),
 ('"\\"xp\\":"+N(L("xp")),','"\\"xp\\":"+N(L("xp")),"\\"ust\\":"+N(p2_("x")),"\\"ustS\\":"+N(p2_("sx")),'),
 ('   void GunYaz(){','   double p2_(string a){ V u=Kurallar.Oku(p,"ust"); if(u.BosMu) return 0; V v=Kurallar.Oku(u,a); return v.BosMu?0:v.Sayi; }\n   void GunYaz(){'))
print('SON YAMA TAMAM')
