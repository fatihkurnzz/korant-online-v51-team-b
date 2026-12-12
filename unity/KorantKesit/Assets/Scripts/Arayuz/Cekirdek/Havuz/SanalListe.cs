// ScrollRect üzerinde sanal liste: yalnız görünen (+ tampon) satırlar vardır; kaydırınca görünümden çıkan satır, giren
// indekse yeniden bağlanır (önce aynı karede yeniden kullanılır, artanı havuza döner: SetActive gidip gelmesi en azda kalır).
// Bütün hücreler aynı boydadır. Dikey/yatay liste ve ızgara (capraz > 1 ya da otomatik) desteklenir. Layout Group KULLANILMAZ
// (içerikte LayoutGroup/ContentSizeFitter olmamalı): satırlar çapalarla doğrudan yerleştirilir. Geometri SanalListeHesabi'ndadır.
//
// Kullanım:  liste.Kur(veri.Count, _doldur);    // _doldur: Action<int, RectTransform> — bir kez önbelleğe alınmış temsilci
//            liste.SayiDegistir(yeniSayi);  liste.Yenile();  liste.KaydirIndekse(i);
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Events;
using UnityEngine.UI;

namespace Korant.Arayuz
{
    [DisallowMultipleComponent]
    [RequireComponent(typeof(ScrollRect))]
    public sealed class SanalListe : MonoBehaviour
    {
        [SerializeField] ScrollRect _kaydirma;
        [Tooltip("Satır şablonu (prefab ya da pasif bir alt nesne). Kökü RectTransform olmalı.")]
        [SerializeField] RectTransform _sablon;
        [SerializeField] SanalListeYonu _yon = SanalListeYonu.Dikey;
        [Tooltip("Hücre boyutu (birim): x genişlik, y yükseklik.")]
        [SerializeField] Vector2 _hucre = new Vector2(400f, 88f);
        [Tooltip("Hücreler arası boşluk: x yatay, y dikey.")]
        [SerializeField] Vector2 _aralik = Vector2.zero;
        [SerializeField] RectOffset _dolgu = new RectOffset();
        [Tooltip("Çapraz eksende hücre sayısı (1 = düz liste).")]
        [SerializeField] int _capraz = 1;
        [Tooltip("Çapraz sayısını görünüm genişliğinden hesapla (ızgara).")]
        [SerializeField] bool _caprazOtomatik;
        [Tooltip("Düz listede (capraz = 1) satır çapraz ekseni doldursun.")]
        [SerializeField] bool _caprazDoldur = true;
        [SerializeField] int _ekSatir = 1;
        [Tooltip("Açılışta havuza önceden konacak satır sayısı.")]
        [SerializeField] int _onceDoldur;

        readonly List<RectTransform> _satirlar = new List<RectTransform>(32);
        readonly List<RectTransform> _yeniSatirlar = new List<RectTransform>(32);
        readonly List<RectTransform> _bos = new List<RectTransform>(16);
        BilesenHavuzu<RectTransform> _havuz;
        Action<int, RectTransform> _doldur;
        Action<int, RectTransform> _bosalt;
        UnityAction<Vector2> _kaydirildi;
        GorunurAralik _aralikGorunur = GorunurAralik.Bos;
        int _ogeSayisi;
        int _etkinCapraz = 1;
        Vector2 _sonGorunum;

        public int OgeSayisi => _ogeSayisi;
        public GorunurAralik Aralik => _aralikGorunur;
        public ScrollRect Kaydirma => _kaydirma;
        public SanalListeYonu Yon => _yon;
        public int EtkinCapraz => _etkinCapraz;

        RectTransform Icerik => _kaydirma.content;
        RectTransform Gorunum => _kaydirma.viewport != null ? _kaydirma.viewport : (RectTransform)_kaydirma.transform;
        bool Dikey => _yon == SanalListeYonu.Dikey;

        void Awake()
        {
            if (_kaydirma == null) _kaydirma = GetComponent<ScrollRect>();
            _kaydirildi = Kaydirildi;
        }

        void OnEnable()
        {
            _kaydirma.onValueChanged.AddListener(_kaydirildi);
            Guncelle(true);
        }

        void OnDisable()
        {
            _kaydirma.onValueChanged.RemoveListener(_kaydirildi);
        }

        void OnDestroy()
        {
            _havuz?.Dispose();
        }

        void OnRectTransformDimensionsChange()
        {
            if (_kaydirma != null && isActiveAndEnabled) Guncelle(false);
        }

        /// <summary>Listeyi kurar. doldur(indeks, satır) satır bir indekse bağlandığında; bosalt(indeks, satır) satır indeksi bıraktığında.</summary>
        public void Kur(int ogeSayisi, Action<int, RectTransform> doldur, Action<int, RectTransform> bosalt = null)
        {
            _doldur = doldur ?? throw new ArgumentNullException(nameof(doldur));
            _bosalt = bosalt;
            HavuzuHazirla();
            HepsiniBirak();
            _ogeSayisi = Mathf.Max(0, ogeSayisi);
            Icerik.anchoredPosition = Vector2.zero;
            _kaydirma.StopMovement();
            Guncelle(true);
        }

