// unity/tools/tasarim_jetonlari.json (+ unity/kabul/.jeton_ham.json, + unity/kabul/vitrin_duzeni.json) → TemaModeli.
// Elle değer girilmez: her sayı jetondan gelir; jetonda olmayanlar Uyarilar'a yazılır.
//
// Bilinen jeton hatası (unity/kabul/jeton_uret.py parca_donustur): "::before"/"::after" sözde öğeleri
// tasarim_jetonlari.json'a boş ({"web_secici": null}) yazılıyor — ham dosyada "oge" anahtarı yok, doğrudan
// {ortak, Elentha, Kragmir} var. Burada sözde öğeler boşsa ham dosyadan (.jeton_ham.json) okunur.
using System;
using System.Collections.Generic;
using System.Globalization;

namespace Korant.Arayuz.Bilesenler
{
    public static class TemaCikarici
    {
        static readonly string[] SozdeAdlari = { "::before", "::after" };

        /// <summary>Jeton metinlerinden bir halkın tema modelini çıkarır. ham ve vitrin isteğe bağlı (null).</summary>
        public static TemaModeli Cikar(string jetonMetni, string hamMetni, string vitrinMetni, Taraf taraf)
        {
            var jeton = JsonCozucu.Coz(jetonMetni) as Dictionary<string, object> ?? throw new FormatException("jeton kökü nesne değil");
            var ham = hamMetni == null ? null : JsonCozucu.Coz(hamMetni) as Dictionary<string, object>;
            var t = new TemaModeli { Taraf = taraf };
            var genel = JsonCozucu.Nesne(jeton, "genel");
            t.Birim = JsonCozucu.Sayi(JsonCozucu.Nesne(genel, "birim"), "css_px_unity", double.NaN);
            if (double.IsNaN(t.Birim)) throw new FormatException("genel.birim.css_px_unity yok");
            t.DokunmaEnAz = JsonCozucu.Sayi(JsonCozucu.Nesne(genel, "dokunma_alani"), "min_unity", double.NaN);
            if (double.IsNaN(t.DokunmaEnAz))
            {
                t.DokunmaEnAz = 0;
                t.Uyarilar.Add("genel.dokunma_alani.min_unity yok");
            }

            var baglam = new Baglam(t, taraf, SpriteHaritasi(JsonCozucu.Nesne(jeton, "spritelar")));
            var tema = JsonCozucu.Nesne(genel, "tema");
            DegiskenEkle(baglam.Degiskenler, JsonCozucu.Nesne(tema, "ortak_degiskenler"));
            foreach (var halk in new[] { Taraf.Elentha, Taraf.Kragmir })
                DegiskenEkle(baglam.Degiskenler, JsonCozucu.Nesne(JsonCozucu.Nesne(tema, "halk_degiskenleri"), halk.ToString()));
            var bilesenler = JsonCozucu.Nesne(jeton, "bilesenler") ?? throw new FormatException("bilesenler yok");
            var hamBilesenler = JsonCozucu.Nesne(ham, "bilesenler");
            foreach (var b in bilesenler)
            {
                var durumlar = JsonCozucu.Nesne(b.Value, "durumlar");
                if (durumlar == null) continue;
                foreach (var d in durumlar)
                {
                    var parcalar = JsonCozucu.Nesne(d.Value, "parcalar");
                    if (parcalar == null) continue;
                    foreach (var p in parcalar)
                    {
                        if (!(p.Value is Dictionary<string, object> pj) || JsonCozucu.Metin(pj, "web_secici") == null) continue;
                        var anahtar = GorselDurumAdlari.Anahtar(b.Key, d.Key, p.Key);
                        var model = Parca(baglam, anahtar, pj, Gruplar(pj));
                        model.Bilesen = b.Key;
                        model.Durum = d.Key;
                        model.Parca = p.Key;
                        foreach (var ad in SozdeAdlari)
                        {
                            var gruplar = Gruplar(JsonCozucu.Nesne(pj, ad));
                            if (gruplar.Count == 0)
                            {
                                var hamParca = JsonCozucu.Nesne(JsonCozucu.Nesne(JsonCozucu.Nesne(hamBilesenler, b.Key), d.Key), p.Key);
                                gruplar = Gruplar(JsonCozucu.Nesne(hamParca, ad));
                            }

                            if (gruplar.Count == 0) continue;
                            var sozde = Parca(baglam, anahtar + ad, null, gruplar);
                            sozde.Bilesen = b.Key;
                            sozde.Durum = d.Key;
                            sozde.Parca = p.Key + ad;
                            model.Sozde[ad] = sozde;
                        }

                        t.Parcalar[anahtar] = model;
                    }
                }
            }

            DurumOtelemeleriniGoreliYap(t);
            if (vitrinMetni != null) VitrindenTuret(t, vitrinMetni);
            return t;
        }

