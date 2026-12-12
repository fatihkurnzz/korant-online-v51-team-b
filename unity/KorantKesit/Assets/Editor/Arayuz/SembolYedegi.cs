// "Korant/UI sembol yedeğini kur": Assets/_Korant/Ayarlar/Tema/Sembol/KorantSembol.ttf (49 sembol, OFL Noto kaynaklı;
// üretici Kaynak~/sembol_font_uret.py) → "KorantSembol SDF.asset" (statik TMP atlası) ve bunu
//   • altı oyun yazı tipinin (Assets/_Korant/Fonts/SDF/<Ad> SDF.asset) yedek listesinin sonuna,
//   • TMP_Settings genel yedek listesine
// ekler. Yeniden çalıştırmak güvenlidir (zaten ekliyse eklemez). YaziTipiUretici'ye dokunmaz; ancak o menü statik
// varlığın yedek listesini { dinamik } olarak yeniden kurar → TMP yazı tiplerini yeniden ürettikten sonra bunu tekrar çalıştırın.
// Atlas ayarları YaziTipiUretici ile aynı (örnekleme 48, dolgu 6, SDFAA) — aynı Underlay önayarları sembollerde de geçerli.
// Not: Unity Editor'da çalıştırılarak doğrulanmadı; yalnız derleme kontrolünden geçti.
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using TMPro;
using UnityEditor;
using UnityEngine;
using UnityEngine.TextCore.LowLevel;

namespace Korant.Arayuz.Araclar
{
    public static class SembolYedegi
    {
        public const string TtfYolu = EditorOrtak.SembolKlasoru + "/KorantSembol.ttf";
        public const string VarlikYolu = EditorOrtak.SembolKlasoru + "/KorantSembol SDF.asset";

        const int Ornekleme = 48, Dolgu = 6, Atlas = 512;

        /// <summary>Editor/Varlik/YaziTipiUretici.Fontlar ile aynı liste.</summary>
        static readonly string[] OyunYaziTipleri =
        {
            "Cinzel-Bold", "Cinzel-Black", "SourceSerif4-Regular", "SourceSerif4-SemiBold", "SourceSerif4-Bold", "Roboto-Medium",
        };

        [MenuItem("Korant/UI sembol yedeğini kur")]
        public static void Kur()
        {
            var ttf = AssetDatabase.LoadAssetAtPath<Font>(TtfYolu);
            if (ttf == null)
            {
                Debug.LogError("[SembolYedegi] yok: " + TtfYolu);
                return;
            }

            var fa = AssetDatabase.LoadAssetAtPath<TMP_FontAsset>(VarlikYolu);
            if (fa == null)
            {
                fa = TMP_FontAsset.CreateFontAsset(ttf, Ornekleme, Dolgu, GlyphRenderMode.SDFAA, Atlas, Atlas, AtlasPopulationMode.Dynamic, false);
                if (fa == null) throw new InvalidOperationException("TMP_FontAsset.CreateFontAsset başarısız: " + TtfYolu);
                fa.name = Path.GetFileNameWithoutExtension(VarlikYolu);
                AssetDatabase.CreateAsset(fa, VarlikYolu);
                fa.atlasTextures[0].name = fa.name + " Atlas";
                AssetDatabase.AddObjectToAsset(fa.atlasTextures[0], fa);
                fa.material.name = fa.name + " Material";
                AssetDatabase.AddObjectToAsset(fa.material, fa);
                AssetDatabase.ImportAsset(VarlikYolu);
            }

            // karakter kümesinin tamamı denenir; yazı tipinde olmayanlar atlanır (yalnız semboller girer)
            fa.atlasPopulationMode = AtlasPopulationMode.Dynamic;
            fa.ClearFontAssetData(false);
            fa.TryAddCharacters(Kume(), out _);
            fa.atlasPopulationMode = AtlasPopulationMode.Static;
            EditorUtility.SetDirty(fa);

            var rapor = new StringBuilder($"KorantSembol SDF: {fa.characterTable.Count} karakter\n");
            foreach (var ad in OyunYaziTipleri)
            {
                var hedef = AssetDatabase.LoadAssetAtPath<TMP_FontAsset>(EditorOrtak.SdfYolu(ad));
                if (hedef == null)
                {
                    rapor.AppendLine($"{ad}: SDF yok ({EditorOrtak.SdfYolu(ad)}) — önce Korant/Varlık/TMP Yazı Tiplerini Üret");
                    continue;
                }

                if (hedef.fallbackFontAssetTable == null) hedef.fallbackFontAssetTable = new List<TMP_FontAsset>();
                if (!hedef.fallbackFontAssetTable.Contains(fa))
                {
                    hedef.fallbackFontAssetTable.Add(fa);
                    EditorUtility.SetDirty(hedef);
                }

                rapor.AppendLine($"{ad}: yedekler = {string.Join(", ", hedef.fallbackFontAssetTable.Where(x => x != null).Select(x => x.name))}");
            }

            var ayarlar = TMP_Settings.instance;
            if (ayarlar != null)
            {
                var genel = TMP_Settings.fallbackFontAssets;
                if (genel != null && !genel.Contains(fa))
                {
                    genel.Add(fa);
                    EditorUtility.SetDirty(ayarlar);
                }

                rapor.AppendLine("TMP_Settings genel yedek: " + (genel == null ? "(liste yok)" : genel.Count + " öğe"));
            }
            else rapor.AppendLine("TMP_Settings yok (Window/TextMeshPro/Import TMP Essential Resources)");

            AssetDatabase.SaveAssets();
            Debug.Log("[SembolYedegi]\n" + rapor);
        }

        /// <summary>unity/tools/karakter_kumesi.txt ("#" satırları yorum) — YaziTipiUretici.KarakterKumesi ile aynı kural.</summary>
        static string Kume()
        {
            var yol = EditorOrtak.KarakterKumesiYolu;
            var gorulen = new HashSet<char>();
            var sb = new StringBuilder();
            if (File.Exists(yol))
                foreach (var satir in File.ReadAllLines(yol, Encoding.UTF8))
                {
                    if (satir.StartsWith("#", StringComparison.Ordinal)) continue;
                    foreach (var c in satir)
                        if (!char.IsSurrogate(c) && c != '\r' && c != '\n' && gorulen.Add(c))
                            sb.Append(c);
                }

            return sb.ToString();
        }
    }
}
