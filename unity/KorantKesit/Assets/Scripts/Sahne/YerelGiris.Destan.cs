using System;
using System.Threading.Tasks;
using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        [Serializable] class Hikaye { public int resim; public string alt,ani; }
        [Serializable] class DestanSonucu { public int id; public bool battle; }
        GameObject destanAlan,aniTus,anlatiTus;
        RawImage destanResim;
        Text anlatim;
        int yukluBolum;

        void DestanKur(Transform p)
        {
            var kok=Alan(p,"Destan",.044f,.226f,.912f,.59f);
            destanAlan=kok.gameObject;
            var cerceve=Alan(kok,"Bölüm resmi",0,.02f,.445f,.96f);
            destanResim=Alan(cerceve,"Vahran",0,0,1,1).gameObject.AddComponent<RawImage>();
            destanResim.raycastTarget=false;
            var fit=destanResim.gameObject.AddComponent<AspectRatioFitter>();
            fit.aspectMode=AspectRatioFitter.AspectMode.FitInParent;
            anlatim=Yazi(kok,"",.47f,.29f,.53f,.71f,25);
            anlatim.alignment=TextAnchor.MiddleLeft;
            aniTus=Tus(kok,"Öteki anı",.47f,0,.245f,.26f,()=>
                Calistir(()=>HedefAc(icerik.rows[sayfa].hikaye.ani)));
            anlatiTus=Tus(kok,"İlerle",.735f,0,.265f,.26f,()=>Calistir(()=>SatirSec(0)));
            destanAlan.SetActive(false);
        }

        void DestanKapat()
        {
            destanAlan.SetActive(false);
            var eski=destanResim.texture;
            DokuAta(destanResim,null);
            yukluBolum=0;
            if(eski) Resources.UnloadAsset(eski);
        }

        bool DestanGoster()
        {
            var h=DefterDuzeni.Anlati(bolum) && icerik.rows.Length>0 ? icerik.rows[sayfa].hikaye : null;
            if(h==null || h.resim<1 || h.resim>8)
            {
                DestanKapat();
                return false;
            }
            var s=icerik.rows[sayfa];
            if(yukluBolum!=h.resim)
            {
                DestanKapat();
                yukluBolum=h.resim;
                DokuAta(destanResim,Resources.Load<Texture2D>("KorantDestan/"+h.resim));
            }
            GizleSatir();
            ust.SetActive(gecmis.Count>0);
            geriTus.SetActive(sayfa>0);
            sonrakiTus.SetActive(sayfa+1<icerik.rows.Length);
            anlatim.text=s.ad;
            dip.text=h.alt;
            aniTus.SetActive(!string.IsNullOrEmpty(h.ani));
            destanAlan.SetActive(true);
            anlatiTus.GetComponentInChildren<Text>(true).text=s.etiket;
            return true;
        }

        void DestanMuzigi(bool ac) => ses.Muzik(ac?"m13_hikaye_destan":
            ortam==koru[halk]?"m03_acik_dunya_kesif":halk==1?"m02_kragmir_baskent":"m01_elentha_baskent");

        void BilmeceGecmisiniSil()
        {
            while(gecmis.Count>0 && gecmis.Peek().key.StartsWith("bilmece:",StringComparison.Ordinal))
                gecmis.Pop();
        }

        async Task BulmacaBitti(string json,long an)
        {
            var sonuc=JsonUtility.FromJson<DestanSonucu>(json);
            BilmeceGecmisiniSil();
            if(gecmis.Count>0 && gecmis.Peek().key=="bolum:"+sonuc.id) gecmis.Pop();
            if(sonuc.battle)
            {
                if(await Getir("bolum:"+sonuc.id,true,int.MaxValue))
                    bildirim.text="Rünler çözüldü. Savaş hazır.";
                return;
            }
            long istek=ekran;
            var metin=await dunya.Menu(istek,kayitDurumu,"donemOdulu",an,json);
            if(kapandi || !dunya.Guncel(istek)) return;
            var odul=JsonUtility.FromJson<Ganimet>(metin).satirlar;
            if(await Getir("destanSon:"+sonuc.id,true))
                bildirim.text=odul?.Length>0?string.Join(" · ",odul):"Bu bölümün ödülünü daha önce aldın.";
        }
    }
}
