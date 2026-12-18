// "Korant/Savaş HUD prefab'larını üret": savas_jetonlari.json (+ kabul/savas/savas_duzeni.json) →
//   Assets/_Korant/Savas/Arayuz/Tema/{Elentha,Kragmir}.asset (+ malzemeler)   SavasHudTemaUretici
//   Assets/_Korant/Savas/Arayuz/SavasHudAyarlari.asset                       HudDuzenVerisi + HudJetonlari (saf, sınanır)
//   Assets/_Korant/Savas/Arayuz/Prefablar/<Bilesen>.prefab                   23 jeton bileşeni
//   Assets/_Korant/Savas/Arayuz/Prefablar/SavasHUD.prefab                    alt tuvaller + SavasArayuzu bağlantıları
// Hiyerarşi kodda kurulur (prefab elle düzenlenmez): parça ağacı HudAgaci'ndan (web seçicisi), dikdörtgenler jetonun 880×406
// ölçümünden (1 CSS px = tema.Birim birim). Sabit sayı yazılmaz; düzen kuralları HudOlcekleyici'de (çalışma anında).
// Her parça düğümü: Gorsel (ParcaGorseli katmanları) → Resim (içerik görseli) → Yazi (TMP) → alt parçalar → Dokunma.
// Not: Unity Editor'da çalıştırılarak doğrulanmadı; yalnız derleme kontrolünden geçti (Unity 2018 UnityEditor.dll + köprü).
using System;
using System.Collections.Generic;
using System.Text.RegularExpressions;
using Korant.Arayuz;
using Korant.Arayuz.Araclar;
using Korant.Arayuz.Bilesenler;
using TMPro;
using UnityEditor;
using UnityEngine;
using UnityEngine.UI;
using Object = UnityEngine.Object;

namespace Korant.Savas.Arayuz.Araclar
{
    public static class SavasHudUretici
    {
        public const string MenuAdi = "Korant/Savaş HUD prefab'larını üret";
        public static string SembolYolu => Korant.Arayuz.Araclar.SembolYedegi.VarlikYolu;
        public static void SembolKur() => Korant.Arayuz.Araclar.SembolYedegi.Kur();

        /// <summary>HudOlcekleyici'nin yerleştirdiği öğeler: (bileşen, parça) → HudDuzenVerisi kimliği.</summary>
        public static readonly (string bilesen, string parca, string id)[] Yerlesimler =
        {
            ("vinyet", "kok", "vinyet"),
            ("oyuncu_karti", "kart", "oyuncu_karti"),
            ("hedef_karti", "kart", "hedef_karti"),
            ("dalga", "kap", "dalga"),
            ("kontrol", "sol_kap", "kontrol.sol"),
            ("kontrol", "cikis", "cikis"),
            ("kontrol", "sag_kap", "kontrol.sag"),
            ("kontrol", "hiz", "hiz"),
            ("kontrol", "oto_iksir", "oto_iksir"),
            ("kontrol", "otomatik", "otomatik"),
            ("bilgi_satiri", "satir", "bilgi_satiri"),
            ("beceri_cubugu", "kap", "beceri_cubugu"),
            ("sonuc", "karartma", "sonuc.karartma"),
            ("sonuc", "kutu", "sonuc.kutu"),
        };

        /// <summary>Bileşen → prefab adı. Sıra: HUD'daki çizim sırası alt tuval içinde.</summary>
        public static readonly Dictionary<string, string> PrefabAdlari = new Dictionary<string, string>
        {
            ["vinyet"] = "Vinyet", ["usta_vinyet"] = "UstaVinyet", ["bas_ustu"] = "BasUstu", ["sayi"] = "UcanSayi",
            ["oyuncu_karti"] = "OyuncuKarti", ["hedef_karti"] = "HedefKarti", ["dalga"] = "Dalga", ["boss_cubugu"] = "BossCubugu",
            ["sira_seridi"] = "SiraSeridi", ["parti_rayi"] = "PartiRayi", ["ust_baslik"] = "UstBaslik", ["bilgi_satiri"] = "BilgiSatiri",
            ["beceri_cubugu"] = "BeceriCubugu", ["beceri"] = "BeceriYuvasi", ["iksir"] = "IksirDugmesi", ["kontrol"] = "Kontrol",
            ["birincil"] = "Birincil", ["duyuru"] = "Duyuru", ["acilis_karti"] = "AcilisKarti", ["bitis_karti"] = "BitisKarti",
            ["boss_karti"] = "BossKarti", ["oto_ipucu"] = "OtoIpucu", ["sonuc"] = "SonucPaneli",
        };

        // AnlikKart'lar: gösterilince kullanılan durum, başta gizli mi
        static readonly Dictionary<string, (string durum, bool gizli)> AnlikKartlar = new Dictionary<string, (string, bool)>
        {
            ["vinyet"] = (null, false), ["usta_vinyet"] = (null, true), ["duyuru"] = (null, true), ["acilis_karti"] = (null, true),
            ["bitis_karti"] = (null, true), ["boss_karti"] = (null, true), ["oto_ipucu"] = (null, true), ["ust_baslik"] = (null, true),
            ["birincil"] = (null, true),
        };

        /// <summary>savas_duzeni.json'da beceri çubuğu: temel + 5 yuva (SavasArayuzu._yuvaVerisi) ve 2 iksir.</summary>
        public const int YuvaSayisi = 6;

        [MenuItem(MenuAdi, priority = 43)]
        public static void Menu() => Uret();

        public static bool Uret()
        {
            string jetonMetni, duzenMetni;
            try
            {
                jetonMetni = EditorOrtak.Oku(SavasHudYollari.JetonYolu, true);
                duzenMetni = EditorOrtak.Oku(SavasHudYollari.DuzenYolu, true);
            }
            catch (Exception e)
            {
                Debug.LogError("[SavasHud] " + e.Message);
                return false;
            }

            var (elentha, kragmir) = SavasHudTemaUretici.Uret(jetonMetni);
            if (elentha == null || kragmir == null)
            {
                Debug.LogError("[SavasHud] tema üretilemedi");
                return false;
            }

            var ayarlar = AyarlariUret(jetonMetni, duzenMetni, elentha, kragmir);
            EditorOrtak.Klasor(SavasHudYollari.PrefabKlasoru);
            var i = new Insaci(elentha, ayarlar, jetonMetni, duzenMetni);
            try
            {
                i.HepsiniUret();
            }
            finally
            {
                foreach (var u in i.Uyarilar) Debug.LogWarning("[SavasHud] " + u);
            }

            AssetDatabase.SaveAssets();
            Debug.Log($"[SavasHud] prefablar: {SavasHudYollari.PrefabKlasoru} ({PrefabAdlari.Count} bileşen + {SavasHudYollari.HudAdi}); ayarlar: {SavasHudYollari.AyarlarYolu}");
            return true;
        }

