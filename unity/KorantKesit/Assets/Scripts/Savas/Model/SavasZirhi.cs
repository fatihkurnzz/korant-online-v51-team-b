using System.Collections.Generic;
using System.Text;
using Korant.Motor;
using UnityEngine;

namespace Korant.Savas
{
    // Elde taşınan parçalardan bağımsız beş giyim yüzeyi. Bir örnek yalnızca
    // aynı giyim planına döner. Kopyalanan malzemelerin sahibi BirimGorunumu.
    public static class SavasZirhi
    {
        static readonly string[] Yuvalar={"helm","chest","gloves","legs","boots"};

        static bool Uygun(DonanimParcasi e,string sinif,string yuva) =>
            e!=null && e.id>0 && e.yuva==yuva && SavasParcasi.Bul(e.taban).Eslesir(sinif,yuva);

        public static string Anahtar(DonanimPlani plan)
        {
            if(plan?.mevcut==null || plan.mevcut.Length>13)return "";
            StringBuilder k=null;
            foreach(var y in Yuvalar)
                foreach(var e in plan.mevcut)
                    if(Uygun(e,plan.sinif,y))
                    {
                        k??=new StringBuilder();
                        k.Append('|').Append(e.taban).Append('#').Append(e.id).Append('+').Append(e.arti);
                    }
            return k?.ToString()??"";
        }

        // Paladin kaynağında sıfır numaralı baş ağı yüz ve boyundur.
        // Bir numaralı ağ ise kuşanılıp çıkarılabilen kapalı miğferdir.
        internal static void BasligiAyarla(Transform model,DonanimPlani plan)
        {
            bool takili=plan?.mevcut!=null && plan.mevcut.Length<=13 &&
                System.Array.Exists(plan.mevcut,e=>Uygun(e,plan.sinif,"helm"));
            foreach(var r in model.GetComponentsInChildren<SkinnedMeshRenderer>(true))
            {
                if(!r.sharedMesh)continue;
                if(r.sharedMesh.name=="Zirh_helm_1")r.enabled=takili;
                if(r.sharedMesh.name=="Sancak_KisaSac")r.enabled=!takili;
            }
        }

        static string Alan(SkinnedMeshRenderer r,string adres)
        {
            string ad=r.sharedMesh.name;
            if(adres==ElDonanimi.Elentha && ad=="Zirh_helm_0")return null;
            foreach(var y in Yuvalar)
                if(ad.StartsWith("Zirh_"+y+"_") || r.name.StartsWith("Zirh_"+y+"_"))return y;
            // Oturmuş Kragmir iskeletinde sağ-sol kolçaklar ve omuzlar zaten ayrıdır.
            string n=r.name;
            if(n.StartsWith("Omuz") || n=="Govde")return "chest";
            if(n.StartsWith("Kolcak") || n.StartsWith("Eldiven"))return "gloves";
            if(n=="Etek" || n=="Bacak")return "legs";
            return n=="Cizme"?"boots":null;
        }

        static Color Ton(DonanimParcasi e,int kademe)
        {
            if(e.taban.StartsWith("u:chitin"))return new Color(.64f,.86f,1.27f);
            if(e.taban.StartsWith("u:fplate"))return new Color(1.21f,1.12f,.92f);
            if(e.taban.EndsWith(":1"))return new Color(1.19f,.71f,.55f);
            return kademe switch {
                0=>new Color(1.07f,.77f,.54f),1=>new Color(.84f,.96f,.73f),
                2=>new Color(.89f,1.04f,1.18f),3=>new Color(1.22f,1.12f,1.02f),
                4=>new Color(.86f,.82f,1.16f),5=>new Color(.71f,1.12f,.88f),
                6=>new Color(1.22f,.65f,.43f),_=>new Color(1.36f,1.13f,.72f)
            };
        }

        // glTFast tam kareyi 1, kimi içe aktarıcılar 100 ile saklar.
        // Yüzdeyi doğrudan uygulamak köşeleri onlarca kat dışarı taşır.
        static float Kabartma(Mesh m,DonanimParcasi e,int kademe)
        {
            float tam=m.GetBlendShapeFrameWeight(0,0);
            float oran=.09f+kademe*.11f+(e.taban.EndsWith(":1")?.08f:0);
            return tam*Mathf.Clamp01(oran);
        }

