using System;
using System.Collections.Generic;
using Korant.Motor;

namespace Korant.Savas
{
    /// <summary>Arka iş parçacığında hesaplanıp ana iş parçacığına kuyrukla gelen bir advance() sonucu (salt okunur).</summary>
    public sealed class AdimPaketi
    {
        /// <summary>0: ilk (seçimsiz) çağrı.</summary>
        public int AdimNo { get; internal set; }

        public AdimSonucu Sonuc { get; internal set; }

        /// <summary>Tipli olaylar (motor sırası) + sonda AdimSonuOlayi.</summary>
        public List<SavasOlayi> Olaylar { get; internal set; }

        public IReadOnlyList<BirimAnlikDurumu> Birimler { get; internal set; }

        /// <summary>Bekleyen oyuncu birimi varsa seçenekleri; yoksa null.</summary>
        public BeceriSecimIstegi Secim { get; internal set; }

        /// <summary>Savaş bittiyse battle.summary().</summary>
        public object Ozet { get; internal set; }

        /// <summary>Geçersiz seçim: motorun BattleError kodu (durum değişmedi; yeniden sor).</summary>
        public string HataKodu { get; internal set; }

        /// <summary>Beklenmeyen hata (motor yüklenemedi vb.).</summary>
        public Exception Istisna { get; internal set; }

        /// <summary>Ayrıştırıcının katı olmayan kipteki uyarıları (bilinmeyen tür/alan).</summary>
        public List<string> Uyarilar { get; internal set; }

        /// <summary>Motor çağrısının süresi (ölçüm için).</summary>
        public double MotorMs { get; internal set; }

        /// <summary>Bu paketi üreten istek (OtoSecim'de motorun seçtiği hamle).</summary>
        public OyuncuSecimi Secilen { get; internal set; }

        public bool Basarili => HataKodu == null && Istisna == null;
    }
}
