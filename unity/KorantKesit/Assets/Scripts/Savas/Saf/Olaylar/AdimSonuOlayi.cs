using System.Collections.Generic;

namespace Korant.Savas
{
    /// <summary>
    /// Motor olayı DEĞİL: her advance() sonunda oynatıcının eklediği kayıt. Motorun olaysız yaptığı değişiklikleri (süresi biten
    /// durumlar, hpUp/hpDown ile azami can, son karşılığın sonu) görsel duruma taşımak için birim anlık görüntüsünü taşır.
    /// </summary>
    public sealed class AdimSonuOlayi : SavasOlayi
    {
        public AdimSonuOlayi(IReadOnlyList<BirimAnlikDurumu> birimler, int? bekleyen, string bitti) : base(OlayTuru.AdimSonu)
        {
            Birimler = birimler;
            Bekleyen = bekleyen;
            Bitti = bitti;
        }

        public IReadOnlyList<BirimAnlikDurumu> Birimler { get; }

        /// <summary>Hamlesi beklenen A birimi (pending) ya da null.</summary>
        public int? Bekleyen { get; }

        /// <summary>null (sürüyor) | "A" | "B" | "D".</summary>
        public string Bitti { get; }
    }
}