        // ---------------------------------------------------------------- parça

        sealed class Baglam
        {
            public readonly TemaModeli Tema;
            public readonly Taraf Taraf;
            public readonly SpriteBilgisi Spritelar;
            public readonly List<string> Degiskenler = new List<string>();

            public Baglam(TemaModeli tema, Taraf taraf, SpriteBilgisi spritelar)
            {
                Tema = tema;
                Taraf = taraf;
                Spritelar = spritelar;
            }

            public double B => Tema.Birim;
        }

        /// <summary>ortak + halk grupları (halk değeri ortağı ezer).</summary>
        static List<Dictionary<string, object>> Gruplar(Dictionary<string, object> pj)
        {
            var l = new List<Dictionary<string, object>>();
            if (pj == null) return l;
            foreach (var ad in new[] { "ortak", "Elentha", "Kragmir" })
                if (pj.TryGetValue(ad, out var g) && g is Dictionary<string, object> d)
                    l.Add(new Dictionary<string, object> { ["_grup"] = ad, ["_d"] = d });
            return l;
        }

        sealed class Ozellikler
        {
            readonly Dictionary<string, Dictionary<string, object>> _d = new Dictionary<string, Dictionary<string, object>>(StringComparer.Ordinal);

            public Ozellikler(List<Dictionary<string, object>> gruplar, Taraf taraf)
            {
                foreach (var g in gruplar)
                {
                    var ad = (string)g["_grup"];
                    if (ad != "ortak" && ad != taraf.ToString()) continue;
                    foreach (var kv in (Dictionary<string, object>)g["_d"])
                        if (kv.Value is Dictionary<string, object> v && (ad != "ortak" || !_d.ContainsKey(kv.Key)))
                            _d[kv.Key] = v;
                }

                // halk grubu ortağı ezer: ikinci geçiş
                foreach (var g in gruplar)
                {
                    var ad = (string)g["_grup"];
                    if (ad != taraf.ToString()) continue;
                    foreach (var kv in (Dictionary<string, object>)g["_d"])
                        if (kv.Value is Dictionary<string, object> v)
                            _d[kv.Key] = v;
                }
            }

            public bool Var(string ad) => _d.ContainsKey(ad);
            public object Ham(string ad) => _d.TryGetValue(ad, out var v) && v.TryGetValue("css", out var c) ? c : null;
            public string Css(string ad) => Ham(ad) as string;
            public string Sprite(string ad) => _d.TryGetValue(ad, out var v) ? v.TryGetValue("sprite", out var s) ? s as string : null : null;
            public IEnumerable<string> Adlar => _d.Keys;
        }

