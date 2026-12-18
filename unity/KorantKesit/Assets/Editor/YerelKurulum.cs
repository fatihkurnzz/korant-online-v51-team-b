using System;
using System.IO;
using System.Linq;
using Korant.Sahne;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.U2D;
using UnityEditor.U2D;

namespace Korant.SahneEditor
{
    public static class YerelKurulum
    {
        [Serializable] sealed class Dilimler { public string[] parcalar; public Vector4[] kenarlar; }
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

        // Sıra, karakter_sahnesi.mjs içindeki kenarlar ve YerelGiris.halk ile aynıdır.
        static readonly string[] PencereAdlari = { "sancak_cerceve", "ocak_cerceve", "sancak_kemer", "ocak_kemer" };
        internal static bool PencereParcasi(string yol) =>
            Array.Exists(PencereAdlari, ad => yol == Kok + ad + ".png");

        static Sprite[] PencereAtlasiniKur()
        {
            const string atlasYolu = Kok + "YerelPencere.spriteatlasv2";
            var veri = JsonUtility.FromJson<Dilimler>(Getir<TextAsset>(Kok+"dilimler.json").text);
            var kesimler = veri?.kenarlar;
            if (kesimler == null || kesimler.Length != PencereAdlari.Length || veri.parcalar?.Length != kesimler.Length)
                throw new InvalidDataException("Pencere kesimleri eksik. node unity/tools/karakter_sahnesi.mjs çalıştırın.");

            var yollar = Array.ConvertAll(PencereAdlari, ad => Kok + ad + ".png");
            var kenarlar = new Vector4[yollar.Length];
            var yogunluk = new float[yollar.Length];
            for (int i = 0; i < yollar.Length; i++)
            {
                if (veri.parcalar[i] != PencereAdlari[i])
                    throw new InvalidDataException("Pencere kesim sırası uyuşmuyor " + yollar[i]);
                var t = AssetImporter.GetAtPath(yollar[i]) as TextureImporter;
                if (!t) throw new FileNotFoundException(yollar[i]);
                t.GetSourceTextureWidthAndHeight(out int en, out int boy);
                var o = kesimler[i];
                var k = new Vector4(Mathf.Round(en*o.x), Mathf.Round(boy*o.y),
                    Mathf.Round(en*o.z), Mathf.Round(boy*o.w));
                if (!(k.x > 0 && k.y > 0 && k.z > 0 && k.w > 0 && k.x+k.z < en && k.y+k.w < boy))
                    throw new InvalidDataException("Geçersiz pencere kesimi " + yollar[i]);
                kenarlar[i] = k;
                // Önceki Sprite.Create ile aynı ekrandaki yan payı koru.
                yogunluk[i] = 100f * k.x / (i < 2 ? 64f : 110f);
                if (t.textureType == TextureImporterType.Sprite && t.spriteImportMode == SpriteImportMode.Single &&
                    t.spriteBorder == k && Mathf.Approximately(t.spritePixelsPerUnit, yogunluk[i])) continue;
                t.textureType = TextureImporterType.Sprite;
                t.spriteImportMode = SpriteImportMode.Single;
                t.spriteBorder = k;
                t.spritePixelsPerUnit = yogunluk[i];
                t.SaveAndReimport();
            }
            Korant.Varlik.UiIceAktarim.AtlasYaz(atlasYolu, Array.ConvertAll(yollar, Getir<Texture2D>));
            var atlas = Getir<SpriteAtlas>(atlasYolu);
            SpriteAtlasUtility.PackAtlases(new[] { atlas }, EditorUserBuildSettings.activeBuildTarget, false);
            // Paketleme sprite'ları bellekten çıkarabilir. Sahneye sonrasında yeniden yükle.
            atlas = Getir<SpriteAtlas>(atlasYolu);
            var parcalar = Array.ConvertAll(yollar, Getir<Sprite>);
            if (atlas.spriteCount != parcalar.Length)
                throw new InvalidDataException("Yerel pencere atlasına dört parça paketlenemedi.");
            for (int i = 0; i < parcalar.Length; i++)
            {
                var sprite = parcalar[i];
                if (!atlas.CanBindTo(sprite) || sprite.border != kenarlar[i] ||
                    !Mathf.Approximately(sprite.pixelsPerUnit, yogunluk[i]))
                    throw new InvalidDataException("Pencere atlası veya kesim uyuşmazlığı " + yollar[i]);
            }
            return parcalar;
        }

