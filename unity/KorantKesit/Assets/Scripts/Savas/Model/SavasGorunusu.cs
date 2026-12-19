using System;
using System.Collections.Generic;
using Korant.Motor;
using UnityEngine;

namespace Korant.Savas
{
    // Donanım değişmeden kahraman değişebilir. Bir önceki kahramanın boyalı
    // malzemeleri yeni karaktere verilmesin. Ad ve oyuncu kimliği bu anahtara girmez.
    static class SavasGorunusu
    {
        static bool Renk(string s,out Color c)
        {
            c=Color.white;
            return s!=null && s.Length==7 && s[0]=='#' && ColorUtility.TryParseHtmlString(s,out c);
        }

        static string Kod(string s)=>Renk(s,out var c)?ColorUtility.ToHtmlStringRGB(c):"-";

        internal static string Anahtar(KarakterGorunusu g)
            =>g==null?"":"|g:"+Kod(g.skin)+"/"+Kod(g.hairColor)+"/"+Kod(g.eyeColor)
                +(g.race=="sancak" && g.gender=="f" ? "/s"+SacBicimi(g) : "");

        // Seçim yapılmayan tanıtım ve eski kayıtta yüksek örgüyü koru.
        // Kısa saç ana şekildir. Ek tutam yalnız diğer seçimlerde görünür.
        static int SacBicimi(KarakterGorunusu g)
            =>g?.GorunenSac is 1 or 3 or 4 or 5 or 6 or 8 or 9 ? g.GorunenSac : 5;

        internal static void SancakSaci(Transform model,KarakterGorunusu g)
        {
            var secim="Sancak_Orgu_"+SacBicimi(g);
            foreach(var r in model.GetComponentsInChildren<SkinnedMeshRenderer>(true))
            {
                if(!r.sharedMesh)continue;
                var ad=r.sharedMesh.name;
                if(ad.StartsWith("Sancak_Orgu_",StringComparison.Ordinal))r.enabled=ad==secim;
            }
        }

        // Destan VII konuğunun ak örgüleri, soluk gözleri ve toprak rengi
        // kaftanı. Paylaşılan GLB ve parti üyelerinin malzemeleri değişmez.
        internal static void Yashka(Transform model,List<Material> sahip)
        {
            foreach(var r in model.GetComponentsInChildren<SkinnedMeshRenderer>(true))
            {
                if(!r.enabled || !r.sharedMesh)continue;
                var mal=r.sharedMaterials;
                bool degisti=false;
                for(int i=0;i<mal.Length;i++)
                {
                    var m=mal[i];
                    if(!m)continue;
                    bool Ad(string a)=>m.name.StartsWith(a,StringComparison.Ordinal);
                    bool tepe=r.sharedMesh.name=="Ocak_Tepelik";
                    if(tepe || Ad("Örgü") || Ad("Köz"))
                    {
                        var k=new Material(m){name="Yashka / "+m.name};
                        if(tepe)
                        {
                            // Tepedeki kabartma rengi (0,024 / 0,016 / 0,014) ağdan gelir.
                            SavasMalzemeleri.RenkVer(k,new Color(15f,21f,21f));
                            if(k.HasProperty("metallicFactor"))k.SetFloat("metallicFactor",.015f);
                            if(k.HasProperty("roughnessFactor"))k.SetFloat("roughnessFactor",.74f);
                        }
                        else if(Ad("Örgü"))
                            SavasMalzemeleri.RenkVer(k,new Color(5f,4.8f,4.5f));
                        else
                        {
                            SavasMalzemeleri.RenkVer(k,new Color(.72f,.74f,.6f));
                            if(k.HasProperty("emissiveFactor"))k.SetColor("emissiveFactor",new Color(.18f,.19f,.14f));
                        }
                        mal[i]=k;sahip.Add(k);degisti=true;
                    }
                    // İki kumaş malzemesi yalnız bu model oluşturulurken üretilir.
                    else if(sahip.Contains(m) && Ad("Cübbe priest"))
                    {
                        m.SetColor("_BaseColor",new Color32(89,72,54,255));
                        m.SetColor("_Astar",new Color32(53,51,36,255));
                    }
                    else if(sahip.Contains(m) && Ad("priest / ") && m.HasProperty("_Kumas"))
                    {
                        m.SetColor("_Kumas",new Color32(91,76,56,255));
                        m.SetColor("_Metal",new Color32(153,127,79,255));
                    }
                }
                if(degisti)r.sharedMaterials=mal;
            }
        }

        // UV adasındaki eski saç tonunu tepeye yaymadan yüz detaylarını koru.
        internal static void MuhafizTeni(Transform model,List<Material> sahip)
        {
            var shader=Resources.Load<Shader>("KorantArazi/OcakTeni");
            if(!shader || !shader.isSupported)return;
            foreach(var r in model.GetComponentsInChildren<SkinnedMeshRenderer>(true))
            {
                var eski=r.sharedMaterial;
                if(!r.sharedMesh || r.sharedMesh.name!="Zirh_ic_0" || !eski ||
                   !eski.HasProperty("baseColorTexture"))continue;
                var yeni=new Material(shader){name="Ocak_Zeytin"};
                yeni.SetTexture("_BaseMap",eski.GetTexture("baseColorTexture"));
                yeni.SetTextureScale("_BaseMap",eski.GetTextureScale("baseColorTexture"));
                yeni.SetTextureOffset("_BaseMap",eski.GetTextureOffset("baseColorTexture"));
                r.sharedMaterial=yeni;
                sahip.Add(yeni);
            }
        }

