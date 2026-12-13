// Savaş HUD kabul çekimi (VitrinCek deseni): web'deki 5 an (sira, hasar, bitis, zafer, yenilgi) × halk × ekran boyutu için
// SavasHUD prefab'ını boş bir sahnede kurar, görünümleri savas_duzeni.json'daki o anın metin/sınıflarıyla sabit duruma getirir
// ve kamerayı doğrudan hedef piksel boyutundaki RenderTexture'a çizer:
//   unity/kabul/savas/unity/<an>_<halk>_<G>x<Y>_yalnizhud.png   (web: unity/kabul/savas/web/…_yalnizhud.png)
//
//   Unity -batchmode -projectPath unity/KorantKesit -executeMethod Korant.Savas.Arayuz.Araclar.SavasHudCek.Cek -quit -logFile -
//   (isteğe bağlı: -an sira -taraf Elentha -boyut 880x406 → yalnız o birleşim)
//   -nographics KULLANILMAZ: çizim için GPU aygıtı gerekir.
//
// Web "yalnız HUD" görüntüsü: 3B sahne gizli, zemin ortak.js YALNIZ_HUD_CSS rengi (#120d09) — aynısı buradan okunur.
// Tuval: HUD'un kendi CanvasScaler'ı (1760×812, Match=1) ile aynı ölçek: sabit piksel ölçeği = piksel yüksekliği / 812;
// HudOlcekleyici.ElleUygula(G, Y, dpr 1) üç ölçek kuralını uygular. Baş üstü göstergeleri ve uçan sayı web'deki CSS px
// konumuna sabitlenir (3B izdüşümü yok); karşılaştırmada maske.json bu bölgeleri dışlar.
// Not: Unity Editor'da çalıştırılarak doğrulanmadı; yalnız derleme kontrolünden geçti.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Text.RegularExpressions;
using Korant.Arayuz;
using Korant.Arayuz.Araclar;
using Korant.Arayuz.Bilesenler;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.UI;
using Object = UnityEngine.Object;

namespace Korant.Savas.Arayuz.Araclar
{
    public static class SavasHudCek
    {
        public static readonly string[] Anlar = { "sira", "hasar", "bitis", "zafer", "yenilgi" };
        public static readonly string[] Boyutlar = { "880x406", "667x375" };
        const int Msaa = 4;

        public static void Cek()
        {
            int hata = 0, yazilan = 0;
            try
            {
                var prefab = AssetDatabase.LoadAssetAtPath<GameObject>(SavasHudYollari.HudPrefabYolu);
                if (prefab == null && SavasHudUretici.Uret()) prefab = AssetDatabase.LoadAssetAtPath<GameObject>(SavasHudYollari.HudPrefabYolu);
                if (prefab == null) throw new InvalidOperationException("HUD prefab'ı yok: " + SavasHudYollari.HudPrefabYolu);
                var duzen = JsonCozucu.Coz(EditorOrtak.Oku(SavasHudYollari.DuzenYolu, true)) as Dictionary<string, object>;
                var zemin = Zemin();
                var anSecimi = EditorOrtak.Arguman("-an");
                var boyutSecimi = EditorOrtak.Arguman("-boyut");
                var tarafSecimi = EditorOrtak.Arguman("-taraf");
                Directory.CreateDirectory(SavasHudYollari.KabulUnityKlasoru);
                foreach (var an in Anlar)
                foreach (Taraf taraf in Enum.GetValues(typeof(Taraf)))
                foreach (var boyut in Boyutlar)
                {
                    if (anSecimi != null && anSecimi != an) continue;
                    if (boyutSecimi != null && boyutSecimi != boyut) continue;
                    if (tarafSecimi != null && !string.Equals(tarafSecimi, taraf.ToString(), StringComparison.OrdinalIgnoreCase)) continue;
                    var olcum = Olcum(duzen, an, taraf.ToString(), boyut);
                    if (olcum == null)
                    {
                        Debug.LogError($"[SavasHudCek] savas_duzeni.json'da yok: {an}/{taraf}/{boyut}");
                        hata++;
                        continue;
                    }

                    // seçili beceri yalnız 'sira' anında kayıtlı: diğer anlar aynı halkın sira ölçümünü kullanır
                    var sira = Olcum(duzen, "sira", taraf.ToString(), boyut);
                    var yol = Path.Combine(SavasHudYollari.KabulUnityKlasoru, $"{an}_{taraf.ToString().ToLowerInvariant()}_{boyut}_yalnizhud.png");
                    File.WriteAllBytes(yol, Ciz(prefab, an, taraf, boyut, olcum, sira, zemin));
                    yazilan++;
                    Debug.Log("[SavasHudCek] " + yol);
                }
            }
            catch (Exception e)
            {
                Debug.LogException(e);
                hata++;
            }

            Debug.Log($"[SavasHudCek] yazılan {yazilan}, hata {hata}");
            if (Application.isBatchMode) EditorApplication.Exit(hata == 0 && yazilan > 0 ? 0 : 1);
        }

