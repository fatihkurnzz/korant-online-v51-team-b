using System.Collections.Generic;
using Korant.Motor;
using UnityEngine;

namespace Korant.Savas
{
    // GLB el soketleri için ortak üretici. Yerleşik prefab setleri önceliklidir.
    public sealed partial class ElDonanimi : MonoBehaviour
    {
        public const string Elentha="modeller/ElenthaSavasci.glb";
        public const string Kragmir="modeller/KragmirSavasci.glb";
        const string Balta="w:axe2:0";

        static bool KragmirTakimi(DonanimPlani p)
        {
            if(p==null || p.halk!="ocak" || p.sinif!="warrior" || p.cins!="f" || p.secimler==null)return false;
            bool Tam(DonanimParcasi[] d)
            {
                if(d==null || d.Length>2)return false;
                foreach(var e in d)
                {
                    if(e==null || e.id<=0)return false;
                    if(e.yuva=="wr")
                    {
                        if(e.taban!=Kilic && !(e.taban==Balta && d.Length==1))return false;
                    }
                    else if(e.yuva!="wl" || e.taban!=Kalkan)return false;
                }
                return d.Length<2 || (d[0].id!=d[1].id && d[0].yuva!=d[1].yuva);
            }
            if(!Tam(p.mevcut))return false;
            foreach(var secim in p.secimler)if(secim==null || !Tam(secim.parcalar))return false;
            return true;
        }

        // Savaştaki hazır gövdeyi bir yüzük veya zırh yüzünden kaybetme.
        // Tam takım önceliklidir. Diğer yuvalar için hiçbir zaman eşya uydurma.
        internal static DonanimPlani SavasElleri(DonanimPlani p)
        {
            if(p?.mevcut==null || p.secimler==null || p.secimler.Length!=0 ||
               p.mevcut.Length>13 || p.sinif!="warrior" ||
               !(p.cins=="f" && p.halk=="ocak" || p.cins=="m" && p.halk=="sancak"))return null;
            var eller=new List<DonanimParcasi>(2);
            var yuvalar=new HashSet<string>();
            var kimlikler=new HashSet<int>();
            foreach(var e in p.mevcut)
            {
                if(e==null || e.id<=0 || string.IsNullOrEmpty(e.taban) ||
                   !yuvalar.Add(e.yuva) || !kimlikler.Add(e.id))return null;
                switch(e.yuva)
                {
                    case "wr": case "wl": eller.Add(e); break;
                    case "helm": case "chest": case "legs": case "gloves": case "boots":
                    case "ear1": case "ear2": case "neck": case "ring1": case "ring2": case "belt": break;
                    default: return null;
                }
            }
            if(eller.Count==p.mevcut.Length)return null;
            return new DonanimPlani{halk=p.halk,sinif=p.sinif,cins=p.cins,gorunus=p.gorunus,
                mevcut=eller.ToArray(),secimler=p.secimler};
        }

        public static string Adres(DonanimPlani p,string normal)
        {
            if(normal=="modeller/Xbot.glb" && KragmirTakimi(p))return Kragmir;
            return p!=null && p.halk=="sancak" && p.sinif=="warrior" && p.cins=="m"
                && normal=="modeller/Xbot.glb" ? Elentha : normal;
        }

        const string Kilic="w:sword:0", Kalkan="w:shield:0";
        const string CiftKilic="w:sword2:0";
        Transform savasBaltasi,tekEl,uzunKilic;
        Mesh uzunBicim;
        CiftElTutus uzunTutus;
        public Transform Siper {get;private set;}
        public int SiperKimlik {get;private set;}
        public int SiperArti {get;private set;}
        Mesh siperBicimi;
        readonly List<Material> boyalar=new List<Material>();
        Mesh bicim;
        public int SagKimlik {get;private set;}
        public int SolKimlik {get;private set;}
        public int SagArti {get;private set;}
        public int SolArti {get;private set;}
        public Transform Sag {get;private set;}
        public Transform Sol {get;private set;}

        public static bool Destekler(DonanimPlani p)
        {
            if(p==null || p.sinif!="warrior" || p.secimler==null ||
                (p.cins!="m" && p.cins!="f") || (p.halk!="sancak" && p.halk!="ocak")) return false;
            var g=p.gorunus;
            if(g!=null && (g.gender!=p.cins || g.cls!=p.sinif || g.race!=p.halk))return false;
            if(KragmirTakimi(p))return true;
            bool elentha=Adres(p,"modeller/Xbot.glb")==Elentha;
            bool bulundu=elentha;
            bool Tam(DonanimParcasi[] set)
            {
                if(set==null || set.Length>2)return false;
                foreach(var e in set)
                {
                    if(e==null || e.id<=0 || (e.yuva!="wr" && e.yuva!="wl"))return false;
                    if(elentha && e.taban==CiftKilic && e.yuva=="wr" && set.Length==1)continue;
                    if(e.taban!=Kilic && !(elentha && e.taban==Kalkan && e.yuva=="wl"))return false;
                    bulundu=true;
                }
                return set.Length<2 || (set[0].id!=set[1].id && set[0].yuva!=set[1].yuva);
            }
            if(!Tam(p.mevcut))return false;
            foreach(var s in p.secimler)if(s==null || !Tam(s.parcalar))return false;
            return bulundu;
        }

