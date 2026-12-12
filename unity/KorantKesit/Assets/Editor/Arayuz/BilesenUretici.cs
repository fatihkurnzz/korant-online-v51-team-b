// "Korant/UI bileşen prefab'larını üret": Assets/_Korant/UI/Prefablar/*.prefab — hiyerarşi kodda kurulur, prefab elle düzenlenmez.
// Değerler: boyutlar ve iç ölçüler üretilmiş temadan (Elentha; iki halkada aynı), pencere/modal iç yerleşimi
// unity/kabul/vitrin_duzeni.json ölçümünden (iki ekran boyutu → CapaUyumu çapa + öteleme). Sabit sayı yazılmaz;
// tek istisna Unity'nin kendi varsayılanları (pivot 0,5 vb.).
// Önkoşul: "Korant/UI temalarını jetonlardan üret" (boyutlar temadan okunur).
// Prefablar tema taşımaz (SabitTema boş): sahnede üst nesnedeki TemaYoneticisi'nin etkin halkasıyla çizilir.
// Not: Unity Editor'da çalıştırılarak doğrulanmadı; yalnız derleme kontrolünden geçti.
using System;
using System.Collections.Generic;
using Korant.Arayuz.Bilesenler;
using TMPro;
using UnityEditor;
using UnityEngine;
using UnityEngine.UI;
using Object = UnityEngine.Object;

namespace Korant.Arayuz.Araclar
{
    public static class BilesenUretici
    {
        public const string Kapat = "✕";

        // Prefab adları (VitrinKurulum da kullanır)
        public const string PanelAdi = "Panel", KartAdi = "Kart", Kart2Adi = "Kart2", IpucuAdi = "Ipucu", BolumBasligiAdi = "BolumBasligi",
            ListeSatiriAdi = "ListeSatiri", SekmeAdi = "Sekme", SekmeSeridiAdi = "SekmeSeridi", PencereAdi = "PencereKabugu", ModalAdi = "ModalKutusu",
            ListeDugmeAdi = "Dugme_ListeDugme", ListeDugmeOnayAdi = "Dugme_ListeDugmeOnay", PencereKapatAdi = "Dugme_PencereKapat",
            ModalKapatAdi = "Dugme_ModalKapat";

        public static string DugmeAdi(DugmeTuru t) => "Dugme_" + t;
        public static string RozetAdi(RozetTuru t) => "Rozet_" + t;
        public static string Yol(string ad) => EditorOrtak.PrefabKlasoru + "/" + ad + ".prefab";
        public static GameObject Yukle(string ad) => AssetDatabase.LoadAssetAtPath<GameObject>(Yol(ad));

        static TemaVarligi _tema;
        static VitrinDuzeni _vitrin;

        [MenuItem("Korant/UI bileşen prefab'larını üret")]
        public static void Uret()
        {
            _tema = AssetDatabase.LoadAssetAtPath<TemaVarligi>(EditorOrtak.TemaYolu(Taraf.Elentha));
            if (_tema == null)
            {
                Debug.LogError("[BilesenUretici] tema yok: önce 'Korant/UI temalarını jetonlardan üret'");
                return;
            }

            var vitrinMetni = EditorOrtak.Oku(EditorOrtak.VitrinDuzeniYolu, true);
            _vitrin = VitrinDuzeni.Coz(vitrinMetni);
            EditorOrtak.Klasor(EditorOrtak.PrefabKlasoru);

            try
            {
                foreach (DugmeTuru t in Enum.GetValues(typeof(DugmeTuru)))
                    DugmeUret(DugmeAdi(t), t, null, Ornek(t), null);
                DugmeUret(ListeDugmeAdi, DugmeTuru.Kucuk, "liste.dugme", "Gir", null);
                DugmeUret(ListeDugmeOnayAdi, DugmeTuru.Kucuk, "liste.dugme_onay", "Al", null);
                DugmeUret(PencereKapatAdi, DugmeTuru.Ikincil, "pencere.kapat", Kapat, CekirdekKomutlari.PencereKapat);
                DugmeUret(ModalKapatAdi, DugmeTuru.Ikincil, "modal.kapat", Kapat, CekirdekKomutlari.ModalKapat);

                RozetUret(RozetTuru.Cip, GorselDurum.Normal, "Boşta");
                RozetUret(RozetTuru.Nadirlik, GorselDurum.G0, "Standart");
                RozetUret(RozetTuru.Sayi, GorselDurum.Normal, "3");
                PanelUret();
                KartUret(KartAdi, KartTuru.Kart);
                KartUret(Kart2Adi, KartTuru.Kart2);
                IpucuUret();
                BolumBasligiUret();
                ListeSatiriUret();
                SekmeUret();
                SekmeSeridiUret();
                PencereUret();
                ModalUret();
            }
            finally
            {
                _tema = null;
                _vitrin = null;
            }

            AssetDatabase.SaveAssets();
            Debug.Log("[BilesenUretici] prefablar: " + EditorOrtak.PrefabKlasoru);
        }