        static ParcaModeli Parca(Baglam c, string anahtar, Dictionary<string, object> pj, List<Dictionary<string, object>> gruplar)
        {
            var o = new Ozellikler(gruplar, c.Taraf);
            var karsi = new Ozellikler(gruplar, c.Taraf == Taraf.Elentha ? Taraf.Kragmir : Taraf.Elentha);
            double b = c.B;
            var m = new ParcaModeli { Anahtar = anahtar, Secici = pj == null ? null : JsonCozucu.Metin(pj, "web_secici") };

            // kutu boyutu
            var boyut = pj == null ? null : TarafDegeri(pj, "boyut_px", c.Taraf) as List<object>;
            if (boyut != null && boyut.Count == 2 && boyut[0] is double bg && boyut[1] is double by)
            {
                m.G = bg * b;
                m.Yuk = by * b;
            }

            YaziCikar(o, m.Yazi, b);

            // dokuz dilim
            var dilim = pj == null ? null : TarafDegeri(pj, "dokuz_dilim", c.Taraf) as Dictionary<string, object>;
            if (dilim != null) m.Dilim = DilimCikar(c, anahtar, o, dilim);

            // kenarlık genişliği (sözde öğenin içerdiği blok için de gerekir)
            m.KenarlikGenisligi = Carp(Css.Dortlu(o.Ham("border-width")), b);
            DortluBirlestir(m.KenarlikGenisligi, o, "border-{0}-width", b);

            ArkaPlanCikar(c, anahtar, o, karsi, m);

            // filtre / opaklık / dönüşüm
            var f = Css.Filtre(o.Css("filter"));
            m.GriTon = f.GriTon;
            m.Parlaklik = f.Parlaklik;
            m.Opaklik = f.Opaklik;
            foreach (var g in f.DusenGolgeler) m.DusenGolgeler.Add(Olcekle(g, b));
            if (double.TryParse(o.Css("opacity"), NumberStyles.Float, CultureInfo.InvariantCulture, out var opaklik)) m.Opaklik *= opaklik;
            if (Css.Oteleme(o.Css("transform"), out var tx, out var ty))
            {
                m.OtelemeX = tx * b;
                m.OtelemeY = ty * b;
            }

            // kutu modeli ölçüleri
            m.Dolgu = Carp(Css.Dortlu(o.Ham("padding")), b);
            DortluBirlestir(m.Dolgu, o, "padding-{0}", b);
            m.KenarBoslugu = Carp(Css.Dortlu(o.Ham("margin")), b);
            DortluBirlestir(m.KenarBoslugu, o, "margin-{0}", b);
            m.Konum = Carp(Css.Dortlu(o.Ham("konum(top,right,bottom,left)")), b);
            DortluBirlestir(m.Konum, o, "{0}", b);
            m.Konumlama = o.Css("position");
            m.MinG = PxBirim(o.Css("min-width"), b);
            m.MinYuk = PxBirim(o.Css("min-height"), b);
            m.Genislik = PxBirim(o.Css("width"), b);
            m.Yukseklik = PxBirim(o.Css("height"), b);
            return m;
        }

        static void YaziCikar(Ozellikler o, YaziModeli y, double b)
        {
            y.Aile = Css.IlkAile(o.Css("font-family"));
            if (int.TryParse(o.Css("font-weight"), NumberStyles.Integer, CultureInfo.InvariantCulture, out var ag)) y.Agirlik = ag;
            else if (o.Css("font-weight") == "bold") y.Agirlik = 700;
            y.YaziTipi = TmpStilHesabi.YaziTipiDosyasi(y.Aile, y.Agirlik);
            double boyutPx = Css.PxVeya(o.Css("font-size"), double.NaN);
            y.Boyut = double.IsNaN(boyutPx) ? 0 : boyutPx * b;
            if (Css.Px(o.Css("letter-spacing"), out var ls) && !double.IsNaN(boyutPx)) y.KarakterAraligi = TmpStilHesabi.KarakterAraligi(ls, boyutPx);
            y.SatirYuksekligi = PxBirim(o.Css("line-height"), b);
            if (Css.Renk(o.Css("color"), out var r)) y.Renk = r;
            y.Italik = o.Css("font-style") == "italic";
            var hiza = o.Css("text-align");
            if (hiza == "center" || hiza == "right" || hiza == "left") y.Hiza = hiza;
            foreach (var g in Css.Golgeler(o.Css("text-shadow"))) y.Golgeler.Add(Olcekle(g, b));
        }

