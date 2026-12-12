// Kalite kademesi: açılışta cihazın RAM'i ve GPU'suna göre Dusuk / Orta / Yuksek seçer (QualitySettings seviyesi;
// her seviyenin kendi URP asset'i var, bkz. Editor/ProjeStandartlari.cs). Oyuncu seçimi PlayerPrefs'te saklanır.
using System;
using UnityEngine;

namespace Korant.Sahne
{
    public enum KaliteKademesi { Dusuk = 0, Orta = 1, Yuksek = 2 }

    public static class KaliteYonetici
    {
        /// <summary>QualitySettings seviye adları (Editor betiği de bunları kullanır).</summary>
        public static readonly string[] KademeAdlari = { "Dusuk", "Orta", "Yuksek" };

        const string TercihAnahtari = "Korant.KaliteKademesi"; // -1 / yok: otomatik
        const int HedefKareHizi = 60;

        // GPU adında geçerse "zayıf" sayılan aileler (bir kademe düşürür). Mali-G52 sınıfı = rehberdeki düşük test cihazı.
        static readonly string[] ZayifGpular =
        {
            "Mali-4", "Mali-T", "Mali-G31", "Mali-G51", "Mali-G52", "Mali-G57",
            "Adreno (TM) 3", "Adreno (TM) 4", "Adreno (TM) 5", "Adreno (TM) 610", "Adreno (TM) 612", "Adreno (TM) 613",
            "PowerVR", "IMG BXM",
        };

        public static KaliteKademesi Kademe { get; private set; } = KaliteKademesi.Orta;
        public static bool Uygulandi { get; private set; }

        /// <summary>Kademe değişince (kamera son işlemleri vb. güncellensin).</summary>
        public static event Action<KaliteKademesi> Degisti;

        /// <summary>Son işlemler (bloom) yalnız Orta ve Yuksek'te.</summary>
        public static bool SonIslemAcik => Kademe != KaliteKademesi.Dusuk;

        /// <summary>Açılışta (KesitBaslatici, ilk sahneden önce): kare hızı + kademe seçimi.</summary>
        public static void Baslat()
        {
            Application.targetFrameRate = HedefKareHizi;
            QualitySettings.vSyncCount = 0; // masaüstü/Editor'de targetFrameRate geçerli olsun (mobilde zaten yok sayılır)

            int tercih = PlayerPrefs.GetInt(TercihAnahtari, -1);
            KaliteKademesi k;
            string neden;
            if (tercih >= 0 && tercih <= 2) { k = (KaliteKademesi)tercih; neden = "oyuncu tercihi"; }
#if UNITY_EDITOR
            // Editor'de geliştiricinin Quality Settings'te seçtiği seviyeye dokunma (kademeleri elle denemek için)
            else { k = MevcutKademe(); neden = "Editor'deki Quality seviyesi"; }
#else
            else { k = CihazKademesi(); neden = "otomatik"; }
#endif
            Uygula(k, false);
            Debug.Log("[Kalite] Kademe: " + k + " (" + neden + ") · RAM " + SystemInfo.systemMemorySize + " MB · GPU " + SystemInfo.graphicsDeviceName);
        }

        /// <summary>Oyuncu ayarlarından kademe seçimi. kaydet=true ise sonraki açılışlarda da kullanılır.</summary>
        public static void Sec(KaliteKademesi k, bool kaydet = true)
        {
            if (kaydet) { PlayerPrefs.SetInt(TercihAnahtari, (int)k); PlayerPrefs.Save(); }
            Uygula(k, true);
        }

        /// <summary>Oyuncu tercihini sil, cihaza göre otomatik seçime dön.</summary>
        public static void OtomatigeDon()
        {
            PlayerPrefs.DeleteKey(TercihAnahtari);
            PlayerPrefs.Save();
            Uygula(CihazKademesi(), true);
        }

        /// <summary>RAM: ≤3 GB Dusuk, ≤6 GB Orta, üstü Yuksek; zayıf/eski GPU bir kademe düşürür.</summary>
        public static KaliteKademesi CihazKademesi()
        {
            int ramMb = SystemInfo.systemMemorySize; // işletim sistemi biraz eksik bildirir (4 GB → ~3600 MB)
            var k = ramMb <= 3 * 1024 ? KaliteKademesi.Dusuk
                  : ramMb <= 6 * 1024 ? KaliteKademesi.Orta
                  : KaliteKademesi.Yuksek;
            if (k > KaliteKademesi.Dusuk && ZayifGpu()) k = k - 1;
            return k;
        }

        static bool ZayifGpu()
        {
            // OpenGL ES 3.0 düzeyi (compute yok / shader model 4.5 altı) her zaman zayıf
            if (!SystemInfo.supportsComputeShaders || SystemInfo.graphicsShaderLevel < 45) return true;
            var ad = SystemInfo.graphicsDeviceName ?? "";
            foreach (var z in ZayifGpular)
                if (ad.IndexOf(z, StringComparison.OrdinalIgnoreCase) >= 0) return true;
            return false;
        }

        static KaliteKademesi MevcutKademe()
        {
            var ad = QualitySettings.names.Length > 0 ? QualitySettings.names[QualitySettings.GetQualityLevel()] : "";
            for (int i = 0; i < KademeAdlari.Length; i++)
                if (ad == KademeAdlari[i]) return (KaliteKademesi)i;
            return KaliteKademesi.Orta;
        }

        static void Uygula(KaliteKademesi k, bool bildir)
        {
            int seviye = SeviyeIndeksi(k);
            if (seviye >= 0 && seviye != QualitySettings.GetQualityLevel())
                QualitySettings.SetQualityLevel(seviye, true);
            else if (seviye < 0)
                Debug.LogWarning("[Kalite] '" + KademeAdlari[(int)k] + "' adlı Quality seviyesi yok; Korant > Proje standartlarını uygula çalıştırılmalı.");
            Kademe = k;
            Uygulandi = true;
            if (bildir) Degisti?.Invoke(k);
        }

        /// <summary>Kademenin QualitySettings dizini: önce ada göre, yoksa 3 seviyeli projede sıraya göre.</summary>
        static int SeviyeIndeksi(KaliteKademesi k)
        {
            var adlar = QualitySettings.names;
            for (int i = 0; i < adlar.Length; i++)
                if (adlar[i] == KademeAdlari[(int)k]) return i;
            return adlar.Length == KademeAdlari.Length ? (int)k : -1;
        }
    }
}