        public static DonanimTakimi Kur(Transform kok,DonanimPlani plan)
        {
            if(!Destekler(plan))return null;
            Transform Bul(string ad)=>ModelKurucu.SonekleBul(kok,ad);
            if(KragmirTakimi(plan))
            {
                var yuva=Bul("BaltaYuvasi");
                var balta=Bul("SavasBaltasi");
                var anim=kok.GetComponentInChildren<Animation>(true);
                if(!yuva || !balta || balta.parent!=yuva || !Bul("SolAvuc") || !Bul("Destek") ||
                    !anim || !anim.GetClip("Korant_SaldiriAlcak"))return null;
                var agir=kok.gameObject.AddComponent<ElDonanimi>();
                agir.Sag=agir.savasBaltasi=balta;
                // İki silahta da kavrama noktası avucun merkezidir. Yuva sabit
                // kalır, yalnız takımdaki gerçek eşyanın ağı gösterilir.
                agir.KilicMalzemeleri();
                agir.tekEl=agir.Bagla(yuva,1,true);
                agir.tekEl.SetLocalPositionAndRotation(Vector3.zero,Quaternion.identity);
                agir.Siper=agir.KalkanBagla(Bul("SolAvuc"));
                agir.Siper.SetLocalPositionAndRotation(Vector3.zero,Quaternion.identity);
                agir.kollar=new KragmirKollari(kok,Bul("RightHand"),Bul("LeftHand"));
                agir.birim=kok.GetComponentInParent<BirimGorunumu>(true);
                agir.animasyon=anim;
                agir.ilk=anim["Korant_Saldiri1"];
                agir.ikinci=anim["Korant_Saldiri2"];
                agir.alcakAtak=anim["Korant_SaldiriAlcak"];
                var takimAgir=kok.gameObject.AddComponent<DonanimTakimi>();
                takimAgir.halk=plan.halk;takimAgir.sinif=plan.sinif;takimAgir.cins=plan.cins;
                takimAgir.kadraj=new Bounds(Vector3.up*.95f,new Vector3(1.84f,2.12f,1.56f));
                takimAgir.secenekler=new[]{
                    new DonanimTakimi.Secenek{yuva="wr",taban=Balta,parca=balta.gameObject},
                    new DonanimTakimi.Secenek{yuva="wr",taban=Kilic,parca=agir.tekEl.gameObject},
                    new DonanimTakimi.Secenek{yuva="wl",taban=Kalkan,parca=agir.Siper.gameObject}};
                takimAgir.Goster(plan.mevcut);
                return takimAgir;
            }
            var sag=Bul("RightHand");var sol=Bul("LeftHand");
            if(!sag || !sol || !Bul("RightHandIndex1") || !Bul("LeftHandIndex1"))return null;
            var el=kok.gameObject.AddComponent<ElDonanimi>();
            el.KilicMalzemeleri();
            bool metre=Adres(plan,"modeller/Xbot.glb")==Elentha;
            if(metre)
            {
                el.birim=kok.GetComponentInParent<BirimGorunumu>(true);
                el.bosGard=new KragmirKollari(kok,sag,sol);
                el.bel=Bul("Spine");
                el.kol=Bul("RightArm");
                el.solKol=Bul("LeftArm");
                var klip=kok.GetComponentInChildren<Animation>(true);
                if(klip)
                {
                    el.animasyon=klip;
                    el.ilk=klip["Korant_Saldiri1"];
                    el.ikinci=klip["Korant_Saldiri2"];
                }
            }
            el.Sag=el.Bagla(sag,1,metre);
            el.Sol=el.Bagla(sol,-1,metre);
            var takim=kok.gameObject.AddComponent<DonanimTakimi>();
            takim.halk=plan.halk;takim.sinif=plan.sinif;takim.cins=plan.cins;
            takim.kadraj=metre
                ? new Bounds(new Vector3(0,.81f,0),new Vector3(1.14f,1.78f,1.14f))
                : new Bounds(new Vector3(0,.9f,0),new Vector3(1.48f,2,1.48f));
            var secenekler=new List<DonanimTakimi.Secenek>{
                new DonanimTakimi.Secenek{yuva="wr",taban=Kilic,parca=el.Sag.gameObject},
                new DonanimTakimi.Secenek{yuva="wl",taban=Kilic,parca=el.Sol.gameObject}};
            bool SiperVar(DonanimParcasi[] parcalar)=>System.Array.Exists(parcalar,e=>e.taban==Kalkan);
            if(metre || SiperVar(plan.mevcut) || System.Array.Exists(plan.secimler,o=>SiperVar(o.parcalar)))
            {
                el.Siper=el.KalkanBagla(sol);
                secenekler.Add(new DonanimTakimi.Secenek{yuva="wl",taban=Kalkan,parca=el.Siper.gameObject});
            }
            if(metre)
            {
                el.tekEl=el.Sag;
                el.uzunKilic=el.UzunBagla(sag,sol);
                secenekler.Add(new DonanimTakimi.Secenek{yuva="wr",taban=CiftKilic,parca=el.uzunKilic.gameObject});
            }
            takim.secenekler=secenekler.ToArray();
            takim.Goster(plan.mevcut);
            return takim;
        }

