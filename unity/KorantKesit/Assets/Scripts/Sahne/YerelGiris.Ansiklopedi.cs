using System;
using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        [Serializable] sealed class KitapArama { public string ara=""; }
        readonly KitapArama kitapAra=new KitapArama();
        GameObject kitapAlan;
        RawImage kitapResim;
        ScrollRect kitapKaydir;
        Text kitapMetni;
        readonly GameObject[] kitapDugme=new GameObject[4];

        void KitapKur(Transform p)
        {
            var kok=Alan(p,"Ansiklopedi",.055f,.22f,.89f,.59f);
            kitapAlan=kok.gameObject;
            var kapak=Alan(kok,"Kayıt",0,.011f,.30f,.978f);
            kapak.gameObject.AddComponent<Image>().color=new Color(.045f,.03f,.02f,.62f);
            kapak.gameObject.AddComponent<Outline>().effectColor=new Color(.76f,.57f,.29f,.8f);
            var cizim=Alan(kapak,"Görsel",.05f,.05f,.90f,.90f);
            kitapResim=Alan(cizim,"Resim",0,0,1,1).gameObject.AddComponent<RawImage>();
            kitapResim.gameObject.AddComponent<AspectRatioFitter>().aspectMode=AspectRatioFitter.AspectMode.FitInParent;
            kitapResim.raycastTarget=false;
            var panel=Alan(kok,"Kayıt metni",.325f,0,.675f,.71f);
            kitapKaydir=KaydirilanMetin(panel,0,1,out kitapMetni);
            for(int i=0;i<2;i++)
            {
                int n=i;
                kitapDugme[i]=Tus(kok,i==0?"Özellikler":"Kaynaklar",.325f+i*.345f,.74f,.33f,.255f,()=>KitapSekmesi(n));
                kitapDugme[i+2]=Tus(kok,"Git",.345f+i*.34f,-.311f,.315f,.255f,
                    ()=>Calistir(()=>HedefAc(icerik.rows[n+2].hedef)));
            }
            kitapAlan.SetActive(false);
        }

        void KitapKapat()
        {
            if(!kitapAlan || !kitapAlan.activeSelf) return;
            kitapKaydir.StopMovement();
            kitapMetni.text="";
            DokuAta(kitapResim,null);
            kitapAlan.SetActive(false);
        }

        void KitapSekmesi(int n)
        {
            var satir=icerik.rows[n];
            TercihGoster(kitapDugme[0],"Özellikler",n==0,true);
            TercihGoster(kitapDugme[1],icerik.rows[1].ad,n==1,true);
            kitapKaydir.StopMovement();
            kitapMetni.text=satir.metin;
            kitapMetni.rectTransform.anchoredPosition=Vector2.zero;
        }

        bool KitapGoster()
        {
            if(!Ansiklopedi.Kartlar(bolum) || icerik.rows.Length<2 ||
                string.IsNullOrEmpty(icerik.rows[0].metin) || string.IsNullOrEmpty(icerik.rows[1].metin)) return false;
            var ilk=icerik.rows[0];
            GizleSatir();
            kitapAlan.SetActive(true);
            Texture2D resim;
            if(!string.IsNullOrEmpty(ilk.ikon))
            {
                resim=Resources.Load<Texture2D>("KorantEsya/"+ilk.ikon);
                if(resim) portreDokulari.Add(resim);
            }
            else resim=PortreYukle(ilk.yuz);
            DokuAta(kitapResim,resim);
            for(int i=2;i<4;i++)
            {
                bool varMi=icerik.rows.Length>i && !string.IsNullOrEmpty(icerik.rows[i].hedef);
                kitapDugme[i].SetActive(varMi);
                if(varMi) kitapDugme[i].GetComponentInChildren<Text>(true).text=icerik.rows[i].ad;
            }
            dip.text=icerik.rows.Length>2?"":"Metni kaydırarak okuyabilirsin.";
            KitapSekmesi(0);
            return true;
        }
    }
}
