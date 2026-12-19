// Savaş zaman çizelgesinin yönetmeni. Akış:
//   yükle (JS modülleri + kurulum, StreamingAssets) → katalog + görünüm çözümü → havuzu önceden doldur → MotorIscisi.Baslat
//   her motor paketi (arka iş parçacığında ayrıştırılmış) → CizelgeOlusturucu → CizelgeOynatici (hız 1/2/3x, atla)
//   kuyruk boşalınca: savaş bittiyse ISavasArayuzu.Bitti; değilse oyuncu seçimi (arayüz kancası) ya da demo/oto kipte motorun
//   oto seçimi → MotorIscisi.Ilerle/OtoIlerle.
// Oynatma motor sonucunu DEĞİŞTİREMEZ: motor yalnız seçimle ilerler; görüntü yalnız motorun döndürdüğü olayları gösterir.
// Update ayırma yapmaz (paket geldiği karede çizelge listesi büyüyebilir; o da adım başına bir kez).
using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    [DisallowMultipleComponent]
    public sealed class SavasYonetmeni : MonoBehaviour
    {
        [SerializeField] private SavasAyarlari ayarlar;
        [SerializeField] private SinifGorselHaritasi harita;

        [Header("Kancalar (boşsa varsayılan: efekt yok, sabit kamera, arayüz yok + oto seçim)")]
        [Tooltip("IEfektOynatici uygulayan bileşen.")]
        [SerializeField] private MonoBehaviour efektKancasi;
        [Tooltip("IKameraYonetmeni uygulayan bileşen.")]
        [SerializeField] private MonoBehaviour kameraKancasi;
        [Tooltip("ISavasArayuzu uygulayan bileşen.")]
        [SerializeField] private MonoBehaviour arayuzKancasi;

        [Header("Kip")]
        [Tooltip("Demo: her oyuncu hamlesini motorun oto seçimi (battle.autoChoice) yapar.")]
        [SerializeField] private bool demoKipi = true;
        [SerializeField] private bool otomatikBasla = true;
        [Tooltip("Demo bitince aynı kurulumu yeni tohumla yeniden başlat (sn; 0: kapalı).")]
        [SerializeField] private float demoTekrarSuresi;
        [Range(1f, 3f)] [SerializeField] private float baslangicHizi = 1f;
        [SerializeField] private Transform birimKoku;

        MotorIscisi _iscisi;
        BirimKatalogu _katalog;
        Korant.Motor.DonanimPlani _donanim;
        BirimZamanlamasi _zaman;
        CizelgeOlusturucu _olusturucu;
        CizelgeOynatici _oynatici;
        GorselDurum _durum;
        IpucuUygulayici _uygulayici;
        BirimHavuzu _havuz;
        GlbOnbellegi _glb;
        Dizilim _dizilim;
        readonly List<Ipucu> _isaretler = new List<Ipucu>(512);
        readonly Dictionary<int, GorunumCozumu> _cozumler = new Dictionary<int, GorunumCozumu>();
        Func<int, GorunumCozumu> _cozumAl;
        Action<OyuncuSecimi> _secimGeriCagrisi;

        IEfektOynatici _efekt;
        IKameraYonetmeni _kamera;
        ISavasArayuzu _arayuz;

        AdimPaketi _paket;          // kuyruğu oynatılan paket
        bool _paketSonuIslendi = true;
        BeceriSecimIstegi _istek;
        OyuncuSecimi _gelenSecim;
        bool _secimGeldi;
        bool _surekliAtla;
        float _hiz = 1f;
        float _tekrarSayaci;
        string _kurulumUstune;
        Dictionary<string, string> _moduller;
        string _kurulum;

        public SavasAsamasi Asama { get; private set; }
        public bool OtoIksir {get; set;} = true;
        public float Hiz => _hiz;
        public bool DemoKipi { get => demoKipi; set => demoKipi = value; }
        public GorselDurum Durum => _durum;
        public BirimKatalogu Katalog => _katalog;
        public string HataMesaji { get; private set; }
        public SavasSonucu Sonuc { get; private set; }

        /// <summary>Sahnedeki birim görünümleri (HUD: can çubuğu çapası, hedef seçimi).</summary>
        public IReadOnlyList<BirimGorunumu> Birimler => _uygulayici != null ? _uygulayici.Birimler : (IReadOnlyList<BirimGorunumu>)Array.Empty<BirimGorunumu>();

        public bool BirimBul(int id, out BirimGorunumu b)
        {
            b = null;
            return _uygulayici != null && _uygulayici.Bul(id, out b);
        }

        /// <summary>Kancaları kodla atar (başka ajanların bileşenleri); null: varsayılan.</summary>
        public void KancalariAta(IEfektOynatici efekt, IKameraYonetmeni kamera, ISavasArayuzu arayuz)
        {
            _efekt = efekt ?? BosEfektOynatici.Ornek;
            _kamera = kamera ?? BosKameraYonetmeni.Ornek;
            _arayuz = arayuz ?? BosSavasArayuzu.Ornek;
            _uygulayici?.KancalariAta(_efekt, _kamera, _arayuz);
        }

        /// <summary>Oynatma hızı: 1, 2 ya da 3 (ara değerler de olur). Yalnız tempo; olay sırası ve motor sonucu aynı kalır.</summary>
        public void HizAyarla(float hiz)
        {
            _hiz = Kayit==null ? Mathf.Clamp(hiz, .7f, 3f) : Kayit.OynatmaHizi(hiz);
            if (_oynatici != null) _oynatici.Hiz = _hiz;
            _uygulayici?.HizAyarla(_hiz);
        }

        /// <summary>Oynatılan adımı atlar: kalan durum değişiklikleri animasyonsuz uygulanır, birimler son pozlarına oturur.</summary>
        public void Atla()
        {
            if (_oynatici != null && !_oynatici.Bos) _oynatici.Atla();
        }

        /// <summary>Savaşın sonuna dek her adımı atla (demo / "hepsini geç").</summary>
        public void SonaAtla()
        {
            if(Kayit!=null) { Atla(); return; }
            _surekliAtla = true;
            demoKipi = true;
            Atla();
            if (Asama == SavasAsamasi.SecimBekleniyor) SecimGeldi(null);
        }

        /// <summary>Sunucudan/menüden gelen kurulumla başlat (otomatikBasla kapalıyken). null: StreamingAssets kurulumu.</summary>
        public Action<string> Ses;
        public Action SesKes;
        public Action<bool> DalgaMuzigi;
        public Action<SavasSonucu> YerelSonuc;
        public Action<Korant.Motor.AnitDurumu> AnitGuncelle;
        public Korant.Motor.YerelSavas Kayit { get; private set; }
        public Func<int,string,int,System.Threading.Tasks.Task<uint>> Kaydet { get; private set; }
        public void YerelBaslat(Korant.Motor.YerelSavas kayit, Func<int,string,int,System.Threading.Tasks.Task<uint>> kaydet)
        {
            otomatikBasla = demoKipi = false;
            demoTekrarSuresi = 0;
            Kayit = kayit ?? throw new ArgumentNullException(nameof(kayit));
            Kaydet = kaydet ?? throw new ArgumentNullException(nameof(kaydet));
            HizAyarla(_hiz);
            _donanim = string.IsNullOrEmpty(kayit.DonanimJson) ? null :
                JsonUtility.FromJson<Korant.Motor.DonanimPlani>(kayit.DonanimJson);
            Baslat(Kayit.Kurulum);
        }

        public void Baslat(string kurulumJson = null)
        {
            if (Asama != SavasAsamasi.Bos && Asama != SavasAsamasi.Bitti && Asama != SavasAsamasi.Hata) return;
            _kurulumUstune = kurulumJson;
            StartCoroutine(Yukle());
        }

        void Awake()
        {
            if (birimKoku == null) birimKoku = transform;
            KancalariAta(Kanca<IEfektOynatici>(efektKancasi), Kanca<IKameraYonetmeni>(kameraKancasi), Kanca<ISavasArayuzu>(arayuzKancasi));
            _secimGeriCagrisi = SecimGeldi;
            _cozumAl = CozumAl;
            _hiz = Mathf.Clamp(baslangicHizi, 1f, 3f);
        }

        T Kanca<T>(MonoBehaviour atanan) where T : class
        {
            if (atanan != null)
            {
                if (atanan is T t) return t;
                Debug.LogError("[Savas] " + atanan.GetType().Name + " " + typeof(T).Name + " uygulamıyor; varsayılan kullanılacak", this);
                return null;
            }
            return GetComponent<T>();
        }

        void Start()
        {
            if (otomatikBasla) Baslat();
        }

        void OnDestroy()
        {
            _iscisi?.Dispose();
            _glb?.Dispose();
        }

        // ------------------------------------------------------------------ yükleme

        IEnumerator Yukle()
        {
            Asama = SavasAsamasi.Yukleniyor;
            HataMesaji = null;
            Sonuc = null;
            if (ayarlar == null) { Hata("SavasAyarlari atanmamış (Korant/Savaş varlıklarını üret)"); yield break; }

            if (_moduller == null)
            {
                var m = new Dictionary<string, string>();
                var d = new IndirmeSonucu();
                yield return AkisYukleyici.Moduller(ayarlar.ModulListesi, m, d);
                if (!d.Tamam) { Hata("JS modülleri yüklenemedi: " + d.Hata); yield break; }
                _moduller = m;
            }
            if (_kurulumUstune != null) _kurulum = _kurulumUstune;
            else if (_kurulum == null)
            {
                var k = new IndirmeSonucu();
                yield return AkisYukleyici.Indir(ayarlar.KurulumYolu, k, true);
                if (!k.Tamam) { Hata("Kurulum yüklenemedi: " + k.Hata); yield break; }
                _kurulum = k.Metin;
            }

            try { _katalog = BirimKatalogu.KurulumdanOlustur(_kurulum, Kayit?.KulKurdu == true); }
            catch (Exception e) { Hata("Kurulum çözülemedi: " + e.Message); yield break; }

            // görünüm çözümü + ön doldurma: anahtar başına (parti + anıt) + en kalabalık dalgadaki sayı. Önceki dalganın ölüleri
            // yeni dalga doğmadan havuza döner (IpucuUygulayici), bu yüzden dalgalar örnekleri paylaşır.
            _cozumler.Clear();
            var parti = new Dictionary<string, int>();
            var dalgaEnCok = new Dictionary<string, int>();
            var sayac = new Dictionary<string, int>();
            var ornek = new Dictionary<string, GorunumCozumu>();
            var tum = _katalog.Tum;
            for (int w = -1; w < _katalog.DalgaSayisi; w++)
            {
                sayac.Clear();
                for (int i = 0; i < tum.Count; i++)
                {
                    var s = tum[i];
                    if (w < 0 ? s.Taraf == 'B' : s.Taraf != 'B' || s.Dalga != w) continue;
                    var c = Coz(s);
                    _cozumler[s.Id] = c;
                    string a = c.HavuzAnahtari;
                    ornek[a] = c;
                    sayac.TryGetValue(a, out int n);
                    sayac[a] = n + 1;
                }
                foreach (var kv in sayac)
                {
                    if (w < 0) { parti[kv.Key] = kv.Value; continue; }
                    dalgaEnCok.TryGetValue(kv.Key, out int e);
                    if (kv.Value > e) dalgaEnCok[kv.Key] = kv.Value;
                }
            }

            if (_havuz == null)
            {
                _glb = new GlbOnbellegi();
                _havuz = new BirimHavuzu(birimKoku, ayarlar, _glb);
            }
            foreach (var kv in ornek)
            {
                parti.TryGetValue(kv.Key, out int pa);
                dalgaEnCok.TryGetValue(kv.Key, out int da);
                yield return _havuz.OnceDoldur(kv.Value, pa + da);
            }

            // saf çekirdek
            _zaman = new BirimZamanlamasi();
            for (int i = 0; i < tum.Count; i++) ZamanAta(tum[i]);
            _olusturucu = new CizelgeOlusturucu(_zaman, _katalog, ayarlar.Zamanlama);
            _durum = new GorselDurum(_katalog);
            _dizilim = new Dizilim(birimKoku, ayarlar.Dizilim);
            _uygulayici?.HepsiniBirak();
            _uygulayici = new IpucuUygulayici(_durum, _katalog, _havuz, _dizilim, ayarlar, _cozumAl);
            _uygulayici.Ses=Ses;
            _uygulayici.SesKes=SesKes;
            _uygulayici.DalgaMuzigi=DalgaMuzigi;
            _uygulayici.KancalariAta(_efekt, _kamera, _arayuz);
            _oynatici = new CizelgeOynatici(_uygulayici, 512);
            HizAyarla(_hiz);

            _iscisi?.Dispose();
            _iscisi = new MotorIscisi(ayarlar.KatiAyristirma) { Kaydet = this.Kaydet, Gecmis = Kayit?.Gecmis, EskiOrtak = Kayit?.EskiOrtak==true };
            _paket = null;
            _paketSonuIslendi = true;
            _surekliAtla = false;
            Asama = SavasAsamasi.MotorBekleniyor;
            _iscisi.Baslat(_moduller, _kurulum);
            if (_havuz.TasmaSayisi > 0) Debug.LogWarning("[Savas] havuz taşması: " + _havuz.TasmaSayisi);
        }

        GorunumCozumu Coz(BirimSablonu s) =>
            harita != null ? harita.Coz(s, _donanim) : new GorunumCozumu("yok", null, s.Taraf == 'A' ? new Color(0.35f, 0.55f, 0.9f) : new Color(0.75f, 0.3f, 0.25f), Color.gray, 1f);

        GorunumCozumu CozumAl(int id)
        {
            if (_cozumler.TryGetValue(id, out var c)) return c;
            _katalog.Bul(id, out var s);
            c = Coz(s);
            _cozumler[id] = c;
            return c;
        }

        void ZamanAta(BirimSablonu s)
        {
            var c = CozumAl(s.Id);
            var t = c.Tanim;
            _zaman.Ata(s.Id, t != null && t.AnimasyonSeti != null ? t.AnimasyonSeti.Zamanlar() : null, (s.SilahModeli=="bow" || c.Sinif.Silah=="bow") ? SaldiriTarzi.Uzaktan : t != null ? t.SaldiriTarzi : SaldiriTarzi.YakinDovus, s.IlkBeceri);
        }

        // ------------------------------------------------------------------ kare

        void Update()
        {
            if (_iscisi != null && _iscisi.SonucAl(out var p)) PaketIsle(p);
            if (_oynatici == null) return;
            _oynatici.Ilerle(Time.deltaTime);
            if (_surekliAtla && !_oynatici.Bos) _oynatici.Atla();
            if (!_paketSonuIslendi && _oynatici.Bos) AdimBitti();
            if (_secimGeldi)
            {
                _secimGeldi = false;
                SecimGonder(_gelenSecim);
            }
            if (Asama == SavasAsamasi.Bitti && demoTekrarSuresi > 0f)
            {
                _tekrarSayaci += Time.deltaTime;
                if (_tekrarSayaci >= demoTekrarSuresi) { _tekrarSayaci = 0f; YenidenOyna(); }
            }
        }

        void PaketIsle(AdimPaketi p)
        {
            if (p.Istisna != null) { Hata("Motor hatası: " + p.Istisna.GetBaseException().Message); Debug.LogException(p.Istisna, this); return; }
            if (p.HataKodu != null)
            {
                Debug.LogWarning("[Savas] geçersiz seçim (" + p.HataKodu + "): " + p.Secilen + "; yeniden soruluyor");
                if (_istek != null) SecimIste(_istek); else Hata("geçersiz seçim: " + p.HataKodu);
                return;
            }
            if (p.Uyarilar != null) for (int i = 0; i < p.Uyarilar.Count; i++) Debug.LogWarning("[Savas] " + p.Uyarilar[i]);
            // gerçek dalga kimlikleri: tahmin tutmadıysa şablonlar yeniden kimliklenir, zamanlamalar yeniden atanır
            for (int i = 0; i < p.Olaylar.Count; i++)
                if (p.Olaylar[i] is DalgaOlayi d && !_katalog.DalgaKimlikleriniUygula(d))
                {
                    Debug.LogWarning("[Savas] dalga " + d.No + " kimlik tahmini tutmadı; yeniden eşlendi");
                    for (int j = 0; j < d.Kimlikler.Count; j++) if (_katalog.Bul(d.Kimlikler[j], out var s)) { _cozumler.Remove(s.Id); ZamanAta(s); }
                }
            _isaretler.Clear();
            _olusturucu.Olustur(p.Olaylar, _isaretler);
            _oynatici.Ekle(_isaretler);
            _paket = p;
            _paketSonuIslendi = false;
            Asama = SavasAsamasi.Oynatiliyor;
            // İlk kareden önce geçmişin can, sıra ve dalga değişimlerini sessizce uygula.
            if (Kayit?.SessizGecis(p.AdimNo)==true && !_oynatici.Bos) _oynatici.Atla();
        }

        void AdimBitti()
        {
            _paketSonuIslendi = true;
            var p = _paket;
            if (p == null) return;
            if (p.Sonuc.Anit != null) AnitGuncelle?.Invoke(p.Sonuc.Anit);
            if (p.Sonuc.Bitti != null)
            {
                Asama = SavasAsamasi.Bitti;
                _surekliAtla = false;
                Sonuc = new SavasSonucu(p.Sonuc.Bitti, p.Ozet);
                if (YerelSonuc != null) YerelSonuc(Sonuc);
                else _arayuz.Bitti(Sonuc);
                return;
            }
            if (p.Secim == null) { Hata("motor ne bitti ne de seçim bekliyor"); return; }
            if (Kayit != null && p.AdimNo < Kayit.Gecmis.Count)
            {
                var h = Kayit.Gecmis[p.AdimNo];
                Asama = SavasAsamasi.MotorBekleniyor;
                _iscisi.Ilerle(new OyuncuSecimi(h.Beceri, h.Hedef));
                return;
            }
            if (demoKipi && Kayit==null) { Asama = SavasAsamasi.MotorBekleniyor; _istek = null; _iscisi.OtoIlerle(OtoIksir); return; }
            SecimIste(p.Secim);
        }

        void SecimIste(BeceriSecimIstegi istek)
        {
            _istek = istek;
            Asama = SavasAsamasi.SecimBekleniyor;
            _arayuz.BeceriSecimiIste(istek, _secimGeriCagrisi);
        }

        // Arayüzden (aynı karede ya da sonra) gelir; işlem Update'te (yeniden giriş yok).
        void SecimGeldi(OyuncuSecimi s)
        {
            if (Asama != SavasAsamasi.SecimBekleniyor) return;
            _gelenSecim = s;
            _secimGeldi = true;
        }

        void SecimGonder(OyuncuSecimi s)
        {
            if (Asama != SavasAsamasi.SecimBekleniyor) return;
            Asama = SavasAsamasi.MotorBekleniyor;
            if (s == null) _iscisi.OtoIlerle(OtoIksir);
            else _iscisi.Ilerle(s);
        }

        void YenidenOyna()
        {
            _oynatici?.Temizle();
            _uygulayici?.HepsiniBirak();
            // demo tekrarı: aynı kurulum, farklı tohum (oyun verisi değişmez; yalnız zar)
            var k = SavasJson.Nesne(_kurulum);
            long tohum = ((long)SavasJson.Sayi(k, "seed") + 1) & 0x7fffffff;
            _kurulumUstune = new System.Text.RegularExpressions.Regex("\"seed\"\\s*:\\s*[0-9.eE+-]+").Replace(_kurulum, "\"seed\":" + tohum, 1);
            Asama = SavasAsamasi.Bos;
            Baslat(_kurulumUstune);
        }

        void Hata(string m)
        {
            Asama = SavasAsamasi.Hata;
            HataMesaji = m;
            _surekliAtla = false;
            Debug.LogError("[Savas] " + m, this);
        }
    }
}
