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

        internal static DonanimParcasi Gogusluk(DonanimPlani plan) =>
            plan?.mevcut!=null && plan.mevcut.Length<=13
                ? System.Array.Find(plan.mevcut,e=>Uygun(e,plan.sinif,"chest")) : null;

        internal static bool MigferTakili(DonanimPlani plan) =>
            plan?.mevcut!=null && plan.mevcut.Length<=13 &&
            System.Array.Exists(plan.mevcut,e=>Uygun(e,plan.sinif,"helm"));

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
            bool takili=MigferTakili(plan);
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
            // glTFast aynı parçanın doku, perçin ve astar yüzlerini ayırır.
            // Ek yüzlerde Unity düğümü Mesh_Omuz.L_1 gibi bir ad alır.
            string n=r.name;
            if(adres==ElDonanimi.Kragmir && n.StartsWith("Mesh_",System.StringComparison.Ordinal))
            {
                n=n.Substring(5);
                int son=n.LastIndexOf('_');
                if(son>0 && int.TryParse(n.Substring(son+1),out _))n=n.Substring(0,son);
            }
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

        // Ağır savaşçının temel beden yüzeyi giysinin bir parçasıdır.
        // Kayıtta boş olan yuvada gövdeyi koru, üstündeki bağımsız
        // savaş levhalarını kaldır. Sadece bu örneğin malzemesi değişir.
        static void TalimGiy(SkinnedMeshRenderer[] yuzeyler,DonanimPlani plan,List<Material> sahip)
        {
            var shader=Resources.Load<Shader>("KorantArazi/Talim");
            if (!shader || !shader.isSupported) return;
            var giyili=new HashSet<string>();
            foreach (var e in plan.mevcut)
                if (e!=null && System.Array.IndexOf(Yuvalar,e.yuva)>=0 && Uygun(e,plan.sinif,e.yuva)) giyili.Add(e.yuva);
            var boyalar=new Dictionary<(Material,string),Material>();
            foreach (var r in yuzeyler)
            {
                if (!r.sharedMesh) continue;
                string alan=Alan(r,ElDonanimi.Kragmir);
                if (alan==null || giyili.Contains(alan)) continue;
                string ad=r.name;
                if (ad.StartsWith("Omuz") || ad.StartsWith("Mesh_Omuz") ||
                    ad.StartsWith("Kolcak") || ad.StartsWith("Eldiven"))
                {
                    r.enabled=false;
                    continue;
                }
                if (ad=="Mesh_Etek_2") continue;
                var mal=r.sharedMaterials;
                for (int i=0;i<mal.Length;i++)
                {
                    var m=mal[i];
                    if (!m) continue;
                    var key=(m,alan);
                    if (!boyalar.TryGetValue(key,out var yeni))
                    {
                        yeni=new Material(shader){name="Talim "+alan+" / "+m.name};
                        bool doku=m.name.StartsWith("Dövme") && m.HasProperty("baseColorTexture") && m.GetTexture("baseColorTexture");
                        if (doku)
                        {
                            yeni.SetTexture("_BaseMap",m.GetTexture("baseColorTexture"));
                            yeni.SetTextureScale("_BaseMap",m.GetTextureScale("baseColorTexture"));
                            yeni.SetTextureOffset("_BaseMap",m.GetTextureOffset("baseColorTexture"));
                        }
                        yeni.SetFloat("_Desen",doku?1:0);
                        Color32 ton=alan switch
                        {
                            "chest"=>new Color32(142,86,58,255),
                            "legs"=>new Color32(113,52,42,255),
                            "gloves"=>new Color32(123,83,59,255),
                            _=>new Color32(97,65,51,255)
                        };
                        yeni.SetColor("_BaseColor",ton);
                        sahip.Add(yeni);
                        boyalar[key]=yeni;
                    }
                    mal[i]=yeni;
                }
                r.sharedMaterials=mal;
            }
        }

        internal static void Giy(Transform model,Transform bas,DonanimPlani plan,string adres,List<Material> sahip)
        {
            if(plan.mevcut==null || plan.mevcut.Length>13)return;
            var yuzeyler=model.GetComponentsInChildren<SkinnedMeshRenderer>(true);
            if(adres=="modeller/KragmirMuhafiz.glb" && plan.sinif=="warrior" &&
               plan.halk=="ocak" && plan.cins=="m")
            {
                bool plaka=System.Array.Exists(plan.mevcut,e=>Uygun(e,plan.sinif,"legs"));
                foreach(var r in yuzeyler)
                {
                    if(!r.sharedMesh)continue;
                    if(r.sharedMesh.name=="Ocak_DeriEtek")r.enabled=!plaka;
                    if(r.sharedMesh.name=="Zirh_legs_plaka")r.enabled=plaka;
                }
            }
            if (adres==ElDonanimi.Kragmir && plan.sinif=="warrior" && plan.halk=="ocak" && plan.cins=="f")
                TalimGiy(yuzeyler,plan,sahip);
            // Ortak iskeletlerde yalnız giyim kumaşı değişir. Baş, gözler,
            // saç, avuç ve pelerin dokularını seçilen meslek etkilemez.
            bool celik=plan.sinif=="warrior" && (adres==ElDonanimi.Elentha || adres=="modeller/ElenthaAvci.glb");
            bool ocak=adres=="modeller/KragmirMuhafiz.glb" || adres=="modeller/KragmirOrgu.glb";
            bool sancak=adres=="modeller/ElenthaSifaci.glb" || adres=="modeller/ElenthaAvci.glb";
            bool kumas=(ocak || sancak) && (plan.sinif=="mage" || plan.sinif=="priest" || plan.sinif=="rogue");
            if(celik || kumas)
            {
                var shader=Resources.Load<Shader>(celik?"KorantArazi/SancakCeligi":"KorantArazi/SancakKumasi");
                var iplik=SavasCubbesi.Iplik(ocak,plan.sinif);
                var metal=plan.sinif=="priest"?new Color32(246,191,97,255):
                    plan.sinif=="mage"?new Color32(202,152,83,255):new Color32(138,151,168,255);
                var boyalar=new Dictionary<(Material,string),Material>();
                foreach(var r in yuzeyler)
                {
                    if(!r.sharedMesh || !r.enabled)continue;
                    // Dokusuz dövme metalde renk tepe noktalarından gelir.
                    // Kumaş gölgelendiricisi bu bilgiyi ve perçinleri siler.
                    if(!r.sharedMesh.HasVertexAttribute(UnityEngine.Rendering.VertexAttribute.TexCoord0))continue;
                    string alan=Alan(r,adres);
                    if(alan==null && r.sharedMesh.name=="Lower_Armor")alan="legs";
                    if(alan==null || alan=="helm")continue;
                    var mal=r.sharedMaterials;
                    for(int i=0;i<mal.Length;i++)
                    {
                        var m=mal[i];
                        if(!m || !shader || !shader.isSupported || !m.HasProperty("baseColorTexture"))continue;
                        if(!boyalar.TryGetValue((m,alan),out var yeni))
                        {
                            yeni=new Material(shader){name=plan.sinif+" / "+m.name};
                            yeni.SetTexture("_BaseMap",m.GetTexture("baseColorTexture"));
                            yeni.SetTextureScale("_BaseMap",m.GetTextureScale("baseColorTexture"));
                            yeni.SetTextureOffset("_BaseMap",m.GetTextureOffset("baseColorTexture"));
                            if(m.HasProperty("normalTexture"))yeni.SetTexture("_BumpMap",m.GetTexture("normalTexture"));
                            if(celik)
                            {
                                yeni.SetFloat("_Run",alan=="chest"?1f:0f);
                                yeni.SetFloat("_Pay",alan=="legs"?.48f:alan=="boots"?.86f:1f);
                            }
                            else
                            {
                                yeni.SetColor("_Kumas",iplik);
                                yeni.SetColor("_Metal",metal);
                                yeni.SetFloat("_Dokuma",alan=="chest"?1f:alan=="legs"?.65f:.15f);
                                if(alan=="chest" && r.sharedMesh.HasVertexAttribute(UnityEngine.Rendering.VertexAttribute.TexCoord1))
                                {
                                    yeni.SetFloat("_Nisan",plan.sinif=="rogue"?1:plan.sinif=="mage"?2:3);
                                    yeni.SetFloat("_Kor",ocak?1:0);
                                }
                                yeni.SetFloat("_Atlas",adres=="modeller/ElenthaSifaci.glb"?1f:0f);
                            }
                            boyalar.Add((m,alan),yeni);sahip.Add(yeni);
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