        [MenuItem("Korant/Yerel karakter sahnesini kur")]
        public static void Menuden()
        {
            if (!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) return;
            KurulumuBaslat();
        }

        static bool tmpBekleniyor;
        // ImportPackage asenkrondur. Font üretimine ancak paket tamamlanınca geçilir.
        public static void KurulumuBaslat()
        {
            if (tmpBekleniyor) return;
            if (Resources.Load<TMPro.TMP_Settings>("TMP Settings")) { Hazirla(); return; }
            var ugui = UnityEditor.PackageManager.PackageInfo.FindForAssetPath("Packages/com.unity.ugui");
            string kaynak = Path.Combine(ugui.resolvedPath,"Package Resources","TMP Essential Resources.unitypackage");
            if (!File.Exists(kaynak)) throw new FileNotFoundException("TMP kaynak paketi eksik.", kaynak);
            tmpBekleniyor = true;
            double son = EditorApplication.timeSinceStartup + 120;
            void Tamamla()
            {
                if (EditorApplication.timeSinceStartup < son &&
                    (EditorApplication.isUpdating || !File.Exists("Assets/TextMesh Pro/Resources/TMP Settings.asset"))) return;
                EditorApplication.update -= Tamamla;
                tmpBekleniyor = false;
                if (EditorApplication.isPlayingOrWillChangePlaymode || !EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) return;
                Hazirla();
            }
            try { AssetDatabase.ImportPackage(kaynak,false); EditorApplication.update += Tamamla; }
            catch { tmpBekleniyor=false; throw; }
        }

        // İlk kurulumda eksik dosyaları üret. Sonraki açılış ve derlemelerde sanatçının sahnesini koru.
        public static void Hazirla()
        {
            if (!Resources.Load<TMPro.TMP_Settings>("TMP Settings"))
                throw new InvalidOperationException("Önce TextMesh Pro Essential Resources paketini içe aktarın.");
            if (!UnityEngine.Rendering.GraphicsSettings.defaultRenderPipeline) ProjeStandartlari.Uygula();
            const string yazi = "Assets/_Korant/Fonts/SDF/Cinzel-Bold SDF.asset";
            bool fontKur = !File.Exists(yazi);
            if (fontKur) Korant.Varlik.YaziTipiUretici.Uret();
            if (!File.Exists(yazi)) throw new InvalidOperationException("Oyun yazı tipleri hazırlanamadı.");
            if (fontKur || !File.Exists(Korant.Savas.Arayuz.Araclar.SavasHudUretici.SembolYolu))
                Korant.Savas.Arayuz.Araclar.SavasHudUretici.SembolKur();
            if ((fontKur || !File.Exists(Korant.Savas.Arayuz.Araclar.SavasHudYollari.HudPrefabYolu)) &&
                !Korant.Savas.Arayuz.Araclar.SavasHudUretici.Uret())
                throw new InvalidOperationException("Savaş arayüzü hazırlanamadı.");
            if (!File.Exists(Yol)) Kur();
            if (!File.Exists(Savas)) SavasKur();
            Korant.Savas.Araclar.KorBaltaKur.BosPaletleriOnar();
            var diger = EditorBuildSettings.scenes.Where(s => s.path != Yol && s.path != Savas &&
                s.path != "Assets/Scenes/Kesit.unity");
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(Yol,true),
                new EditorBuildSettingsScene(Savas,true) }.Concat(diger).ToArray();
            EditorSceneManager.OpenScene(Yol);
            AssetDatabase.SaveAssets();
        }
        public const string Savas = "Assets/Scenes/YerelSavas.unity";
        public static void SavasKur()
        {
            if (!AssetDatabase.IsValidFolder("Assets/Scenes")) AssetDatabase.CreateFolder("Assets","Scenes");
            Korant.Savas.Araclar.SavasSahnesiKurulum.Kur();
            if (!Korant.Savas.EfektKamera.Editor.EfektKameraKurulum.Kur() ||
                !Korant.Savas.Arayuz.Araclar.SavasHudKurulum.Ekle())
                throw new InvalidOperationException("Savaş kamerası veya HUD kurulamadı.");
            var yon = UnityEngine.Object.FindFirstObjectByType<Korant.Savas.SavasYonetmeni>();
            var dinleyici = UnityEngine.Object.FindFirstObjectByType<AudioListener>();
            if (!dinleyici || dinleyici.gameObject.scene!=yon.gameObject.scene || !dinleyici.GetComponent<Camera>())
                throw new InvalidOperationException("Savaş kamerasının ses dinleyicisi bulunamadı.");
            dinleyici.gameObject.AddComponent<SesCikisi>();
            dinleyici.gameObject.AddComponent<SavasIsimasi>();
            var so = new SerializedObject(yon);
            so.FindProperty("otomatikBasla").boolValue = false;
            so.FindProperty("demoKipi").boolValue = false;
            so.FindProperty("demoTekrarSuresi").floatValue = 0;
            so.ApplyModifiedPropertiesWithoutUndo();
            if (!EditorSceneManager.SaveScene(yon.gameObject.scene, Savas))
                throw new IOException("Yerel savaş kaydedilemedi.");
        }

