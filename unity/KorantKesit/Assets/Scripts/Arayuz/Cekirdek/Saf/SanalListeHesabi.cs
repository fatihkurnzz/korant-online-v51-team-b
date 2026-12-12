// Sanal listenin saf geometrisi (UnityEngine'siz, test edilebilir). "Ana eksen" kaydırma yönüdür (dikey listede y), "çapraz eksen"
// ona diktir. Izgara: ana eksendeki her dizi (satır) çapraz eksende "capraz" kadar öğe taşır; düz listede capraz = 1.
// Bütün hücreler aynı boydadır (değişken satır yüksekliği desteklenmez: hesap O(1) kalsın diye).
using System;

namespace Korant.Arayuz
{
    public static class SanalListeHesabi
    {
        public static int SatirSayisi(int ogeSayisi, int capraz)
        {
            if (ogeSayisi <= 0) return 0;
            if (capraz < 1) capraz = 1;
            return (ogeSayisi + capraz - 1) / capraz;
        }

        /// <summary>İçeriğin ana eksendeki toplam boyu (dolgular dahil, son satırdan sonra aralık yok).</summary>
        public static float IcerikBoyu(int ogeSayisi, int capraz, float hucreBoyu, float aralik, float dolguBas, float dolguSon)
        {
            int satir = SatirSayisi(ogeSayisi, capraz);
            if (satir == 0) return dolguBas + dolguSon;
            return dolguBas + satir * hucreBoyu + (satir - 1) * aralik + dolguSon;
        }

        /// <summary>Kaydırma konumunda (içeriğin başından görünüm başına uzaklık) görünen öğe aralığı.</summary>
        /// <param name="ekSatir">Görünen satırların iki yanına eklenen tampon satır sayısı (hızlı kaydırmada boş kenar görünmesin).</param>
        public static GorunurAralik Hesapla(float kayma, float gorunumBoyu, int ogeSayisi, int capraz, float hucreBoyu, float aralik, float dolguBas, int ekSatir = 0)
        {
            if (ogeSayisi <= 0 || gorunumBoyu <= 0 || hucreBoyu <= 0) return GorunurAralik.Bos;
            if (capraz < 1) capraz = 1;
            if (aralik < 0) aralik = 0;
            if (ekSatir < 0) ekSatir = 0;
            float adim = hucreBoyu + aralik;
            int satirSayisi = SatirSayisi(ogeSayisi, capraz);

            // r. satır [dolguBas + r·adim, dolguBas + r·adim + hucreBoyu] aralığını kaplar; görünüm [kayma, kayma + gorunumBoyu].
            int ilk = (int)Math.Floor((kayma - dolguBas - hucreBoyu) / adim) + 1;
            int son = (int)Math.Ceiling((kayma + gorunumBoyu - dolguBas) / adim) - 1;
            ilk -= ekSatir;
            son += ekSatir;
            if (ilk < 0) ilk = 0;
            if (son > satirSayisi - 1) son = satirSayisi - 1;
            if (son < ilk) return GorunurAralik.Bos;
            int ilkOge = ilk * capraz;
            int sonOge = Math.Min(ogeSayisi, (son + 1) * capraz);
            return new GorunurAralik(ilkOge, sonOge);
        }

        /// <summary>Öğenin ana eksendeki başlangıç konumu (içeriğin başından).</summary>
        public static float AnaKonum(int indeks, int capraz, float hucreBoyu, float aralik, float dolguBas)
        {
            if (capraz < 1) capraz = 1;
            return dolguBas + (indeks / capraz) * (hucreBoyu + aralik);
        }

        public static int CaprazIndeks(int indeks, int capraz) => capraz <= 1 ? 0 : indeks % capraz;

        /// <summary>Öğenin çapraz eksendeki başlangıç konumu.</summary>
        public static float CaprazKonum(int indeks, int capraz, float hucreCaprazBoyu, float caprazAralik, float caprazDolguBas)
        {
            return caprazDolguBas + CaprazIndeks(indeks, capraz) * (hucreCaprazBoyu + caprazAralik);
        }

        /// <summary>Çapraz eksene sığan hücre sayısı (en az 1).</summary>
        public static int OtomatikCapraz(float caprazGorunumBoyu, float hucreCaprazBoyu, float caprazAralik, float dolguBas, float dolguSon)
        {
            if (hucreCaprazBoyu <= 0) return 1;
            float kullanilir = caprazGorunumBoyu - dolguBas - dolguSon;
            int n = (int)Math.Floor((kullanilir + caprazAralik) / (hucreCaprazBoyu + caprazAralik) + 1e-4);
            return n < 1 ? 1 : n;
        }

        /// <summary>Öğeyi görünümün başına getiren kaydırma (içerik sınırları içinde).</summary>
        public static float IndekseKayma(int indeks, int ogeSayisi, int capraz, float hucreBoyu, float aralik, float dolguBas, float dolguSon, float gorunumBoyu)
        {
            if (ogeSayisi <= 0) return 0;
            if (indeks < 0) indeks = 0;
            if (indeks >= ogeSayisi) indeks = ogeSayisi - 1;
            float azami = IcerikBoyu(ogeSayisi, capraz, hucreBoyu, aralik, dolguBas, dolguSon) - gorunumBoyu;
            if (azami < 0) azami = 0;
            if (capraz < 1) capraz = 1;
            float k = indeks < capraz ? 0f : AnaKonum(indeks, capraz, hucreBoyu, aralik, dolguBas); // ilk satırda baş dolgusu da görünsün
            return k > azami ? azami : k;
        }
    }
}
