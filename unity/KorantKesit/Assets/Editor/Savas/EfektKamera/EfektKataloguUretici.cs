// Savaş efekt katalogunu web eşlemesinden ÜRETİR.
// Kaynak: Assets/_Korant/Savas/Efekt/efekt_eslemesi.json — unity/tools/EfektTest/efekt_eslemesi.mjs web istemcisinden (oyun-son/js/fx.js,
// fx-table.js, combat.js, savas-kamera.js, p35-fx-dizin.js; shared/skills.js …) çıkarır. Bu betik o JSON'dan şunları kurar:
//   Seritler/*.png   içe aktarma ayarları (mipmap yok, kenar sıkıştırma, sRGB, 4096'ya kadar)
//   Malzemeler/      şerit başına toplamalı URP Particles/Unlit malzemesi + yumuşak nokta (toplamalı ve duman)
//   Tanimlar/*.asset EfektTanimi (JSON'daki her tanım)
//   EfektKatalogu.asset (anahtar → tanım, tür varsayılanları, genel varsayılan, kademe bütçeleri)
// Yeniden üretim var olan varlıkları yerinde günceller (GUID korunur, sahnedeki bağlantılar kopmaz); kademe bütçeleri korunur.
// JSON'da artık olmayan tanım varlıkları silinmez, uyarılır.
using System;
using System.Collections.Generic;
using System.IO;
using Korant.Savas.Efekt;
using UnityEditor;
using UnityEngine;

namespace Korant.Savas.EfektKamera.Editor
{
    public static class EfektKataloguUretici
    {
        public const string Kok = "Assets/_Korant/Savas/Efekt";
        public const string JsonYolu = Kok + "/efekt_eslemesi.json";
        public const string KatalogYolu = Kok + "/EfektKatalogu.asset";
        const string SeritKlasoru = Kok + "/Seritler";
        const string MalzemeKlasoru = Kok + "/Malzemeler";
        const string TanimKlasoru = Kok + "/Tanimlar";
        const string NoktaYolu = MalzemeKlasoru + "/efekt_yumusak_nokta.png";

        [MenuItem("Korant/Savaş efekt katalogunu üret", priority = 43)]
        public static void Menu()
        {
            var k = Uret();
            if (k != null)
            {
                Selection.activeObject = k;
                EditorGUIUtility.PingObject(k);
            }
        }