        static string Ornek(DugmeTuru t)
        {
            switch (t)
            {
                case DugmeTuru.Birincil: return "Evet";
                case DugmeTuru.Onay: return "Al";
                case DugmeTuru.Tehlike: return "Parçala";
                case DugmeTuru.Kucuk: return "Gir";
                default: return "Vazgeç";
            }
        }

        // ------------------------------------------------------------------ yardımcılar

        static int UiKatmani => LayerMask.NameToLayer("UI") >= 0 ? LayerMask.NameToLayer("UI") : 0;

        public static RectTransform Dugum(string ad, Transform ebeveyn)
        {
            var go = new GameObject(ad, typeof(RectTransform)) { layer = UiKatmani };
            if (ebeveyn != null) go.transform.SetParent(ebeveyn, false);
            return (RectTransform)go.transform;
        }

        public static void Doldur(RectTransform rt)
        {
            rt.anchorMin = Vector2.zero;
            rt.anchorMax = Vector2.one;
            rt.pivot = new Vector2(0.5f, 0.5f);
            rt.offsetMin = rt.offsetMax = Vector2.zero;
        }

        static ParcaGorseli Gorsel(RectTransform kok)
        {
            var rt = Dugum("Gorsel", kok);
            Doldur(rt);
            rt.gameObject.AddComponent<LayoutElement>().ignoreLayout = true;
            return rt.gameObject.AddComponent<ParcaGorseli>();
        }

        static TextMeshProUGUI Metin(RectTransform ebeveyn, string ad, string ornek)
        {
            var rt = Dugum(ad, ebeveyn);
            var t = rt.gameObject.AddComponent<TextMeshProUGUI>();
            t.text = ornek;
            t.raycastTarget = false;
            t.textWrappingMode = TextWrappingModes.NoWrap;
            t.overflowMode = TextOverflowModes.Overflow;
            return t;
        }

        static DokunmaAlani Dokunma(RectTransform kok)
        {
            var rt = Dugum("Dokunma", kok);
            Doldur(rt);
            rt.gameObject.AddComponent<LayoutElement>().ignoreLayout = true;
            var d = rt.gameObject.AddComponent<DokunmaAlani>();
            d.EnAz = _tema.DokunmaEnAz;
            return d;
        }

        /// <summary>Bileşen içeriği: ebeveyni dolduran düzen grubu (dolgu KokCiz'de temadan).</summary>
        static RectTransform Icerik<TGrup>(RectTransform kok, TextAnchor hiza) where TGrup : HorizontalOrVerticalLayoutGroup
        {
            var rt = Dugum("Icerik", kok);
            Doldur(rt);
            var g = rt.gameObject.AddComponent<TGrup>();
            g.childAlignment = hiza;
            g.childControlWidth = g.childControlHeight = true;
            g.childForceExpandWidth = g.childForceExpandHeight = false;
            return rt;
        }

