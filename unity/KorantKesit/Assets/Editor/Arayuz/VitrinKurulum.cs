// "Korant/Vitrin sahnesini kur": unity/kabul/vitrin.html'in Unity karşılığı. Sahne (pencere | dugmeler | modal), halk
// (Elentha | Kragmir) ve ekran boyutu (880x406 | 667x375) seçilir; öğeler vitrin_duzeni.json dikdörtgenlerine yerleşir.
//
// Tuval: vitrin_duzeni "tuval_unity" (880x406 → 1760×812, 667x375 → 1334×750). Web 667x375'te yüksekliği 750 birim
// kullanır; çekirdek ArayuzKoku (1760×812, Match=1) aynı ekranda 1444×812 verirdi. Karşılaştırma web ile birebir olsun
// diye vitrin kendi tuvalini kurar: ConstantPixelSize, ölçek = piksel genişliği / tuval_unity genişliği (=0,5: 1 CSS px = 2 birim).
//
// Yerleşim: pencere/modal kabuğu prefabın kendi çapalarıyla (BilesenUretici: aynı JSON'dan CapaUyumu) kurulur; sayfa
// içindeki öğeler (başlık, liste satırları, ipucu, düğme ızgarası, kartlar, rozetler) JSON dikdörtgenine mutlak konur.
// Basılı öğeler: web :active .96 ölçek uygular (jetonlarda yok) → Unity'de normal boyut, aynı merkez; görünüm farkı
// karşılaştırmada beklenen sapmadır.
// Metinler vitrin.html işaretlemesinden (içerik verisi, ölçü değil). Simgeler (SVG) aktarılmadı: yer tutucu.
// Not: Unity Editor'da çalıştırılarak doğrulanmadı.
using System;
using System.Collections.Generic;
using Korant.Arayuz.Bilesenler;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;

namespace Korant.Arayuz.Araclar
{
    public sealed class VitrinKurulumu
    {
        public Scene Sahne;
        public Camera Kamera;
        public Canvas Tuval;
        public int PikselG, PikselYuk;
        public readonly List<string> Uyarilar = new List<string>();
    }

    public static class VitrinKurulum
    {
        public static readonly string[] Sahneler = { "pencere", "dugmeler", "modal" };
        public static readonly string[] Boyutlar = { "880x406", "667x375" };

        // vitrin.html içeriği (metin verisi)
        sealed class SatirVerisi
        {
            public string Baslik, Aciklama, Madalyon;
            public int[] Nadirlik;
        }

        static readonly Dictionary<string, SatirVerisi> Satirlar = new Dictionary<string, SatirVerisi>
        {
            ["liste@normal"] = new SatirVerisi { Baslik = "Kül Kulesi seferi", Aciklama = "12 dalga dayan; her dalga bir bileği taşı verir.", Nadirlik = new[] { 1 } },
            ["liste@kilitli"] = new SatirVerisi { Baslik = "Gök Yarığı", Aciklama = "Yalnızca cumartesi ve pazar açılır.", Nadirlik = new int[0] },
            ["liste@normal2"] = new SatirVerisi { Baslik = "Günlük sandık", Aciklama = "Ödül hazır.", Nadirlik = new[] { 0, 2 } },
        };

        static readonly string[] NadirlikAdlari = { "Standart", "Nadir", "Eşsiz" };

        static readonly (string id, string etiket, string ikon, string kucuk, bool kapali)[] Sekmeler =
        {
            ("all", "Hepsi", "bag", null, false),
            ("wpn", "Silah", "sword", null, false),
            ("arm", "Zırh", "shield", "12 eşya", false),
            ("jw", "Takı", "ring", null, true),
        };

        const string SeciliSekme = "all", BasiliSekme = "arm";
        const string KaynakMetni = "5.051.500";
        const string ModalMetni = "Bu eşya 120 akçeye satılacak. Emin misin?";

        [MenuItem("Korant/Vitrin sahnesini kur")]
        static void Menu() => EditorWindow.GetWindow<VitrinPenceresi>(true, "Vitrin sahnesi");

