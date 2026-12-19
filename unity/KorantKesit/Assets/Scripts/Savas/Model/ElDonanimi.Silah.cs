using System.Collections;
using UnityEngine;

namespace Korant.Savas
{
    public sealed partial class ElDonanimi
    {
        Mesh solBicim;

        static Mesh SilahAgi(string tur,string taban=null) => tur switch
        {
            "mace" when taban=="s:tirpan" => DusmanSilahi.Olustur("sertTirpan"),
            "mace" when taban=="w:mace:0" => DusmanSilahi.Olustur("agacTopuz"),
            "club" when taban=="w:mace2:0" => DusmanSilahi.Olustur("buyukTokmak"),
            "spear" when taban=="w:spear:0" => DusmanSilahi.Olustur("kisaMizrak"),
            "staff" when taban=="w:staff:0:1" => DusmanSilahi.Olustur("talim"),
            "axe" when SavasParcasi.Bul(taban).Tur=="axe2" => DusmanSilahi.Olustur("agirBalta",taban),
            "axe" when taban=="w:axe1:0" => DusmanSilahi.Olustur("tasBalta"),
            "sword" => KisaKilic.Olustur(),
            "dagger" => KisaKilic.Hancer(SavasParcasi.Bul(taban).Tur=="jamadar",taban=="s:hancer"),
            "sword2" => KisaKilic.Olustur(true),
            _ => DusmanSilahi.Olustur(tur)
        };

        void SolSilah(SavasSinifi sinif)
        {
            // İki eldeki ağ aynı olmayabilir. Sağ elde asa veya uzun kılıç
            // kullanıldığında solda başka bir silah görünemez.
            var parca=sinif.SolParca;
            solBicim=SilahAgi(parca.Model,sinif.Sol.taban);
            Sol.GetComponent<MeshFilter>().sharedMesh=solBicim;
            Sol.GetComponent<MeshRenderer>().sharedMaterials=new[]{boyalar[0],boyalar[1],boyalar[2],boyalar[3]};
            var (_,yon,carpan)=AvucOlcusu(sinif.Adres);
            if(carpan>0f)
            {
                Sol.localPosition=SolMerkez(sinif.Adres);
                yon.x=-yon.x;
                Sol.localRotation=Quaternion.LookRotation(Vector3.ProjectOnPlane(Vector3.forward,yon),yon);
                Sol.localScale=Vector3.one*carpan;
            }
            if(parca.Model=="dagger" && parca.Dosya==null)Hancer(Sol,-1,parca.Tur);
        }

        void DestekKur(Transform sol,SavasSinifi sinif,Transform avuc)
        {
            var tur=sinif.SagParca.Tur;
            if(tur=="axe2" || tur=="mace2")
                Sag.localScale=Vector3.Scale(Sag.localScale,new Vector3(1.22f,1.39f,1.22f));
            if(!avuc)
            {
                avuc=new GameObject("Sol avuç").transform;
                avuc.SetParent(sol,false);
                var p=Sag.localPosition;
                avuc.localPosition=new Vector3(-p.x,p.y,p.z);
                avuc.localRotation=Quaternion.LookRotation(Vector3.forward,new Vector3(1,.04f,0));
            }
            bool muhafiz=sinif.Adres=="modeller/KragmirMuhafiz.glb";
            bool agirBalta=muhafiz && tur=="axe2";
            if(muhafiz)
            {
                // Başparmaklar sapın ucuna bakar. Bilekleri birbirinin tersine
                // kırmadan, kolun uzandığı ekseni kabza düzlemine yatır.
                var eksen=AvucOlcusu(sinif.Adres).yon;
                if(agirBalta)
                {
                    // Her iki avucun boğum sırasındaki eğimi aynı sapla hizala.
                    eksen=new Vector3(-1f,.195f,.015f);
                    Sag.localPosition=new Vector3(.018f,.153f,.049f);
                    avuc.localPosition=new Vector3(-.018f,.153f,.049f);
                }
                var solEksen=new Vector3(-eksen.x,eksen.y,eksen.z);
                Sag.localRotation=Quaternion.LookRotation(Vector3.ProjectOnPlane(Sag.localPosition,eksen),eksen);
                avuc.localRotation=Quaternion.LookRotation(Vector3.ProjectOnPlane(avuc.localPosition,solEksen),solEksen);
            }
            var destek=new GameObject("Sol el desteği").transform;
            destek.SetParent(Sag,false);
            destek.localPosition=Vector3.down*(agirBalta?.236f:tur=="sword2"?.163f:tur=="lance" || tur=="spear"?.242f:.124f);
            var uc=new GameObject("Silah ucu").transform;
            uc.SetParent(Sag,false);
            uc.localPosition=Vector3.up*(tur=="sword2"?1.04f:tur=="lance"?1.41f:tur=="spear"?1.18f:.76f);
            uzunKilic=Sag;
            uzunTutus=Sag.gameObject.AddComponent<CiftElTutus>();
            if(agirBalta)uzunTutus.BaltaKavramasi(Sag.parent,sol);
            uzunTutus.UzunKilic(avuc,destek,uc,tur=="axe2" || tur=="mace2" ? CiftElTuru.Balta : CiftElTuru.Kilic);
        }