        static Dictionary<string, object> Olcum(Dictionary<string, object> duzen, string an, string halk, string boyut) =>
            JsonCozucu.Nesne(JsonCozucu.Nesne(JsonCozucu.Nesne(JsonCozucu.Nesne(duzen, "anlar"), an), halk), boyut);

        static Color Zemin()
        {
            var js = EditorOrtak.Oku(SavasHudYollari.WebOrtakYolu, false) ?? "";
            var m = Regex.Match(js, @"html,body\{background:(#[0-9a-fA-F]{6})");
            if (m.Success && ColorUtility.TryParseHtmlString(m.Groups[1].Value, out var c)) return c;
            Debug.LogWarning("[SavasHudCek] ortak.js YALNIZ_HUD_CSS zemini okunamadı; siyah");
            return Color.black;
        }

        static (int g, int y) Piksel(string boyut)
        {
            var p = boyut.Split('x');
            return (int.Parse(p[0], CultureInfo.InvariantCulture), int.Parse(p[1], CultureInfo.InvariantCulture));
        }

        // ------------------------------------------------------------------ çizim

        static byte[] Ciz(GameObject prefab, string an, Taraf taraf, string boyut, Dictionary<string, object> olcum, Dictionary<string, object> sira, Color zemin)
        {
            var (pg, py) = Piksel(boyut);
            EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            var kamera = new GameObject("Kamera").AddComponent<Camera>();
            kamera.clearFlags = CameraClearFlags.SolidColor;
            kamera.backgroundColor = zemin;
            kamera.orthographic = true;
            kamera.cullingMask = 1 << UiKatmani;

            var go = (GameObject)PrefabUtility.InstantiatePrefab(prefab, (Transform)null);
            var tuval = go.GetComponent<Canvas>();
            tuval.renderMode = RenderMode.ScreenSpaceCamera;
            tuval.worldCamera = kamera;
            tuval.planeDistance = kamera.nearClipPlane + (kamera.farClipPlane - kamera.nearClipPlane) / 2f;
            var olcek = go.GetComponent<CanvasScaler>();
            olcek.uiScaleMode = CanvasScaler.ScaleMode.ConstantPixelSize;
            olcek.scaleFactor = py / ArayuzKoku.ReferansYukseklik; // Match=1 ile aynı: tuval yüksekliği 812 birim

            var hedef = new RenderTexture(pg, py, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.sRGB) { antiAliasing = Msaa };
            hedef.Create();
            var onceki = RenderTexture.active;
            Texture2D doku = null;
            try
            {
                kamera.targetTexture = hedef;
                kamera.aspect = (float)pg / py;
                var hud = go.GetComponent<SavasArayuzu>();
                hud.Kur(); // edit modunda Awake çalışmaz
                hud.TarafSec(taraf);
                hud.Olcekleyici.ElleUygula(pg, py, 1f);
                new Doldurucu(hud, olcum, sira, an).Uygula();
                foreach (var b in go.GetComponentsInChildren<TemaliBilesen>(true)) b.Yenile();
                Canvas.ForceUpdateCanvases();
                hud.BasUstu.Konumla();
                Canvas.ForceUpdateCanvases();
                kamera.Render();

                RenderTexture.active = hedef;
                doku = new Texture2D(pg, py, TextureFormat.RGB24, false);
                doku.ReadPixels(new Rect(0, 0, pg, py), 0, 0);
                doku.Apply();
                return doku.EncodeToPNG();
            }
            finally
            {
                RenderTexture.active = onceki;
                kamera.targetTexture = null;
                hedef.Release();
                Object.DestroyImmediate(hedef);
                if (doku != null) Object.DestroyImmediate(doku);
            }
        }

        static int UiKatmani => LayerMask.NameToLayer("UI") >= 0 ? LayerMask.NameToLayer("UI") : 0;

        // ------------------------------------------------------------------ anın durumu