        static DilimModeli DilimCikar(Baglam c, string anahtar, Ozellikler o, Dictionary<string, object> dd)
        {
            var d = new DilimModeli
            {
                DilimTRBL = Sayilar(JsonCozucu.Dizi(dd, "dilim_ust_sag_alt_sol")),
                CizimTRBL = Carp(Sayilar(JsonCozucu.Dizi(dd, "cizim_kalinligi_px")), c.B),
                Dolgu = dd.TryGetValue("dolgu", out var dl) && dl is bool db && db,
            };
            if (d.DilimTRBL == null || d.CizimTRBL == null)
            {
                c.Tema.Uyarilar.Add(anahtar + ": dokuz_dilim eksik");
                return null;
            }

            var tasma = Css.Dortlu(o.Ham("border-image-outset"));
            for (int i = 0; i < 4; i++) d.TasmaTRBL[i] = double.IsNaN(tasma[i]) ? 0 : tasma[i] * c.B;
            var tekrar = o.Css("border-image-repeat");
            if (!string.IsNullOrEmpty(tekrar))
            {
                var p = Css.UstDuzeyBol(tekrar, ' ');
                d.Yatay = p.Count > 0 && p[0] == "round" ? DilimTekrari.Yuvarla : DilimTekrari.Esnet;
                d.Dikey = (p.Count > 1 ? p[1] : p.Count > 0 ? p[0] : "") == "round" ? DilimTekrari.Yuvarla : DilimTekrari.Esnet;
            }

            // sprite: border-image-source; sprite border'ı dilimle uyuşmuyorsa aynı kullanım için üretilmiş kopya (ör. kart: v13_ic_kart_dilim48)
            var yol = o.Sprite("border-image-source");
            var lbrt = new[] { d.DilimTRBL[3], d.DilimTRBL[2], d.DilimTRBL[1], d.DilimTRBL[0] };
            if (yol != null && !c.Spritelar.BorderUyar(yol, lbrt))
            {
                var kopya = c.Spritelar.BorderIle(anahtar, c.Taraf, lbrt);
                if (kopya != null) yol = kopya;
                else c.Tema.Uyarilar.Add(anahtar + ": " + yol + " sprite border'ı dilimle uyuşmuyor");
            }

            if (yol == null)
            {
                c.Tema.Uyarilar.Add(anahtar + ": border-image-source sprite'ı yok");
                return null;
            }

            d.SpriteYolu = yol;
            return d;
        }

        static void ArkaPlanCikar(Baglam c, string anahtar, Ozellikler o, Ozellikler karsi, ParcaModeli m)
        {
            double b = c.B;
            var kutu = new KutuStiliModeli { CokgenBirim = b };
            m.Kutu = kutu;
            if (Css.Renk(o.Css("background-color"), out var arka) && arka.A > 0) kutu.ArkaRenk = arka;

            var boyutlar = Css.UstDuzeyBol(o.Css("background-size") ?? "", ',');
            var konumlar = Css.UstDuzeyBol(o.Css("background-position") ?? "", ',');
            var katmanlar = Css.ArkaKatmanlar(KesikOnar(c, anahtar, o.Css("background-image"), boyutlar.Count, true));
            var karsiKatmanlar = Css.ArkaKatmanlar(KesikOnar(c, anahtar, karsi.Css("background-image"),
                Css.UstDuzeyBol(karsi.Css("background-size") ?? "", ',').Count, false));
            var urlYollari = UrlYollari(c, anahtar, katmanlar, karsiKatmanlar, c.Taraf == Taraf.Elentha ? Taraf.Kragmir : Taraf.Elentha);

            // CSS sırası: ilk katman en üstte → alttan üste dolaş
            KutuStiliModeli hedef = kutu;
            bool spriteGecti = false;
            for (int i = katmanlar.Count - 1; i >= 0; i--)
            {
                var k = katmanlar[i];
                if (k == null) continue;
                var model = new ArkaKatmanModeli { Tur = k.Tur, Gradyan = k.Gradyan };
                BoyutKonum(model, i < boyutlar.Count ? boyutlar[i] : null, i < konumlar.Count ? konumlar[i] : null, b);
                if (k.Tur == ArkaKatmanTuru.Sprite || k.Tur == ArkaKatmanTuru.Url)
                {
                    model.SpriteYolu = k.Tur == ArkaKatmanTuru.Sprite ? k.Yol : urlYollari[i];
                    if (model.SpriteYolu == null)
                    {
                        c.Tema.Uyarilar.Add(anahtar + ": background-image " + k.Yol + " için sprite yok");
                        continue;
                    }

                    model.Tur = ArkaKatmanTuru.Sprite;
                    m.Spritelar.Add(model);
                    spriteGecti = true;
                    continue;
                }

                if (model.Gradyan == null || model.Gradyan.Duraklar.Count == 0) continue;
                // px durakları (ör. "transparent 6px") kutuyla aynı birime: CSS px → birim
                for (int d = 0; d < model.Gradyan.Duraklar.Count; d++)
                {
                    var durak = model.Gradyan.Duraklar[d];
                    if (double.IsNaN(durak.KonumPx)) continue;
                    durak.KonumPx *= b;
                    model.Gradyan.Duraklar[d] = durak;
                }

                if (spriteGecti && hedef == kutu)
                {
                    m.KutuUst = new KutuStiliModeli { CokgenBirim = b };
                    hedef = m.KutuUst;
                }

                hedef.Gradyanlar.Add(model);
            }

            if (spriteGecti && m.KutuUst == null) m.KutuUst = new KutuStiliModeli { CokgenBirim = b };
            var ust = m.KutuUst ?? kutu;

            var golgeler = Css.Golgeler(o.Css("box-shadow"));
            for (int i = golgeler.Count - 1; i >= 0; i--)
            {
                var g = Olcekle(golgeler[i], b);
                if (g.Ic) ust.IcGolgeler.Add(g);
                else kutu.DisGolgeler.Add(g);
            }

            // düz kenarlık (border-image yoksa)
            if (m.Dilim == null && o.Css("border-image-source") == null && Css.Renk(o.Css("border-color"), out var kr) && kr.A > 0)
            {
                var kg = Css.Dortlu(o.Ham("border-width"));
                if (!double.IsNaN(kg[0]) && kg[0] > 0 && kg[0] == kg[1] && kg[1] == kg[2] && kg[2] == kg[3] && o.Css("border-style") != "none")
                {
                    ust.KenarlikKalinligi = kg[0] * b;
                    ust.KenarlikRengi = kr;
                }
            }

            var cokgen = Css.Cokgen(o.Css("clip-path"));
            kutu.Cokgen = cokgen;
            if (m.KutuUst != null) m.KutuUst.Cokgen = cokgen;
        }

