// "Korant/UI temalarını jetonlardan üret": unity/tools/tasarim_jetonlari.json (+ kabul/.jeton_ham.json sözde öğeler,
// kabul/vitrin_duzeni.json türetilmiş ölçüler) → Assets/_Korant/Ayarlar/Tema/{Elentha,Kragmir}.asset.
// Elle değer girilmez: bütün değerler TemaCikarici (Bilesenler/Saf, ArayuzTest'te sınanır) modelinden aktarılır.
// Malzemeler (Tema/Malzemeler):
//   UI-Standart.mat                 Korant/UI-Standart, etkisiz (normal)
//   UI-Standart_g<gri>_p<parlak>    jetonlarda geçen her (grayscale, brightness) çifti için bir ortak önayar
//                                   (basılı: g0_p1.2, devre dışı: g0.8_p0.7 …; öğe başına malzeme yok)
//   TMP/<yazı tipi>_<boyut>_<gölge> text-shadow → TMP Underlay önayarı (yazı tipi + boyut + gölge başına bir tane)
// Var olan varlıklar yerinde güncellenir (GUID ve prefab/sahne başvuruları korunur).
// Not: Unity Editor'da çalıştırılarak doğrulanmadı; yalnız derleme kontrolünden geçti.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using Korant.Arayuz.Bilesenler;
using TMPro;
using UnityEditor;
using UnityEngine;

namespace Korant.Arayuz.Araclar
{
    public static class TemaUretici
    {
        [MenuItem("Korant/UI temalarını jetonlardan üret")]
        public static void Uret()
        {
            var jeton = EditorOrtak.Oku(EditorOrtak.JetonYolu, true);
            var ham = EditorOrtak.Oku(EditorOrtak.HamJetonYolu, false);
            var vitrin = EditorOrtak.Oku(EditorOrtak.VitrinDuzeniYolu, false);
            var modeller = new Dictionary<Taraf, TemaModeli>
            {
                [Taraf.Elentha] = TemaCikarici.Cikar(jeton, ham, vitrin, Taraf.Elentha),
                [Taraf.Kragmir] = TemaCikarici.Cikar(jeton, ham, vitrin, Taraf.Kragmir),
            };

            EditorOrtak.Klasor(EditorOrtak.TemaKlasoru);
            EditorOrtak.Klasor(EditorOrtak.MalzemeKlasoru);
            EditorOrtak.Klasor(EditorOrtak.TmpMalzemeKlasoru);

            var shader = Shader.Find(EditorOrtak.ShaderAdi);
            if (shader == null)
            {
                Debug.LogError("[TemaUretici] shader yok: " + EditorOrtak.ShaderAdi + " (Assets/Scripts/Arayuz/Bilesenler/Shaders)");
                return;
            }

            var normal = DurumMalzemesiAl("UI-Standart", shader, 0, 1);
            var ciftler = new SortedSet<(double, double)>();
            foreach (var m in modeller.Values)
            foreach (var p in TumParcalar(m))
                if (!CssFiltresi.Etkisiz(p.GriTon, p.Parlaklik))
                    ciftler.Add((Math.Round(p.GriTon, 3), Math.Round(p.Parlaklik, 3)));

            var durumlar = new List<DurumMalzemesi>();
            foreach (var (gri, parlak) in ciftler)
                durumlar.Add(new DurumMalzemesi
                {
                    griTon = (float)gri, parlaklik = (float)parlak,
                    malzeme = DurumMalzemesiAl($"UI-Standart_g{EditorOrtak.Sayi(gri)}_p{EditorOrtak.Sayi(parlak)}", shader, gri, parlak),
                });

            var rapor = new StringBuilder();
            var ozet = EditorOrtak.Ozet(jeton);
            foreach (var kv in modeller)
            {
                var m = kv.Value;
                var d = new Donusturucu(m);
                var parcalar = new List<ParcaStili>();
                foreach (var p in m.Parcalar.Values.OrderBy(x => x.Anahtar, StringComparer.Ordinal))
                    d.Ekle(p, parcalar);
                var olculer = m.TuretilmisOlculer.OrderBy(x => x.Key, StringComparer.Ordinal)
                    .Select(x => new TuretilmisOlcu { ad = x.Key, deger = (float)x.Value }).ToList();
                var uyarilar = new List<string>(m.Uyarilar);
                uyarilar.AddRange(d.Uyarilar);

                var yol = EditorOrtak.TemaYolu(kv.Key);
                var tema = AssetDatabase.LoadAssetAtPath<TemaVarligi>(yol);
                if (tema == null)
                {
                    tema = ScriptableObject.CreateInstance<TemaVarligi>();
                    AssetDatabase.CreateAsset(tema, yol);
                }

                tema.EditordeDoldur(kv.Key, (float)m.Birim, (float)m.DokunmaEnAz, normal, durumlar, parcalar, olculer, uyarilar, ozet);
                EditorUtility.SetDirty(tema);
                rapor.AppendLine($"{kv.Key}: {parcalar.Count} parça, {olculer.Count} türetilmiş ölçü, {uyarilar.Count} uyarı → {yol}");
                foreach (var u in uyarilar) rapor.AppendLine("   · " + u);
            }

            AssetDatabase.SaveAssets();
            Debug.Log($"[TemaUretici] {durumlar.Count} durum malzemesi + normal; jeton özeti {ozet}\n" + rapor);
        }