        /// <summary>Öğe sayısı değişti (ekleme/silme). konumuKoru false ise başa döner. Görünen satırlar yeniden doldurulur.</summary>
        public void SayiDegistir(int ogeSayisi, bool konumuKoru = true)
        {
            _ogeSayisi = Mathf.Max(0, ogeSayisi);
            if (!konumuKoru)
            {
                Icerik.anchoredPosition = Vector2.zero;
                _kaydirma.StopMovement();
            }

            Guncelle(true);
        }

        /// <summary>Görünen bütün satırları yeniden doldurur (veri değişti, sayı aynı).</summary>
        public void Yenile() => Guncelle(true);

        /// <summary>Görünüyorsa tek bir satırı yeniden doldurur.</summary>
        public void OgeYenile(int indeks)
        {
            if (_doldur != null && SatirAl(indeks, out var s)) _doldur(indeks, s);
        }

        /// <summary>Indeks görünüyorsa satırını verir.</summary>
        public bool SatirAl(int indeks, out RectTransform satir)
        {
            if (_aralikGorunur.Iceriyor(indeks))
            {
                satir = _satirlar[indeks - _aralikGorunur.Ilk];
                return true;
            }

            satir = null;
            return false;
        }

        /// <summary>Öğeyi görünümün başına getirir.</summary>
        public void KaydirIndekse(int indeks)
        {
            float gorunum = Dikey ? Gorunum.rect.height : Gorunum.rect.width;
            float k = SanalListeHesabi.IndekseKayma(indeks, _ogeSayisi, _etkinCapraz, AnaHucre, AnaAralik, AnaDolguBas, AnaDolguSon, gorunum);
            _kaydirma.StopMovement();
            Icerik.anchoredPosition = Dikey ? new Vector2(Icerik.anchoredPosition.x, k) : new Vector2(-k, Icerik.anchoredPosition.y);
            Guncelle(false);
        }

        float AnaHucre => Dikey ? _hucre.y : _hucre.x;
        float CaprazHucre => Dikey ? _hucre.x : _hucre.y;
        float AnaAralik => Dikey ? _aralik.y : _aralik.x;
        float CaprazAralik => Dikey ? _aralik.x : _aralik.y;
        float AnaDolguBas => Dikey ? _dolgu.top : _dolgu.left;
        float AnaDolguSon => Dikey ? _dolgu.bottom : _dolgu.right;
        float CaprazDolguBas => Dikey ? _dolgu.left : _dolgu.top;
        float CaprazDolguSon => Dikey ? _dolgu.right : _dolgu.bottom;

        void Kaydirildi(Vector2 _) => Guncelle(false);

        void HavuzuHazirla()
        {
            if (_havuz != null) return;
            if (_sablon == null) throw new InvalidOperationException("SanalListe: satır şablonu atanmamış (" + name + ")");
            if (_sablon.gameObject.scene.IsValid() && _sablon.gameObject.activeSelf) _sablon.gameObject.SetActive(false); // sahnedeki şablon çizilmesin
            _havuz = new BilesenHavuzu<RectTransform>(_sablon, Icerik, Mathf.Max(16, _onceDoldur));
            if (_onceDoldur > 0) _havuz.OnceDoldur(_onceDoldur);
        }

        int CaprazHesapla()
        {
            if (!_caprazOtomatik) return Mathf.Max(1, _capraz);
            var r = Gorunum.rect;
            return SanalListeHesabi.OtomatikCapraz(Dikey ? r.width : r.height, CaprazHucre, CaprazAralik, CaprazDolguBas, CaprazDolguSon);
        }

        void IcerikBoyunuAyarla()
        {
            float boy = SanalListeHesabi.IcerikBoyu(_ogeSayisi, _etkinCapraz, AnaHucre, AnaAralik, AnaDolguBas, AnaDolguSon);
            var c = Icerik;
            if (Dikey)
            {
                c.anchorMin = new Vector2(0f, 1f);
                c.anchorMax = new Vector2(1f, 1f);
                c.pivot = new Vector2(0.5f, 1f);
                c.sizeDelta = new Vector2(0f, boy);
            }
            else
            {
                c.anchorMin = new Vector2(0f, 0f);
                c.anchorMax = new Vector2(0f, 1f);
                c.pivot = new Vector2(0f, 0.5f);
                c.sizeDelta = new Vector2(boy, 0f);
            }
        }

