// Halk teması (Elentha / Kragmir): jetonlardan üretilen parça stilleri (renk, sprite, dokuz dilim, CSS kutu katmanları,
// yazı stilleri + TMP malzeme önayarları) ve ortak durum malzemeleri. Elle doldurulmaz:
// "Korant/UI temalarını jetonlardan üret" (Assets/Editor/Arayuz/TemaUretici.cs) unity/tools/tasarim_jetonlari.json'dan yazar.
using System;
using System.Collections.Generic;
using TMPro;
using UnityEngine;

namespace Korant.Arayuz.Bilesenler
{
    [CreateAssetMenu(menuName = "Korant/UI Teması", fileName = "Tema")]
    public sealed class TemaVarligi : ScriptableObject
    {
        [SerializeField] Taraf _taraf;
        [Tooltip("1 CSS px kaç Unity birimi (jeton genel.birim.css_px_unity).")]
        [SerializeField] float _birim = 2f;
        [Tooltip("En küçük dokunma alanı, birim (jeton genel.dokunma_alani.min_unity).")]
        [SerializeField] float _dokunmaEnAz = 88f;
        [Tooltip("Ortak UI malzemesi (Korant/UI-Standart, etkisiz).")]
        [SerializeField] Material _normalMalzeme;
        [SerializeField] List<DurumMalzemesi> _durumMalzemeleri = new List<DurumMalzemesi>();
        [SerializeField] List<ParcaStili> _parcalar = new List<ParcaStili>();
        [SerializeField] List<TuretilmisOlcu> _olculer = new List<TuretilmisOlcu>();
        [SerializeField] List<string> _uyarilar = new List<string>();
        [Tooltip("Üretimde kullanılan jeton dosyasının özeti (değişince temayı yeniden üretin).")]
        [SerializeField] string _kaynakOzeti;

        [NonSerialized] Dictionary<string, ParcaStili> _dizin;

        public Taraf Taraf => _taraf;
        public float Birim => _birim;
        public float DokunmaEnAz => _dokunmaEnAz;
        public Material NormalMalzeme => _normalMalzeme;
        public IReadOnlyList<ParcaStili> Parcalar => _parcalar;
        public IReadOnlyList<string> Uyarilar => _uyarilar;
        public string KaynakOzeti => _kaynakOzeti;

        /// <summary>"bilesen@durum.parca" anahtarıyla stil; yoksa null.</summary>
        public ParcaStili Bul(string anahtar)
        {
            if (string.IsNullOrEmpty(anahtar)) return null;
            if (_dizin == null)
            {
                _dizin = new Dictionary<string, ParcaStili>(_parcalar.Count, StringComparer.Ordinal);
                foreach (var p in _parcalar)
                    if (p != null && !string.IsNullOrEmpty(p.anahtar))
                        _dizin[p.anahtar] = p;
            }

            return _dizin.TryGetValue(anahtar, out var s) ? s : null;
        }

        /// <summary>Durumun stili; durumda bu parça yoksa normal durumunki (jetonlar yalnız farkı ölçtüğünde).</summary>
        public ParcaStili Bul(string bilesen, string durum, string parca) =>
            Bul(GorselDurumAdlari.Anahtar(bilesen, durum, parca)) ?? Bul(GorselDurumAdlari.Anahtar(bilesen, "normal", parca));

        public ParcaStili Bul(string bilesen, GorselDurum durum, string parca) => Bul(bilesen, GorselDurumAdlari.JetonAdi(durum), parca);

        /// <summary>Gri ton + parlaklık önayarı (paylaşılan malzeme; öğe başına malzeme yok). Etkisizse normal malzeme.</summary>
        public Material DurumMalzemesi(float griTon, float parlaklik)
        {
            if (CssFiltresi.Etkisiz(griTon, parlaklik)) return _normalMalzeme;
            foreach (var m in _durumMalzemeleri)
                if (Mathf.Abs(m.griTon - griTon) < 1e-3f && Mathf.Abs(m.parlaklik - parlaklik) < 1e-3f)
                    return m.malzeme;
            Debug.LogWarning($"TemaVarligi {name}: gri {griTon} / parlaklık {parlaklik} için durum malzemesi yok; temayı yeniden üretin.", this);
            return _normalMalzeme;
        }

        /// <summary>Jetonda olmayıp vitrin ölçümünden türetilen ölçü (TemaCikarici.VitrindenTuret).</summary>
        public float Olcu(string ad, float varsayilan = 0f)
        {
            foreach (var o in _olculer)
                if (o.ad == ad)
                    return o.deger;
            return varsayilan;
        }

#if UNITY_EDITOR
        /// <summary>Yalnız TemaUretici çağırır.</summary>
        public void EditordeDoldur(Taraf taraf, float birim, float dokunmaEnAz, Material normal, List<DurumMalzemesi> durumlar,
            List<ParcaStili> parcalar, List<TuretilmisOlcu> olculer, List<string> uyarilar, string kaynakOzeti)
        {
            _taraf = taraf;
            _birim = birim;
            _dokunmaEnAz = dokunmaEnAz;
            _normalMalzeme = normal;
            _durumMalzemeleri = durumlar;
            _parcalar = parcalar;
            _olculer = olculer;
            _uyarilar = uyarilar;
            _kaynakOzeti = kaynakOzeti;
            _dizin = null;
        }
#endif