        /// <summary>Parçalar ve sözde öğeleri (filtre çiftlerini toplamak için).</summary>
        static IEnumerable<ParcaModeli> TumParcalar(TemaModeli m)
        {
            foreach (var p in m.Parcalar.Values)
            {
                yield return p;
                foreach (var s in p.Sozde.Values) yield return s;
            }
        }

        static Material DurumMalzemesiAl(string ad, Shader shader, double gri, double parlak)
        {
            var yol = EditorOrtak.MalzemeKlasoru + "/" + ad + ".mat";
            var m = AssetDatabase.LoadAssetAtPath<Material>(yol);
            if (m == null)
            {
                m = new Material(shader) { name = ad };
                AssetDatabase.CreateAsset(m, yol);
            }

            m.shader = shader;
            m.SetFloat("_GriTon", (float)gri);
            m.SetFloat("_Parlaklik", (float)parlak);
            EditorUtility.SetDirty(m);
            return m;
        }

        // ------------------------------------------------------------------ model → serileştirilebilir stil

        sealed class Donusturucu
        {
            readonly TemaModeli _m;
            public readonly List<string> Uyarilar = new List<string>();
            readonly Dictionary<string, Material> _altKatmanlar = new Dictionary<string, Material>(StringComparer.Ordinal);

            public Donusturucu(TemaModeli m) => _m = m;

            public void Ekle(ParcaModeli p, List<ParcaStili> hedef)
            {
                var s = Stil(p, p.Anahtar);
                hedef.Add(s);
                if (p.Sozde.TryGetValue("::before", out var once))
                {
                    s.onceAnahtari = p.Anahtar + "::before";
                    hedef.Add(Stil(once, s.onceAnahtari));
                }

                if (p.Sozde.TryGetValue("::after", out var sonra))
                {
                    s.sonraAnahtari = p.Anahtar + "::after";
                    hedef.Add(Stil(sonra, s.sonraAnahtari));
                }
            }

            ParcaStili Stil(ParcaModeli p, string anahtar)
            {
                var s = new ParcaStili
                {
                    anahtar = anahtar,
                    bilesen = p.Bilesen,
                    durum = p.Durum,
                    parca = p.Parca,
                    boyut = new Vector2((float)p.G, (float)p.Yuk),
                    griTon = (float)p.GriTon,
                    parlaklik = (float)p.Parlaklik,
                    opaklik = (float)p.Opaklik,
                    oteleme = new Vector2((float)p.OtelemeX, (float)p.OtelemeY),
                    dolgu = V4(p.Dolgu),
                    kenarBoslugu = V4(p.KenarBoslugu),
                    konum = V4(p.Konum),
                    kenarlikGenisligi = V4(p.KenarlikGenisligi),
                    enAz = new Vector2((float)p.MinG, (float)p.MinYuk),
                    sabit = new Vector2((float)p.Genislik, (float)p.Yukseklik),
                    konumlama = p.Konumlama,
                };
                if (p.Dilim != null) s.dilimVar = Dilim(p.Dilim, s.dilim, anahtar);
                foreach (var k in p.Spritelar)
                {
                    var ks = Katman(k, anahtar);
                    if (ks != null) s.spritelar.Add(ks);
                }

                if (p.Kutu != null) Kutu(p.Kutu, s.kutu);
                if (p.KutuUst != null) Kutu(p.KutuUst, s.kutuUst);
                foreach (var g in p.DusenGolgeler) s.dusenGolgeler.Add(Golge(g));
                foreach (var g in p.Yazi.Golgeler) s.yaziGolgeleri.Add(Golge(g));
                Yazi(p.Yazi, s.yazi, anahtar);
                return s;
            }