        // ------------------------------------------------------------------ ayarlar

        static SavasHudAyarlari AyarlariUret(string jetonMetni, string duzenMetni, TemaVarligi elentha, TemaVarligi kragmir)
        {
            EditorOrtak.Klasor(SavasHudYollari.Kok);
            var a = AssetDatabase.LoadAssetAtPath<SavasHudAyarlari>(SavasHudYollari.AyarlarYolu);
            if (a == null)
            {
                a = ScriptableObject.CreateInstance<SavasHudAyarlari>();
                AssetDatabase.CreateAsset(a, SavasHudYollari.AyarlarYolu);
            }

            a.duzen = HudDuzenVerisi.Oku(jetonMetni, duzenMetni);
            a.jeton = HudJetonlari.Oku(jetonMetni);
            a.elenthaTemasi = elentha;
            a.kragmirTemasi = kragmir;
            a.kaynakOzeti = EditorOrtak.Ozet(jetonMetni) + "/" + EditorOrtak.Ozet(duzenMetni);
            var kok = JsonCozucu.Coz(jetonMetni) as Dictionary<string, object>;
            var kare = JsonCozucu.Nesne(kok, "keyframes");
            if (HalkaRengi(kare, "tgtB", out var dusman)) a.hedefHalkaDusman = dusman;
            if (HalkaRengi(kare, "tgtA", out var dost)) a.hedefHalkaDost = dost;
            a.beceriIkonlari = Ikonlar(JsonCozucu.Nesne(JsonCozucu.Nesne(kok, "beceri_ikonlari"), "ikonlar"));
            a.durumIkonlari = Ikonlar(JsonCozucu.Nesne(JsonCozucu.Nesne(kok, "durum_ikonlari"), "ikonlar"));
            foreach (var u in a.duzen.uyarilar) Debug.LogWarning("[SavasHud] düzen: " + u);
            foreach (var u in a.jeton.uyarilar) Debug.LogWarning("[SavasHud] jeton: " + u);
            EditorUtility.SetDirty(a);
            return a;
        }

        static readonly Regex HexRenk = new Regex("#[0-9a-fA-F]{6}\\b");

        /// <summary>keyframes tgtA / tgtB: "filter:drop-shadow(0 0 7px #4fe3b0)" → hedef halkası rengi.</summary>
        static bool HalkaRengi(Dictionary<string, object> kareler, string ad, out Color renk)
        {
            renk = default;
            foreach (var k in JsonCozucu.Dizi(JsonCozucu.Nesne(kareler, ad), "kareler") ?? new List<object>())
            {
                var m = HexRenk.Match(JsonCozucu.Metin(k, "stil") ?? "");
                if (m.Success && ColorUtility.TryParseHtmlString(m.Value, out renk)) return true;
            }

            return false;
        }

        static List<IkonKaydi> Ikonlar(Dictionary<string, object> ikonlar)
        {
            var l = new List<IkonKaydi>();
            if (ikonlar == null) return l;
            foreach (var kv in ikonlar)
            {
                var yol = JsonCozucu.Metin(kv.Value, "unity");
                var s = string.IsNullOrEmpty(yol) ? null : AssetDatabase.LoadAssetAtPath<Sprite>(yol);
                if (s != null) l.Add(new IkonKaydi { id = kv.Key, sprite = s });
            }

            return l;
        }

        // ------------------------------------------------------------------ kurucu

        sealed class Insaci
        {
            readonly TemaVarligi _tema;
            readonly SavasHudAyarlari _ayarlar;
            readonly Dictionary<string, BilesenAgaci> _agac;
            readonly Dictionary<string, object> _jeton;
            readonly Dictionary<string, object> _duzen;
            public readonly List<string> Uyarilar = new List<string>();
            Dictionary<string, RectTransform> _harita;

            public Insaci(TemaVarligi tema, SavasHudAyarlari ayarlar, string jetonMetni, string duzenMetni)
            {
                _tema = tema;
                _ayarlar = ayarlar;
                _agac = HudAgaci.Oku(jetonMetni);
                _jeton = JsonCozucu.Nesne(JsonCozucu.Coz(jetonMetni), "bilesenler");
                _duzen = JsonCozucu.Coz(duzenMetni) as Dictionary<string, object>;
            }

            float B => _tema.Birim;
            float RefGen => _ayarlar.duzen.referansGen;
            float RefYuk => _ayarlar.duzen.referansYuk;

            public void HepsiniUret()
            {
                foreach (var b in _agac.Keys)
                    if (!PrefabAdlari.ContainsKey(b))
                        Uyarilar.Add("prefab adı yok (atlandı): " + b);

                var hazir = new Dictionary<string, GameObject>();
                foreach (var kv in PrefabAdlari)
                {
                    if (!_agac.ContainsKey(kv.Key))
                    {
                        Uyarilar.Add("jetonda bileşen yok: " + kv.Key);
                        continue;
                    }

                    var go = BilesenKur(kv.Key, null);
                    hazir[kv.Key] = Kaydet(go, kv.Value);
                }

                HudKur(hazir);
            }

            static GameObject Kaydet(GameObject go, string ad)
            {
                var prefab = PrefabUtility.SaveAsPrefabAsset(go, SavasHudYollari.PrefabYolu(ad));
                Object.DestroyImmediate(go);
                return prefab;
            }

            // -------------------------------------------------------------- bileşenler

