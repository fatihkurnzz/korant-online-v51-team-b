using System;using System.IO;using System.Text;using System.Collections.Generic;using System.Linq;using System.Diagnostics;using System.Globalization;
namespace Korant.Motor{
 public sealed partial class DunyaMotoru{ internal Kurallar M=>_motor; }
 internal sealed partial class Kurallar{
  internal const string S0="/tmp/claude-0/s/333146627877/scratchpad/";
  internal void CarpanKapat(){ string cy=Environment.GetEnvironmentVariable("CY")??""; if(cy=="") return; if(cy!="sinif") throw new Exception("CY?"); V ayni=Islev((V k,V[] g)=>g[0]); _solo_soloHero=ayni; _solo_yamanBossHero=ayni; _solo_lowGearHero=ayni; _solo_avciDeepHero=ayni; _nobet_nobetUnit=ayni; }
  internal readonly List<string> dusen=new(); internal int KayitlariIsle(){ int n=0; if(Environment.GetEnvironmentVariable("KAYIT")=="0") return 0; V r=JsonOku(File.ReadAllText(S0+"devir/kayitlar.json"));
   foreach(V id in AlanAdlari(r)){ V k=Oku(r,id),s=Oku(k,"s"); n++;
    if(Olur(Oku(k,"sil"))){ Sil(_skills_SKILLS,id); continue; }
    V y=Kayit("id",id,"name",Oku(s,"ad"));
    foreach(V a in AlanAdlari(s)){ string q=a.AsString(); if(q is "id" or "ad" or "ik" or "n" or "not") continue; Yaz(y,a,Oku(s,a)); }
    if(!Olur(Oku(y,"fx"))) Yaz(y,"fx",Dizi());
    V es0=Oku(_skills_SKILLS,id); if(es0.C==Cins.Nesne) foreach(V a in AlanAdlari(es0)) if(!s.Alan.Veri.ContainsKey(a.AsString())&&a.AsString()!="name"&&a.AsString()!="id") dusen.Add(id.AsString()+"."+a.AsString()+"="+JsonYaz(Oku(es0,a)));
    Yaz(_skills_SKILLS,id,y); } return n; }
  static double S_(V u,string k){ V v; return u.C==Cins.Nesne&&u.Alan.Veri.TryGetValue(k,out v)&&v.C==Cins.Sayi?v.N:0; }
  static bool B_(V u,string k)=>u.C==Cins.Nesne&&u.Alan.Veri.TryGetValue(k,out V v)&&v.Dolu;
  static string M_(V u,string k)=>u.C==Cins.Nesne&&u.Alan.Veri.TryGetValue(k,out V v)&&v.C==Cins.Metin?(string)v.O:null;
  static V KopyaN(V o){ var a=o.Alan; var y=new Alanlar(a.Sira.Count+4); foreach(string k in a.Sira){ y.Sira.Add(k); y.Veri.Add(k,a.Veri[k]); } y.Kalip=a.Kalip; y.Yalin=a.Yalin; y.Sirala=a.Sirala; return new V(Cins.Nesne,y); }
  static V KopyaD(V d)=>new V(Cins.Dizi,new List<V>(d.Liste));
  static V KopyaDN(V d){ var l=new List<V>(d.Liste.Count); foreach(V x in d.Liste) l.Add(KopyaN(x)); return new V(Cins.Dizi,l); }
  static void Koy(V o,string k,V v)=>o.Alan.Koy(k,v);
  internal sealed class Zar{ public uint s; public V F; public Zar(){ F=Islev((V k,V[] a)=>(V)Al()); } public double Al(){ s+=0x6D2B79F5; uint t=s; t=(t^(t>>15))*(t|1); t^=t+(t^(t>>7))*(t|61); return (t^(t>>14))/4294967296.0; } }
  static string N(double x)=>x.ToString("0.##",CultureInfo.InvariantCulture);

