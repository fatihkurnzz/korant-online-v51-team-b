// Menü: Korant > Proje standartlarını uygula
// Rehberdeki (unity/GECIS_REHBERI.md) "Motor ve proje ayarları" standartlarını uygular:
//  - Assets/_Korant/Ayarlar/ altında 3 URP asset + renderer (Dusuk / Orta / Yuksek) ve Orta/Yuksek için bloom'lu Volume profili,
//  - Quality Settings'te aynı adlı 3 seviye (her birine kendi URP asset'i), GraphicsSettings varsayılanı = Orta,
//  - Linear renk uzayı, Android Vulkan + OpenGLES3, iOS Metal, IL2CPP + ARM64, Incremental GC, Android min API ≥ 24,
//  - çalışma anında üretilen malzemelerin gölgelendiricilerinin derlemeye girmesi (ShaderleriDahilEt).
// Proje açılınca, ayarlar eksikse bir kez kendiliğinden çalışır (KesitKurulum.cs ile aynı desen). Tekrar çalıştırmak zararsızdır.
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Korant.Sahne;
using UnityEditor;
using UnityEditor.Build;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using Object = UnityEngine.Object;

namespace Korant.SahneEditor
{
    [InitializeOnLoad]
    public static class ProjeStandartlari
    {
        public const string AyarKlasoru = "Assets/_Korant/Ayarlar";
        const string Parcacik = "Universal Render Pipeline/Particles/Unlit";
        const string ParcacikYolu = AyarKlasoru + "/Resources/KorantParcacikSaydam.mat";
        const string OtoAnahtar = "Korant.ProjeStandartlari.OtoDenendi";
        const string SvcYolu = AyarKlasoru + "/KorantShaderVaryantlari.shadervariants";
        const string PostIslemVerisi = "Packages/com.unity.render-pipelines.universal/Runtime/Data/PostProcessData.asset";
        const string GltfPaketi = "Packages/com.unity.cloud.gltfast";

        sealed class Kademe
        {
            public string Ad;
            public float RenderOlcegi;
            public int Msaa;               // 1 = kapalı, 2, 4
            public bool Hdr;
            public float GolgeMesafesi;
            public int GolgeCozunurlugu;
            public bool YumusakGolge;
            public bool EkIsikPiksel;      // false: köşe başına (ucuz)
            public int EkIsikSiniri;       // nesne başına ek ışık
            public int KemikEtkisi;        // QualitySettings.skinWeights: 2 / 4
            public float LodBias;
            public bool Bloom;
            public float BloomEsik, BloomYogunluk;
            public bool BloomCeyrek;       // çeyrek çözünürlükten başla (ucuz)
            public int BloomAdim;
        }

        // Rehber: MSAA Dusuk kapalı; HDR yalnız Yuksek; tek kademe (cascade) kısa mesafe gölge; ek ışık nesne başına en çok 2.
        static readonly Kademe[] Kademeler =
        {
            new Kademe { Ad = KaliteYonetici.KademeAdlari[0], RenderOlcegi = 0.8f, Msaa = 1, Hdr = false, GolgeMesafesi = 18f, GolgeCozunurlugu = 512, YumusakGolge = false,
                         EkIsikPiksel = false, EkIsikSiniri = 2, KemikEtkisi = 2, LodBias = 0.7f, Bloom = false },
            new Kademe { Ad = KaliteYonetici.KademeAdlari[1], RenderOlcegi = 0.9f, Msaa = 2, Hdr = false, GolgeMesafesi = 22f, GolgeCozunurlugu = 1024, YumusakGolge = false,
                         EkIsikPiksel = true, EkIsikSiniri = 2, KemikEtkisi = 4, LodBias = 1f,
                         Bloom = true, BloomEsik = 0.85f, BloomYogunluk = 0.5f, BloomCeyrek = true, BloomAdim = 4 },
            new Kademe { Ad = KaliteYonetici.KademeAdlari[2], RenderOlcegi = 1f, Msaa = 4, Hdr = true, GolgeMesafesi = 28f, GolgeCozunurlugu = 2048, YumusakGolge = true,
                         EkIsikPiksel = true, EkIsikSiniri = 2, KemikEtkisi = 4, LodBias = 1.5f,
                         Bloom = true, BloomEsik = 1f, BloomYogunluk = 0.7f, BloomCeyrek = false, BloomAdim = 6 },
        };
        const int VarsayilanKademe = 1; // Orta