        /// <summary>savas_duzeni.json anındaki öğe metinleri/sınıfları → görünüm çağrıları (yalnız genel API).</summary>
        sealed class Doldurucu
        {
            readonly SavasArayuzu _hud;
            readonly Dictionary<string, Dictionary<string, object>> _o = new Dictionary<string, Dictionary<string, object>>(StringComparer.Ordinal);
            readonly Dictionary<string, object> _olcum;
            readonly string _an, _seciliBeceri;

            public Doldurucu(SavasArayuzu hud, Dictionary<string, object> olcum, Dictionary<string, object> sira, string an)
            {
                _hud = hud;
                _olcum = olcum;
                _an = an;
                foreach (var x in JsonCozucu.Dizi(olcum, "ogeler") ?? new List<object>())
                {
                    if (!(x is Dictionary<string, object> oge)) continue;
                    if (oge.TryGetValue("gorunur", out var g) && g is bool gb && !gb) continue;
                    var id = JsonCozucu.Metin(oge, "id");
                    if (id != null) _o[id] = oge;
                }

                _seciliBeceri = JsonCozucu.Metin(olcum, "secili_beceri") ?? JsonCozucu.Metin(sira, "secili_beceri");
            }

            bool Var(string id) => _o.ContainsKey(id);
            string Metin(string id) => _o.TryGetValue(id, out var o) ? JsonCozucu.Metin(o, "metin") ?? "" : null;
            string Sinif(string id) => _o.TryGetValue(id, out var o) ? JsonCozucu.Metin(o, "sinif") ?? "" : "";

            Dikdortgen Kutu(string id)
            {
                var c = JsonCozucu.Nesne(_o[id], "css_px");
                return new Dikdortgen((float)JsonCozucu.Sayi(c, "x"), (float)JsonCozucu.Sayi(c, "y"), (float)JsonCozucu.Sayi(c, "g"), (float)JsonCozucu.Sayi(c, "yuk"));
            }

            // tr-TR binlik ayırıcı nokta (1.250) ve ondalık (0.7 / 0,7) ayrı ele alınır
            static readonly Regex Sayi = new Regex(@"\d{1,3}(?:\.\d{3})+(?!\d)|\d+(?:[.,]\d+)?");
            static readonly Regex Binlik = new Regex(@"^\d{1,3}(?:\.\d{3})+$");

            static List<double> Sayilar(string s)
            {
                var l = new List<double>();
                if (s == null) return l;
                foreach (Match m in Sayi.Matches(s))
                {
                    var v = Binlik.IsMatch(m.Value) ? m.Value.Replace(".", "") : m.Value.Replace(',', '.');
                    l.Add(double.Parse(v, CultureInfo.InvariantCulture));
                }

                return l;
            }

            static bool SinifVar(string sinif, string ad) => Array.IndexOf(sinif.Split(' '), ad) >= 0;

            public void Uygula()
            {
                bool savas = _an == "sira" || _an == "hasar" || _an == "bitis";
                foreach (var g in new HudBileseni[] { _hud.OyuncuKarti, _hud.HedefKarti, _hud.Dalga, _hud.BeceriCubugu, _hud.Kontrol })
                    if (g != null)
                        g.Goster(savas);
                if (!Var("vinyet")) foreach (var v in _hud.GetComponentsInChildren<AnlikKart>(true))
                    if (v.BilesenAdi == "vinyet") v.Goster(false);
                if (savas)
                {
                    Oyuncu();
                    Hedef();
                    Dalga();
                    Kontrol();
                    Beceriler();
                    Bilgi();
                }
                else _hud.BilgiSatiri?.Ayarla(null, null);

                BasUstu();
                if (_an == "hasar") UcanSayi();
                if (_an == "bitis") Bitis();
                if (_an == "zafer" || _an == "yenilgi") Sonuc();
            }

            void Oyuncu()
            {
                var k = _hud.OyuncuKarti;
                if (k == null || !Var("oyuncu_karti")) return;
                var sv = Metin("oyuncu_karti.sv") ?? "";
                var ad = (Metin("oyuncu_karti.ad") ?? "").Replace(sv, "").Trim();
                var s = Sayilar(sv);
                var can = Sayilar(Metin("oyuncu_karti.can_yazi"));
                var mp = Sayilar(Metin("oyuncu_karti.mana_yazi"));
                k.Kimlik(ad, s.Count > 0 ? (int)s[0] : 0, null);
                if (can.Count >= 2 && mp.Count >= 2)
                    k.Degerler(can[0], can[1], mp[0], mp[1], can[1] > 0 && can[0] / can[1] <= _hud.Ayarlar.jeton.zaman.dusukCanOrani);
            }

