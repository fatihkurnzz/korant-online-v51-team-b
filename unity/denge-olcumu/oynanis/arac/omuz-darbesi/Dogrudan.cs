using System;using System.IO;using System.Text;using System.Collections.Generic;using System.Linq;
namespace Korant.Motor{
 internal sealed partial class Kurallar{
  const string HAM="/dev/shm/k/v/dog/ham/";
  static void Yazdir(string ad,V v){ File.WriteAllText(HAM+ad+".json",JsonYaz(v)); Console.WriteLine(ad+" "+new FileInfo(HAM+ad+".json").Length); }
  V T(string ad,params V[] a)=>Yontem(_tablo_items,ad,a);
  void KayitlariIsle(){ V r=JsonOku(File.ReadAllText(HAM+"../kayitlar.json")); int d=0,e=0,x=0;
   foreach(V id in AlanAdlari(r)){ V k=Oku(r,id),s=Oku(k,"s"),o=Oku(_skills_SKILLS,id);
    if(Olur(Oku(k,"sil"))){ Sil(_skills_SKILLS,id); x++; continue; }
    V y=Kayit("id",id,"name",Oku(s,"ad"));
    foreach(V a in AlanAdlari(s)){ string n=a.AsString(); if(n is "id" or "ad" or "ik" or "n" or "not") continue; Yaz(y,a,Oku(s,a)); }
    if(!Olur(Oku(y,"fx"))) Yaz(y,"fx",Dizi());
    if(o.C==Cins.Nesne) d++; else e++; Yaz(_skills_SKILLS,id,y); }
   Console.WriteLine($"kayıt: {d} değişti, {e} yeni, {x} silindi"); }