        static void Boyut(RectTransform rt, string bilesen, string durum, string parca)
        {
            var s = _tema.Bul(bilesen, durum, parca);
            if (s == null)
            {
                Debug.LogWarning($"[BilesenUretici] temada yok: {bilesen}@{durum}.{parca}");
                return;
            }

            rt.sizeDelta = new Vector2(ParcaStili.Ya(s.sabit.x, s.boyut.x), ParcaStili.Ya(s.sabit.y, s.boyut.y));
        }

        static GameObject Kaydet(RectTransform kok, string ad)
        {
            var yol = Yol(ad);
            var prefab = PrefabUtility.SaveAsPrefabAsset(kok.gameObject, yol);
            Object.DestroyImmediate(kok.gameObject);
            return prefab;
        }

        static T Ornek<T>(string prefabAdi, Transform ebeveyn) where T : Component
        {
            var prefab = Yukle(prefabAdi);
            if (prefab == null) throw new InvalidOperationException("prefab yok: " + Yol(prefabAdi));
            var go = (GameObject)PrefabUtility.InstantiatePrefab(prefab, ebeveyn);
            return go.GetComponent<T>();
        }

        /// <summary>Vitrin ölçümünden (Elentha; iki halkada aynı) iki boyutlu çapa: ebeveynId null → tuval.</summary>
        static CapaDortgeni Capa(string sahne, string ebeveynId, string id)
        {
            var a = _vitrin.Bul(sahne, Taraf.Elentha, "880x406");
            var b = _vitrin.Bul(sahne, Taraf.Elentha, "667x375");
            if (a == null || b == null || a.Oge(id) == null || b.Oge(id) == null)
                throw new InvalidOperationException($"vitrin_duzeni.json: {sahne}/{id} yok");
            VitrinDikdortgeni Ebeveyn(VitrinSahnesi s) =>
                ebeveynId == null ? new VitrinDikdortgeni { G = s.TuvalG, Yuk = s.TuvalYuk } : s.Oge(ebeveynId).Unity;
            var pa = Ebeveyn(a);
            var pb = Ebeveyn(b);
            var oa = a.Oge(id).Unity;
            var ob = b.Oge(id).Unity;
            var x = CapaUyumu.Eksen(oa.X - pa.X, oa.G, pa.G, ob.X - pb.X, ob.G, pb.G);
            var y = CapaUyumu.Eksen(oa.Y - pa.Y, oa.Yuk, pa.Yuk, ob.Y - pb.Y, ob.Yuk, pb.Yuk);
            return CapaDortgeni.Olustur(x, y);
        }

        static Panel PanelOrnegi(string ad, Transform ebeveyn, string anahtar)
        {
            var p = Ornek<Panel>(PanelAdi, ebeveyn);
            p.name = ad;
            p.Anahtar = anahtar;
            return p;
        }

        // ------------------------------------------------------------------ bileşenler

        static void DugmeUret(string ad, DugmeTuru tur, string ozel, string etiketMetni, string komut)
        {
            var kok = Dugum(ad, null);
            var bilesen = string.IsNullOrEmpty(ozel) ? Dugme.JetonAdi(tur) : ozel;
            Boyut(kok, bilesen, "normal", "kok");
            var dokunma = Dokunma(kok);
            var gorsel = Gorsel(kok);
            var etiket = Metin(gorsel.Rt, "Etiket", etiketMetni);
            Doldur(etiket.rectTransform);
            var d = kok.gameObject.AddComponent<Dugme>();
            d.Bagla(gorsel, etiket, dokunma);
            d.Tur = tur;
            d.BilesenOzel = ozel;
            var k = kok.gameObject.AddComponent<DugmeKomutu>();
            k.Komut = komut;
            Kaydet(kok, ad);
        }

        static void RozetUret(RozetTuru tur, GorselDurum durum, string ornek)
        {
            var ad = RozetAdi(tur);
            var kok = Dugum(ad, null);
            var r = kok.gameObject.AddComponent<Rozet>();
            var gorsel = Gorsel(kok);
            var icerik = Icerik<HorizontalLayoutGroup>(kok, TextAnchor.MiddleCenter);
            var metin = Metin(icerik, "Metin", ornek);
            r.Bagla(gorsel, icerik);
            r.Bagla(metin);
            r.Ayarla(tur, durum, ornek);
            Boyut(kok, r.BilesenAdi, GorselDurumAdlari.JetonAdi(durum), "kok");
            Kaydet(kok, ad);
        }

