using System;
using System.IO;
using Korant.Sahne;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace Korant.SahneEditor
{
    public static class YerelKurulum
    {
        public const string Yol = "Assets/Scenes/Yerel.unity";
        const string Kok = "Assets/_Korant/Karakter/";
        static T Getir<T>(string yol) where T : UnityEngine.Object
        {
            var sonuc = AssetDatabase.LoadAssetAtPath<T>(yol);
            if (!sonuc) throw new FileNotFoundException("Önce node unity/tools/karakter_sahnesi.mjs çalıştırın. Eksik " + yol);
            return sonuc;
        }
        static Texture2D Resim(string ad) => Getir<Texture2D>(Kok + ad + ".png");

        [MenuItem("Korant/Yerel karakter sahnesini kur")]
        public static void Menuden()
        {
            if (EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) Kur();
        }
        public static void Kur()
        {
            AssetDatabase.Refresh(ImportAssetOptions.ForceSynchronousImport);
            var oyuncular = new Texture2D[16];
            int i = 0;
            foreach (var h in new[]{"sancak","ocak"})
                foreach (var c in new[]{"warrior","rogue","mage","priest"})
                    foreach (var g in new[]{"m","f"})
                        oyuncular[i++] = Resim(h+"_"+c+"_"+g);
            Texture2D[] Cift(string ek) => new[]{Resim("sancak_"+ek), Resim("ocak_"+ek)};
            var secim = Cift("secim");
            var form = Cift("kur");
            var tus = Cift("dugme");
            var satir = Cift("satir");
            var baslik = Getir<Font>("Assets/_Korant/Fonts/SourceSerif4-Bold.ttf");
            var metin = Getir<Font>("Assets/_Korant/Fonts/Roboto-Medium.ttf");
            if (!AssetDatabase.IsValidFolder("Assets/Scenes")) AssetDatabase.CreateFolder("Assets","Scenes");
            var sahne = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            var kamera = new GameObject("Kamera").AddComponent<Camera>();
            kamera.tag = "MainCamera";
            kamera.clearFlags = CameraClearFlags.SolidColor;
            kamera.backgroundColor = Color.black;
            kamera.gameObject.AddComponent<AudioListener>();
            var giris = new GameObject("Korant").AddComponent<YerelGiris>();
            giris.figur = oyuncular;
            giris.secim = secim;
            giris.olusturma = form;
            giris.dugme = tus;
            giris.satir = satir;
            giris.baslik = baslik;
            giris.metin = metin;
            if (!EditorSceneManager.SaveScene(sahne, Yol)) throw new IOException("Sahne yazılamadı.");
        }
    }

    public sealed class KarakterDokulari : AssetPostprocessor
    {
        void OnPreprocessTexture()
        {
            if (!assetPath.StartsWith("Assets/_Korant/Karakter/", StringComparison.Ordinal)) return;
            var t = (TextureImporter)assetImporter;
            t.textureType = TextureImporterType.Default;
            t.mipmapEnabled = false;
            t.isReadable = false;
            t.wrapMode = TextureWrapMode.Clamp;
            t.alphaIsTransparency = true;
            t.sRGBTexture = true;
            t.maxTextureSize = 4096;
            var a = t.GetPlatformTextureSettings("Android");
            a.overridden = true;
            a.maxTextureSize = 4096;
            a.format = assetPath.EndsWith("_kur.png") || assetPath.EndsWith("_secim.png")
                ? TextureImporterFormat.ASTC_6x6 : TextureImporterFormat.ASTC_4x4;
            t.SetPlatformTextureSettings(a);
        }
    }
}