  // ---- düşünen oyuncu: her hamle adayını savaşın kopyasında dener, gerisini oyunun Oto'suyla sürdürür
  readonly Zar _z1=new(),_z2=new(); internal long SayKopya=0;
  V Catal(V b,uint toh){ V y=KopyaN(b); var ul=Oku(b,"units").Liste; var nl=new List<V>(ul.Count); double pid=Oku(b,"pending").C==Cins.Nesne?S_(Oku(b,"pending"),"id"):-1; V pen=Bos;
   foreach(V u in ul){ V k=KopyaN(u); Koy(k,"st",KopyaDN(Oku(u,"st"))); Koy(k,"skills",KopyaDN(Oku(u,"skills"))); nl.Add(k); if(S_(u,"id")==pid) pen=k; }
   Koy(y,"units",new V(Cins.Dizi,nl)); Koy(y,"events",Dizi()); Koy(y,"kills",KopyaD(Oku(b,"kills"))); _z1.s=toh; _z2.s=toh^0x9e3779b9; Koy(y,"rand",_z1.F); Koy(y,"autoRand",_z2.F); Koy(y,"pending",pen); SayKopya++; return y; }
  internal static V Kahraman(V b){ foreach(V u in Oku(b,"units").Liste) if(M_(u,"side")=="A") return u; return Yok; }
  double Kalan(V b){ double tum=0,kal=0; double w=S_(b,"wave"); foreach(V u in Oku(b,"units").Liste) if(M_(u,"side")=="B"){ tum+=S_(u,"maxHp"); if(B_(u,"alive")) kal+=S_(u,"hp"); } int wi=0; foreach(V W in Oku(b,"waves").Liste){ if(wi++>w) foreach(V u in Gez(W)){ double h=S_(u,"maxHp"); tum+=h; kal+=h; } } return tum>0?kal/tum:0; }
  internal double SonDeger(V b,double pH0,double pM0){ V u=Kahraman(b); V ov=Oku(b,"over"); double hp=B_(u,"alive")?S_(u,"hp")/Math.Max(1,S_(u,"maxHp")):0; double ks=Kalan(b); double iks=(S_(u,"potHp")-pH0)*.03+(S_(u,"potMp")-pM0)*.02;
   if(ov.C==Cins.Metin) return ov.AsString()=="A"?2+hp*.6+iks:-1-ks+0;
   double mp=S_(u,"maxMp")>0?S_(u,"mp")/S_(u,"maxMp"):1; return (1-ks)*1.2+hp*.9+mp*.12+iks; }
  internal V Dusun(V b,uint toh,int ornek,int uzun){ V u=Oku(b,"pending"); double pH=S_(u,"potHp"),pM=S_(u,"potMp"); var ad=new List<(string,double)>();
   foreach(V id in Gez(Yontem(b,"usable",u))){ string s=id.AsString(); foreach(V h in Gez(Yontem(b,"targetsFor",u,id))) ad.Add((s,h.Sayi)); }
   if(pH>0&&S_(u,"cdHp")<=0&&S_(u,"hp")<S_(u,"maxHp")*.72) ad.Add(("@hp",0)); if(pM>0&&S_(u,"cdMp")<=0&&S_(u,"mp")<S_(u,"maxMp")*.6) ad.Add(("@mp",0));
   if(ad.Count==0) return Yok; if(ad.Count==1) return Dizi(ad[0].Item1,ad[0].Item2);
   double en=double.NegativeInfinity; V sec=Yok; foreach(var (k,h) in ad){ double top=0; bool ok=true; for(int o=0;o<ornek;o++){ V c=Catal(b,toh+(uint)o*7919u); try{ Yontem(c,"advance",Dizi(k,h)); }catch(KuralHatasi){ ok=false; break; }
      int n=0; while(!Olur(Oku(c,"over"))&&n++<uzun){ V a=Yontem(c,"autoChoice"); if(!Olur(a)) break; Yontem(c,"advance",a); } top+=SonDeger(c,pH,pM); }
     if(ok&&top/ornek>en){ en=top/ornek; sec=Dizi(k,h); } }
   return sec; }
  // Oto'nun seçimini temel alır; başka hamleyi ancak aynı zarlarla açıkça daha iyi çıkarsa seçer
  internal V Dusun2(V b,uint toh,int n1,int n2,int uzun,double kat){ V u=Oku(b,"pending"); double pH=S_(u,"potHp"),pM=S_(u,"potMp"); V c0=Catal(b,toh); V bz=Yontem(c0,"autoChoice"); if(!Olur(bz)) return Yok; string bk=Oku(bz,0d).AsString(); double bh=Oku(bz,1d).C==Cins.Sayi?Oku(bz,1d).Sayi:0; var ad=new List<(string,double)>();
   foreach(V id in Gez(Yontem(b,"usable",u))){ string s=id.AsString(); foreach(V h in Gez(Yontem(b,"targetsFor",u,id))) if(!(s==bk&&h.Sayi==bh)) ad.Add((s,h.Sayi)); }
   if(bk!="@hp"&&pH>0&&S_(u,"cdHp")<=0&&S_(u,"hp")<S_(u,"maxHp")*.72) ad.Add(("@hp",0)); if(bk!="@mp"&&pM>0&&S_(u,"cdMp")<=0&&S_(u,"mp")<S_(u,"maxMp")*.6) ad.Add(("@mp",0));
   if(ad.Count==0) return bz; double[] D(string k,double h,int a,int z,double[] eski){ var r=new double[z]; if(eski!=null) Array.Copy(eski,r,a); for(int o=a;o<z;o++){ V c=Catal(b,toh+(uint)o*7919u); try{ Yontem(c,"advance",Dizi(k,h)); }catch(KuralHatasi){ return null; } int n=0; while(!Olur(Oku(c,"over"))&&n++<uzun){ V q=Yontem(c,"autoChoice"); if(!Olur(q)) break; Yontem(c,"advance",q); } r[o]=SonDeger(c,pH,pM); } return r; }
   var b0=D(bk,bh,0,n2,null); if(b0==null) return bz; var L=new List<(string k,double h,double[] r,double m)>(); foreach(var (k,h) in ad){ var r=D(k,h,0,n1,null); if(r==null) continue; double m=0; for(int i=0;i<n1;i++) m+=r[i]-b0[i]; if(m>0) L.Add((k,h,r,m/n1)); }
   V sec=bz; double en=0; foreach(var x in L.OrderByDescending(x=>x.m).Take(2)){ var r=D(x.k,x.h,n1,n2,x.r); if(r==null) continue; double m=0,v=0; for(int i=0;i<n2;i++) m+=r[i]-b0[i]; m/=n2; for(int i=0;i<n2;i++){ double q=r[i]-b0[i]-m; v+=q*q; } double se=Math.Sqrt(v/(n2-1)/n2); if(m>kat*se+.005&&m>en){ en=m; sec=Dizi(x.k,x.h); } }
   return sec; }
  internal V SavasKur(V pb)=>Yeni(_battle_Battle,Cagir(_modes_setupOf,pb));
 }
}