            /// <summary>Bir jeton bileşenini kurar (kaydetmez); kök GameObject döner.</summary>
            GameObject BilesenKur(string b, Transform ebeveyn)
            {
                var ad = PrefabAdlari[b];
                switch (b)
                {
                    case "oyuncu_karti": return Kur<OyuncuKartiGorunumu>(b, null, ebeveyn, ad).gameObject;
                    case "hedef_karti": return Kur<HedefKartiGorunumu>(b, null, ebeveyn, ad).gameObject;
                    case "dalga": return Kur<DalgaGorunumu>(b, null, ebeveyn, ad).gameObject;
                    case "boss_cubugu": return Kur<BossCubuguGorunumu>(b, null, ebeveyn, ad).gameObject;
                    case "sira_seridi":
                    case "parti_rayi": return Kur<SiraSeridiGorunumu>(b, null, ebeveyn, ad).gameObject;
                    case "bilgi_satiri":
                    {
                        var k=Kur<BilgiSatiriGorunumu>(b,null,ebeveyn,ad);
                        var ayrinti=Dugum("Ayrinti",k.Rt);
                        SolUst(ayrinti,0,0,88,44);
                        var sonuc=_agac["sonuc"];
                        var etiket=Parca(sonuc,sonuc.Bul("dugme"),ayrinti);
                        etiket.Durum="zafer";
                        etiket.Yaz("Ayrıntı");
                        var etkiler=Dugum("Etkiler",k.Rt);
                        SolUst(etkiler,0,0,88,44);
                        var etkiYazisi=Parca(sonuc,sonuc.Bul("dugme"),etkiler);
                        etkiYazisi.Durum="zafer";
                        etkiYazisi.Yaz("Etkiler");
                        // Sonuç düğmesinin geniş yan dolgusu bu iki kısa etikete yer bırakmaz.
                        foreach(var p in new[]{etiket,etkiYazisi})
                        {
                            var y=p.Yazi.rectTransform;
                            y.offsetMin=new Vector2(8*B,4*B);
                            y.offsetMax=-y.offsetMin;
                        }
                        k.AyrintiAta(Tikla(ayrinti),Tikla(_harita["satir"]),Tikla(etkiler));
                        etkiler.gameObject.SetActive(false);
                        ayrinti.gameObject.SetActive(false);
                        return k.gameObject;
                    }
                    case "kontrol":
                    {
                        var k = Kur<KontrolGorunumu>(b, null, ebeveyn, ad);
                        var h = _harita;
                        k.DugmeleriAta(Tikla(h["cikis"]), Tikla(h["hiz"]), Tikla(h["oto_iksir"]), Tikla(h["otomatik"]));
                        var birincil=Dugum("Birincil",k.Rt);
                        SolUst(birincil,0,0,88,44);
                        var sonuc=_agac["sonuc"];
                        var etiket=Parca(sonuc,sonuc.Bul("dugme_vurgulu"),birincil);
                        etiket.Durum="zafer";
                        etiket.Yaz("Saldır");
                        k.BirincilAta(Tikla(birincil));
                        birincil.gameObject.SetActive(false);
                        return k.gameObject;
                    }
                    case "beceri": return Yuva(ebeveyn, ad).gameObject;
                    case "iksir": return Iksir(ebeveyn, ad, false).gameObject;
                    case "beceri_cubugu":
                    {
                        var c = Kur<BeceriCubuguGorunumu>(b, null, ebeveyn, ad);
                        var kap = _harita["kap"];
                        var yuvalar = new BeceriYuvasi[YuvaSayisi];
                        for (int i = 0; i < yuvalar.Length; i++) yuvalar[i] = Yuva(kap, "Yuva" + i);
                        var iksirler = new[] { Iksir(kap, "IksirCan", false), Iksir(kap, "IksirMana", true) };
                        c.YuvalariAta(yuvalar, iksirler);
                        return c.gameObject;
                    }
                    case "bas_ustu":
                    {
                        var g = Kur<BasUstuGostergesi>(b, "kok", ebeveyn, ad);
                        var simgeler=new Image[EtkiSeridi.Kapasite];
                        var isaretler=new TMP_Text[EtkiSeridi.Kapasite];
                        for(int i=0;i<simgeler.Length;i++)
                        {
                            var rt=Dugum("Etki"+i,g.Rt);
                            var im=simgeler[i]=rt.gameObject.AddComponent<Image>();
                            im.preserveAspect=true;
                            im.raycastTarget=false;
                            var y=Dugum("Isaret",rt);
                            Doldur(y);
                            var t=isaretler[i]=y.gameObject.AddComponent<TextMeshProUGUI>();
                            t.font=_harita["seviye"].GetComponent<HudParcasi>().Yazi.font;
                            t.color=new Color32(255,229,170,255);
                            t.alignment=TextAlignmentOptions.Center;
                            t.enableAutoSizing=true;
                            t.fontSizeMin=7*B;
                            t.fontSizeMax=12*B;
                            t.richText=false;
                            t.textWrappingMode=TextWrappingModes.NoWrap;
                            t.raycastTarget=false;
                            rt.gameObject.SetActive(false);
                        }
                        g.EtkiAta(simgeler,isaretler);
                        g.DugmeAta(Tikla((RectTransform)g.transform));
                        return g.gameObject;
                    }
                    case "sayi": return Kur<UcanSayi>(b, "yazi", ebeveyn, ad).gameObject;
                    case "sonuc": return Sonuc(ebeveyn, ad).gameObject;
                    default:
                    {
                        var k = Kur<AnlikKart>(b, null, ebeveyn, ad);
                        var so = new SerializedObject(k);
                        var (durum, gizli) = AnlikKartlar.TryGetValue(b, out var v) ? v : (null, true);
                        so.FindProperty("_varsayilanDurum").stringValue = durum ?? _agac[b].temelDurum;
                        so.FindProperty("_baslangictaGizli").boolValue = gizli;
                        so.ApplyModifiedPropertiesWithoutUndo();
                        return k.gameObject;
                    }
                }
            }

            BeceriYuvasi Yuva(Transform ebeveyn, string ad)
            {
                var y = Kur<BeceriYuvasi>("beceri", "dugme", ebeveyn, ad);
                y.DugmeAta(Tikla((RectTransform)y.transform));
                return y;
            }

            IksirDugmesi Iksir(Transform ebeveyn, string ad, bool mana)
            {
                var d = Kur<IksirDugmesi>("iksir", "dugme", ebeveyn, ad);
                d.Tanim(Tikla((RectTransform)d.transform), mana);
                // iksir ikonu duruma göre (jeton img: iksir@can / iksir@mana)
                var ikon = _harita.TryGetValue("ikon_resim", out var rt) ? rt.GetComponent<HudParcasi>() : null;
                if (ikon != null && ikon.Resim != null)
                {
                    ikon.Resim.sprite = SpriteBul("iksir", mana ? "mana" : "can", "ikon_resim");
                    ikon.Resim.enabled = ikon.Resim.sprite != null;
                }

                return d;
            }

