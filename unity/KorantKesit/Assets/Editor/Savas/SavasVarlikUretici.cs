// Menü: Korant > Savaş varlıklarını üret
// Yer tutucu savaş varlıklarını Assets/_Korant/Savas/ altına üretir; gerçek 3B varlık gelince YALNIZ bu varlıklar düzenlenir:
//   Animasyon/SavasTemelAnimator.controller  durum adları = AnimasyonAdi (bekleme … giris), her durumda boş "yer_<ad>" klibi
//                                             (AnimasyonSeti'ndeki gerçek klip AnimatorOverrideController ile yerine konur)
//   Animasyon/AnimasyonSeti_Xbot.asset        Xbot.glb'nin gömülü Legacy klipleri (idle/walk/agree); geri kalanı kodla yer tutucu
//   Animasyon/AnimasyonSeti_YerTutucu.asset   boş set (ilkel gövdeler; süre/vuruş anı ayarı için)
//   Malzemeler/SavasGovde.mat, SavasHalka.mat URP Lit (boyanan gövde) / URP Unlit saydam (seçim halkası)
//   Karakterler/*.asset                       KarakterTanimi: sınıf başına (Xbot), yaratık türü × saldırı tarzı, anıt, varsayılanlar
//   Veri/SinifGorselHaritasi.asset            karakter_kimlikleri.json'daki her anahtar → tanım (+ renk/ölçek)
//   Veri/SavasAyarlari.asset                  temel animator + malzemeler
// Var olan varlıklara DOKUNMAZ (elle yapılan değişiklikler korunur); haritaya yalnız eksik anahtarlar eklenir.
// "Yeniden üret (üzerine yaz)" bütün üretilen varlıkları ilk hâline döndürür (GUID'ler korunur, sahne bağları kopmaz).
using System;
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEditor.Animations;
using UnityEngine;
using Object = UnityEngine.Object;

namespace Korant.Savas.Araclar
{
    public static class SavasVarlikUretici
    {
        public const string Kok = "Assets/_Korant/Savas";
        public const string VeriKlasoru = Kok + "/Veri";
        public const string KarakterKlasoru = Kok + "/Karakterler";
        public const string AnimasyonKlasoru = Kok + "/Animasyon";
        public const string YerTutucuKlipKlasoru = AnimasyonKlasoru + "/YerTutucu";
        public const string MalzemeKlasoru = Kok + "/Malzemeler";
        public const string KimlikDosyasi = Kok + "/karakter_kimlikleri.json";
        public const string AyarlarYolu = VeriKlasoru + "/SavasAyarlari.asset";
        public const string HaritaYolu = VeriKlasoru + "/SinifGorselHaritasi.asset";
        public const string AnimatorYolu = AnimasyonKlasoru + "/SavasTemelAnimator.controller";

        /// <summary>StreamingAssets'e göre yer tutucu insansı model (Mixamo X Bot, MIT; three.js örneklerinden).</summary>
        public const string XbotAdresi = "modeller/Xbot.glb";

        const string InsansiTur = "insansi";

        [MenuItem("Korant/Savaş varlıklarını üret", priority = 40)]
        static void Menu()
        {
            Uret(false, out _, out var harita);
            Selection.activeObject = harita;
        }

        [MenuItem("Korant/Savaş varlıklarını yeniden üret (üzerine yaz)", priority = 41)]
        static void MenuUstuneYaz()
        {
            if (!EditorUtility.DisplayDialog("Savaş varlıkları",
                    "Üretilen bütün savaş varlıkları (tanımlar, setler, harita, malzemeler, animator) ilk hâline döner. Elle yapılan değişiklikler kaybolur.",
                    "Üzerine yaz", "Vazgeç")) return;
            Uret(true, out _, out var harita);
            Selection.activeObject = harita;
        }

