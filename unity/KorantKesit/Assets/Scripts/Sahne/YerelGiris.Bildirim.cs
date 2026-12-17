using System;
using System.Threading.Tasks;
using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        GameObject bildirimIcerik,hatirlatTus,altyaziDene;
        Text altyaziDegeri,hatirlatDegeri,altyaziMetni,hatirlatMetni;
        RectTransform altyaziAlan,altyaziZemin;
        string sonReplik,sonIpucu,hatirlatHedef;
        bool sorguVar;
        double tekrarBak,bantSon;
        long bantEkran;

        void BildirimKur(Transform p)
        {
            bildirimIcerik=Alan(p,"Bildirim tercihleri",0,0,1,1).gameObject;
            var kok=bildirimIcerik.transform;
            Text Satir(string ad,string bilgi,float y,Action degistir)
            {
                var sat=Alan(kok,ad,.051f,y,.894f,.265f);
                Yazi(sat,ad,0,.58f,.69f,.41f,26,true).alignment=TextAnchor.MiddleLeft;
                Yazi(sat,bilgi,0,0,.69f,.58f,22).alignment=TextAnchor.MiddleLeft;
                return Tus(sat,"Değiştir",.72f,.16f,.28f,.68f,()=>
                {
                    degistir();
                    BildirimKaydet();
                }).GetComponentInChildren<Text>(true);
            }
            altyaziDegeri=Satir("Ses altyazıları","Ses kapalıyken de konuşmaları ve sesli uyarıları göster.",
                .533f,ses.Gorsel.AltyaziDegistir);
            hatirlatDegeri=Satir("Etkinlik hatırlatmaları","Şehirde baskını, kuşatmayı ve sezon sonunu 1 saat ve 5 dakika kala hatırlat.",
                .244f,ses.Gorsel.HatirlatDegistir);
            Tus(kok,"Varsayılan",.051f,.023f,.295f,.16f,()=>{ ses.Gorsel.Sifirla(); BildirimKaydet(); });
            altyaziDene=Tus(kok,"Altyazıyı dene",.365f,.023f,.325f,.16f,
                ()=>ses.Gorsel.Konus("Yolun açık olsun, yine uğra.",1.8,YerelSes.An));

            hatirlatTus=Tus(harita.transform,"Etkinlik",0,0,1,1,HatirlatAc,null,22);
            hatirlatMetni=hatirlatTus.GetComponentInChildren<Text>(true);
            hatirlatTus.SetActive(false);

            // Yerel menü tuvali savaşta gizlenir. Bu katman dokunma almaz.
            var c=new GameObject("Altyazı",typeof(RectTransform),typeof(Canvas),typeof(CanvasScaler));
            c.transform.SetParent(transform,false);
            var tuval=c.GetComponent<Canvas>();
            tuval.renderMode=RenderMode.ScreenSpaceOverlay;
            tuval.sortingOrder=500;
            var olcek=c.GetComponent<CanvasScaler>();
            olcek.uiScaleMode=CanvasScaler.ScaleMode.ScaleWithScreenSize;
            olcek.referenceResolution=new Vector2(1440,720);
            olcek.matchWidthOrHeight=.7f;
            altyaziAlan=Alan(c.transform,"Güvenli alan",0,0,1,1);
            altyaziZemin=Alan(altyaziAlan,"Ses metni",0,0,1,1);
            var plaka=altyaziZemin.gameObject.AddComponent<Image>();
            plaka.color=new Color(.035f,.026f,.024f,.94f);
            plaka.raycastTarget=false;
            altyaziMetni=Yazi(altyaziZemin,"",.016f,0,.968f,1,25);
            altyaziZemin.gameObject.SetActive(false);
        }

        void BildirimYaz()
        {
            altyaziDegeri.text=ses.Gorsel.Altyazi?"Açık":"Kapalı";
            altyaziDene.SetActive(ses.Gorsel.Altyazi);
            hatirlatDegeri.text=ses.Gorsel.Hatirlat?"Açık":"Kapalı";
        }

        void BildirimKaydet()
        {
            ses.Gorsel.Yaz(PlayerPrefs.SetInt);
            PlayerPrefs.Save();
            BildirimYaz();
        }

        void AltyaziYenile(double an)
        {
            string replik=ses.Gorsel.Replik(an),ipucu=ses.Gorsel.Ipucu(an);
            if(replik!=sonReplik || ipucu!=sonIpucu)
            {
                sonReplik=replik;
                sonIpucu=ipucu;
                altyaziMetni.text=ipucu!=null && replik!=null?ipucu+" · "+replik:ipucu??replik??"";
                altyaziZemin.gameObject.SetActive(ipucu!=null || replik!=null);
            }
            if(!altyaziZemin.gameObject.activeSelf) return;
            if(altyaziAlan.anchorMin!=alan.anchorMin) altyaziAlan.anchorMin=alan.anchorMin;
            if(altyaziAlan.anchorMax!=alan.anchorMax) altyaziAlan.anchorMax=alan.anchorMax;
            float y=!alan.gameObject.activeInHierarchy ? .32f : sesPaneli.activeSelf ? .19f : .008f;
            if(!Mathf.Approximately(altyaziZemin.anchorMin.y,y))
            {
                altyaziZemin.anchorMin=new Vector2(.14f,y);
                altyaziZemin.anchorMax=new Vector2(.86f,y+.086f);
            }
        }

        bool HatirlatUygun()=>!kapandi && !mesgul && dunya!=null && oyuncu>0 && ses.Gorsel.Hatirlat &&
            harita.activeInHierarchy && !rehberTus.activeSelf && !defter.activeSelf && !pencere.activeSelf &&
            !konusma.activeSelf && !sesPaneli.activeSelf && !oda.activeSelf && !aktarKutu.activeSelf && Application.isFocused;

        void HatirlatGizle()
        {
            hatirlatTus.SetActive(false);
            hatirlatHedef=null;
        }

        void HatirlatAc()
        {
            var hedef=hatirlatHedef;
            HatirlatGizle();
            if(hedef!=null && YerelSes.An<bantSon && HatirlatUygun() && dunya.Guncel(bantEkran)) Ac(hedef);
        }

        void BildirimGuncelle()
        {
            if(!altyaziMetni || kapandi) return;
            double an=YerelSes.An;
            AltyaziYenile(an);
            if(hatirlatTus.activeSelf && (an>=bantSon || ekran!=bantEkran || !HatirlatUygun())) HatirlatGizle();
            if(!sorguVar && an>=tekrarBak && HatirlatUygun()) _=HatirlatOku();
        }

        async Task HatirlatOku()
        {
            sorguVar=true;
            tekrarBak=YerelSes.An+30;
            long istek=ekran;
            int kim=oyuncu;
            string kayit=kayitDurumu;
            try
            {
                string json=await dunya.Menu(istek,kayit,"hatirlat",Simdi);
                if(kapandi || !dunya.Guncel(istek) || oyuncu!=kim || kayit!=kayitDurumu || !HatirlatUygun())
                {
                    tekrarBak=YerelSes.An+1;
                    return;
                }
                var secim=JsonUtility.FromJson<EtkinlikTakvimi>(json).Sec(Simdi,k=>PlayerPrefs.GetString(k,""));
                if(secim==null) return;
                hatirlatMetni.text=secim.Metin;
                hatirlatHedef=secim.Hedef;
                bantEkran=istek;
                bantSon=YerelSes.An+6;
                HatirlatBoyutu();
                hatirlatTus.transform.SetAsLastSibling();
                hatirlatTus.SetActive(true);
                secim.Gosterildi(PlayerPrefs.SetString);
                PlayerPrefs.Save();
            }
            catch(Exception hata)
            {
                if(!kapandi && dunya.Guncel(istek)) Debug.LogWarning("Hatırlatma gösterilemedi · "+hata.GetType().Name);
            }
            finally { sorguVar=false; }
        }

        void HatirlatBoyutu()
        {
            var a=new SehirHaritasi.Serit(guvenli.width,guvenli.height).Hatirlatma;
            var r=(RectTransform)hatirlatTus.transform;
            r.anchorMin=new Vector2(a.x,a.y);
            r.anchorMax=new Vector2(a.x+a.w,a.y+a.h);
        }
    }
}