            /// <summary>
            /// kokParca null: tam ekran kap (anchor 0..1) + en üst parçalar tuvale göre (üçte bir kuralıyla çapalı);
            /// dolu: o parça kök (havuz şablonları, yuvalar), alt ağacı ona göre.
            /// </summary>
            T Kur<T>(string bilesen, string kokParca, Transform ebeveyn, string ad) where T : HudBileseni
            {
                var a = _agac[bilesen];
                var harita = new Dictionary<string, RectTransform>(StringComparer.Ordinal);
                var liste = new List<HudParcasi>();
                var kokDugum = kokParca != null ? a.Bul(kokParca) : null;
                if (kokParca != null && kokDugum == null) throw new InvalidOperationException($"jetonda yok: {bilesen}.{kokParca}");
                RectTransform kok = null;
                if (kokDugum == null)
                {
                    kok = Dugum(ad, ebeveyn);
                    Doldur(kok);
                }

                foreach (var p in a.parcalar)
                {
                    if (kokDugum != null && p != kokDugum && !Altinda(a, p, kokDugum)) continue;
                    RectTransform rt;
                    if (p == kokDugum)
                    {
                        rt = kok = Dugum(ad, ebeveyn);
                        SolUst(rt, 0f, 0f, p.konum.g, p.konum.yuk);
                    }
                    else
                    {
                        var ust = p.ebeveyn != null && harita.TryGetValue(p.ebeveyn, out var e) ? e : kok;
                        rt = Dugum(p.ad, ust);
                        if (ust == kok && kokDugum == null) Capala(rt, p.konum);
                        else
                        {
                            var ek = a.Bul(p.ebeveyn).konum;
                            SolUst(rt, p.konum.x - ek.x, p.konum.y - ek.y, p.konum.g, p.konum.yuk);
                        }
                    }

                    harita[p.ad] = rt;
                    liste.Add(Parca(a, p, rt));
                }

                var grup = kok.GetComponent<CanvasGroup>();
                if (grup == null) grup = kok.gameObject.AddComponent<CanvasGroup>();
                var g = kok.gameObject.AddComponent<T>();
                g.Tanimla(bilesen, liste, grup);
                _harita = harita;
                return g;
            }

            static bool Altinda(BilesenAgaci a, ParcaDugumu p, ParcaDugumu kok)
            {
                for (var e = p.ebeveyn == null ? null : a.Bul(p.ebeveyn); e != null; e = e.ebeveyn == null ? null : a.Bul(e.ebeveyn))
                    if (e == kok)
                        return true;
                return false;
            }

            HudParcasi Parca(BilesenAgaci a, ParcaDugumu p, RectTransform rt)
            {
                var stil = Stil(a, p);
                var gRt = Dugum("Gorsel", rt);
                Doldur(gRt);
                var gorsel = gRt.gameObject.AddComponent<ParcaGorseli>();

                Image resim = null;
                var sprite = SpriteBul(a.ad, p);
                if (sprite != null || ResimParcasi(p.ad))
                {
                    var r = Dugum("Resim", rt);
                    Doldur(r);
                    resim = r.gameObject.AddComponent<Image>();
                    resim.sprite = sprite;
                    resim.preserveAspect = true;
                    resim.raycastTarget = false;
                    resim.enabled = sprite != null;
                }

                TextMeshProUGUI yazi = null;
                var metin = KendiMetni(a, p);
                bool yaprak = true;
                foreach (var _ in a.Cocuklar(p.ad))
                {
                    yaprak = false;
                    break;
                }

                if (metin != null || (yaprak && resim == null && stil != null && stil.yazi != null && stil.yazi.Var && !CizimParcasi(p.ad)))
                    yazi = Metin(rt, metin ?? "", stil, p);

                if (AnimasyonVar(a.ad, p.ad) || (a.ad == "kontrol" && p.ad == "oto_iksir"))
                    if (rt.GetComponent<CanvasGroup>() == null)
                        rt.gameObject.AddComponent<CanvasGroup>();

                var hp = rt.gameObject.AddComponent<HudParcasi>();
                hp.Tanimla(a.ad, a.temelDurum, a.temelDurum, p.ad, gorsel, yazi, resim, p.gizliDurumlar);
                if (a.temelDurum != null && p.gizliDurumlar.Contains(a.temelDurum)) rt.gameObject.SetActive(false);
                return hp;
            }

            ParcaStili Stil(BilesenAgaci a, ParcaDugumu p)
            {
                var s = _tema.Bul(a.ad, a.temelDurum, p.ad);
                for (int i = 0; s == null && i < p.durumlar.Count; i++) s = _tema.Bul(a.ad, p.durumlar[i], p.ad);
                if (s == null) Uyarilar.Add($"temada yok: {a.ad}.{p.ad}");
                return s;
            }

            static bool ResimParcasi(string p) => p.EndsWith("_resim", StringComparison.Ordinal) || p.EndsWith("_ikon", StringComparison.Ordinal) ||
                                                   p.EndsWith("_svg", StringComparison.Ordinal);

            /// <summary>Yalnız çizim (yazı taşımaz): çubuk dolumları, izler, çizgiler, kökler.</summary>
            static bool CizimParcasi(string p) => p.EndsWith("_dolu", StringComparison.Ordinal) || p.EndsWith("_iz", StringComparison.Ordinal) ||
                                                   p.StartsWith("cizgi", StringComparison.Ordinal) || p == "kok" || p == "esik" || p == "isinlar" ||
                                                   p == "karartma" || p.StartsWith("nokta", StringComparison.Ordinal);

            /// <summary>Parçanın kendi metni: örnek metinden çocuklarının metinleri çıkarılmış hâli (yoksa null).</summary>
            static string KendiMetni(BilesenAgaci a, ParcaDugumu p)
            {
                // Bu kapların örnek metni alt öğelerdeki değerlerin birleşimidir.
                if(a.ad=="sonuc" && (p.ad=="karartma" || p.ad=="kart_xp" || p.ad=="kart_esya" ||
                    p.ad=="kart_akce" || p.ad=="odul_listesi" || p.ad=="ek")) return null;
                if(a.ad=="kontrol" && p.ad=="sol_kap") return null;
                var m = p.ornekMetin;
                if (string.IsNullOrEmpty(m)) return null;
                foreach (var c in a.Cocuklar(p.ad))
                {
                    if (string.IsNullOrEmpty(c.ornekMetin)) continue;
                    int i = m.IndexOf(c.ornekMetin, StringComparison.Ordinal);
                    if (i >= 0) m = m.Remove(i, c.ornekMetin.Length);
                }

                m = m.Trim();
                return m.Length == 0 ? null : m;
            }

