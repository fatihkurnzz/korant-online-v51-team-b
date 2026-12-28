# Öneri anahtarları (yalnız ölçüm kopyası). Hiçbiri verilmezse zar akışı ve sonuç oyunla aynı kalır.
G='/dev/shm/k/oy_gs/s3/'
def d(f,*c):
    s=open(G+f,encoding='utf-8',newline='').read()
    for a,b in c: assert s.count(a)==1,(f,a[:90],s.count(a)); s=s.replace(a,b)
    open(G+f,'w',encoding='utf-8',newline='').write(s)
# 1) NADIR=f : eşsiz sayılan 17 silah havuzdan f oranında gelir (0 = hiç). NADIR_YILDIZ=1: Sv 40-47 yıldızlılar da.
d('motor/Kurallar_items.cs',('return Cagir(_rng_pickFrom, z793_rand, GanimetCesitleri(Cagir(_rng_pickFrom, z793_rand, Cagir(_rng_pickFrom, z793_rand, Cagir(_items_gearGroups, z794_tier)))));',
 'if(OnNadir>=0) return OnSec(z793_rand,z794_tier);\n                V onb=Cagir(_rng_pickFrom, z793_rand, GanimetCesitleri(Cagir(_rng_pickFrom, z793_rand, Cagir(_rng_pickFrom, z793_rand, Cagir(_items_gearGroups, z794_tier))))); OnTop++; if(On17.Contains(onb.AsString())) OnGel++; return onb;'))
