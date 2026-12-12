// Tasarım jetonlarından çıkarılan, bir halka (taraf) çözülmüş, Unity birimine çevrilmiş tema modeli.
// Motor bağımsızdır; Editor/Arayuz/TemaUretici bunu TemaVarligi (ScriptableObject) varlığına yazar, ArayuzTest sınar.
// Uzunluklar BİRİM (1 CSS px = genel.birim.css_px_unity = 2), konumlar CSS gibi sol üst köken, y aşağı.
using System.Collections.Generic;

namespace Korant.Arayuz.Bilesenler
{
    public enum Taraf
    {
        Elentha,
        Kragmir,
    }

    public enum ArkaBoyutKipi
    {
        /// <summary>auto: sprite doğal boyutu, gradyan kutu boyutu.</summary>
        Dogal,
        /// <summary>cover</summary>
        Kapla,
        /// <summary>contain</summary>
        Sigdir,
        /// <summary>"G Y" (px ya da %; "100% 100%" esnetme)</summary>
        Acik,
    }

    /// <summary>Bir background-image katmanı (sprite ya da gradyan) + background-size/position.</summary>
    public sealed class ArkaKatmanModeli
    {
        public ArkaKatmanTuru Tur;
        public string SpriteYolu;
        public Gradyan Gradyan;
        public ArkaBoyutKipi Kip;
        /// <summary>Kip = Acik: oran (kutunun) + px(birim); oran NaN ve px NaN → auto.</summary>
        public OranPx BoyutX, BoyutY;
        public bool BoyutXOtomatik, BoyutYOtomatik;
        /// <summary>background-position: oran (kutu − görsel farkına uygulanır) + birim.</summary>
        public OranPx KonumX, KonumY;

        /// <summary>Katman dikdörtgeni (kutu yereli, sol üst köken, y aşağı). dogalG/dogalY: sprite boyutu (birim) — gradyanda 0.</summary>
        public (double x, double y, double g, double yuk) Dikdortgen(double kutuG, double kutuY, double dogalG, double dogalY)
        {
            double g, y;
            switch (Kip)
            {
                case ArkaBoyutKipi.Kapla:
                case ArkaBoyutKipi.Sigdir:
                {
                    if (dogalG <= 0 || dogalY <= 0)
                    {
                        g = kutuG;
                        y = kutuY;
                        break;
                    }

                    double sx = kutuG / dogalG, sy = kutuY / dogalY;
                    double s = Kip == ArkaBoyutKipi.Kapla ? System.Math.Max(sx, sy) : System.Math.Min(sx, sy);
                    g = dogalG * s;
                    y = dogalY * s;
                    break;
                }
                case ArkaBoyutKipi.Acik:
                {
                    double oran = dogalG > 0 && dogalY > 0 ? dogalG / dogalY : 0;
                    g = BoyutXOtomatik ? double.NaN : BoyutX.Deger(kutuG);
                    y = BoyutYOtomatik ? double.NaN : BoyutY.Deger(kutuY);
                    if (double.IsNaN(g) && double.IsNaN(y))
                    {
                        g = dogalG > 0 ? dogalG : kutuG;
                        y = dogalY > 0 ? dogalY : kutuY;
                    }
                    else if (double.IsNaN(g)) g = oran > 0 ? y * oran : kutuG;
                    else if (double.IsNaN(y)) y = oran > 0 ? g / oran : kutuY;

                    break;
                }
                default:
                    g = dogalG > 0 ? dogalG : kutuG;
                    y = dogalY > 0 ? dogalY : kutuY;
                    break;
            }

            return ((kutuG - g) * KonumX.Oran + KonumX.Px, (kutuY - y) * KonumY.Oran + KonumY.Px, g, y);
        }
    }

    /// <summary>CSS kutusunun sprite'sız (vertex renkli) çizimi: gölgeler, zemin rengi, gradyan katmanları, kenarlık.</summary>
    public sealed class KutuStiliModeli
    {
        public KirpmaCokgeni Cokgen; // null → dikdörtgen
        public double CokgenBirim = 1; // Cokgen px parçalarının birim çarpanı
        public Rgba? ArkaRenk;
        /// <summary>Çizim sırasıyla (alttan üste) gradyan katmanları.</summary>
        public readonly List<ArkaKatmanModeli> Gradyanlar = new List<ArkaKatmanModeli>();
        /// <summary>Çizim sırasıyla (alttan üste).</summary>
        public readonly List<Golge> DisGolgeler = new List<Golge>();
        public readonly List<Golge> IcGolgeler = new List<Golge>();
        public double KenarlikKalinligi;
        public Rgba KenarlikRengi;

        public bool Bos => (ArkaRenk == null || ArkaRenk.Value.A <= 0) && Gradyanlar.Count == 0 && DisGolgeler.Count == 0 && IcGolgeler.Count == 0 &&
                           (KenarlikKalinligi <= 0 || KenarlikRengi.A <= 0);
    }