            TextMeshProUGUI Metin(RectTransform ebeveyn, string ornek, ParcaStili s, ParcaDugumu p)
            {
                var rt = Dugum("Yazi", ebeveyn);
                Doldur(rt);
                if (s != null)
                {
                    // içerik kutusu: dolgu + kenarlık (CSS sırası üst, sağ, alt, sol)
                    var d = s.dolgu;
                    var k = s.kenarlikGenisligi;
                    float Ust(float a, float b) => (float.IsNaN(a) ? 0f : a) + (float.IsNaN(b) ? 0f : b);
                    rt.offsetMin = new Vector2(Ust(d.w, k.w), Ust(d.z, k.z));
                    rt.offsetMax = new Vector2(-Ust(d.y, k.y), -Ust(d.x, k.x));
                }

                var t = rt.gameObject.AddComponent<TextMeshProUGUI>();
                t.text = ornek;
                t.raycastTarget = false;
                t.overflowMode = TextOverflowModes.Overflow;
                bool cokSatir = false;
                if (s?.yazi != null && s.yazi.Var)
                {
                    if (s.yazi.font != null) t.font = s.yazi.font;
                    t.fontSize = s.yazi.boyut;
                    t.alignment = s.yazi.hiza;
                    // web'de birden çok satıra kırılmış (ölçülen yükseklik > 1,6 satır) → sarma açık
                    float satir = float.IsNaN(s.yazi.satirYuksekligi) ? s.yazi.boyut * 1.2f : s.yazi.satirYuksekligi;
                    cokSatir = satir > 0f && p.konum.yuk * B > 1.6f * satir;
                }

                t.textWrappingMode = cokSatir ? TextWrappingModes.Normal : TextWrappingModes.NoWrap;
                return t;
            }

            /// <summary>Tıklanır parça: Button + görünmez, en az tema.DokunmaEnAz genişletilmiş ışın hedefi (yalnız bu ışın alır).</summary>
            Button Tikla(RectTransform rt)
            {
                var mevcut = rt.Find("Dokunma");
                var alan = mevcut != null ? mevcut.GetComponent<DokunmaAlani>() : null;
                if (alan == null)
                {
                    var d = Dugum("Dokunma", rt);
                    Doldur(d);
                    alan = d.gameObject.AddComponent<DokunmaAlani>();
                }

                alan.EnAz = _tema.DokunmaEnAz;
                var b = rt.gameObject.GetComponent<Button>();
                if (b == null) b = rt.gameObject.AddComponent<Button>();
                b.targetGraphic = alan;
                b.transition = Selectable.Transition.None;
                b.navigation = new Navigation { mode = Navigation.Mode.None };
                return b;
            }

            bool AnimasyonVar(string b, string p)
            {
                var son = "." + p;
                foreach (var a in _ayarlar.jeton.animasyonlar)
                    if (a.anahtar.StartsWith(b + "@", StringComparison.Ordinal) && a.anahtar.EndsWith(son, StringComparison.Ordinal))
                        return true;
                return false;
            }

            /// <summary>Jeton img alanı (Assets/... yolu; "(içerik görseli)" kopyalanmadı → null). Temel durum önce.</summary>
            Sprite SpriteBul(string bilesen, ParcaDugumu p)
            {
                var a = _agac[bilesen];
                var s = SpriteBul(bilesen, a.temelDurum, p.ad);
                for (int i = 0; s == null && i < p.durumlar.Count; i++) s = SpriteBul(bilesen, p.durumlar[i], p.ad);
                return s;
            }

            Sprite SpriteBul(string bilesen, string durum, string parca)
            {
                var pv = JsonCozucu.Nesne(JsonCozucu.Nesne(JsonCozucu.Nesne(JsonCozucu.Nesne(_jeton, bilesen), "durumlar"), durum ?? ""), "parcalar");
                var p = JsonCozucu.Nesne(pv, parca);
                if (p == null || !p.TryGetValue("img", out var img)) return null;
                string yol = img as string;
                if (yol == null && img is Dictionary<string, object> h) yol = JsonCozucu.Metin(h, "Elentha");
                if (yol == null || !yol.StartsWith("Assets/", StringComparison.Ordinal)) return null;
                var s = AssetDatabase.LoadAssetAtPath<Sprite>(yol);
                if (s == null) Uyarilar.Add($"sprite yok (Korant/Varlık içe aktarımı?): {yol}");
                return s;
            }

            // -------------------------------------------------------------- sonuç paneli