        /// <summary>Toplu kip (-executeMethod) için de kullanılabilir. Hata olursa null.</summary>
        public static EfektKatalogu Uret()
        {
            if (!File.Exists(JsonYolu))
            {
                Debug.LogError($"[Efekt] {JsonYolu} yok. Depo kökünden: node unity/tools/EfektTest/efekt_eslemesi.mjs");
                return null;
            }
            EfektEslemeVerisi v;
            try { v = JsonUtility.FromJson<EfektEslemeVerisi>(File.ReadAllText(JsonYolu)); }
            catch (Exception e)
            {
                Debug.LogError($"[Efekt] {JsonYolu} okunamadı: {e.Message}");
                return null;
            }
            if (v == null || v.seritler == null || v.tanimlar == null || v.anahtarlar == null)
            {
                Debug.LogError($"[Efekt] {JsonYolu} eksik alanlı.");
                return null;
            }
            Klasor(MalzemeKlasoru);
            Klasor(TanimKlasoru);

            int hata = 0;
            AssetDatabase.StartAssetEditing();
            try
            {
                foreach (var s in v.seritler) DokuAyarla(SeritKlasoru + "/" + s.dosya, Math.Max(s.genislik * s.kare, s.yukseklik));
            }
            finally { AssetDatabase.StopAssetEditing(); }
            var nokta = NoktaDokusu();

            // Malzemeler
            var seritKayitlari = new List<SeritKaydi>();
            foreach (var s in v.seritler)
            {
                var doku = AssetDatabase.LoadAssetAtPath<Texture2D>(SeritKlasoru + "/" + s.dosya);
                if (doku == null)
                {
                    Debug.LogError($"[Efekt] şerit dokusu yok: {SeritKlasoru}/{s.dosya} (node unity/tools/EfektTest/efekt_eslemesi.mjs kopyalar)");
                    hata++;
                }
                seritKayitlari.Add(new SeritKaydi
                {
                    ad = s.ad,
                    doku = doku,
                    malzeme = Malzeme($"{MalzemeKlasoru}/serit_{s.ad}.mat", true, doku),
                    kare = Math.Max(1, s.kare),
                    sure = Math.Max(0.05f, s.kareMs / 1000f),
                    kareGenislik = s.genislik,
                    kareYukseklik = s.yukseklik,
                });
            }
            var toplamali = Malzeme(MalzemeKlasoru + "/parcacik_toplamali.mat", true, nokta);
            var duman = Malzeme(MalzemeKlasoru + "/parcacik_duman.mat", false, nokta);

            // Tanımlar
            var tanimlar = new Dictionary<string, EfektTanimi>(StringComparer.Ordinal);
            var sirali = new List<EfektTanimi>();
            foreach (var tv in v.tanimlar)
            {
                string yol = $"{TanimKlasoru}/{tv.ad}.asset";
                var t = AssetDatabase.LoadAssetAtPath<EfektTanimi>(yol);
                bool yeni = t == null;
                if (yeni) t = ScriptableObject.CreateInstance<EfektTanimi>();
                hata += TanimDoldur(t, tv);
                if (yeni) AssetDatabase.CreateAsset(t, yol);
                else EditorUtility.SetDirty(t);
                tanimlar[tv.ad] = t;
                sirali.Add(t);
            }
            foreach (var guid in AssetDatabase.FindAssets("t:EfektTanimi", new[] { TanimKlasoru }))
            {
                var yol = AssetDatabase.GUIDToAssetPath(guid);
                if (!tanimlar.ContainsKey(Path.GetFileNameWithoutExtension(yol)))
                    Debug.LogWarning($"[Efekt] {yol} artık efekt_eslemesi.json'da yok (silinmedi; kullanılmıyorsa elle silin).");
            }

            // Katalog
            var k = AssetDatabase.LoadAssetAtPath<EfektKatalogu>(KatalogYolu);
            bool yeniKatalog = k == null;
            if (yeniKatalog) k = ScriptableObject.CreateInstance<EfektKatalogu>();
            k.seritler = seritKayitlari.ToArray();
            k.tanimlar = sirali.ToArray();
            var anahtarlar = new List<AnahtarKaydi>();
            foreach (var a in v.anahtarlar)
            {
                bool bos = a.tanim == "bos";
                EfektTanimi t = null;
                if (!bos && !tanimlar.TryGetValue(a.tanim, out t))
                {
                    Debug.LogError($"[Efekt] '{a.anahtar}' anahtarının tanımı yok: {a.tanim}");
                    hata++;
                    continue;
                }
                bool renkVar = Renk(a.renk, out var renk);
                anahtarlar.Add(new AnahtarKaydi { anahtar = a.anahtar, tanim = t, bos = bos, renkVar = renkVar, renk = renk, kaynak = a.kaynak });
            }
            k.anahtarlar = anahtarlar.ToArray();
            var turler = new List<TurKaydi>();
            foreach (var tv in v.turVarsayilanlari ?? Array.Empty<TurVerisi>())
            {
                if (!tanimlar.TryGetValue(tv.tanim, out var t))
                {
                    Debug.LogError($"[Efekt] '{tv.tur}' türünün varsayılan tanımı yok: {tv.tanim}");
                    hata++;
                    continue;
                }
                turler.Add(new TurKaydi { tur = tv.tur, tanim = t });
            }
            k.turVarsayilanlari = turler.ToArray();
            tanimlar.TryGetValue(v.genelVarsayilan ?? "", out k.genelVarsayilan);
            if (k.genelVarsayilan == null) { Debug.LogError("[Efekt] genel varsayılan tanım yok: " + v.genelVarsayilan); hata++; }
            k.parcacikMalzemesi = toplamali;
            k.dumanMalzemesi = duman;
            k.kaynakOzeti = v.kaynakOzeti;
            if (k.kademeler == null || k.kademeler.Length != 3)
                k.kademeler = new[] { EfektKademeleri.Varsayilan(EfektKademesi.Dusuk), EfektKademeleri.Varsayilan(EfektKademesi.Orta), EfektKademeleri.Varsayilan(EfektKademesi.Yuksek) };
            if (yeniKatalog) AssetDatabase.CreateAsset(k, KatalogYolu);
            else EditorUtility.SetDirty(k);
            AssetDatabase.SaveAssets();

            int bosSayi = 0;
            foreach (var a in k.anahtarlar) if (a.bos) bosSayi++;
            string ozet = $"[Efekt] katalog üretildi: {KatalogYolu} · {k.anahtarlar.Length} anahtar ({bosSayi} bilerek görselsiz), {k.tanimlar.Length} tanım, "
                          + $"{k.turVarsayilanlari.Length} tür varsayılanı, {k.seritler.Length} şerit · kaynak {v.kaynakOzeti}";
            if (hata > 0) Debug.LogError(ozet + $" · {hata} HATA (yukarıya bakın)");
            else Debug.Log(ozet);
            return hata > 0 ? null : k;
        }

