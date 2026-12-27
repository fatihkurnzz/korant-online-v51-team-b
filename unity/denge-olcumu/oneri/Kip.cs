using System;using System.IO;using System.Collections.Generic;using System.Linq;using System.Diagnostics;
namespace Korant.Motor{
 internal sealed partial class Kurallar{
  // Etkinlik kipleri: Akın, Gök Yarığı, Mühürlü Oda, Avcı Seferi (5. adım ve Av Kaptanı), Oba Avı, Dünya Baskını, Kristal Nöbeti (dalga, muhafız, bey)
  void Kip(string[] a){ int sh=int.Parse(a[1]),ns=int.Parse(a[2]),n=int.Parse(a[3]); SecimOku(); var o=new StreamWriter(CIK+"cykip_"+sh+".jsonl"); var w=Stopwatch.StartNew(); int ix=0,say=0; var hata=new SortedDictionary<string,int>();
   double hs=1.76e12; while(!Olur(Cagir(_baskin_raidOpen,hs))) hs+=86400e3;
   foreach(int lv in new[]{30,50,65}) foreach(string bs in (Environment.GetEnvironmentVariable("DB")??"iyi,essiz").Split(',')) foreach(string kp in new[]{"akin","rift","seal","av5","av10","clanboss","baskin","nbdalga","nbmuhafiz","nbbey"}) foreach(string y in YOL) for(int s=TO;s<TO+n;s++){ if(ix++%ns!=sh||kp[0]=='n'&&lv<46) continue;
    try{ V p=Giydir(y,lv,Basamak(bs,y,lv),(uint)(s*131+lv*7+1),"default",null); Yaz(p,"energy",500d); Yaz(p,"battle",Bos); Yaz(p,"pots",Kayit("hp",9d,"mp",9d)); Yaz(p,"seals",5d); uint th=(uint)(s*977+lv*31+kp[0]*7+kp.Length*13); V ev=Env(th,hs); Yaz(ev,"localRunes",Yanlis); string mod=kp;
     if(kp=="clanboss") Yaz(p,"clan",Kayit("id","k"));
     if(kp.StartsWith("av")){ mod="well"; double ad=double.Parse(kp.Substring(2)); V yl=Dizi(); for(int k=0;k<(int)ad;k++) DiziEkle(yl,(V)(double)(k==9?1:s%3)); Yaz(p,"av",Kayit("v",(double)AvSurum,"no",1d,"tohum",Cagir(_modes_seedOf,ev),"sv",(double)lv,"adim",ad,"yol",yl,"can",(double)AvTamCan,"durum","savas","oz",Dizi(),"top",Kayit("t0",0d,"t1",0d,"t2",0d,"akce",0d,"xp",0d))); }
     if(kp.StartsWith("nb")){ mod="nobet"; string br=lv>=60?"high":"low"; double bas=hs-(kp=="nbmuhafiz"?Oku(Oku(_nobet_NOBET,"buffAt"),0d).Sayi*60000+1000:30000); V N=Kayit("br",br,"start",bas,"key",br+":"+NN(bas),"n",(double)(s%24),"buffs",0d); if(kp=="nbbey") Yaz(N,"boss",Dogru); Yaz(p,"nobet",N); }
     V b=Cagir(_modes_startBattle,p,Kayit("mode",mod),ev); Cagir(_game_armPots,p,b); double bm=0; foreach(V wv in Gez(Oku(b,"waves"))) foreach(V m in Gez(wv)) if(Olur(Oku(m,"boss"))) bm+=Oku(m,"maxHp").Sayi; V bt=Yeni(_battle_Battle,Kurulum(b)); var r=Oyna(bt); say++; double bd=0,ys=0,yo=0; foreach(V u in Gez(Oku(bt,"units"))) if(Oku(u,"side").AsString()=="B"){ if(Olur(Oku(u,"boss"))) bd+=1-Math.Max(0,Oku(u,"hp").Sayi)/Oku(u,"maxHp").Sayi; }
     o.WriteLine($"{{\"b\":\"{bs}\",\"sv\":{lv},\"kip\":\"{kp}\",\"y\":\"{y}\",\"w\":\"{r.w}\",\"t\":{r.tur},\"hp\":{N(r.hpA)},\"dal\":{N(Oku(bt,"wave").Sayi)},\"dalga\":{Oku(b,"waves").Liste.Count},\"bcan\":{N(bm)},\"bhas\":{N(bd*bm)}}}"); }catch(Exception e){ string k=kp+": "+e.Message; hata[k]=hata.TryGetValue(k,out int q)?q+1:1; } }
   o.Flush(); foreach(var k in hata) Console.WriteLine("HATA "+k.Key+" x"+k.Value); Console.WriteLine($"cykip {sh}: {say} {w.ElapsedMilliseconds/1000.0:0.0} sn"); }
  static string NN(double x)=>x.ToString("0",System.Globalization.CultureInfo.InvariantCulture);
 }}