        /// <summary>Bütün savaş varlıklarını üretir (ustuneYaz: false → var olanlar korunur, haritaya eksik anahtarlar eklenir).</summary>
        public static void Uret(bool ustuneYaz, out SavasAyarlari ayarlar, out SinifGorselHaritasi harita)
        {
            Klasor(VeriKlasoru);
            Klasor(KarakterKlasoru);
            Klasor(YerTutucuKlipKlasoru);
            Klasor(MalzemeKlasoru);

            var govde = Al(MalzemeKlasoru + "/SavasGovde.mat", ustuneYaz, GovdeMalzemesi);
            var halka = Al(MalzemeKlasoru + "/SavasHalka.mat", ustuneYaz, HalkaMalzemesi);
            var animator = TemelAnimator(ustuneYaz);

            var xbotSeti = Al(AnimasyonKlasoru + "/AnimasyonSeti_Xbot.asset", ustuneYaz, () =>
            {
                var s = ScriptableObject.CreateInstance<AnimasyonSeti>();
                // Xbot.glb klipleri: idle, walk, run, agree, headShake, sad_pose, sneak_pose. Savaş jestleri (saldırı, büyü, vurulma, ölüm,
                // dirilme) Xbot'ta yok: YerTutucuAnimasyon kodla oynatır. Gerçek Humanoid klipler gelince "klip" alanı doldurulur.
                s.Ata(AnimasyonAdi.Bekleme, null, "idle");
                s.Ata(AnimasyonAdi.Giris, null, "walk");
                s.Ata(AnimasyonAdi.Zafer, null, "agree");
                return s;
            });
            var bosSet = Al(AnimasyonKlasoru + "/AnimasyonSeti_YerTutucu.asset", ustuneYaz, () => ScriptableObject.CreateInstance<AnimasyonSeti>());

            ayarlar = Al(AyarlarYolu, ustuneYaz, () => ScriptableObject.CreateInstance<SavasAyarlari>());
            if (ayarlar.TemelAnimator == null || ayarlar.GovdeMalzemesi == null || ayarlar.HalkaMalzemesi == null)
            {
                ayarlar.Ayarla(ayarlar.TemelAnimator != null ? ayarlar.TemelAnimator : animator,
                    ayarlar.GovdeMalzemesi != null ? ayarlar.GovdeMalzemesi : govde,
                    ayarlar.HalkaMalzemesi != null ? ayarlar.HalkaMalzemesi : halka);
                EditorUtility.SetDirty(ayarlar);
            }

            var kimlik = KimlikleriOku();
            var kayitlar = new List<SinifGorselHaritasi.Kayit>();
            var tanimlar = new Dictionary<string, KarakterTanimi>(StringComparer.Ordinal);

            KarakterTanimi Tanim(string ad, string model, YerTutucuSekli sekil, Color renk, Color ikincil, AnimasyonSeti set, SaldiriTarzi tarz,
                float olcek = 1f)
            {
                if (tanimlar.TryGetValue(ad, out var t)) return t;
                t = Al(KarakterKlasoru + "/" + ad + ".asset", ustuneYaz, () =>
                {
                    var y = ScriptableObject.CreateInstance<KarakterTanimi>();
                    float boy = model != null ? 1.8f : IlkelYaratikKurucu.Boy(sekil);
                    y.Ayarla(null, model, sekil, boy, olcek, renk, ikincil, model != null ? 0.85f : 1f, set, tarz, HalkaYaricapi(sekil));
                    return y;
                });
                tanimlar[ad] = t;
                return t;
            }

            // --- kahramanlar: sınıf başına bir Xbot tanımı; taraf (hizip) renkleri haritada ---
            foreach (var s in Nesneler(kimlik, "siniflar"))
            {
                string id = SavasJson.Metin(s, "id");
                if (string.IsNullOrEmpty(id)) continue;
                var gorunum = SavasJson.Sozluk(s, "gorunum");
                Renkler(gorunum, "ocak", out var r1, out var r2);
                var t = Tanim("Kahraman_" + id, XbotAdresi, YerTutucuSekli.Insansi, r1, r2, xbotSeti, SinifTarzi(id, s));
                kayitlar.Add(new SinifGorselHaritasi.Kayit(SinifGorselHaritasi.OnekSinif + id, t, false, r1, r2, 1f));
                if (gorunum == null) continue;
                foreach (var hizip in gorunum.Keys)
                {
                    Renkler(gorunum, hizip, out var h1, out var h2);
                    kayitlar.Add(new SinifGorselHaritasi.Kayit(SinifGorselHaritasi.OnekSinif + id + ":" + hizip, t, true, h1, h2, 1f));
                }
            }

            // --- yaratıklar: insansılar Xbot (boyalı), diğer türler ilkel siluet; tanım tür × saldırı tarzı başına bir tane ---
            foreach (var m in Nesneler(kimlik, "canavarlar"))
            {
                string id = SavasJson.Metin(m, "id");
                if (string.IsNullOrEmpty(id)) continue;
                string tur = SavasJson.Metin(m, "tur", InsansiTur);
                var tarz = SilahTarzi(SavasJson.Metin(m, "silah"));
                bool insansi = tur == InsansiTur;
                var sekil = TurSekli(tur);
                string ad = "Canavar_" + tur + (tarz == SaldiriTarzi.YakinDovus ? "" : "_" + tarz);
                var r1 = Renk(SavasJson.Metin(m, "renk"), new Color(0.45f, 0.42f, 0.4f));
                var r2 = Renk(SavasJson.Metin(m, "renk2"), r1 * 0.6f);
                var t = Tanim(ad, insansi ? XbotAdresi : null, sekil, r1, r2, insansi ? xbotSeti : bosSet, tarz);
                if (id == BandikutKur.Id)
                {
                    var kurt = BandikutKur.Kurt.Uret(t, ustuneYaz);
                    kayitlar.Add(new SinifGorselHaritasi.Kayit(SinifGorselHaritasi.KulKurdu, kurt, false,
                        kurt.Renk, kurt.IkincilRenk, 1f));
                    t = BandikutKur.Bandikut.Uret(t, ustuneYaz);
                }
                float olcek = (float)SavasJson.Sayi(m, "olcek", 1);
                kayitlar.Add(new SinifGorselHaritasi.Kayit(SinifGorselHaritasi.OnekMob + id, t, true, r1, r2, olcek > 0f ? olcek : 1f));
            }

            // --- özel birimler (Sınır Anıtı) ---
            var anit = Tanim("Ozel_Anit", null, YerTutucuSekli.Anit, new Color(0.55f, 0.52f, 0.47f), new Color(0.95f, 0.62f, 0.2f), bosSet,
                SaldiriTarzi.Buyu);
            bool anitVar = false;
            foreach (var o in Nesneler(kimlik, "ozel"))
            {
                string anahtar = SavasJson.Metin(o, "anahtar");
                if (anahtar != SinifGorselHaritasi.Anit) continue;
                float olcek = (float)SavasJson.Sayi(o, "olcek", 1);
                kayitlar.Add(new SinifGorselHaritasi.Kayit(anahtar, anit, false, anit.Renk, anit.IkincilRenk, olcek > 0f ? olcek : 1f));
                anitVar = true;
            }
            if (!anitVar) kayitlar.Add(new SinifGorselHaritasi.Kayit(SinifGorselHaritasi.Anit, anit, false, anit.Renk, anit.IkincilRenk, 1f));

            var vKahraman = Tanim("Varsayilan_Kahraman", XbotAdresi, YerTutucuSekli.Insansi, new Color(0.55f, 0.58f, 0.65f),
                new Color(0.3f, 0.32f, 0.36f), xbotSeti, SaldiriTarzi.YakinDovus);
            var vCanavar = Tanim("Varsayilan_Canavar", XbotAdresi, YerTutucuSekli.Insansi, new Color(0.4f, 0.36f, 0.32f),
                new Color(0.25f, 0.2f, 0.18f), xbotSeti, SaldiriTarzi.YakinDovus);
            var vBoss = Tanim("Varsayilan_Boss", XbotAdresi, YerTutucuSekli.Insansi, new Color(0.35f, 0.12f, 0.12f),
                new Color(0.9f, 0.6f, 0.15f), xbotSeti, SaldiriTarzi.YakinDovus, 1.35f);

            harita = Al(HaritaYolu, ustuneYaz, () => ScriptableObject.CreateInstance<SinifGorselHaritasi>());
            int eklenen = HaritayiBirlestir(harita, kayitlar, vKahraman, vCanavar, vBoss, anit, ustuneYaz);

            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            Debug.Log("[Savas] varlıklar hazır: " + tanimlar.Count + " karakter tanımı, haritada " + harita.Kayitlar.Count + " anahtar (" + eklenen +
                      " yeni) · " + Kok + (ustuneYaz ? " · üzerine yazıldı" : ""));
        }

