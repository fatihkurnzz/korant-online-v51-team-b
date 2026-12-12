// Web'deki ACT tablosunun karşılığı (oyun-son/js/ui-core.js: ACT proxy, data-a="ad" → ACT.ad(dataset, düğme)).
// Komutlar web'deki ACT adlarıyla AYNI string adla kaydedilir (ör. ACT.satinal → "satinal"); böylece iki sürümde aynı düğmenin
// aynı işi yaptığı karşılaştırılabilir (unity/tools/act_listesi.json + KomutKapsami). Bilinmeyen komut hata değildir, günlüğe yazılır
// (web'de ACT[ad]?.() sessizce hiçbir şey yapmaz).
using System;
using System.Collections.Generic;

namespace Korant.Arayuz
{
    public sealed class KomutTablosu
    {
        readonly Dictionary<string, Action<KomutVerisi>> _isleyiciler;

        public KomutTablosu(int kapasite = 512)
        {
            _isleyiciler = new Dictionary<string, Action<KomutVerisi>>(kapasite, StringComparer.Ordinal);
        }

        /// <summary>Bilinmeyen komut uyarısı buraya yazılır (Unity'de ArayuzKoku Debug.LogWarning bağlar). Boşsa yutulur.</summary>
        public Action<string> UyariGunlugu { get; set; }

        /// <summary>Her başarılı çağrıdan sonra (web hooks.sfx('tap', ad) karşılığı: dokunma sesi, analitik).</summary>
        public event Action<KomutVerisi> Calisti;

        public int Sayi => _isleyiciler.Count;

        public Dictionary<string, Action<KomutVerisi>>.KeyCollection Adlar => _isleyiciler.Keys;

        /// <summary>Komutu kaydeder; aynı adla kayıt varsa üzerine yazar (web ACT.ad = ... ile aynı).</summary>
        public void Kaydet(string ad, Action<KomutVerisi> isleyici)
        {
            if (string.IsNullOrEmpty(ad)) throw new ArgumentException("komut adı boş", nameof(ad));
            if (isleyici == null) throw new ArgumentNullException(nameof(isleyici));
            _isleyiciler[ad] = isleyici;
        }

        /// <summary>Parametresiz işleyici için kısayol (sarmalayıcı kayıt anında bir kez ayrılır).</summary>
        public void Kaydet(string ad, Action isleyici)
        {
            if (isleyici == null) throw new ArgumentNullException(nameof(isleyici));
            Kaydet(ad, _ => isleyici());
        }

        public bool Sil(string ad) => ad != null && _isleyiciler.Remove(ad);

        public bool KayitliMi(string ad) => ad != null && _isleyiciler.ContainsKey(ad);

        /// <summary>Komutu çalıştırır. Kayıtlı değilse uyarı yazar ve false döner.</summary>
        public bool Calistir(string ad, string arg = null, object kaynak = null)
        {
            if (string.IsNullOrEmpty(ad) || !_isleyiciler.TryGetValue(ad, out var isleyici))
            {
                UyariGunlugu?.Invoke("KomutTablosu: bilinmeyen komut '" + ad + "'");
                return false;
            }

            var veri = new KomutVerisi(ad, arg, kaynak);
            isleyici(veri);
            Calisti?.Invoke(veri);
            return true;
        }
    }
}