        // Havuzun sahibi GLB kaynağını ve malzemelerini paylaşır.
        // Yuvayı değiştirmeden yalnız başarılı yüklemede yedek yüzeyi kapat.
        // Büyü çağrısı avuçta kalmasın. Ölçek ve animasyon için
        // dönüşümü görünür asanın kendi yerel uzayına bağla.
        internal void AsaUcunuBagla(Transform nokta,SavasSinifi sinif)
        {
            if(!Sag || !nokta || sinif.Silah!="staff")return;
            foreach(var ag in Sag.GetComponentsInChildren<MeshFilter>(true))
            {
                if(!ag.sharedMesh || !ag.TryGetComponent<MeshRenderer>(out var cizen) || !cizen.enabled)continue;
                float h=ag.sharedMesh.bounds.max.y;
                if(h<=0)continue;
                if(ag.transform!=Sag)
                {
                    // İki kafesli asada en uzun parça metal dal.
                    // Işık kürenin merkezinden, ahşapta ise uçtan çıkar.
                    if(sinif.SagParca.Dosya is "elixir_staff" or "oasis_staff")h=1.06f;
                }
                else if(sinif.Sag?.taban!="w:staff:0:1")h=1.04f;
                nokta.SetParent(ag.transform,false);
                nokta.SetLocalPositionAndRotation(Vector3.up*h,Quaternion.identity);
                return;
            }
        }

        internal IEnumerator OzgunSilahlar(GlbOnbellegi depo,SavasSinifi sinif)
        {
            if(depo==null)yield break;
            if(sinif.SagParca.Dosya!=null)
                yield return Yuzey(depo,Sag,sinif.SagParca,false);
            if(sinif.SolParca.Dosya!=null)
                yield return Yuzey(depo,sinif.Kalkan?Siper:Sol,sinif.SolParca,sinif.Kalkan);
        }

        static IEnumerator Yuzey(GlbOnbellegi depo,Transform yuva,SavasParcasi parca,bool kalkan)
        {
            if(!yuva)yield break;
            string adres="modeller/Silah/"+parca.Dosya+".glb";
            yield return depo.Yukle(adres);
            if(!depo.Yuklu(adres))yield break;
            var kok=new GameObject("Özgün "+parca.Dosya).transform;
            kok.SetParent(yuva,false);
            kok.gameObject.SetActive(false);
            // Kalkanın arka tutamağının merkezi de doğrudan avuçta.
            // Yedek silahın ölçek çarpanını özgün metre ölçeğine taşıma.
            var s=yuva.localScale;
            if(!kalkan)kok.localScale=new Vector3(1/s.x,1/s.y,1/s.z);
            var ok=new bool[1];
            yield return depo.Ornekle(adres,kok,ok);
            var ag=kok.GetComponentInChildren<MeshFilter>(true);
            if(!ok[0] || !ag || !ag.sharedMesh || !ag.GetComponent<MeshRenderer>())
            {
                Debug.LogWarning("[Savas] Özgün silah yüklenemedi "+adres);
                Destroy(kok.gameObject);
                yield break;
            }
            yuva.GetComponent<MeshRenderer>().enabled=false;
            kok.gameObject.SetActive(true);
        }
    }
}
