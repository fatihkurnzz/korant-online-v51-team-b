// TextMeshPro SDF yazı tipi varlıkları: statik atlas (oyun metni) + dinamik yedek (oyuncu metni: sohbet, isim).
//
// Kaynak TTF'ler: Assets/_Korant/Fonts/*.ttf (unity/kabul/font_birlestir.py; oyun-son/fonts woff2'lerinin latin + latin-ext birleşimi).
//   Cinzel-Bold (700), Cinzel-Black (900; CSS 800 de bunu seçer), SourceSerif4-Regular/SemiBold/Bold (web adı "Inter" 400/600/800),
//   Roboto-Medium (web adı "K11 Sans" 500).
// Karakter kümesi: unity/tools/karakter_kumesi.txt ("#" ile başlayan satırlar yorum; diğer satırların bütün karakterleri;
//   ASCII + Latin-1 + Türkçe + oyun metinlerinde geçen semboller; unity/kabul/karakter_say.js üretir).
// Çıktı: Assets/_Korant/Fonts/SDF/<Ad> SDF.asset (statik) ve <Ad> SDF Dinamik.asset (dinamik, statik varlığın yedeği).
//   Varlık zaten varsa yerinde güncellenir (GUID ve sahnedeki başvurular korunur).
// Atlas: 1024×1024, örnekleme 48 pt, dolgu 6 (≈%12,5: text-shadow → TMP Underlay için yeterli pay), SDFAA.
//   unity/GECIS_REHBERI.md: "Atlas statik olur …; dinamik atlas yalnız oyuncunun yazdığı metinler için yedek".
// Yazı tipinde olmayan karakterler (★ ✕ ⚔ … çoğu sembol) Console'a ve Assets/_Korant/Fonts/SDF/eksik_karakterler.txt'ye yazılır.
//
// Not: Unity'de çalıştırılarak doğrulanmadı; yalnız derleme kontrolünden geçti (bkz. unity/tools/TASARIM_JETONLARI.md).
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using TMPro;
using UnityEditor;
using UnityEngine;
using UnityEngine.TextCore.LowLevel;

namespace Korant.Varlik
{
    public static class YaziTipiUretici
    {
        public const string FontKlasoru = "Assets/_Korant/Fonts";
        public const string SdfKlasoru = FontKlasoru + "/SDF";
        // Proje kökünden (unity/KorantKesit) depo içi yol.
        const string KumeDosyasi = "../tools/karakter_kumesi.txt";

        const int AtlasBoyutu = 1024;
        const int OrneklemeBoyutu = 48;
        const int Dolgu = 6;
        const int DinamikAtlasBoyutu = 512;

        static readonly string[] Fontlar =
        {
            "Cinzel-Bold", "Cinzel-Black",
            "SourceSerif4-Regular", "SourceSerif4-SemiBold", "SourceSerif4-Bold",
            "Roboto-Medium",
        };