        /// <summary>Komut satırı: -executeMethod Korant.Arayuz.Araclar.VitrinKurulum.KomutSatiri -sahne pencere -taraf Elentha -boyut 880x406</summary>
        public static void KomutSatiri()
        {
            var sahne = EditorOrtak.Arguman("-sahne") ?? Sahneler[0];
            var boyut = EditorOrtak.Arguman("-boyut") ?? Boyutlar[0];
            var taraf = Enum.TryParse(EditorOrtak.Arguman("-taraf") ?? "", true, out Taraf t) ? t : Taraf.Elentha;
            var k = Kur(sahne, taraf, boyut);
            if (k == null)
            {
                EditorApplication.Exit(1);
                return;
            }

            EditorOrtak.Klasor(System.IO.Path.GetDirectoryName(EditorOrtak.VitrinSahnesi).Replace('\\', '/'));
            EditorSceneManager.SaveScene(k.Sahne, EditorOrtak.VitrinSahnesi);
        }

        /// <summary>Yeni (kaydedilmemiş) sahne kurar. Hata → null (günlükte nedeni).</summary>
        public static VitrinKurulumu Kur(string sahneAdi, Taraf taraf, string boyut)
        {
            var duzen = VitrinDuzeni.Coz(EditorOrtak.Oku(EditorOrtak.VitrinDuzeniYolu, true));
            var vs = duzen.Bul(sahneAdi, taraf, boyut);
            if (vs == null)
            {
                Debug.LogError($"[Vitrin] vitrin_duzeni.json'da yok: {sahneAdi}/{taraf}/{boyut}");
                return null;
            }

            var elentha = AssetDatabase.LoadAssetAtPath<TemaVarligi>(EditorOrtak.TemaYolu(Taraf.Elentha));
            var kragmir = AssetDatabase.LoadAssetAtPath<TemaVarligi>(EditorOrtak.TemaYolu(Taraf.Kragmir));
            if (elentha == null || kragmir == null)
            {
                Debug.LogError("[Vitrin] tema yok: önce 'Korant/UI temalarını jetonlardan üret'");
                return null;
            }

            if (BilesenUretici.Yukle(BilesenUretici.PencereAdi) == null)
            {
                Debug.LogError("[Vitrin] prefab yok: önce 'Korant/UI bileşen prefab'larını üret'");
                return null;
            }

            var (pg, pyuk) = vs.PikselBoyutu();
            var k = new VitrinKurulumu { PikselG = pg, PikselYuk = pyuk };
            k.Sahne = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            var kameraGo = new GameObject("Kamera");
            k.Kamera = kameraGo.AddComponent<Camera>();
            k.Kamera.clearFlags = CameraClearFlags.SolidColor;
            k.Kamera.backgroundColor = ColorUtility.TryParseHtmlString(duzen.Zemin ?? "", out var zemin) ? zemin : Color.black;
            k.Kamera.orthographic = true;
            k.Kamera.cullingMask = 1 << UiKatmani;

            var tuvalGo = new GameObject("Vitrin", typeof(RectTransform)) { layer = UiKatmani };
            k.Tuval = tuvalGo.AddComponent<Canvas>();
            k.Tuval.renderMode = RenderMode.ScreenSpaceCamera;
            k.Tuval.worldCamera = k.Kamera;
            k.Tuval.planeDistance = k.Kamera.nearClipPlane + (k.Kamera.farClipPlane - k.Kamera.nearClipPlane) / 2f;
            var olcek = tuvalGo.AddComponent<CanvasScaler>();
            olcek.uiScaleMode = CanvasScaler.ScaleMode.ConstantPixelSize;
            olcek.scaleFactor = (float)(pg / vs.TuvalG);
            tuvalGo.AddComponent<GraphicRaycaster>();
            var yonetici = tuvalGo.AddComponent<TemaYoneticisi>();
            yonetici.Ayarla(elentha, kragmir);
            yonetici.TarafSec(taraf);
            var kok = (RectTransform)tuvalGo.transform;

            switch (sahneAdi)
            {
                case "pencere":
                case "dugmeler":
                    PencereKur(vs, kok, k);
                    break;
                case "modal":
                    ModalKur(vs, kok, k);
                    break;
                default:
                    k.Uyarilar.Add("bilinmeyen sahne: " + sahneAdi);
                    break;
            }

            Yenile(kok);
            foreach (var u in k.Uyarilar) Debug.LogWarning("[Vitrin] " + u);
            Debug.Log($"[Vitrin] kuruldu: {sahneAdi}/{taraf}/{boyut} (tuval {vs.TuvalG}×{vs.TuvalYuk}, ölçek {olcek.scaleFactor})");
            return k;
        }