        static void PanelUret()
        {
            var kok = Dugum(PanelAdi, null);
            var p = kok.gameObject.AddComponent<Panel>();
            var gorsel = Gorsel(kok);
            var icerik = Icerik<HorizontalLayoutGroup>(kok, TextAnchor.MiddleLeft);
            var metin = Metin(icerik, "Metin", "");
            metin.gameObject.SetActive(false);
            p.Bagla(gorsel, icerik);
            p.MetinAlani = metin;
            Kaydet(kok, PanelAdi);
        }

        static void KartUret(string ad, KartTuru tur)
        {
            var kok = Dugum(ad, null);
            var k = kok.gameObject.AddComponent<Kart>();
            k.Tur = tur;
            Boyut(kok, k.BilesenAdi, "normal", "kart");
            var gorsel = Gorsel(kok);
            var icerik = Icerik<VerticalLayoutGroup>(kok, TextAnchor.UpperLeft);
            var baslik = Metin(icerik, "Baslik", ad);
            var aciklama = Metin(icerik, "Aciklama", tur == KartTuru.Kart2 ? "k-card2" : "k-card");
            k.Bagla(gorsel, icerik);
            k.Bagla(baslik, aciklama);
            Kaydet(kok, ad);
        }

        static void IpucuUret()
        {
            var kok = Dugum(IpucuAdi, null);
            Boyut(kok, "ipucu", "normal", "kok");
            var i = kok.gameObject.AddComponent<Ipucu>();
            var gorsel = Gorsel(kok);
            var icerik = Icerik<HorizontalLayoutGroup>(kok, TextAnchor.MiddleLeft);
            var metin = Metin(icerik, "Metin", "İpucu");
            metin.textWrappingMode = TextWrappingModes.Normal;
            i.Bagla(gorsel, icerik);
            i.Bagla(metin);
            Kaydet(kok, IpucuAdi);
        }

        static void BolumBasligiUret()
        {
            var kok = Dugum(BolumBasligiAdi, null);
            Boyut(kok, "baslik.bolum", "normal", "kok");
            var b = kok.gameObject.AddComponent<BolumBasligi>();
            var gorsel = Gorsel(kok);
            var icerik = Icerik<HorizontalLayoutGroup>(kok, TextAnchor.MiddleLeft);
            var metin = Metin(icerik, "Metin", "Bölüm");
            b.Bagla(gorsel, icerik);
            b.Bagla(metin);
            Kaydet(kok, BolumBasligiAdi);
        }

        static void ListeSatiriUret()
        {
            var kok = Dugum(ListeSatiriAdi, null);
            Boyut(kok, "liste", "normal", "satir");
            var l = kok.gameObject.AddComponent<ListeSatiri>();
            var gorsel = Gorsel(kok);
            var icerik = Icerik<HorizontalLayoutGroup>(kok, TextAnchor.MiddleLeft);

            var madalyonRt = Dugum("Madalyon", icerik);
            madalyonRt.gameObject.AddComponent<LayoutElement>();
            var madalyon = madalyonRt.gameObject.AddComponent<ParcaGorseli>();
            var madalyonMetni = Metin(madalyonRt, "Metin", "");
            Doldur(madalyonMetni.rectTransform);
            madalyonMetni.alignment = TextAlignmentOptions.Center;

            var metinler = Dugum("Metinler", icerik);
            var mg = metinler.gameObject.AddComponent<VerticalLayoutGroup>();
            mg.childAlignment = TextAnchor.MiddleLeft;
            mg.childControlWidth = mg.childControlHeight = true;
            mg.childForceExpandWidth = mg.childForceExpandHeight = false;
            metinler.gameObject.AddComponent<LayoutElement>().flexibleWidth = 1;
            var baslik = Metin(metinler, "Baslik", "Başlık");
            var aciklama = Metin(metinler, "Aciklama", "Açıklama");
            // web .chips: çip + nadirlik etiketleri yan yana (nadirlik rozetleri bu satıra ekranlar ekler)
            var cipler = Dugum("Cipler", metinler);
            var cg = cipler.gameObject.AddComponent<HorizontalLayoutGroup>();
            cg.childAlignment = TextAnchor.MiddleLeft;
            cg.childControlWidth = cg.childControlHeight = true;
            cg.childForceExpandWidth = cg.childForceExpandHeight = false;
            var cip = Ornek<Rozet>(RozetAdi(RozetTuru.Cip), cipler);
            cip.name = "Cip";
            var dugme = Ornek<Dugme>(ListeDugmeAdi, icerik);
            dugme.name = "Dugme";

            l.Bagla(gorsel, icerik);
            l.Bagla(madalyon, madalyonMetni, baslik, aciklama, cip, dugme);
            Kaydet(kok, ListeSatiriAdi);
        }

