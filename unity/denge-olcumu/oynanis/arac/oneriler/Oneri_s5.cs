using System;using System.Collections.Generic;using System.Linq;using System.Globalization;
namespace Korant.Motor{ internal sealed partial class Kurallar{
 static double OnSayi(string k,double v)=>double.TryParse(Environment.GetEnvironmentVariable(k),NumberStyles.Float,CultureInfo.InvariantCulture,out double x)?x:v;
 internal static readonly double OnNadir=OnSayi("NADIR",-1),OnBoss=OnSayi("BOSS1",1),OnArti45=OnSayi("SILAH45",0),OnSur=OnSayi("SURK",0);
 internal static readonly HashSet<string> On17=Haric(new(StringComparer.Ordinal){"w:dagger:1","w:sword:2","w:pstaff:4","w:axe1:5","w:bow:5","w:xbow:5","w:staff:5","w:bow:6","w:pstaff:6","w:staff:6","w:axe1:7","w:club1:7","w:axe2:7","w:mace2:7","w:mace2:7:1","w:dagger:7","w:xbow:7"});
 static HashSet<string> Haric(HashSet<string> h){ foreach(var x in (Environment.GetEnvironmentVariable("NADIR_DISI")??"").Split(',',StringSplitOptions.RemoveEmptyEntries)) if(!h.Remove(x)) throw new Exception(x); return h; }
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