        /// <summary>Bütün bileşenleri etkin temayla yeniden çizer ve düzeni hemen hesaplatır (edit modu / toplu çekim).</summary>
        public static void Yenile(RectTransform kok)
        {
            foreach (var b in kok.GetComponentsInChildren<TemaliBilesen>(true)) b.Yenile();
            foreach (var d in kok.GetComponentsInChildren<Dugme>(true)) d.Ciz();
            foreach (var s in kok.GetComponentsInChildren<Sekme>(true)) s.Ciz();
            Canvas.ForceUpdateCanvases();
            LayoutRebuilder.ForceRebuildLayoutImmediate(kok);
            Canvas.ForceUpdateCanvases();
        }

        static int UiKatmani => LayerMask.NameToLayer("UI") >= 0 ? LayerMask.NameToLayer("UI") : 0;

        static GameObject Ornek(string prefabAdi, Transform ebeveyn)
        {
            var prefab = BilesenUretici.Yukle(prefabAdi);
            if (prefab == null) throw new InvalidOperationException("prefab yok: " + BilesenUretici.Yol(prefabAdi));
            return (GameObject)PrefabUtility.InstantiatePrefab(prefab, ebeveyn);
        }

        // ------------------------------------------------------------------ pencere / dugmeler

        static void PencereKur(VitrinSahnesi vs, RectTransform kok, VitrinKurulumu k)
        {
            var p = Ornek(BilesenUretici.PencereAdi, kok).GetComponent<PencereKabugu>();
            BilesenUretici.Doldur((RectTransform)p.transform);
            var ayar = new PencereAyari(vs.Oge("pencere.baslik")?.Metin ?? "");
            if (vs.Oge("sekme.serit") != null)
            {
                ayar.Sekmeler = new List<SekmeAyari>();
                foreach (var s in Sekmeler)
                    ayar.Sekmeler.Add(new SekmeAyari(s.id, s.etiket) { Ikon = s.ikon, Kucuk = s.kucuk, Kapali = s.kapali });
                ayar.Sekme = SeciliSekme;
            }

            p.ModeliBagla(ayar);
            p.KaynakAyarla(KaynakMetni);
            if (p.Serit != null)
                foreach (var s in p.Serit.Sekmeler)
                    if (s.Id == BasiliSekme && vs.Oge("sekme@basili") != null)
                        s.Zorla = ZorlaDurum.Basili;

            var sayfa = vs.Oge("pencere.sayfa");
            if (sayfa == null)
            {
                k.Uyarilar.Add("pencere.sayfa ölçümü yok");
                return;
            }

            foreach (var o in vs.Ogeler)
            {
                var (bilesen, durum) = o.BilesenDurum();
                if (bilesen == "pencere" || bilesen.StartsWith("pencere.", StringComparison.Ordinal) || bilesen.StartsWith("sekme", StringComparison.Ordinal)
                    || bilesen.StartsWith("liste.", StringComparison.Ordinal))
                    continue; // kabuk ya da satır içi parça
                var go = SayfaOgesi(vs, o, bilesen, durum, p.SayfaIcerik, k);
                if (go == null) continue;
                Yerlestir((RectTransform)go.transform, MutlakDikdortgen(vs, o, bilesen, durum), sayfa.Unity);
            }
        }

