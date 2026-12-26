using System;using System.IO;using System.Text;using System.Collections.Generic;using System.Linq;using System.Diagnostics;using System.Globalization;
namespace Korant.Motor{
 // Ölçüm için akıllı oyuncu. Oyunun kodunu değiştirmez: savaşın "ai" adımının yerine bu sürecin içinde geçer.
 // Her karar için kullanılabilir her yetenek × her hedef savaşın kopyasında denenir (şansa bağlı kısımlar ORNEK ayrı şansla), sonuç Deger() ile puanlanır.
 internal sealed partial class Kurallar{
  sealed class Ayar{ public string ad="ai"; public double M=12,K=.8,c0=.5,g=.8,ku=1,sf=1,yk=0,dw=1,cw=1,pol=0; public int ornek=6,derin=0,dal=4,uzun=8; 
   public static Ayar Coz(string s){ var a=new Ayar(); var p=s.Split(':'); a.ad=p[0]; if(p.Length>1) foreach(string q in p[1].Split(';')){ var e=q.Split('='); double v=double.Parse(e[1],CultureInfo.InvariantCulture); switch(e[0]){ case "M":a.M=v;break; case "K":a.K=v;break; case "c0":a.c0=v;break; case "g":a.g=v;break; case "ku":a.ku=v;break; case "sf":a.sf=v;break; case "yk":a.yk=v;break; case "dw":a.dw=v;break; case "cw":a.cw=v;break; case "pol":a.pol=v;break; case "n":a.ornek=(int)v;break; case "d":a.derin=(int)v;break; case "dal":a.dal=(int)v;break; case "u":a.uzun=(int)v;break; default: throw new Exception(q);} } return a; } }
  Dictionary<string,double[]> _katki=null; Ayar _oyA=new(),_oyB=new(); long _say_ai=0,_say_sim=0; V _aiEski=Yok;
  void AkilTak(){ if(_aiEski.C==Cins.Yontem) return; V kal=((Davranis)_battle_Battle.O).Kalip; _aiEski=Oku(kal,"ai"); if(_aiEski.C!=Cins.Yontem) throw new Exception("ai yok");
   Yaz(kal,"ai",Islev((V b,V[] g)=>{ V u=g[0]; if(Olur(Oku(b,"aiFork"))) return Bagli(_aiEski,b,g); _say_ai++; Ayar a=Oku(u,"side").AsString()=="A"?_oyA:_oyB;
    if(a.ad=="ai") return Bagli(_aiEski,b,g);
    if(a.ad=="motor"){ V c=Yontem(b,"smart",u); if(!Olur(c)) c=Bagli(_aiEski,b,g); return c; }
    V sc=AkilSec(b,u,a); if(_kulk!=null){ string kk=_kulOn+M_(u,"specPath")+"|"+Oku(sc,0d).AsString()+(Oku(sc,1d).Sayi>0&&B_(Birim(b,Oku(sc,1d).Sayi),"mon")?"@anit":""); _kulk[kk]=_kulk.GetValueOrDefault(kk)+1; } return sc; })); }
  static double S_(V u,string k){ V v; return u.Alan.Veri.TryGetValue(k,out v)&&v.C==Cins.Sayi?v.N:0; }
  static bool B_(V u,string k)=>u.Alan.Veri.TryGetValue(k,out V v)&&v.Dolu;
  static string M_(V u,string k)=>u.Alan.Veri.TryGetValue(k,out V v)&&v.C==Cins.Metin?(string)v.O:null;
  static V KopyaN(V o){ var a=o.Alan; var y=new Alanlar(a.Sira.Count+4); foreach(string k in a.Sira){ y.Sira.Add(k); y.Veri.Add(k,a.Veri[k]); } y.Kalip=a.Kalip; y.Yalin=a.Yalin; y.Sirala=a.Sirala; return new V(Cins.Nesne,y); }
  static V KopyaD(V d)=>new V(Cins.Dizi,new List<V>(d.Liste));
  static V KopyaDN(V d){ var l=new List<V>(d.Liste.Count); foreach(V x in d.Liste) l.Add(KopyaN(x)); return new V(Cins.Dizi,l); }
  static void Koy(V o,string k,V v)=>o.Alan.Koy(k,v);
  sealed class Sans{ public double q; public int i; public V F; public Sans(){ F=Islev((V k,V[] a)=>(V)((q+(i++)*0.6180339887498949)%1)); } }
  sealed class Zar{ public uint s; public V F; public Zar(){ F=Islev((V k,V[] a)=>(V)Al()); } public double Al(){ s+=0x6D2B79F5; uint t=s; t=(t^(t>>15))*(t|1); t^=t+(t^(t>>7))*(t|61); return (t^(t>>14))/4294967296.0; } }
  readonly Sans _sans=new(); readonly Zar _zar=new();
  V Catal(V b,V rand){ V y=KopyaN(b); var ul=Oku(b,"units").Liste; var nl=new List<V>(ul.Count); foreach(V u in ul){ V k=KopyaN(u); Koy(k,"st",KopyaDN(Oku(u,"st"))); Koy(k,"skills",KopyaDN(Oku(u,"skills"))); nl.Add(k); } Koy(y,"units",new V(Cins.Dizi,nl)); Koy(y,"events",Dizi()); Koy(y,"kills",KopyaD(Oku(b,"kills"))); Koy(y,"rand",rand); Koy(y,"pending",Bos); Koy(y,"aiFork",Dogru);
   V br=Oku(b,"bannerResults"); if(br.C==Cins.Dizi) Koy(y,"bannerResults",KopyaD(br)); V bd=Oku(b,"bdw"); if(bd.C==Cins.Nesne){ V n=KopyaN(bd); Koy(n,"pts",KopyaN(Oku(bd,"pts"))); Koy(n,"dmg",KopyaN(Oku(bd,"dmg"))); if(Oku(bd,"remaining").C==Cins.Dizi) Koy(n,"remaining",KopyaD(Oku(bd,"remaining"))); Koy(y,"bdw",n); } _say_sim++; return y; }
  // ---- birimin sabit bilgisi: tur başına ortalama çıkış
  sealed class Bil{ public bool fiz,mon; public double guc,m,sifa,crit,cd; public int id; public string side; }
  readonly Bil[] _bil=new Bil[64];
  Bil BilOf(V u){ int id=(int)S_(u,"id"); Bil x=_bil[id]; if(x!=null) return x; x=new Bil{id=id,side=M_(u,"side"),mon=B_(u,"mon")}; _bil[id]=x; if(x.mon) return x; double atk=S_(u,"atk"),mag=S_(u,"mag"); var ls=new List<(double p,double c,bool f)>(); double sf=0;
   foreach(V k in Oku(u,"skills").Liste){ V S=Oku(_skills_SKILLS,Oku(k,"id")); if(S.C!=Cins.Nesne) continue; double c=S_(S,"cd"); string tg=M_(S,"target"),sc=M_(S,"sc"); double ps=0; bool fz=true; foreach(V f in Gez(Oku(S,"fx"))){ string kk=M_(f,"k"); if(kk=="dmg"){ string s2=M_(f,"sc")??sc; bool fi=s2!="mag"; double h=S_(f,"hits"); if(h==0) h=1; ps+=(fi?atk:mag)*S_(f,"m")*h*(tg=="enemies"?2:1); fz=fi; } else if(kk=="heal"){ double hv=S_(f,"flat")+S_(f,"m")*mag; sf=Math.Max(sf,hv*(tg=="allies"?2.5:1)/(c+1)); } } if(ps>0) ls.Add((ps,Math.Max(1,c),fz)); }
   ls.Sort((a,b)=>b.p.CompareTo(a.p)); var cdn=new double[ls.Count]; double top=0; bool ff=true; for(int t=0;t<10;t++){ for(int i=0;i<ls.Count;i++) if(cdn[i]<=0){ top+=ls[i].p; cdn[i]=ls[i].c; if(t==0) ff=ls[i].f; break; } for(int i=0;i<ls.Count;i++) cdn[i]--; }
   x.fiz=ff; x.m=top/10; x.guc=Math.Max(atk,mag); x.sifa=sf; x.crit=S_(u,"crit"); x.cd=Math.Max(1,S_(u,"critDmg")); return x; }
  sealed class Dur{ public bool cc; public double atkUp=1,atkDn=1,ap=1,defK=1,arm,crit,mark=1,burn,regen,shield,fire,bolt,res,hpUp; public bool taunt,invis,ward,blind,rot,prov; public double tcc,tatkUp,tatkDn,tap,tdef,tarm,tcrit,tmark,tshield,tdot,tres,tinv; }
  // Savaş durumunun "me" tarafı için değeri. Birim: ortalama bir karakterin tam canı ~ 1.
  double Deger(V b,string me,Ayar a){ V ov=Oku(b,"over"); double v=0; V bd=Oku(b,"bdw"); bool anit=bd.C==Cins.Nesne; var ul=Oku(b,"units").Liste; int n=ul.Count; double wave=S_(b,"wave");
   if(ov.C==Cins.Metin) v+=ov.AsString()==me?200:ov.AsString()=="D"?0:-200;
   V br=Oku(b,"bannerResults"); if(br.C==Cins.Dizi){ foreach(V x in br.Liste) v+=x.AsString()==me?40:x.AsString()=="D"?0:-40; }
   double nA=0,nB=0,hA=0,hB=0,dA=0,dB=0; // yaşayan, ortalama taban can, çıkış
   foreach(V u in ul){ if(B_(u,"mon")||!B_(u,"alive")) continue; if(!anit&&M_(u,"side")=="B"&&S_(u,"wave")!=wave) continue; double bz=S_(u,"maxHp")-S_(u,"hpb")+S_(u,"hpd"); if(M_(u,"side")=="A"){nA++;hA+=bz;} else {nB++;hB+=bz;} }
   if(nA>0)hA/=nA; else hA=1; if(nB>0)hB/=nB; else hB=1; double Kd=120+3*(S_(ul[0],"lvl")-1);
   // taraf başına ham çıkış (rakibin ortalama canına oranla, tur başına)
   Span<double> cik=stackalloc double[n]; double tA=0,tB=0; for(int i=0;i<n;i++){ V u=ul[i]; Bil x=BilOf(u); if(x.mon||!B_(u,"alive")) continue; bool As=x.side=="A"; double h=As?hB:hA; double o=x.m*0.62/h*(1+x.crit*(x.cd-1)); cik[i]=o; if(As)tA+=o; else tB+=o; }
   double ort=(tA+tB)/Math.Max(1,nA+nB);
   for(int i=0;i<n;i++){ V u=ul[i]; Bil x=BilOf(u); if(x.mon) continue; if(!anit&&x.side=="B"&&S_(u,"wave")!=wave) continue; bool As=x.side=="A"; double isa=As==(me=="A")?1:-1; double sifaO=x.sifa/(As?hA:hB); double w=0.6+0.4*Math.Min(2,(cik[i]+a.sf*Math.Min(.35,sifaO))/Math.Max(1e-6,ort));
    if(!B_(u,"alive")){ if(anit) { double kal=S_(u,"rise")-S_(bd,"round"); v+=isa*w*(a.c0+1)*0.45*(1-Math.Max(0,Math.Min(5,kal))/5); } continue; }
    double tab=S_(u,"maxHp")-S_(u,"hpb")+S_(u,"hpd"),hp=S_(u,"hp"); double r=Math.Min(1,hp/tab),ek=Math.Max(0,hp-tab)/tab; 
    double gelen=(As?tB:tA)/Math.Max(1,(As?nA:nB)+(anit?.5:0)); // bu birime tur başına gelen (oran)
    double def=S_(u,"def"); double kf=Kd/(Kd+def); double ck=cik[i]+a.sf*Math.Min(.35,sifaO); double d=0,sh=0; double defK=1,arm=0,tdf=0;
    foreach(V s in Oku(u,"st").Liste){ string k=M_(s,"s"); double t=Math.Min(3,S_(s,"t")),vv=S_(s,"v"); if(t<=0) continue; switch(k){
      case "stun": case "freeze": d-=a.cw*ck*t; break;
      case "atkUp": d+=.3*ck*t*.9; break; case "atkDown": d-=.3*ck*t*.9; break; case "apUp": if(x.fiz) d+=(vv>0?vv:.2)*ck*t*.9; break; case "weakP": if(x.fiz) d-=(vv>0?vv:.2)*ck*t*.9; break;
      case "strUp": if(x.fiz) d+=vv/Math.Max(1,x.guc)*ck*t*.9; break; case "mpDown": if(!x.fiz) d-=Math.Min(.5,vv/Math.Max(1,x.guc))*ck*t*.9; break;
      case "critUp": d+=.25*(x.cd-1)*ck*t*.9; break; case "blind": d-=.3*ck; break;
      case "defUp": defK*=1+(vv>0?vv:.4); tdf=Math.Max(tdf,t); break; case "defDown": defK*=.7; tdf=Math.Max(tdf,t); break; case "armorUp": arm=vv; tdf=Math.Max(tdf,t); break;
      case "mark": d-=.2*gelen*t; break; case "burn": case "poison": case "bleed": d-=Math.Min(vv*t,hp)/tab*.95; break; case "regen": d+=Math.Min(vv*t,Math.Max(0,tab-hp)+vv)/tab*.8; break; case "rot": d-=.05; break;
      case "shield": sh+=Math.Min(vv/tab,gelen*t*1.6)*.9; break; case "resUp": d+=.2*.35*gelen*t; break; case "fireRes": case "boltRes": d+=.0035*vv*gelen*t*Pay(ul,x.side,k); break;
      case "ward": d+=.06; break; case "invis": d+=.55*gelen*t; break; case "see": d+=.01; break;
      case "taunt": d+=a.ku*Korur(ul,n,x.side,i,tab,kf,anit)*(As?tB:tA)*t*.7; break; case "provoked": d-=0; break; case "guard": d+=.04*t; break; case "hpDown": d-=.03*t; break; } }
    if(tdf>0){ double yk=Kd/(Kd+def*defK+arm); d+=(kf-yk)/kf*gelen*Fizpay(ul,x.side)*tdf*.9; }
    double mm=S_(u,"maxMp")>0?Math.Min(1,S_(u,"mp")/S_(u,"maxMp")):1; double ekD=Math.Min(ek,gelen*1.5)*.7;
    v+=isa*w*(a.c0+Math.Pow(Math.Max(0,r),a.g)+ekD+sh+a.dw*d+.12*Math.Sqrt(mm)); }
   // kışkırtma: kışkırtılan rakip kışkırtana vurmak zorunda
   for(int i=0;i<n;i++){ V u=ul[i]; if(_bil[(int)S_(u,"id")].mon||!B_(u,"alive")) continue; foreach(V s in Oku(u,"st").Liste) if(M_(s,"s")=="provoked"){ int by=(int)S_(s,"by"); for(int j=0;j<n;j++) if((int)S_(ul[j],"id")==by&&B_(ul[j],"alive")){ Bil y=_bil[by]; double tab=S_(ul[j],"maxHp"),kf=Kd/(Kd+S_(ul[j],"def")); double isa=(y.side==me)?1:-1; v+=isa*a.ku*Korur(ul,n,y.side,j,tab,kf,anit)*cik[i]*Math.Min(2,S_(s,"t"))*.7; } } }
   if(anit){ double pA=S_(Oku(bd,"pts"),"A"),pB=S_(Oku(bd,"pts"),"B"),gA=S_(Oku(bd,"dmg"),"A"),gB=S_(Oku(bd,"dmg"),"B"); double mh=1,mc=0; foreach(V u in ul) if(B_(u,"mon")){ mh=S_(u,"maxHp"); mc=S_(u,"hp"); } double tur=S_(bd,"round"),top=S_(bd,"rounds"); double s=me=="A"?1:-1; double pr=(gA+gB)/mh*top/Math.Max(3,tur+1); double yik=1/(1+Math.Exp(-(pr-1)*6)); v+=s*a.K*(1+a.yk*(1-yik)*tur/top)*(pA-pB)+s*a.M*(a.yk>0?.35+.65*yik:1)*(gA-gB)/mh; }
   return v; }
  // Kışkırtmayla vuruşun ortalama arkadaştan bu birime kayması ne kazandırır (tur başına gelen hasar oranı 1 iken)
  double Korur(List<V> ul,int n,string side,int ben,double tab,double kf,bool anit){ double top=0; int say=0; double Kd=120+3*(S_(ul[0],"lvl")-1); for(int i=0;i<n;i++){ V u=ul[i]; if(i==ben||B_(u,"mon")||!B_(u,"alive")||M_(u,"side")!=side) continue; double t2=S_(u,"maxHp"); double rr=S_(u,"hp")/t2; top+=Kd/(Kd+S_(u,"def"))/t2*(1+.6*(1-rr)); say++; } if(say==0) return 0; double bn=kf/tab*(1+.6*(1-S_(ul[ben],"hp")/tab)); double o=top/say; return Math.Max(-.3,Math.Min(.8,(o-bn)/o)); }
  double Pay(List<V> ul,string side,string k){ int f=0,t=0; foreach(V u in ul){ if(B_(u,"mon")||!B_(u,"alive")||M_(u,"side")==side) continue; t++; string p=M_(u,"specPath"); if(k=="fireRes"&&p=="alaz"||k=="boltRes"&&(p=="boran"||p=="bozan")) f++; } return t==0?0:(double)f/t; }
  double Fizpay(List<V> ul,string side){ double f=0,t=0; foreach(V u in ul){ if(B_(u,"mon")||!B_(u,"alive")||M_(u,"side")==side) continue; Bil x=_bil[(int)S_(u,"id")]; if(x==null) continue; t+=x.m; if(x.fiz) f+=x.m; } return t==0?0:f/t; }
  V AkilSec(V b,V u,Ayar a){ string me=M_(u,"side"); double uid=S_(u,"id"); V ids=Yontem(b,"usable",u); var ad=new List<(V id,V t,double p)>(); 
   foreach(V x in Oku(b,"units").Liste) BilOf(x);
   foreach(V id in ids.Liste){ foreach(V t in Yontem(b,"targetsFor",u,id).Liste){ double top=0; for(int i=0;i<a.ornek;i++){ _sans.q=(i+.5)/a.ornek; _sans.i=0; V s=Catal(b,_sans.F); V su=Birim(s,uid); Yontem(s,"perform",su,id,t); top+=Deger(s,me,a); } ad.Add((id,t,top/a.ornek)); } }
   if(ad.Count==0) throw new Exception("hamle yok"); ad.Sort((x,y)=>y.p.CompareTo(x.p));
   if(_katki!=null){ string y0=M_(u,"specPath")+"|"+ad[0].id.AsString(); double ik=double.NaN; foreach(var z in ad) if(z.id.AsString()!=ad[0].id.AsString()){ ik=z.p; break; } if(!_katki.TryGetValue(y0,out var kd)) _katki[y0]=kd=new double[2]; kd[0]++; if(!double.IsNaN(ik)) kd[1]+=Math.Min(1.2,ad[0].p-ik); }
   if(a.derin>0&&ad.Count>1){ int k=Math.Min(a.dal,ad.Count); double eb=double.NegativeInfinity; int en=0; uint kok=(uint)(S_(b,"turns")*7919+S_(b,"seed0")); for(int j=0;j<k;j++){ if(ad[0].p-ad[j].p>2.5) break; double top=0; for(int i=0;i<a.derin;i++){ _zar.s=kok+(uint)i*104729; V s=Catal(b,_zar.F); V su=Birim(s,uid); Yontem(s,"perform",su,ad[j].id,ad[j].t); Yontem(s,"endTurn",su); if(Oku(s,"bdw").C==Cins.Nesne&&!Olur(Oku(s,"over"))) Yontem(s,"bdwTurn",su); Surdur(s,a.uzun,a); top+=Deger(s,me,a); } if(top>eb){ eb=top; en=j; } } return Dizi(ad[en].id,ad[en].t); }
   return Dizi(ad[0].id,ad[0].t); }
  static V Birim(V b,double id){ foreach(V u in Oku(b,"units").Liste) if(S_(u,"id")==id) return u; return Yok; }
  // Kopyada N hamle daha: iki taraf da oyunun kendi kuralıyla sürdürür
  // Devam oyununda hızlı akıllı seçim: her hamle bir kez denenir
  V HizliSec(V b,V u,Ayar a){ string me=M_(u,"side"); double uid=S_(u,"id"); V ei=Yok,et=Yok; double eb=double.NegativeInfinity; V rnd=Oku(b,"rand"); foreach(V id in Yontem(b,"usable",u).Liste) foreach(V t in Yontem(b,"targetsFor",u,id).Liste){ _sans.q=.5; _sans.i=0; V s=Catal(b,_sans.F); Yontem(s,"perform",Birim(s,uid),id,t); double p=Deger(s,me,a); if(p>eb){ eb=p; ei=id; et=t; } } return Dizi(ei,et); }
  void Surdur(V s,int n,Ayar a){ bool bd=Oku(s,"bdw").C==Cins.Nesne; for(int i=0;i<n&&!Olur(Oku(s,"over"));i++){ V u=Yontem(s,"nextActor"); if(!Olur(u)) break; if(!Olur(Yontem(s,"startTurn",u))){ if(B_(u,"alive")) Yontem(s,"endTurn",u); if(bd&&!Olur(Oku(s,"over"))) Yontem(s,"bdwTurn",u); continue; } V c=a.pol>0?HizliSec(s,u,a):Bagli(_aiEski,s,u,Oku(s,"rand")); Yontem(s,"perform",u,Oku(c,0d),Oku(c,1d)); Yontem(s,"endTurn",u); if(bd&&!Olur(Oku(s,"over"))) Yontem(s,"bdwTurn",u); } }
  string Kos(V bt){ Array.Clear(_bil,0,_bil.Length); Yontem(bt,"advance"); if(!Olur(Oku(bt,"over"))) throw new Exception("savaş bitmedi"); return Oku(bt,"over").AsString(); }
 }}