        internal static bool SinifSilahi(Transform model,Transform sag,Transform sol,SavasSinifi sinif)
        {
            if(!sag || !sol || sinif.Adres==null)return false;
            var el=model.gameObject.AddComponent<ElDonanimi>();
            if(sinif.Silah=="bow")
            {
                var a=model.GetComponentInChildren<Animation>(true);
                var b=model.GetComponentInParent<BirimGorunumu>(true);
                if(!a || !b || !a.GetClip("Korant_Yay"))return false;
                el.Boya(new Color32(228,235,235,255),.35f,.58f);
                el.Boya(new Color32(87,111,151,255),.56f,.46f);
                el.Boya(new Color32(218,151,72,255),.54f,.43f);
                el.Boya(new Color32(117,59,36,255),.06f,.28f);
                bool arbalet=sinif.SagParca.Tur=="xbow";
                var yuva=new GameObject(arbalet?"Arbalet":"Yay");
                el.Sag=yuva.transform;
                el.SagKimlik=sinif.Sag.id;
                el.SagArti=sinif.Sag.arti;
                b.Yay=yuva.AddComponent<YayDonanimi>();
                b.Yay.Kur(sag,sol,b,a,arbalet,el.boyalar,sinif.Adres);
                return true;
            }
            el.KilicMalzemeleri(sinif.SagParca.Tur=="sword2" ? "sword2" : sinif.Silah=="none" ? "sword" : sinif.Silah,sinif.Sag?.taban);
            if((sinif.Silah=="staff" && sinif.Sag?.taban!="w:staff:0:1") || sinif.SagParca.Tur=="sword2")
            {
                el.Boya(new Color32(69,182,226,255),.25f,.75f);
                var tas=el.boyalar[4];
                if(tas.HasProperty("_EmissionColor")){
                    tas.EnableKeyword("_EMISSION");
                    tas.SetColor("_EmissionColor",new Color(.04f,.65f,1.3f));
                }
            }
            el.birim=model.GetComponentInParent<BirimGorunumu>(true);
            el.animasyon=model.GetComponentInChildren<Animation>(true);
            el.bel=ModelKurucu.SonekleBul(model,"Spine");
            el.kol=ModelKurucu.SonekleBul(model,"RightArm");
            el.solKol=ModelKurucu.SonekleBul(model,"LeftArm");
            el.ilk=el.animasyon["Korant_Saldiri1"];
            el.ikinci=el.animasyon["Korant_Saldiri2"];
            el.Sag=el.Bagla(sag,1,true);
            Transform destek=null;
            if(sinif.Adres==Kragmir)
            {
                // Bu iskelette sağ ve sol avuç merkezleri kliplerle birlikte ölçülüdür.
                // Yeni silahın yerel +Y ekseni eski baltanın sapını izler.
                var yuva=ModelKurucu.SonekleBul(model,"BaltaYuvasi");
                var eski=ModelKurucu.SonekleBul(model,"SavasBaltasi");
                destek=ModelKurucu.SonekleBul(model,"SolAvuc");
                if(!yuva || !eski || !destek || yuva.parent!=sag || destek.parent!=sol ||
                    eski.parent!=yuva || !el.animasyon.GetClip("Korant_SaldiriAlcak"))return false;
                eski.gameObject.SetActive(false);
                el.Sag.SetLocalPositionAndRotation(yuva.localPosition,yuva.localRotation);
                el.alcakAtak=el.animasyon["Korant_SaldiriAlcak"];
                if(sinif.SagParca.El!=2)
                {
                    el.tekEl=el.Sag;
                    el.kollar=new KragmirKollari(model,sag,sol);
                }
            }
            else
            {
                Kavrama(el.Sag,sinif.Adres);
                if(sinif.Silah=="none")el.bosGard=new KragmirKollari(model,sag,sol);
            }
            el.Sag.name=sinif.Silah switch
            {
                "staff"=>"Asa","dagger"=>"Hançer","sword"=>"Kılıç","axe"=>"Balta",
                "scythe"=>"Uzun mızrak","spear"=>"Mızrak",_=>"Gürz"
            };
            el.SagKimlik=sinif.Sag?.id??0;
            el.SagArti=sinif.Sag?.arti??0;
            if(sinif.Silah=="dagger" && sinif.SagParca.Dosya==null)Hancer(el.Sag,1,sinif.SagParca.Tur);
            el.Sag.gameObject.SetActive(sinif.Silah!="none");
            if(sinif.SagParca.El==2 && sinif.Silah!="staff")
                el.DestekKur(sol,sinif,destek);
            if(sinif.Kalkan)
            {
                el.Siper=el.KalkanBagla(sol,sinif.Sol.taban);
                if(sinif.Adres=="modeller/ElenthaAvci.glb" || sinif.Adres=="modeller/KragmirOrgu.glb")
                    el.Siper.localScale=Vector3.one*.82f;
                if(destek)el.Siper.SetLocalPositionAndRotation(destek.localPosition,destek.localRotation);
                else el.Siper.localPosition=SolMerkez(sinif.Adres);
                el.SiperKimlik=sinif.Sol.id;
                el.SiperArti=sinif.Sol.arti;
                el.Siper.gameObject.SetActive(true);
            }
            else if(sinif.Sol!=null)
            {
                el.Sol=el.Bagla(sol,-1,true);
                el.Sol.name="Sol "+sinif.SolParca.Tur;
                el.SolSilah(sinif);
                if(destek)el.Sol.SetLocalPositionAndRotation(destek.localPosition,destek.localRotation);
                el.SolKimlik=sinif.Sol.id;
                el.SolArti=sinif.Sol.arti;
                el.Sol.gameObject.SetActive(true);
            }
            if(sinif.Sag?.taban=="w:axe1:0" || sinif.Sol?.taban=="w:axe1:0")
            {
                // Taş ağza metal yansıması verme. Aynı eldeki diğer silahın
                // ve kalkanın paylaşılan çeliğine dokunma.
                int ilkTas=el.boyalar.Count;
                el.Boya(new Color32(159,151,135,255),.02f,.21f);
                el.Boya(new Color32(94,90,87,255),.03f,.16f);
                el.Boya(new Color32(156,108,68,255),.01f,.26f);
                el.Boya(new Color32(101,60,34,255),0,.19f);
                var mal=el.boyalar.GetRange(ilkTas,4).ToArray();
                if(sinif.Sag?.taban=="w:axe1:0")el.Sag.GetComponent<MeshRenderer>().sharedMaterials=mal;
                if(sinif.Sol?.taban=="w:axe1:0")el.Sol.GetComponent<MeshRenderer>().sharedMaterials=mal;
            }
            el.Ahsap(el.Sag,sinif.Sag?.taban);
            if(el.Sol)el.Ahsap(el.Sol,sinif.Sol?.taban);
            return true;
        }

