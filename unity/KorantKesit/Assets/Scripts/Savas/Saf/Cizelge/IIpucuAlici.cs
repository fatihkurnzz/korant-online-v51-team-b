namespace Korant.Savas
{
    /// <summary>Zaman çizelgesi işaretlerini sahneye/duruma uygulayan taraf.</summary>
    public interface IIpucuAlici
    {
        /// <summary>
        /// İşareti uygular. atlandi: "atla" ile geliyor (animasyon/efekt yok, yalnız son durum). Dönüş: sonraki işaretten önce
        /// eklenecek bekleme (1x saniye; ör. merminin uçuş süresi). Sıra değişmez; yalnız tempo.
        /// </summary>
        float Uygula(in Ipucu ipucu, bool atlandi);

        /// <summary>Atlama bitti: görseller son duruma (yuvalara, beklemeye) oturtulsun.</summary>
        void AtlamaBitti();
    }
}