        // ------------------------------------------------------------------ harita

        static int HaritayiBirlestir(SinifGorselHaritasi harita, List<SinifGorselHaritasi.Kayit> uretilen, KarakterTanimi kahraman,
            KarakterTanimi canavar, KarakterTanimi boss, KarakterTanimi ozel, bool ustuneYaz)
        {
            var sonuc = new List<SinifGorselHaritasi.Kayit>();
            var anahtarlar = new HashSet<string>(StringComparer.Ordinal);
            if (!ustuneYaz && harita.Kayitlar != null)
            {
                for (int i = 0; i < harita.Kayitlar.Count; i++)
                {
                    var k = harita.Kayitlar[i];
                    if (k == null || string.IsNullOrEmpty(k.Anahtar) || !anahtarlar.Add(k.Anahtar)) continue;
                    // Yalnız eski paylaşılan ilkel tanımı yükselt. Özel model ve eşlemeleri koru.
                    if (BandikutKur.EskiKayit(k))
                    {
                        var yeni = uretilen.Find(x => x.Anahtar == k.Anahtar);
                        if (yeni != null)
                        {
                            sonuc.Add(new SinifGorselHaritasi.Kayit(k.Anahtar, yeni.Tanim, k.RenkUstune,
                                k.Renk, k.IkincilRenk, k.OlcekCarpani));
                            continue;
                        }
                    }
                    sonuc.Add(k);
                }
            }
            int eklenen = 0;
            foreach (var k in uretilen)
            {
                if (!anahtarlar.Add(k.Anahtar)) continue;
                sonuc.Add(k);
                eklenen++;
            }
            sonuc.Sort((a, b) => string.CompareOrdinal(a.Anahtar, b.Anahtar));

            // Var olan varsayılanlar korunur (elle değiştirilmiş olabilir); boş olanlar doldurulur.
            var so = new SerializedObject(harita);
            KarakterTanimi Mevcut(string alan, KarakterTanimi yeni)
            {
                var p = so.FindProperty(alan);
                var eski = p != null ? p.objectReferenceValue as KarakterTanimi : null;
                return !ustuneYaz && eski != null ? eski : yeni;
            }
            var vk = Mevcut("varsayilanKahraman", kahraman);
            var vc = Mevcut("varsayilanCanavar", canavar);
            var vb = Mevcut("varsayilanBoss", boss);
            var vo = Mevcut("varsayilanOzel", ozel);
            harita.Ayarla(sonuc.ToArray(), vk, vc, vb, vo);
            EditorUtility.SetDirty(harita);
            return eklenen;
        }