            static Vector4 V4(double[] trbl) => trbl == null
                ? ParcaStili.Nan4
                : new Vector4((float)trbl[0], (float)trbl[1], (float)trbl[2], (float)trbl[3]);

            // TRBL → Unity Image.border sırası LBRT
            static Vector4 Lbrt(double[] trbl) => new Vector4((float)trbl[3], (float)trbl[2], (float)trbl[1], (float)trbl[0]);

            Sprite SpriteYukle(string yol, string anahtar)
            {
                if (string.IsNullOrEmpty(yol)) return null;
                var sp = AssetDatabase.LoadAssetAtPath<Sprite>(yol);
                if (sp == null) Uyarilar.Add(anahtar + ": sprite yüklenemedi " + yol + " (Korant/Varlık/UI Sprite'larını Yeniden İçe Aktar?)");
                return sp;
            }

            bool Dilim(DilimModeli d, DilimStili s, string anahtar)
            {
                s.spriteYolu = d.SpriteYolu;
                s.sprite = SpriteYukle(d.SpriteYolu, anahtar);
                s.dilimLBRT = Lbrt(d.DilimTRBL);
                s.cizimLBRT = Lbrt(d.CizimTRBL);
                s.tasmaLBRT = Lbrt(d.TasmaTRBL);
                s.dolgu = d.Dolgu;
                s.yatay = d.Yatay;
                s.dikey = d.Dikey;
                if (s.sprite != null)
                {
                    var b = s.sprite.border; // LBRT doku pikseli (içe aktarım dokuz_dilim.json'dan)
                    if ((b - s.dilimLBRT).sqrMagnitude > 1f)
                        Uyarilar.Add($"{anahtar}: sprite border {b} jeton dilimi {s.dilimLBRT} ile uyuşmuyor; çarpanlar jeton dilimine göre");
                }

                return s.sprite != null;
            }

            KatmanStili Katman(ArkaKatmanModeli k, string anahtar)
            {
                var s = new KatmanStili
                {
                    tur = k.Tur,
                    kip = k.Kip,
                    boyutOran = new Vector2((float)k.BoyutX.Oran, (float)k.BoyutY.Oran),
                    boyutPx = new Vector2((float)k.BoyutX.Px, (float)k.BoyutY.Px),
                    otoX = k.BoyutXOtomatik,
                    otoY = k.BoyutYOtomatik,
                    konumOran = new Vector2((float)k.KonumX.Oran, (float)k.KonumY.Oran),
                    konumPx = new Vector2((float)k.KonumX.Px, (float)k.KonumY.Px),
                };
                if (k.Tur == ArkaKatmanTuru.Sprite)
                {
                    s.spriteYolu = k.SpriteYolu;
                    s.sprite = SpriteYukle(k.SpriteYolu, anahtar);
                    return s.sprite != null ? s : null;
                }

                var g = k.Gradyan;
                if (g == null) return null;
                s.gradyanTuru = g.Tur;
                s.aci = (float)g.Aci;
                s.daire = g.Daire;
                s.radyalBoyut = g.Boyut;
                s.merkez = new Vector2((float)g.MerkezX, (float)g.MerkezY);
                s.yari = new Vector2((float)g.YariX, (float)g.YariY);
                foreach (var d in g.Duraklar)
                    s.duraklar.Add(new DurakStili { renk = Donustur.Renk(d.Renk), konum = (float)d.Konum, konumPx = (float)d.KonumPx });
                return s;
            }

            void Kutu(KutuStiliModeli k, KutuStili s)
            {
                s.arkaVar = k.ArkaRenk.HasValue && k.ArkaRenk.Value.A > 0;
                if (s.arkaVar) s.arka = Donustur.Renk(k.ArkaRenk.Value);
                foreach (var g in k.Gradyanlar)
                {
                    var ks = Katman(g, "kutu");
                    if (ks != null) s.gradyanlar.Add(ks);
                }

                foreach (var g in k.DisGolgeler) s.disGolgeler.Add(Golge(g));
                foreach (var g in k.IcGolgeler) s.icGolgeler.Add(Golge(g));
                s.kenarlik = (float)k.KenarlikKalinligi;
                s.kenarlikRengi = Donustur.Renk(k.KenarlikRengi);
                if (k.Cokgen != null)
                    for (int i = 0; i < k.Cokgen.Sayi; i++)
                        s.cokgen.Add(new Vector4((float)k.Cokgen.X[i].Oran, (float)k.Cokgen.Y[i].Oran,
                            (float)(k.Cokgen.X[i].Px * k.CokgenBirim), (float)(k.Cokgen.Y[i].Px * k.CokgenBirim)));
                s.ModeliSifirla();
            }

