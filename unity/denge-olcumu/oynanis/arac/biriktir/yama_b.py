# 29 Aralık akşamı koşusu: BIRIK=<sv> o seviyeye kadar Örs ve eşya alışverişi yok; HIC=1 hiç yükseltme yok; en çok +7; keşif her arada; 65'ten sonra Çetin ve Yaman.
G='/dev/shm/k/oy_b/s/'
def d(f,*c):
    s=open(G+f,encoding='utf-8',newline='').read()
    for a,b in c: assert s.count(a)==1,(f,a[:90],s.count(a)); s=s.replace(a,b)
    open(G+f,'w',encoding='utf-8',newline='').write(s)
P='Politika.cs'
# --- kural anahtarları ve bekçi
d(P,('   static readonly bool OTO=','''   internal static readonly int BIRIK=int.Parse(Environment.GetEnvironmentVariable("BIRIK")??"0"); internal static readonly bool HIC=Environment.GetEnvironmentVariable("HIC")=="1"; const double TAVAN=7; bool OrsYok=>HIC||Lv<BIRIK; internal int bekciN=0; bool tekIzin=false,tekBitti=false;
   internal void Bekci(string tur,V[] al){ if(tur!="anvil.upgrade") return; V it=Yok; for(int i=0;i<al.Length;i+=2) if(al[i].AsString()=="id") it=Es(al[i+1].Sayi); double a=it.BosMu?0:S_(it,"p"); if(a>=TAVAN||OrsYok&&!tekIzin){ Console.WriteLine($"KURAL_BOZULDU Sv {Lv} +{a} → +{a+1}"); Environment.Exit(8); } bekciN++; }
   // Ana hattaki «Örs'ün Sesi» bir deneme ister (tutma şartı yok); yedek +0..+2 eşyada, %100 şansla, tek basış
   void TekBasis(){ if(tekBitti||!OrsYok) return; V g=Yok; foreach(V n in Gez(K._anagorev_MQ)) if(M_(n,"id")=="m05") g=n; string du=Cagir(K._anagorev_mqState,p,g).AsString(); if(du is "done" or "ready"){ tekBitti=true; return; } if(du!="open") return; var ks=Kus(); V en=Yok; double f=1e18; foreach(V it in Oku(p,"items").Liste){ double a=S_(it,"p"); if(a>=3||a>=Cagir(K._items_maxPlusOf,it).Sayi) continue; int gr=(int)Cagir(K._items_stoneGrade,it).Sayi; double u=Cagir(K._items_upFee,it,p).Sayi; if(Oku(O(p,"stones"),(double)gr).Sayi<Oku(K._items_UP_STONES,a).Sayi||Ak<u) continue; u+=TD[gr]+(ks.Contains(S_(it,"id"))?1e6:0); if(u<f){ f=u; en=it; } } if(en.BosMu) return; tekIzin=true; double e0=S_(en,"p"); bool tk=ks.Contains(S_(en,"id")); string ad=Ad(en); OrsVur(Oku(en,"id"),(int)e0,false,Cagir(K._items_upFee,en,p).Sayi,true); tekIzin=false; tekBitti=true; Olay("tekbasis","«Örs'ün Sesi» görevi için tek basış: "+ad+" +"+e0+" → +"+(e0+1)+(tk?" (takılıydı)":" (yedek)")); MqAl(); }
   static readonly bool OTO='''))
