// HUD görünümlerinin tabanı: jeton bileşeninin parçalarını (HudParcasi) tutar, bileşen durumunu hepsine yayar,
// CanvasGroup ile gösterir/gizler (SetActive yok → alt tuval yeniden kurulmaz). KareOynatici jeton keyframe'lerini
// gerçek zamanla (unscaled) uygular; Update'te ayırma yok.
using System.Collections.Generic;
using Korant.Arayuz.Bilesenler;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    [RequireComponent(typeof(RectTransform))]
    public abstract class HudBileseni : MonoBehaviour
    {
        [SerializeField] protected string bilesen;
        [SerializeField] protected List<HudParcasi> parcalar = new List<HudParcasi>();
        [SerializeField] CanvasGroup _grup;

        string _durum;
        protected SavasHudAyarlari Ayarlar { get; private set; }
        protected SavasArayuzu Hud { get; private set; }
        public RectTransform Rt => (RectTransform)transform;
        public string BilesenAdi => bilesen;
        public IReadOnlyList<HudParcasi> Parcalar => parcalar;
        public bool Gorunur => _grup == null || _grup.alpha > 0f;

        public void Tanimla(string bilesenAdi, List<HudParcasi> p, CanvasGroup grup)
        {
            bilesen = bilesenAdi;
            parcalar = p;
            _grup = grup;
        }

        /// <summary>SavasArayuzu.Awake'te bir kez: ayarları ve parça başvurularını hazırlar.</summary>
        public void Kur(SavasArayuzu hud, SavasHudAyarlari ayarlar)
        {
            Hud = hud;
            Ayarlar = ayarlar;
            Hazirla();
        }

        protected virtual void Hazirla() { }

        public string Durum
        {
            get => _durum;
            set
            {
                if (_durum == value) return;
                _durum = value;
                for (int i = 0; i < parcalar.Count; i++)
                    if (parcalar[i] != null)
                        parcalar[i].Durum = value;
                DurumDegisti();
            }
        }

        protected virtual void DurumDegisti() => AnimasyonlariBaslat(1f, true);

        // ------------------------------------------------------------------ durum animasyonları (jeton keyframe'leri)

        readonly List<KareOynatici> _oynaticilar = new List<KareOynatici>();
        int _calisan;

        /// <summary>Geçerli durumdaki parçaların jeton animasyonlarını (yeniden) başlatır. yalnizSonsuz: durum değişiminde
        /// yalnız döngüler (lowHp, selGlow …); tek seferlikler (bopen, bend …) görünüm gösterilirken başlatılır.</summary>
        public void AnimasyonlariBaslat(float hizBoleni = 1f, bool yalnizSonsuz = false, float ekranCssGen = 0f)
        {
            for (int i = 0; i < _oynaticilar.Count; i++) _oynaticilar[i].Durdur(true);
            _calisan = 0;
            if (Ayarlar == null || string.IsNullOrEmpty(_durum)) return;
            float birim = Hud != null && Hud.Tema != null ? Hud.Tema.Birim : 2f;
            for (int i = 0; i < parcalar.Count; i++)
            {
                var p = parcalar[i];
                if (p == null || !p.gameObject.activeSelf) continue;
                var a = Ayarlar.jeton.Animasyon(GorselDurumAdlari.Anahtar(bilesen, _durum, p.Parca));
                if (a == null || (yalnizSonsuz && !a.sonsuz)) continue;
                var k = Ayarlar.jeton.Kare(a.ad);
                if (k == null) continue;
                if (_calisan >= _oynaticilar.Count) _oynaticilar.Add(new KareOynatici());
                var grup = p.GetComponent<CanvasGroup>();
                _oynaticilar[_calisan++].Baslat(p.Rt, grup, p.Yazi, null, a, k, birim, hizBoleni, ekranCssGen);
            }
        }

        // Önceki ölçüye ait animasyon, yeni konumu bir sonraki karede geri almamalı.
        protected void YerlesimOncesi()
        {
            foreach(var oynatici in _oynaticilar) oynatici.Durdur(true);
            _oynaticilar.Clear();
            _calisan=0;
        }

        protected static void SolUst(RectTransform r,float x,float y,float en,float boy)
        {
            r.anchorMin=r.anchorMax=r.pivot=new Vector2(0,1);
            r.anchoredPosition=new Vector2(x,-y);
            r.sizeDelta=new Vector2(en,boy);
        }

        public bool AnimasyonSuruyor
        {
            get
            {
                for (int i = 0; i < _calisan; i++)
                    if (_oynaticilar[i].Calisiyor)
                        return true;
                return false;
            }
        }

        protected virtual void Update()
        {
            if (_calisan == 0) return;
            AnimasyonIlerlet(Time.unscaledDeltaTime);
        }

        /// <summary>Çalışan animasyonları dt kadar ilerletir (Update; kabul çekiminde dondurulmuş an için doğrudan).</summary>
        public void AnimasyonIlerlet(float dt)
        {
            for (int i = 0; i < _calisan; i++) _oynaticilar[i].Ilerle(dt);
        }

        public virtual void Goster(bool acik)
        {
            if (_grup == null) _grup = GetComponent<CanvasGroup>();
            if (_grup == null) return;
            _grup.alpha = acik ? 1f : 0f;
            _grup.blocksRaycasts = acik;
            _grup.interactable = acik;
        }

        public CanvasGroup Grup => _grup;

        protected HudParcasi P(string parca)
        {
            for (int i = 0; i < parcalar.Count; i++)
                if (parcalar[i] != null && parcalar[i].Parca == parca)
                    return parcalar[i];
            return null;
        }

        /// <summary>Çubuk dolumu: sol kenara bağlı, genişlik oranı (anchorMax.x) — yeniden yerleşim yok.</summary>
        protected static void Dolum(HudParcasi p, float oran)
        {
            if (p == null) return;
            var rt = p.Rt;
            var max = rt.anchorMax;
            if (Mathf.Abs(max.x - (rt.anchorMin.x + oran * (1f - rt.anchorMin.x))) < 1e-4f) return;
            rt.anchorMax = new Vector2(rt.anchorMin.x + oran * (1f - rt.anchorMin.x), max.y);
        }

        /// <summary>Parçayı ebeveyn içinde sol kenardan oranla dolduracak biçime getirir (üretici sonrası bir kez).</summary>
        protected static void DolumHazirla(HudParcasi p)
        {
            if (p == null) return;
            var rt = p.Rt;
            var ust = rt.parent as RectTransform;
            if (ust == null) return;
            // mevcut dikdörtgeni koruyarak çapayı sol kenara al
            var konum = rt.anchoredPosition;
            var boyut = rt.rect.size;
            rt.anchorMin = new Vector2(0f, 1f);
            rt.anchorMax = new Vector2(0f, 1f);
            rt.pivot = new Vector2(0f, 1f);
            rt.anchoredPosition = konum;
            rt.sizeDelta = boyut;
        }

        protected static void Goster(HudParcasi p, bool acik)
        {
            if (p != null && p.gameObject.activeSelf != acik) p.gameObject.SetActive(acik);
        }
    }

    /// <summary>Jeton keyframe animasyonunu bir öğeye uygular (opaklık, ölçek, öteleme, dönme, harf aralığı, genişlik).</summary>
    public sealed class KareOynatici
    {
        RectTransform _rt;
        CanvasGroup _grup;
        TMP_Text _yazi;
        Graphic _parilti;
        ParcaAnimasyonu _anim;
        KareAnimasyonu _kare;
        Vector2 _temelKonum, _temelBoyut;
        Vector3 _temelOlcek;
        float _temelHarf, _yaziPx, _birim, _hiz, _gecen, _ekranGen;
        public bool Calisiyor { get; private set; }

        public void Baslat(RectTransform rt, CanvasGroup grup, TMP_Text yazi, Graphic parilti, ParcaAnimasyonu anim, KareAnimasyonu kare,
            float birimPx, float hizBoleni = 1f, float ekranCssGen = 0f)
        {
            if (Calisiyor) Durdur(false);
            _rt = rt;
            _grup = grup;
            _yazi = yazi;
            _parilti = parilti;
            _anim = anim;
            _kare = kare;
            _birim = birimPx;
            _hiz = hizBoleni;
            _ekranGen = ekranCssGen;
            _gecen = 0f;
            if (rt != null)
            {
                _temelKonum = rt.anchoredPosition;
                _temelOlcek = rt.localScale;
                _temelBoyut = rt.sizeDelta;
            }

            if (yazi != null)
            {
                _temelHarf = yazi.characterSpacing;
                _yaziPx = yazi.fontSize / Mathf.Max(1e-3f, birimPx);
            }

            Calisiyor = anim != null && kare != null;
            if (Calisiyor) Uygula(0f);
        }

        /// <summary>Gerçek zaman adımı; animasyon bitince false.</summary>
        public bool Ilerle(float dt)
        {
            if (!Calisiyor) return false;
            _gecen += dt;
            bool bitti = _anim.Bitti(_gecen, _hiz);
            Uygula(bitti ? 1f : _anim.Ilerleme(_gecen, _hiz));
            if (bitti) Calisiyor = false;
            return !bitti;
        }

        public void Durdur(bool temeleDon)
        {
            Calisiyor = false;
            if (!temeleDon || _rt == null) return;
            _rt.anchoredPosition = _temelKonum;
            _rt.localScale = _temelOlcek;
            _rt.sizeDelta = _temelBoyut;
            if (_yazi != null) _yazi.characterSpacing = _temelHarf;
        }

        void Uygula(float t)
        {
            var z = _anim.zamanlama;
            var iz = _kare.Iz(KareOzelligi.Opaklik);
            if (iz != null && _grup != null) _grup.alpha = iz.Ornekle(t, 1f, z);
            if (_rt != null)
            {
                iz = _kare.Iz(KareOzelligi.Olcek);
                if (iz != null) _rt.localScale = _temelOlcek * iz.Ornekle(t, 1f, z);
                var ox = _kare.Iz(KareOzelligi.OtelemeX);
                var oy = _kare.Iz(KareOzelligi.OtelemeY);
                if (ox != null || oy != null)
                {
                    float x = ox != null ? ox.Ornekle(t, 0f, z) : 0f, y = oy != null ? oy.Ornekle(t, 0f, z) : 0f;
                    _rt.anchoredPosition = _temelKonum + new Vector2(x * _birim, -y * _birim);
                }

                iz = _kare.Iz(KareOzelligi.Donme);
                if (iz != null) _rt.localEulerAngles = new Vector3(0f, 0f, -iz.Ornekle(t, 0f, z));
                var gp = _kare.Iz(KareOzelligi.GenislikPx);
                if (gp != null)
                {
                    float px = gp.Ornekle(t, _temelBoyut.x / _birim, z);
                    var gv = _kare.Iz(KareOzelligi.GenislikVw);
                    if (gv != null && _ekranGen > 0f) px = Mathf.Min(px, gv.Ornekle(t, 1000f, z) * _ekranGen / 100f);
                    _rt.sizeDelta = new Vector2(px * _birim, _temelBoyut.y);
                }
            }

            iz = _kare.Iz(KareOzelligi.HarfAraligi);
            if (iz != null && _yazi != null && _yaziPx > 0f)
                _yazi.characterSpacing = _temelHarf + iz.Ornekle(t, 0f, z) / _yaziPx * 100f; // CSS px → TMP em/100
            iz = _kare.Iz(KareOzelligi.Parilti);
            if (iz != null && _parilti != null)
            {
                var c = _parilti.color;
                c.a = iz.Ornekle(t, 0f, z);
                _parilti.color = c;
            }
        }
    }
}