        /// <summary>
        /// Ham ölçümde background-image 600 karakterde kesilmiş olabilir (ör. Elentha tepelik: --amb-sancak gradyanları).
        /// Kesik son işlev, aynı başlıklı (ör. "circle closest-side at 40% 34%") bir CSS değişkeni katmanıyla tamamlanır;
        /// background-size katman sayısı daha fazlaysa eksik katmanlar url(…) sayılır (sprite'ı kullanım haritasından gelir).
        /// </summary>
        static string KesikOnar(Baglam c, string anahtar, string css, int boyutSayisi, bool uyar)
        {
            if (string.IsNullOrEmpty(css)) return css;
            int derinlik = 0;
            foreach (var ch in css)
                derinlik += ch == '(' ? 1 : ch == ')' ? -1 : 0;
            var parcalar = Css.UstDuzeyBol(css, ',');
            if (derinlik > 0 && parcalar.Count > 0)
            {
                var son = parcalar[parcalar.Count - 1];
                parcalar.RemoveAt(parcalar.Count - 1);
                var tamam = DegiskendenTamamla(c, son);
                if (tamam != null)
                {
                    parcalar.Add(tamam);
                    if (uyar) c.Tema.Uyarilar.Add(anahtar + ": background-image ölçümü kesik; son gradyan CSS değişkeninden tamamlandı");
                }
                else if (uyar) c.Tema.Uyarilar.Add(anahtar + ": background-image ölçümü kesik; tamamlanamayan katman atlandı");
            }

            if (derinlik > 0 && boyutSayisi > parcalar.Count)
            {
                if (uyar) c.Tema.Uyarilar.Add(anahtar + ": background-image ölçümü kesik; eksik " + (boyutSayisi - parcalar.Count) + " katman url(…) sayıldı");
                while (parcalar.Count < boyutSayisi) parcalar.Add("url(kesik)");
            }

            return string.Join(", ", parcalar);
        }

        static string DegiskendenTamamla(Baglam c, string kesik)
        {
            int ac = kesik.IndexOf('(');
            if (ac < 0) return null;
            var ad = kesik.Substring(0, ac).Trim();
            var ic = Css.UstDuzeyBol(kesik.Substring(ac + 1), ',');
            if (ic.Count < 2) return null; // başlık bile tam değil
            var baslik = Sade(ic[0]);
            foreach (var deger in c.Degiskenler)
            foreach (var katman in Css.UstDuzeyBol(deger, ','))
            {
                int a = katman.IndexOf('(');
                if (a < 0 || katman.Substring(0, a).Trim() != ad || !katman.EndsWith(")", StringComparison.Ordinal)) continue;
                var kic = Css.UstDuzeyBol(katman.Substring(a + 1, katman.Length - a - 2), ',');
                if (kic.Count > 0 && Sade(kic[0]) == baslik) return katman.Trim();
            }

            return null;
        }