        static int TanimDoldur(EfektTanimi t, TanimVerisi v)
        {
            int hata = 0;
            t.aciklama = v.aciklama;
            t.sure = v.sure;
            t.eszamanli = Math.Max(1, v.eszamanli);
            t.sarsinti = v.sarsinti;
            t.ekBekleme = v.ekBekleme;
            var s = new List<SeritKatmani>();
            foreach (var k in v.seritler ?? Array.Empty<SeritKatmanVerisi>())
            {
                var y = new SeritKatmani
                {
                    serit = k.serit,
                    boyut = k.boyut,
                    an = (EfektAni)Sira(EfektSozlugu.Anlar, k.an, v.ad, ref hata),
                    yer = (EfektYeri)Sira(EfektSozlugu.Yerler, k.yer, v.ad, ref hata),
                    nokta = (EfektNoktasi)Sira(EfektSozlugu.Noktalar, k.nokta, v.ad, ref hata),
                    yOfset = k.yOfset,
                    parlaklik = k.parlaklik > 0f ? k.parlaklik : 1f,
                    alfa = k.alfa > 0f ? k.alfa : 1f,
                    dongu = k.dongu,
                    donguSuresi = k.donguSuresi,
                    gecikme = k.gecikme,
                    rastgeleDonus = k.rastgeleDonus,
                };
                y.renkVar = Renk(k.renk, out y.renk);
                s.Add(y);
            }
            t.seritler = s.ToArray();
            var p = new List<ParcacikKatmani>();
            foreach (var k in v.parcaciklar ?? Array.Empty<ParcacikKatmanVerisi>())
            {
                var y = new ParcacikKatmani
                {
                    bicim = (ParcacikBicimi)Sira(EfektSozlugu.Bicimler, k.bicim, v.ad, ref hata),
                    sayi = Math.Max(1, k.sayi),
                    boyut = k.boyut,
                    hiz = k.hiz,
                    omur = Math.Max(0.05f, k.omur),
                    yercekimi = k.yercekimi,
                    yayilma = k.yayilma > 0f ? k.yayilma : 1f,
                    an = (EfektAni)Sira(EfektSozlugu.Anlar, k.an, v.ad, ref hata),
                    yer = (EfektYeri)Sira(EfektSozlugu.Yerler, k.yer, v.ad, ref hata),
                    nokta = (EfektNoktasi)Sira(EfektSozlugu.Noktalar, k.nokta, v.ad, ref hata),
                    yOfset = k.yOfset,
                    gecikme = k.gecikme,
                };
                y.renkVar = Renk(k.renk, out y.renk);
                p.Add(y);
            }
            t.parcaciklar = p.ToArray();
            var m = v.mermi;
            t.mermi = new MermiKatmani();
            if (m != null)
            {
                t.mermi.tur = (MermiTuru)Sira(EfektSozlugu.Mermiler, m.tur, v.ad, ref hata);
                t.mermi.sabitSure = m.sabitSure;
                t.mermi.hiz = m.hiz;
                t.mermi.enAz = m.enAz;
                t.mermi.enCok = m.enCok > 0f ? m.enCok : 1.2f;
                t.mermi.yay = m.yay;
                t.mermi.boyut = m.boyut;
                t.mermi.renkVar = Renk(m.renk, out t.mermi.renk);
                t.mermi.serit = m.serit;
                t.mermi.iz = m.iz;
                if (m.ofset != null && m.ofset.Length == 3) t.mermi.ofset = new Vector3(m.ofset[0], m.ofset[1], m.ofset[2]);
            }
            var i = v.isik;
            t.isik = new IsikKatmani();
            if (i != null && i.yogunluk > 0f && Renk(i.renk, out var ir))
            {
                t.isik.etkin = true;
                t.isik.renk = ir;
                t.isik.yogunluk = i.yogunluk;
                t.isik.menzil = i.menzil;
                t.isik.sure = i.sure;
                t.isik.an = (EfektAni)Sira(EfektSozlugu.Anlar, i.an, v.ad, ref hata);
            }
            return hata;
        }

