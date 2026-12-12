// Bir jeton parçasının (ör. "dugme.birincil@normal.kok") görsel katmanları, CSS çizim sırasıyla:
//   _Golge  (filter: drop-shadow — dilim/sprite'ın renklenmiş kopyası, ötelemeli; bulanıklık yok → yaklaşık)
//   _Alt    (KutuGrafik: dış gölge, zemin rengi, sprite altındaki gradyanlar, iç gölge, kenarlık)
//   _Dilim  (CiftOlcekliDilim: border-image)
//   _Sprite0..n (background-image sprite katmanları, background-size/position ile)
//   _Ust    (KutuGrafik: sprite üstündeki gradyan / iç gölge)
//   _Once   (::before, içerikten önce)
//   … içerik (metin, alt parçalar; bileşenin kendi çocukları)
//   _Sonra  (::after, en üstte)
// Durum etkisi: ortak durum malzemesi (gri ton/parlaklık) tüm katmanlara, CanvasGroup alfa (opacity),
// öteleme (bu RectTransform ebeveynini dolduruyorsa offset olarak). Katmanlar yalnız tema/durum değişince güncellenir.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Arayuz.Bilesenler
{
    [DisallowMultipleComponent]
    [RequireComponent(typeof(RectTransform))]
    [AddComponentMenu("Korant/UI/Parça Görseli")]
    public sealed class ParcaGorseli : MonoBehaviour
    {
        const string GolgeAdi = "_Golge", AltAdi = "_Alt", DilimAdi = "_Dilim", SpriteAdi = "_Sprite", UstAdi = "_Ust", OnceAdi = "_Once", SonraAdi = "_Sonra";

        [SerializeField] CiftOlcekliDilim _golge;
        [SerializeField] KutuGrafik _alt;
        [SerializeField] CiftOlcekliDilim _dilim;
        [SerializeField] List<Image> _spritelar = new List<Image>();
        [SerializeField] KutuGrafik _ust;
        [SerializeField] ParcaGorseli _once;
        [SerializeField] ParcaGorseli _sonra;
        [Tooltip("Durum malzemesinin de uygulanacağı ek grafikler (simge vb.). Metinler TemaUygulayici.Yazi ile renk filtresi alır.")]
        [SerializeField] List<Graphic> _ekGrafikler = new List<Graphic>();

        [NonSerialized] ParcaStili _stil;
        [NonSerialized] TemaVarligi _tema;
        [NonSerialized] ParcaStili _ebeveynStili;

        /// <summary>Sözde öğe yerleşimini bileşen üstlenmek isterse (ör. BolumBasligi ::after esnek çizgi): true dönerse varsayılan atlanır.</summary>
        public Func<RectTransform, ParcaStili, bool> SozdeYerlestirici;

        public ParcaStili Stil => _stil;
        public ParcaGorseli Once => _once;
        public ParcaGorseli Sonra => _sonra;
        public RectTransform Rt => (RectTransform)transform;
        public List<Graphic> EkGrafikler => _ekGrafikler;

        /// <summary>
        /// stil: çizilecek katmanlar; etki: durum etkisi kaynağı (null → stil). Örn. düğme basılı: stil = etki = "…@basili.kok".
        /// </summary>
        public void Uygula(TemaVarligi tema, ParcaStili stil, ParcaStili etki = null)
        {
            _tema = tema;
            _stil = stil;
            if (tema == null || stil == null)
            {
                Gizle();
                return;
            }

            etki ??= stil;
            var malzeme = tema.DurumMalzemesi(etki.griTon, etki.parlaklik);

            // drop-shadow (ilki): dilim ya da ilk sprite'ın kopyası
            var dusen = etki.dusenGolgeler.Count > 0 ? etki.dusenGolgeler[0] : null;
            bool golgeVar = dusen != null && (stil.dilimVar || stil.spritelar.Count > 0);
            if (golgeVar || _golge != null)
            {
                Katman(ref _golge, GolgeAdi, golgeVar);
                if (golgeVar)
                {
                    if (stil.dilimVar) _golge.StilUygula(stil.dilim);
                    else
                    {
                        _golge.sprite = stil.spritelar[0].sprite;
                        _golge.CarpanLBRT = Vector4.one;
                        _golge.TasmaLBRT = Vector4.zero;
                    }

                    _golge.color = dusen.renk;
                    _golge.material = malzeme;
                    _golge.raycastTarget = false;
                    var rt = _golge.rectTransform;
                    Doldur(rt);
                    rt.offsetMin = rt.offsetMax = new Vector2(dusen.oteleme.x, -dusen.oteleme.y);
                }
            }

            bool altVar = !stil.kutu.Bos;
            if (altVar || _alt != null)
            {
                Katman(ref _alt, AltAdi, altVar);
                if (altVar) KutuUygula(_alt, stil.kutu, malzeme);
            }

            if (stil.dilimVar || _dilim != null)
            {
                Katman(ref _dilim, DilimAdi, stil.dilimVar);
                if (stil.dilimVar)
                {
                    _dilim.StilUygula(stil.dilim);
                    _dilim.color = Color.white;
                    _dilim.material = malzeme;
                    _dilim.raycastTarget = false;
                    Doldur(_dilim.rectTransform);
                }
            }

            for (int i = 0; i < Math.Max(stil.spritelar.Count, _spritelar.Count); i++)
            {
                bool mevcut = i < stil.spritelar.Count && stil.spritelar[i].sprite != null;
                if (i >= _spritelar.Count) _spritelar.Add(null);
                var img = _spritelar[i];
                if (!mevcut)
                {
                    if (img != null) img.gameObject.SetActive(false);
                    continue;
                }

                if (img == null) _spritelar[i] = img = Olustur<Image>(SpriteAdi + i);
                img.gameObject.SetActive(true);
                img.sprite = stil.spritelar[i].sprite;
                img.type = Image.Type.Simple;
                img.preserveAspect = false;
                img.color = Color.white;
                img.material = malzeme;
                img.raycastTarget = false;
            }

            bool ustVar = !stil.kutuUst.Bos;
            if (ustVar || _ust != null)
            {
                Katman(ref _ust, UstAdi, ustVar);
                if (ustVar) KutuUygula(_ust, stil.kutuUst, malzeme);
            }

            foreach (var g in _ekGrafikler)
                if (g != null && !(g is TMPro.TMP_Text))
                    g.material = malzeme;

            Sozde(ref _once, OnceAdi, stil.onceAnahtari, tema, malzeme, etki);
            Sozde(ref _sonra, SonraAdi, stil.sonraAnahtari, tema, malzeme, etki);
            SiraDuzelt();

            // opacity
            if (etki.opaklik < 1f || TryGetComponent<CanvasGroup>(out _))
            {
                if (!TryGetComponent<CanvasGroup>(out var grup)) grup = gameObject.AddComponent<CanvasGroup>();
                grup.alpha = etki.opaklik;
                grup.blocksRaycasts = true;
                grup.interactable = true;
            }

            // transform farkı: ebeveyni dolduran kökte offset olarak
            var kendi = Rt;
            if (kendi.anchorMin == Vector2.zero && kendi.anchorMax == Vector2.one)
                kendi.offsetMin = kendi.offsetMax = new Vector2(etki.oteleme.x, -etki.oteleme.y);

            SpritelariYerlestir();
        }

        void Sozde(ref ParcaGorseli hedef, string ad, string anahtar, TemaVarligi tema, Material malzeme, ParcaStili etki)
        {
            var s = string.IsNullOrEmpty(anahtar) ? null : tema.Bul(anahtar);
            bool mevcut = s != null && s.CizimVar;
            if (!mevcut)
            {
                if (hedef != null) hedef.gameObject.SetActive(false);
                return;
            }

            if (hedef == null)
            {
                var go = new GameObject(ad, typeof(RectTransform));
                go.layer = gameObject.layer;
                go.transform.SetParent(transform, false);
                hedef = go.AddComponent<ParcaGorseli>();
            }

            hedef.gameObject.SetActive(true);
            hedef._ebeveynStili = _stil;
            // sözde öğe ebeveynin filtresini miras alır (CSS filter alt ağaca uygulanır); kendi filtresi (ör. brightness 1.3) varsa çarpılır
            hedef.Uygula(tema, s, BilesikEtki(etki, s));
            hedef.SozdeyiYerlestir();
        }

        static ParcaStili BilesikEtki(ParcaStili ebeveyn, ParcaStili sozde)
        {
            if (CssFiltresi.Etkisiz(ebeveyn.griTon, ebeveyn.parlaklik)) return sozde;
            if (CssFiltresi.Etkisiz(sozde.griTon, sozde.parlaklik))
                return new ParcaStili { griTon = ebeveyn.griTon, parlaklik = ebeveyn.parlaklik, opaklik = sozde.opaklik, dusenGolgeler = sozde.dusenGolgeler };
            return sozde; // iki filtre birden: önayar yok, sözdenin kendi filtresi (yaklaşık)
        }

        void SozdeyiYerlestir()
        {
            var rt = Rt;
            var ebeveyn = rt.parent as RectTransform;
            if (ebeveyn == null || _stil == null) return;
            var ustGorsel = ebeveyn.GetComponent<ParcaGorseli>();
            if (ustGorsel != null && ustGorsel.SozdeYerlestirici != null && ustGorsel.SozdeYerlestirici(rt, _stil)) return;
            var es = ebeveyn.rect.size;
            var e = _ebeveynStili;
            bool mutlak = _stil.konumlama == "absolute" || _stil.konumlama == "fixed";
            var (x, y, g, yuk) = SozdeYerlesim.Hesapla(es.x, es.y,
                e == null ? null : ParcaStili.Dizi(e.kenarlikGenisligi), e == null ? null : ParcaStili.Dizi(e.dolgu),
                mutlak, ParcaStili.Dizi(_stil.konum), _stil.sabit.x, _stil.sabit.y, ParcaStili.Dizi(_stil.kenarBoslugu),
                _stil.boyut.x, _stil.boyut.y);
            rt.anchorMin = rt.anchorMax = new Vector2(0f, 1f);
            rt.pivot = new Vector2(0f, 1f);
            rt.anchoredPosition = new Vector2((float)x, -(float)y);
            rt.sizeDelta = new Vector2((float)g, (float)yuk);
        }

        void OnRectTransformDimensionsChange()
        {
            if (_stil == null) return;
            SpritelariYerlestir();
            if (_once != null && _once.isActiveAndEnabled) _once.SozdeyiYerlestir();
            if (_sonra != null && _sonra.isActiveAndEnabled) _sonra.SozdeyiYerlestir();
        }

        /// <summary>background-size / background-position: CSS kutusu bu RectTransform (sol üst köken).</summary>
        void SpritelariYerlestir()
        {
            if (_stil == null || _tema == null) return;
            var boyut = Rt.rect.size;
            for (int i = 0; i < _stil.spritelar.Count && i < _spritelar.Count; i++)
            {
                var img = _spritelar[i];
                var k = _stil.spritelar[i];
                if (img == null || k.sprite == null) continue;
                var dogal = k.sprite.rect.size * _tema.Birim; // CSS içsel boyut = görsel pikseli (DPR 1) → birim
                var (x, y, g, yuk) = k.Model().Dikdortgen(boyut.x, boyut.y, dogal.x, dogal.y);
                var rt = img.rectTransform;
                rt.anchorMin = rt.anchorMax = new Vector2(0f, 1f);
                rt.pivot = new Vector2(0f, 1f);
                rt.anchoredPosition = new Vector2((float)x, -(float)y);
                rt.sizeDelta = new Vector2((float)g, (float)yuk);
            }
        }

        static void KutuUygula(KutuGrafik k, KutuStili s, Material m)
        {
            s.ModeliSifirla();
            k.Stil = s;
            k.SetVerticesDirty();
            k.color = Color.white;
            k.material = m;
            k.raycastTarget = false;
            Doldur(k.rectTransform);
        }

        void Katman<T>(ref T hedef, string ad, bool etkin) where T : Graphic
        {
            if (!etkin)
            {
                if (hedef != null) hedef.gameObject.SetActive(false);
                return;
            }

            if (hedef == null) hedef = Olustur<T>(ad);
            hedef.gameObject.SetActive(true);
        }

        T Olustur<T>(string ad) where T : Graphic
        {
            var go = new GameObject(ad, typeof(RectTransform), typeof(CanvasRenderer));
            go.layer = gameObject.layer;
            go.transform.SetParent(transform, false);
            var g = go.AddComponent<T>();
            g.raycastTarget = false;
            Doldur(g.rectTransform);
            return g;
        }

        static void Doldur(RectTransform rt)
        {
            rt.anchorMin = Vector2.zero;
            rt.anchorMax = Vector2.one;
            rt.pivot = new Vector2(0.5f, 0.5f);
            rt.offsetMin = rt.offsetMax = Vector2.zero;
        }

        /// <summary>Katmanlar başta (sabit sırayla), ::after en sonda.</summary>
        void SiraDuzelt()
        {
            int i = 0;
            void Koy(Component c)
            {
                if (c == null) return;
                c.transform.SetSiblingIndex(i++);
            }

            Koy(_golge);
            Koy(_alt);
            Koy(_dilim);
            foreach (var s in _spritelar) Koy(s);
            Koy(_ust);
            Koy(_once);
            if (_sonra != null) _sonra.transform.SetAsLastSibling();
        }

        /// <summary>İçerik eklendikten sonra ::after'ı yine en üste alır.</summary>
        public void SonrayiEnUsteAl()
        {
            if (_sonra != null) _sonra.transform.SetAsLastSibling();
        }

        void Gizle()
        {
            foreach (var g in new Component[] { _golge, _alt, _dilim, _ust, _once, _sonra })
                if (g != null)
                    g.gameObject.SetActive(false);
            foreach (var s in _spritelar)
                if (s != null)
                    s.gameObject.SetActive(false);
        }
    }
}
