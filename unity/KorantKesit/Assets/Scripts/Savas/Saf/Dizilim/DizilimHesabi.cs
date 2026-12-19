// Oyuncu tarafı 1–5, düşman tarafı 1–6 (+ boss) yuva konumları. Saf hesap; sahne Vector3'e çevirir.
// Sıra: ön sırada en çok OnSiraKapasitesi birim; fazlası arka sırada, ön sıradaki boşlukların arasına kaydırılır.
// Boss'lar ayrı hesaplanır: merkezde, ön sıranın gerisinde (birden çoksa yan yana).
using System;

namespace Korant.Savas
{
    public static class DizilimHesabi
    {
        /// <summary>sira: o taraftaki boss olmayan birimler arasındaki sıra (0'dan); adet: boss olmayanların sayısı.</summary>
        public static DizilimKonumu Yuva(char taraf, int sira, int adet, DizilimAyarlari a)
        {
            if (a == null) throw new ArgumentNullException(nameof(a));
            if (taraf == 'N') return new DizilimKonumu(0f, a.AnitZ, 180f);
            float yon = taraf == 'A' ? 1f : -1f; // A +X'e bakar
            int on = Math.Max(1, a.OnSiraKapasitesi);
            adet = Math.Max(1, adet);
            sira = Math.Max(0, Math.Min(sira, adet - 1));
            // Yüksek çapraz kamerada 3+1 grubunun arkadaki tek birimi
            // öndeki orta birimle örtüşüyor. Sıra ve hedef kimlikleri değişmez.
            if (taraf == 'B' && on == 3 && adet == 4) on = 4;
            int onAdet = Math.Min(adet, on);
            float x, z;
            if (sira < onAdet)
            {
                z = (sira - (onAdet - 1) * 0.5f) * a.YanAralik;
                x = -yon * a.CepheMesafesi;
            }
            else
            {
                int arkaAdet = adet - onAdet, i = sira - onAdet;
                z = (i - (arkaAdet - 1) * 0.5f) * a.YanAralik;
                if (arkaAdet % 2 == onAdet % 2) z += a.YanAralik * 0.5f; // ön sıradakilerin tam arkasına değil, arasına
                x = -yon * (a.CepheMesafesi + a.ArkaSiraGeriligi);
            }
            return new DizilimKonumu(x, z, taraf == 'A' ? 90f : -90f);
        }

        /// <summary>bossSira: bosslar arasındaki sıra; bossAdet: o taraftaki boss sayısı.</summary>
        public static DizilimKonumu Boss(char taraf, int bossSira, int bossAdet, DizilimAyarlari a)
        {
            if (a == null) throw new ArgumentNullException(nameof(a));
            float yon = taraf == 'A' ? 1f : -1f;
            bossAdet = Math.Max(1, bossAdet);
            float z = (bossSira - (bossAdet - 1) * 0.5f) * a.YanAralik * 1.6f;
            float x = -yon * (a.CepheMesafesi + a.BossGeriligi);
            return new DizilimKonumu(x, z, taraf == 'A' ? 90f : -90f);
        }

        /// <summary>Dalga girişinin başladığı nokta (yuvanın GirisMesafesi gerisi, taraf dışına doğru).</summary>
        public static DizilimKonumu Giris(char taraf, DizilimKonumu yuva, DizilimAyarlari a)
        {
            if (taraf == 'N') return new DizilimKonumu(yuva.X, yuva.Z + a.GirisMesafesi * 0.5f, yuva.Yon);
            float yon = taraf == 'A' ? 1f : -1f;
            return new DizilimKonumu(yuva.X - yon * a.GirisMesafesi, yuva.Z, yuva.Yon);
        }
    }
}