        static GameObject SayfaOgesi(VitrinSahnesi vs, VitrinOgesi o, string bilesen, string durum, RectTransform ebeveyn, VitrinKurulumu k)
        {
            GorselDurumAdlari.Coz(durum, out var gd);
            if (bilesen.StartsWith("dugme.", StringComparison.Ordinal))
            {
                foreach (DugmeTuru t in Enum.GetValues(typeof(DugmeTuru)))
                {
                    if (Dugme.JetonAdi(t) != bilesen) continue;
                    var d = Ornek(BilesenUretici.DugmeAdi(t), ebeveyn).GetComponent<Dugme>();
                    d.Etiket = o.Metin;
                    d.Zorla = gd == GorselDurum.Basili ? ZorlaDurum.Basili : ZorlaDurum.Yok;
                    d.interactable = gd != GorselDurum.DevreDisi;
                    return d.gameObject;
                }
            }

            switch (bilesen)
            {
                case "baslik.bolum":
                {
                    var b = Ornek(BilesenUretici.BolumBasligiAdi, ebeveyn).GetComponent<BolumBasligi>();
                    b.Metni = o.Metin;
                    return b.gameObject;
                }
                case "ipucu":
                {
                    var i = Ornek(BilesenUretici.IpucuAdi, ebeveyn).GetComponent<Ipucu>();
                    i.Metni = o.Metin;
                    return i.gameObject;
                }
                case "liste":
                    return SatirKur(vs, o, gd, ebeveyn);
                case "kart":
                case "kart2":
                {
                    var kart = Ornek(bilesen == "kart2" ? BilesenUretici.Kart2Adi : BilesenUretici.KartAdi, ebeveyn).GetComponent<Kart>();
                    kart.Ayarla(bilesen == "kart2" ? "Kart 2" : "Kart", bilesen == "kart2" ? "k-card2" : "k-card");
                    return kart.gameObject;
                }
                case "rozet.cip":
                case "rozet.nadirlik":
                case "rozet.sayi":
                {
                    var tur = bilesen == "rozet.nadirlik" ? RozetTuru.Nadirlik : bilesen == "rozet.sayi" ? RozetTuru.Sayi : RozetTuru.Cip;
                    var r = Ornek(BilesenUretici.RozetAdi(tur), ebeveyn).GetComponent<Rozet>();
                    r.Ayarla(tur, gd, o.Metin);
                    return r.gameObject;
                }
            }

            k.Uyarilar.Add("vitrin öğesi eşlenmedi: " + o.Id);
            return null;
        }

        static GameObject SatirKur(VitrinSahnesi vs, VitrinOgesi o, GorselDurum durum, RectTransform ebeveyn)
        {
            var satir = Ornek(BilesenUretici.ListeSatiriAdi, ebeveyn).GetComponent<ListeSatiri>();
            Satirlar.TryGetValue(o.Id, out var veri);
            veri = veri ?? new SatirVerisi { Nadirlik = new int[0] };
            // satır içi çip ve düğme metinleri JSON'dan (liste.cip@<durum>, liste.dugme*@*)
            string cip = null, dugme = null;
            for (int j = vs.Ogeler.IndexOf(o) + 1; j < vs.Ogeler.Count; j++)
            {
                var x = vs.Ogeler[j];
                if (!x.Id.StartsWith("liste.", StringComparison.Ordinal)) break;
                if (x.Id.StartsWith("liste.cip", StringComparison.Ordinal)) cip = x.Metin;
                else if (x.Id.StartsWith("liste.dugme", StringComparison.Ordinal)) dugme = x.Metin;
            }

            satir.Ayarla(durum, veri.Baslik, veri.Aciklama, cip, dugme, null, null, veri.Madalyon);
            var cipler = satir.transform.Find("Icerik/Metinler/Cipler");
            if (cipler != null)
            {
                cipler.gameObject.SetActive(!string.IsNullOrEmpty(cip) || veri.Nadirlik.Length > 0);
                foreach (var g in veri.Nadirlik)
                {
                    var r = Ornek(BilesenUretici.RozetAdi(RozetTuru.Nadirlik), cipler).GetComponent<Rozet>();
                    r.Ayarla(RozetTuru.Nadirlik, Rozet.NadirlikDurumu(g), NadirlikAdlari[g]);
                }
            }

            return satir.gameObject;
        }