        void Ahsap(Transform el,string taban)
        {
            if(taban is not ("w:axe1:0" or "w:mace:0" or "w:mace2:0" or "s:tirpan" or "w:spear:0" or "w:staff:0:1"))return;
            var shader=Resources.Load<Shader>("KorantArazi/SilahAhsabi");
            if(!shader || !shader.isSupported)return;
            var r=el.GetComponent<MeshRenderer>();
            var mal=r.sharedMaterials;
            if(mal.Length!=4)return;
            var tahta=new Material(shader){name="Ceviz "+taban};
            tahta.SetFloat("_Tokmak",taban=="w:mace2:0"?1:0);
            boyalar.Add(tahta);
            mal[3]=tahta;
            r.sharedMaterials=mal;
        }

        static void Hancer(Transform yuva,int taraf,string tur)
        {
            // Yalnız kabzanın etrafında döndür. Bilek yönündeki bir
            // dönüş sapı kapalı parmaklardan dışarı çıkarır.
            if(tur!="jamadar")
            {
                yuva.localRotation*=Quaternion.AngleAxis(-24*taraf,Vector3.up);
                return;
            }
            var sap=yuva.localRotation*Vector3.up;
            var uc=Vector3.ProjectOnPlane(yuva.localPosition,sap);
            if(uc.sqrMagnitude<1e-8f)uc=yuva.localRotation*Vector3.forward;
            yuva.localRotation=Quaternion.LookRotation(Vector3.Cross(sap,uc),uc);
            yuva.name=taraf==1?"Katar":"Sol Katar";
        }

        // Düşman yalnız görüntü taşır. Oyuncunun donanımına veya kayıtlarına bağlanmaz.
        Mesh baslik;
        Mesh marvenKilic;
        MeshFilter marvenEl;

        internal void MarvenKilicCek(bool cek)
        {
            if(!marvenEl)return;
            if(cek && !marvenKilic)marvenKilic=KisaKilic.Muhafiz(false);
            marvenEl.sharedMesh=cek?marvenKilic:bicim;
            Sag.localScale=Vector3.one;
            Sag.name=cek?"Marven kılıcı":"Düşman scythe";
        }

        internal static bool YaratikSilahi(Transform model,Transform sag,Transform bas,GorunumCozumu cozum)
        {
            var (kaynak,tur)=cozum.Insansi;
            if(!sag || string.IsNullOrEmpty(tur))return false;
            var el=model.gameObject.AddComponent<ElDonanimi>();
            // Trol ailesinin resmindeki silahı göster. Motorun saldırı türü
            // ve klip seçimi, kayıtlı Insansi değeri üzerinden devam eder.
            bool trol=kaynak=="modeller/Trol.glb";
            bool goblin=kaynak=="modeller/Goblin.glb";
            if(goblin)tur=cozum.Anahtar switch
            {
                "mob:hobgoblin" => "sword",
                "mob:goblin_necromancer" => "staff",
                "mob:kobold" => "kazma",
                _ => tur
            };
            if(trol)tur=cozum.Anahtar switch
            {
                "mob:troll_king" or "mob:troll_berserker" or "mob:half_troll_captain" or "mob:half_troll_warrior" => "axe",
                "mob:troll_shaman" or "mob:troll_witch_doctor" => "staff",
                "mob:troll_warrior" => "sword2",
                "mob:troll_captain" => "mace",
                _ => tur
            };
            if(cozum.Anahtar=="mob:death_knight" && tur=="sword")
            {
                el.bicim=KisaKilic.Muhafiz(true);
                el.Boya(new Color32(248,66,24,255),.43f,.68f);
                el.Boya(new Color32(56,50,62,255),.6f,.48f);
                el.Boya(new Color32(183,112,53,255),.59f,.55f);
                el.Boya(new Color32(46,26,27,255),.06f,.21f);
            }
            else el.KilicMalzemeleri(cozum.Anahtar=="mob:bugbear"?"zincirSap":cozum.Anahtar=="mob:goblin_necromancer"?"oluAsa":tur);
            if(goblin && cozum.Anahtar=="mob:goblin_juggler")
            {
                // Çift hançerin ateşli kenarı. Aynı malzemeyi iki el de kullanır.
                var agiz=el.boyalar[0];
                SavasMalzemeleri.RenkVer(agiz,new Color32(255,161,49,255));
                if(agiz.HasProperty("_EmissionColor"))
                {
                    agiz.EnableKeyword("_EMISSION");
                    agiz.SetColor("_EmissionColor",new Color(1.46f,.26f,.012f));
                }
            }
            if((trol || goblin) && tur=="staff")
            {
                bool zehir=goblin || cozum.Anahtar=="mob:troll_witch_doctor";
                el.Boya(zehir?new Color32(144,255,39,255):new Color32(255,126,24,255),.06f,.64f);
                var tas=el.boyalar[4];
                if(goblin)
                {
                    SavasMalzemeleri.RenkVer(tas,new Color32(116,232,164,255));
                    SavasMalzemeleri.RenkVer(el.boyalar[0],new Color32(202,192,146,255));
                    SavasMalzemeleri.RenkVer(el.boyalar[1],new Color32(28,23,29,255));
                }
                if(tas.HasProperty("_EmissionColor"))
                {
                    tas.EnableKeyword("_EMISSION");
                    tas.SetColor("_EmissionColor",goblin?new Color(.044f,.66f,.29f):zehir?new Color(.18f,.91f,.025f):new Color(1.45f,.30f,.022f));
                }
            }
            el.Sag=el.Bagla(sag,1,true);
            el.Sag.name="Düşman "+tur;
            if(cozum.Anahtar=="mob:erlik" && tur=="scythe")
                el.marvenEl=el.Sag.GetComponent<MeshFilter>();
            Kavrama(el.Sag,kaynak);
            if(cozum.Anahtar=="mob:bugbear")
            {
                el.zincirAgi=DusmanSilahi.Olustur("zincir");
                el.zincir=el.Bagla(el.Sag,1,true);
                el.zincir.name="Öcü zinciri";
                el.zincir.localPosition=Vector3.up*.4f;
                el.zincir.GetComponent<MeshFilter>().sharedMesh=el.zincirAgi;
                el.zincir.gameObject.SetActive(true);
                el.ZinciriGuncelle(0);
            }
            if(trol || goblin)
            {
                // Bekleme sırasında ağır silahların yüz önünde kesişmesini
                // önle. Kavrama ekseni avuca sabit, elin kendisi yönlenir.
                var klip=model.GetComponentInChildren<Animation>(true);
                if(klip && (trol || el.zincir || tur=="staff" || cozum.Anahtar=="mob:goblin_juggler"))
                {
                    el.gard=klip["idle"];
                    el.sagOmuz=ModelKurucu.SonekleBul(model,"RightArm");
                    el.solOmuz=ModelKurucu.SonekleBul(model,"LeftArm");
                }
                if(trol && tur=="staff")el.Sag.localScale=new Vector3(1.58f,1.17f,1.58f);
                if(goblin && tur=="staff")el.Sag.localScale=new Vector3(1.37f,1.03f,1.37f);
                if(cozum.Anahtar=="mob:troll_king")el.Sag.localScale=new Vector3(1.86f,1.62f,1.86f);
                if(cozum.Anahtar is "mob:troll_berserker" or "mob:goblin_juggler")
                {
                    var sol=ModelKurucu.SonekleBul(model,"LeftHand");
                    if(!sol)return false;
                    // Aynı ağı ve boyaları paylaş. İki elin avuç eksenlerini aynala.
                    el.Sol=el.Bagla(sol,-1,true);
                    el.onKol=ModelKurucu.SonekleBul(model,"LeftForeArm");
                    var (_,yon,_)=AvucOlcusu(kaynak);
                    yon.x=-yon.x;
                    el.Sol.SetLocalPositionAndRotation(SolMerkez(kaynak),Quaternion.LookRotation(Vector3.ProjectOnPlane(Vector3.forward,yon),yon));
                    el.Sol.localScale=el.Sag.localScale=goblin?new Vector3(1.09f,.94f,1.09f):Vector3.one*1.18f;
                    el.Sol.name=goblin?"Sol ateş hançeri":"Sol akın baltası";
                    el.Sol.gameObject.SetActive(true);
                }
            }
            el.baslik=DusmanBasligi.Tak(bas,cozum.Anahtar,kaynak,el.boyalar);
            // Yalnız görünüm. Sol kolun koruması motorun hasar ve
            // kalkan hesabına girmez, oyuncu envanterinden eşya almaz.
            if(cozum.Anahtar is "mob:dark_soldier" or "mob:dread_knight" or "mob:shadow_knight" or "mob:half_troll_warrior" or "mob:goblin")
            {
                var sol=ModelKurucu.SonekleBul(model,"LeftHand");
                if(!sol)return false;
                var siper=el.KalkanBagla(sol,goblin?"s:kalkan":"w:shield:2");
                siper.name="Muhafız kalkanı";
                siper.localPosition=SolMerkez(kaynak);
                float boy=goblin?1.24f:trol?1.72f:cozum.Anahtar=="mob:dread_knight"?1.49f:cozum.Anahtar=="mob:shadow_knight"?1.04f:1.21f;
                siper.localScale=Vector3.one*boy;
                siper.gameObject.SetActive(true);
            }
            if(tur=="dagger")el.Sag.localScale=new Vector3(1.09f,.94f,1.09f);
            if(tur=="sword" && cozum.Anahtar!="mob:death_knight")el.Sag.localScale=new Vector3(1.19f,1.23f,1.1f);
            el.Sag.gameObject.SetActive(true);
            return true;
        }

