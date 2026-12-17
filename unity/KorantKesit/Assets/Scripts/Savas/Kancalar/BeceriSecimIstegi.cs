using System.Collections.Generic;
using Korant.Motor;

namespace Korant.Savas
{
    /// <summary>
    /// Oyuncu sırası geldiğinde arayüze verilen yasal seçenekler (motorun usable/targetsFor/canDrink sonuçları; arka iş parçacığında
    /// bir kez hesaplanır). Arayüz kural hesaplamaz: yalnız bu listeden seçtirir.
    /// </summary>
    public sealed class BeceriSecimIstegi
    {
        public BeceriSecimIstegi(int birimId, IReadOnlyList<BeceriSecenegi> beceriler, IReadOnlyList<IReadOnlyList<int>> hedefler, bool iksirCan, bool iksirMana, int canAdet=0, int manaAdet=0)
        {
            BirimId = birimId;
            Beceriler = beceriler;
            Hedefler = hedefler;
            CanAdet=canAdet;
            ManaAdet=manaAdet;
            IksirCan = iksirCan;
            IksirMana = iksirMana;
        }

        /// <summary>Hamlesi beklenen A birimi.</summary>
        public int BirimId { get; }

        /// <summary>Birimin bütün becerileri (Kullanilabilir: şu an seçilebilir mi; Bekleme, MpBedeli, HedefTuru).</summary>
        public IReadOnlyList<BeceriSecenegi> Beceriler { get; }

        /// <summary>Beceriler ile aynı sırada yasal hedef kimlikleri. Boş: hedef gerekmiyor (HedefId 0) ya da kullanılamaz.</summary>
        public IReadOnlyList<IReadOnlyList<int>> Hedefler { get; }

        public int CanAdet { get; }
        public int ManaAdet { get; }
        public bool IksirCan { get; }
        public bool IksirMana { get; }
    }
}
