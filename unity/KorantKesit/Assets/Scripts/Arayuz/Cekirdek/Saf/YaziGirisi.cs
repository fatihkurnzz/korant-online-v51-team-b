using System;

namespace Korant.Arayuz
{
    public sealed class YaziGirisi
    {
        // uGUI, Android iptalinde ilk metni onEndEdit'ten önce geri yazabilir.
        public string Taslak { get; private set; } = "";
        int bitisKaresi = -2;
        public void Degisti(string metin, bool iptal)
        {
            if (!iptal) Taslak = metin;
        }

        public string Bitir(int kare, string metin, bool iptal)
        {
            bitisKaresi = kare;
            Degisti(metin, iptal);
            return Taslak;
        }

        public bool GeriYazidaKalir(int kare, bool odak, bool klavye, bool bekliyor)
            => odak || klavye || bekliyor || kare == bitisKaresi || kare == bitisKaresi + 1;

        // Klavye ve güvenli alan aynı ekran koordinatlarında. Alt boşluğu iki kez çıkarma.
        // Android alan bildirmezse satırı güvenli alanın üstüne yasla.
        public static (float alt,float ust) Satir(float alt, float boy, float klavyeUstu)
        {
            float bos = boy > 0 && klavyeUstu > alt && klavyeUstu < alt + boy
                ? (alt + boy - klavyeUstu) / boy : 1f;
            float pay = Math.Min(.025f, bos * .06f);
            return (1 - pay - Math.Min(.18f, bos - 2 * pay), 1 - pay);
        }
    }
}
