// Ekran yöneticisi: web openWin / showModal / closeWin / closeModal / confirmBox ve Esc'in Unity karşılığı.
//  - Ekranlar adresle açılır (IEkranYukleyici; şimdilik DogrudanEkranYukleyici, sonra Addressables). Her adresin tek örneği
//    vardır: ilk açılışta örneklenir, kapanınca gizlenip saklanır (Ekran.KapanincaYokEt işaretliyse yok edilip yükleyiciye bırakılır).
//  - Yığın ve modal kuyruğu mantığı EkranGezgini'ndedir (saf, test edilir); burası görünürlük, geçiş ve katmanları uygular.
//  - Yükleme eşzamansız olabilir; istekler geldikleri sırayla uygulanır (geç yüklenen ekran sonra istenenin üstüne çıkmaz).
//  - Modal açıkken Ekran ve Pencere katmanlarının tıklaması kapanır (web: karartma tıklamayı yakalar).
//  - Geri tuşu (Android geri = Esc): önce modal, sonra üstteki ekran; GeriIstendi true dönerse ekran kendisi karşılar.
//  - Çekirdek komutlar (closeModal, closeWin, yes, tab) ArayuzKoku.Komutlar tablosuna web adlarıyla kaydedilir.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Arayuz
{
    [DisallowMultipleComponent]
    public sealed class EkranYoneticisi : MonoBehaviour, ICekirdekKomutHedefi
    {
        /// <summary>web modalClosedAt: kapanıp bu süre içinde yeniden açılan modal açılış geçişini oynatmaz (".still").</summary>
        const float ModalYenidenAcmaEsigi = 0.12f;

        sealed class Istek
        {
            public string Adres;
            public object Model;
            public Action<Ekran> Tamam;
            public bool Modal;
            public ModalKipi Kip;
            public bool Hazir;
            public Ekran Ornek;
        }

        [Tooltip("Boşsa bu nesnede ya da üstlerinde aranır.")]
        [SerializeField] ArayuzKoku _koku;
        [Tooltip("IEkranYukleyici uygulayan bileşen (ör. DogrudanEkranYukleyici). Boşsa bu nesnede aranır.")]
        [SerializeField] MonoBehaviour _yukleyiciBileseni;
        [Tooltip("Android geri tuşu / Esc dinlensin.")]
        [SerializeField] bool _geriTusuDinle = true;
        [Tooltip("Kök (en alttaki) ekran geri tuşuyla kapanmasın.")]
        [SerializeField] bool _kokKorunur = true;

        readonly EkranGezgini<Ekran> _gezgin = new EkranGezgini<Ekran>();
        readonly Dictionary<string, Ekran> _ornekler = new Dictionary<string, Ekran>(StringComparer.Ordinal);
        readonly HashSet<string> _yuklenenler = new HashSet<string>(StringComparer.Ordinal);
        readonly List<Istek> _bekleyenler = new List<Istek>(4);
        IEkranYukleyici _yukleyici;
        Action _onayEylemi;
        float _modalKapanisZamani = -1f;
        bool _kuruldu;

        /// <summary>Geri tuşuna basıldı ama kapatılacak bir şey yok (kök ekran): çıkış onayı burada sorulur.</summary>
        public event Action KokteGeriBasildi;
        public event Action<Ekran> EkranAcildi;
        public event Action<Ekran> EkranKapandi;
        public event Action<Ekran> ModalAcildi;
        public event Action<Ekran> ModalKapandi;

        public ArayuzKoku Koku
        {
            get
            {
                Kur();
                return _koku;
            }
        }

        /// <summary>Yükleyiciyi koddan verir (Addressables uygulaması, test).</summary>
        public IEkranYukleyici Yukleyici
        {
            get
            {
                Kur();
                return _yukleyici;
            }
            set => _yukleyici = value;
        }

        public Ekran Ust => _gezgin.Ust;
        public Ekran Modal => _gezgin.Modal;
        public int YiginSayisi => _gezgin.Sayi;
        public int BekleyenModalSayisi => _gezgin.BekleyenModalSayisi;
        public bool Yukleniyor => _bekleyenler.Count > 0;

        /// <summary>Yığındaki ekran (0 = kök).</summary>
        public Ekran YigindakiEkran(int indeks) => _gezgin[indeks];

        void Awake()
        {
            Kur();
        }

        void Kur()
        {
            if (_kuruldu) return;
            _kuruldu = true;
            if (_koku == null) _koku = GetComponentInParent<ArayuzKoku>();
            if (_koku == null) Debug.LogError("EkranYoneticisi: ArayuzKoku bulunamadı", this);
            else _koku.Kur();
            if (_yukleyici == null)
            {
                _yukleyici = _yukleyiciBileseni as IEkranYukleyici;
                if (_yukleyiciBileseni != null && _yukleyici == null)
                    Debug.LogError("EkranYoneticisi: yükleyici bileşeni IEkranYukleyici uygulamıyor: " + _yukleyiciBileseni.GetType().Name, this);
                if (_yukleyici == null) _yukleyici = GetComponent<IEkranYukleyici>();
            }

            _gezgin.KokKorunur = _kokKorunur;
            _gezgin.GeriIsleyici = e => e != null && e.GeriIstendi();
            _gezgin.Acildi += GezginAcildi;
            _gezgin.Kapandi += GezginKapandi;
            _gezgin.GorunurlukDegisti += GezginGorunurluk;
            _gezgin.ModalAcildi += GezginModalAcildi;
            _gezgin.ModalKapandi += GezginModalKapandi;
            if (_koku != null) CekirdekKomutlari.Kaydet(_koku.Komutlar, this);
        }

        void Update()
        {
            if (!_geriTusuDinle) return;
#if KORANT_INPUT_SYSTEM && ENABLE_INPUT_SYSTEM
            var klavye = UnityEngine.InputSystem.Keyboard.current; // Android geri tuşu Input System'de escapeKey'dir
            if (klavye != null && klavye.escapeKey.wasPressedThisFrame) GeriTusu();
#elif ENABLE_LEGACY_INPUT_MANAGER
            if (Input.GetKeyDown(KeyCode.Escape)) GeriTusu(); // Android geri tuşu KeyCode.Escape olarak gelir
#endif
        }

        // ---------- Açma / kapama ----------

        /// <summary>Adresteki ekranı yığının üstüne açar; model verilirse bağlanır. Tamam ekran açılınca (yüklenemezse null ile) çağrılır.</summary>
        public void Ac(string adres, object model = null, Action<Ekran> tamam = null)
        {
            IstekEkle(adres, model, tamam, false, ModalKipi.Kuyruk);
        }

        /// <summary>web openWin(cfg): pencereyi açar ve PencereAyari'nı model olarak bağlar.</summary>
        public void PencereAc(string adres, PencereAyari ayar, Action<Pencere> tamam = null)
        {
            if (ayar == null) throw new ArgumentNullException(nameof(ayar));
            Action<Ekran> t = null;
            if (tamam != null)
                t = e =>
                {
                    var p = e as Pencere;
                    if (e != null && p == null) Debug.LogError("EkranYoneticisi: '" + adres + "' bir Pencere değil", e);
                    tamam(p);
                };
            IstekEkle(adres, ayar, t, false, ModalKipi.Kuyruk);
        }

        /// <summary>Sahnede hazır duran bir ekranı (adressiz) açar.</summary>
        public void Ac(Ekran ornek, object model = null)
        {
            if (ornek == null) throw new ArgumentNullException(nameof(ornek));
            Kur();
            ornek.Yonetici = this;
            Uygula(new Istek { Model = model, Ornek = ornek, Hazir = true });
        }

        /// <summary>web showModal: modal açar. Kuyruk: açık modal varsa sıraya girer; Degistir: açık olanın yerine geçer.</summary>
        public void ModalAc(string adres, object model = null, ModalKipi kip = ModalKipi.Kuyruk, Action<Ekran> tamam = null)
        {
            IstekEkle(adres, model, tamam, true, kip);
        }

        /// <summary>
        /// web confirmBox: onay modalını açar; "yes" komutu (ya da Onayla) evet eylemini çalıştırıp modalı kapatır.
        /// Onay kutusunun görseli bileşen katmanındadır (adres + model, ör. başlık/metin/düğme etiketi).
        /// </summary>
        public void OnayIste(string adres, object model, Action evet)
        {
            _onayEylemi = evet;
            IstekEkle(adres, model, null, true, ModalKipi.Degistir);
        }

        public bool Kapat(Ekran ekran)
        {
            if (ekran == null) return false;
            if (ReferenceEquals(ekran, _gezgin.Modal) || _gezgin.ModalBekliyor(ekran)) return _gezgin.ModalKapat(ekran);
            return _gezgin.Kapat(ekran);
        }

        public bool Kapat(string adres) => adres != null && _ornekler.TryGetValue(adres, out var e) && Kapat(e);

        /// <summary>Üstteki ekranı kapatır (kök korunur).</summary>
        public bool Geri() => _gezgin.Geri();

        public void KokeDon() => _gezgin.KokeDon();

        /// <summary>Modal kuyruğu dahil her şeyi kapatır.</summary>
        public void HepsiniKapat()
        {
            _bekleyenler.Clear();
            _gezgin.HepsiniKapat();
        }

        /// <summary>web closeModal</summary>
        public bool ModalKapat() => _gezgin.ModalKapat();

        /// <summary>Geri tuşu davranışı (Update kendiliğinden çağırır; dokunmatik bir geri düğmesi de çağırabilir).</summary>
        public GeriSonucu GeriTusu()
        {
            var sonuc = _gezgin.GeriTusu();
            if (sonuc == GeriSonucu.Kokte) KokteGeriBasildi?.Invoke();
            return sonuc;
        }

        /// <summary>Bu adresin örneği (açılmışsa).</summary>
        public bool OrnekAl(string adres, out Ekran ornek) => _ornekler.TryGetValue(adres, out ornek);

        // ---------- ICekirdekKomutHedefi (web ACT adları) ----------

        void ICekirdekKomutHedefi.ModalKapat() => ModalKapat();

        /// <summary>web closeWin: üstteki pencereyi/ekranı kapatır (kök hariç).</summary>
        public void PencereKapat() => _gezgin.Geri();

        /// <summary>web ACT.yes: bekleyen onay eylemini çalıştırır, modalı kapatır.</summary>
        public void Onayla()
        {
            var f = _onayEylemi;
            _onayEylemi = null;
            ModalKapat();
            f?.Invoke();
        }

        /// <summary>web ACT.tab: üstteki pencerede (modal pencereyse onda) sekme seçer.</summary>
        public void SekmeSec(string sekmeId)
        {
            var p = (_gezgin.Modal as Pencere) ?? (_gezgin.Ust as Pencere);
            if (p != null) p.SekmeSec(sekmeId);
        }

        // ---------- Yükleme kuyruğu ----------

        void IstekEkle(string adres, object model, Action<Ekran> tamam, bool modal, ModalKipi kip)
        {
            if (string.IsNullOrEmpty(adres)) throw new ArgumentException("adres boş", nameof(adres));
            Kur();
            var istek = new Istek { Adres = adres, Model = model, Tamam = tamam, Modal = modal, Kip = kip };
            if (_ornekler.TryGetValue(adres, out var ornek) && ornek != null)
            {
                istek.Ornek = ornek;
                istek.Hazir = true;
            }

            _bekleyenler.Add(istek);
            if (!istek.Hazir && _yuklenenler.Add(adres))
            {
                if (_yukleyici == null)
                {
                    Debug.LogError("EkranYoneticisi: yükleyici yok, '" + adres + "' açılamadı", this);
                    Yuklendi(adres, null);
                }
                else _yukleyici.Yukle(adres, prefab => Yuklendi(adres, prefab));
            }

            Bosalt();
        }

        void Yuklendi(string adres, Ekran prefab)
        {
            _yuklenenler.Remove(adres);
            if (this == null) return;
            Ekran ornek = null;
            if (prefab != null)
            {
                bool modalMi = false;
                for (int i = 0; i < _bekleyenler.Count; i++)
                    if (_bekleyenler[i].Adres == adres)
                    {
                        modalMi = _bekleyenler[i].Modal;
                        break;
                    }

                var katman = modalMi ? ArayuzKatmani.Modal : prefab.Katman;
                ornek = Instantiate(prefab, _koku.KatmanKoku(katman), false);
                ornek.name = prefab.name;
                TamEkranYap(ornek.Kok);
                ornek.Adres = adres;
                ornek.Yonetici = this;
                ornek.AnindaGizle();
                _ornekler[adres] = ornek;
            }
            else Debug.LogError("EkranYoneticisi: '" + adres + "' yüklenemedi", this);

            for (int i = 0; i < _bekleyenler.Count; i++)
            {
                var b = _bekleyenler[i];
                if (b.Hazir || b.Adres != adres) continue;
                b.Hazir = true;
                b.Ornek = ornek;
            }

            Bosalt();
        }

        void Bosalt()
        {
            while (_bekleyenler.Count > 0 && _bekleyenler[0].Hazir)
            {
                var b = _bekleyenler[0];
                _bekleyenler.RemoveAt(0);
                if (b.Ornek == null)
                {
                    b.Tamam?.Invoke(null);
                    continue;
                }

                Uygula(b);
            }
        }

        void Uygula(Istek b)
        {
            var e = b.Ornek;
            if (b.Model != null) e.ModeliBagla(b.Model);
            if (b.Modal) _gezgin.ModalAc(e, b.Kip);
            else _gezgin.Ac(e, e.TamEkran);
            b.Tamam?.Invoke(e);
        }

        // ---------- Gezgin olayları → görünüm ----------

        void GezginAcildi(Ekran e)
        {
            e.Acik = true;
            e.transform.SetAsLastSibling();
            e.Acildi();
            EkranAcildi?.Invoke(e);
        }

        void GezginKapandi(Ekran e)
        {
            e.Acik = false;
            if (e.KapanincaYokEt) e.YokEtmeyiIsaretle();
            e.GorunurlukUygula(false, true, Tween);
            e.Kapandi();
            EkranKapandi?.Invoke(e);
        }

        void GezginGorunurluk(Ekran e, bool gorunur)
        {
            if (gorunur) e.transform.SetAsLastSibling();
            e.GorunurlukUygula(gorunur, true, Tween);
        }

        void GezginModalAcildi(Ekran e)
        {
            e.Acik = true;
            e.transform.SetAsLastSibling();
            bool animasyonlu = _modalKapanisZamani < 0f || Time.unscaledTime - _modalKapanisZamani >= ModalYenidenAcmaEsigi;
            e.GorunurlukUygula(true, animasyonlu, Tween);
            AltKatmanlariKilitle(true);
            e.Acildi();
            ModalAcildi?.Invoke(e);
        }

        void GezginModalKapandi(Ekran e)
        {
            e.Acik = false;
            _modalKapanisZamani = Time.unscaledTime;
            if (e.KapanincaYokEt) e.YokEtmeyiIsaretle();
            e.GorunurlukUygula(false, true, Tween);
            if (_gezgin.Modal == null) AltKatmanlariKilitle(false);
            e.Kapandi();
            ModalKapandi?.Invoke(e);
        }

        TweenCalistirici Tween => _koku != null ? _koku.Tween : null;

        void AltKatmanlariKilitle(bool kilit)
        {
            if (_koku == null) return;
            _koku.KatmanEtkilesimi(ArayuzKatmani.Ekran, !kilit);
            _koku.KatmanEtkilesimi(ArayuzKatmani.Pencere, !kilit);
        }

        /// <summary>Gizleme geçişi bitince yok edilmesi istenen örneği yok eder ve yükleyiciye bırakır (Ekran çağırır).</summary>
        internal void OrnegiYokEt(Ekran e)
        {
            if (e == null) return;
            if (e.Acik) return; // bu arada yeniden açıldı
            string adres = e.Adres;
            if (adres != null && _ornekler.TryGetValue(adres, out var kayitli) && ReferenceEquals(kayitli, e))
            {
                _ornekler.Remove(adres);
                if (_yukleyici != null) _yukleyici.Birak(adres);
            }

            Destroy(e.gameObject);
        }

        static void TamEkranYap(RectTransform rt)
        {
            rt.anchorMin = Vector2.zero;
            rt.anchorMax = Vector2.one;
            rt.offsetMin = Vector2.zero;
            rt.offsetMax = Vector2.zero;
            rt.localScale = Vector3.one;
        }

        void OnDestroy()
        {
            if (_koku == null) return;
            var t = _koku.Komutlar;
            t.Sil(CekirdekKomutlari.ModalKapat);
            t.Sil(CekirdekKomutlari.PencereKapat);
            t.Sil(CekirdekKomutlari.Onayla);
            t.Sil(CekirdekKomutlari.Sekme);
        }
    }
}
