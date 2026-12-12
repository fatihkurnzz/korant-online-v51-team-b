using System;
using System.Collections.Generic;

namespace Korant.Savas
{
    /// <summary>
    /// IZamanlamaSaglayici'nın veri tabanlı uygulaması: birim başına animasyon süreleri (sahnede BirimGorunumu'nun AnimasyonSeti'nden)
    /// ve saldırı tarzı. Kaydı olmayan birim yer tutucu sürelerini kullanır. OzelSunum: beceri başına sunum verisi (ileride
    /// beceri ScriptableObject'leri) — null dönerse varsayılan sunum.
    /// </summary>
    public sealed class BirimZamanlamasi : IZamanlamaSaglayici
    {
        sealed class Kayit
        {
            public AnimasyonZamani[] Zamanlar;
            public SaldiriTarzi Tarz;
            public string IlkBeceri;
        }

        readonly Dictionary<int, Kayit> _birimler = new Dictionary<int, Kayit>();

        public Func<int, string, HamleNiteligi, BeceriSunumu?> OzelSunum { get; set; }

        /// <summary>zamanlar: AnimasyonAdlari.Sayi uzunlukta (null: yer tutucu). ilkBeceri: birimin temel saldırısı (skills[0]).</summary>
        public void Ata(int birimId, AnimasyonZamani[] zamanlar, SaldiriTarzi tarz, string ilkBeceri)
        {
            if (zamanlar != null && zamanlar.Length != AnimasyonAdlari.Sayi) throw new ArgumentException("zamanlar uzunluğu " + AnimasyonAdlari.Sayi + " olmalı");
            _birimler[birimId] = new Kayit { Zamanlar = zamanlar, Tarz = tarz, IlkBeceri = ilkBeceri };
        }

        public void Sil(int birimId) => _birimler.Remove(birimId);

        public AnimasyonZamani Animasyon(int birimId, AnimasyonAdi ad) =>
            _birimler.TryGetValue(birimId, out var k) && k.Zamanlar != null ? k.Zamanlar[(int)ad] : YerTutucuSureleri.Al(ad);

        public BeceriSunumu Sunum(int birimId, string beceriId, in HamleNiteligi nitelik)
        {
            var ozel = OzelSunum?.Invoke(birimId, beceriId, nitelik);
            if (ozel.HasValue) return ozel.Value;
            _birimler.TryGetValue(birimId, out var k);
            var tarz = k != null ? k.Tarz : SaldiriTarzi.YakinDovus;
            bool temel = k != null && k.IlkBeceri != null && k.IlkBeceri == beceriId;
            return VarsayilanBeceriSunumu.Sec(tarz, temel, nitelik);
        }
    }
}