            void Hedef()
            {
                var k = _hud.HedefKarti;
                if (k == null || !Var("hedef_karti")) return;
                var s = Sayilar(Metin("hedef_karti.alt"));
                var can = Sayilar(Metin("hedef_karti.cubuk_yazi"));
                k.Kimlik(Metin("hedef_karti.ad"), s.Count > 0 ? (int)s[0] : 0, SinifVar(Sinif("hedef_karti"), "boss"), null);
                if (can.Count >= 2) k.Degerler(can[0], can[1]);
            }

            void Dalga()
            {
                var s = Sayilar(Metin("dalga.buyuk"));
                if (s.Count >= 2) _hud.Dalga?.Ayarla((int)s[0] - 1, (int)s[1]);
                else _hud.Dalga?.Ayarla(0, 1);
            }

            void Kontrol()
            {
                var h = Sayilar(Metin("hiz"));
                _hud.KontrolDurumu(SinifVar(Sinif("otomatik"), "on"), SinifVar(Sinif("oto_iksir"), "on"), h.Count > 0 ? (int)h[0] : 1);
            }

            void Beceriler()
            {
                var c = _hud.BeceriCubugu;
                if (c == null) return;
                var mp = Sayilar(Metin("oyuncu_karti.mana_yazi"));
                double oyuncuMp = mp.Count > 0 ? mp[0] : 0;
                // web kimlikleri (ikon): seçili becerinin ön eki + "basic" (ör. w_k1 → w_basic)
                string onEk = _seciliBeceri != null && _seciliBeceri.IndexOf('_') > 0 ? _seciliBeceri.Substring(0, _seciliBeceri.IndexOf('_') + 1) : "";
                int secili = -1;
                var yuvalar = c.Yuvalar;
                for (int i = 0; i < yuvalar.Length; i++)
                {
                    var id = "beceri." + i;
                    if (!Var(id))
                    {
                        yuvalar[i].Ayarla(new BeceriYuvaVerisi { Bos = true }, oyuncuMp, false);
                        continue;
                    }

                    var sinif = Sinif(id);
                    var metin = Metin(id);
                    var v = new BeceriYuvaVerisi { Kullanilabilir = true };
                    if (SinifVar(sinif, "lock"))
                    {
                        var m = Regex.Match(metin, @"^Sv\.\s*(\d+)\s*(.*)$");
                        v.Kilitli = true;
                        v.KilitSeviye = m.Success ? int.Parse(m.Groups[1].Value, CultureInfo.InvariantCulture) : 0;
                        v.Ad = m.Success ? m.Groups[2].Value : metin;
                    }
                    else
                    {
                        bool sel = SinifVar(sinif, "sel");
                        var m = Regex.Match(metin, @"^(\d+)(.*)$");
                        v.MpBedeli = m.Success ? int.Parse(m.Groups[1].Value, CultureInfo.InvariantCulture) : 0;
                        v.Ad = m.Success ? m.Groups[2].Value : metin;
                        v.Id = SinifVar(sinif, "basic") ? onEk + "basic" : sel ? _seciliBeceri : null;
                        v.Ikon = _hud.Ayarlar.BeceriIkonu(v.Id);
                        v.Bekleme = SinifVar(sinif, "dry") ? 1 : 0;
                        if (sel) secili = i;
                    }

                    yuvalar[i].Ayarla(v, oyuncuMp, i == secili);
                }

                var iksirler = c.Iksirler;
                for (int i = 0; i < iksirler.Length; i++)
                {
                    var n = Sayilar(Metin("iksir.sayi." + i));
                    iksirler[i].Ayarla(n.Count > 0 ? (int)n[0] : -1, true);
                }

                c.Secili(secili);
            }

            void Bilgi()
            {
                var b = _hud.BilgiSatiri;
                if (b == null) return;
                var m = Metin("bilgi_satiri");
                if (string.IsNullOrEmpty(m))
                {
                    b.Ayarla(null, null);
                    return;
                }

                // "<ad> — <beceri> · <açıklama>" (combat.js #bwho: <b>ad — beceri</b><span>açıklama</span>)
                // ayırıcı "·" satırın kendi metni (görünüm konumlar); açıklamaya katılmaz
                int i = m.IndexOf("·", StringComparison.Ordinal);
                b.Ayarla(i > 0 ? m.Substring(0, i).Trim() : m, i > 0 ? m.Substring(i + 1).Trim() : null);
            }