d('Oyn.cs',('internal V Yap(string tur,params V[] al){ V e=','internal V Yap(string tur,params V[] al){ Bekci(tur,al); V e='))
# --- 50'den önce harcama yok
d(P,('for(int adim=0;adim<80;adim++){ double g0=Guc(),en=0;','if(Lv<BIRIK) return; for(int adim=0;adim<80;adim++){ double g0=Guc(),en=0;'),
 ('if(a>=Cagir(K._items_maxPlusOf,it).Sayi||a>=Cagir(K._items_equipPlusCap,it).Sayi) continue; int g=(int)Cagir(K._items_stoneGrade,it).Sayi; double need=','if(OrsYok||a>=TAVAN||a>=Cagir(K._items_maxPlusOf,it).Sayi||a>=Cagir(K._items_equipPlusCap,it).Sayi) continue; int g=(int)Cagir(K._items_stoneGrade,it).Sayi; double need='),
 ('if(Lv>=15&&t-O(p,"createdAt").Sayi>3*86400000.0&&t-pazarT>3600000)','if(Lv>=Math.Max(15,BIRIK)&&t-O(p,"createdAt").Sayi>3*86400000.0&&t-pazarT>3600000)'),
 ('bool Yatir(){ double g0=Guc()','bool Yatir(){ if(Lv<BIRIK) return PlanUcretsiz(); double g0=Guc()'),
 ('foreach(double h in new[]{3d,4,5,6,7,8,9}){ if(h>cap||h<=a) continue;','if(!OrsYok) foreach(double h in new[]{3d,4,5,6,7}){ if(h>cap||h<=a) continue;'),
 ('if(Sans(q,KozVar(q,L("embers")))<RSANS) az=true;','if(Sans(q,KozVar(q,L("embers")))<RSANS2) az=true;'),
 ('RSANS=Ort_("RSANS",.6)','RSANS=Ort_("RSANS",.6),RSANS2=Ort_("RSANS2",.3)'),
 ('   V Isle(V it,double f','   bool PlanUcretsiz(){ if(planGun==gunNo||Lv<12) return false; planGun=gunNo; if(Lv-planSv<5||O(p,"freeReset","stat").Sayi<=0) return false; double g0=Guc(),g=Plan(Yok,null,0); if(g<=g0+.05) return false; planSv=Lv; if(!Sifirla("daha verimli dağıtım (+%"+Math.Round((Math.Exp((g-g0)/2)-1)*100)+")")) return false; SifirdanDagit(); return true; }\n   V Isle(V it,double f'),
 ('ph=Math.Min(pc,Math.Max(Ak>80000?7:6,Math.Min(8,ep+1)));','ph=OrsYok&&(HIC||Lv<BIRIK-6)?pa:Math.Min(Math.Min(pc,TAVAN),Math.Max(Ak>80000?7:6,Math.Min(8,ep+1)));'),
 ('void GorevOrs(){ foreach','void GorevOrs(){ if(BIRIK>0||HIC) return; foreach'),
 ('void OrsGorev(){ int n=0;','void OrsGorev(){ if(BIRIK>0||HIC) return; int n=0;'),
 ('while(!Es(no).BosMu&&S_(Es(no),"p")<h)','while(!Es(no).BosMu&&S_(Es(no),"p")<Math.Min(h,TAVAN))'),
 ('internal void Gelis(){ Yetenek();','internal void Gelis(){ TekBasis(); Yetenek();'))
# --- tur kademeleri: C = Çetin, Y = Yaman (oyunda Sv 65'te açılır)
d(P,('   string Sinir(){ V st=O(p,"stages"); foreach(string s in SR) if(!B_(st,s)) return s; return null; }',
 '''   static readonly string[] SR1=SR.Select(x=>"C"+x).ToArray(),SR2=SR.Select(x=>"Y"+x).ToArray(),SR3=SR.Concat(SR1).Concat(SR2).ToArray(); static double Kd(string s)=>s[0]=='C'?1:s[0]=='Y'?2:0; static string Id_(string s)=>Kd(s)>0?s[1..]:s; double Yz(string s)=>S_(Kd(s)==0?O(p,"stages"):O(p,"tstages",N(Kd(s))),Id_(s)); string[] SRX=>Lv>=65?SR3:SR;
   string Sinir(){ foreach(string s in SRX) if(Yz(s)<=0) return s; return null; }'''),
 ('V Tanim(string s)=>Cagir(K._zones_stageDef,s,0d);','V Tanim(string s)=>Cagir(K._zones_stageDef,Id_(s),Kd(s));'),
 ('string Tekrar(){ V st=O(p,"stages"); string en=null; foreach(string s in SR){ if(!B_(st,s)) break;','string Tekrar(){ string en=null; foreach(string s in SRX){ if(Yz(s)<=0) break;'),
 ('if(S_(st,s)>=3||en==null) en=s;','if(Yz(s)>=3||en==null) en=s;'),
 ('"mode","stage","stage",s,"tier",0d); if(!r.ok){ return false; }','"mode","stage","stage",Id_(s),"tier",Kd(s)); if(!r.ok){ return false; }'),
 ('if(Lv>=15&&S_(O(p,"stages"),s)>=3){ int n=(int)Math.Min(5,Math.Floor(L("energy")/6));','if(Lv>=15&&Yz(s)>=3){ int n=(int)Math.Min(5,Math.Floor(L("energy")/S_(Tanim(s),"energy")));'),
 ('V r=Yap("battle.sweep","stage",s,"tier",0d,"n",(double)n);','V r=Yap("battle.sweep","stage",Id_(s),"tier",Kd(s),"n",(double)n);'),
 ('else { var r=Dov("tekrar",0,"mode","stage","stage",s,"tier",0d);','else { var r=Dov("tekrar",0,"mode","stage","stage",Id_(s),"tier",Kd(s));'),
 ('void Boss(){ V st=O(p,"stages"); foreach(string s in SR){ if(!B_(st,s)) break;','void Boss(){ foreach(string s in SRX){ if(Yz(s)<=0) break;'),
 ('if(B_(O(p,"daily","boss"),s)) continue;','if(B_(O(p,"daily","boss"),Cagir(K._pvp_tierKey,Id_(s),Kd(s)).AsString())) continue;'),
 ('var r=Dov("gunluk-boss",S_(st,s)>=3?0:2,"mode","stage","stage",s,"tier",0d); if(r.ok&&!r.win) SvLog(s,"gunlukboss",r,S_(st,s)>=3); }','bool yo=Yz(s)>=3; var r=Dov("gunluk-boss",yo?0:2,"mode","stage","stage",Id_(s),"tier",Kd(s)); if(r.ok&&!r.win) SvLog(s,"gunlukboss",r,yo); }'),
 ('void Enerji(){ double e=L("energy"); if(e>=6||Dolu) return;','double Eb(){ if(Lv<65) return 6; string s=Sinir()??Tekrar(); return Math.Max(6,s==null?6:S_(Tanim(s),"energy")); }\n   void Enerji(){ double e=L("energy"); if(e>=Eb()||Dolu) return;'),
 ('if(e0<6){ Odul(); if(L("energy")<6) Enerji(); if(L("energy")<6){','if(e0<Eb()){ Odul(); if(L("energy")<Eb()) Enerji(); if(L("energy")<Eb()){'),
 ('if(Lv>=65){ if(!bitti){ bitti=true; Olay("seviye","Sv 65!"); } }','if(Lv>=65){ if(gun65==0){ gun65=gunNo; dk65=dkTum; Olay("seviye","Sv 65!"); } if(!cetinT&&Yz("C4-25")>0){ cetinT=true; Olay("kademe","Çetin bitti, 65 sonrası "+(gunNo-gun65)+". gün"); } if(Sinir()==null&&!bitti){ bitti=true; Olay("kademe","Yaman bitti, 65 sonrası "+(gunNo-gun65)+". gün"); } }'),
 ('   internal int tohumNo=0;','   internal int tohumNo=0,gun65=0; internal double dk65=0; bool cetinT=false; static readonly int SONRA=int.Parse(Environment.GetEnvironmentVariable("SONRA")??"14"); internal int kesB=0,kesA=0; internal double kesDk=0,kesXp=0,kesAk=0;'))
