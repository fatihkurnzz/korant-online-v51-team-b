// TextMeshPro'ya web biçimli sayıyı tahsissiz yazar (SetText("{0}") binlik ayracı koyamaz; ToString çöp üretir).
// Tampon yalnız ana iş parçacığında kullanılan bir kazıma alanıdır (durum tutmaz; Unity API'si zaten ana iş parçacığındadır).
using TMPro;

namespace Korant.Arayuz
{
    public static class TmpSayiYazici
    {
        static readonly char[] Tampon = new char[MetinYardimci.AzamiSayiUzunlugu];

        /// <summary>web fmt: "1.235"</summary>
        public static void SayiYaz(this TMP_Text metin, double sayi, Dil dil = Dil.Turkce)
        {
            int n = MetinYardimci.SayiYaz(sayi, Tampon, dil);
            metin.SetCharArray(Tampon, 0, n);
        }

        /// <summary>web fmtNum: "1.234,5"</summary>
        public static void OndalikYaz(this TMP_Text metin, double sayi, int azamiOndalik = 3, int asgariOndalik = 0, Dil dil = Dil.Turkce)
        {
            int n = MetinYardimci.OndalikYaz(sayi, Tampon, azamiOndalik, asgariOndalik, dil);
            metin.SetCharArray(Tampon, 0, n);
        }

        /// <summary>web fmtPct: "%15"</summary>
        public static void YuzdeYaz(this TMP_Text metin, double oran, int hane = 0, Dil dil = Dil.Turkce)
        {
            int n = MetinYardimci.YuzdeYaz(oran, Tampon, hane, dil);
            metin.SetCharArray(Tampon, 0, n);
        }
    }
}
