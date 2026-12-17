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
        [Serializable] sealed class Dilimler { public Vector4[] kenarlar; }
        [Serializable] sealed class Krallar { public string[] edran, volgar; }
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
            if (!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) return;
            Kur();
            SavasKur();
            EditorSceneManager.OpenScene(Yol);
        }
        public const string Savas = "Assets/Scenes/YerelSavas.unity";
        public static void SavasKur()
        {
            Korant.Savas.Araclar.SavasSahnesiKurulum.Kur();
            if (!Korant.Savas.EfektKamera.Editor.EfektKameraKurulum.Kur() ||
                !Korant.Savas.Arayuz.Araclar.SavasHudKurulum.Ekle())
                throw new InvalidOperationException("Savaş kamerası veya HUD kurulamadı.");
            var yon = UnityEngine.Object.FindFirstObjectByType<Korant.Savas.SavasYonetmeni>();
            var so = new SerializedObject(yon);
            so.FindProperty("otomatikBasla").boolValue = false;
            so.FindProperty("demoKipi").boolValue = false;
            so.FindProperty("demoTekrarSuresi").floatValue = 0;
            so.ApplyModifiedPropertiesWithoutUndo();
            if (!EditorSceneManager.SaveScene(yon.gameObject.scene, Savas))
                throw new IOException("Yerel savaş kaydedilemedi.");
        }

        public static void Kur()
        {
            AssetDatabase.Refresh(ImportAssetOptions.ForceSynchronousImport);
            void GorunusDosyasi(string ad)
            {
                string yol=Kok+"Resources/KorantFigur/"+ad+".bytes";
                if(AssetDatabase.GetMainAssetTypeAtPath(yol)!=typeof(TextAsset))
                    throw new FileNotFoundException("Görünüş katmanı bulunamadı "+yol);
            }
            foreach (var h in new[]{"sancak","ocak"})
                foreach (var c in new[]{"warrior","rogue","mage","priest"})
                    foreach (var g in new[]{"m","f"})
                        GorunusDosyasi(h+"_"+c+"_"+g);
            for(int i=1;i<=9;i++) GorunusDosyasi("hair_"+i);
            for(int i=1;i<=6;i++) GorunusDosyasi("beard_"+i);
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
            giris.koru = Cift("koru");
            giris.sehir = Cift("sehir");
            giris.diyarSimgeleri=Resim("diyar_simgeleri");
            var parcalar=new System.Collections.Generic.List<Texture2D>();
            foreach(var parca in new[]{"karakter_karti","sehir_basligi","kaynak_grubu","sohbet_cercevesi",
                "alt_kisayol_bari","savas_butonu","savas_butonu_hover","savas_butonu_pressed"})
                parcalar.AddRange(Cift(parca));
            giris.sehirParcalari=parcalar.ToArray();
            giris.oba = Cift("oba");
            giris.kral = Cift("kral");
            var sozler = JsonUtility.FromJson<Krallar>(Getir<TextAsset>(Kok+"krallar.json").text);
            giris.edran = sozler.edran;
            giris.volgar = sozler.volgar;
            giris.pazar = Resim("pazar");
            giris.yashka = Resim("yashka");
            giris.izci = Resim("izci");
            giris.panel = Resim("diyalog");
            giris.mahzen=Resim("mahzen");
            giris.taslar=new Texture2D[7];
            for(int i=0;i<7;i++) giris.taslar[i]=Resim("tas"+i);
            giris.secim = secim;
            giris.olusturma = form;
            giris.dugme = tus;
            giris.satir = satir;
            var dilimler = JsonUtility.FromJson<Dilimler>(Getir<TextAsset>(Kok+"dilimler.json").text);
            if (dilimler?.kenarlar == null || dilimler.kenarlar.Length != 4)
                throw new InvalidDataException("İki halk için çerçeve ve başlık kesimleri gerekli.");
            giris.kenarlar = dilimler.kenarlar;
            giris.cerceveler = Cift("cerceve");
            giris.kemerler = Cift("kemer");
            giris.yolSimgeleri = new[]{Resim("yol_sefer"),Resim("yol_kesif"),Resim("yol_zindan"),Resim("yol_arena")};
            giris.vsAmblem=Resim("vs_amblem");
            giris.vsDost=Resim("vs_bg_ally");
            giris.vsDusman=Resim("vs_bg_enemy");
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
