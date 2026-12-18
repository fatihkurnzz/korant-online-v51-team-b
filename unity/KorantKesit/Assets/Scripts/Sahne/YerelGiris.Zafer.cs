using System;
using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        [Serializable] class SeferKahramani { public string ad,bilgi,puan; }
        [Serializable] class ZaferPanosu
        {
            public string sonuc,tarih,sol,sag,ad,miktar,etki;
            public float oran;
            public long gun,lutuf;
            public SeferKahramani[] kahramanlar;
        }
        [Serializable] class ZaferPayi { public string name; public int akce,energy; }

        GameObject zaferAlan,zaferAl,zaferNisani;
        long zaferSon=-1;
        Text zaferSonuc,zaferTarih,zaferSol,zaferSag,zaferAd,zaferMiktar,zaferEtki,zaferBos;
        RectTransform zaferCubuk;
        readonly Text[] zaferKisi=new Text[3],zaferBilgi=new Text[3],zaferPuan=new Text[3];
        readonly RawImage[] zaferResim=new RawImage[3];
        static readonly string[] ZaferDoku={"anit_sancak","anit_ocak","gear"};

        void ZaferLevha()
        {
            if(zaferNisani) zaferNisani.SetActive(false);
            for(int i=0;i<rota.Adet;i++)
            {
                if(rota.Noktalar[i].Id!="zaferAniti") continue;
                if(!zaferNisani)
                {
                    var elmas=Alan(levha[i].transform,"Günlük ödül",.88f,.69f,.11f,.28f);
                    zaferNisani=elmas.gameObject;
                    var fit=zaferNisani.AddComponent<AspectRatioFitter>();
                    fit.aspectMode=AspectRatioFitter.AspectMode.HeightControlsWidth;
                    fit.aspectRatio=1;
                    elmas.localRotation=Quaternion.Euler(0,0,45);
                    var renk=zaferNisani.AddComponent<Image>();
                    renk.raycastTarget=false;
                    renk.color=Altin;
                    zaferNisani.AddComponent<Outline>().effectColor=new Color(.28f,.12f,.035f);
                }
                else zaferNisani.transform.SetParent(levha[i].transform,false);
                zaferNisani.SetActive(zaferSon==0);
                return;
            }
        }

        void ZaferKur(Transform p)
        {
            var kok=Alan(p,"Zafer Anıtı",.045f,.225f,.91f,.585f);
            zaferAlan=kok.gameObject;
            RectTransform Plaka(string ad,float x,float y,float w,float h)
            {
                var alan=Alan(kok,ad,x,y,w,h);
                var im=alan.gameObject.AddComponent<Image>();
                im.raycastTarget=false;
                im.color=new Color(.026f,.031f,.054f,.82f);
                return alan;
            }
            void Simge(Transform kart,int i,float x,float y,float w,float h)
            {
                var yer=Alan(kart,ZaferDoku[i],x,y,w,h);
                var r=Alan(yer,"Resim",0,0,1,1);
                zaferResim[i]=r.gameObject.AddComponent<RawImage>();
                zaferResim[i].raycastTarget=false;
                r.gameObject.AddComponent<AspectRatioFitter>().aspectMode=AspectRatioFitter.AspectMode.FitInParent;
            }
            var sol=Plaka("Halk puanları",0,.425f,.48f,.575f);
            Simge(sol,0,.015f,.37f,.19f,.59f);
            Simge(sol,1,.795f,.37f,.19f,.59f);
            zaferSonuc=Yazi(sol,"",.20f,.65f,.60f,.29f,30,true);
            zaferTarih=Yazi(sol,"",.19f,.37f,.62f,.26f,20);
            var bar=Alan(sol,"Kragmir",.05f,.285f,.90f,.053f);
            bar.gameObject.AddComponent<Image>().color=new Color(.79f,.22f,.13f);
            zaferCubuk=Alan(bar,"Elentha",0,0,.5f,1);
            zaferCubuk.gameObject.AddComponent<Image>().color=new Color(.24f,.55f,.93f);
            zaferSol=Yazi(sol,"",.035f,.03f,.46f,.22f,21);
            zaferSag=Yazi(sol,"",.505f,.03f,.46f,.22f,21);
            var sag=Plaka("Kahramanlar",.49f,.425f,.51f,.575f);
            Yazi(sag,"Savaşın İlk 3 Kahramanı",.035f,.735f,.93f,.24f,24,true);
            zaferBos=Yazi(sag,"Kahraman kaydı yok.",.03f,.18f,.94f,.42f,22);
            for(int i=0;i<3;i++)
            {
                float y=.49f-.228f*i;
                zaferKisi[i]=Yazi(sag,"",.035f,y,.345f,.215f,21);
                zaferKisi[i].alignment=TextAnchor.MiddleLeft;
                zaferBilgi[i]=Yazi(sag,"",.385f,y,.39f,.215f,20);
                zaferPuan[i]=Yazi(sag,"",.78f,y,.18f,.215f,21);
                zaferPuan[i].alignment=TextAnchor.MiddleRight;
                zaferPuan[i].color=Altin;
            }
            var hak=Plaka("Günlük pay",0,0,1,.397f);
            Simge(hak,2,.007f,.045f,.113f,.91f);
            zaferAd=Yazi(hak,"",.122f,.642f,.373f,.332f,25,true);
            zaferMiktar=Yazi(hak,"",.122f,.339f,.373f,.29f,22);
            zaferEtki=Yazi(hak,"",.122f,.025f,.373f,.293f,20);
            zaferAl=Tus(hak,"Ödülü al",.506f,.092f,.231f,.816f,()=>Calistir(()=>SatirSec(0)));
            Tus(hak,"Büyük Sefer",.748f,.092f,.239f,.816f,()=>Calistir(()=>SatirSec(1)));
            zaferAlan.SetActive(false);
        }

        void ZaferYaz()
        {
            var z=icerik.zafer;
            GizleSatir();
            ust.SetActive(gecmis.Count>0);
            zaferAlan.SetActive(true);
            for(int i=0;i<zaferResim.Length;i++)
                if(!zaferResim[i].texture) DokuAta(zaferResim[i],Resources.Load<Texture2D>("KorantSefer/"+ZaferDoku[i]));
            zaferSonuc.text=z.sonuc;
            zaferTarih.text=z.tarih;
            zaferSol.text=z.sol;
            zaferSag.text=z.sag;
            zaferCubuk.anchorMax=new Vector2(Mathf.Clamp01(z.oran),1);
            int adet=z.kahramanlar?.Length??0;
            zaferBos.enabled=adet==0;
            for(int i=0;i<3;i++)
            {
                var k=i<adet?z.kahramanlar[i]:null;
                zaferKisi[i].text=k?.ad??"";
                zaferBilgi[i].text=k?.bilgi??"";
                zaferPuan[i].text=k?.puan??"";
            }
            zaferAd.text=z.ad;
            zaferMiktar.text=z.miktar;
            zaferEtki.text=z.etki;
            var s=icerik.rows[0];
            zaferAl.GetComponentInChildren<Text>().text=s.etiket;
            zaferAl.GetComponent<Button>().interactable=!string.IsNullOrEmpty(s.komut);
            ZaferSaati(Simdi);
        }

        void ZaferSaati(long an)
        {
            var z=icerik.zafer;
            konu.text="Zafer Anıtı · "+icerik.sayac+" "+DonemSaati.Kalan(DonemSaati.Saniye(z.gun,an));
            dip.text=z.lutuf>an?"Zafer Lütufu etkin · "+DonemSaati.Kalan(DonemSaati.Saniye(z.lutuf,an)):icerik.ozet;
        }

        void ZaferKapat()
        {
            if(!zaferAlan || !zaferAlan.activeSelf) return;
            zaferAlan.SetActive(false);
            foreach(var im in zaferResim)
            {
                var doku=im.texture;
                im.texture=null;
                if(doku) Resources.UnloadAsset(doku);
            }
        }
    }
}
