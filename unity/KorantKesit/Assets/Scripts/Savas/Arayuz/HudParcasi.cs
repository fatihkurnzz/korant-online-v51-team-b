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
            if (_gorsel != null) _gorsel.Uygula(tema, s);
            if (_yazi != null && s != null)
            {
                TemaUygulayici.Yazi(_yazi, s.yazi, s.griTon, s.parlaklik);
                if (_renkZorlandi) _yazi.color = _zorlananRenk;
                if(_bilesen=="sonuc" || _bilesen=="boss_cubugu" || _bilesen=="duyuru")
                {
                    _yazi.enableAutoSizing=true;
                    _yazi.fontSizeMax=s.yazi!=null && s.yazi.Var ? s.yazi.boyut : _yazi.fontSize;
                    _yazi.fontSizeMin=Mathf.Min(_yazi.fontSizeMax,20f);
                    _yazi.overflowMode=TextOverflowModes.Ellipsis;
                    _yazi.richText=false;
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
