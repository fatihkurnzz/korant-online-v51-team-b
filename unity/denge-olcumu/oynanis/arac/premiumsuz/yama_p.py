# Yapay oyuncuya oyuncu tipi ekler: GIRIS (günlük giriş saatleri), OTURUM_DK (oturum başına süre sınırı), PREM=1 (kazandığı yakutla Premium alır).
# Üçü de verilmezse oyuncu eskisiyle bire bir aynıdır.
import sys
f=(sys.argv[1] if len(sys.argv)>1 else '/dev/shm/k/oy_b/s/')+'Politika.cs'; s=open(f,encoding='utf-8').read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:80],s.count(a)); s=s.replace(a,b)
d('   bool Dolu=>Cagir(K._modes_farmRuns,p).Sayi>=100;','''   bool Dolu=>Cagir(K._modes_farmRuns,p).Sayi>=100||Sure;
   static readonly double OTDK=double.Parse(Environment.GetEnvironmentVariable("OTURUM_DK")??"0"); static readonly double[] GIRIS=(Environment.GetEnvironmentVariable("GIRIS")??"0,5,10.5,14.5").Split(',').Select(double.Parse).ToArray(); static readonly bool UYE=Environment.GetEnvironmentVariable("PREM")=="1";
   double oturumBas=0; bool Sure=>OTDK>0&&dkTum-oturumBas>=OTDK; readonly List<double> girEn=new(); readonly SortedDictionary<string,int> enK=new(StringComparer.Ordinal); int premAl=0; double yakutG=0;
   // Dört girişte her oturumun ayrı işi vardır; daha az girişte işler kalan oturumlara dağıtılır.
   bool Rol(int no,int r)=>GIRIS.Length>=4?no==r:GIRIS.Length==1||(GIRIS.Length==2?r/2==no:Math.Min(r,GIRIS.Length-1)==no);
   double Tier=>Cagir(K._state_premTier,p,(double)t).Sayi;
   void Premium(){ if(!UYE||Tier>0||O(p,"tut","end").BosMu||L("yakut")<500) return; double y=L("yakut"); if(!Olur(Yap("premium.buy","tier",1d))) return; premAl++; yakutG+=y-L("yakut"); if(y-L("yakut")!=500||Tier!=1){ Console.WriteLine("KURAL_BOZULDU premium"); Environment.Exit(8); } Olay("premium","Premium alındı: "+N(y)+" yakuttan 500"); }''')