        internal static void Uygula(Transform model,string adres,KarakterGorunusu g,List<Material> sahip)
        {
            if(g==null)return;
            bool orgu=adres=="modeller/KragmirOrgu.glb";
            bool ocak=orgu || adres==ElDonanimi.Kragmir;
            bool erika=adres=="modeller/ElenthaAvci.glb";
            bool avci=adres=="modeller/KragmirAvci.glb";
            bool sifa=adres=="modeller/ElenthaSifaci.glb";
            bool muhafiz=adres=="modeller/KragmirMuhafiz.glb";
            bool ocakBuyu=adres=="modeller/KragmirSaman.glb" || adres=="modeller/KragmirBuyucu.glb";
            bool sovalye=adres==ElDonanimi.Elentha;
            if(!sovalye && !ocakBuyu && !ocak && !erika && !avci && !sifa && !muhafiz)return;
            Color Ton(string secim,string ilk,float sinir)
            {
                if(!Renk(secim,out var hedef)||!Renk(ilk,out var taban))return Color.white;
                float Deger(float a,float b)=>Mathf.Clamp(a/Mathf.Max(.05f,b),.19f,sinir);
                return new Color(Deger(hedef.r,taban.r),Deger(hedef.g,taban.g),Deger(hedef.b,taban.b));
            }
            var ten=Ton(g.skin,ocak||avci||muhafiz||ocakBuyu?"#7f9a5a":"#e2b48c",1.75f);
            var sac=Ton(g.hairColor,"#1e1a16",4f);
            var goz=Ton(g.eyeColor,ocak?"#c9a23a":"#4a6a8a",3f);
            var boyalar=new Dictionary<(Material,string),Material>();
            foreach(var r in model.GetComponentsInChildren<SkinnedMeshRenderer>(true))
            {
                if(!r.sharedMesh)continue;
                var ad=r.sharedMesh.name;
                if(erika && !r.enabled && ad.StartsWith("Sancak_Orgu_",StringComparison.Ordinal))continue;
                bool Ad(string k)=>ad==k || r.name==k || ad.StartsWith(k+"_",StringComparison.Ordinal);
                var mal=r.sharedMaterials;
                bool degisti=false;
                for(int i=0;i<mal.Length;i++)
                {
                    var m=mal[i];
                    if(!m)continue;
                    // Aynı GLB'de birden çok ilkel aynı düğümde olabilir.
                    // Gözün metal kenarı, örgünün bağları ve kaş boyası korunur.
                    bool Mat(string k)=>m.name.StartsWith(k,StringComparison.Ordinal);
                    var (bolge,ton)=true switch
                    {
                        _ when ocak && Mat("Örgü") && (Ad("Orgu")||Ad("Ocak_Orgu"))=>("Saç",sac),
                        _ when ocak && Mat("Köz") && (Ad("Goz")||Ad("Ocak_Goz"))=>("Göz",goz),
                        _ when ocak && (Mat("Kragmir")||Mat("Deri"))=>("Ten",ten),
                        _ when adres==ElDonanimi.Kragmir && (Ad("Kol")||Ad("Pazu"))=>("Ten",ten),
                        _ when ocakBuyu && Ad("Ocak_Ten") && Mat("Ocak_Ten")=>("Ten",ten),
                        _ when (erika && Ad("Sancak_Orgu")) || (sovalye && Ad("Sancak_KisaSac"))
                            =>("Saç",Ton(g.hairColor,"#281f19",5f)),
                        _ when sovalye && Ad("Zirh_helm_0")=>("Ten",ten),
                        _ when muhafiz && (Ad("Ocak_Sac") || Ad("Ocak_Sakal"))=>("Saç",sac),
                        _ when muhafiz && (Mat("Ocak_Zeytin") || Ad("Ocak_Govde") || Ad("Ocak_Uyluk"))=>("Ten",ten),
                        _ when erika && Mat("EyeSpec_MAT")=>("Göz",goz),
                        _ when sifa && (Ad("Sancak_TaraliSac") || Ad("Sancak_UzunSac"))=>("Saç",sac),
                        _ when sifa && Ad("Sancak_Ense")=>("Ten",ten),
                        _ when (avci||sifa) && Ad("Head_Hands")=>("Ten",ten),
                        _ when (erika||orgu) && Mat("Body_MAT")=>("Ten",ten),
                        _ => ("",Color.white)
                    };
                    if(muhafiz && Mat("Ocak_Zeytin") && m.HasProperty("_Iris") && Renk(g.eyeColor,out var iris))
                        m.SetColor("_Iris",iris);
                    bool cilt=bolge=="Ten" && (sovalye||erika);
                    if(ton==Color.white && !cilt)continue;
                    if(!boyalar.TryGetValue((m,bolge),out var ornek))
                    {
                        ornek=new Material(m){name=bolge+" / "+m.name};
                        SavasMalzemeleri.RenkVer(ornek,SavasMalzemeleri.RenkOku(m)*ton);
                        if(ornek.HasProperty("emissiveFactor"))
                            ornek.SetColor("emissiveFactor",ornek.GetColor("emissiveFactor")*ton);
                        // Gövde atlasının metal yansıması yüzü ve elleri cilalı göstermesin.
                        if(cilt)
                        {
                            if(ornek.HasProperty("metallicFactor"))ornek.SetFloat("metallicFactor",.015f);
                            if(ornek.HasProperty("roughnessFactor"))ornek.SetFloat("roughnessFactor",.74f);
                            if(ornek.HasProperty("emissiveFactor"))
                                ornek.SetColor("emissiveFactor",ornek.GetColor("emissiveFactor")*.62f);
                        }
                        sahip.Add(ornek);
                        boyalar.Add((m,bolge),ornek);
                    }
                    mal[i]=ornek;degisti=true;
                }
                if(degisti)r.sharedMaterials=mal;
            }
        }
    }
}