open(G+'Oneri.cs','w').write('''using System;using System.Collections.Generic;using System.Linq;using System.Globalization;
namespace Korant.Motor{ internal sealed partial class Kurallar{
 static double OnSayi(string k,double v)=>double.TryParse(Environment.GetEnvironmentVariable(k),NumberStyles.Float,CultureInfo.InvariantCulture,out double x)?x:v;
 internal static readonly double OnNadir=OnSayi("NADIR",-1),OnBoss=OnSayi("BOSS1",1),OnArti45=OnSayi("SILAH45",0),OnSur=OnSayi("SURK",0);
 internal static readonly HashSet<string> On17=new(StringComparer.Ordinal){"w:dagger:1","w:sword:2","w:pstaff:4","w:axe1:5","w:bow:5","w:xbow:5","w:staff:5","w:bow:6","w:pstaff:6","w:staff:6","w:axe1:7","w:club1:7","w:axe2:7","w:mace2:7","w:mace2:7:1","w:dagger:7","w:xbow:7"};
 internal static long OnTop,OnGel;
 V OnSec(V rand,V tier){ V G=Cagir(_items_gearGroups,tier); V g=Cagir(_rng_pickFrom,rand,G); V b=Cagir(_rng_pickFrom,rand,GanimetCesitleri(Cagir(_rng_pickFrom,rand,g))); OnTop++;
  if(!On17.Contains(b.AsString())) return b; if(OnNadir>0&&Cagir(rand).Sayi<OnNadir){ OnGel++; return b; }
  List<V> temiz(V q)=>q.Liste.Where(x=>!On17.Contains(x.AsString())).ToList(); var t=temiz(g); if(t.Count==0){ g=Cagir(_rng_pickFrom,rand,Dizi(G.Liste.Where(q=>temiz(q).Count>0).ToList())); t=temiz(g); }
  return Cagir(_rng_pickFrom,rand,GanimetCesitleri(Cagir(_rng_pickFrom,rand,Dizi(t)))); }
 static bool OnKalkanci(V p)=>M_(Varsa(Oku(p,"heroes"),x=>Oku(x,"h0")),"path")=="sur";
 // 3) BOSS1=k : 1. bölgenin olağan turunda kapı kaptanı ve bossun canı ve saldırısı k katı
 static readonly double OnKap=OnSayi("BOSS1K",0),OnBey=OnSayi("BOSS1B",0);
 V OnGuc(V u,V bolge,V tur){ double OnBoss=Olur(Oku(u,"boss"))?(OnBey>0?OnBey:Kurallar.OnBoss):(OnKap>0?OnKap:Kurallar.OnBoss); if(OnBoss==1||Olur(tur)||bolge.Sayi!=1||!(Olur(Oku(u,"boss"))||Olur(Oku(u,"captain")))) return u; return Birlestir(Yay(u),"maxHp",D(Math.Round(Oku(u,"maxHp").Sayi*OnBoss)),"atk",D(Math.Round(Oku(u,"atk").Sayi*OnBoss)),"mag",D(Math.Round(Oku(u,"mag").Sayi*OnBoss))); }
 // 2) DAG : 15 setinin dağılımı. 1 = zırhın son iki parçası Sv 12 görevlerinde; 2 = takı ve zırh dönüşümlü, göğüslük ilk bossta (Sv 16), 25 seti ondan sonra
 static (string,int,string)[] OnDag1=>new (string,int,string)[]{("m02",15,"yuzuk"),("m03",15,"kupe"),("m04",15,"kemer"),("m05",15,"yuzuk"),("m06",15,"kupe"),("m07",15,"kolye"),("m09",15,"gloves"),("m09",15,"boots"),("m10",15,"helm"),("m21",15,"silah"),("m13",15,"legs"),("m17",15,"chest"),
  ("m12",25,"chest"),("m12",25,"kolye"),("m20",25,"boots"),("m17",25,"yuzuk"),("m25",25,"helm"),("m26",25,"legs"),("m28",25,"gloves"),("m19",25,"kemer"),("m29",25,"silah"),("m30",25,"kupe"),("m30",25,"kupe"),("m31",25,"yuzuk")};
 static (string,int,string)[] OnDag2=>new (string,int,string)[]{("m02",15,"yuzuk"),("m03",15,"boots"),("m04",15,"kemer"),("m05",15,"gloves"),("m06",15,"kupe"),("m07",15,"helm"),("m09",15,"kolye"),("m10",15,"legs"),("m21",15,"silah"),("m13",15,"yuzuk"),("m17",15,"kupe"),("m11",15,"chest"),
  ("m12",25,"boots"),("m20",25,"yuzuk"),("m25",25,"helm"),("m26",25,"legs"),("m28",25,"gloves"),("m30",25,"kupe"),("m30",25,"kupe"),("m24",25,"chest"),("m24",25,"kolye"),("m29",25,"silah"),("m31",25,"yuzuk"),("m19",25,"kemer")};
 static (string gorev,int set,string parca)[] OnDagilim((string,int,string)[] e)=>OnSayi("DAG",0)==0?e:(OnSayi("DAG",0)==1?OnDag1:OnDag2).Concat(e.Where(x=>x.Item2==45)).ToArray();
}}
''')
s=open(G+'motor/Kurallar_GorevSeti.cs',encoding='utf-8').read()
a='GorevSetiDagilimi={'; assert s.count(a)==1; i=s.index(a); j=s.index('};',i); s=s[:i]+'GorevSetiDagilimi=OnDagilim(new (string,int,string)[]{'+s[i+len(a):j]+'});'+s[j+2:]
a='"p",D((double)Math.Min(GorevArti,EsyaKatalogu.EnCokArti(b)))'; assert s.count(a)==1
s=s.replace(a,'"p",D((double)Math.Min(OnArti45>0&&x.set==45&&x.parca=="silah"&&b.StartsWith("w:")&&!b.StartsWith("w:shield")?(int)OnArti45:GorevArti,EsyaKatalogu.EnCokArti(b)))')
a='foreach(string b in GorevSetiKimlikleri(sinif,x.set,x.parca))'; assert s.count(a)==1
s=s.replace(a,'foreach(string b in OnSur>0&&x.parca=="silah"&&sinif=="warrior"&&x.set!=25&&OnKalkanci(p)?(x.set==15?new[]{"w:spear1:2","w:shield:2"}:new[]{"w:sword:5","w:shield:6"}):GorevSetiKimlikleri(sinif,x.set,x.parca))')
open(G+'motor/Kurallar_GorevSeti.cs','w',encoding='utf-8').write(s)
z=open(G+'motor/Kurallar_zones.cs',encoding='utf-8',newline='').read(); a='return Cagir(_pvp_tierUnit, (Olur(Yontem(Temel_Array, "isArray", z99_e))'; assert z.count(a)==1
k=z.index(a); e=z.index(';',k); z=z[:k]+'return OnGuc('+z[k+7:e]+', z67_z, z66_tier)'+z[e:]; open(G+'motor/Kurallar_zones.cs','w',encoding='utf-8',newline='').write(z)
# günlük: elde ne var, nereden geldi
d('Politika.cs',('void SvYaz(){ if(svy==null) return;','void SvYaz(){ if(svy==null) return; { double wi=Oku(O(H,"eq"),"wr").Sayi; V we=Es(wi); if(!we.BosMu) Olay("elde",M_(we,"b")+"~"+Ad(we)+"~"+(S_(we,"gs")>0?"set":kayId.TryGetValue(wi,out var kk)?kk:"ganimet/ödül")+"~"+OnGel+"/"+OnTop); }'))
d('Oyn.cs',('return Gonder(tur,JsonYaz(e)); }','V so=Gonder(tur,JsonYaz(e)); if((tur=="npc.buy"||tur=="market.buy")&&Olur(so)) kayId[L("nextItem")-1]=tur=="npc.buy"?"tüccar":"Pazar"; return so; }\n   internal readonly Dictionary<double,string> kayId=new();'))
