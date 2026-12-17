using System;
using Korant.Motor;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        readonly OyunSuresi oyunSuresi=new OyunSuresi();
        bool sureYaziliyor;
        long sandikHedefi;
        Text sandikSayaci;

        void SandikSuresi(long an)
        {
            if(!sandikSayaci || sandikHedefi<=0) return;
            long sn=DonemSaati.Saniye(sandikHedefi,an);
            sandikSayaci.text=sn>0?DonemSaati.Kalan(sn):"Kontrol…";
        }

        void SureGuncelle()
        {
            if(kapandi || dunya==null || oyunSuresi.Durdu || sureYaziliyor || oyuncu<=0) return;
            // Ek savaş sahnesi yerel tuvali gizler. Mühürlü Oda kendi tuvalini kullanır.
            if(!diyar.activeSelf && !oda.activeSelf) return;
            if(mesgul && tuslar.gameObject.activeInHierarchy) return;
            long an=Simdi;
            bool sandik=defter.activeInHierarchy && bolum=="sandik";
            if(!oyunSuresi.Gerekli(oyuncu,an,sandik && sandikHedefi>0 && an>=sandikHedefi)) return;
            if(sandik)
            {
                if(!DonemBitti(an)) Calistir(()=>Getir("sandik"));
                return;
            }
            SureBildir(ekran,oyuncu,an);
        }

        async void SureBildir(long id,int pid,long an)
        {
            // Bu yazım diğer dünya işlemleriyle aynı sırada. Yanıtıyla açık menüyü değiştirme.
            sureYaziliyor=true;
            oyunSuresi.Bildirildi(pid,an);
            try
            {
                var r=await dunya.Gonder(id,pid,OyunSuresi.Komut,an,Tohum);
                if(!kapandi && dunya.Guncel(r) && !r.Tamam)
                    durum.text=r.Mesaj??"Oyun süresi kaydedilemedi.";
            }
            catch(OperationCanceledException) when(kapandi || id!=ekran) { }
            catch(Exception hata) { await DunyaHatasi(hata); }
            finally { sureYaziliyor=false; }
        }
    }
}