            void BasUstu()
            {
                var k = _hud.BasUstu;
                if (k == null) return;
                // web DOM sırası: bas_ustu.0..n (görünmeyenler eşlemde yok → atlanır); üst sınır = eşlemdeki öğe sayısı
                for (int i = 0; i < _o.Count; i++)
                {
                    var id = "bas_ustu." + i;
                    if (!Var(id)) continue;
                    var r = Kutu(id);
                    var sinif = Sinif(id);
                    bool dost = SinifVar(sinif, "A");
                    var g = k.Al(1000 + i);
                    if (g == null) return;
                    g.SabitKonum(true, new Vector2(r.OrtaX, r.Alt)); // translate(-50%,-100%): alt orta
                    var sv = Sayilar(Metin("bas_ustu.seviye." + i));
                    g.Seviye(sv.Count > 0 ? (int)sv[0] : 0);
                    g.Degerler(1, 1, 1, 1);
                    g.Durum = SinifVar(sinif, "active") ? "oyuncu_aktif" :
                        SinifVar(sinif, "boss") ? "boss" :
                        SinifVar(sinif, "low") ? "dusuk_can" :
                        SinifVar(sinif, "targetable") ? dost ? "muttefik_hedef" : "dusman_hedeflenebilir" :
                        dost ? "oyuncu_aktif" : "dusman";
                }
            }

            void UcanSayi()
            {
                var k = _hud.Sayilar;
                if (k == null || !Var("sayi")) return;
                var a = _hud.Ayarlar.jeton.ucanSayi;
                // not: "ilk hasar sayısı eklendikten 300 ms sonra"
                var ms = Regex.Match(JsonCozucu.Metin(_olcum, "not") ?? "", @"(\d+)\s*ms");
                float yas = ms.Success ? float.Parse(ms.Groups[1].Value, CultureInfo.InvariantCulture) / 1000f : 0f;
                float kalan = Mathf.Max(0f, a.omur - yas);
                var r = Kutu("sayi");
                // görülen merkez → başlangıç noktası (yükselme geri alınır; üst sınır kırpması yoksa birebir)
                float yukselme = a.yukselme * UcanSayiEgrisi.K(kalan, a);
                var sinif = Sinif("sayi");
                var durum = SinifVar(sinif, "crit") ? "kritik" : SinifVar(sinif, "heal") ? "sifa" : SinifVar(sinif, "miss") ? "iska" : "hasar";
                k.Tohum(1);
                k.SabitGoster(new Vector2(r.OrtaX, r.OrtaY + yukselme), durum, Metin("sayi"), kalan);
                k.Dondur = true;
            }

            void Bitis()
            {
                var k = _hud.BitisKarti;
                if (k == null || !Var("bitis_karti")) return;
                var kart = JsonCozucu.Metin(_olcum, "kart") ?? "";
                var durum = kart.Contains("win") ? "zafer" : kart.Contains("lose") ? "yenilgi" : "beraberlik";
                k.Metin("baslik", Metin("bitis_karti.baslik"));
                k.Metin("alt", Metin("bitis_karti.alt"));
                k.Ac(durum, 0f, 1f, _hud.Olcekleyici.CssGen);
                // not: "endCard eklendikten 900 ms sonra"
                var ms = Regex.Match(JsonCozucu.Metin(_olcum, "not") ?? "", @"(\d+)\s*ms");
                if (ms.Success) k.AnimasyonIlerlet(float.Parse(ms.Groups[1].Value, CultureInfo.InvariantCulture) / 1000f);
            }

            void Sonuc()
            {
                var s = _hud.Sonuc;
                if (s == null) return;
                int yildiz = 0;
                while (Var("sonuc.yildiz." + yildiz)) yildiz++;
                var akce = Sayilar(Metin("sonuc.kart.deger.0"));
                var b = new SonucBilgisi
                {
                    Zafer = _an == "zafer",
                    Yildiz = yildiz,
                    AltYazi = Metin("sonuc.alt_yazi"),
                    Akce = akce.Count > 0 ? (long)akce[0] : -1,
                    AkceNot = Metin("sonuc.kart.not"),
                    Deneyim = Metin("sonuc.kart.deger.1"),
                    Ek = Metin("sonuc.ek.satir") ?? Metin("sonuc.ek.satir.0"),
                };
                var odul = Metin("sonuc.kart.odul");
                if (!string.IsNullOrEmpty(odul)) b.Esyalar.Add(odul);
                int son = 0;
                while (Var("sonuc.dugme." + (son + 1))) son++;
                b.SehirAdi = Metin("sonuc.dugme." + son);
                s.Ac(b);
                // açılış animasyonları bitmiş an (web çekimi panel yerleştikten sonra)
                s.AnimasyonIlerlet(10f);
            }
        }
    }
}