        static string Sade(string s)
        {
            var b = new System.Text.StringBuilder();
            foreach (var ch in s)
                if (!char.IsWhiteSpace(ch))
                    b.Append(char.ToLowerInvariant(ch));
            return b.ToString();
        }

        /// <summary>
        /// url(…) katmanlarının sprite yolları. Kullanım haritası (spritelar[].kullanan) parça+halk başına tek sprite verir;
        /// birden çok url katmanı varsa (Kragmir tepelik: amblem + çerçeve) haritadaki sprite'la eşleşmeyen katman, karşı halkın
        /// alttan aynı sıradaki sprite'ının bu halkın klasöründeki eşi sayılır (dosya varlığı editörde denetlenir; uyarı yazılır).
        /// </summary>
        static string[] UrlYollari(Baglam c, string anahtar, List<ArkaKatmanCss> katmanlar, List<ArkaKatmanCss> karsiKatmanlar, Taraf karsiTaraf)
        {
            var yollar = new string[katmanlar.Count];
            var harita = c.Spritelar.Kullanan(anahtar, "background-image", c.Taraf);
            var urller = new List<int>();
            for (int i = 0; i < katmanlar.Count; i++)
                if (katmanlar[i].Tur == ArkaKatmanTuru.Url)
                    urller.Add(i);
            if (urller.Count == 0) return yollar;
            if (urller.Count == 1 || harita == null)
            {
                foreach (var i in urller) yollar[i] = harita;
                return yollar;
            }

            var karsiHarita = c.Spritelar.Kullanan(anahtar, "background-image", karsiTaraf);
            var haritaDosya = DosyaAdi(harita);
            foreach (var i in urller)
            {
                int alttan = katmanlar.Count - 1 - i;
                int k = karsiKatmanlar.Count - 1 - alttan;
                string karsiYol = null;
                if (k >= 0 && k < karsiKatmanlar.Count)
                {
                    var kk = karsiKatmanlar[k];
                    karsiYol = kk.Tur == ArkaKatmanTuru.Sprite ? kk.Yol : kk.Tur == ArkaKatmanTuru.Url ? karsiHarita : null;
                }

                if (karsiYol != null && DosyaAdi(karsiYol) != haritaDosya)
                {
                    yollar[i] = karsiYol.Replace("/" + karsiTaraf + "/", "/" + c.Taraf + "/");
                    c.Tema.Uyarilar.Add(anahtar + ": url katmanı " + i + " jetonda eşlenmemiş; " + yollar[i] + " karşı halktan türetildi");
                }
                else yollar[i] = harita;
            }

            return yollar;
        }

        static string DosyaAdi(string yol)
        {
            int i = yol.LastIndexOf('/');
            return i < 0 ? yol : yol.Substring(i + 1);
        }

        static void DegiskenEkle(List<string> hedef, Dictionary<string, object> degiskenler)
        {
            if (degiskenler == null) return;
            foreach (var kv in degiskenler)
            {
                var d = JsonCozucu.Metin(kv.Value, "deger");
                if (d != null && d.IndexOf("gradient(", StringComparison.Ordinal) >= 0) hedef.Add(d);
            }
        }

        /// <summary>background-size / background-position tek katman değeri.</summary>
        static void BoyutKonum(ArkaKatmanModeli k, string boyut, string konum, double b)
        {
            boyut = boyut?.Trim();
            if (string.IsNullOrEmpty(boyut) || boyut == "auto" || boyut == "auto auto") k.Kip = ArkaBoyutKipi.Dogal;
            else if (boyut == "cover") k.Kip = ArkaBoyutKipi.Kapla;
            else if (boyut == "contain") k.Kip = ArkaBoyutKipi.Sigdir;
            else
            {
                k.Kip = ArkaBoyutKipi.Acik;
                var p = Css.UstDuzeyBol(boyut, ' ');
                k.BoyutXOtomatik = !OranPxBirim(p[0], b, out k.BoyutX);
                k.BoyutYOtomatik = !OranPxBirim(p.Count > 1 ? p[1] : "auto", b, out k.BoyutY);
            }

            // varsayılan 0% 0%
            k.KonumX = default;
            k.KonumY = default;
            if (string.IsNullOrEmpty(konum)) return;
            var q = Css.UstDuzeyBol(konum.Trim(), ' ');
            if (q.Count > 0) k.KonumX = KonumSozcugu(q[0], b, true);
            if (q.Count > 1) k.KonumY = KonumSozcugu(q[1], b, false);
            else k.KonumY = new OranPx { Oran = 0.5 };
        }

