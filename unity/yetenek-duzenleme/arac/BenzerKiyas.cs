using System;using System.IO;using System.Text;using System.Collections.Generic;using System.Linq;
namespace Korant.Motor{
 internal sealed partial class Kurallar{
  static string C; static void Y(string ad,IEnumerable<string> l){ File.WriteAllLines(C+ad+".txt",l); Console.WriteLine(ad+" "+l.Count()); }
  static bool Yeni_(string b){ if(b.Length<5||b[0]!='j'||b[b.Length-2]!=':') return false; string a=b.Substring(2,b.Length-4); return !(a.StartsWith("ear")&&(a=="ear"||a.StartsWith("ear:"))||a=="neck"||a.StartsWith("neck:")||a=="ring"||a.StartsWith("ring:")||a=="belt"||a.StartsWith("belt:")); }
  string J(V v)=>JsonYaz(v);
  internal void Kiyas(string c){ C=c; Dunya();
   var hep=new List<string>(); foreach(V x in Gez(Yontem(_tablo_items,"allBases"))) hep.Add(x.AsString()); foreach(V x in Gez(Yontem(_tablo_items,"starterBases"))) hep.Add(x.AsString());
   var eski=hep.Where(b=>!Yeni_(b)).ToList(); Console.WriteLine($"toplam {hep.Count}, eski {eski.Count}, yeni {hep.Count-eski.Count}");
   Y("kimlik",eski);
   var e=new List<string>(); foreach(var b in eski){ V B=Cagir(_items_itemBase,b); e.Add(b+" "+J(B)+" "+Cagir(_OyunDunyasi_esyaAdi,D(b)).ToString()+" "+J(Cagir(_items_maxPlusOf,Kayit("b",b)))); foreach(double g in new[]{0d,1d,2d}) for(int p=0;p<=10;p++){ V it=Kayit("b",b,"g",g,"p",(double)p); e.Add(J(Cagir(_items_itemStats,it))+J(Cagir(_items_sellPrice,it))+J(Cagir(_items_subCount,it))); } } Y("deger",e);
   var k=new List<string>(); foreach(var b in eski) foreach(double g in new[]{0d,1d,2d}) k.Add(b+" "+g+" "+J(Cagir(_drops_itemSources,D(b),D(g)))); Y("kaynak",k);
   Y("nadirtablo",AlanAdlari(_drops_RARE).Cast<V>().Select(m=>m.AsString()+" "+J(Oku(_drops_RARE,m))));
   var w=new List<string>(); for(int L=1;L<=65;L++){ w.Add(L+" "+J(Cagir(_drops_wheelUniques,(double)L))); } Y("cark",w);
   var d=new List<string>(); int ys=0; foreach(V m in AlanAdlari(_zones_MOBS)) foreach(string r in new[]{"n","e","c","b"}) foreach(double L in new[]{1d,12d,25d,35d,47d,56d,64d}) for(int s=0;s<6;s++){ V rnd=Cagir(_rng_rng,(double)(s*977+L*13+1)); V o=Yok; string t; try{ o=Cagir(_drops_rollKill,rnd,m,D(r),L,Kayit("tier",(double)(s%3),"gearMult",20d)); t=J(o); }catch(Exception x){ t="HATA "+x.Message; } d.Add(m.AsString()+r+L+"/"+s+" "+t+" "+J(Cagir(rnd))); foreach(var b in hep.Where(Yeni_)) if(t.Contains("\""+b+"\"")) ys++; } Y("dusme",d); Console.WriteLine("düşmede yeni takı: "+ys);
   var pg=new List<string>(); int py=0; for(int s=0;s<20000;s++){ V rnd=Cagir(_rng_rng,(double)(s+5)); string b=Cagir(_items_pickGear,rnd,(double)(s%8)).AsString(); pg.Add(b); if(Yeni_(b)) py++; } Y("pickgear",pg); Console.WriteLine("pickGear yeni: "+py);
   var bt=new List<string>(); int by=0; for(int L=1;L<=65;L++) foreach(double n in new[]{.2,.6,.95}) for(int s=1;s<4;s++){ V p=Cagir(_bots_botPlayer,(double)(s*7919),(double)L,n); string t=J(Oku(p,"items"))+J(Oku(p,"heroes")); bt.Add(L+"/"+n+"/"+s+" "+t); foreach(var b in hep.Where(Yeni_)) if(t.Contains("\""+b+"\"")) by++; } Y("rakip",bt); Console.WriteLine("rakipte yeni: "+by);
   Y("haber",Gez(_duyuru_BASES).Cast<V>().Select(x=>x.AsString()).Concat(new[]{"--"}).Concat(Gez(_duyuru_UNIQ).Cast<V>().Select(x=>x.AsString())));
   Y("grup",Enumerable.Range(0,8).Select(t=>J(Cagir(_items_gearGroups,(double)t))));
   var sb=new HashSet<string>(eski); foreach(var b in hep.Where(Yeni_)){ var kay=J(Cagir(_drops_itemSources,D(b),D(1d))); if(kay!="[]") Console.WriteLine("KAYNAK VAR "+b+" "+kay); }
   // yeni takıların dökümü
   var yn=new List<string>(); foreach(var b in hep.Where(Yeni_)){ V B=Cagir(_items_itemBase,b); for(int p=0;p<=3;p++){ var tek=J(Cagir(_items_mainStats,Kayit("b",b,"g",1d,"p",(double)p))); yn.Add(string.Join("\t",b,Cagir(_OyunDunyasi_esyaAdi,D(b)).ToString(),Oku(B,"name").ToString(),Oku(B,"type").ToString(),J(Oku(B,"slots")),J(Oku(B,"req")),J(Oku(B,"tier")),J(Oku(B,"unique")),J(Cagir(_items_maxPlusOf,Kayit("b",b))),p.ToString(),tek,J(Cagir(_items_sellPrice,Kayit("b",b,"g",1d,"p",(double)p))),J(Cagir(_items_subCount,Kayit("b",b,"g",1d,"p",(double)p))),J(Cagir(_items_subCount,Kayit("b",b,"g",0d,"p",(double)p))),Cagir(_OyunDunyasi_kitapResim,D(b)).ToString(),SartYazisi(B))); } } Y("yeni",yn);
   Y("taki",hep.Where(b=>EsyaKatalogu.TakiMi(b)&&!Yeni_(b)).SelectMany(b=>Enumerable.Range(0,4).Select(p=>b+"\t"+Cagir(_OyunDunyasi_esyaAdi,D(b)).ToString()+"\t"+Oku(Cagir(_items_itemBase,b),"type").ToString()+"\t"+p+"\t"+J(Cagir(_items_mainStats,Kayit("b",b,"g",b[0]=='u'?2d:1d,"p",(double)p)))+"\t"+J(EsyaKatalogu.DusmeSeviyesi(D(b),D(1d))))));
   var js=TestEsyaListesi(); Console.WriteLine("test paneli kayıt "+(js.Split("\"b\":").Length-1));
  }
 }
 static class P{ static void Main(string[] a){ var w="/tmp/claude-0/s/555753596084/scratchpad/Korant105/Assets/StreamingAssets/Korant/"; var k=new Kurallar(KuralVerisi.Denge(KuralVerisi.TeslimTablosu(File.ReadAllText(w+"denge.json"),File.ReadAllText(w+"denge-arsivi.json"))),BeceriAdlari.Turkce); k.Kiyas(a[0]); } }
}
