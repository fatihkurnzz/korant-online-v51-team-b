using System;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        GameObject okumaIcerik;
        Text boyutDegeri,kontrastDegeri,isaretDegeri,okumaIpucu;
        readonly EsyaIsareti[] okumaOrnekleri=new EsyaIsareti[3];

        EsyaIsareti IsaretKur(Transform kok)
        {
            var isaret=Alan(kok,"Derece ve seçim",0,0,1,1).gameObject.AddComponent<EsyaIsareti>();
            isaret.raycastTarget=false;
            return isaret;
        }

        void OkumaKur(Transform p)
        {
            var kok=Alan(p,"Okuma ayarları",0,0,1,1);
            okumaIcerik=kok.gameObject;
            Text SecenekKur(string ad,float y,Action degistir)
            {
                Yazi(kok,ad,.051f,y,.258f,.17f,23).alignment=TextAnchor.MiddleLeft;
                var t=Tus(kok,ad,.31f,y,.175f,.17f,()=>{ degistir(); OkumaKaydet(); });
                return t.GetComponentInChildren<Text>(true);
            }
            boyutDegeri=SecenekKur("Yazı boyutu",.62f,okunurluk.BoyutDegistir);
            kontrastDegeri=SecenekKur("Yüksek kontrast",.414f,okunurluk.KontrastDegistir);
            isaretDegeri=SecenekKur("Renk işaretleri",.208f,okunurluk.IsaretDegistir);
            var pano=Alan(kok,"Önizleme",.51f,.21f,.435f,.58f);
            pano.gameObject.AddComponent<Image>().color=new Color(.04f,.03f,.025f,.82f);
            Yazi(pano,"Kül Geçidi",.03f,.76f,.94f,.21f,28,true);
            Yazi(pano,"Rüzgâr döndü. Şimdi geçmeliyiz.",.04f,.49f,.92f,.27f,23);
            string[] adlar={"Standart","Nadir","Eşsiz"};
            for(int i=0;i<3;i++)
            {
                float x=.02f+i*.32f;
                var kutu=Alan(pano,"İşaret",x+.051f,.214f,.218f,.26f);
                var kare=Alan(kutu,"Örnek",0,0,1,1);
                var fit=kare.gameObject.AddComponent<AspectRatioFitter>();
                fit.aspectMode=AspectRatioFitter.AspectMode.FitInParent;
                fit.aspectRatio=1;
                kare.gameObject.AddComponent<Image>().color=i==0?new Color(.29f,.32f,.37f):
                    i==1?new Color(.1f,.34f,.68f):new Color(.77f,.43f,.11f);
                okumaOrnekleri[i]=IsaretKur(kare);
                Yazi(pano,adlar[i],x,.014f,.32f,.19f,20);
            }
            Tus(kok,"Varsayılanlar",.051f,.023f,.295f,.16f,()=>{ okunurluk.Sifirla(); OkumaKaydet(); });
            okumaIpucu=Yazi(kok,"",.36f,.023f,.335f,.16f,20);
            okumaIcerik.SetActive(false);
        }

        void OkumaYaz()
        {
            boyutDegeri.text=okunurluk.BoyutAdi;
            kontrastDegeri.text=okunurluk.YuksekKontrast?"Açık":"Kapalı";
            isaretDegeri.text=okunurluk.RenkIsaretleri?"Açık":"Kapalı";
            okumaIpucu.text=okunurluk.RenkIsaretleri?"Çizgiler eşya derecesini gösterir.":"Bu cihazda saklanır.";
            for(int i=0;i<okumaOrnekleri.Length;i++) okumaOrnekleri[i].Goster(okunurluk.Cizgi(i),false);
        }

        void OkumaKaydet()
        {
            okunurluk.Yaz(PlayerPrefs.SetInt);
            PlayerPrefs.Save();
            OkumaYaz();
            altyaziMetni.GetComponent<OkumaGolgesi>().Uygula(okunurluk);
            foreach(var yazi in alan.GetComponentsInChildren<OkumaGolgesi>(true)) yazi.Uygula(okunurluk);
        }
    }
}