    public sealed class YaziModeli
    {
        public string Aile;
        public int Agirlik = 400;
        /// <summary>Assets/_Korant/Fonts dosya adı (uzantısız), ör. "Cinzel-Black".</summary>
        public string YaziTipi;
        public double Boyut;
        /// <summary>TMP characterSpacing (em/100).</summary>
        public double KarakterAraligi;
        /// <summary>line-height (birim); NaN = normal.</summary>
        public double SatirYuksekligi = double.NaN;
        public Rgba Renk = Rgba.Beyaz;
        public bool Italik;
        /// <summary>"left", "center", "right".</summary>
        public string Hiza = "left";
        /// <summary>text-shadow listesi (birim), CSS sırası (ilk en üstte).</summary>
        public readonly List<Golge> Golgeler = new List<Golge>();
    }

    public sealed class DilimModeli
    {
        public string SpriteYolu;
        /// <summary>Doku pikseli: üst, sağ, alt, sol (border-image-slice).</summary>
        public double[] DilimTRBL;
        /// <summary>Kenar çizim kalınlığı (birim): üst, sağ, alt, sol.</summary>
        public double[] CizimTRBL;
        /// <summary>border-image-outset (birim): üst, sağ, alt, sol.</summary>
        public double[] TasmaTRBL = { 0, 0, 0, 0 };
        public bool Dolgu;
        public DilimTekrari Yatay = DilimTekrari.Esnet, Dikey = DilimTekrari.Esnet;
    }

    /// <summary>Bir bileşen parçasının (bilesen@durum.parca) çözülmüş stili.</summary>
    public sealed class ParcaModeli
    {
        public string Anahtar, Bilesen, Durum, Parca, Secici;
        /// <summary>Web'de ölçülen kutu (birim); 0 = bilinmiyor.</summary>
        public double G, Yuk;
        public readonly YaziModeli Yazi = new YaziModeli();
        public DilimModeli Dilim;
        /// <summary>Sprite arka plan katmanları (çizim sırası alttan üste). Gradyanlar Kutu/KutuUst içindedir.</summary>
        public readonly List<ArkaKatmanModeli> Spritelar = new List<ArkaKatmanModeli>();
        /// <summary>Sprite katmanlarının ALTINDA çizilen kutu (dış gölge, zemin rengi, alttaki gradyanlar; sprite yoksa hepsi).</summary>
        public KutuStiliModeli Kutu;
        /// <summary>Sprite katmanlarının ÜSTÜNDE çizilen kutu (üstteki gradyanlar, iç gölgeler, kenarlık); sprite yoksa null.</summary>
        public KutuStiliModeli KutuUst;
        public double GriTon, Parlaklik = 1, Opaklik = 1;
        /// <summary>transform öteleme (birim, CSS yönü: +y aşağı).</summary>
        public double OtelemeX, OtelemeY;
        public readonly List<Golge> DusenGolgeler = new List<Golge>();
        /// <summary>Üst, sağ, alt, sol (birim); NaN = tanımsız.</summary>
        public double[] Dolgu = Nan4(), KenarBoslugu = Nan4(), Konum = Nan4(), KenarlikGenisligi = Nan4();
        public double MinG = double.NaN, MinYuk = double.NaN, Genislik = double.NaN, Yukseklik = double.NaN;

        /// <summary>CSS position (static/relative/absolute/fixed); sözde öğelerde yerleşim kipini belirler.</summary>
        public string Konumlama;
        /// <summary>"::before" / "::after".</summary>
        public readonly Dictionary<string, ParcaModeli> Sozde = new Dictionary<string, ParcaModeli>();

        public bool DurumEtkisiVar => GriTon > 0 || System.Math.Abs(Parlaklik - 1) > 1e-9 || Opaklik < 1 || OtelemeX != 0 || OtelemeY != 0;

        /// <summary>Görünür bir şey çiziyor mu (dilim, sprite ya da boş olmayan kutu).</summary>
        public bool CizimVar => Dilim != null || Spritelar.Count > 0 || (Kutu != null && !Kutu.Bos) || (KutuUst != null && !KutuUst.Bos);

        public static double[] Nan4() => new[] { double.NaN, double.NaN, double.NaN, double.NaN };

        public static double Ya(double v, double varsayilan) => double.IsNaN(v) ? varsayilan : v;
    }

    public sealed class TemaModeli
    {
        public Taraf Taraf;
        /// <summary>1 CSS px kaç Unity birimi (jeton genel.birim.css_px_unity).</summary>
        public double Birim = 2;
        /// <summary>En az dokunma alanı (birim; jeton genel.dokunma_alani.min_unity).</summary>
        public double DokunmaEnAz;
        public readonly Dictionary<string, ParcaModeli> Parcalar = new Dictionary<string, ParcaModeli>();
        /// <summary>Jetonda olmayıp başka ölçümden (vitrin_duzeni.json) türetilen değerler: anahtar → birim.</summary>
        public readonly Dictionary<string, double> TuretilmisOlculer = new Dictionary<string, double>();
        public readonly List<string> Uyarilar = new List<string>();

        /// <summary>bilesen@durum.parca; durum yoksa normal durum.</summary>
        public ParcaModeli Bul(string bilesen, string durum, string parca)
        {
            if (Parcalar.TryGetValue(GorselDurumAdlari.Anahtar(bilesen, durum, parca), out var p)) return p;
            return durum != "normal" && Parcalar.TryGetValue(GorselDurumAdlari.Anahtar(bilesen, "normal", parca), out p) ? p : null;
        }
    }
}
