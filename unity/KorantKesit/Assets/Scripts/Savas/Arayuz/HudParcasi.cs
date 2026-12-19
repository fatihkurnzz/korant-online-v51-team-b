// Bir jeton parçası ("bilesen@durum.parca"): görsel katmanlar ParcaGorseli'nden, yazı stili TemaUygulayici'dan.
// Durum değişince yalnız bu parça yeniden çizilir. Jetonda "display:none" olan durumlarda parça kapanır
// (üretici _gizliDurumlar'ı jetondan yazar). Sayı/metin yazımı ayırmasız: KarakterYazici → TMP SetCharArray.
using System.Collections.Generic;
using Korant.Arayuz.Bilesenler;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    [ExecuteAlways] // F1 bileşenleri gibi: edit modunda da temayla çizilir (prefab önizlemesi, toplu çekim)
    [DisallowMultipleComponent]
    [RequireComponent(typeof(RectTransform))]
    [AddComponentMenu("Korant/Savaş/HUD Parçası")]
    public sealed class HudParcasi : TemaliBilesen
    {
        [SerializeField] string _bilesen;
        [SerializeField] string _durum;
        [SerializeField] string _temelDurum;
        [SerializeField] string _parca;
        [SerializeField] ParcaGorseli _gorsel;
        [SerializeField] TMP_Text _yazi;
        [Tooltip("İçerik görseli (portre, beceri/iksir ikonu); sprite görünüm tarafından atanır.")]
        [SerializeField] Image _resim;
        [Tooltip("Jetonda display:none olan durumlar")]
        [SerializeField] List<string> _gizliDurumlar = new List<string>();
        [Tooltip("Açıksa yazı rengi temadan değil RenkZorla ile verilir (renkli sayı seçeneği).")]
        [SerializeField] bool _renkZorlandi;
        [SerializeField] Color _zorlananRenk = Color.white;

        public string Bilesen => _bilesen;
        public string Parca => _parca;
        public TMP_Text Yazi => _yazi;
        public Image Resim => _resim;
        public ParcaGorseli Gorsel => _gorsel;
        public RectTransform Rt => (RectTransform)transform;
        public ParcaStili SonStil { get; private set; }

        public string Durum
        {
            get => _durum;
            set
            {
                if (_durum == value) return;
                _durum = value;
                bool gizli = _gizliDurumlar.Contains(value);
                if (gameObject.activeSelf == gizli) gameObject.SetActive(!gizli);
                if (!gizli && isActiveAndEnabled) Yenile();
            }
        }

        /// <summary>Üretici: parçanın kimliği ve jeton görünürlüğü.</summary>
        public void Tanimla(string bilesen, string durum, string temelDurum, string parca, ParcaGorseli gorsel, TMP_Text yazi, Image resim, IEnumerable<string> gizli)
        {
            _bilesen = bilesen;
            _durum = durum;
            _temelDurum = temelDurum;
            _parca = parca;
            _gorsel = gorsel;
            _yazi = yazi;
            _resim = resim;
            _gizliDurumlar.Clear();
            if (gizli != null) _gizliDurumlar.AddRange(gizli);
        }

        public void RenkZorla(bool acik, Color renk)
        {
            if (_renkZorlandi == acik && _zorlananRenk == renk) return;
            _renkZorlandi = acik;
            _zorlananRenk = renk;
            if (acik && _yazi != null) _yazi.color = renk;
            else if (isActiveAndEnabled) Yenile();
        }

        public ParcaStili StilBul(TemaVarligi t, string durum)
        {
            if (t == null) return null;
            return t.Bul(_bilesen, durum, _parca) ?? (string.IsNullOrEmpty(_temelDurum) ? null : t.Bul(_bilesen, _temelDurum, _parca));
        }

        protected override void TemaUygula(TemaVarligi tema)
        {
            var s = StilBul(tema, _durum);
            SonStil = s;
            // Web'de yazıya kırpılan altın geçişi uGUI'de düz bir kutu olur.
            bool sonucBasligi = _bilesen == "sonuc" && _parca == "baslik";
            // Baş üstü hasar/iyileşme yazısının konumunu UcanSayiKatmani
            // yönetir. Web geçişini ayrıca bir kutu olarak çizme.
            bool yalnizMetin = sonucBasligi || (_bilesen == "sayi" && _parca == "yazi");
            if (_gorsel != null && !yalnizMetin) _gorsel.Uygula(tema, s);
            // Mobil düzende kap zaten ortalanır. Web'in translateX(-50%)
            // ötelemesini zemine tekrar uygulamak paneli yarım en kaydırır.
            if (_bilesen=="boss_cubugu" && _parca=="kap" && _gorsel)
                _gorsel.Rt.offsetMin=_gorsel.Rt.offsetMax=Vector2.zero;
            if (yalnizMetin && _gorsel != null) _gorsel.gameObject.SetActive(false);
            // Web'deki maskeli simge burada düz bir kareye dönüyor. Etiketi aynı alanda tut.
            bool altKontrol = _bilesen == "kontrol" && (_parca == "hiz" || _parca == "oto_iksir" || _parca == "otomatik");
            if (altKontrol && _gorsel && _gorsel.Once) _gorsel.Once.gameObject.SetActive(false);
            if (_yazi != null && s != null)
            {
                TemaUygulayici.Yazi(_yazi, s.yazi, s.griTon, s.parlaklik);
                if (sonucBasligi) _yazi.color = new Color32(255, 226, 160, 255);
                if (_renkZorlandi) _yazi.color = _zorlananRenk;
                // Kapsayıcıların örnek metinleri alt düğümlerin içeriklerini tekrarlar.
                if ((_parca == "kart" && (_bilesen == "oyuncu_karti" || _bilesen == "hedef_karti")) ||
                    (_bilesen == "beceri_cubugu" && (_parca == "kap" || _parca == "iksir_grubu")))
                    _yazi.enabled = false;
                if(altKontrol || _bilesen=="sonuc" || _bilesen=="boss_cubugu" || _bilesen=="duyuru")
                {
                    _yazi.enableAutoSizing=true;
                    _yazi.fontSizeMax=s.yazi!=null && s.yazi.Var ? s.yazi.boyut : _yazi.fontSize;
                    bool dugme = _parca == "dugme_vurgulu" || _parca == "dugme";
                    if (altKontrol || dugme)
                    {
                        // Etiketler dar düğmede web'in sabit yatay dolgusuyla kesilmemeli.
                        var rt = _yazi.rectTransform;
                        float x = altKontrol ? .085f : .12f;
                        rt.anchorMin = new Vector2(x, .08f);
                        rt.anchorMax = new Vector2(1f-x, .92f);
                        rt.offsetMin = rt.offsetMax = Vector2.zero;
                        _yazi.alignment = TextAlignmentOptions.Center;
                        if (altKontrol)
                        {
                            _yazi.fontSizeMax = _parca=="hiz" ? 32f : 25f;
                            _yazi.color = new Color32(255,235,183,255);
                            _yazi.textWrappingMode = TextWrappingModes.NoWrap;
                            if (_parca=="oto_iksir") _yazi.text = "Oto\nİksir";
                            if (_parca=="otomatik") _yazi.text = "Oto";
                        }
                    }
                    if (dugme || sonucBasligi) _yazi.textWrappingMode = TextWrappingModes.NoWrap;
                    _yazi.fontSizeMin=Mathf.Min(_yazi.fontSizeMax,dugme || altKontrol ? 12f : 20f);
                    _yazi.overflowMode=TextOverflowModes.Ellipsis;
                    _yazi.richText=false;
                    if(_bilesen=="boss_cubugu")
                    {
                        bool baslik=_parca=="ad", evre=_parca=="evre";
                        // Kapsayıcıda referanstan kalmış sabit yüzdeyi tekrar gösterme.
                        _yazi.enabled=baslik || evre || _parca=="yuzde";
                        if(baslik || evre)
                        {
                            var rt=_yazi.rectTransform;
                            rt.anchorMin=Vector2.zero;
                            rt.anchorMax=Vector2.one;
                            rt.offsetMin=rt.offsetMax=Vector2.zero;
                            _yazi.fontSizeMax=22f;
                            _yazi.fontSizeMin=16f;
                            _yazi.alignment=baslik?TextAlignmentOptions.MidlineLeft:TextAlignmentOptions.MidlineRight;
                            _yazi.textWrappingMode=TextWrappingModes.NoWrap;
                            _yazi.color=new Color32(255,231,178,255);
                        }
                    }
                }
            }

            if (_resim != null && s != null)
            {
                _resim.material = tema.DurumMalzemesi(s.griTon, s.parlaklik);
                _resim.raycastTarget = false;
            }
        }

        // ------------------------------------------------------------------ ayırmasız yazım

        public void Yaz(KarakterYazici y)
        {
            if (_yazi != null) _yazi.SetCharArray(y.Tampon, 0, y.Uzunluk);
        }

        /// <summary>Olay anında (Update dışında) düz metin.</summary>
        public void Yaz(string s)
        {
            if (_yazi != null && _yazi.text != s) _yazi.text = s ?? "";
        }
    }
}
