using System.Collections.Generic;
using Korant.Motor;
using UnityEngine;

namespace Korant.Savas
{
    // GLB el soketleri için ortak üretici. Yerleşik prefab setleri önceliklidir.
    public sealed class ElDonanimi : MonoBehaviour
    {
        public const string Elentha="modeller/ElenthaSavasci.glb";
        public static string Adres(DonanimPlani p,string normal)
        {
            return p!=null && p.halk=="sancak" && p.sinif=="warrior" && p.cins=="m"
                && normal=="modeller/Xbot.glb" ? Elentha : normal;
        }

        const string Kilic="w:sword:0";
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
            bool bulundu=Adres(p,"modeller/Xbot.glb")==Elentha;
            bool Tam(DonanimParcasi[] set)
            {
                if(set==null || set.Length>2)return false;
                foreach(var e in set)
                {
                    if(e==null || e.id<=0 || e.taban!=Kilic || (e.yuva!="wr" && e.yuva!="wl"))return false;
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
            var sag=Bul("RightHand");var sol=Bul("LeftHand");
            if(!sag || !sol || !Bul("RightHandIndex1") || !Bul("LeftHandIndex1"))return null;
            var el=kok.gameObject.AddComponent<ElDonanimi>();
            el.bicim=KisaKilic.Olustur();
            el.Boya(new Color32(227,230,222,255),.46f,.73f);
            el.Boya(new Color32(118,131,144,255),.53f,.48f);
            el.Boya(new Color32(197,143,77,255),.53f,.48f);
            el.Boya(new Color32(85,44,29,255),.05f,.27f);
            bool metre=Adres(plan,"modeller/Xbot.glb")==Elentha;
            el.Sag=el.Bagla(sag,1,metre);
            el.Sol=el.Bagla(sol,-1,metre);
            var takim=kok.gameObject.AddComponent<DonanimTakimi>();
            takim.halk=plan.halk;takim.sinif=plan.sinif;takim.cins=plan.cins;
            takim.kadraj=metre
                ? new Bounds(new Vector3(0,.81f,0),new Vector3(1.14f,1.78f,1.14f))
                : new Bounds(new Vector3(0,.9f,0),new Vector3(1.48f,2,1.48f));
            takim.secenekler=new[]{
                new DonanimTakimi.Secenek{yuva="wr",taban=Kilic,parca=el.Sag.gameObject},
                new DonanimTakimi.Secenek{yuva="wl",taban=Kilic,parca=el.Sol.gameObject}};
            takim.Goster(plan.mevcut);
            return takim;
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

        internal void Esle(DonanimParcasi[] set)
        {
            SagKimlik=SolKimlik=SagArti=SolArti=0;
            foreach(var e in set)
            {
                if(e.taban!=Kilic)continue;
                if(e.yuva=="wr"){SagKimlik=e.id;SagArti=e.arti;}
                if(e.yuva=="wl"){SolKimlik=e.id;SolArti=e.arti;}
            }
        }
        void OnDestroy()
        {
            if(bicim)Destroy(bicim);
            foreach(var m in boyalar)if(m)Destroy(m);
        }
    }
}