        static void SekmeUret()
        {
            var kok = Dugum(SekmeAdi, null);
            Boyut(kok, "sekme", "normal", "dugme");
            var dokunma = Dokunma(kok);
            var gorsel = Gorsel(kok);
            var icerik = Icerik<HorizontalLayoutGroup>(gorsel.Rt, TextAnchor.MiddleLeft);

            var ikonRt = Dugum("Ikon", icerik);
            ikonRt.gameObject.AddComponent<LayoutElement>();
            var ikon = ikonRt.gameObject.AddComponent<ParcaGorseli>();
            var simgeRt = Dugum("Simge", ikonRt);
            Doldur(simgeRt);
            var simge = simgeRt.gameObject.AddComponent<Image>();
            simge.raycastTarget = false;
            simge.preserveAspect = true;

            var metinler = Dugum("Metinler", icerik);
            var mg = metinler.gameObject.AddComponent<VerticalLayoutGroup>();
            mg.childAlignment = TextAnchor.MiddleLeft;
            mg.childControlWidth = mg.childControlHeight = true;
            mg.childForceExpandWidth = mg.childForceExpandHeight = false;
            var etiket = Metin(metinler, "Etiket", "Sekme");
            var altYazi = Metin(metinler, "AltYazi", "");
            altYazi.gameObject.SetActive(false);

            var s = kok.gameObject.AddComponent<Sekme>();
            var k = kok.gameObject.AddComponent<DugmeKomutu>();
            k.Komut = CekirdekKomutlari.Sekme;
            s.Bagla(gorsel, icerik, ikon, simge, etiket, altYazi, dokunma, k);
            Kaydet(kok, SekmeAdi);
        }

        static void SekmeSeridiUret()
        {
            var kok = Dugum(SekmeSeridiAdi, null);
            Boyut(kok, "sekme.serit", "normal", "serit");
            kok.gameObject.AddComponent<VerticalLayoutGroup>();
            var le = kok.gameObject.AddComponent<LayoutElement>();
            var seridi = kok.gameObject.AddComponent<SekmeSeridi>();
            var sablon = Ornek<Sekme>(SekmeAdi, kok);
            sablon.name = "Sablon";
            sablon.gameObject.SetActive(false);
            seridi.Bagla(sablon, le);
            Kaydet(kok, SekmeSeridiAdi);
        }

