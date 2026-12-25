using System;using System.IO;
namespace Korant.Motor{
 internal sealed partial class Kurallar{ internal string AgacDok(){ Dunya();
  var l=Dizi();
  foreach(V s in Gez(Yontem(Temel_Object,"values",_skills_SKILLS))){ V e="";try{e=Cagir(_skills_describe,s);}catch(Exception){}
   DiziEkle(l,Kayit("s",s,"id",Oku(s,"id"),"ad",Cagir(AdSec,Oku(s,"id"),Oku(s,"name")),"etki",e,"mp1",Cagir(_skills_mpBase,s),"mp65",Cagir(_mana_mpCost,Cagir(_skills_mpBase,s),D(65d))));}
  var pt=Dizi(); for(int i=1;i<=65;i++) DiziEkle(pt,Cagir(_hero_skillPointsTotal,D((double)i)));
  return JsonYaz(Kayit("skills",l,"classes",_content_CLASSES,"trees",_content_TREES,"paths",_paths_PATHS,"path",_paths_PATH,"common",_paths_COMMON_TREE,"status",_content_STATUS,"max",_content_TREE_MAX,"puan",pt,"wc",_items_WEAPON_CLASS,"mana",_mana_MANA,"motor",_battle_ENGINE_V));
 }}
 static class P{ static void Main(string[] a){ if(a[0]=="guc"){ var w="/tmp/claude-0/s/555753596084/scratchpad/Korant105/Assets/StreamingAssets/Korant/"; new Kurallar(KuralVerisi.Denge(KuralVerisi.TeslimTablosu(File.ReadAllText(w+"denge.json"),File.ReadAllText(w+"denge-arsivi.json"))),BeceriAdlari.Turkce).GucDene(); return; } var v="/tmp/claude-0/s/555753596084/scratchpad/Korant105/Assets/StreamingAssets/Korant/";
  var mod=KuralVerisi.TeslimTablosu(File.ReadAllText(v+"denge.json"),File.ReadAllText(v+"denge-arsivi.json"));
  File.WriteAllText(a[0],new Kurallar(KuralVerisi.Denge(mod),BeceriAdlari.Turkce).AgacDok()); } }
}