        void OnValidate() => _dizin = null;
    }

    [Serializable]
    public struct DurumMalzemesi
    {
        public float griTon;
        public float parlaklik;
        public Material malzeme;
    }

    [Serializable]
    public struct TuretilmisOlcu
    {
        public string ad;
        public float deger;
    }

    [Serializable]
    public sealed class GolgeStili
    {
        public Color renk;
        public Vector2 oteleme; // CSS yönünde (+y aşağı), birim
        public float bulaniklik, yayilma;
        public bool ic;

        public Golge Model() => new Golge
        {
            Renk = Donustur.Rgba(renk), X = oteleme.x, Y = oteleme.y, Bulaniklik = bulaniklik, Yayilma = yayilma, Ic = ic,
        };
    }

    [Serializable]
    public sealed class DurakStili
    {
        public Color renk;
        public float konum = float.NaN; // oran; NaN = otomatik
        public float konumPx = float.NaN; // birim
    }

    /// <summary>background-image katmanı: sprite ya da gradyan, background-size/position ile.</summary>
    [Serializable]
    public sealed class KatmanStili
    {
        public ArkaKatmanTuru tur;
        public Sprite sprite;
        public string spriteYolu;
        public ArkaBoyutKipi kip;
        public Vector2 boyutOran, boyutPx;
        public bool otoX, otoY;
        public Vector2 konumOran, konumPx;

        public GradyanTuru gradyanTuru;
        public float aci = 180f;
        public bool daire;
        public RadyalBoyut radyalBoyut;
        public Vector2 merkez = new Vector2(0.5f, 0.5f);
        public Vector2 yari = new Vector2(float.NaN, float.NaN);
        public List<DurakStili> duraklar = new List<DurakStili>();

        public ArkaKatmanModeli Model()
        {
            var m = new ArkaKatmanModeli
            {
                Tur = tur, SpriteYolu = spriteYolu, Kip = kip,
                BoyutX = new OranPx { Oran = boyutOran.x, Px = boyutPx.x }, BoyutY = new OranPx { Oran = boyutOran.y, Px = boyutPx.y },
                BoyutXOtomatik = otoX, BoyutYOtomatik = otoY,
                KonumX = new OranPx { Oran = konumOran.x, Px = konumPx.x }, KonumY = new OranPx { Oran = konumOran.y, Px = konumPx.y },
            };
            if (tur == ArkaKatmanTuru.Dogrusal || tur == ArkaKatmanTuru.Radyal)
            {
                var g = new Gradyan
                {
                    Tur = gradyanTuru, Aci = aci, Daire = daire, Boyut = radyalBoyut, MerkezX = merkez.x, MerkezY = merkez.y, YariX = yari.x, YariY = yari.y,
                };
                foreach (var d in duraklar) g.Duraklar.Add(new GradyanDuragi { Renk = Donustur.Rgba(d.renk), Konum = d.konum, KonumPx = d.konumPx });
                m.Gradyan = g;
            }

            return m;
        }
    }

    /// <summary>Sprite'sız CSS kutusu (KutuGrafik çizer).</summary>
    [Serializable]
    public sealed class KutuStili
    {
        public bool arkaVar;
        public Color arka;
        public List<KatmanStili> gradyanlar = new List<KatmanStili>();
        public List<GolgeStili> disGolgeler = new List<GolgeStili>();
        public List<GolgeStili> icGolgeler = new List<GolgeStili>();
        public float kenarlik;
        public Color kenarlikRengi;
        [Tooltip("clip-path polygon: her nokta oran (x,y) + birim (x,y). Boşsa dikdörtgen.")]
        public List<Vector4> cokgen = new List<Vector4>();

        [NonSerialized] KutuStiliModeli _model;

        public bool Bos => !arkaVar && gradyanlar.Count == 0 && disGolgeler.Count == 0 && icGolgeler.Count == 0 && kenarlik <= 0;

        public KutuStiliModeli Model()
        {
            if (_model != null) return _model;
            var m = new KutuStiliModeli { CokgenBirim = 1, KenarlikKalinligi = kenarlik, KenarlikRengi = Donustur.Rgba(kenarlikRengi) };
            if (arkaVar) m.ArkaRenk = Donustur.Rgba(arka);
            foreach (var g in gradyanlar) m.Gradyanlar.Add(g.Model());
            foreach (var g in disGolgeler) m.DisGolgeler.Add(g.Model());
            foreach (var g in icGolgeler) m.IcGolgeler.Add(g.Model());
            if (cokgen.Count >= 3)
            {
                var c = new KirpmaCokgeni();
                foreach (var n in cokgen)
                {
                    c.X.Add(new OranPx { Oran = n.x, Px = n.z });
                    c.Y.Add(new OranPx { Oran = n.y, Px = n.w });
                }

                m.Cokgen = c;
            }

            return _model = m;
        }