        static void PencereUret()
        {
            const string sahne = "pencere", seritsizSahne = "dugmeler";
            var kok = Dugum(PencereAdi, null);
            Doldur(kok);
            var p = kok.gameObject.AddComponent<PencereKabugu>();

            var karartma = PanelOrnegi("Karartma", kok, "pencere@normal.karartma");
            Doldur((RectTransform)karartma.transform);

            var cerceve = PanelOrnegi("Cerceve", kok, "pencere@normal.cerceve");
            var cerceveRt = (RectTransform)cerceve.transform;
            Capa(sahne, null, "pencere").Uygula(cerceveRt);

            var baslik = PanelOrnegi("Baslik", cerceveRt, "pencere.baslik@normal.yazi");
            Capa(sahne, "pencere", "pencere.baslik").Uygula((RectTransform)baslik.transform);
            baslik.Metni = "Pencere";
            if (baslik.Icerik.TryGetComponent<HorizontalLayoutGroup>(out var bg)) bg.childAlignment = TextAnchor.MiddleCenter;

            var kaynak = PanelOrnegi("Kaynak", cerceveRt, "pencere.kaynak@normal.kap");
            Capa(sahne, "pencere", "pencere.kaynak").Uygula((RectTransform)kaynak.transform);
            if (kaynak.Icerik.TryGetComponent<HorizontalLayoutGroup>(out var kg)) kg.childAlignment = TextAnchor.MiddleRight;
            var hap = PanelOrnegi("Hap", kaynak.Icerik, "pencere.kaynak@normal.hap");
            hap.Metni = "0";
            var hapStil = _tema.Bul("pencere.kaynak", "normal", "hap");
            var ikonStil = _tema.Bul("pencere.kaynak", "normal", "hap_ikon");
            if (hapStil != null && ikonStil != null)
            {
                // web: .wg ikonu hapın sol dolgusunda, negatif sol boşlukla (padding-left + margin-left)
                var ikon = PanelOrnegi("Ikon", hap.transform, "pencere.kaynak@normal.hap_ikon");
                var irt = (RectTransform)ikon.transform;
                irt.gameObject.AddComponent<LayoutElement>().ignoreLayout = true;
                irt.anchorMin = irt.anchorMax = new Vector2(0f, 0.5f);
                irt.pivot = new Vector2(0f, 0.5f);
                irt.anchoredPosition = new Vector2(ParcaStili.Ya(hapStil.dolgu.w, 0f) + ParcaStili.Ya(ikonStil.kenarBoslugu.w, 0f), 0f);
                irt.sizeDelta = new Vector2(ParcaStili.Ya(ikonStil.sabit.x, ikonStil.boyut.x), ParcaStili.Ya(ikonStil.sabit.y, ikonStil.boyut.y));
            }

            var kapat = Ornek<Dugme>(PencereKapatAdi, cerceveRt);
            kapat.name = "Kapat";
            Capa(sahne, "pencere", "pencere.kapat").Uygula((RectTransform)kapat.transform);

            var serit = Ornek<SekmeSeridi>(SekmeSeridiAdi, cerceveRt);
            serit.name = "SekmeSeridi";
            Capa(sahne, "pencere", "sekme.serit").Uygula((RectTransform)serit.transform);

            var sayfa = PanelOrnegi("Sayfa", cerceveRt, "pencere.sayfa@normal.kok");
            var seritli = Capa(sahne, "pencere", "pencere.sayfa");
            var seritsiz = Capa(seritsizSahne, "pencere", "pencere.sayfa");
            seritli.Uygula((RectTransform)sayfa.transform);
            // sayfa içeriği: dikey liste (dolgu: sayfa kenarlığı + padding, KokCiz); öğe aralığı içeriği kuran ekranda
            Object.DestroyImmediate(sayfa.Icerik.GetComponent<HorizontalLayoutGroup>());
            var sg = sayfa.Icerik.gameObject.AddComponent<VerticalLayoutGroup>();
            sg.childAlignment = TextAnchor.UpperLeft;
            sg.childControlWidth = sg.childControlHeight = true;
            sg.childForceExpandWidth = true;
            sg.childForceExpandHeight = false;
            // öğe aralığı: vitrin ölçümü (ardışık liste satırları arası; web .page > * + * margin)
            var vs = _vitrin.Bul(sahne, Taraf.Elentha, "880x406");
            var r1 = vs.Oge("liste@normal");
            var r2 = vs.Oge("liste@kilitli");
            if (r1 != null && r2 != null) sg.spacing = (float)(r2.Unity.Y - (r1.Unity.Y + r1.Unity.Yuk));
            // web section.page overflow:auto → taşan içerik kırpılır
            sayfa.Icerik.gameObject.AddComponent<RectMask2D>();
            sayfa.MetinAlani = null;

            p.Bagla(cerceve, baslik, hap, kapat, serit, sayfa, sayfa.Icerik);
            p.SayfaYerlesimi(seritli, seritsiz);
            Kaydet(kok, PencereAdi);
        }