        static int OnizlemeKatmani()
        {
            int katman=LayerMask.NameToLayer("Preview");
            if(katman>=0) return katman;
            var ayarlar=new SerializedObject(AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/TagManager.asset")[0]);
            var liste=ayarlar.FindProperty("layers");
            for(int i=8;i<liste.arraySize;i++)
            {
                var yer=liste.GetArrayElementAtIndex(i);
                if(!string.IsNullOrEmpty(yer.stringValue)) continue;
                yer.stringValue="Preview";
                ayarlar.ApplyModifiedPropertiesWithoutUndo();
                AssetDatabase.SaveAssets();
                return i;
            }
            Debug.LogWarning("Preview katmanı için boş yer yok. Çanta sabit portre kullanacak.");
            return -1;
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
            var kabuk = PencereAtlasiniKur();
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
            kamera.gameObject.AddComponent<SesCikisi>();
            var giris = new GameObject("Korant").AddComponent<YerelGiris>();
            int katman=OnizlemeKatmani();
            if(katman>=0) kamera.cullingMask&=~(1<<katman);
            Korant.Savas.Araclar.SavasVarlikUretici.Uret(false,out _,out var harita);
            giris.savasGorselleri=harita;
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
            giris.diyarHaritasi = Resim("diyar_haritasi");
            giris.yashka = Resim("yashka");
            giris.izci = Resim("izci");
            giris.kulKurduPortresi = Getir<Texture2D>("Assets/_Korant/Savas/KulKurdu/Portre.png");
            giris.panel = Resim("diyalog");
            giris.mahzen=Resim("mahzen");
            giris.taslar=new Texture2D[7];
            for(int i=0;i<7;i++) giris.taslar[i]=Resim("tas"+i);
            giris.secim = secim;
            giris.olusturma = form;
            giris.dugme = tus;
            giris.satir = satir;
            giris.kabuk = kabuk;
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
            if (!assetPath.StartsWith("Assets/_Korant/Karakter/", StringComparison.Ordinal) &&
                assetPath!="Assets/_Korant/Arma/Resources/KorantArma.png") return;
            var t = (TextureImporter)assetImporter;
            if (YerelKurulum.PencereParcasi(assetPath))
            {
                t.textureType = TextureImporterType.Sprite;
                t.spriteImportMode = SpriteImportMode.Single;
                t.npotScale = TextureImporterNPOTScale.None;
                var ayar = new TextureImporterSettings();
                t.ReadTextureSettings(ayar);
                ayar.spriteMeshType = SpriteMeshType.FullRect;
                ayar.spriteGenerateFallbackPhysicsShape = false;
                t.SetTextureSettings(ayar);
            }
            else t.textureType = TextureImporterType.Default;
            bool harita=assetPath.EndsWith("/diyar_haritasi.png",StringComparison.Ordinal);
            if(harita)
            {
                t.npotScale=TextureImporterNPOTScale.None;
                t.filterMode=FilterMode.Trilinear;
            }
            t.mipmapEnabled = harita;
            t.isReadable = false;
            t.wrapMode = TextureWrapMode.Clamp;
            t.alphaIsTransparency = true;
            t.sRGBTexture = true;
            t.maxTextureSize = 4096;
            var a = t.GetPlatformTextureSettings("Android");
            a.overridden = true;
            a.maxTextureSize = 4096;
            a.format = harita || assetPath.EndsWith("_kur.png") || assetPath.EndsWith("_secim.png")
                ? TextureImporterFormat.ASTC_6x6 : TextureImporterFormat.ASTC_4x4;
            t.SetPlatformTextureSettings(a);
        }
    }
}
