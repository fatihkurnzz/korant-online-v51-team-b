// Savaş HUD'unun bütün sayısal verisi: editörde "Korant/Savaş HUD prefab'larını üret" savas_jetonlari.json +
// kabul/savas/savas_duzeni.json'dan doldurur (HudDuzenVerisi.Oku, HudJetonlari.Oku — SavasArayuzTest'te sınanır).
// Elle girilen tek değerler aşağıdaki "tasarım kararı" alanlarıdır (jetonda karşılığı yok; kaynakları yanında).
using System;
using System.Collections.Generic;
using Korant.Arayuz.Bilesenler;
using UnityEngine;

namespace Korant.Savas.Arayuz
{
    [Serializable]
    public sealed class IkonKaydi
    {
        public string id;
        public Sprite sprite;
    }

    [CreateAssetMenu(menuName = "Korant/Savaş HUD Ayarları", fileName = "SavasHudAyarlari")]
    public sealed class SavasHudAyarlari : ScriptableObject
    {
        [Header("Jetondan (elle düzenlemeyin; üretici yazar)")]
        public HudDuzenVerisi duzen = new HudDuzenVerisi();
        public HudJetonVerisi jeton = new HudJetonVerisi();
        public TemaVarligi elenthaTemasi;
        public TemaVarligi kragmirTemasi;
        [Tooltip("Jeton özeti (üretimde kaynak dosyaların kısa özeti)")]
        public string kaynakOzeti;
        [Tooltip("jeton beceri_ikonlari (yetenek id → sprite); BeceriIkonuSaglayici atanmazsa kullanılır")]
        public List<IkonKaydi> beceriIkonlari = new List<IkonKaydi>();
        [Tooltip("jeton durum_ikonlari (durum kodu → sprite)")]
        public List<IkonKaydi> durumIkonlari = new List<IkonKaydi>();

        [Header("Web renk hatası (SAVAS_JETONLARI.md 'Ezilen kurallar')")]
        [Tooltip("Kapalı (varsayılan): efsun / süreli hasar / durum sayıları web'deki gibi BEYAZ (#overlay .float kuralı ezer). " +
                 "Açık: oyun-son/css/temel.css:475-478 renkleri (tasarım kararı).")]
        public bool renkliEzilenSayilar;
        [Tooltip("temel.css:476 .float.efx-flame (efsun türü motor arayüzünde gelmez; tek renk)")]
        public Color renkliEfsun = new Color32(0xff, 0x9a, 0x4a, 0xff);
        [Tooltip("temel.css:475 .float.efx-poison (süreli hasar türü motor arayüzünde gelmez; tek renk)")]
        public Color renkliSureli = new Color32(0xe1, 0x7b, 0xff, 0xff);
        [Tooltip("durum_iyi renkli sürümü: sayi@sifa rengi (tahmin)")]
        public Color renkliDurumIyi = new Color32(0x8d, 0xff, 0xb0, 0xff);
        [Tooltip("durum_kotu renkli sürümü: temel.css:476 efx-flame (tahmin)")]
        public Color renkliDurumKotu = new Color32(0xff, 0x9a, 0x4a, 0xff);

        [Header("Tasarım kararları (jetonda yok)")]
        [Tooltip("Tek dalgalı savaşta dalga yazısı (oyun-son/js/combat.js:479)")]
        public string tekDalgaMetni = "Savaş";
        [Tooltip("CSS piksel oranı tahmini: Screen.dpi / bu değer (Android yoğunluk tabanı 160). 0 dpi → 1.")]
        public float dpiTabani = 160f;
        [Tooltip("StreamingAssets altında içerik meta dosyası (beceri adları, iksir sayıları, durum adları)")]
        public string kurulumMetaYolu = "kesit/kurulum_meta.json";
        [Tooltip("Hedef seçiminde dokunma yakınlığı (px; jeton genel.dokunma_alani.not: 70 px)")]
        public float hedefDokunmaPx = 70f;
        [Tooltip("Hedeflenebilir düşman halkası (jeton keyframes tgtB drop-shadow rengi; üretici yazar)")]
        public Color hedefHalkaDusman = new Color32(0xff, 0x3a, 0x2a, 0xff);
        [Tooltip("Hedeflenebilir müttefik halkası (jeton keyframes tgtA drop-shadow rengi; üretici yazar)")]
        public Color hedefHalkaDost = new Color32(0x4f, 0xe3, 0xb0, 0xff);
        [Tooltip("Oto İksir kapalıyken düğme opaklığı (web'de yalnız açık .on görünümü ölçüldü; tahmin)")]
        [Range(0f, 1f)] public float otoIksirKapaliOpaklik = 0.6f;
        [Tooltip("Uçan sayı havuzu ön doldurma")]
        public int ucanSayiHavuzu = 24;
        [Tooltip("Baş üstü göstergesi havuzu ön doldurma")]
        public int basUstuHavuzu = 12;

        public TemaVarligi Tema(Taraf t) => t == Taraf.Kragmir ? kragmirTemasi : elenthaTemasi;

        [NonSerialized] Dictionary<string, Sprite> _beceri, _durum;

        public Sprite BeceriIkonu(string id) => Ikon(ref _beceri, beceriIkonlari, id);
        public Sprite DurumIkonu(string kod) => Ikon(ref _durum, durumIkonlari, kod);

        static Sprite Ikon(ref Dictionary<string, Sprite> d, List<IkonKaydi> l, string id)
        {
            if (string.IsNullOrEmpty(id)) return null;
            if (d == null)
            {
                d = new Dictionary<string, Sprite>(l.Count, StringComparer.Ordinal);
                foreach (var k in l)
                    if (k != null && !string.IsNullOrEmpty(k.id))
                        d[k.id] = k.sprite;
            }

            return d.TryGetValue(id, out var s) ? s : null;
        }
    }
}