  static readonly string[] BIRIM={"cls","specPath","lvl","maxHp","atk","mag","def","fire","bolt","lock","crit","critDmg","mods","wt","pen","res","ccRes","wfx","pdmg","wap","mpk","dodge","rep","mpRec","maxMp","mpr","weak","rank","mob"};
  static V Sec(V u){ V o=Kayit(); foreach(var a in BIRIM){ V x=Oku(u,a); if(x.C!=Cins.Yok) Yaz(o,a,x);} return o; }
  static V Kop(V x)=>JsonOku(JsonYaz(x));
  // saldırıyı elle, doğrudan verilen hedefe yöneltir: gerçek oyuncu / hikâye rakibi (npc) / canavar
  internal void Dogrudan(){ Dunya(); KayitlariIsle(); var B=new Dictionary<string,V>(); uint sd=1; while(B.Count<4){ V p=Cagir(_bots_botPlayer,(double)(sd++*7919),45d,.8); string c=Cagir(_roster_clsOf,p,"h0").AsString(); Yaz(p,"hall",Kayit()); Yaz(p,"ahir",Yok); if(!B.ContainsKey(c)) B[c]=Kop(Cagir(_hero_heroUnit,p,"h0")); }
   string mobId=AlanAdlari(_zones_MOBS).First().AsString();
   foreach(var (id,cls) in new[]{("yeni_omuzdarbesi","warrior"),("w_k1","warrior"),("kutsama14","priest"),("kutsama15","priest"),("lanet14","priest"),("lanet15","priest"),("kutsama16","priest"),("lanet16","priest")}) foreach(string kip in new[]{"oyuncu","npc","canavar"}){
     V hd=kip=="canavar"?Kop(Cagir(_zones_mobUnit,mobId,45d,"n")):Kop(B["rogue"]); if(kip=="npc") Yaz(hd,"npc",Dogru);
     V b=Yeni(_battle_Battle,Kayit("party",Dizi(Kop(B[cls]),Kop(B[cls])),"waves",Dizi(Dizi(hd,Kop(hd))),"seed",7d,"v",94d)); Yontem(b,"advance"); V k=Yok,t=Yok; foreach(V x in Gez(Oku(b,"units"))){ if(Oku(x,"side").AsString()=="A"){ if(k.C==Cins.Yok)k=x; } else if(t.C==Cins.Yok)t=x; }
     foreach(V x in Gez(Oku(b,"units"))){ Yaz(x,"st",Dizi()); Yaz(x,"hp",Oku(x,"maxHp")); Yaz(x,"dodge",0d); } Yaz(k,"mp",1e6); Yaz(k,"maxMp",1e6); DiziEkle(Oku(k,"skills"),Kayit("id",id,"cd",0d)); Yaz(b,"rand",Islev((V o,V[] g)=>D(.5)));
     double h0=Oku(t,"hp").Sayi; int say=0; try{ foreach(V x in Gez(Yontem(b,"targetsFor",k,id))) say++; }catch{ say=-1; } string elle="KABUL"; try{ Yontem(b,"validate",k,Dizi(id,Oku(t,"id"))); }catch(Exception e){ elle="GERİ ÇEVRİLDİ "+e.Message; } string hata=""; try{ if(elle=="KABUL") Yontem(b,"perform",k,id,Oku(t,"id")); }catch(Exception e){ hata=" HATA "+e.Message; }
     Console.WriteLine($"{id,-18} {kip,-8} seçilebilir hedef {say} | elle seçim {elle} | can {h0} -> {Oku(t,"hp").Sayi}{hata}"); } }
  internal static int TOH=5; internal void Olc(){ Dunya(); KayitlariIsle(); V kar=Dizi(); var bul=new Dictionary<string,List<V>>();
   uint sd=1; foreach(double L in new[]{1d,8d,12d,20d,28d,36d,45d,52d,58d,65d}) foreach(var c in new[]{"warrior","rogue","priest","mage"}) for(int kac=0;kac<3;){ V p=Cagir(_bots_botPlayer,(double)(sd++*7919),L,.5+.15*(sd%4)); if(Cagir(_roster_clsOf,p,"h0").AsString()!=c) continue; kac++;
     Yaz(p,"hall",Kayit()); Yaz(p,"ahir",Yok); V h=Oku(Oku(p,"heroes"),"h0"); 
     V es=Dizi(); foreach(V sl in AlanAdlari(Oku(h,"eq"))){ V it=Cagir(_hero_itemOf,p,Oku(Oku(h,"eq"),sl)); if(it.C!=Cins.Nesne) continue; DiziEkle(es,Kayit("yuva",sl,"b",Oku(it,"b"),"g",Oku(it,"g"),"p",Oku(it,"p"),"r",Oku(it,"r"),"ana",T("mainStats",it),"yan",T("subsOf",it),"toplam",T("itemStats",it),"rq",T("rqOf",it))); }
     V u=Cagir(_hero_heroUnit,p,"h0"); V ab=Cagir(_meta_achBonus,p);
     DiziEkle(kar,Kayit("sinif",c,"sv",L,"yol",Oku(h,"path"),"dagitilan",Oku(h,"pts"),"agac",Oku(h,"tree"),"pasif",Cagir(_hero_passiveMods,p,"h0"),"set",T("setMods",Cagir(_hero_gearItems,p,"h0")),"basarim",Oku(ab,"pct"),"esya",es,"sonuc",Sec(u),"mpc",Oku(u,"mpc")));
     if(!bul.ContainsKey(c)) bul[c]=new List<V>(); bul[c].Add(Kop(u)); }
   Yazdir("olcu_karakter",kar);
   var R=new Random(TOH); var R2=new Random(TOH+1000); V has=Dizi(); var moblar=AlanAdlari(_zones_MOBS).ToArray(); int n=0;
   string[] iyi={"","","","atkUp","apUp","strUp","weakP","atkDown","critUp","mpDown"}, kot={"","","","defUp","defDown","armorUp","mark","resUp","fireRes","boltRes","shield"};
   V D1(string s){ double v=s=="strUp"?15:s=="armorUp"?120:s=="fireRes"?50:s=="boltRes"?80:s=="shield"?300:s=="resUp"?.2:s=="mpDown"?30:0; return Kayit("s",s,"t",9d,"v",v,"fresh",Yanlis); }
   foreach(V S in Gez(Yontem(Temel_Object,"values",_skills_SKILLS))){ string id=Oku(S,"id").AsString(); bool xy=id.StartsWith("x_"); if(!xy&&(Oku(S,"cls").C!=Cins.Metin||Oku(S,"type").AsString()=="passive"||Olur(Oku(S,"pm"))||Olur(Oku(S,"hidden")))) continue; string c=xy?"":Oku(S,"cls").AsString();
    for(int d=0;d<14;d++){ V a=xy?Kop(Cagir(_zones_mobUnit,moblar[R.Next(moblar.Length)],(double)R.Next(1,66),new[]{"n","e"}[R.Next(2)])):Kop(bul[c][R.Next(bul[c].Count)]); bool yar=!xy&&(d%2==0||Olur(Oku(S,"pve"))); double L=Oku(a,"lvl").Sayi; V hd; if(yar){ V mid=moblar[R.Next(moblar.Length)]; hd=Kop(Cagir(_zones_mobUnit,mid,Math.Max(1,L+R.Next(-3,4)),"n")); } else { var kl=new[]{"warrior","rogue","priest","mage"}[R.Next(4)]; hd=Kop(bul[kl][R.Next(bul[kl].Count)]); }
     double z=new[]{.5,.02,.97,.35}[R.Next(4)]; if(Oku(hd,"cls").C==Cins.Metin&&R2.Next(4)==0) Yaz(hd,"dodge",new[]{.27,.54}[R2.Next(2)]); V b=Yeni(_battle_Battle,Kayit("party",Dizi(a,Kop(a)),"waves",Dizi(Dizi(hd,Kop(hd))),"seed",(double)R.Next(1,99999),"v",94d)); Yontem(b,"advance"); V k=Yok,t=Yok,y=Yok; foreach(V x in Gez(Oku(b,"units"))){ if(Oku(x,"side").AsString()=="A"){ if(k.C==Cins.Yok)k=x; else y=x; } else if(t.C==Cins.Yok)t=x; }
     foreach(V x in Gez(Oku(b,"units"))){ Yaz(x,"st",Dizi()); Yaz(x,"alive",Dogru); Yaz(x,"hp",Oku(x,"maxHp")); if(Oku(x,"maxMp").C!=Cins.Yok&&Oku(x,"maxMp").Sayi>0) Yaz(x,"mp",Oku(x,"maxMp")); } double thp=Oku(t,"maxHp").Sayi; V kst=Dizi(),tst=Dizi(); for(int i=0;i<2;i++){ var s=iyi[R.Next(iyi.Length)]; if(s!=""){ V x=D1(s); if(s=="strUp")Yaz(x,"v",GucArtisi(k,D(15d))); if(s=="mpDown")Yaz(x,"v",BuyuKaybi(k,D(30d))); Yontem(b,"setStatus",k,x); } s=kot[R.Next(kot.Length)]; if(s!="") Yontem(b,"setStatus",t,D1(s)); }
     Yaz(k,"mp",1e6); Yaz(k,"maxMp",1e6); Yaz(t,"maxHp",1e7); Yaz(t,"hp",9e6); Yaz(k,"hp",1d); Yaz(y,"hp",1d); bool olu=Oku(S,"target").AsString()=="dead"; if(olu) Yontem(b,"kill",y);
     DiziEkle(Oku(k,"skills"),Kayit("id",id,"cd",0d)); Yaz(b,"rand",Islev((V o,V[] g)=>D(z)));
     V once=Kayit("kim",Sec(k),"kst",Kop(Oku(k,"st")),"hedef",Sec(t),"tst",Kop(Oku(t,"st")),"yoldas",Sec(y)); string tur=Oku(S,"target").AsString(); V hid=tur=="enemy"?Oku(t,"id"):tur=="ally"||tur=="dead"?Oku(y,"id"):D(0d);
     Yaz(k,"maxHp",Oku(k,"maxHp")); Yontem(b,"perform",k,id,hid); V ev=Yok; foreach(V e in Gez(Oku(b,"events"))) if(Oku(e,"t").AsString()=="skill") ev=e;
     DiziEkle(has,Kayit("id",id,"zar",z,"thp",thp,"grup",Olur(Oku(b,"grp")),"idler",Dizi(Oku(k,"id"),Oku(y,"id"),Oku(t,"id")),"once",once,"olay",Oku(ev,"fx"),"kst2",Kop(Oku(k,"st")),"yst2",Kop(Oku(y,"st")),"tst2",Kop(Oku(t,"st")),"kcan",Oku(k,"hp"),"kmp",Oku(k,"mp"),"tmp",Oku(t,"mp"),"yst_mp",Oku(y,"mp"))); n++; } }
   Console.WriteLine(n+" savaş hamlesi"); Yazdir("olcu_hasar"+(TOH==5?"":"_"+TOH),has); }
 }
 static class P{ static void Main(string[] a){ if(a.Length>0) Kurallar.TOH=int.Parse(a[0]); var w="/tmp/claude-0/s/555753596084/scratchpad/Korant105/Assets/StreamingAssets/Korant/"; var k=new Kurallar(KuralVerisi.Denge(KuralVerisi.TeslimTablosu(File.ReadAllText(w+"denge.json"),File.ReadAllText(w+"denge-arsivi.json"))),BeceriAdlari.Turkce); k.Dogrudan(); } }
}