            /// <summary>
            /// Jeton her yinelenen öğenin yalnız birini ölçtü (yıldız, kart etiketi/değeri, düğme). Kopyalar ve iki durumun
            /// (zafer / yenilgi) yerleşimi savas_duzeni.json'dan (iki halk, 880×406 ve 667×375) gelir.
            /// </summary>
            SonucPaneli Sonuc(Transform ebeveyn, string ad)
            {
                var s = Kur<SonucPaneli>("sonuc", null, ebeveyn, ad);
                var h = _harita;
                var liste = new List<HudParcasi>(s.Parcalar);
                var zafer = Olcum("zafer");
                Taraf halk=Taraf.Elentha;
                bool dar=false;
                var yerlesim = new List<DurumYerlesimi>();

                // yıldızlar
                var yildiz = h["yildiz_dolu"];
                var yildizlar=new List<RectTransform>{yildiz};
                for (int i = 1; zafer.ContainsKey("sonuc.yildiz." + i); i++)
                {
                    var k = Kopya(yildiz, "yildiz_dolu" + i, liste);
                    yildizlar.Add(k);
                    Yerlestir(k, zafer["sonuc.yildiz." + i].r, zafer["sonuc.yildizlar"].r);
                }

                // kartlar: etiket + değer her kartta (jetonda yalnız akçe kartında ölçüldü)
                string[] kartlar = { "kart_akce", "kart_xp", "kart_esya" };
                var etiket = h["kart_etiket"];
                var deger = h["kart_deger"];
                var xpIkon = h.TryGetValue("xp_ikon", out var xi) ? xi : null;
                var odulIkon = h.TryGetValue("odul_ikon", out var oi) ? oi : null;
                var etiketler = new RectTransform[kartlar.Length];
                var degerler = new RectTransform[kartlar.Length];
                etiketler[0] = etiket;
                degerler[0] = deger;
                for (int i = 1; i < kartlar.Length; i++) etiketler[i] = Kopya(etiket, "kart_etiket" + i, liste, h[kartlar[i]]);
                // XP kartının değeri: akçe değerinin kopyası (akçe ikonu ve seçiciden yanlış bağlanan XP ikonu atılır)
                degerler[1] = Kopya(deger, "kart_deger1", liste, h[kartlar[1]]);
                var atilacak = new List<GameObject>();
                foreach (Transform c in degerler[1])
                    if (c.name == "odul_ikon" || c.name == "xp_ikon")
                        atilacak.Add(c.gameObject);
                foreach (var go in atilacak) Object.DestroyImmediate(go);
                if (xpIkon != null) xpIkon.SetParent(degerler[1], true); // web: .p25r-card.xp > b > span.rib-xp > img
                // eşya kartının "değeri": ödül yoksa b.p25r-none ("—"); ödül listesi zaferde
                degerler[2] = h.TryGetValue("kart_bos", out var bos) ? bos : null;
                if (odulIkon == null) Uyarilar.Add("sonuc.odul_ikon yok");

                // düğmeler: zafer Tekrar · Devam(vurgulu) · Savaş dökümü · Şehir; yenilgi Devam yok
                var duz = h["dugme"];
                var vurgulu = h["dugme_vurgulu"];
                var dugmeler = new List<Button>();
                var dugmeRt = new List<RectTransform>();
                bool duzKullanildi = false, vurguluKullanildi = false;
                for (int i = 0; zafer.TryGetValue("sonuc.dugme." + i, out var o); i++)
                {
                    bool v = o.sinif.Contains("k-btn1");
                    RectTransform rt;
                    if (v && !vurguluKullanildi)
                    {
                        rt = vurgulu;
                        vurguluKullanildi = true;
                    }
                    else if (!v && !duzKullanildi)
                    {
                        rt = duz;
                        duzKullanildi = true;
                    }
                    else rt = Kopya(v ? vurgulu : duz, "dugme" + i, liste);

                    rt.name = "dugme" + i;
                    Yerlestir(rt, o.r, zafer["sonuc.dugmeler"].r);
                    var hp = rt.GetComponent<HudParcasi>();
                    if (hp != null) hp.Yaz(OgeMetni("zafer", "sonuc.dugme." + i));
                    dugmeler.Add(Tikla(rt));
                    dugmeRt.Add(rt);
                }

                s.DugmeleriAta(dugmeler.ToArray(), Tikla(h["kapat"]), Tikla(h["kart_esya"]));
                // Sonuç açıkken dokunuşlar alttaki savaş kontrollerine geçmesin.
                var engel=Dugum("Engel",h["karartma"]);
                Doldur(engel);
                engel.SetAsFirstSibling();
                engel.gameObject.AddComponent<DokunmaAlani>().EnAz=0;

                // durum yerleşimleri (konumlar ebeveyn ölçümüne göre)
                void Ekle(string durum, Dictionary<string, (Dikdortgen r, string sinif)> o, RectTransform rt, string id, string ebeveynId)
                {
                    if (rt == null) return;
                    if (!o.TryGetValue(id, out var r))
                    {
                        yerlesim.Add(new DurumYerlesimi { taraf=halk, dar=dar, durum = durum, rt = rt, gizli = true });
                        return;
                    }

                    var e = ebeveynId != null && o.TryGetValue(ebeveynId, out var er) ? er.r : default;
                    yerlesim.Add(new DurumYerlesimi
                    {
                        taraf=halk, dar=dar, durum = durum, rt = rt,
                        konum = new Vector2((r.r.x - e.x) * B, -(r.r.y - e.y) * B),
                        boyut = new Vector2(r.r.g * B, r.r.yuk * B),
                    });
                }

                foreach(var taraf in new[]{Taraf.Elentha,Taraf.Kragmir})
                foreach(var durum in new[]{"zafer","yenilgi"})
                foreach(var darMi in new[]{false,true})
                {
                    halk=taraf;
                    dar=darMi;
                    var o=Olcum(durum,dar?"667x375":"880x406",taraf.ToString());
                    if (o.TryGetValue("sonuc.kutu", out var kutu))
                        yerlesim.Add(new DurumYerlesimi { taraf=halk, dar=dar, durum = durum, rt = h["kutu"], boyut = new Vector2(kutu.r.g * B, kutu.r.yuk * B), sonucKutusu = true });
                    Ekle(durum, o, h["kapat"], "sonuc.kapat", "sonuc.kutu");
                    Ekle(durum, o, h["ust"], "sonuc.ust", "sonuc.kutu");
                    Ekle(durum, o, h["arma"], "sonuc.arma", "sonuc.ust");
                    Ekle(durum, o, h["baslik"], "sonuc.baslik", "sonuc.ust");
                    Ekle(durum,o,h["yildizlar"],"sonuc.yildizlar","sonuc.ust");
                    for(int j=0;j<yildizlar.Count;j++)
                        Ekle(durum,o,yildizlar[j],"sonuc.yildiz."+j,"sonuc.yildizlar");
                    Ekle(durum, o, h["alt_yazi"], "sonuc.alt_yazi", "sonuc.ust");
                    Ekle(durum, o, h["icerik"], "sonuc.icerik", "sonuc.kutu");
                    Ekle(durum, o, h["kartlar"], "sonuc.kartlar", "sonuc.icerik");
                    for (int i = 0; i < kartlar.Length; i++)
                    {
                        Ekle(durum, o, h[kartlar[i]], "sonuc.kart." + i, "sonuc.kartlar");
                        Ekle(durum, o, etiketler[i], "sonuc.kart.etiket." + i, "sonuc.kart." + i);
                        Ekle(durum, o, degerler[i], "sonuc.kart.deger." + i, "sonuc.kart." + i);
                    }

                    if (h.TryGetValue("kart_not", out var not)) Ekle(durum, o, not, "sonuc.kart.not", "sonuc.kart.0");
                    if (h.TryGetValue("odul_listesi", out var odul)) Ekle(durum, o, odul, "sonuc.kart.odul", "sonuc.kart.2");
                    // ek satır: görünürlüğü metin belirler (SonucPaneli.Ac); yalnız ölçülen durumda konum
                    if (h.TryGetValue("ek", out var ekRt) && o.ContainsKey("sonuc.ek")) Ekle(durum, o, ekRt, "sonuc.ek", "sonuc.icerik");
                    if (h.TryGetValue("ek_satir",out var ekSatir))
                        Ekle(durum,o,ekSatir,o.ContainsKey("sonuc.ek.satir")?"sonuc.ek.satir":"sonuc.ek.satir.0","sonuc.ek");
                    Ekle(durum, o, h["dugmeler"], "sonuc.dugmeler", "sonuc.icerik");
                    // düğmeler metne göre eşlenir (yenilgide "Devam" yok, şehir düğmesi halka göre)
                    for (int i = 0; i < dugmeRt.Count; i++)
                    {
                        var hedef = OgeMetni("zafer", "sonuc.dugme." + i);
                        string id = null;
                        for (int j = 0; o.ContainsKey("sonuc.dugme." + j); j++)
                            if (OgeMetni(durum, "sonuc.dugme." + j) == hedef || (i == dugmeRt.Count - 1 && !o.ContainsKey("sonuc.dugme." + (j + 1))))
                            {
                                id = "sonuc.dugme." + j;
                                break;
                            }

                        Ekle(durum, o, dugmeRt[i], id ?? "-", "sonuc.dugmeler");
                    }
                }

                s.YerlesimleriAta(yerlesim);
                s.Tanimla("sonuc", liste, s.Grup);
                return s;
            }

