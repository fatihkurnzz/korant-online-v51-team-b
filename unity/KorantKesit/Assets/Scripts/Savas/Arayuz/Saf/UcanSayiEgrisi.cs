// Uçan sayı eğrisi (oyun-son/js/engine3d.js:296-318 floatText/updateFloaters; jeton genel.animasyonlar_js.ucan_sayi).
// k = 1 − kalan/ömür (doğrusal, GERÇEK zaman); y = max(baş.y − yükselme·k + satır·satırPx, ekranYük·üstOran + üstPx + satır·satırPx);
// x = baş.x + dx·k; ölçek: k < tepeK iken başlangıç + eğim·k, sonra son (web'de 1,2 → 1,0 sıçrar); alfa: kalan < solma iken kalan/solma.
// Yığma: aynı noktada (uzaklık² < yığmaUzaklık²) son yığmaSn içinde doğan sayı varsa satır+1.
// Bütün uzunluklar CSS px; değerler HudJetonlari.UcanSayi ile jetondan okunur (sabit yok).
using System;

namespace Korant.Savas.Arayuz
{
    [Serializable]
    public sealed class UcanSayiAyari
    {
        public float omur;
        public float yukselme;
        public float satir;
        public float ustOran, ustPx;
        public float yatayKayma;
        public float olcekBaslangic, olcekEgim, olcekTepeK, olcekSon;
        public float solma;
        public float yigmaUzaklikKare, yigmaSn;
    }

    public static class UcanSayiEgrisi
    {
        public static float K(float kalan, UcanSayiAyari a) => a.omur <= 0f ? 1f : Clamp01(1f - kalan / a.omur);

        public static float Olcek(float k, UcanSayiAyari a) => k < a.olcekTepeK ? a.olcekBaslangic + a.olcekEgim * k : a.olcekSon;

        public static float Alfa(float kalan, UcanSayiAyari a) => kalan <= 0f ? 0f : kalan < a.solma ? kalan / a.solma : 1f;

        /// <summary>CSS px (sol üst köken) konum; basX/basY: baş izdüşümü, dx: doğuşta seçilen yatay kayma.</summary>
        public static void Konum(float basX, float basY, float dx, float k, int satir, float ekranYuk, UcanSayiAyari a, out float x, out float y)
        {
            float satirOteleme = satir * a.satir;
            x = basX + dx * k;
            y = Math.Max(basY - a.yukselme * k + satirOteleme, ekranYuk * a.ustOran + a.ustPx + satirOteleme);
        }

        /// <summary>rastgele01 ∈ [0,1) → dx ∈ [−kayma, +kayma) (web: (Math.random() − 0,5)·30).</summary>
        public static float Kayma(float rastgele01, UcanSayiAyari a) => (rastgele01 - 0.5f) * 2f * a.yatayKayma;

        /// <summary>Yığma kuralı: doğum noktaları (dünya) ve yaşları verilen etkin sayılara göre yeni sayının satırı.</summary>
        public static int Satir(float x, float y, float z, IEtkinSayilar etkinler, UcanSayiAyari a)
        {
            int satir = 0;
            for (int i = 0; i < etkinler.Sayi; i++)
            {
                etkinler.Al(i, out float ex, out float ey, out float ez, out float yas, out int es);
                if (yas > a.yigmaSn) continue;
                float dx = ex - x, dy = ey - y, dz = ez - z;
                if (dx * dx + dy * dy + dz * dz < a.yigmaUzaklikKare && es + 1 > satir) satir = es + 1;
            }

            return satir;
        }

        static float Clamp01(float v) => v < 0f ? 0f : v > 1f ? 1f : v;
    }

    /// <summary>Ayırmasız yığma sorgusu için etkin sayıların okuma arayüzü.</summary>
    public interface IEtkinSayilar
    {
        int Sayi { get; }
        void Al(int i, out float x, out float y, out float z, out float yas, out int satir);
    }
}