        // Built-in hat için çalışma anında Shader.Find ile aranan gölgelendiriciler (Malzemeler.cs eski adları)
        static readonly string[] EskiShaderlar =
        {
            "Standard",
            "Legacy Shaders/Diffuse",
            "Legacy Shaders/Particles/Additive",
            "Legacy Shaders/Particles/Alpha Blended",
        };
        const string HerIkiHatta = "Sprites/Default"; // son çare; her iki hatta çizer, Unity varsayılanında da dahil

        // glTFast varyant koleksiyonu bulunamazsa yedek olarak eklenecek glTFast gölgelendiricileri
        static readonly string[] GltfBuiltIn = { "glTF/PbrMetallicRoughness", "glTF/PbrSpecularGlossiness", "glTF/Unlit" };
        static readonly string[] GltfUrp = { "Shader Graphs/glTF-pbrMetallicRoughness", "Shader Graphs/glTF-pbrSpecularGlossiness", "Shader Graphs/glTF-unlit" };

        static ProjeStandartlari()
        {
            EditorApplication.delayCall += OtoUygula;
        }

        static void OtoUygula()
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode) return;
            if (SessionState.GetBool(OtoAnahtar, false)) return;
            if (EditorApplication.isCompiling || EditorApplication.isUpdating)
            {
                EditorApplication.delayCall += OtoUygula;
                return;
            }
            if (Uygulanmis()) return;
            SessionState.SetBool(OtoAnahtar, true);
            try { Uygula(); }
            catch (Exception e) { Debug.LogException(e); }
        }

        /// <summary>Ayarlar zaten yerindeyse otomatik çalışma atlanır (menüden her zaman çalıştırılabilir).</summary>
        static bool Uygulanmis()
        {
            if (!(GraphicsSettings.defaultRenderPipeline is UniversalRenderPipelineAsset)) return false;
            if (PlayerSettings.colorSpace != ColorSpace.Linear) return false;
            if (!PlayerSettings.gcIncremental) return false;
            var adlar = QualitySettings.names;
            if (adlar.Length != Kademeler.Length) return false;
            for (int i = 0; i < adlar.Length; i++)
                if (adlar[i] != Kademeler[i].Ad || AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>(AssetYolu(Kademeler[i])) == null) return false;
            return AssetDatabase.LoadAssetAtPath<ShaderVariantCollection>(SvcYolu) != null &&
                   AssetDatabase.LoadAssetAtPath<Material>(ParcacikYolu) != null;
        }

        [MenuItem("Korant/Proje standartlarını uygula")]
        public static void Uygula()
        {
            KlasorOlustur(AyarKlasoru);

            var assetler = new UniversalRenderPipelineAsset[Kademeler.Length];
            for (int i = 0; i < Kademeler.Length; i++) assetler[i] = UrpAssetiHazirla(Kademeler[i]);
            AssetDatabase.SaveAssets();

            KaliteSeviyeleri(assetler);
            GraphicsSettings.defaultRenderPipeline = assetler[VarsayilanKademe];

            OyuncuAyarlari();
            ShaderleriDahilEt();

            AssetDatabase.SaveAssets();
            Debug.Log("[Standart] URP + kalite kademeleri (" + string.Join("/", Kademeler.Select(k => k.Ad)) + ") ve oyuncu ayarları uygulandı. " +
                      "Varsayılan: " + Kademeler[VarsayilanKademe].Ad + ".");
        }

        // ---------- URP asset'leri ----------

        static UniversalRenderPipelineAsset UrpAssetiHazirla(Kademe k)
        {
            string assetYolu = AssetYolu(k);
            string rendererYolu = AyarKlasoru + "/URP_" + k.Ad + "_Renderer.asset";

            var renderer = AssetDatabase.LoadAssetAtPath<UniversalRendererData>(rendererYolu);
            if (renderer == null)
            {
                renderer = ScriptableObject.CreateInstance<UniversalRendererData>();
                renderer.postProcessData = AssetDatabase.LoadAssetAtPath<PostProcessData>(PostIslemVerisi);
                if (renderer.postProcessData == null)
                    Debug.LogWarning("[Standart] URP PostProcessData bulunamadı (" + PostIslemVerisi + "); renderer'da son işlem kapalı kalabilir.");
                AssetDatabase.CreateAsset(renderer, rendererYolu);
            }

            var asset = AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>(assetYolu);
            if (asset == null)
            {
                asset = UniversalRenderPipelineAsset.Create(renderer);
                AssetDatabase.CreateAsset(asset, assetYolu);
            }

            // Açık API'si olan ayarlar
            asset.renderScale = k.RenderOlcegi;
            asset.msaaSampleCount = k.Msaa;
            asset.supportsHDR = k.Hdr;
            asset.shadowDistance = k.GolgeMesafesi;
            asset.shadowCascadeCount = 1;
            asset.mainLightShadowmapResolution = k.GolgeCozunurlugu;
            asset.maxAdditionalLightsCount = k.EkIsikSiniri;
            asset.useSRPBatcher = true;
            asset.supportsDynamicBatching = false;
            asset.supportsCameraDepthTexture = false;
            asset.supportsCameraOpaqueTexture = false;
            asset.volumeProfile = k.Bloom ? BloomProfili(k) : null;
            EditorUtility.SetDirty(asset);

            // Ayarlayıcısı internal olanlar: serileştirilmiş alan adlarıyla (URP 17.0 UniversalRenderPipelineAsset.cs)
            var so = new SerializedObject(asset);
            so.Update();
            Yaz(so, "m_MainLightRenderingMode", p => p.intValue = (int)LightRenderingMode.PerPixel);
            Yaz(so, "m_MainLightShadowsSupported", p => p.boolValue = true);
            Yaz(so, "m_AdditionalLightsRenderingMode", p => p.intValue = (int)(k.EkIsikPiksel ? LightRenderingMode.PerPixel : LightRenderingMode.PerVertex));
            Yaz(so, "m_AdditionalLightShadowsSupported", p => p.boolValue = false);
            Yaz(so, "m_AnyShadowsSupported", p => p.boolValue = true);
            Yaz(so, "m_SoftShadowsSupported", p => p.boolValue = k.YumusakGolge);
            so.ApplyModifiedPropertiesWithoutUndo();
            return asset;
        }

        static string AssetYolu(Kademe k) => AyarKlasoru + "/URP_" + k.Ad + ".asset";

        static VolumeProfile BloomProfili(Kademe k)
        {
            string yol = AyarKlasoru + "/URP_" + k.Ad + "_Volume.asset";
            var profil = AssetDatabase.LoadAssetAtPath<VolumeProfile>(yol);
            if (profil == null)
            {
                profil = ScriptableObject.CreateInstance<VolumeProfile>();
                AssetDatabase.CreateAsset(profil, yol);
            }
            if (!profil.TryGet(out Bloom bloom))
            {
                bloom = profil.Add<Bloom>(true);
                bloom.name = nameof(Bloom);
                bloom.hideFlags = HideFlags.HideInInspector | HideFlags.HideInHierarchy;
                AssetDatabase.AddObjectToAsset(bloom, profil);
            }
            bloom.active = true;
            bloom.SetAllOverridesTo(false);
            bloom.threshold.Override(k.BloomEsik);
            bloom.intensity.Override(k.BloomYogunluk);
            bloom.scatter.Override(0.65f);
            bloom.highQualityFiltering.Override(false); // mobil: düşük kaliteli süzme
            bloom.downscale.Override(k.BloomCeyrek ? BloomDownscaleMode.Quarter : BloomDownscaleMode.Half);
            bloom.maxIterations.Override(k.BloomAdim);
            EditorUtility.SetDirty(bloom);
            EditorUtility.SetDirty(profil);
            return profil;
        }

        // ---------- Quality Settings ----------

        static void KaliteSeviyeleri(UniversalRenderPipelineAsset[] assetler)
        {
            var qs = AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/QualitySettings.asset").FirstOrDefault();
            if (qs == null) { Debug.LogWarning("[Standart] QualitySettings.asset açılamadı; kalite seviyelerini elle kurun."); return; }
            var so = new SerializedObject(qs);
            var dizi = so.FindProperty("m_QualitySettings");
            if (dizi == null || !dizi.isArray) { Debug.LogWarning("[Standart] m_QualitySettings bulunamadı."); return; }

            int n = Kademeler.Length;
            if (dizi.arraySize == 0) dizi.InsertArrayElementAtIndex(0);
            while (dizi.arraySize < n) dizi.InsertArrayElementAtIndex(dizi.arraySize - 1); // sonuncunun kopyası
            dizi.arraySize = n;                                                             // fazlası silinir

            for (int i = 0; i < n; i++)
            {
                var k = Kademeler[i];
                var e = dizi.GetArrayElementAtIndex(i);
                Yaz(e, "name", p => p.stringValue = k.Ad);
                Yaz(e, "customRenderPipeline", p => p.objectReferenceValue = assetler[i]);
                Yaz(e, "vSyncCount", p => p.intValue = 0);              // kare hızı Application.targetFrameRate ile
                Yaz(e, "skinWeights", p => p.intValue = k.KemikEtkisi);
                Yaz(e, "lodBias", p => p.floatValue = k.LodBias);
                Yaz(e, "antiAliasing", p => p.intValue = 0);            // URP'de MSAA asset'ten gelir
                Yaz(e, "softParticles", p => p.boolValue = false);
                Yaz(e, "realtimeReflectionProbes", p => p.boolValue = false);
                Yaz(e, "excludedTargetPlatforms", p => p.arraySize = 0); // her seviye her platformda seçilebilir
            }

            Yaz(so, "m_CurrentQuality", p => p.intValue = VarsayilanKademe);
            var platform = so.FindProperty("m_PerPlatformDefaultQuality");
            if (platform != null && platform.isArray)
                for (int i = 0; i < platform.arraySize; i++)
                {
                    var deger = platform.GetArrayElementAtIndex(i).FindPropertyRelative("second");
                    if (deger != null) deger.intValue = VarsayilanKademe;
                }
            so.ApplyModifiedPropertiesWithoutUndo();
            QualitySettings.SetQualityLevel(VarsayilanKademe, true);
        }

        // ---------- Oyuncu ayarları ----------

        static void OyuncuAyarlari()
        {
            PlayerSettings.colorSpace = ColorSpace.Linear;
            PlayerSettings.gcIncremental = true;

            PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.Android, false);
            PlayerSettings.SetGraphicsAPIs(BuildTarget.Android, new[] { GraphicsDeviceType.Vulkan, GraphicsDeviceType.OpenGLES3 });
            PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.iOS, false);
            PlayerSettings.SetGraphicsAPIs(BuildTarget.iOS, new[] { GraphicsDeviceType.Metal });

            // KesitKurulum de ayarlar; burada yalnız eksikse düzeltilir (mevcut değer korunur)
            if (PlayerSettings.GetScriptingBackend(NamedBuildTarget.Android) != ScriptingImplementation.IL2CPP)
                PlayerSettings.SetScriptingBackend(NamedBuildTarget.Android, ScriptingImplementation.IL2CPP);
            if (PlayerSettings.Android.targetArchitectures != AndroidArchitecture.ARM64)
                PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64;
            if ((int)PlayerSettings.Android.minSdkVersion < 24)
                PlayerSettings.Android.minSdkVersion = (AndroidSdkVersions)24;
            if (PlayerSettings.GetScriptingBackend(NamedBuildTarget.iOS) != ScriptingImplementation.IL2CPP)
                PlayerSettings.SetScriptingBackend(NamedBuildTarget.iOS, ScriptingImplementation.IL2CPP);
        }

        // ---------- Gölgelendiricilerin derlemeye girmesi ----------

        /// <summary>
        /// Çalışma anında Shader.Find ile bulunan gölgelendiriciler derlemede atılmasın.
        /// URP: Malzemeler.SablonMalzemeler()'den bir ShaderVariantCollection üretilip "Preloaded Shaders"a eklenir.
        /// Gerekçe: URP Lit/Particles'ı "Always Included Shaders"a koymak bütün shader_feature birleşimlerini derler
        /// (derleme süresi ve boyut patlar); koleksiyon yalnız kullandığımız anahtar sözcük birleşimlerini garanti eder,
        /// açılışta ısıtılır (ilk efekt takılmaz) ve Resources klasörü gerektirmez. Built-in kalıntıları çıkarılır.
        /// Built-in hat etkinse eski davranış: eski gölgelendiriciler "Always Included"a eklenir.
        /// </summary>
        public static void ShaderleriDahilEt()
        {
            var gs = AssetDatabase.LoadAssetAtPath<GraphicsSettings>("ProjectSettings/GraphicsSettings.asset");
            if (gs == null) { Debug.LogWarning("[Standart] GraphicsSettings bulunamadı; gölgelendiricileri elle ekleyin."); return; }
            bool urp = GraphicsSettings.defaultRenderPipeline is UniversalRenderPipelineAsset;
            var so = new SerializedObject(gs);
            var dahil = so.FindProperty("m_AlwaysIncludedShaders");
            var onYuklu = so.FindProperty("m_PreloadedShaders");
            if (dahil == null || onYuklu == null) { Debug.LogWarning("[Standart] GraphicsSettings alanları bulunamadı."); return; }

            // 1) Kesitin kendi malzemeleri
            foreach (var ad in EskiShaderlar)
            {
                if (urp) DiziyeCikar(dahil, Shader.Find(ad));
                else DiziyeEkle(dahil, Shader.Find(ad));
            }
            DiziyeEkle(dahil, Shader.Find(HerIkiHatta));
            if (urp)
            {
                // URP parçacıklarının ForwardLit geçişinde LightMode yok, SRPDefaultUnlit kullanılır.
                // Önceki bir kurulumdan kalmış tüm varyantları derleme zorlamasını kaldır.
                DiziyeCikar(dahil, Shader.Find(Parcacik));
                var eksik = new List<Shader>();
                var svc = KorantVaryantlari(eksik);
                if (svc != null) DiziyeEkle(onYuklu, svc);
                foreach (var s in eksik)
                {
                    Debug.LogWarning("[Standart] '" + s.name + "' varyant koleksiyonuna eklenemedi; 'Always Included Shaders'a konuyor (bütün varyantlar derlenir).");
                    DiziyeEkle(dahil, s);
                }
            }
            else
            {
                DiziyeCikar(onYuklu, AssetDatabase.LoadAssetAtPath<ShaderVariantCollection>(SvcYolu));
            }

            // 2) glTFast: etkin hatta uyan kendi varyant koleksiyonu "Preloaded Shaders"a (glTFast belgelerindeki öneri)
            int gltfSvc = 0;
            foreach (var guid in AssetDatabase.FindAssets("t:ShaderVariantCollection", new[] { GltfPaketi }))
            {
                var yol = AssetDatabase.GUIDToAssetPath(guid);
                var ad = Path.GetFileNameWithoutExtension(yol).ToLowerInvariant();
                if (ad.Contains("hdrp") || ad.Contains("highdefinition")) continue;
                bool urpKoleksiyonu = ad.Contains("urp") || ad.Contains("universal");
                var koleksiyon = AssetDatabase.LoadAssetAtPath<ShaderVariantCollection>(yol);
                if (koleksiyon == null) continue;
                if (urpKoleksiyonu == urp) { DiziyeEkle(onYuklu, koleksiyon); gltfSvc++; }
                else DiziyeCikar(onYuklu, koleksiyon);
            }
            foreach (var ad in urp ? GltfBuiltIn : GltfUrp) DiziyeCikar(dahil, Shader.Find(ad));
            if (urp)
            {
                // glTFast 6.8.0 yalnız dışa aktarım koleksiyonu içerir. Android'de bütün
                // Shader Graph kombinasyonlarını zorlamak yerine kullanılan GLB malzemelerini tut.
                foreach (var ad in GltfUrp) DiziyeCikar(dahil, Shader.Find(ad));
                if (gltfSvc == 0)
                {
                    var hedef = AssetDatabase.LoadAssetAtPath<ShaderVariantCollection>(SvcYolu);
                    if (!hedef) throw new InvalidOperationException("Korant shader koleksiyonu yok.");
                    GlbVaryantlari(hedef);
                    EditorUtility.SetDirty(hedef);
                }
            }
            else if (gltfSvc == 0)
                foreach (var ad in GltfBuiltIn) DiziyeEkle(dahil, Shader.Find(ad));

            so.ApplyModifiedPropertiesWithoutUndo();
        }

        static void GlbVaryantlari(ShaderVariantCollection hedef)
        {
            var gerekli = new HashSet<string>();
            foreach (string yol in Directory.EnumerateFiles(Application.streamingAssetsPath,"*.glb",SearchOption.AllDirectories))
            {
                // Yalnız UTF-8 JSON başlığını oku. Model ağını ve dokuları editöre yükleme.
                using var r = new BinaryReader(File.OpenRead(yol));
                if (r.ReadUInt32()!=0x46546C67 || r.ReadUInt32()!=2 || r.ReadUInt32()!=r.BaseStream.Length)
                    throw new InvalidDataException("GLB başlığı geçersiz: "+yol);
                int n=r.ReadInt32();
                if(n<=0 || n>r.BaseStream.Length-20 || r.ReadUInt32()!=0x4E4F534A)
                    throw new InvalidDataException("GLB JSON bölümü geçersiz: "+yol);
                string json=System.Text.Encoding.UTF8.GetString(r.ReadBytes(n));
                gerekli.Add(GltfUrp[0]);
                if(json.Contains("KHR_materials_pbrSpecularGlossiness")) gerekli.Add(GltfUrp[1]);
                if(json.Contains("KHR_materials_unlit")) gerekli.Add(GltfUrp[2]);
            }
            foreach(string ad in gerekli)
            {
                var shader=Shader.Find(ad);
                if(!shader) throw new InvalidOperationException("GLB shader bulunamadı: "+ad);
                var gecis = new ShaderVariantCollection.ShaderVariant(shader,PassType.ScriptableRenderPipeline);
                if(!hedef.Contains(gecis) && !hedef.Add(gecis))
                    throw new InvalidOperationException("GLB shader eklenemedi: "+ad);
                Debug.Log("[Standart] GLB malzemesi "+ad);
            }
        }

        static ShaderVariantCollection KorantVaryantlari(List<Shader> eksik)
        {
            var svc = AssetDatabase.LoadAssetAtPath<ShaderVariantCollection>(SvcYolu);
            bool yeni = svc == null;
            if (yeni) svc = new ShaderVariantCollection();
            svc.Clear();

            var malzemeler = Malzemeler.SablonMalzemeler();
            try
            {
                bool saydamKaydedildi = false;
                foreach (var m in malzemeler)
                {
                    if (m == null || m.shader == null) continue;
                    if (!m.shader.name.StartsWith("Universal Render Pipeline/", StringComparison.Ordinal))
                        Debug.LogWarning("[Standart] Şablon malzeme URP dışı gölgelendirici kullanıyor: " + m.shader.name + " (URP etkin mi?)");
                    if (m.shader.name == Parcacik)
                    {
                        // URP 17, ForwardLit için saydam yerel anahtarı koleksiyona almıyor.
                        // Alfa ve toplamalı efektlerde anahtar aynı. Blend durumu çalışma anında ayarlanır.
                        if (!m.IsKeywordEnabled("_SURFACE_TYPE_TRANSPARENT"))
                            throw new InvalidOperationException("Parçacık şablonunda saydamlık yok.");
                        if (!saydamKaydedildi)
                        {
                            KlasorOlustur(AyarKlasoru + "/Resources");
                            var kopya = AssetDatabase.LoadAssetAtPath<Material>(ParcacikYolu);
                            if (!kopya) AssetDatabase.CreateAsset(new Material(m), ParcacikYolu);
                            else
                            {
                                kopya.shader = m.shader;
                                kopya.CopyPropertiesFromMaterial(m);
                                EditorUtility.SetDirty(kopya);
                            }
                            saydamKaydedildi = true;
                            Debug.Log("[Standart] URP saydam parçacık malzemesi derlemeye eklendi.");
                        }
                        continue;
                    }
                    var anahtarlar = m.shaderKeywords;
                    int eklenen = 0;
                    foreach (var gecis in new[] { PassType.ScriptableRenderPipeline, PassType.ShadowCaster })
                    {
                        try
                        {
                            var v = new ShaderVariantCollection.ShaderVariant(m.shader, gecis, anahtarlar);
                            svc.Add(v);
                            if (svc.Contains(v)) eklenen++;
                        }
                        catch (ArgumentException) { } // bu geçiş türü bu gölgelendiricide yok (ör. Particles/Unlit gölge atmaz)
                    }
                    if (eklenen == 0 && !eksik.Contains(m.shader)) eksik.Add(m.shader);
                }
            }
            finally
            {
                foreach (var m in malzemeler) if (m != null) Object.DestroyImmediate(m);
            }

            if (yeni) AssetDatabase.CreateAsset(svc, SvcYolu);
            else EditorUtility.SetDirty(svc);
            return svc;
        }

        // ---------- Yardımcılar ----------

        static void KlasorOlustur(string yol)
        {
            if (AssetDatabase.IsValidFolder(yol)) return;
            var ust = Path.GetDirectoryName(yol).Replace('\\', '/');
            KlasorOlustur(ust);
            AssetDatabase.CreateFolder(ust, Path.GetFileName(yol));
        }

        static void Yaz(SerializedObject so, string ad, Action<SerializedProperty> yaz)
        {
            var p = so.FindProperty(ad);
            if (p == null) { Debug.LogWarning("[Standart] Alan bulunamadı: " + so.targetObject.GetType().Name + "." + ad); return; }
            yaz(p);
        }

        static void Yaz(SerializedProperty ebeveyn, string ad, Action<SerializedProperty> yaz)
        {
            var p = ebeveyn.FindPropertyRelative(ad);
            if (p == null) { Debug.LogWarning("[Standart] Kalite alanı bulunamadı: " + ad); return; }
            yaz(p);
        }

        public static void DiziyeEkle(SerializedProperty dizi, Object nesne)
        {
            if (nesne == null) return;
            for (int i = 0; i < dizi.arraySize; i++)
                if (dizi.GetArrayElementAtIndex(i).objectReferenceValue == nesne) return;
            int n = dizi.arraySize;
            dizi.InsertArrayElementAtIndex(n);
            dizi.GetArrayElementAtIndex(n).objectReferenceValue = nesne;
        }

        public static void DiziyeCikar(SerializedProperty dizi, Object nesne)
        {
            if (nesne == null) return;
            for (int i = dizi.arraySize - 1; i >= 0; i--)
                if (dizi.GetArrayElementAtIndex(i).objectReferenceValue == nesne)
                {
                    // Eski Unity sürümlerinde nesne referanslı elemanın ilk silinmesi yalnız null'lar; önce null'layıp silmek her sürümde kaldırır
                    dizi.GetArrayElementAtIndex(i).objectReferenceValue = null;
                    dizi.DeleteArrayElementAtIndex(i);
                }
        }
    }
}
