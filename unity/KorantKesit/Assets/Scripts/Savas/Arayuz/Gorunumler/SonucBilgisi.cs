// Anlık katmanlar: duyuru bandı, açılış / bitiş / boss kartları, usta vinyeti, Oto ipucu, vinyet ve sonuç paneli.
// Süreler ve animasyonlar jetondan (HudZamanlari + keyframes); açılış kartı süresi web'deki gibi savaş hızına bölünür.
using System.Collections.Generic;

namespace Korant.Savas.Arayuz
{
    /// <summary>Sonuç paneli içeriği: SavasSonucu.Ozet motora özgü nesne olduğundan SavasArayuzu.SonucSaglayici doldurur.</summary>
    public sealed class SonucBilgisi
    {
        public bool Zafer, Berabere;
        public bool Yerel, Tekrar, Devam;
        public SavasDokumu Dokum;
        public int Yildiz = -1;
        public string Baslik, AltYazi, AkceNot, Deneyim, Ek;
        /// <summary>Son düğme (web: halk başkenti adı, "Elentha Ak Kuleleri"); null → prefab metni.</summary>
        public string SehirAdi;
        public long Akce = -1;
        public readonly List<string> Esyalar = new List<string>();
        public int[] CantaKimlikleri;

        public int CantaKimligi(int no)
        {
            if(!Yerel || !Zafer || Berabere || Dokum?.Acik==true || no<0 || no>=Esyalar.Count ||
                CantaKimlikleri?.Length!=Esyalar.Count) return 0;
            return CantaKimlikleri[no]>0?CantaKimlikleri[no]:0;
        }
    }
}