# --- keşif: bitince alınır; her arada sığan en uzun süre. 4 saatlik keşif aralığa az farkla sığmıyorsa oyuncu keşif bitince döner.
d(P,('Yap("kesif.claim","id",O(p,"kesif","id"));','{ double kx=TopXp(p),ka=Ak; if(Olur(Yap("kesif.claim","id",O(p,"kesif","id")))){ kesA++; kesXp+=TopXp(p)-kx; kesAk+=Ak-ka; } }'),
 ('if(O(p,"kesif").BosMu){ if(t+8*3600000L<=son) Yap("kesif.start","dur","k8"); else if(t+4*3600000L<=son) Yap("kesif.start","dur","k4"); }',
  'if(O(p,"kesif").BosMu&&!O(p,"tut","end").BosMu){ double bos=(son-t)/60000.0,pay=i==3?0:60; foreach(var (ka,kd) in new[]{("k8",480),("k4",240),("k1",60),("k15",15)}) if(kd<=bos+(ka=="k4"?pay:0)){ if(Olur(Yap("kesif.start","dur",ka))){ kesB++; kesDk+=kd; if(t+kd*60000L>son) kesSon=t+kd*60000L; } break; } }'),
 ('for(int i=0;i<4;i++){ t=Math.Max(t,g0+sa[i]);','for(int i=0;i<4;i++){ t=Math.Max(Math.Max(t,g0+sa[i]),kesSon); kesSon=0;'),
 ('   internal void Gun(){ gunNo++;','   long kesSon=0;\n   internal void Gun(){ gunNo++; if(gun65>0&&gunNo>gun65+SONRA){ bitti=true; Olay("kademe","Süre doldu, sınır "+Sinir()); return; }'),
 ('"\\"canta\\":"+Oku(p,"items").Liste.Count,','"\\"canta\\":"+Oku(p,"items").Liste.Count,"\\"kesif\\":["+kesB+","+kesA+","+N(kesDk)+","+N(kesXp)+","+N(kesAk)+"]","\\"gun65\\":"+gun65,"\\"dkTum\\":"+N(dkTum),"\\"dk65\\":"+N(dk65),"\\"toplu\\":"+topluOdul,"\\"haklar\\":["+N(S_(O(p,"daily"),"well"))+","+N(S_(O(p,"daily"),"arena"))+","+N(S_(O(p,"daily"),"rift"))+"]",'))
# --- oyunun kendi yetenek tablosu ile kayıt dosyası aynı mı
d('Oyn.cs',('internal static void Main(string[] a){ ','internal static void Main(string[] a){ if(a[0]=="yetenek"){ var oy=new Oyn(1); V T=oy.K._skills_SKILLS; foreach(string k in AlanAdlari(T).Select(x=>x.AsString()).OrderBy(x=>x,StringComparer.Ordinal)){ V s=Oku(T,k); Console.WriteLine(k+" "+string.Join(" ",AlanAdlari(s).Select(x=>x.AsString()).Where(x=>x!="name").OrderBy(x=>x,StringComparer.Ordinal).Select(x=>x+"="+JsonYaz(Oku(s,x))))); } return; } '))