        // ------------------------------------------------------------------ animator ve malzemeler

        /// <summary>Durumları AnimasyonAdi olan temel kontrolcü. Geçişler yok: AnimatorSurucusu CrossFadeInFixedTime ile sürer.</summary>
        static AnimatorController TemelAnimator(bool ustuneYaz)
        {
            var klipler = new AnimationClip[AnimasyonAdlari.Sayi];
            for (int i = 0; i < klipler.Length; i++)
            {
                var ad = (AnimasyonAdi)i;
                klipler[i] = Al(YerTutucuKlipKlasoru + "/" + AnimatorSurucusu.YerTutucuOnek + AnimasyonAdlari.Ad(ad) + ".anim", ustuneYaz, () =>
                {
                    var k = new AnimationClip { frameRate = 30f };
                    var ayar = AnimationUtility.GetAnimationClipSettings(k);
                    ayar.loopTime = AnimasyonAdlari.Dongulu(ad);
                    AnimationUtility.SetAnimationClipSettings(k, ayar);
                    return k;
                });
            }

            var ac = AssetDatabase.LoadAssetAtPath<AnimatorController>(AnimatorYolu);
            if (ac != null && !ustuneYaz) return ac;
            if (ac == null) ac = AnimatorController.CreateAnimatorControllerAtPath(AnimatorYolu);
            if (ac.layers.Length == 0) ac.AddLayer("Base Layer");
            var sm = ac.layers[0].stateMachine;
            var eskiler = sm.states;
            for (int i = 0; i < eskiler.Length; i++) sm.RemoveState(eskiler[i].state);
            for (int i = 0; i < klipler.Length; i++)
            {
                var ad = (AnimasyonAdi)i;
                var durum = sm.AddState(AnimasyonAdlari.Ad(ad), new Vector3(260f + (i % 2) * 240f, 40f + (i / 2) * 70f, 0f));
                durum.motion = klipler[i];
                durum.writeDefaultValues = true;
                if (ad == AnimasyonAdi.Bekleme) sm.defaultState = durum;
            }
            EditorUtility.SetDirty(ac);
            return ac;
        }