            static GolgeStili Golge(Golge g) => new GolgeStili
            {
                renk = Donustur.Renk(g.Renk),
                oteleme = new Vector2((float)g.X, (float)g.Y),
                bulaniklik = (float)g.Bulaniklik,
                yayilma = (float)g.Yayilma,
                ic = g.Ic,
            };

            void Yazi(YaziModeli y, YaziStili s, string anahtar)
            {
                s.yaziTipiAdi = y.YaziTipi;
                s.boyut = (float)y.Boyut;
                s.karakterAraligi = (float)y.KarakterAraligi;
                s.satirYuksekligi = (float)y.SatirYuksekligi;
                s.renk = Donustur.Renk(y.Renk);
                s.italik = y.Italik;
                s.kalin = false;
                s.hiza = y.Hiza == "center" ? TextAlignmentOptions.Center : y.Hiza == "right" ? TextAlignmentOptions.Right : TextAlignmentOptions.Left;
                if (string.IsNullOrEmpty(y.YaziTipi) || s.boyut <= 0) return;
                s.font = AssetDatabase.LoadAssetAtPath<TMP_FontAsset>(EditorOrtak.SdfYolu(y.YaziTipi));
                if (s.font == null)
                {
                    Uyarilar.Add(anahtar + ": TMP yazı tipi yok " + EditorOrtak.SdfYolu(y.YaziTipi) + " (Korant/Varlık/TMP Yazı Tiplerini Üret)");
                    return;
                }

                // TMP tek alt katman (Underlay) destekler: CSS'te en üstteki (ilk) text-shadow alınır (yaklaşık)
                if (y.Golgeler.Count > 0) s.malzeme = AltKatman(s.font, y.Golgeler[0], y.Boyut);
            }

            Material AltKatman(TMP_FontAsset font, Golge g, double boyut)
            {
                var ad = string.Format(CultureInfo.InvariantCulture, "{0}_{1:0.#}_{2}", font.name.Replace(" SDF", ""), boyut,
                    EditorOrtak.Ozet($"{g.Renk.R:0.###},{g.Renk.G:0.###},{g.Renk.B:0.###},{g.Renk.A:0.###},{g.X:0.##},{g.Y:0.##},{g.Bulaniklik:0.##}"));
                if (_altKatmanlar.TryGetValue(ad, out var var0)) return var0;

                double ornekleme = font.faceInfo.pointSize > 0 ? font.faceInfo.pointSize : 48;
                double dolgu = font.atlasPadding > 0 ? font.atlasPadding : 6;
                var (ox, oy) = TmpStilHesabi.AltKatmanOteleme(g.X, g.Y, boyut, ornekleme, dolgu);
                var yumusak = TmpStilHesabi.AltKatmanYumusaklik(g.Bulaniklik, boyut, ornekleme, dolgu);

                var yol = EditorOrtak.TmpMalzemeKlasoru + "/" + ad + ".mat";
                var m = AssetDatabase.LoadAssetAtPath<Material>(yol);
                if (m == null)
                {
                    m = new Material(font.material) { name = ad };
                    AssetDatabase.CreateAsset(m, yol);
                }
                else m.CopyPropertiesFromMaterial(font.material);

                m.shader = font.material.shader;
                m.EnableKeyword(ShaderUtilities.Keyword_Underlay);
                m.SetColor(ShaderUtilities.ID_UnderlayColor, Donustur.Renk(g.Renk));
                m.SetFloat(ShaderUtilities.ID_UnderlayOffsetX, (float)ox);
                m.SetFloat(ShaderUtilities.ID_UnderlayOffsetY, (float)oy);
                m.SetFloat(ShaderUtilities.ID_UnderlaySoftness, (float)yumusak);
                m.SetFloat(ShaderUtilities.ID_UnderlayDilate, 0f);
                EditorUtility.SetDirty(m);
                _altKatmanlar[ad] = m;
                return m;
            }
        }
    }
}
