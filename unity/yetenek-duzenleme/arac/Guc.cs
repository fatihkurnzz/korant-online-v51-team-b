using System; using System.Collections.Generic; using System.Linq;
namespace Korant.Motor{ internal sealed partial class Kurallar{ internal void GucDene(){ Dunya();
 V S=Oku(_skills_SKILLS,"ofke1"); V eskiHedef=Oku(S,"target");
 V bul(string sinif){ for(uint s=1;s<400;s++){ V p=Cagir(_bots_botPlayer,(double)s*7919,50d,.6); if(Olur(Ayni(Cagir(_roster_clsOf,p,"h0"),sinif))){ Yaz(Oku(Oku(p,"heroes"),"h0"),"act",Dizi("ofke1")); return p; } } return Yok; }
 V pw=bul("warrior"); V H()=>Cagir(_hero_heroUnit,pw,"h0");
 V vur=Dizi(Kayit("k","dmg","m",1d)), kor=Dizi(Kayit("k","st","s","blind","t",1d,"c",1d));
 Yaz(S,"fx",kor); Console.WriteLine("açıklama: "+Cagir(_skills_describe,S).AsString()+" | "+Cagir(_skills_describe,Birlestir(Yay(S),"fx",Dizi(Kayit("k","st","s","blind","t",2d,"c",.5d,"to","all")))).AsString());
 string Kur(uint tohum,int dost,int dusman,string tur,out V b,out V u){ var a=new V[dost];for(int i=0;i<dost;i++)a[i]=H(); var c=new V[dusman];for(int i=0;i<dusman;i++)c[i]=H();
  b=Yeni(_battle_Battle,Kayit("party",Dizi(a),"waves",Dizi(Dizi(c)),"seed",(double)tohum,"v",94d)); Yontem(b,"advance"); u=Oku(b,"pending"); Yaz(S,"target",tur); foreach(V x in Gez(Oku(b,"units"))){Yaz(x,"maxHp",1e7);Yaz(x,"hp",1e7);Yaz(x,"mp",Oku(x,"maxMp"));} return ""; }
 int Hak(V u){ foreach(V x in Gez(Oku(u,"st"))) if(Olur(Ayni(Oku(x,"s"),"blind"))) return (int)Oku(x,"t").Sayi; return 0; }
 void Kor(V b,V u,double t)=>Yontem(b,"setStatus",u,Kayit("s","blind","t",t,"v",0d,"fresh",Yanlis));
 string Son(V b){ V e=Oku(b,"events"); for(int i=(int)Oku(e,"length").Sayi-1;i>=0;i--) if(Olur(Ayni(Oku(Oku(e,(double)i),"t"),"skill"))) return Oku(Oku(e,(double)i),"target").Sayi+":"+string.Join(",",Dizin(Oku(Oku(e,(double)i),"fx"))); return "?"; }
 IEnumerable<string> Dizin(V fx){ foreach(V f in Gez(fx)) yield return Oku(f,"k").AsString()+Oku(f,"u").Sayi; }
 foreach(string et in new[]{"mark","blind"}){ var kosu=new List<string>(); for(int k=0;k<3;k++){ var sb=new System.Text.StringBuilder(); for(uint t=1;t<=4;t++){ Kur(t,3,3,"enemy",out var b,out var u); foreach(V x in Gez(Oku(b,"units"))){Yaz(x,"maxHp",30000d);Yaz(x,"hp",30000d);}
  Yaz(S,"fx",Dizi(Kayit("k","dmg","m",1d,"to","t"),Kayit("k","st","s",et,"t",1d,"c",1d,"to","t"))); int g=0; while(!Olur(Oku(b,"over"))&&g++<200){ V q=Oku(b,"pending"); if(q.C!=Cins.Nesne)break; Yontem(b,"advance",Yontem(b,"autoChoice",q)); }
  sb.Append('['+Oku(b,"over").ToString()+g+']'); foreach(V e in Gez(Oku(b,"events"))) if(Olur(Ayni(Oku(e,"t"),"skill"))) sb.Append(Oku(e,"u").Sayi+">"+Oku(e,"target").Sayi+Oku(e,"skill").AsString()+" "); } kosu.Add(sb.ToString()); }
  int f=0; while(f<Math.Min(kosu[1].Length,kosu[0].Length)&&kosu[0][f]==kosu[1][f])f++; Console.WriteLine($"{et}: 1=2 {kosu[0]==kosu[1]} 2=3 {kosu[1]==kosu[2]} ilk fark {f}/{kosu[0].Length} "+kosu[0].Substring(Math.Max(0,Math.Min(f,kosu[0].Length-1)-80),Math.Min(100,kosu[0].Length-Math.Max(0,Math.Min(f,kosu[0].Length-1)-80)))); }
 Yaz(S,"target",eskiHedef);
}}}