        static void ModalUret()
        {
            const string sahne = "modal";
            var kok = Dugum(ModalAdi, null);
            Doldur(kok);
            var m = kok.gameObject.AddComponent<ModalKutusu>();

            var karartma = PanelOrnegi("Karartma", kok, "modal@normal.karartma");
            Doldur((RectTransform)karartma.transform);

            var kutu = PanelOrnegi("Kutu", kok, "modal@normal.kutu");
            var kutuRt = (RectTransform)kutu.transform;
            Capa(sahne, null, "modal").Uygula(kutuRt);

            var kapat = Ornek<Dugme>(ModalKapatAdi, kutuRt);
            kapat.name = "Kapat";
            Capa(sahne, "modal", "modal.kapat").Uygula((RectTransform)kapat.transform);

            var baslik = PanelOrnegi("Baslik", kutuRt, "modal.baslik@normal.kok");
            Capa(sahne, "modal", "modal.baslik").Uygula((RectTransform)baslik.transform);
            baslik.Metni = "Başlık";

            var icerik = PanelOrnegi("Icerik", kutuRt, "modal.icerik@normal.kap");
            Capa(sahne, "modal", "modal.icerik").Uygula((RectTransform)icerik.transform);
            Object.DestroyImmediate(icerik.Icerik.GetComponent<HorizontalLayoutGroup>());
            var ig = icerik.Icerik.gameObject.AddComponent<VerticalLayoutGroup>();
            ig.childAlignment = TextAnchor.UpperCenter;
            ig.childControlWidth = ig.childControlHeight = true;
            ig.childForceExpandWidth = true;
            ig.childForceExpandHeight = false;
            // metin ile düğme satırı arası: CSS dikey kenar boşlukları çakışır → büyüğü
            var metinStil = _tema.Bul("modal.icerik", "normal", "metin");
            var satirStil = _tema.Bul("modal.icerik", "normal", "dugme_satiri");
            if (metinStil != null && satirStil != null)
                ig.spacing = Mathf.Max(ParcaStili.Ya(metinStil.kenarBoslugu.z, 0f), ParcaStili.Ya(satirStil.kenarBoslugu.x, 0f));
            icerik.MetinAlani = null;

            var metin = Metin(icerik.Icerik, "Metin", "Metin");
            metin.textWrappingMode = TextWrappingModes.Normal;
            var bag = metin.gameObject.AddComponent<TemaBagla>();
            bag.Anahtar = "modal.icerik@normal.metin";
            bag.Alan = TemaAlani.YaziStili;

            var satir = Dugum("DugmeSatiri", icerik.Icerik);
            var hg = satir.gameObject.AddComponent<HorizontalLayoutGroup>();
            hg.childAlignment = TextAnchor.MiddleCenter;
            hg.childControlWidth = hg.childControlHeight = true;
            hg.childForceExpandWidth = hg.childForceExpandHeight = false;
            var evet = Ornek<Dugme>(DugmeAdi(DugmeTuru.Birincil), satir);
            evet.name = "Evet";
            evet.GetComponent<DugmeKomutu>().Komut = CekirdekKomutlari.Onayla;
            var vazgec = Ornek<Dugme>(DugmeAdi(DugmeTuru.Ikincil), satir);
            vazgec.name = "Vazgec";
            vazgec.GetComponent<DugmeKomutu>().Komut = CekirdekKomutlari.ModalKapat;

            m.Bagla(kutu, baslik, icerik, metin, hg, evet, vazgec, kapat);
            Kaydet(kok, ModalAdi);
        }
    }
}
