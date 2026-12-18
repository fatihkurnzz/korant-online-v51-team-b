using System;
using System.IO;
using System.Threading.Tasks;
using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        GameObject aktarKutu;
        Text aktarBilgi,formGeriYazisi;
        WebKaydi adayKayit;

        bool AktarAcik()
        {
#if UNITY_EDITOR || UNITY_ANDROID
            return !stilAlan.activeSelf && liste!=null && liste.chars.Length==0 && !dunya.AktarimEngelli;
#else
            return false;
#endif
        }

        void AktarKur()
        {
#if UNITY_ANDROID && !UNITY_EDITOR
            BelgePerdesiKur();
#endif
            aktarKutu=Alan(tuslar.transform,"Kayıt aktarımı",0,0,1,1).gameObject;
            aktarKutu.AddComponent<Image>().color=new Color(0,0,0,.8f);
            var pano=Alan(aktarKutu.transform,"Oyun kaydı",.19f,.21f,.62f,.58f);
            pano.gameObject.AddComponent<Image>().color=new Color(.08f,.058f,.04f,.99f);
            Yazi(pano,"Kayıt yükle",.04f,.75f,.92f,.2f,34,true);
            aktarBilgi=Yazi(pano,"",.06f,.38f,.88f,.34f,26);
            Tus(pano,"Vazgeç",.07f,.085f,.39f,.27f,AktarVazgec);
            Tus(pano,"Yükle",.54f,.085f,.39f,.27f,()=>Calistir(AktarOnayla));
            aktarKutu.SetActive(false);
        }

        void AktarVazgec()
        {
            adayKayit=null;
            aktarKutu.SetActive(false);
            form.SetActive(true);
            durum.text="";
        }

        async Task KayitSec()
        {
            if(liste.chars.Length!=0 || dunya.AktarimEngelli) return;
            long istek=ekran;
            adSurumu++;
            durum.text="Bir Korant oyun kaydı seç.";
            try
            {
                using var dosya=await DosyaSec();
                if(kapandi || !dunya.Guncel(istek)) return;
                if(dosya==null) { durum.text=""; return; }
                durum.text="Karakterler ve eşyalar denetleniyor…";
                var aday=await WebKaydi.Hazirla(dosya,js,Simdi);
                if(kapandi || !dunya.Guncel(istek)) return;
                adayKayit=aday;
                durum.text="";
                form.SetActive(false);
                aktarBilgi.text=$"Web kaydı · Sürüm {aday.Surum} · {aday.KarakterSayisi} karakter\nBu cihazda yeni bir dünya açılacak. Kaynak dosya korunacak.";
                aktarKutu.SetActive(true);
            }
            catch(InvalidDataException e) { if(!kapandi && dunya.Guncel(istek)) durum.text=e.Message; }
            catch(NotSupportedException) { if(!kapandi && dunya.Guncel(istek)) durum.text="Bu kayıt sürümü desteklenmiyor."; }
            catch(Exception e) when(e is IOException || e is UnauthorizedAccessException || e is AndroidJavaException)
            {
                if(!kapandi && dunya.Guncel(istek)) durum.text="Dosya açılamadı. Lütfen kaydı yeniden seç.";
            }
        }

        async Task AktarOnayla()
        {
            if(adayKayit==null) return;
            long istek=ekran;
            var sonuc=await dunya.Aktar(istek,adayKayit);
            if(kapandi || !dunya.Guncel(istek)) return;
            adayKayit=null;
            aktarKutu.SetActive(false);
            await Listele();
            if(!kapandi) durum.text=sonuc==AktarimSonucu.Dolu
                ? "Mevcut dünya korundu. Kayıt yüklenmedi." : "Kayıt yüklendi. Karakterini seç.";
        }

        Task<Stream> DosyaSec()
        {
#if UNITY_EDITOR
            var yol=UnityEditor.EditorUtility.OpenFilePanel("Korant oyun kaydı","","json");
            return Task.FromResult<Stream>(string.IsNullOrEmpty(yol)?null:File.OpenRead(yol));
#elif UNITY_ANDROID
            return AndroidSec();
#else
            return Task.FromResult<Stream>(null);
#endif
        }

#if UNITY_ANDROID && !UNITY_EDITOR
        GameObject belgePerdesi;
        AndroidJavaObject belgeIstegi;
        bool belgeIptali;

        void BelgePerdesiKur()
        {
            // Dosya açılırken tuslar devre dışı. İptal işlemi bu grubun dışında kalır.
            var perde=Alan(alan,"Belge seçimi",0,0,1,1);
            belgePerdesi=perde.gameObject;
            belgePerdesi.AddComponent<Image>().color=new Color(.025f,.025f,.046f,.93f);
            Yazi(perde,"Kayıt dosyası bekleniyor…",.07f,.54f,.86f,.17f,31,true);
            var iptal=Alan(perde,"Vazgeç",.30f,.29f,.40f,.18f);
            var arka=iptal.gameObject.AddComponent<RawImage>();
            yenile.Add(()=>arka.texture=dugme[halk]);
            var b=iptal.gameObject.AddComponent<Button>();
            b.targetGraphic=arka;
            b.onClick.AddListener(BelgeIptal);
            Yazi(iptal,"Vazgeç",.035f,.06f,.93f,.88f,25).color=Altin;
            belgePerdesi.SetActive(false);
        }

        void BelgeIptal()
        {
            if(belgeIstegi==null || belgeIptali) return;
            belgeIptali=true;
            try { belgeIstegi.Call("vazgec"); }
            catch(AndroidJavaException) { /* İptal edilen yanıt yine kullanılmaz. */ }
        }

        async Task<Stream> AndroidSec()
        {
            using var unity=new AndroidJavaClass("com.unity3d.player.UnityPlayer");
            using var ekranEtkinligi=unity.GetStatic<AndroidJavaObject>("currentActivity");
            using var secici=new AndroidJavaClass("oyun.korant.kayit.KorantDosya");
            using var istek=secici.CallStatic<AndroidJavaObject>("sec",ekranEtkinligi,WebKaydi.BoyutSiniri);
            belgeIstegi=istek;
            belgeIptali=false;
            belgePerdesi.transform.SetAsLastSibling();
            belgePerdesi.SetActive(true);
            try
            {
                while(!kapandi && !belgeIptali)
                {
                    int kod=istek.Call<int>("durum");
                    if(kod==-2) return null;
                    if(kod==-3) throw new InvalidDataException("Oyun kaydı çok büyük.");
                    if(kod<0) throw new IOException();
                    if(kod==1)
                    {
                        var kaynak=istek.Call<sbyte[]>("al");
                        if(kaynak==null) throw new IOException();
                        var veri=new byte[kaynak.Length];
                        Buffer.BlockCopy(kaynak,0,veri,0,veri.Length);
                        return new MemoryStream(veri,false);
                    }
                    await Task.Delay(100);
                }
                return null;
            }
            finally
            {
                if(kapandi) BelgeIptal();
                belgeIstegi=null;
                if(belgePerdesi) belgePerdesi.SetActive(false);
            }
        }
#endif
    }
}
