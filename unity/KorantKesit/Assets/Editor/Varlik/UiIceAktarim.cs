// Arayüz sprite'ları için içe aktarma kuralları ve Sprite Atlas V2 üretimi.
//
// Kapsam: Assets/_Korant/UI/Sprites/** altındaki dokular (kaynak: unity/kabul/jeton_uret.py kopyalar).
//   · Sprite (Single), FullRect ağ (dokuz dilim için), mipmap kapalı, Read/Write kapalı, sRGB, Clamp, Bilinear, en fazla 2048.
//   · iOS + Android: ASTC 4×4 (ince çizgili, yazılı çerçeveler). Arka/ klasörü (tam ekran arka planlar): ASTC 6×6
//     (unity/GECIS_REHBERI.md "Sıkıştırma": ince/yazılı 4×4, panel ve arka plan 6×6).
//   · Sprite border: Assets/_Korant/UI/dokuz_dilim.json ("spritelar" → Assets yolu → "border_LBRT" [sol, alt, sağ, üst], doku pikseli).
//     Değerler web border-image-slice'tan gelir (unity/tools/tasarim_jetonlari.json, her değerin CSS dosya:satırı orada).
//     JSON değişince bu klasördeki sprite'lar yeniden içe aktarılır.
// Menü: Korant/Varlık/Sprite Atlaslarını Oluştur → Assets/_Korant/UI/Atlaslar/{Ortak,Elentha,Kragmir}.spriteatlasv2
//   (yalnız klasörün kendi dosyaları; Arka/ alt klasörü 2340×1080 olduğundan atlasa girmez, tek doku olarak kalır).
//
// Not: Unity'de çalıştırılarak doğrulanmadı; yalnız derleme kontrolünden geçti (bkz. unity/tools/TASARIM_JETONLARI.md).
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text.RegularExpressions;
using UnityEditor;
using UnityEditor.U2D;
using UnityEngine;
using UnityEngine.U2D;
using Object = UnityEngine.Object;

namespace Korant.Varlik
{
    public sealed class UiIceAktarim : AssetPostprocessor
    {
        public const string SpriteKoku = "Assets/_Korant/UI/Sprites/";
        public const string DilimDosyasi = "Assets/_Korant/UI/dokuz_dilim.json";
        public const string AtlasKlasoru = "Assets/_Korant/UI/Atlaslar";
        public static readonly string[] AtlasGruplari = { "Ortak", "Elentha", "Kragmir" };
        const int EnBuyukBoyut = 2048;
        static readonly string[] MobilPlatformlar = { "iPhone", "Android" };

        // Kural değişince Unity bu klasördeki dokuları yeniden içe aktarır.
        public override uint GetVersion() => 3;

        static bool Kapsamda(string yol) => yol.Replace('\\', '/').StartsWith(SpriteKoku, StringComparison.Ordinal);
        static bool ArkaPlan(string yol) => yol.Replace('\\', '/').Contains("/Arka/");

        void OnPreprocessTexture()
        {
            if (!Kapsamda(assetPath)) return;
            var ti = (TextureImporter)assetImporter;

            ti.textureType = TextureImporterType.Sprite;
            ti.spriteImportMode = SpriteImportMode.Single;
            ti.spritePixelsPerUnit = 100f;
            ti.mipmapEnabled = false;
            ti.isReadable = false;
            ti.sRGBTexture = true;
            ti.alphaIsTransparency = true;
            ti.alphaSource = TextureImporterAlphaSource.FromInput;
            ti.wrapMode = TextureWrapMode.Clamp;
            ti.filterMode = FilterMode.Bilinear;
            ti.npotScale = TextureImporterNPOTScale.None;
            ti.maxTextureSize = EnBuyukBoyut;
            ti.textureCompression = TextureImporterCompression.Compressed;

            // Sliced Image için dikdörtgen ağ (Tight ağ dokuz dilimde köşeleri bozabilir).
            var ayar = new TextureImporterSettings();
            ti.ReadTextureSettings(ayar);
            ayar.spriteMeshType = SpriteMeshType.FullRect;
            ayar.spriteGenerateFallbackPhysicsShape = false;
            ti.SetTextureSettings(ayar);

            Vector4 kenar;
            ti.spriteBorder = DilimTablosu().TryGetValue(assetPath.Replace('\\', '/'), out kenar) ? kenar : Vector4.zero;

            var bicim = Astc(ArkaPlan(assetPath) ? "ASTC_6x6" : "ASTC_4x4");
            foreach (var p in MobilPlatformlar)
            {
                var ps = ti.GetPlatformTextureSettings(p);
                ps.overridden = true;
                ps.maxTextureSize = EnBuyukBoyut;
                ps.format = bicim;
                ps.textureCompression = TextureImporterCompression.Compressed;
                ps.compressionQuality = 100; // ASTC: en iyi kalite (yalnız içe aktarma süresi)
                ti.SetPlatformTextureSettings(ps);
            }
        }

