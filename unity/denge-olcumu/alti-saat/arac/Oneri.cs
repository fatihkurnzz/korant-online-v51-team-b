using System;using System.Collections.Generic;using System.Globalization;using System.Linq;
namespace Korant.Motor{ internal sealed partial class Kurallar{
  // ONERI=seçim:kat,...   seçim = [alan/]kimlik | kimlik* | @ağaç ; alan: dmg (varsayılan), heal, dot, cd, mp, st.<durum>
  void OneriIsle(string sh){ BirimIsle(sh); string on=Environment.GetEnvironmentVariable("ONERI"); if(string.IsNullOrEmpty(on)) return; foreach(string pr in on.Split(',')){ var q=pr.Split(':'); double kat=double.Parse(q[1],CultureInfo.InvariantCulture); string sec=q[0],alan="dmg"; int sl=sec.IndexOf('/'); if(sl>0){ alan=sec.Substring(0,sl); sec=sec.Substring(sl+1); } int nn=0;
    foreach(V id in AlanAdlari(_skills_SKILLS)){ string ad=id.AsString(); V S=Oku(_skills_SKILLS,id); bool uy=sec[0]=='@'?(Oku(S,"tree").C==Cins.Metin&&Oku(S,"tree").AsString()==sec.Substring(1)):sec.EndsWith("*")?ad.StartsWith(sec.TrimEnd('*')):ad==sec; if(!uy) continue;
     if(alan=="hedef"){ Yaz(S,"target","enemies"); nn++; continue; }
     if(alan=="pve"){ if(Olur(Oku(S,"pve"))){ Sil(S,"pve"); nn++; } continue; }
     if(alan=="mag"||alan=="atk"){ Yaz(S,"sc",alan); V fz=Oku(S,"fx"); if(fz.C!=Cins.Bos) foreach(V f in Gez(fz)) if(Oku(f,"sc").C==Cins.Metin) Yaz(f,"sc",alan); nn++; continue; }
     if(alan=="pv"){ V fp=Oku(S,"fx"); if(fp.C!=Cins.Bos) foreach(V f in Gez(fp)) if(Oku(f,"k").AsString()=="dmg"){ Yaz(f,"pv",kat); nn++; } continue; }
     if(alan=="flat"){ V fy=Oku(S,"fx"); if(fy.C!=Cins.Bos) foreach(V f in Gez(fy)) if(Oku(f,"flat").C==Cins.Sayi){ Yaz(f,"flat",Math.Round(Oku(f,"flat").Sayi*kat)); nn++; } continue; }
     if(alan=="cd"){ if(Oku(S,"cd").C==Cins.Sayi){ Yaz(S,"cd",Math.Max(0,Oku(S,"cd").Sayi+kat)); nn++; } continue; }
     V fx=Oku(S,"fx"); if(fx.C==Cins.Bos) continue; foreach(V f in Gez(fx)){ string k=Oku(f,"k").AsString(); if(alan=="dmg"&&k=="dmg"||alan=="heal"&&k=="heal"){ if(Oku(f,"m").C==Cins.Sayi){ Yaz(f,"m",Oku(f,"m").Sayi*kat); nn++; } } } }
    if(nn==0) throw new Exception("ONERI boş: "+pr); if(sh=="0") Console.WriteLine("ONERI "+pr+" -> "+nn); } }
  // yetenekte "pv" varsa oyuncuya (sınıfı olan hedefe) vuruş bu katla çarpılır, yaratığa tam vurur
  static V PvKat(V f,V t){ V p=Oku(f,"pv"); return p.C==Cins.Sayi&&Oku(t,"cls").C==Cins.Metin?p:D(1d); }
  // BIRIM=sınıf/uzmanlık.alan:kat,... karakterin görünen can/savunma/saldırı/büyü değerini ölçekler (sınıf ya da eşya değerinin yükseltilmesine karşılık)
  void BirimIsle(string sh){ string bi=Environment.GetEnvironmentVariable("BIRIM"); if(string.IsNullOrEmpty(bi)) return; var L=bi.Split(',').Select(p=>{var q=p.Split(':');var r=q[0].Split('.');return (kim:r[0],alan:r[1],kat:double.Parse(q[1],CultureInfo.InvariantCulture));}).ToList(); V es=_hero_heroUnit; bool ilk=true;
    _hero_heroUnit=Islev((V k,V[] g)=>{ V u=Cagir(es,g); if(u.C==Cins.Bos||u.C==Cins.Yok) return u; string cl=M_(u,"cls"),sp=M_(u,"specPath"); foreach(var x in L) if(x.kim==cl||x.kim==sp){ foreach(string an in x.alan=="hp"?new[]{"maxHp","hp"}:new[]{x.alan}) if(Oku(u,an).C==Cins.Sayi){ double e=Oku(u,an).Sayi; Yaz(u,an,Math.Round(e*x.kat)); if(ilk&&sh=="0"){ Console.WriteLine($"BIRIM {x.kim}.{an} {e} -> {Oku(u,an).Sayi}"); ilk=false; } } } return u; }); }
  // Uzmanlıkların düelloda ve takımda taşıdığı yetenekler
  void KitDok(){ SecimOku(); var dz=new HashSet<string>(); foreach(string kip in new[]{"pvpSolo","default"}) foreach(int lv in new[]{16,36,56,65}) foreach(string y in YOL){ V p=Giydir(y,lv,Basamak("iyi",y,lv),7u,kip,"sancak"); V u=Cagir(_hero_heroUnit,p,"h0"); var ks=Gez(Oku(u,"skills")).Select(q=>q.C==Cins.Metin?q.AsString():Oku(q,"id").AsString()).ToArray(); foreach(string k in ks) dz.Add(k); Console.WriteLine($"{kip}|{lv}|{y}|{string.Join(",",AlanAdlari(Oku(DH(p),"tree")).Select(q=>q.AsString()+":"+N(Oku(Oku(DH(p),"tree"),q).Sayi)))}|{string.Join(",",ks)}"); } foreach(string k in dz) Console.WriteLine("Y "+k+" ["+(Oku(Oku(_skills_SKILLS,k),"tree").C==Cins.Metin?Oku(Oku(_skills_SKILLS,k),"tree").AsString():"-")+"] "+Kisa(Oku(_skills_SKILLS,k))); }
}}