        static Material GovdeMalzemesi()
        {
            var m = new Material(SavasMalzemeleri.Bul("Universal Render Pipeline/Lit", "Universal Render Pipeline/Simple Lit", "Standard"));
            if (m.HasProperty("_Smoothness")) m.SetFloat("_Smoothness", 0.25f);
            SavasMalzemeleri.RenkVer(m, Color.white);
            m.enableInstancing = true;
            return m;
        }

        static Material HalkaMalzemesi()
        {
            var m = new Material(SavasMalzemeleri.Bul("Universal Render Pipeline/Unlit", "Sprites/Default"));
            SavasMalzemeleri.SaydamYap(m);
            SavasMalzemeleri.RenkVer(m, Color.white);
            return m;
        }

        // ------------------------------------------------------------------ kimlik verisi

        static Dictionary<string, object> KimlikleriOku()
        {
            if (!File.Exists(KimlikDosyasi))
            {
                Debug.LogWarning("[Savas] " + KimlikDosyasi + " yok (node unity/tools/karakter_kimlikleri.mjs); yalnız varsayılan tanımlar üretiliyor.");
                return new Dictionary<string, object>();
            }
            try { return SavasJson.Nesne(File.ReadAllText(KimlikDosyasi)) ?? new Dictionary<string, object>(); }
            catch (Exception e)
            {
                Debug.LogError("[Savas] " + KimlikDosyasi + " okunamadı: " + e.Message);
                return new Dictionary<string, object>();
            }
        }

        static IEnumerable<Dictionary<string, object>> Nesneler(Dictionary<string, object> d, string alan)
        {
            var l = SavasJson.Liste(d, alan);
            if (l == null) yield break;
            for (int i = 0; i < l.Count; i++)
                if (l[i] is Dictionary<string, object> o) yield return o;
        }

        static void Renkler(Dictionary<string, object> gorunum, string hizip, out Color ana, out Color ikincil)
        {
            var g = gorunum != null ? SavasJson.Sozluk(gorunum, hizip) : null;
            ana = Renk(SavasJson.Metin(g, "zirh"), new Color(0.55f, 0.58f, 0.65f));
            // pelerin taraf rengini en iyi taşır (ocak kızıl, sancak mavi); yoksa vurgu / süsleme
            ikincil = Renk(SavasJson.Metin(g, "pelerin") ?? SavasJson.Metin(g, "vurgu") ?? SavasJson.Metin(g, "suslem"), ana * 0.6f);
        }