d('   void Odul(){ ','   void Odul(){ Premium(); ')
# enerji hangi kaynaktan alındı
d('if(Olur(Yap("han.drink","id","corba"))) return;','if(Olur(Yap("han.drink","id","corba"))){ EnK("corba"); return; }')
d('if(Olur(Yap("npc.scroll","id","s:energy"))) return;','if(Olur(Yap("npc.scroll","id","s:energy"))){ EnK("tomar"); return; }')
d('if(S_(D,"shop_energy")<3&&L("yakut")>=30){ if(Olur(Yap("shop.buy","id","energy"))) return; }','if(S_(D,"shop_energy")<3&&L("yakut")>=30&&!(UYE&&Tier<1)){ if(Olur(Yap("shop.buy","id","energy"))){ EnK("yakut"); yakutG+=30; return; } }')
d('if(Olur(Yap("arena.shop","id","a_energy"))) return;','if(Olur(Yap("arena.shop","id","a_energy"))){ EnK("san"); return; }')
d('   void Enerji(){','   void EnK(string k)=>enK[k]=enK.GetValueOrDefault(k)+1;\n   void Enerji(){')
# süre sınırı: savaş yarıda kesilmez, yenisi başlatılmaz
d('for(int i=0;i<n;i++){ if(S_(O(p,"daily"),"arena")>=10) return;','for(int i=0;i<n;i++){ if(Sure||S_(O(p,"daily"),"arena")>=10) return;')
d('while(S_(O(p,"daily"),"well")<2){','while(!Sure&&S_(O(p,"daily"),"well")<2){')
d('while(L("seals")>=1){','while(!Sure&&L("seals")>=1){')
d('while(S_(O(p,"daily"),"rift")<3){','while(!Sure&&S_(O(p,"daily"),"rift")<3){')
d('foreach(V C in Gez(K._destan_DESTAN)){','foreach(V C in Gez(K._destan_DESTAN)){ if(Sure) return;')
# oturum
d('oturumDeneme=0; Giris(); Odul(); Gelis(); if(no==0||no==2) Destan(); Boss(); if(no==1) Meydan(5); if(no!=2) Zindan(); Gelis();','oturumDeneme=0; oturumBas=dkTum; girEn.Add(Math.Floor(L("energy"))); Giris(); Odul(); Gelis(); if(Rol(no,0)||Rol(no,2)) Destan(); if(OTDK>0) Kisa(no); else Boss(); void Yan(){ if(Rol(no,1)) Meydan(5); if(Rol(no,0)||Rol(no,1)||Rol(no,3)) Zindan(); } if(OTDK<=0) Yan(); Gelis();')
d('if(no==3){ OrsGorev(); GorevOrs(); Balik(); Meydan(3); }','if(OTDK>0) Yan(); if(Rol(no,3)){ OrsGorev(); GorevOrs(); Balik(); Meydan(3); }')
d('if(Lv>=65){ if(gun65==0){ gun65=gunNo; dk65=dkTum; Olay("seviye","Sv 65!"); }','Son65(); if(false){ if(gun65==0){ gun65=gunNo; dk65=dkTum; Olay("seviye","Sv 65!"); }')
d('   internal void Oturum(int no){','''   void Son65(){ if(Lv<65) return; if(gun65==0){ gun65=gunNo; dk65=dkTum; Olay("seviye","Sv 65!"); } if(!cetinT&&Yz("C4-25")>0){ cetinT=true; Olay("kademe","Çetin bitti, 65 sonrası "+(gunNo-gun65)+". gün"); } if(Sinir()==null&&!bitti){ bitti=true; Olay("kademe","Yaman bitti, 65 sonrası "+(gunNo-gun65)+". gün"); } }
   double Kalan=>OTDK-(dkTum-oturumBas); int Hak=>(int)(100-Cagir(K._modes_farmRuns,p).Sayi); double bossOrt=1.2; bool Seri{ get{ if(Lv<15) return false; string s=Tekrar(); return s!=null&&Yz(s)>=3; } }
   int BossKalan(){ int n=0; foreach(string s in SRX){ if(Yz(s)<=0) break; if(M_(Tanim(s),"kind")=="boss"&&!B_(O(p,"daily","boss"),Cagir(K._pvp_tierKey,Id_(s),Kd(s)).AsString())) n++; } return n; }
   // Süresi kısıtlı oyuncu: önce yeni bölüm (seri savaşa yetecek süre ayrılır), sonra seri savaş (kalan süreye sığacak boss kadar hak ayrılır), sonra günlük bosslar. Sv 65 olunca bütün süre yeni bölümlere gider.
   void Kisa(int no){ void Sonra(int lv){ Gelis(); if(Lv>lv) MqAl(); Anlik(); Son65(); }
     for(int i=0;i<300&&!Dolu&&!bitti&&Sinir()!=null;i++){ if(Lv<65&&Seri&&Kalan<Hak*4/60.0+.5) break; int lv=Lv; if(L("energy")<S_(Tanim(Sinir()),"energy")) Enerji(); if(!SinirDene()) break; Sonra(lv); }
     double ek=(GIRIS.Length-1-no)*OTDK; for(int i=0;i<100&&!Dolu&&!bitti&&Seri;i++){ int sig=(int)Math.Max(0,Math.Min(BossKalan(),Math.Floor((Kalan+ek-Hak*4/60.0)/bossOrt))); int h=Hak; if(h<=sig) break; int lv=Lv; if(L("energy")<30) Enerji(); Tekrarla(); if(Hak==h) break; if(Lv>lv||i%4==0) Sonra(lv); }
     if(!bitti) Boss(); if(!Sure) GorevTakip(); Son65(); }
   internal void Oturum(int no){''')
d('   void Boss(){ foreach(string s in SRX){ if(Yz(s)<=0) break;','   void Boss(){ foreach(string s in OTDK>0?SRX.TakeWhile(x=>Yz(x)>0).Reverse().ToArray():SRX){ if(Yz(s)<=0) break;')
d('bool yo=Yz(s)>=3; var r=Dov("gunluk-boss",yo?0:2,"mode","stage","stage",Id_(s),"tier",Kd(s));','bool yo=Yz(s)>=3; double bb=dkTum; var r=Dov("gunluk-boss",yo?0:2,"mode","stage","stage",Id_(s),"tier",Kd(s)); bossOrt=.8*bossOrt+.2*(dkTum-bb);')
# gün
d('dkOyun=0; double en0=L("energy"); long[] sa={0,5*3600000L,(long)(10.5*3600000),(long)(14.5*3600000)}; for(int i=0;i<4;i++){','dkOyun=0; girEn.Clear(); int GN=GIRIS.Length; long[] sa=GIRIS.Select(x=>(long)(x*3600000)).ToArray(); for(int i=0;i<GN;i++){')
d('long son=i==3?g0+86400000L:g0+sa[i+1];','long son=i==GN-1?g0+86400000L:g0+sa[i+1];')
d('pay=i==3?0:60;','pay=i==GN-1?0:60;')
d('foreach(var (ka,kd) in new[]{("k4",240),("k1",60),("k15",15)})','foreach(var (ka,kd) in GN==1?new[]{("k8",480),("k4",240),("k1",60),("k15",15)}:new[]{("k4",240),("k1",60),("k15",15)})')
d('"\\"gun65\\":"+gun65,','"\\"gun65\\":"+gun65,"\\"prem\\":["+N(Tier)+","+K.PremiumSeviyesi(p,(double)t)+","+premAl+","+N(yakutG)+"]","\\"girEn\\":["+string.Join(",",girEn)+"]","\\"enK\\":{"+string.Join(",",enK.Select(x=>"\\""+x.Key+"\\":"+x.Value))+"}",')
open(f,'w',encoding='utf-8').write(s); print('PREMIUM YAMASI TAMAM')
