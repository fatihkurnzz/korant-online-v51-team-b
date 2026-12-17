using System;
using System.Threading.Tasks;
using UnityEngine;
#if UNITY_ANDROID && !UNITY_EDITOR
using UnityEngine.Android;
#endif

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        // Karakterin kayıt tercihi bu kuruluma otomatik izin vermez.
        string CihazAnahtari => "korant.cihaz.izin."+oyuncu;
        bool cihazEtkin,cihazMesgul;
        string cihazKaydi,sonPlan;
        long cihazSurumu;
        int cihazDilimi;
        double cihazBak;

#if UNITY_ANDROID && !UNITY_EDITOR
        const string BildirimIzni="android.permission.POST_NOTIFICATIONS";

        static bool AndroidUyari(string plan=null)
        {
            try
            {
                using var unity=new AndroidJavaClass("com.unity3d.player.UnityPlayer");
                using var host=unity.GetStatic<AndroidJavaObject>("currentActivity");
                using var api=new AndroidJavaClass("oyun.korant.uyari.KorantUyari");
                return plan==null?api.CallStatic<bool>("izin",host):api.CallStatic<bool>("uygula",host,plan);
            }
            catch(Exception hata)
            {
                Debug.LogWarning("Cihaz bildirimlerine erişilemedi · "+hata.GetType().Name);
                return false;
            }
        }

        async Task<bool> IzinIste()
        {
            if(AndroidUyari()) return true;
            using var surum=new AndroidJavaClass("android.os.Build$VERSION");
            if(surum.GetStatic<int>("SDK_INT")<33 || Permission.HasUserAuthorizedPermission(BildirimIzni)) return false;
            var bekle=new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
            var yanit=new PermissionCallbacks();
            yanit.PermissionGranted+=_=>bekle.TrySetResult(true);
            yanit.PermissionDenied+=_=>bekle.TrySetResult(false);
            Permission.RequestUserPermission(BildirimIzni,yanit);
            // Sistemin izin penceresi yanıtsız kapanırsa oyun sonsuza kadar beklemesin.
            var sonuc=await Task.WhenAny(bekle.Task,Task.Delay(90000));
            return sonuc==bekle.Task && await bekle.Task && AndroidUyari();
        }

        string CihazBilgisi() => "{\"android\":true,\"etkin\":"+(cihazEtkin?"true":"false")+
            ",\"izin\":"+(AndroidUyari()?"true":"false")+"}";
#else
        static bool AndroidUyari(string plan=null)=>false;
        static Task<bool> IzinIste()=>Task.FromResult(false);
        string CihazBilgisi()=>"{}";
#endif

        void CihazAyril()
        {
            cihazEtkin=false;
            CihazSifirla();
            AndroidUyari("");
        }

        void CihazSifirla()
        {
            cihazSurumu++;
            cihazMesgul=false;
            cihazKaydi=sonPlan=null;
            cihazBak=0;
        }

        void CihazGir()
        {
            CihazSifirla();
            cihazEtkin=PlayerPrefs.GetInt(CihazAnahtari,0)==1;
        }

        async Task CihazTercihi(bool ac)
        {
            long istek=ekran;
            if(ac)
            {
                bool izin;
                try { izin=await IzinIste(); }
                catch(Exception) { izin=false; }
                if(kapandi || !dunya.Guncel(istek)) return;
                if(!izin)
                {
                    await Getir("cihazBildirim",true);
                    bildirim.text="Bildirim izni kapalı. Android ayarlarını kontrol et.";
                    return;
                }
            }
            else
            {
                CihazAyril();
                PlayerPrefs.SetInt(CihazAnahtari,0);
                PlayerPrefs.Save();
            }
            var sonuc=await dunya.Gonder(istek,oyuncu,
                "{\"type\":\"notif.set\",\"cat\":\"device\",\"on\":"+(ac?"true":"false")+"}",Simdi,Tohum);
            if(!Basarili(sonuc)) return;
            kayitDurumu=sonuc.DurumJson;
            if(ac)
            {
                PlayerPrefs.SetInt(CihazAnahtari,1);
                PlayerPrefs.Save();
            }
            CihazGir();
            bool tamam=!ac || await CihazPlanla();
            if(kapandi || !dunya.Guncel(istek)) return;
            await Getir("cihazBildirim",true);
            if(!tamam) bildirim.text="Bildirim planı kurulamadı. Android ayarlarını kontrol et.";
        }

        void CihazGuncelle()
        {
            if(!cihazEtkin || cihazMesgul || mesgul || kapandi || YerelSes.An<cihazBak) return;
            cihazBak=YerelSes.An+1;
            if(!ReferenceEquals(kayitDurumu,cihazKaydi) || cihazDilimi!=(int)DateTimeOffset.Now.Offset.TotalMinutes)
                _=CihazPlanla();
        }

        async Task<bool> CihazPlanla()
        {
            string kayit=kayitDurumu;
            long istek=ekran,surum=cihazSurumu;
            if(!cihazEtkin || kapandi || string.IsNullOrEmpty(kayit)) return false;
            int tz=(int)DateTimeOffset.Now.Offset.TotalMinutes;
            cihazMesgul=true;
            try
            {
                var plan=await dunya.Menu(istek,kayit,"cihazPlan",Simdi,
                    "{\"tz\":"+tz.ToString(System.Globalization.CultureInfo.InvariantCulture)+"}");
                if(kapandi || !dunya.Guncel(istek) || surum!=cihazSurumu ||
                    !ReferenceEquals(kayit,kayitDurumu)) return false;
                cihazKaydi=kayit;
                cihazDilimi=tz;
                if(plan==sonPlan) return !string.IsNullOrEmpty(plan);
                bool tamam=AndroidUyari(plan);
                sonPlan=tamam?plan:null;
                return tamam && !string.IsNullOrEmpty(plan);
            }
            catch(OperationCanceledException) { return false; }
            catch(Exception hata)
            {
                Debug.LogWarning("Cihaz bildirim planı alınamadı · "+hata.GetType().Name);
                cihazBak=YerelSes.An+30;
                return false;
            }
            finally { if(surum==cihazSurumu) cihazMesgul=false; }
        }
    }
}