        // ASTC_4x4 / ASTC_6x6 (Unity 2019.1+ adları). Ad üzerinden çözülür; eski adlar (ASTC_RGBA_*) Unity 6'da eskimiştir.
        public static TextureImporterFormat Astc(string ad)
        {
            try { return (TextureImporterFormat)Enum.Parse(typeof(TextureImporterFormat), ad); }
            catch (ArgumentException) { return (TextureImporterFormat)Enum.Parse(typeof(TextureImporterFormat), ad.Replace("ASTC_", "ASTC_RGBA_")); }
        }

        static void OnPostprocessAllAssets(string[] eklenen, string[] silinen, string[] tasinan, string[] tasinanEski)
        {
            if (!eklenen.Concat(tasinan).Any(y => y.Replace('\\', '/') == DilimDosyasi)) return;
            _tablo = null;
            // İçe aktarma sırasında başka içe aktarma başlatılmaz; bir sonraki editör karesine bırakılır.
            EditorApplication.delayCall += SpritelariYenidenAktar;
        }

        [MenuItem("Korant/Varlık/UI Sprite'larını Yeniden İçe Aktar")]
        public static void SpritelariYenidenAktar()
        {
            _tablo = null;
            var yollar = AssetDatabase.FindAssets("t:Texture2D", new[] { SpriteKoku.TrimEnd('/') })
                .Select(AssetDatabase.GUIDToAssetPath).ToArray();
            AssetDatabase.StartAssetEditing();
            try { foreach (var y in yollar) AssetDatabase.ImportAsset(y, ImportAssetOptions.ForceUpdate); }
            finally { AssetDatabase.StopAssetEditing(); }
            Debug.Log($"[UiIceAktarim] {yollar.Length} sprite yeniden içe aktarıldı.");
        }

        // ---- dokuz_dilim.json: { "spritelar": { "Assets/…png": { "border_LBRT": [l, b, r, t], … } } } ----
        static Dictionary<string, Vector4> _tablo;
        static readonly Regex Kayit = new Regex(
            "\"(Assets/[^\"]+)\"\\s*:\\s*\\{\\s*\"border_LBRT\"\\s*:\\s*\\[\\s*([\\d.]+)\\s*,\\s*([\\d.]+)\\s*,\\s*([\\d.]+)\\s*,\\s*([\\d.]+)\\s*\\]",
            RegexOptions.Compiled);

        public static Dictionary<string, Vector4> DilimTablosu()
        {
            if (_tablo != null) return _tablo;
            var t = new Dictionary<string, Vector4>(StringComparer.Ordinal);
            var tam = Path.Combine(Path.GetDirectoryName(Application.dataPath) ?? ".", DilimDosyasi);
            if (File.Exists(tam))
            {
                foreach (Match m in Kayit.Matches(File.ReadAllText(tam)))
                {
                    float S(int i) => float.Parse(m.Groups[i].Value, CultureInfo.InvariantCulture);
                    t[m.Groups[1].Value] = new Vector4(S(2), S(3), S(4), S(5)); // x=sol, y=alt, z=sağ, w=üst
                }
            }
            else Debug.LogWarning("[UiIceAktarim] " + DilimDosyasi + " yok; sprite border'ları sıfır kalır.");
            return _tablo = t;
        }