        [MenuItem("Korant/Varlık/TMP Yazı Tiplerini Üret")]
        public static void Uret()
        {
            var kume = KarakterKumesi();
            if (string.IsNullOrEmpty(kume)) { Debug.LogError("[YaziTipiUretici] karakter kümesi boş: " + KumeDosyasi); return; }
            Directory.CreateDirectory(SdfKlasoru);
            AssetDatabase.Refresh();

            var rapor = new StringBuilder();
            var eksikRapor = new StringBuilder("# Yazı tipinde olmayan karakterler (statik atlasa girmedi). Üretici: YaziTipiUretici.cs\n");
            foreach (var ad in Fontlar)
            {
                var font = AssetDatabase.LoadAssetAtPath<Font>($"{FontKlasoru}/{ad}.ttf");
                if (font == null) { rapor.AppendLine($"{ad}: TTF yok ({FontKlasoru}/{ad}.ttf)"); continue; }

                var dinamik = VarlikAl(font, $"{SdfKlasoru}/{ad} SDF Dinamik.asset", AtlasPopulationMode.Dynamic, DinamikAtlasBoyutu, true);
                var statik = VarlikAl(font, $"{SdfKlasoru}/{ad} SDF.asset", AtlasPopulationMode.Dynamic, AtlasBoyutu, false);

                // Statik atlas: önce dinamik kipte doldurulur, sonra statiğe çevrilir.
                statik.atlasPopulationMode = AtlasPopulationMode.Dynamic;
                statik.ClearFontAssetData(false);
                string eksik;
                var tam = statik.TryAddCharacters(kume, out eksik);
                statik.atlasPopulationMode = AtlasPopulationMode.Static;
                statik.isMultiAtlasTexturesEnabled = false;
                statik.fallbackFontAssetTable = new List<TMP_FontAsset> { dinamik };
                EditorUtility.SetDirty(statik);
                EditorUtility.SetDirty(dinamik);

                eksik = eksik ?? string.Empty;
                // Türkçe harf / ASCII eksikse atlas dolmuş demektir (yazı tiplerinin hepsinde bu harfler var).
                var kritik = new string(eksik.Where(c => c < 0x7F || "ÇçĞğİıÖöŞşÜü".IndexOf(c) >= 0).Distinct().ToArray());
                if (kritik.Length > 0)
                    Debug.LogError($"[YaziTipiUretici] {ad}: temel karakterler atlasa sığmadı ({kritik}); AtlasBoyutu/OrneklemeBoyutu'nu gözden geçirin.");
                rapor.AppendLine($"{ad}: {statik.characterTable.Count} karakter statik atlasta, {eksik.Length} eksik{(tam ? "" : " (yazı tipinde yok ya da sığmadı)")}");
                eksikRapor.AppendLine($"{ad}\t{eksik}");
            }
            File.WriteAllText($"{SdfKlasoru}/eksik_karakterler.txt", eksikRapor.ToString(), new UTF8Encoding(false));
            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            Debug.Log("[YaziTipiUretici] TMP yazı tipleri:\n" + rapor);
        }

        // Varlık varsa yüklenir (GUID korunur), yoksa oluşturulur; atlas dokusu ve malzeme alt varlık olarak kaydedilir.
        static TMP_FontAsset VarlikAl(Font font, string yol, AtlasPopulationMode kip, int boyut, bool cokluAtlas)
        {
            var fa = AssetDatabase.LoadAssetAtPath<TMP_FontAsset>(yol);
            if (fa != null) return fa;

            fa = TMP_FontAsset.CreateFontAsset(font, OrneklemeBoyutu, Dolgu, GlyphRenderMode.SDFAA, boyut, boyut, kip, cokluAtlas);
            if (fa == null) throw new InvalidOperationException("TMP_FontAsset.CreateFontAsset başarısız: " + font.name);
            fa.name = Path.GetFileNameWithoutExtension(yol);
            AssetDatabase.CreateAsset(fa, yol);
            var doku = fa.atlasTextures[0];
            doku.name = fa.name + " Atlas";
            AssetDatabase.AddObjectToAsset(doku, fa);
            fa.material.name = fa.name + " Material";
            AssetDatabase.AddObjectToAsset(fa.material, fa);
            AssetDatabase.ImportAsset(yol);
            return fa;
        }

        // "#" ile başlayan satırlar yorum; kalan satırların karakterleri (yinelenenler atılır, sıra korunur).
        public static string KarakterKumesi()
        {
            var yol = Path.GetFullPath(Path.Combine(Path.GetDirectoryName(Application.dataPath) ?? ".", KumeDosyasi));
            if (!File.Exists(yol)) { Debug.LogError("[YaziTipiUretici] bulunamadı: " + yol); return null; }
            var gorulen = new HashSet<int>();
            var sb = new StringBuilder();
            foreach (var satir in File.ReadAllLines(yol, Encoding.UTF8))
            {
                if (satir.StartsWith("#", StringComparison.Ordinal)) continue;
                for (var i = 0; i < satir.Length; i++)
                {
                    var c = satir[i];
                    if (char.IsHighSurrogate(c) && i + 1 < satir.Length) { i++; continue; } // BMP dışı: statik atlasa alınmaz
                    if (c == '\r' || c == '\n') continue;
                    if (gorulen.Add(c)) sb.Append(c);
                }
            }
            return sb.ToString();
        }
    }
}
