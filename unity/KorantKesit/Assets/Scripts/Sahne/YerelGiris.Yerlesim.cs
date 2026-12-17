using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        readonly YerlesimAyarlari yerlesim=new YerlesimAyarlari();
        GameObject yerlesimIcerik;
        RawImage kentOrnegi;
        readonly RawImage[] ornekSerit=new RawImage[6], ornekSimge=new RawImage[6];
        Text ornekDurum;

        void YerlesimKur(RectTransform panelKoku)
        {
            var p=Alan(panelKoku,"Şehir yerleşimi",0,0,1,1);
            yerlesimIcerik=p.gameObject;
            void Secenek(string ad,float x,float y,float w,System.Action sec,System.Func<bool> secili)
            {
                var tus=Tus(p,ad,x,y,w,.16f,()=>
                {
                    if(secili()) return;
                    sec();
                    YerlesimKaydet();
                },secili);
                var isaret=Alan(tus.transform,"Seçili",.28f,.105f,.44f,.045f).gameObject.AddComponent<Image>();
                isaret.color=Altin;
                isaret.raycastTarget=false;
                yenile.Add(()=>isaret.enabled=secili());
            }
            Yazi(p,"Tek elle oynama",.051f,.67f,.429f,.12f,26,true);
            void Yon(string ad,float x,MenuYonu yon) =>
                Secenek(ad,x,.50f,.135f,()=>yerlesim.YonSec(yon),()=>yerlesim.Yon==yon);
            Yon("Sola",.051f,MenuYonu.Sol);
            Yon("Orta",.198f,MenuYonu.Orta);
            Yon("Sağa",.345f,MenuYonu.Sag);

            Yazi(p,"Sohbet şeridi",.051f,.376f,.429f,.12f,26,true);
            Secenek("Göster",.051f,.207f,.208f,()=>yerlesim.SohbetGizle(false),()=>!yerlesim.SohbetGizli);
            Secenek("Gizle",.272f,.207f,.208f,()=>yerlesim.SohbetGizle(true),()=>yerlesim.SohbetGizli);
            Tus(p,"Varsayılanlar",.051f,.023f,.295f,.16f,()=>{ yerlesim.Sifirla(); YerlesimKaydet(); });
            Yazi(p,"Bu cihazda saklanır.",.36f,.023f,.335f,.16f,20);

            RawImage Resim(RectTransform r)
            {
                var im=r.gameObject.AddComponent<RawImage>();
                im.raycastTarget=false;
                return im;
            }
            var cerceve=Alan(p,"Önizleme",.516f,.426f,.429f,.371f);
            kentOrnegi=Resim(Alan(cerceve,"Şehir",0,0,1,1));
            var oran=kentOrnegi.gameObject.AddComponent<AspectRatioFitter>();
            oran.aspectMode=AspectRatioFitter.AspectMode.FitInParent;
            for(int i=0;i<ornekSerit.Length;i++)
                ornekSerit[i]=Resim(Alan(kentOrnegi.transform,"Şerit",0,0,1,1));
            for(int i=0;i<ornekSimge.Length;i++)
            {
                var simge=Resim(Alan(ornekSerit[4].transform,"Kısayol",(i+.075f)/6,.215f,.85f/6,.57f));
                simge.texture=diyarSimgeleri;
                ornekSimge[i]=simge;
            }
            ornekDurum=Yazi(p,"",.516f,.316f,.429f,.11f,22);
            Yazi(p,"Şehir adına dokunarak Topluluk ve Posta’ya ulaşabilirsin.",.516f,.196f,.429f,.12f,20);
            yerlesimIcerik.SetActive(false);
        }

        void YerlesimYaz()
        {
            bool sol=yerlesim.Yon==MenuYonu.Sol;
            ornekDurum.text=(sol?"Savaş solda":"Savaş sağda")+" · "+
                (yerlesim.SohbetGizli?"Sohbet gizli":sol?"Sohbet sağda":"Sohbet solda");
            var doku=sehir[halk];
            kentOrnegi.texture=doku;
            float oran=Mathf.Max(1,guvenli.width)/Mathf.Max(1,guvenli.height);
            kentOrnegi.GetComponent<AspectRatioFitter>().aspectRatio=oran;
            float fark=oran*doku.height/doku.width;
            float w=Mathf.Min(1,fark),h=Mathf.Min(1,1/fark);
            kentOrnegi.uvRect=new Rect((1-w)*.5f,(1-h)*.5f,w,h);
            var s=yerlesim.Serit(guvenli.width,guvenli.height);
            for(int i=0;i<ornekSerit.Length;i++)
            {
                var im=ornekSerit[i];
                var a=s.Alan(i);
                im.enabled=a.w>0;
                im.texture=sehirParcalari[2*i+halk];
                im.rectTransform.anchorMin=new Vector2(a.x,a.y);
                im.rectTransform.anchorMax=new Vector2(a.x+a.w,a.y+a.h);
            }
            for(int i=0;i<ornekSimge.Length;i++) ornekSimge[i].uvRect=DiyarSimgeAlani(i);
        }

        void YerlesimKaydet()
        {
            yerlesim.Yaz(PlayerPrefs.SetInt);
            PlayerPrefs.Save();
            YerlesimYaz();
            foreach(var f in yenile) f();
            if(harita && harita.activeInHierarchy && ortam) HaritaCiz();
        }
    }
}