        static OranPx KonumSozcugu(string s, double b, bool yatay)
        {
            switch (s)
            {
                case "left":
                case "top": return new OranPx { Oran = 0 };
                case "center": return new OranPx { Oran = 0.5 };
                case "right":
                case "bottom": return new OranPx { Oran = 1 };
            }

            return OranPxBirim(s, b, out var d) ? d : default;
        }

        static bool OranPxBirim(string s, double b, out OranPx d)
        {
            d = default;
            if (string.IsNullOrEmpty(s) || s == "auto") return false;
            if (!Css.OranPxCoz(s, out var x)) return false;
            d = new OranPx { Oran = x.Oran, Px = x.Px * b };
            return true;
        }

        // ---------------------------------------------------------------- sonradan işlemler

        /// <summary>transform ötelemesi durum farkı olarak saklanır (normal durumdaki öteleme yerleşimdir, ör. translateX(-50%)).</summary>
        static void DurumOtelemeleriniGoreliYap(TemaModeli t)
        {
            var normaller = new Dictionary<string, (double x, double y)>();
            foreach (var p in t.Parcalar.Values)
                if (p.Durum == "normal")
                    normaller[p.Bilesen + "." + p.Parca] = (p.OtelemeX, p.OtelemeY);
            foreach (var p in t.Parcalar.Values)
            {
                if (p.Durum == "normal") continue;
                if (!normaller.TryGetValue(p.Bilesen + "." + p.Parca, out var n)) continue;
                p.OtelemeX -= n.x;
                p.OtelemeY -= n.y;
            }

            foreach (var p in t.Parcalar.Values)
                if (p.Durum == "normal")
                {
                    p.OtelemeX = 0;
                    p.OtelemeY = 0;
                }
        }

        /// <summary>
        /// Jetonda olmayan (ham ölçümde gap 0 / ölçülmemiş), vitrin_duzeni.json dikdörtgenlerinden türetilen aralıklar (birim):
        ///   "sekme.serit.aralik"        dikey sekmeler arası boşluk (sekme@normal.y − sekme@secili alt kenarı),
        ///   "liste.satir.aralik"        madalyon ile metin sütunu arası (liste.cip.x − satır solu − dolgu − madalyon),
        ///   "modal.icerik.dugme_aralik" modal düğmeleri arası.
        /// Her biri Uyarilar'a da yazılır (raporda "jetonda yok" olarak geçer).
        /// </summary>
        static void VitrindenTuret(TemaModeli t, string vitrinMetni)
        {
            var duzen = VitrinDuzeni.Coz(vitrinMetni);
            var pencere = duzen.Bul("pencere", t.Taraf, "880x406");
            var a = pencere?.Oge("sekme@secili");
            var b = pencere?.Oge("sekme@normal");
            if (a != null && b != null) Turet(t, "sekme.serit.aralik", b.Unity.Y - (a.Unity.Y + a.Unity.Yuk));

            var satir = pencere?.Oge("liste@normal");
            var cip = pencere?.Oge("liste.cip@normal");
            var satirStili = t.Bul("liste", "normal", "satir");
            var madalyon = t.Bul("liste", "normal", "madalyon");
            if (satir != null && cip != null && satirStili != null && madalyon != null)
                Turet(t, "liste.satir.aralik", cip.Unity.X - satir.Unity.X - ParcaModeli.Ya(satirStili.Dolgu[3], 0) - madalyon.G);

            var modal = duzen.Bul("modal", t.Taraf, "880x406");
            var evet = modal?.Oge("dugme.birincil@normal");
            var vazgec = modal?.Oge("dugme.ikincil@normal");
            if (evet != null && vazgec != null) Turet(t, "modal.icerik.dugme_aralik", vazgec.Unity.X - (evet.Unity.X + evet.Unity.G));
        }

