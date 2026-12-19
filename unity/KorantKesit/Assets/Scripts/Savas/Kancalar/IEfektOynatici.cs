namespace Korant.Savas
{
    public interface IOkUcusBilgisi
    {
        bool OkUcar(string anahtar);
    }

    /// <summary>
    /// Görsel efekt kancası (VFX ajanı doldurur). fxTuru sözlüğü: EfektAnahtarlari ve SAVAS_CEKIRDEK.md ("dmg", "dmg.kritik", "st:burn",
    /// "vurus:&lt;beceriId&gt;", "hazirlik:&lt;beceriId&gt;", "tick:poison", "olum", "zafer" …). Bilinmeyen anahtarı sessizce yok sayabilir.
    /// kaynak/hedef null olabilir (ör. dalga girişi, savaş sonu). Ayırma yapmamalı (havuz kullanın): savaş sırasında her vuruşta çağrılır.
    /// </summary>
    public interface IEfektOynatici
    {
        /// <summary>
        /// Efekti başlatır. Dönüş: efektin süresi (1x saniye). "vurus:*" anahtarında dönen süre isabete kadar beklenir (mermi/ışın
        /// uçuşu; SavasZamanlamasi.EnUzunMermi ile sınırlı); öteki anahtarlarda yalnız bilgidir, çizelgeyi bekletmez. Efekt yoksa 0.
        /// </summary>
        float Oynat(string fxTuru, BirimGorunumu kaynakBirim, BirimGorunumu hedefBirim, BaglantiNoktasi baglamNoktasi, float siddet);

        /// <summary>Oynatma hızı (1/2/3x) değişti: süren efektler hızlansın.</summary>
        void HizDegisti(float hiz);

        /// <summary>"Atla" ya da savaş sonu: süren bütün efektleri hemen kapat (havuza dönsün).</summary>
        void HepsiniDurdur();
    }
}