            /// <summary>Parça düğümünü (HudParcasi'yla) aynı ebeveyne ya da verilen ebeveyne kopyalar; kopyanın parçaları listeye eklenir.</summary>
            static RectTransform Kopya(RectTransform kaynak, string ad, List<HudParcasi> liste, Transform ebeveyn = null)
            {
                var k = Object.Instantiate(kaynak.gameObject, ebeveyn != null ? ebeveyn : kaynak.parent, false);
                k.name = ad;
                var rt = (RectTransform)k.transform;
                var hp = k.GetComponent<HudParcasi>();
                if (hp != null) liste.Add(hp);
                return rt;
            }

            void Yerlestir(RectTransform rt, Dikdortgen r, Dikdortgen ebeveyn) => SolUst(rt, r.x - ebeveyn.x, r.y - ebeveyn.y, r.g, r.yuk);

            Dictionary<string, (Dikdortgen r, string sinif)> Olcum(string an,string boyut="880x406",string halk="Elentha")
            {
                var o = JsonCozucu.Nesne(JsonCozucu.Nesne(JsonCozucu.Nesne(JsonCozucu.Nesne(_duzen, "anlar"), an), halk), boyut);
                if (o == null) throw new InvalidOperationException("savas_duzeni.json: anlar." + an + "."+halk+"."+boyut+" yok");
                return HudDuzenVerisi.Rects(o);
            }

            string OgeMetni(string an, string id)
            {
                var o = JsonCozucu.Nesne(JsonCozucu.Nesne(JsonCozucu.Nesne(JsonCozucu.Nesne(_duzen, "anlar"), an), "Elentha"), "880x406");
                foreach (var x in JsonCozucu.Dizi(o, "ogeler") ?? new List<object>())
                    if (JsonCozucu.Metin(x, "id") == id)
                        return JsonCozucu.Metin(x, "metin");
                return null;
            }

            // -------------------------------------------------------------- HUD