        static void Turet(TemaModeli t, string ad, double deger)
        {
            deger = Math.Round(deger * 2, MidpointRounding.AwayFromZero) / 2; // ölçüm yarım birime (¼ CSS px) yuvarlanır
            t.TuretilmisOlculer[ad] = deger;
            t.Uyarilar.Add(ad + " jetonda yok; vitrin_duzeni.json ölçümünden türetildi (" + deger.ToString(CultureInfo.InvariantCulture) + " birim)");
        }

        // ---------------------------------------------------------------- sprite kullanım haritası

        sealed class SpriteBilgisi
        {
            public readonly Dictionary<string, string> KullanimYolu = new Dictionary<string, string>(StringComparer.Ordinal);
            public readonly Dictionary<string, double[]> Border = new Dictionary<string, double[]>(StringComparer.Ordinal);
            public readonly List<(string anahtar, string yol)> OzelKopyalar = new List<(string, string)>();

            public string Kullanan(string anahtar, string ozellik, Taraf taraf) =>
                KullanimYolu.TryGetValue(anahtar + " " + ozellik + " (" + taraf + ")", out var y) ? y : null;

            public bool BorderUyar(string yol, double[] lbrt)
            {
                if (!Border.TryGetValue(yol, out var b)) return true; // bilinmiyor: içe aktarım dokuz_dilim.json'dan kurar
                for (int i = 0; i < 4; i++)
                    if (Math.Abs(b[i] - lbrt[i]) > 0.5)
                        return false;
                return true;
            }

            public string BorderIle(string anahtar, Taraf taraf, double[] lbrt)
            {
                foreach (var (a, y) in OzelKopyalar)
                    if (a == anahtar && y.Contains("/" + taraf + "/") && BorderUyar(y, lbrt))
                        return y;
                return null;
            }
        }

        static SpriteBilgisi SpriteHaritasi(Dictionary<string, object> spritelar)
        {
            var s = new SpriteBilgisi();
            if (spritelar == null) return s;
            foreach (var kv in spritelar)
            {
                var b = Sayilar(JsonCozucu.Dizi(kv.Value, "border_LBRT"));
                if (b != null) s.Border[kv.Key] = b;
                var kullanan = JsonCozucu.Dizi(kv.Value, "kullanan");
                if (kullanan == null) continue;
                foreach (var k in kullanan)
                {
                    if (!(k is string metin)) continue;
                    if (metin.IndexOf(' ') < 0) s.OzelKopyalar.Add((metin, kv.Key)); // "kart@normal.kart": özel dilim kopyası
                    else s.KullanimYolu[metin] = kv.Key;
                }
            }

            return s;
        }

        // ---------------------------------------------------------------- yardımcılar

        static object TarafDegeri(Dictionary<string, object> pj, string ad, Taraf taraf)
        {
            if (!pj.TryGetValue(ad, out var v)) return null;
            if (v is Dictionary<string, object> d && (d.ContainsKey("Elentha") || d.ContainsKey("Kragmir")))
                return d.TryGetValue(taraf.ToString(), out var tv) ? tv : null;
            return v;
        }

        static void DortluBirlestir(double[] hedef, Ozellikler o, string bicim, double b)
        {
            string[] yonler = { "top", "right", "bottom", "left" };
            for (int i = 0; i < 4; i++)
            {
                var ad = string.Format(CultureInfo.InvariantCulture, bicim, yonler[i]);
                if (Css.Px(o.Css(ad), out var px)) hedef[i] = px * b;
            }
        }

        static double PxBirim(string css, double b) => Css.Px(css, out var px) ? px * b : double.NaN;

        static double[] Carp(double[] d, double b)
        {
            if (d == null) return null;
            var r = new double[d.Length];
            for (int i = 0; i < d.Length; i++) r[i] = d[i] * b;
            return r;
        }

        static double[] Sayilar(List<object> l)
        {
            if (l == null) return null;
            var r = new double[l.Count];
            for (int i = 0; i < l.Count; i++) r[i] = l[i] is double d ? d : double.NaN;
            return r;
        }

        static Golge Olcekle(Golge g, double b) => new Golge
        {
            Renk = g.Renk,
            X = g.X * b,
            Y = g.Y * b,
            Bulaniklik = g.Bulaniklik * b,
            Yayilma = g.Yayilma * b,
            Ic = g.Ic,
        };
    }
}