        // ---- Sprite Atlas V2 ----
        [MenuItem("Korant/Varlık/Sprite Atlaslarını Oluştur")]
        public static void AtlaslariOlustur()
        {
            Directory.CreateDirectory(AtlasKlasoru);

            var rapor = new List<string>();
            foreach (var grup in AtlasGruplari)
            {
                var klasor = SpriteKoku + grup;
                if (!AssetDatabase.IsValidFolder(klasor)) { rapor.Add(grup + ": klasör yok"); continue; }
                // Yalnız klasörün kendi dosyaları (alt klasörler, ör. Arka/, hariç).
                var dokular = AssetDatabase.FindAssets("t:Texture2D", new[] { klasor })
                    .Select(AssetDatabase.GUIDToAssetPath)
                    .Where(y => Path.GetDirectoryName(y)?.Replace('\\', '/') == klasor)
                    .OrderBy(y => y, StringComparer.Ordinal)
                    .Select(AssetDatabase.LoadAssetAtPath<Texture2D>)
                    .Where(d => d != null).Cast<Object>().ToArray();

                var yol = $"{AtlasKlasoru}/{grup}.spriteatlasv2";
                AtlasYaz(yol, dokular);
                rapor.Add($"{grup}: {dokular.Length} doku → {yol}");
            }
            AssetDatabase.SaveAssets();
            Debug.Log("[UiIceAktarim] Sprite atlasları:\n" + string.Join("\n", rapor));
        }

        internal static void AtlasYaz(string yol, Object[] dokular)
        {
            if (dokular.Length == 0) throw new InvalidDataException("Boş atlas " + yol);
            // V2 atlaslar yalnız V2 paketleyici kipinde paketlenir (Project Settings > Editor > Sprite Packer Mode).
            var v2 = (SpritePackerMode)Enum.Parse(typeof(SpritePackerMode), "SpriteAtlasV2");
            if (EditorSettings.spritePackerMode != v2)
            {
                Debug.Log($"[UiIceAktarim] Sprite Packer Mode {EditorSettings.spritePackerMode} → SpriteAtlasV2");
                EditorSettings.spritePackerMode = v2;
            }
            var atlas = new SpriteAtlasAsset();
            atlas.Add(dokular);
            SpriteAtlasAsset.Save(atlas, yol); // aynı yola yazılır: .meta ve GUID korunur
            AssetDatabase.ImportAsset(yol, ImportAssetOptions.ForceUpdate);

            var imp = AssetImporter.GetAtPath(yol) as SpriteAtlasImporter;
            if (imp == null) throw new InvalidDataException("Atlas içe aktarılamadı " + yol);
            imp.includeInBuild = true;
            imp.packingSettings = new SpriteAtlasPackingSettings
            {
                blockOffset = 1,
                padding = 4,               // ASTC blok kenarı taşmasına karşı (4×4 blok)
                enableRotation = false,    // uGUI döndürülmüş sprite'ı desteklemez
                enableTightPacking = false // dokuz dilim dikdörtgen ister
            };
            imp.textureSettings = new SpriteAtlasTextureSettings
            {
                readable = false,
                generateMipMaps = false,
                sRGB = true,
                filterMode = FilterMode.Bilinear,
                anisoLevel = 0
            };
            var vars = imp.GetPlatformSettings("DefaultTexturePlatform");
            vars.maxTextureSize = EnBuyukBoyut;
            vars.textureCompression = TextureImporterCompression.Compressed;
            imp.SetPlatformSettings(vars);
            foreach (var p in MobilPlatformlar)
            {
                var ps = imp.GetPlatformSettings(p);
                ps.overridden = true;
                ps.maxTextureSize = EnBuyukBoyut;
                ps.format = Astc("ASTC_4x4");
                ps.textureCompression = TextureImporterCompression.Compressed;
                ps.compressionQuality = 100;
                imp.SetPlatformSettings(ps);
            }
            imp.SaveAndReimport();
        }
    }
}