            void HudKur(Dictionary<string, GameObject> hazir)
            {
                var kok = Dugum(SavasHudYollari.HudAdi, null);
                var tuval = kok.gameObject.AddComponent<Canvas>();
                tuval.renderMode = RenderMode.ScreenSpaceOverlay;
                var olcek = kok.gameObject.AddComponent<CanvasScaler>();
                // ArayuzKoku ile aynı referans: 1760×812, Match=1 (yükseklik)
                olcek.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
                olcek.referenceResolution = new Vector2(ArayuzKoku.ReferansGenislik, ArayuzKoku.ReferansYukseklik);
                olcek.screenMatchMode = CanvasScaler.ScreenMatchMode.MatchWidthOrHeight;
                olcek.matchWidthOrHeight = 1f;
                kok.gameObject.AddComponent<GraphicRaycaster>();
                var tema = kok.gameObject.AddComponent<TemaYoneticisi>();
                tema.Ayarla(_ayarlar.elenthaTemasi, _ayarlar.kragmirTemasi);
                var olcekleyici = kok.gameObject.AddComponent<HudOlcekleyici>();
                var hud = kok.gameObject.AddComponent<SavasArayuzu>();
                hud.Tanimla(_ayarlar, tema, olcekleyici);

                // alt tuvaller (çizim sırası = hiyerarşi sırası); ışın yalnız tıklanır öğe taşıyanlarda
                var arka = AltTuval(kok, "Arka", true);
                var sahne = AltTuval(kok, "Sahne", true);
                var sayilar = AltTuval(kok, "Sayilar", false);
                var ust = AltTuval(kok, "Ust", false);
                var alt = AltTuval(kok, "Alt", true);
                var katman = AltTuval(kok, "Katman", false);
                var sonucT = AltTuval(kok, "Sonuc", true);

                // sahne dokunma alanı: en arkada, tam ekran, görünmez (hedef seçimi)
                var dokunma = Dugum("SahneDokunma", arka);
                Doldur(dokunma);
                dokunma.gameObject.AddComponent<DokunmaAlani>().EnAz = 0f;
                dokunma.gameObject.AddComponent<SahneDokunmaAlani>().Ata(hud);

                T Ornek<T>(string b, Transform ebeveyn) where T : Component
                {
                    if (!hazir.TryGetValue(b, out var p) || p == null) throw new InvalidOperationException("prefab yok: " + b);
                    var go = (GameObject)PrefabUtility.InstantiatePrefab(p, ebeveyn);
                    return go.GetComponent<T>();
                }

                var vinyet = Ornek<AnlikKart>("vinyet", arka);
                var ustaVinyet = Ornek<AnlikKart>("usta_vinyet", arka);

                var basUstuKatmani = Dugum("BasUstuKatmani", sahne);
                Doldur(basUstuKatmani);
                var basUstu = basUstuKatmani.gameObject.AddComponent<BasUstuKatmani>();
                basUstu.SablonAta(Ornek<BasUstuGostergesi>("bas_ustu", basUstuKatmani));

                var sayiKatmani = Dugum("UcanSayiKatmani", sayilar);
                Doldur(sayiKatmani);
                var ucan = sayiKatmani.gameObject.AddComponent<UcanSayiKatmani>();
                ucan.SablonAta(Ornek<UcanSayi>("sayi", sayiKatmani));

                var oyuncu = Ornek<OyuncuKartiGorunumu>("oyuncu_karti", ust);
                var hedef = Ornek<HedefKartiGorunumu>("hedef_karti", ust);
                var dalga = Ornek<DalgaGorunumu>("dalga", ust);
                var boss = Ornek<BossCubuguGorunumu>("boss_cubugu", ust);
                var sira = Ornek<SiraSeridiGorunumu>("sira_seridi", ust);
                var parti = Ornek<SiraSeridiGorunumu>("parti_rayi", ust);

                var bilgi = Ornek<BilgiSatiriGorunumu>("bilgi_satiri", alt);
                var beceri = Ornek<BeceriCubuguGorunumu>("beceri_cubugu", alt);
                var kontrol = Ornek<KontrolGorunumu>("kontrol", alt);

                var duyuru = Ornek<AnlikKart>("duyuru", katman);
                var acilis = Ornek<AnlikKart>("acilis_karti", katman);
                var bitis = Ornek<AnlikKart>("bitis_karti", katman);
                var bossKarti = Ornek<AnlikKart>("boss_karti", katman);
                var otoIpucu = Ornek<AnlikKart>("oto_ipucu", katman);

                var sonuc = Ornek<SonucPaneli>("sonuc", sonucT);

                hud.GorunumleriAta(oyuncu, hedef, dalga, boss, sira, parti, beceri, bilgi, kontrol, vinyet, basUstu, ucan, duyuru, acilis, bitis,
                    bossKarti, ustaVinyet, otoIpucu, sonuc);

                var gorunumler = new Dictionary<string, HudBileseni>
                {
                    ["vinyet"] = vinyet, ["oyuncu_karti"] = oyuncu, ["hedef_karti"] = hedef, ["dalga"] = dalga, ["kontrol"] = kontrol,
                    ["bilgi_satiri"] = bilgi, ["beceri_cubugu"] = beceri, ["sonuc"] = sonuc,
                };
                var ogeler = new List<HudYerlesimi>();
                foreach (var (b, parca, id) in Yerlesimler)
                {
                    RectTransform rt = null;
                    if (gorunumler.TryGetValue(b, out var g))
                        foreach (var p in g.Parcalar)
                            if (p != null && p.Parca == parca)
                            {
                                rt = p.Rt;
                                break;
                            }

                    if (rt == null || _ayarlar.duzen.Bul(id) == null)
                    {
                        Uyarilar.Add($"ölçekleyici öğesi bağlanamadı: {id} ({b}.{parca})");
                        continue;
                    }

                    ogeler.Add(new HudYerlesimi { id = id, rt = rt });
                }

                olcekleyici.Tanimla(_ayarlar, ogeler);
                Kaydet(kok.gameObject, SavasHudYollari.HudAdi);
            }

            RectTransform AltTuval(RectTransform kok, string ad, bool isin)
            {
                var rt = Dugum(ad, kok);
                Doldur(rt);
                rt.gameObject.AddComponent<Canvas>(); // iç içe tuval: yalnız kendi içeriği yeniden kurulur
                if (isin) rt.gameObject.AddComponent<GraphicRaycaster>();
                return rt;
            }

            // -------------------------------------------------------------- RectTransform yardımcıları

            static int UiKatmani => LayerMask.NameToLayer("UI") >= 0 ? LayerMask.NameToLayer("UI") : 0;

            static RectTransform Dugum(string ad, Transform ebeveyn)
            {
                var go = new GameObject(ad, typeof(RectTransform)) { layer = UiKatmani };
                if (ebeveyn != null) go.transform.SetParent(ebeveyn, false);
                return (RectTransform)go.transform;
            }

            static void Doldur(RectTransform rt)
            {
                rt.anchorMin = Vector2.zero;
                rt.anchorMax = Vector2.one;
                rt.pivot = new Vector2(0.5f, 0.5f);
                rt.offsetMin = rt.offsetMax = Vector2.zero;
            }

            /// <summary>Ebeveynin sol üstüne göre CSS px dikdörtgeni.</summary>
            void SolUst(RectTransform rt, float x, float y, float g, float yuk)
            {
                rt.anchorMin = rt.anchorMax = new Vector2(0f, 1f);
                rt.pivot = new Vector2(0f, 1f);
                rt.anchoredPosition = new Vector2(x * B, -y * B);
                rt.sizeDelta = new Vector2(g * B, yuk * B);
            }

            /// <summary>
            /// Tam ekran kabın en üst parçası: tuvali kaplıyorsa esner; değilse merkezinin düştüğü üçte bire göre sol/orta/sağ ve
            /// üst/orta/alt çapa (ekran oranı değişince kenara/merkeze bağlı kalır). Ölçekleyicinin yerleştirdiği öğeleri
            /// HudOlcekleyici çalışma anında yeniden konumlar; bu yalnız 880×406 başlangıcıdır.
            /// </summary>
            void Capala(RectTransform rt, Dikdortgen r)
            {
                if (r.g >= RefGen - 1f && r.yuk >= RefYuk - 1f)
                {
                    Doldur(rt);
                    return;
                }

                float ax = Ucte(r.OrtaX / RefGen), ay = 1f - Ucte(r.OrtaY / RefYuk);
                rt.anchorMin = rt.anchorMax = rt.pivot = new Vector2(ax, ay);
                float px = r.x + r.g * ax - RefGen * ax;
                float py = r.y + r.yuk * (1f - ay) - RefYuk * (1f - ay);
                rt.anchoredPosition = new Vector2(px * B, -py * B);
                rt.sizeDelta = new Vector2(r.g * B, r.yuk * B);
            }

            static float Ucte(float o) => o < 1f / 3f ? 0f : o > 2f / 3f ? 1f : 0.5f;
        }
    }
}