        static int Sira(string[] tablo, string deger, string tanim, ref int hata)
        {
            int i = EfektSozlugu.Sira(tablo, deger);
            if (i >= 0) return i;
            Debug.LogError($"[Efekt] '{tanim}' tanımında bilinmeyen değer: '{deger}' (beklenen: {string.Join(", ", tablo)})");
            hata++;
            return 0;
        }

        static bool Renk(string s, out Color c)
        {
            if (RenkKodu.Coz(s, out float r, out float g, out float b, out float a))
            {
                c = new Color(r, g, b, a);
                return true;
            }
            c = Color.white;
            return false;
        }

        static void DokuAyarla(string yol, int enBuyuk)
        {
            var imp = AssetImporter.GetAtPath(yol) as TextureImporter;
            if (imp == null) return;
            int boy = 2048;
            while (boy < enBuyuk && boy < 8192) boy *= 2;
            bool degisti = imp.textureType != TextureImporterType.Default || imp.mipmapEnabled || !imp.alphaIsTransparency
                           || imp.wrapMode != TextureWrapMode.Clamp || imp.npotScale != TextureImporterNPOTScale.None || imp.maxTextureSize != boy || !imp.sRGBTexture;
            if (!degisti) return;
            imp.textureType = TextureImporterType.Default;
            imp.sRGBTexture = true;
            imp.alphaSource = TextureImporterAlphaSource.FromInput;
            imp.alphaIsTransparency = true;
            imp.mipmapEnabled = false;           // şerit kareleri komşu kareye taşmasın
            imp.wrapMode = TextureWrapMode.Clamp;
            imp.filterMode = FilterMode.Bilinear;
            imp.npotScale = TextureImporterNPOTScale.None;   // sancak/mesale 1536 px: ölçeklenirse kare sınırları kayar
            imp.maxTextureSize = boy;
            imp.textureCompression = TextureImporterCompression.Compressed;
            imp.SaveAndReimport();
        }

        static Texture2D NoktaDokusu()
        {
            if (!File.Exists(NoktaYolu))
            {
                var t = EfektMalzemesi.YumusakNokta(64);
                File.WriteAllBytes(NoktaYolu, t.EncodeToPNG());
                UnityEngine.Object.DestroyImmediate(t);
                AssetDatabase.ImportAsset(NoktaYolu, ImportAssetOptions.ForceSynchronousImport);
            }
            var imp = AssetImporter.GetAtPath(NoktaYolu) as TextureImporter;
            if (imp != null && (!imp.alphaIsTransparency || imp.wrapMode != TextureWrapMode.Clamp))
            {
                imp.alphaIsTransparency = true;
                imp.wrapMode = TextureWrapMode.Clamp;
                imp.mipmapEnabled = true;
                imp.SaveAndReimport();
            }
            return AssetDatabase.LoadAssetAtPath<Texture2D>(NoktaYolu);
        }

        static Material Malzeme(string yol, bool toplamali, Texture doku)
        {
            var m = AssetDatabase.LoadAssetAtPath<Material>(yol);
            if (m == null)
            {
                m = EfektMalzemesi.Olustur(toplamali, doku, Path.GetFileNameWithoutExtension(yol));
                AssetDatabase.CreateAsset(m, yol);
            }
            else
            {
                var sh = Shader.Find(EfektMalzemesi.UrpParcacik);
                if (sh != null && m.shader != sh) m.shader = sh;
                EfektMalzemesi.Ayarla(m, toplamali, doku);
                EditorUtility.SetDirty(m);
            }
            if (m.shader == null || m.shader.name != EfektMalzemesi.UrpParcacik)
                Debug.LogWarning($"[Efekt] {yol}: '{EfektMalzemesi.UrpParcacik}' bulunamadı, {(m.shader != null ? m.shader.name : "(yok)")} kullanıldı (URP etkin mi?).");
            return m;
        }

        public static void Klasor(string yol)
        {
            if (AssetDatabase.IsValidFolder(yol)) return;
            string ust = Path.GetDirectoryName(yol)?.Replace('\\', '/');
            if (!string.IsNullOrEmpty(ust)) Klasor(ust);
            AssetDatabase.CreateFolder(ust, Path.GetFileName(yol));
        }
    }
}