        public void ModeliSifirla() => _model = null;
    }

    [Serializable]
    public sealed class DilimStili
    {
        public Sprite sprite;
        public string spriteYolu;
        [Tooltip("border-image-slice, doku pikseli (sol, alt, sağ, üst).")]
        public Vector4 dilimLBRT;
        [Tooltip("border-image-width, birim (sol, alt, sağ, üst).")]
        public Vector4 cizimLBRT;
        [Tooltip("border-image-outset, birim (sol, alt, sağ, üst).")]
        public Vector4 tasmaLBRT;
        public bool dolgu = true;
        public DilimTekrari yatay, dikey;
    }

    [Serializable]
    public sealed class YaziStili
    {
        public TMP_FontAsset font;
        [Tooltip("TMP malzeme önayarı (text-shadow → Underlay). Boşsa yazı tipinin varsayılanı.")]
        public Material malzeme;
        public string yaziTipiAdi;
        public float boyut;
        public float karakterAraligi;
        [Tooltip("line-height, birim (NaN: normal).")]
        public float satirYuksekligi = float.NaN;
        public Color renk = Color.white;
        public bool italik;
        public bool kalin; // yalnız sahte kalın gerektiğinde (dosya yoksa)
        public TextAlignmentOptions hiza = TextAlignmentOptions.Left;
        public bool Var => boyut > 0;
    }

    [Serializable]
    public sealed class ParcaStili
    {
        public string anahtar;
        public string bilesen, durum, parca;
        [Tooltip("Ölçülen kutu boyutu, birim.")]
        public Vector2 boyut;

        public bool dilimVar;
        public DilimStili dilim = new DilimStili();
        [Tooltip("background-image sprite katmanları, alttan üste.")]
        public List<KatmanStili> spritelar = new List<KatmanStili>();
        [Tooltip("Sprite'ların altındaki CSS kutusu (gölge, zemin, gradyan, kenarlık).")]
        public KutuStili kutu = new KutuStili();
        [Tooltip("Sprite'ların üstündeki gradyan / iç gölge katmanları.")]
        public KutuStili kutuUst = new KutuStili();
        public YaziStili yazi = new YaziStili();
        [Tooltip("text-shadow (ilki TMP Underlay önayarına pişirildi).")]
        public List<GolgeStili> yaziGolgeleri = new List<GolgeStili>();

        [Header("Durum etkisi (filter / opacity / transform farkı)")]
        public float griTon;
        public float parlaklik = 1f;
        public float opaklik = 1f;
        [Tooltip("Normal duruma göre öteleme, CSS yönünde (+y aşağı), birim.")]
        public Vector2 oteleme;
        public List<GolgeStili> dusenGolgeler = new List<GolgeStili>();

        [Header("Kutu modeli (birim; NaN = tanımsız) — üst, sağ, alt, sol")]
        public Vector4 dolgu = Nan4;
        public Vector4 kenarBoslugu = Nan4;
        public Vector4 konum = Nan4;
        public Vector4 kenarlikGenisligi = Nan4;
        public Vector2 enAz = new Vector2(float.NaN, float.NaN);
        public Vector2 sabit = new Vector2(float.NaN, float.NaN);
        public string konumlama;

        [Tooltip("Sözde öğe anahtarları (aynı temadaki ayrı ParcaStili).")]
        public string onceAnahtari, sonraAnahtari;

        public static Vector4 Nan4 => new Vector4(float.NaN, float.NaN, float.NaN, float.NaN);

        public bool CizimVar => dilimVar || spritelar.Count > 0 || !kutu.Bos || !kutuUst.Bos;

        public static float Ya(float v, float varsayilan) => float.IsNaN(v) ? varsayilan : v;

        /// <summary>TRBL Vector4 → double[] (Saf hesaplar için).</summary>
        public static double[] Dizi(Vector4 v) => new double[] { v.x, v.y, v.z, v.w };
    }

    public static class Donustur
    {
        public static Rgba Rgba(Color c) => new Rgba(c.r, c.g, c.b, c.a);
        public static Color Renk(Rgba r) => new Color((float)r.R, (float)r.G, (float)r.B, (float)r.A);

        /// <summary>CSS filter'ı rengin kendisine uygular (TMP metni gibi malzemesi paylaşılamayanlar için).</summary>
        public static Color Filtrele(Color c, float griTon, float parlaklik) =>
            CssFiltresi.Etkisiz(griTon, parlaklik) ? c : Renk(CssFiltresi.Uygula(Rgba(c), griTon, parlaklik));
    }
}