        // Yerel metre cinsinden, kapalı parmakların 1. ve 3. eklemleri
        // arasındaki merkezlerden geçen mil. glTF +X, Unity'de -X olur.
        // Bağ pozunun el uzunluğu ve başparmak açısı her gövdede farklı.
        internal static Vector3 SolMerkez(string adres)
        {
            var p=AvucOlcusu(adres).merkez;
            if(p==Vector3.zero)return new Vector3(-.009f,.086f,.027f);
            return new Vector3(-p.x,p.y,p.z);
        }

        internal static (Vector3 merkez,Vector3 yon,float carpan) AvucOlcusu(string kaynak) => kaynak switch
        {
            "modeller/Trol.glb" or "modeller/KragmirSaman.glb" => (new Vector3(.025f,.201f,.053f),new Vector3(-1,.19f,.105f),1.46f),
            "modeller/Goblin.glb" => (new Vector3(.001f,.216f,.054f),new Vector3(-1,.22f,.048f),1.23f),
            "modeller/KaraMuhafiz.glb" or "modeller/KragmirMuhafiz.glb" => (new Vector3(.018f,.167f,.033f),new Vector3(-1,.25f,.143f),1f),
            "modeller/ElenthaSifaci.glb" or "modeller/KragmirAvci.glb" => (new Vector3(.015f,.143f,.031f),new Vector3(-1,.12f,.115f),1.04f),
            "modeller/KragmirBuyucu.glb" => (new Vector3(.013f,.156f,.033f),new Vector3(-1,.566f,.067f),1.08f),
            _ => (Vector3.zero,Vector3.zero,0f)
        };

        static void Kavrama(Transform tutus,string kaynak)
        {
            var (merkez,yon,carpan)=AvucOlcusu(kaynak);
            if(carpan==0f)return;
            tutus.SetLocalPositionAndRotation(merkez,Quaternion.LookRotation(Vector3.ProjectOnPlane(Vector3.forward,yon),yon));
            tutus.localScale=Vector3.one*carpan;
        }

