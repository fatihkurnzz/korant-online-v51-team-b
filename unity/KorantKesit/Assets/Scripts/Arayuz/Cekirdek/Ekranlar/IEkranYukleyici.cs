using System;

namespace Korant.Arayuz
{
    /// <summary>
    /// Ekran prefabını adresinden yükler. Şimdilik DogrudanEkranYukleyici (Inspector'da adres → prefab listesi); sonra aynı
    /// arayüzle Addressables uygulaması yazılır (LoadAssetAsync&lt;GameObject&gt;(adres) → Ekran bileşeni; Birak → Release).
    /// Resources klasörü kullanılmaz.
    /// </summary>
    public interface IEkranYukleyici
    {
        /// <summary>Prefabı yükler; hazır olunca tamam(prefabdaki Ekran) çağrılır, bulunamazsa tamam(null). Eşzamanlı da çağrılabilir.</summary>
        void Yukle(string adres, Action<Ekran> tamam);

        /// <summary>Bu adresten örneklenen son kopya yok edildi: yükleyici varlığı bırakabilir.</summary>
        void Birak(string adres);
    }
}