        internal static void Giy(Transform model,Transform bas,DonanimPlani plan,string adres,List<Material> sahip)
        {
            if(plan.mevcut==null || plan.mevcut.Length>13)return;
            var yuzeyler=model.GetComponentsInChildren<SkinnedMeshRenderer>(true);
            // Kaynaktaki doygun kırmızı kumaşı yalnız çarparak maviye
            // döndüremeyiz. Dikiş parlaklığını kumaş boyasından ayır.
            if(adres=="modeller/ElenthaSifaci.glb")
            {
                var shader=Resources.Load<Shader>("KorantArazi/SancakKumasi");
                var (iplik,metal)=plan.sinif switch
                {
                    "mage" => (new Color32(41,99,197,255),new Color32(219,186,137,255)),
                    "priest" => (new Color32(255,235,193,255),new Color32(241,202,140,255)),
                    _ => (new Color32(34,74,136,255),new Color32(127,150,178,255))
                };
                var boyalar=new Dictionary<Material,Material>();
                foreach(var r in yuzeyler)
                {
                    // Baş ve avuçlar ayrı bir ağdadır. Boyun kısmı da kapüşona dahil.
                    if(!r.sharedMesh || (Alan(r,adres)==null && r.sharedMesh.name!="Lower_Armor"))continue;
                    var mal=r.sharedMaterials;
                    for(int i=0;i<mal.Length;i++)
                    {
                        var m=mal[i];
                        if(!m || !shader || !shader.isSupported || !m.HasProperty("baseColorTexture"))continue;
                        if(!boyalar.TryGetValue(m,out var yeni))
                        {
                            yeni=new Material(shader){name=plan.sinif+" / "+m.name};
                            yeni.SetTexture("_BaseMap",m.GetTexture("baseColorTexture"));
                            yeni.SetTextureScale("_BaseMap",m.GetTextureScale("baseColorTexture"));
                            yeni.SetTextureOffset("_BaseMap",m.GetTextureOffset("baseColorTexture"));
                            if(m.HasProperty("normalTexture"))yeni.SetTexture("_BumpMap",m.GetTexture("normalTexture"));
                            yeni.SetColor("_Kumas",iplik);
                            yeni.SetColor("_Metal",metal);
                            boyalar.Add(m,yeni);sahip.Add(yeni);
                        }
                        mal[i]=yeni;
                    }
                    r.sharedMaterials=mal;
                }
            }
            var kaplama=new Dictionary<(Material,string),Material>();
            foreach(var e in plan.mevcut)
            {
                if(e==null || System.Array.IndexOf(Yuvalar,e.yuva)<0 || !Uygun(e,plan.sinif,e.yuva))continue;
                int kademe=SavasParcasi.Bul(e.taban).Kademe;
                Color ton=Ton(e,kademe);
                bool bulundu=false;
                foreach(var r in yuzeyler)
                {
                    if(!r.sharedMesh || Alan(r,adres)!=e.yuva)continue;
                    bulundu=true;
                    var mal=r.sharedMaterials;
                    for(int i=0;i<mal.Length;i++)
                    {
                        var m=mal[i];
                        if(!m)continue;
                        var anahtar=(m,e.taban);
                        if(!kaplama.TryGetValue(anahtar,out var ornek))
                        {
                            ornek=new Material(m){name=e.taban+" / "+m.name};
                            SavasMalzemeleri.RenkVer(ornek,SavasMalzemeleri.RenkOku(m)*ton);
                            if(ornek.HasProperty("metallicFactor"))
                                ornek.SetFloat("metallicFactor",.08f+.051f*kademe);
                            if(ornek.HasProperty("roughnessFactor"))
                                ornek.SetFloat("roughnessFactor",adres=="modeller/KragmirAvci.glb" && e.yuva=="chest"
                                    ?.76f:.68f-.046f*kademe);
                            if(ornek.HasProperty("emissiveFactor"))
                                ornek.SetColor("emissiveFactor",ornek.GetColor("emissiveFactor")*ton);
                            sahip.Add(ornek);kaplama.Add(anahtar,ornek);
                        }
                        mal[i]=ornek;
                    }
                    r.sharedMaterials=mal;
                    if(r.sharedMesh.blendShapeCount==1)
                        r.SetBlendShapeWeight(0,Kabartma(r.sharedMesh,e,kademe));
                }
                if(e.yuva=="helm" && bas && !bulundu)
                    SavasMigferi.Kur(bas,adres,e.taban,kademe,ton,sahip);
            }
        }
    }
}