        void KilicMalzemeleri(string tur="sword",string taban=null)
        {
            bicim=SilahAgi(tur,taban);
            Boya(new Color32(227,230,222,255),.46f,.73f);
            Boya(new Color32(118,131,144,255),.53f,.48f);
            Boya(new Color32(197,143,77,255),.53f,.48f);
            Boya(new Color32(85,44,29,255),.05f,.27f);
        }

        void Boya(Color renk,float metal,float parlak)
        {
            var m=SavasMalzemeleri.Boyali(SavasMalzemeleri.GovdeSablonu(null),renk,boyalar);
            if(m.HasProperty("_Metallic"))m.SetFloat("_Metallic",metal);
            if(m.HasProperty("_Smoothness"))m.SetFloat("_Smoothness",parlak);
        }
        Transform Bagla(Transform el,int taraf,bool metre)
        {
            var nesne=new GameObject("Kısa Kılıç");
            var t=nesne.transform;
            t.SetParent(el,false);
            if(metre)
            {
                // Elentha avucu +Y yönünde. Başparmak tarafı sağ elde -X, solda +X.
                t.localPosition=new Vector3(.009f*taraf,.086f,.027f);
                t.localRotation=Quaternion.LookRotation(Vector3.forward,new Vector3(-taraf,.04f,0));
            }
            else
            {
                // Xbot bilekleri santimetre, bıçak metre. İşaret parmağı tarafı uçtur.
                t.localPosition=new Vector3(7.8f*taraf,-3.25f,-.65f);
                t.localRotation=Quaternion.LookRotation(Vector3.down,new Vector3(.12f*taraf,0,1));
                t.localScale=Vector3.one*100;
            }
            nesne.AddComponent<MeshFilter>().sharedMesh=bicim;
            nesne.AddComponent<MeshRenderer>().sharedMaterials=boyalar.ToArray();
            nesne.SetActive(false);
            return t;
        }

        Transform UzunBagla(Transform sag,Transform sol)
        {
            var kok=new GameObject("Çift El Kılıç").transform;
            kok.SetParent(sag,false);
            kok.SetLocalPositionAndRotation(Sag.localPosition,Sag.localRotation);
            uzunBicim=KisaKilic.Olustur(true);
            kok.gameObject.AddComponent<MeshFilter>().sharedMesh=uzunBicim;
            var mine=SavasMalzemeleri.Boyali(SavasMalzemeleri.GovdeSablonu(null),new Color32(65,172,231,255),boyalar);
            kok.gameObject.AddComponent<MeshRenderer>().sharedMaterials=new[]{boyalar[0],boyalar[1],boyalar[2],boyalar[3],mine};
            Transform Nokta(string ad,Transform ata,Vector3 yer,Quaternion yon)
            {
                var n=new GameObject(ad).transform;
                n.SetParent(ata,false);
                n.SetLocalPositionAndRotation(yer,yon);
                return n;
            }
            var avuc=Nokta("Kılıç sol avuç",sol,Sol.localPosition,Sol.localRotation);
            var destek=Nokta("Kılıç destek",kok,Vector3.down*.163f,Quaternion.identity);
            var efekt=Nokta("Kılıç uç",kok,Vector3.up*1.04f,Quaternion.identity);
            uzunTutus=kok.gameObject.AddComponent<CiftElTutus>();
            uzunTutus.UzunKilic(avuc,destek,efekt);
            kok.gameObject.SetActive(false);
            return kok;
        }

        Transform KalkanBagla(Transform el,string taban=Kalkan)
        {
            var nesne=new GameObject("Ahşap Kalkan");
            var t=nesne.transform;
            t.SetParent(el,false);
            t.localPosition=new Vector3(-.009f,.086f,.027f);
            t.localRotation=Quaternion.LookRotation(Vector3.back,Vector3.right);
            siperBicimi=AhsapKalkan.Olustur();
            nesne.AddComponent<MeshFilter>().sharedMesh=siperBicimi;
            var sablon=SavasMalzemeleri.GovdeSablonu(null);
            var dis=SavasMalzemeleri.Boyali(sablon,Color.white,boyalar);
            var resim=Resources.Load<Texture2D>("KorantEsya/"+taban.Replace(':','_'));
            if(resim)dis.mainTexture=resim;
            else SavasMalzemeleri.RenkVer(dis,new Color32(125,79,48,255));
            var demir=SavasMalzemeleri.Boyali(sablon,new Color32(114,103,91,255),boyalar);
            if(demir.HasProperty("_Metallic"))demir.SetFloat("_Metallic",.63f);
            if(demir.HasProperty("_Smoothness"))demir.SetFloat("_Smoothness",.42f);
            nesne.AddComponent<MeshRenderer>().sharedMaterials=new[]{demir,dis,boyalar[3]};
            nesne.SetActive(false);
            return t;
        }

        internal void Esle(DonanimParcasi[] set)
        {
            if(savasBaltasi)Sag=savasBaltasi;
            else if(uzunKilic)Sag=tekEl;
            SiperKimlik=SiperArti=SagKimlik=SolKimlik=SagArti=SolArti=0;
            foreach(var e in set)
            {
                if(e.taban==Kalkan && e.yuva=="wl" && Siper){SiperKimlik=e.id;SiperArti=e.arti;}
                if(e.taban==CiftKilic && uzunKilic && e.yuva=="wr")
                { Sag=uzunKilic;SagKimlik=e.id;SagArti=e.arti;continue; }
                if(e.taban!=Kilic && !(alcakAtak && e.taban==Balta))continue;
                if(e.yuva=="wr"){if(tekEl && e.taban==Kilic)Sag=tekEl;SagKimlik=e.id;SagArti=e.arti;}
                if(e.yuva=="wl"){SolKimlik=e.id;SolArti=e.arti;}
            }
        }
        // Ayakları ve kayıt zamanını değiştirmeden kısa hedefe doğru eğil.
        // Yalnız sağ eldeki tek elli silahın yerel yakın dövüş klipleri.
        BirimGorunumu birim;
        Transform bel,kol,solKol;
        KragmirKollari kollar,bosGard;
        Animation animasyon;
        AnimationState ilk,ikinci,oncekiKlip,alcakAtak;
        float oncekiAn;
        bool temasGosterildi;
        Quaternion belPozu,kolPozu,solPoz;
        bool duzeltildi;

