using System;
namespace Korant.Motor{ internal sealed partial class Kurallar{ internal void GucDene(){ Dunya();
 V S=Oku(_skills_SKILLS,"ofke1");
 double Hasar(V a,V d,V fx,string sk,out string et){ Yaz(S,"fx",Dizi(fx)); Console.Write(""); et=Cagir(_skills_describe,S).AsString();
  V b=Yeni(_battle_Battle,Kayit("party",Dizi(a),"waves",Dizi(Dizi(d)),"seed",5d,"v",94d)); Yontem(b,"advance"); if(!Olur(Oku(b,"pending")))Console.WriteLine("beklenen yok, over "+Oku(b,"over")); V u=Oku(b,"pending"),t=Yok; foreach(V x in Gez(Oku(b,"units"))) if(!Olur(Ayni(Oku(x,"id"),Oku(u,"id")))) t=x;
  Yaz(u,"crit",0d);Yaz(u,"mp",Oku(u,"maxMp"));Yaz(t,"maxHp",1e7);Yaz(t,"hp",1e7); Yontem(b,"perform",u,"ofke1",Oku(u,"id"));
  // dağılım yüzünden ortalama
  double top=0; Yontem(b,"perform",u,sk,Oku(t,"id")); V ol=Oku(b,"events"); if(sk=="w_basic")Console.WriteLine("  olay "+Yontem(Temel_JSON,"stringify",Oku(ol,Oku(ol,"length").Sayi-1)).AsString()); Yaz(t,"hp",1e7); for(int i=0;i<400;i++){ double h=Oku(t,"hp").Sayi; Yaz(u,"mp",Oku(u,"maxMp")); Yontem(b,"perform",u,sk,Oku(t,"id")); top+=h-Oku(t,"hp").Sayi; Yaz(t,"hp",1e7);Yaz(u,"hp",Oku(u,"maxHp")); if(!Olur(Oku(u,"alive")))Console.WriteLine("öldü"); }
  return top/400; }
 foreach(var (sinif,sk) in new[]{("warrior","w_basic"),("mage","m_basic")}) for(uint s=1;s<400;s++){ V p=Cagir(_bots_botPlayer,(double)s*7919,50d,.6); if(!Olur(Ayni(Cagir(_roster_clsOf,p,"h0"),sinif)))continue;
  Yaz(Oku(Oku(p,"heroes"),"h0"),"act",Dizi("ofke1"));
  V a=Cagir(_hero_heroUnit,p,"h0"); string e; string bas=Oku(Oku(Oku(a,"skills"),0d),"id").C==Cins.Metin?Oku(Oku(Oku(a,"skills"),0d),"id").AsString():Oku(Oku(a,"skills"),0d).AsString();
  double yok=Hasar(Cagir(_hero_heroUnit,p,"h0"),Cagir(_hero_heroUnit,p,"h0"),Kayit("k","st","s","ward","t",3d,"c",1d,"to","self"),bas,out e);
  foreach(var (ad,fx) in new[]{("apUp boş",Kayit("k","st","s","apUp","t",9d,"c",1d,"to","self")),("apUp %20",Kayit("k","st","s","apUp","t",9d,"c",1d,"to","self","p",.2)),("apUp %50",Kayit("k","st","s","apUp","t",9d,"c",1d,"to","self","p",.5)),("atkUp",Kayit("k","st","s","atkUp","t",9d,"c",1d,"to","self"))}){ double h=Hasar(Cagir(_hero_heroUnit,p,"h0"),Cagir(_hero_heroUnit,p,"h0"),fx,bas,out e); Console.WriteLine($"{sinif} {bas} {ad}: {yok:0.0} → {h:0.0} = {h/yok:0.000} | {e}"); }
  break; }
}}}
