namespace Korant.Arayuz
{
    /// <summary>
    /// Bir komut çağrısının verisi. Web'deki ACT[ad](dataset, düğme) çağrısının karşılığı: Arg çoğunlukla data-id gibi tek değer,
    /// Kaynak komutu tetikleyen nesne (ör. DugmeKomutu). Yapı (struct) olduğu için çağrı başına çöp üretmez.
    /// </summary>
    public readonly struct KomutVerisi
    {
        public readonly string Ad;
        public readonly string Arg;
        public readonly object Kaynak;

        public KomutVerisi(string ad, string arg, object kaynak)
        {
            Ad = ad;
            Arg = arg;
            Kaynak = kaynak;
        }
    }
}