        AnimationState gard;
        Transform sagOmuz,solOmuz,onKol;
        Quaternion sagBilek,solBilek,onKolPozu;
        bool gardUygulandi;

        void GardAc()
        {
            if(!gard.enabled || gard.weight<=0 || !sagOmuz || !solOmuz || !Sag)return;
            var yan=Vector3.ProjectOnPlane(sagOmuz.position-solOmuz.position,Vector3.up);
            if(yan.sqrMagnitude<.000001f)return;
            var eksen=Vector3.Cross(Vector3.up,yan.normalized);
            var pay=Mathf.Clamp01(gard.weight);
            sagBilek=Sag.parent.localRotation;
            Sag.parent.rotation=Quaternion.AngleAxis(29f*pay,eksen)*Sag.parent.rotation;
            if(Sol)
            {
                solBilek=Sol.parent.localRotation;
                // Sadece bileği bükmek, soldaki baltayı göz hizasında bırakır.
                // Dirseği sabit tutarak ön kolu omuz tarafına doğru aç.
                if(onKol)
                {
                    onKolPozu=onKol.localRotation;
                    var kolYonu=Sol.parent.position-onKol.position;
                    if(kolYonu.sqrMagnitude>.000001f)
                    {
                        var dis=Quaternion.FromToRotation(kolYonu,kolYonu.normalized-.5f*yan.normalized);
                        onKol.rotation=Quaternion.RotateTowards(Quaternion.identity,dis,24f*pay)*onKol.rotation;
                    }
                }
                Sol.parent.rotation=Quaternion.AngleAxis(-31f*pay,eksen)*Sol.parent.rotation;
            }
            gardUygulandi=true;
        }

        void Update()
        {
            if(gardUygulandi)
            {
                if(Sag)Sag.parent.localRotation=sagBilek;
                if(onKol)onKol.localRotation=onKolPozu;
                if(Sol)Sol.parent.localRotation=solBilek;
                gardUygulandi=false;
            }
            if(!duzeltildi)return;
            if(bel)bel.localRotation=belPozu;
            if(kol)kol.localRotation=kolPozu;
            if(solKol)solKol.localRotation=solPoz;
            duzeltildi=false;
        }
        void OnDisable()
        {
            Update();
            oncekiKlip=null;
        }

        // Yüksek savaş hızında iki çizim karesi keskin savuruşun iki yanına
        // düşebilir. Çizelge ve AnimationState saati ilerlemeye devam eder.
        // Yalnız darbeyi geçen ilk karenin kemik pozunu temas anından al.
        float DarbePozu(AnimationState s,float an)
        {
            float t=s.normalizedTime;
            if(oncekiKlip!=s || t<oncekiAn) temasGosterildi=false;
            oncekiKlip=s;
            oncekiAn=t;
            if(temasGosterildi || t<an || s.weight<.99f || t-an>.23f)return t;
            temasGosterildi=true;
            s.clip.SampleAnimation(animasyon.gameObject,an*s.length);
            return an;
        }

        Transform zincir;
        Mesh zincirAgi;
        Vector3 oncekiUc,oncekiHiz;
        void ZinciriGuncelle(float sure)
        {
            // Sarkaç yalnız sunum içindir. Yönü sap ucunda kısıtla ve
            // uzun kare veya ışınlanma sonrası eski hızı taşıma.
            Vector3 pivot=zincir.position;
            float uzunluk=.3225f*Mathf.Abs(zincir.lossyScale.y);
            Vector3 yon=Vector3.down;
            bool devam=sure>0 && sure<.12f && (oncekiUc-pivot).sqrMagnitude<9*uzunluk*uzunluk;
            if(devam)
            {
                var tahmin=oncekiUc+oncekiHiz*(sure*Mathf.Exp(-2.4f*sure))+Vector3.down*(9.81f*sure*sure);
                if((tahmin-pivot).sqrMagnitude>1e-8f)yon=(tahmin-pivot).normalized;
            }
            var eksen=Sag.up;
            // Tam beklemede serbest ağırlık yerçekimine döner.
            if(gardUygulandi)yon=Vector3.Slerp(yon,Vector3.down,Mathf.Clamp01(gard.weight*.65f));
            // Uç ağırlığı avuca katlanmasın.
            if(Vector3.Dot(yon,eksen)<-.30f)
            {
                var yanal=Vector3.ProjectOnPlane(yon,eksen);
                yon=((yanal.sqrMagnitude<.0001f?Sag.forward:yanal.normalized)-eksen*.30f).normalized;
            }
            var uc=pivot+yon*uzunluk;
            oncekiHiz=devam && sure>.0001f?Vector3.ClampMagnitude((uc-oncekiUc)/sure,6):Vector3.zero;
            oncekiUc=uc;
            zincir.rotation=Quaternion.FromToRotation(Vector3.up,yon);
        }