        /// <summary>Basılı öğe: web .96 ölçeği geri alınır (normal kardeşinin boyutu, aynı merkez).</summary>
        static VitrinDikdortgeni MutlakDikdortgen(VitrinSahnesi vs, VitrinOgesi o, string bilesen, string durum)
        {
            var r = o.Unity;
            if (durum != "basili") return r;
            var normal = vs.Oge(bilesen + "@normal");
            if (normal == null) return r;
            double mx = r.X + r.G / 2, my = r.Y + r.Yuk / 2;
            return new VitrinDikdortgeni { X = mx - normal.Unity.G / 2, Y = my - normal.Unity.Yuk / 2, G = normal.Unity.G, Yuk = normal.Unity.Yuk };
        }

        /// <summary>Sol üst çapa, ebeveyn dikdörtgenine göre (y aşağı → Unity y yukarı). Düzen grubunun dışında tutulur.</summary>
        static void Yerlestir(RectTransform rt, VitrinDikdortgeni r, VitrinDikdortgeni ebeveyn)
        {
            var le = rt.GetComponent<LayoutElement>() ?? rt.gameObject.AddComponent<LayoutElement>();
            le.ignoreLayout = true;
            rt.anchorMin = rt.anchorMax = new Vector2(0f, 1f);
            rt.pivot = new Vector2(0f, 1f);
            rt.anchoredPosition = new Vector2((float)(r.X - ebeveyn.X), -(float)(r.Y - ebeveyn.Y));
            rt.sizeDelta = new Vector2((float)r.G, (float)r.Yuk);
        }

        // ------------------------------------------------------------------ modal

        static void ModalKur(VitrinSahnesi vs, RectTransform kok, VitrinKurulumu k)
        {
            var m = Ornek(BilesenUretici.ModalAdi, kok).GetComponent<ModalKutusu>();
            BilesenUretici.Doldur((RectTransform)m.transform);
            m.ModeliBagla(new ModalAyari
            {
                Baslik = vs.Oge("modal.baslik")?.Metin ?? "",
                Metin = ModalMetni,
                EvetEtiketi = vs.Oge("dugme.birincil@normal")?.Metin,
                VazgecEtiketi = vs.Oge("dugme.ikincil@normal")?.Metin,
            });
        }

        // ------------------------------------------------------------------ editör penceresi

        sealed class VitrinPenceresi : EditorWindow
        {
            int _sahne, _boyut;
            Taraf _taraf = Taraf.Elentha;

            void OnGUI()
            {
                _sahne = EditorGUILayout.Popup("Sahne", _sahne, Sahneler);
                _taraf = (Taraf)EditorGUILayout.EnumPopup("Halk", _taraf);
                _boyut = EditorGUILayout.Popup("Ekran", _boyut, Boyutlar);
                EditorGUILayout.HelpBox("Game görünümünü seçilen piksel boyutuna (ör. 880x406) ayarlayın: tuval ölçeği sabittir.", MessageType.Info);
                if (!GUILayout.Button("Kur ve kaydet")) return;
                if (!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) return;
                var k = Kur(Sahneler[_sahne], _taraf, Boyutlar[_boyut]);
                if (k == null) return;
                EditorOrtak.Klasor(System.IO.Path.GetDirectoryName(EditorOrtak.VitrinSahnesi).Replace('\\', '/'));
                EditorSceneManager.SaveScene(k.Sahne, EditorOrtak.VitrinSahnesi);
            }
        }
    }
}