        void Guncelle(bool zorla)
        {
            if (_doldur == null || _kaydirma == null || Icerik == null) return;
            var gr = Gorunum.rect;
            var gorunumBoyutu = new Vector2(gr.width, gr.height);
            int capraz = CaprazHesapla();
            if (capraz != _etkinCapraz || gorunumBoyutu != _sonGorunum)
            {
                if (capraz != _etkinCapraz) zorla = true; // yerleşim değişti: satırlar yeniden konmalı
                _etkinCapraz = capraz;
                _sonGorunum = gorunumBoyutu;
            }

            if (zorla) IcerikBoyunuAyarla();

            float gorunum = Dikey ? gr.height : gr.width;
            float kayma = Dikey ? Icerik.anchoredPosition.y : -Icerik.anchoredPosition.x;
            var yeni = SanalListeHesabi.Hesapla(kayma, gorunum, _ogeSayisi, _etkinCapraz, AnaHucre, AnaAralik, AnaDolguBas, _ekSatir);
            if (!zorla && yeni == _aralikGorunur) return;

            var eski = _aralikGorunur;
            // 1) yeni aralığın dışında kalan satırlar boşa
            for (int i = 0; i < _satirlar.Count; i++)
            {
                int idx = eski.Ilk + i;
                if (yeni.Iceriyor(idx)) continue;
                _bosalt?.Invoke(idx, _satirlar[i]);
                _bos.Add(_satirlar[i]);
            }

            // 2) yeni aralık: eldeki satır korunur, eksikler boştakilerden ya da havuzdan
            _yeniSatirlar.Clear();
            for (int idx = yeni.Ilk; idx < yeni.Son; idx++)
            {
                RectTransform s;
                bool bagla;
                if (eski.Iceriyor(idx) && idx - eski.Ilk < _satirlar.Count) // iki aralıkta da var: 1. adımda boşa alınmadı
                {
                    s = _satirlar[idx - eski.Ilk];
                    bagla = zorla;
                    if (zorla) Yerlestir(s, idx);
                }
                else
                {
                    if (_bos.Count > 0)
                    {
                        s = _bos[_bos.Count - 1];
                        _bos.RemoveAt(_bos.Count - 1);
                    }
                    else s = _havuz.Al();

                    Yerlestir(s, idx);
                    bagla = true;
                }

                if (bagla) _doldur(idx, s);
                _yeniSatirlar.Add(s);
            }

            for (int i = 0; i < _bos.Count; i++) _havuz.Birak(_bos[i]);
            _bos.Clear();
            _satirlar.Clear();
            _satirlar.AddRange(_yeniSatirlar);
            _yeniSatirlar.Clear();
            _aralikGorunur = yeni;
        }

        void Yerlestir(RectTransform s, int idx)
        {
            float ana = SanalListeHesabi.AnaKonum(idx, _etkinCapraz, AnaHucre, AnaAralik, AnaDolguBas);
            bool doldur = _caprazDoldur && _etkinCapraz == 1;
            if (Dikey)
            {
                s.SetInsetAndSizeFromParentEdge(RectTransform.Edge.Top, ana, _hucre.y);
                if (doldur)
                {
                    s.anchorMin = new Vector2(0f, s.anchorMin.y);
                    s.anchorMax = new Vector2(1f, s.anchorMax.y);
                    s.offsetMin = new Vector2(_dolgu.left, s.offsetMin.y);
                    s.offsetMax = new Vector2(-_dolgu.right, s.offsetMax.y);
                }
                else
                {
                    float c = SanalListeHesabi.CaprazKonum(idx, _etkinCapraz, _hucre.x, _aralik.x, _dolgu.left);
                    s.SetInsetAndSizeFromParentEdge(RectTransform.Edge.Left, c, _hucre.x);
                }
            }
            else
            {
                s.SetInsetAndSizeFromParentEdge(RectTransform.Edge.Left, ana, _hucre.x);
                if (doldur)
                {
                    s.anchorMin = new Vector2(s.anchorMin.x, 0f);
                    s.anchorMax = new Vector2(s.anchorMax.x, 1f);
                    s.offsetMin = new Vector2(s.offsetMin.x, _dolgu.bottom);
                    s.offsetMax = new Vector2(s.offsetMax.x, -_dolgu.top);
                }
                else
                {
                    float c = SanalListeHesabi.CaprazKonum(idx, _etkinCapraz, _hucre.y, _aralik.y, _dolgu.top);
                    s.SetInsetAndSizeFromParentEdge(RectTransform.Edge.Top, c, _hucre.y);
                }
            }
        }

        void HepsiniBirak()
        {
            for (int i = 0; i < _satirlar.Count; i++)
            {
                _bosalt?.Invoke(_aralikGorunur.Ilk + i, _satirlar[i]);
                _havuz.Birak(_satirlar[i]);
            }

            _satirlar.Clear();
            _aralikGorunur = GorunurAralik.Bos;
        }
    }
}