        void LateUpdate()
        {
            if(gard!=null)GardAc();
            if(zincir && Time.deltaTime>0)ZinciriGuncelle(Time.deltaTime);
            if(gard!=null)return;
            if(!birim)return;
            if(bosGard!=null && SagKimlik==0 && SolKimlik==0 && SiperKimlik==0 &&
               birim.SimdikiAnimasyon==AnimasyonAdi.Bekleme)
            {
                bosGard.BosElBekleme(birim.transform);
                return;
            }
            if(kollar!=null && (SagKimlik==0 || Sag==tekEl))
            {
                var eylem=birim.SimdikiAnimasyon;
                var durum=eylem==AnimasyonAdi.Saldiri1?ilk:eylem==AnimasyonAdi.Saldiri2?ikinci:null;
                if(alcakAtak.enabled && alcakAtak.weight>.5f)durum=alcakAtak;
                float saat=durum!=null && durum.enabled?DarbePozu(durum,birim.Zaman(eylem).VurusAni):0f;
                if(eylem==AnimasyonAdi.Giris)saat=animasyon["Korant_Giris"].normalizedTime;
                kollar.Gard(birim,saat,SagKimlik>0?tekEl:null,SiperKimlik>0?Siper:null,SolKimlik>0?Sol:null);
                return;
            }
            if(SagKimlik==0 || !birim.YakinHedef)return;
            var ad=birim.SimdikiAnimasyon;
            var s=ad==AnimasyonAdi.Saldiri1?ilk:ad==AnimasyonAdi.Saldiri2?ikinci:null;
            if(alcakAtak && alcakAtak.enabled && alcakAtak.weight>.5f)s=alcakAtak;
            if(!s || !s.enabled || s.weight<=0){oncekiKlip=null;return;}
            var hedef=birim.YakinHedef;
            Vector3 yon=hedef.transform.position-birim.transform.position;
            yon.y=0;
            if(yon.sqrMagnitude<.01f)return;
            float an=birim.Zaman(ad).VurusAni;
            float t=DarbePozu(s,an);
            if(uzunTutus && Sag==uzunKilic)
            {
                uzunTutus.VurusSaati(t);
                return;
            }
            if(alcakAtak || !bel || !kol)return;
            float agirlik=Mathf.SmoothStep(0f,1f,Mathf.InverseLerp(an-.32f,an-.04f,t))*
                Mathf.SmoothStep(0f,1f,Mathf.InverseLerp(an+.24f,an+.02f,t))*s.weight;
            bool kalkan=SiperKimlik!=0 && solKol;
            if(agirlik<=0 && !kalkan)return;
            float alcak=Mathf.InverseLerp(.94f,.40f,hedef.Boy/Mathf.Max(.1f,birim.Boy));
            float egim=alcak*agirlik*(ad==AnimasyonAdi.Saldiri1?28f:12f);
            float donus=Mathf.Clamp(Vector3.SignedAngle(birim.transform.forward,yon,Vector3.up),-32f,32f);
            belPozu=bel.localRotation;
            kolPozu=kol.localRotation;
            if(solKol)solPoz=solKol.localRotation;
            duzeltildi=true;
            if(kalkan)
            {
                // Takip hareketinde sol kolu keskin kenarın yolundan çıkar.
                bool bir=ad==AnimasyonAdi.Saldiri1;
                float kare=t*240f;
                float rota=Mathf.SmoothStep(0,1,Mathf.InverseLerp(bir?103:108,bir?140:145,kare))*
                    Mathf.SmoothStep(0,1,Mathf.InverseLerp(bir?223:237,bir?187:201,kare));
                var eksen=bir?new Vector3(30,-10,-15):new Vector3(-40,-10,20);
                solKol.rotation=Quaternion.AngleAxis(eksen.magnitude*rota*s.weight,
                    transform.TransformDirection(eksen.normalized))*solKol.rotation;
            }
            Vector3 sag=Vector3.Cross(Vector3.up,yon.normalized);
            bel.rotation=Quaternion.AngleAxis(egim*.62f,sag)*Quaternion.AngleAxis(donus*agirlik,Vector3.up)*bel.rotation;
            kol.rotation=Quaternion.AngleAxis(egim*.38f,sag)*kol.rotation;
            if(Sag && Sag==tekEl && agirlik>0f) KisaHedefeYonel(hedef,agirlik);
        }

        // İki ayaklı bandikutlarda uzun burun, kılıcın geçeceği göğüs düzlemi değildir.
        // Kılıç ile kolun bağını koru. Omuzdan eşit uzaklıktaki namlu noktasını göğse
        // yönelt. Elden silahı kaydırma, hedefin konumunu ve darbe saatini değiştirme.
        void KisaHedefeYonel(BirimGorunumu hedef,float agirlik)
        {
            if(!hedef.TemasGovdesi)return;
            var merkez=hedef.TemasGovdesi.TransformPoint(hedef.YerelTemas);
            var omuz=kol.position;
            var kok=Sag.TransformPoint(Vector3.up*.084f)-omuz;
            var bicak=Sag.TransformVector(Vector3.up*.532f);
            var varis=merkez-omuz;
            float l=bicak.sqrMagnitude;
            if(l<1e-6f || varis.sqrMagnitude<1e-6f)return;
            float b=Vector3.Dot(kok,bicak);
            float d=b*b+l*(varis.sqrMagnitude-kok.sqrMagnitude);
            float oran=Mathf.Clamp01((Mathf.Sqrt(Mathf.Max(0f,d))-b)/l);
            var kaynak=kok+bicak*oran;
            if(kaynak.sqrMagnitude<1e-6f)return;
            var don=Quaternion.FromToRotation(kaynak,varis);
            kol.rotation=Quaternion.RotateTowards(Quaternion.identity,don,Mathf.Min(26f,
                Quaternion.Angle(Quaternion.identity,don))*agirlik)*kol.rotation;
        }

        void OnDestroy()
        {
            if(zincirAgi)Destroy(zincirAgi);
            if(marvenKilic)Destroy(marvenKilic);
            if(baslik)Destroy(baslik);
            if(uzunBicim)Destroy(uzunBicim);
            if(solBicim)Destroy(solBicim);
            if(siperBicimi)Destroy(siperBicimi);
            if(bicim)Destroy(bicim);
            foreach(var m in boyalar)if(m)Destroy(m);
        }
    }
}