        static Color Renk(string hex, Color varsayilan)
        {
            if (!string.IsNullOrEmpty(hex) && ColorUtility.TryParseHtmlString(hex, out var c)) return c;
            return varsayilan;
        }

        static SaldiriTarzi SinifTarzi(string id, Dictionary<string, object> sinif)
        {
            if (id == "priest" || id == "mage") return SaldiriTarzi.Buyu;
            var silahlar = SavasJson.Liste(sinif, "silahlar");
            if (silahlar != null && silahlar.Count > 0 && silahlar[0] is string ilk) return SilahTarzi(ilk);
            return SaldiriTarzi.YakinDovus;
        }

        static SaldiriTarzi SilahTarzi(string silah)
        {
            switch (silah)
            {
                case "staff": return SaldiriTarzi.Buyu;
                case "bow": return SaldiriTarzi.Uzaktan;
                default: return SaldiriTarzi.YakinDovus;
            }
        }

        /// <summary>karakter_kimlikleri.json "tur" (web'deki look.kind) → ilkel siluet.</summary>
        public static YerTutucuSekli TurSekli(string tur)
        {
            switch (tur)
            {
                case InsansiTur: return YerTutucuSekli.Insansi;
                case "quad": return YerTutucuSekli.DortAyakli;
                case "worm": return YerTutucuSekli.Solucan;
                case "dragon": return YerTutucuSekli.Ejder;
                case "centaur": return YerTutucuSekli.Sentor;
                case "scorpion": return YerTutucuSekli.Akrep;
                case "spider": return YerTutucuSekli.Orumcek;
                case "bird": return YerTutucuSekli.Kus;
                case "serpent": return YerTutucuSekli.Yilan;
                case "insect": return YerTutucuSekli.Bocek;
                case "monument": return YerTutucuSekli.Anit;
                default:
                    Debug.LogWarning("[Savas] bilinmeyen yaratık türü '" + tur + "': dört ayaklı siluet kullanılıyor (TurSekli'ne ekleyin).");
                    return YerTutucuSekli.DortAyakli;
            }
        }

        static float HalkaYaricapi(YerTutucuSekli s)
        {
            switch (s)
            {
                case YerTutucuSekli.Insansi: return 0.6f;
                case YerTutucuSekli.Ejder: return 1.4f;
                case YerTutucuSekli.Anit: return 1.3f;
                case YerTutucuSekli.DortAyakli:
                case YerTutucuSekli.Sentor: return 0.9f;
                case YerTutucuSekli.Akrep:
                case YerTutucuSekli.Orumcek: return 0.8f;
                default: return 0.7f;
            }
        }

        // ------------------------------------------------------------------ varlık yardımcıları

        /// <summary>Yoksa üretir; varsa ustuneYaz ile içeriğini yeniler (GUID aynı kalır), değilse dokunmaz.</summary>
        internal static T Al<T>(string yol, bool ustuneYaz, Func<T> uret) where T : Object
        {
            var mevcut = AssetDatabase.LoadAssetAtPath<T>(yol);
            if (mevcut != null && !ustuneYaz) return mevcut;
            var yeni = uret();
            yeni.name = Path.GetFileNameWithoutExtension(yol);
            if (mevcut == null)
            {
                AssetDatabase.CreateAsset(yeni, yol);
                return yeni;
            }
            EditorUtility.CopySerialized(yeni, mevcut);
            mevcut.name = yeni.name;
            EditorUtility.SetDirty(mevcut);
            Object.DestroyImmediate(yeni);
            return mevcut;
        }

        /// <summary>"Assets/a/b/c" klasörlerini (yoksa) AssetDatabase ile kurar.</summary>
        public static void Klasor(string yol)
        {
            if (AssetDatabase.IsValidFolder(yol)) return;
            int bol = yol.LastIndexOf('/');
            string ust = yol.Substring(0, bol);
            Klasor(ust);
            AssetDatabase.CreateFolder(ust, yol.Substring(bol + 1));
        }
    }
}
