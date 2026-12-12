// Tuvalin mantıksal ölçüsünden yerleşim profilini (Genis / Dar / CokDar) ve web bayraklarını (Kisa=.short, Dar=.narrow,
// CokDar=.tiny) hesaplar; değişince Degisti olayını yayınlar. Hesap SanalListe gibi saf sınıftadır: YerlesimHesabi.
// Eşikler web'in CSS pikselinin iki katıdır (1 CSS px = 2 birim): 760 px → 1520, 480 px → 960, 358 px → 716.
// ArayuzKoku bunu kök tuvale kendiliğinden ekler; ekranlar ProfilVaryanti ile ya da Degisti olayıyla kullanır.
using System;
using UnityEngine;

namespace Korant.Arayuz
{
    [DisallowMultipleComponent]
    [RequireComponent(typeof(RectTransform))]
    public sealed class YerlesimProfili : MonoBehaviour
    {
        [Tooltip("Mantıksal genişlik bundan küçükse Dar (web .narrow 760 px × 2).")]
        [SerializeField] float _darGenislik = 760f * YerlesimEsikleri.CssPikselBasinaBirim;
        [Tooltip("Mantıksal yükseklik bu ya da altıysa Kisa (web .short 480 px × 2).")]
        [SerializeField] float _kisaYukseklik = 480f * YerlesimEsikleri.CssPikselBasinaBirim;
        [Tooltip("Güvenli alan düşülmüş yükseklik bundan küçükse CokDar (web .tiny 358 px × 2).")]
        [SerializeField] float _cokDarSerbestYukseklik = 358f * YerlesimEsikleri.CssPikselBasinaBirim;
        [Tooltip("Güvenli alanın dikey payı serbest yükseklikten düşülsün (web probe: --sat + --sab).")]
        [SerializeField] bool _guvenliAlaniSay = true;

        RectTransform _rt;
        YerlesimDurumu _durum;
        bool _hesaplandi;
        Rect _sonGuvenli;

        /// <summary>Profil ya da bayraklardan biri değişti (yalnız ölçü değişince yayınlanmaz).</summary>
        public event Action<YerlesimDurumu> Degisti;

        public YerlesimDurumu Durum
        {
            get
            {
                if (!_hesaplandi) Hesapla();
                return _durum;
            }
        }

        public ProfilTuru Profil => Durum.Profil;

        public YerlesimEsikleri Esikler => new YerlesimEsikleri(_darGenislik, _kisaYukseklik, _cokDarSerbestYukseklik);

        void Awake()
        {
            _rt = (RectTransform)transform;
        }

        void OnEnable()
        {
            Hesapla();
        }

        void OnRectTransformDimensionsChange()
        {
            if (isActiveAndEnabled) Hesapla();
        }

        void Update()
        {
            // güvenli alan, tuval ölçüsü değişmeden de değişebilir (çentik tarafı döner)
            if (_guvenliAlaniSay && Screen.safeArea != _sonGuvenli) Hesapla();
        }

        public void Hesapla()
        {
            if (_rt == null) _rt = (RectTransform)transform;
            var r = _rt.rect;
            float pay = 0f;
            _sonGuvenli = Screen.safeArea;
            if (_guvenliAlaniSay && Screen.height > 0)
                pay = (Screen.height - _sonGuvenli.height) * (r.height / Screen.height);
            var yeni = YerlesimHesabi.Hesapla(r.width, r.height, pay, Esikler);
            bool sinifDegisti = !_hesaplandi || !yeni.AyniSinif(_durum);
            _durum = yeni;
            _hesaplandi = true;
            if (sinifDegisti) Degisti?.Invoke(yeni);
        }
    }
}
