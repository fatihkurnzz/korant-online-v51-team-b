// Savaş HUD'u: ISavasArayuzu uygulaması (SavasYonetmeni.arayuzKancasi). Kural (SAVAS_HUD_VERISI.md): ekran oynatılan
// olayın değerlerini gösterir — her şey olaylardan; adım sonunda IpucuUygulayici.Esitlendi aynı olaylarla düzeltir.
// Alt tuvaller: Ust (kartlar/dalga/boss), Alt (beceri çubuğu/kontroller), Sahne (baş üstü), Sayilar (uçan sayılar),
// Katman (duyuru/kartlar/vinyet), Sonuc. Işın hedefi yalnız düğmelerde ve sahne dokunma alanında.
// Oyuncu seçimi: BeceriSecimiIste gelince beceri çubuğu etkinleşir; beceri → hedef (baş üstü ya da sahneye dokunma,
// 70 px yakınlık) → OyuncuSecimi; Otomatik açıksa null (motor seçer). İksir: OyuncuSecimi.Iksir("hp"/"mp").
using System;
using System.Collections;
using System.Collections.Generic;
using Korant.Arayuz;
using Korant.Arayuz.Bilesenler;
using Korant.Motor;
using UnityEngine;
using UnityEngine.Events;
using UnityEngine.EventSystems;

namespace Korant.Savas.Arayuz
{
    [DisallowMultipleComponent]
    [AddComponentMenu("Korant/Savaş/Savaş Arayüzü (HUD)")]
    public sealed class SavasArayuzu : MonoBehaviour, ISavasArayuzu
    {
        [SerializeField] SavasHudAyarlari _ayarlar;
        [SerializeField] SavasYonetmeni _yonetmen;
        [SerializeField] Camera _kamera;
        [SerializeField] TemaYoneticisi _tema;
        [SerializeField] HudOlcekleyici _olcekleyici;

        [Header("Görünümler")]
        [SerializeField] OyuncuKartiGorunumu _oyuncuKarti;
        [SerializeField] HedefKartiGorunumu _hedefKarti;
        [SerializeField] DalgaGorunumu _dalga;
        [SerializeField] BossCubuguGorunumu _bossCubugu;
        [SerializeField] SiraSeridiGorunumu _siraSeridi;
        [SerializeField] SiraSeridiGorunumu _partiRayi;
        [SerializeField] BeceriCubuguGorunumu _beceriCubugu;
        [SerializeField] BilgiSatiriGorunumu _bilgiSatiri;
        [SerializeField] KontrolGorunumu _kontrol;
        [SerializeField] AnlikKart _vinyet;
        [SerializeField] BasUstuKatmani _basUstu;
        [SerializeField] UcanSayiKatmani _sayilar;
        [SerializeField] AnlikKart _duyuru;
        [SerializeField] AnlikKart _acilisKarti;
        [SerializeField] AnlikKart _bitisKarti;
        [SerializeField] AnlikKart _bossKarti;
        [SerializeField] AnlikKart _ustaVinyet;
        [SerializeField] AnlikKart _otoIpucu;
        [SerializeField] SonucPaneli _sonuc;

        [Header("Olaylar")]
        public UnityEvent cikisIstendi = new UnityEvent();
        public UnityEvent<int> sonucDugmesi = new UnityEvent<int>();

        /// <summary>SavasSonucu.Ozet → panel içeriği (motor özeti oyuna özgü; atanmazsa yalnız zafer/yenilgi).</summary>
        public Func<SavasSonucu, SonucBilgisi> SonucSaglayici;
        /// <summary>Birim portresi (atanmazsa prefab'daki varsayılan).</summary>
        public Func<BirimGorunumu, Sprite> PortreSaglayici;
        /// <summary>Beceri ikonu (birim id, beceri id).</summary>
        public Func<int, string, Sprite> BeceriIkonuSaglayici;
        /// <summary>Kilitli beceriler (seviye ile açılan; motor arayüzünde yok): birim id → (ad, seviye) listesi.</summary>
        public Func<int, IReadOnlyList<(string ad, int seviye)>> KilitliBecerilerSaglayici;
        /// <summary>İsteğe bağlı açıklama (varsayılan motorun describe metni): (birim id, beceri id) → metin.</summary>
        public Func<int, string, string> BeceriAciklamasiSaglayici;

        static readonly string[] TurAdlari = Enum.GetNames(typeof(HasarSayisiTuru));

        readonly SavasHudModeli _model = new SavasHudModeli();
        readonly Dictionary<int, BirimGorunumu> _gorunumler = new Dictionary<int, BirimGorunumu>();
        readonly Dictionary<string, MetinKalibi> _sayiKaliplari = new Dictionary<string, MetinKalibi>(StringComparer.Ordinal);
        readonly KarakterYazici _y = new KarakterYazici(48);
        readonly List<int> _hedeflenen = new List<int>();
        readonly BeceriYuvaVerisi[] _yuvaVerisi = new BeceriYuvaVerisi[6];
        readonly string[] _yuvaBeceri = new string[6];
        readonly int[] _yuvaSecenek = new int[6];
        KurulumMetaIcerigi _meta;
        readonly CanliHamleSaati _canliSaat=new CanliHamleSaati();
        static long GercekAn => (long)(Time.realtimeSinceStartupAsDouble*1000);
        BeceriSecimIstegi _istek;
        readonly Dictionary<int,(int can,int mana)> _iksirler=new Dictionary<int,(int,int)>();
        Action<OyuncuSecimi> _geriCagri;
        int _seciliYuva = -1;
        string _sonKullanilan;
        bool _otomatik, _otoIksir;
        float _hiz = 1f;
        bool _yavasBasla;
        readonly OkumaAyarlari _okuma=new OkumaAyarlari();
        public float SayiOlcegi=>_okuma.Yuzde*.01f;
        void HizOku()
        {
            var ayar=new ErisimAyarlari(PlayerPrefs.GetInt);
            _yavasBasla=ayar.YavasBasla;
            _hiz=_yerelKayit?.OynatmaHizi(ayar.Hiz) ?? ayar.Hiz;
        }
        YerelSavas _yerelKayit;
        bool _sonucBekliyor;
        float _sonucSayac;
        SonucBilgisi _bekleyenSonuc;
        bool _ornekSonuc;

        public SavasHudModeli Model => _model;
        internal KurulumMetaIcerigi EtkiMetasi => _meta;
        public SavasHudAyarlari Ayarlar => _ayarlar;
        public TemaVarligi Tema => _tema != null ? _tema.Etkin : null;
        public Camera Kamera => _kamera;
        public HudOlcekleyici Olcekleyici => _olcekleyici;
        public OyuncuKartiGorunumu OyuncuKarti => _oyuncuKarti;
        public HedefKartiGorunumu HedefKarti => _hedefKarti;
        public DalgaGorunumu Dalga => _dalga;
        public BeceriCubuguGorunumu BeceriCubugu => _beceriCubugu;
        public BilgiSatiriGorunumu BilgiSatiri => _bilgiSatiri;
        public KontrolGorunumu Kontrol => _kontrol;
        public BasUstuKatmani BasUstu => _basUstu;
        public UcanSayiKatmani Sayilar => _sayilar;
        public AnlikKart Duyuru => _duyuru;
        public AnlikKart BitisKarti => _bitisKarti;
        public AnlikKart AcilisKarti => _acilisKarti;
        public SonucPaneli Sonuc => _sonuc;
        public bool SecimBekliyor => _geriCagri != null;
        internal int SecimSurumu { get; private set; }

        public void Tanimla(SavasHudAyarlari ayarlar, TemaYoneticisi tema, HudOlcekleyici olcek)
        {
            _ayarlar = ayarlar;
            _tema = tema;
            _olcekleyici = olcek;
        }

        public void GorunumleriAta(OyuncuKartiGorunumu oyuncu, HedefKartiGorunumu hedef, DalgaGorunumu dalga, BossCubuguGorunumu boss,
            SiraSeridiGorunumu sira, SiraSeridiGorunumu parti, BeceriCubuguGorunumu beceri, BilgiSatiriGorunumu bilgi, KontrolGorunumu kontrol,
            AnlikKart vinyet, BasUstuKatmani basUstu, UcanSayiKatmani sayilar, AnlikKart duyuru, AnlikKart acilis, AnlikKart bitis,
            AnlikKart bossKarti, AnlikKart ustaVinyet, AnlikKart otoIpucu, SonucPaneli sonuc)
        {
            _oyuncuKarti = oyuncu;
            _hedefKarti = hedef;
            _dalga = dalga;
            _bossCubugu = boss;
            _siraSeridi = sira;
            _partiRayi = parti;
            _beceriCubugu = beceri;
            _bilgiSatiri = bilgi;
            _kontrol = kontrol;
            _vinyet = vinyet;
            _basUstu = basUstu;
            _sayilar = sayilar;
            _duyuru = duyuru;
            _acilisKarti = acilis;
            _bitisKarti = bitis;
            _bossKarti = bossKarti;
            _ustaVinyet = ustaVinyet;
            _otoIpucu = otoIpucu;
            _sonuc = sonuc;
        }

        public void YonetmenAta(SavasYonetmeni y) => _yonetmen = y;

        // ------------------------------------------------------------------ kurulum

        bool _kuruldu;

        void Awake() => Kur();

        /// <summary>Awake'te bir kez; edit modunda (kabul çekimi) elle çağrılır. Tekrar çağrı bir şey yapmaz.</summary>
        public void Kur()
        {
            if (_kuruldu) return;
            _kuruldu = true;
            if (_ayarlar == null)
            {
                Debug.LogError("[SavasArayuzu] SavasHudAyarlari atanmamış (Korant/Savaş HUD prefab'larını üret)");
                enabled = false;
                return;
            }

            if (Application.isPlaying) OlaySistemi.Garanti(null); // sahnede yoksa (tıklanabilir düğmeler için gerekli)
            if (_tema != null) _tema.Ayarla(_ayarlar.elenthaTemasi, _ayarlar.kragmirTemasi);
            _model.DusukCanOrani = _ayarlar.jeton.zaman.dusukCanOrani;
            if(Application.isPlaying) _okuma.Oku(PlayerPrefs.GetInt);
            SayiKaliplariniHazirla();
            foreach (var g in new HudBileseni[]
                     {
                         _oyuncuKarti, _hedefKarti, _dalga, _bossCubugu, _siraSeridi, _partiRayi, _beceriCubugu, _bilgiSatiri, _kontrol, _vinyet,
                         _duyuru, _acilisKarti, _bitisKarti, _bossKarti, _ustaVinyet, _otoIpucu, _sonuc,
                     })
                if (g != null)
                    g.Kur(this, _ayarlar);
            if (_basUstu != null)
            {
                _basUstu.Kur(this, _ayarlar);
                _basUstu.Tiklandi += HedefTiklandi;
            }

            if (_sayilar != null) _sayilar.Kur(this, _ayarlar);
            if (_beceriCubugu != null)
            {
                foreach (var y in _beceriCubugu.Yuvalar) y.Tiklandi += BeceriTiklandi;
                foreach (var i in _beceriCubugu.Iksirler) i.Tiklandi += IksirTiklandi;
                _beceriCubugu.Etkilesim(false);
            }

            if (_kontrol != null)
            {
                _kontrol.CikisTiklandi += () => cikisIstendi.Invoke();
                _kontrol.HizTiklandi += HizDegistir;
                _kontrol.BirincilTiklandi += BirincilKullan;
                _kontrol.OtomatikTiklandi += OtomatikDegistir;
                _kontrol.OtoIksirTiklandi += OtoIksirDegistir;
            }

            if (_sonuc != null) _sonuc.DugmeTiklandi += no =>
            {
                if (_ornekSonuc && (no==3 || no==-1)) _sonuc.Goster(false);
                sonucDugmesi.Invoke(no);
            };
            if (_olcekleyici != null) _olcekleyici.Degisti += OlcekDegisti;
            if (_vinyet != null) _vinyet.Ac(null, 0f);
            _otoIksir = PlayerPrefs.GetInt("dd_autopot", 1) != 0; // web PREF dd_autopot (varsayılan açık)
            HizOku();
            KontrolYaz();
        }

        IEnumerator Start()
        {
            if (_kamera == null) _kamera = Camera.main;
            if (_yonetmen != null && _hiz != 1) _yonetmen.HizAyarla(_hiz);
            if (string.IsNullOrEmpty(_ayarlar.kurulumMetaYolu)) yield break;
            var sonuc = new IndirmeSonucu();
            yield return AkisYukleyici.Indir(_ayarlar.kurulumMetaYolu, sonuc, true);
            if (!sonuc.Tamam)
            {
                Debug.LogWarning("[SavasArayuzu] içerik meta okunamadı: " + sonuc.Hata);
                yield break;
            }

            try
            {
                MetaAta(KurulumMetaIcerigi.Coz(sonuc.Metin));
            }
            catch (FormatException e)
            {
                Debug.LogWarning("[SavasArayuzu] kurulum_meta çözülemedi: " + e.Message);
            }
        }

        /// <summary>İçerik meta (Türkçe adlar, iksir sayıları, durum adları). Kabul çekimi doğrudan verir.</summary>
        public void MetaAta(KurulumMetaIcerigi meta)
        {
            _meta = meta;
            foreach (var b in _model.Birimler)
            {
                var m = _yerelKayit==null ? meta?.Birim(b.Id) : null;
                if (m != null && !string.IsNullOrEmpty(m.Ad)) b.Ad = m.Ad;
            }

            KartlariYaz(HudDegisiklik.Oyuncu | HudDegisiklik.Hedef);
            _bilgiSatiri?.EtkileriYenile();
            YuvalariMetadanKur();
        }

        public void TarafSec(Taraf taraf)
        {
            if (_tema != null) _tema.TarafSec(taraf);
        }

        void SayiKaliplariniHazirla()
        {
            var sayi = _ayarlar.jeton.Bilesen("sayi");
            if (sayi == null) return;
            foreach (var d in sayi.durumlar)
            {
                var k = _ayarlar.jeton.Kalip("sayi", SayiTurleri.KalipDurumu(d), "yazi");
                if (k == null) continue;
                var metin = k.kalip;
                if (d == "emildi")
                {
                    // hasar_kalkanli "64◈ −20" → emilen kısım "◈ −{0}"
                    int i = metin.IndexOf("{0}", StringComparison.Ordinal);
                    if (i >= 0) metin = metin.Substring(i + 3).Replace("{1}", "{0}");
                }
                else if (SayiTurleri.EzilenRenk(d) && d != "durum_iyi" && d != "durum_kotu")
                    metin = TurSimgesiniAt(metin); // ☠/🔥/✂ türe bağlı; motor arayüzü türü göndermiyor

                _sayiKaliplari[d] = new MetinKalibi(metin);
            }
        }

        /// <summary>Baştaki tür simgesini ve boşluğu atar ("☠ −{0}" → "−{0}").</summary>
        static string TurSimgesiniAt(string s)
        {
            int i = 0;
            while (i < s.Length && (char.IsSurrogate(s[i]) || char.GetUnicodeCategory(s[i]) == System.Globalization.UnicodeCategory.OtherSymbol ||
                                    s[i] == '️' || s[i] == ' '))
                i++;
            return s.Substring(i);
        }

        void OlcekDegisti()
        {
            if (_olcekleyici == null) return;
            _beceriCubugu?.Yerlesim(_olcekleyici.Dar);
            _kontrol?.BirincilYerlesimi(_olcekleyici);
            _bilgiSatiri?.Yerlesim(_olcekleyici);
            float alt=_bossCubugu!=null ? _bossCubugu.Yerlesim(_olcekleyici) : _olcekleyici.Mobil.Alan.y;
            _duyuru?.DuyuruYerlesimi(_olcekleyici,alt);
            _sonuc?.BoyutDegisti();
        }

        // ------------------------------------------------------------------ ISavasArayuzu

        internal Dikdortgen OrtakCanAlani => _bossCubugu && _bossCubugu.Gorunur
            ? _bossCubugu.KorunanAlan : default;

        int _anitId = -1;
        string _anitBaslik = "Sınır Anıtı";

        public void AnitGuncelle(Korant.Motor.AnitDurumu a)
        {
            if (_bossCubugu == null || a.Kimlik != _anitId) return;
            _anitBaslik = "Puan "+a.Biz+"–"+a.Rakip+" · Anıt payın %"+a.Pay.ToString("0.#",System.Globalization.CultureInfo.InvariantCulture).Replace('.',',');
            _bossCubugu.Evre("R "+a.Raunt+"/"+a.Toplam);
            KartlariYaz(HudDegisiklik.Can);
        }

        internal BirimGorunumu Savasci(int id) => _gorunumler.TryGetValue(id,out var g) ? g : null;

        internal bool Giriste(int id) => _gorunumler.TryGetValue(id,out var g) && g &&
            g.SimdikiAnimasyon==AnimasyonAdi.Giris;

        public void BirimEklendi(BirimGorunumu birim)
        {
            if (birim == null || birim.Sablon == null) return;
            var s = birim.Sablon;
            if (s.Taraf == 'N') _anitId = birim.Id;
            var m = _yerelKayit==null ? _meta?.Birim(birim.Id) : null;
            var b = new HudBirimi
            {
                Id = birim.Id,
                Dost = s.Taraf == 'A',
                Ad = m != null && !string.IsNullOrEmpty(m.Ad) ? m.Ad : s.Ad,
                Seviye = s.Seviye,
                Boss = s.Boss,
                YapayZeka = s.YapayZeka,
                Dalga = s.Dalga,
                Yuva = s.Yuva,
                CanMax = s.CanMax,
                MpMax = s.MpMax,
                Can = s.CanMax,
                Mp = s.MpMax,
            };
            _gorunumler[birim.Id] = birim;
            var d = _model.Ekle(b);
            if (_basUstu != null)
            {
                var g = _basUstu.Al(birim.Id);
                if (g != null)
                {
                    g.Capa = birim.CanCubuguCapasi != null ? birim.CanCubuguCapasi : birim.transform;
                    g.Seviye(b.Seviye);
                    g.Degerler(b.Can, b.CanMax, b.Mp, b.MpMax);
                }
            }

            if (b.Boss && !b.Dost && _bossKarti != null)
            {
                _bossKarti.Metin("ad", b.Ad);
                _bossKarti.Ac(null, _ayarlar.jeton.zaman.bossCikisSn);
            }

            BasUstuDurumlari();
            KartlariYaz(d | HudDegisiklik.Hedef);
            if (b.Id == _model.OyuncuId) YuvalariMetadanKur();
        }

        public void BirimKaldirildi(BirimGorunumu birim)
        {
            if (birim == null) return;
            _gorunumler.Remove(birim.Id);
            _iksirler.Remove(birim.Id);
            _basUstu?.Birak(birim.Id);
            KartlariYaz(_model.Kaldir(birim.Id));
            _bilgiSatiri?.EtkileriYenile();
        }

        public void CanDegisti(BirimGorunumu birim, double can, double canMax, double mp, double mpMax)
        {
            if (birim == null) return;
            var d = _model.CanDegisti(birim.Id, can, canMax, mp, mpMax);
            if (d == HudDegisiklik.Yok) return;
            var g = _basUstu != null ? _basUstu.Bul(birim.Id) : null;
            if (g != null) g.Degerler(can, canMax, mp, mpMax);
            if (birim.Id == _model.OyuncuId) d |= HudDegisiklik.Oyuncu;
            if (birim.Id == _model.HedefId) d |= HudDegisiklik.Hedef;
            KartlariYaz(d);
            if ((d & HudDegisiklik.Can) != 0) BasUstuDurumlari();
            if ((d & HudDegisiklik.Mana) != 0 && birim.Id == (_istek != null ? _istek.BirimId : _model.OyuncuId)) YuvalariYaz();
        }

        public void DurumlarDegisti(BirimGorunumu birim, IReadOnlyList<string> durumlar)
        {
            if (birim == null) return;
            var b = _model.Birim(birim.Id);
            if (b == null) return;
            // yeni eklenen durumlar → durum sayısı (web st good/bad; motor "durum uygulandı" olayı göndermiyor: fark ile)
            if (durumlar != null && _sayilar != null)
                for (int i = 0; i < durumlar.Count; i++)
                    if (!b.Durumlar.Contains(durumlar[i]))
                        DurumSayisi(birim, durumlar[i]);
            if (_model.DurumlarDegisti(birim.Id, durumlar) != HudDegisiklik.Yok) BasUstuDurumlari();
        }

        public void HasarSayisi(BirimGorunumu birim, int miktar, HasarSayisiTuru tur)
        {
            if (birim == null) return;
            int t = (int)tur;
            var durum = SayiTurleri.Durum(t >= 0 && t < TurAdlari.Length ? TurAdlari[t] : null, _ayarlar.renkliEzilenSayilar);
            if (_sayiKaliplari.TryGetValue(durum, out var k)) k.Yaz(_y.Sifirla(), miktar);
            else _y.Sifirla().Sayi(miktar);
            SayiGoster(birim, durum, _y);
            if (tur == HasarSayisiTuru.Hasar || tur == HasarSayisiTuru.Kritik || tur == HasarSayisiTuru.Zayiflik)
                KartlariYaz(_model.Vuruldu(birim.Id));
        }

        public void SiraDegisti(BirimGorunumu aktif)
        {
            if (aktif == null) return;
            if (_model.SiraDegisti(aktif.Id) == HudDegisiklik.Yok) return;
            if (_istek != null && _istek.BirimId != aktif.Id) SecimiKapat();
            BasUstuDurumlari();
        }

        public void BeceriSecimiIste(BeceriSecimIstegi istek, Action<OyuncuSecimi> geriCagri)
        {
            if (istek == null || geriCagri == null) return;
            if (_acilisKarti != null && _acilisKarti.Gorunur) _acilisKarti.Kapat();
            _iksirler[istek.BirimId]=(istek.CanAdet,istek.ManaAdet);
            _istek = istek;
            _geriCagri = geriCagri;
            KartlariYaz(_model.OyuncuBelirle(istek.BirimId) | HudDegisiklik.Oyuncu);
            YuvalariKur(istek);
            if (_otomatik)
            {
                Gonder(null); // Güncel oyuncuyu göster, sonra seçimi motora bırak.
                return;
            }
            if (_yerelKayit?.Kip=="live")
            {
                bool uzun=PlayerPrefs.GetInt(YerelSavas.UzunSureAnahtari,0)==1;
                _canliSaat.Ac(GercekAn,_yerelKayit.HamleSuresi(uzun));
            }
            int varsayilan = VarsayilanYuva(istek);
            YuvaSec(varsayilan);
            _beceriCubugu?.Etkilesim(true);
        }

        int _biz, _rakip;
        public void DalgaDegisti(int dalga, int toplam)
        {
            var d = _model.DalgaDegisti(dalga, toplam);
            if ((d & HudDegisiklik.Dalga) != 0 && _dalga != null)
            {
                if (dalga==0) _biz = _rakip = 0;
                if (_yerelKayit?.Kip=="banner") _dalga.Sancak(dalga, toplam, _biz, _rakip);
                else _dalga.Ayarla(dalga, toplam, _yerelKayit?.Kip=="anit");
            }
            if (dalga == 0 && _acilisKarti != null)
            {
                // Şablonun örnek bölüm ve yaratık adları canlı savaşa taşınmamalı.
                string yer = _yerelKayit?.KulKurdu == true ? "Kemikli Koru" : _yerelKayit?.SeferKarti?.Baslik;
                string hedef = _model.Hedef?.Ad;
                _acilisKarti.Metin("ust", toplam > 1 ? toplam + " dalga" : "Savaş");
                _acilisKarti.Metin("baslik", !string.IsNullOrWhiteSpace(yer) ? yer : hedef ?? "Karşılaşma");
                _acilisKarti.Metin("alt", !string.IsNullOrWhiteSpace(yer) && !string.IsNullOrWhiteSpace(hedef)
                    ? hedef : "Savaş başlıyor");
                _acilisKarti.Ac(null, _ayarlar.jeton.zaman.acilisSn, _hiz, _olcekleyici != null ? _olcekleyici.CssGen : 0f);
            }
            KartlariYaz(d);
        }

        public void Bildir(in SavasBildirimi b)
        {
            switch (b.Tur)
            {
                case SavasBildirimTuru.Ofke:
                    if (_sayiKaliplari.TryGetValue("ofke", out var k)) k.Yaz(_y.Sifirla(), (long)b.Deger);
                    SayiGoster(b.Birim, "ofke", _y);
                    break;
                case SavasBildirimTuru.Direnc:
                case SavasBildirimTuru.Sakinma:
                    _y.Sifirla();
                    if (_sayiKaliplari.TryGetValue("iska", out var ik)) ik.Yaz(_y);
                    SayiGoster(b.Birim, "iska", _y);
                    break;
                case SavasBildirimTuru.SiraAtlandi:
                    if (b.Birim != null && b.Metin != null) DurumSayisi(b.Birim, b.Metin);
                    break;
                case SavasBildirimTuru.Evre:
                    // Eski kayıtta evre cümlesi, yaratık adı yerelleştirilmeden
                    // önce oluşturulmuş olabilir. Yalnız gösterimi düzelt.
                    const string kanat = " kanatlarını açıyor!";
                    string ad = b.Birim != null ? b.Birim.Sablon?.Ad : _model.Boss?.Ad;
                    bool ejder = !string.IsNullOrEmpty(ad) && b.Metin != null &&
                        b.Metin.EndsWith(kanat, System.StringComparison.Ordinal);
                    _bossCubugu?.Evre(ejder ? "Kanat açtı" : b.Metin);
                    DuyuruGoster("boss_uyari", ejder ? ad + kanat : b.Metin);
                    break;
                case SavasBildirimTuru.SancakPuani:
                    _biz = (int)b.Deger;
                    _rakip = (int)b.Deger2;
                    _dalga?.Sancak(_model.Dalga, _model.DalgaSayisi, _biz, _rakip);
                    if (!string.IsNullOrEmpty(b.Metin)) DuyuruGoster("oyuncu", b.Metin);
                    break;
                case SavasBildirimTuru.Yoldas:
                case SavasBildirimTuru.SonKarsilik:
                case SavasBildirimTuru.SiraItme:
                case SavasBildirimTuru.AnitRaunt:
                    if (!string.IsNullOrEmpty(b.Metin))
                        DuyuruGoster(b.Birim != null && b.Birim.Sablon != null && b.Birim.Sablon.Taraf == 'B' ? "dusman" : "oyuncu", b.Metin);
                    break;
            }
        }

        public void Bitti(SavasSonucu sonuc)
        {
            SecimiKapat();
            if (sonuc == null) return;
            _bekleyenSonuc = SonucSaglayici?.Invoke(sonuc);
            _ornekSonuc = _bekleyenSonuc == null;
            // Ödülsüz sahne tekrarında tasarım örneğinin üç yıldızlı
            // seferi ve etkin olmayan iki Tekrar düğmesi görünmesin.
            if (_ornekSonuc)
                _bekleyenSonuc = new SonucBilgisi {
                    Zafer=sonuc.OyuncuKazandi, Berabere=sonuc.Kazanan=="D",
                    Yerel=true, Yildiz=0, AltYazi="Savaş kaydı · Ödül verilmez",
                    Akce=0, Deneyim="—", SehirAdi="Kapat"
                };
            string durum = _bekleyenSonuc.Berabere ? "beraberlik" : _bekleyenSonuc.Zafer ? "zafer" : "yenilgi";
            if (_bitisKarti != null && string.IsNullOrEmpty(_bekleyenSonuc.Baslik))
            {
                _bitisKarti.Ac(durum, _ayarlar.jeton.zaman.bitisSn, _hiz);
                OrnekMetinleri(_bitisKarti);
            }

            _sonucBekliyor = _sonuc != null;
            // web: sonuç paneli OYUN saatiyle 1,6 sn sonra (3x: 0,53 sn)
            _sonucSayac = _ayarlar.jeton.zaman.sonucGecikmeSn / _hiz;
        }

        void Update()
        {
            if(_canliSaat.Etkin)
            {
                long an=GercekAn;
                if(_canliSaat.Doldu(an)) Gonder(null);
                else _kontrol?.HamleSayaci(_canliSaat.Kalan(an));
            }
            if(_yerelKayit?.Oda!=null && _kontrol!=null)
                _kontrol.HamleSayaci(DonemSaati.Saniye(_yerelKayit.HamleSonu,DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()));
            if (!_sonucBekliyor) return;
            _sonucSayac -= Time.unscaledDeltaTime;
            if (_sonucSayac > 0f) return;
            _sonucBekliyor = false;
            // Sonuç açılınca bitiş yazısı saydam panelin arkasında kalmasın.
            if (_bitisKarti != null && _bitisKarti.Gorunur) _bitisKarti.Kapat();
            _sonuc.Ac(_bekleyenSonuc);
        }

        /// <summary>Durumun sabit metinleri (jeton örnekleri: "Zafer", "Düşman dize geldi", "ZAFER", düğme adları).</summary>
        public void OrnekMetinleri(HudBileseni b)
        {
            foreach (var p in b.Parcalar)
            {
                if (p == null || p.Yazi == null) continue;
                var k = _ayarlar.jeton.Kalip(GorselDurumAdlari.Anahtar(b.BilesenAdi, b.Durum, p.Parca));
                if (k?.Sabit != null) p.Yaz(k.Sabit);
            }
        }

        // ------------------------------------------------------------------ yardımcılar

        void SayiGoster(BirimGorunumu birim, string durum, KarakterYazici metin)
        {
            if (_sayilar == null || birim == null) return;
            bool renkli = _ayarlar.renkliEzilenSayilar && SayiTurleri.EzilenRenk(durum);
            var renk = durum == "efsun" ? _ayarlar.renkliEfsun : durum == "durum_iyi" ? _ayarlar.renkliDurumIyi :
                durum == "durum_kotu" ? _ayarlar.renkliDurumKotu : _ayarlar.renkliSureli;
            var capa = birim.CanCubuguCapasi != null ? birim.CanCubuguCapasi : birim.transform;
            _sayilar.Goster(capa, capa.position, durum, metin, renkli, renk);
        }

        void DurumSayisi(BirimGorunumu birim, string kod)
        {
            var (onEk,ad,iyi)=SayiTurleri.DurumMetni(_meta,kod,_okuma.RenkIsaretleri);
            _y.Sifirla().Ekle(onEk).Ekle(MetinYardimci.BuyukHarf(ad));
            SayiGoster(birim, iyi ? "durum_iyi" : "durum_kotu", _y);
        }

        void DuyuruGoster(string durum, string metin)
        {
            if (_duyuru == null) return;
            _duyuru.Metin("ust", durum=="boss_uyari" ? "Uyarı" : durum=="dusman" ? "Düşman" : "Savaş");
            _duyuru.Metin("baslik", metin);
            _duyuru.Ac(durum, _ayarlar.jeton.zaman.duyuruSn);
        }

        readonly Dictionary<string,Sprite> _kadroResimleri = new Dictionary<string,Sprite>();
        readonly List<Texture2D> _kadroDokulari = new List<Texture2D>();

        Sprite KadroResmi(int id)
        {
            if (!_gorunumler.TryGetValue(id,out var g) || !g || g.Sablon == null) return null;
            // Yerel oyuncunun kendi renkleri ve yaratık portreleri her zaman öncelikli.
            var hazir = PortreSaglayici?.Invoke(g);
            if (hazir) return hazir;
            // Yerel giriş olmadan doğrudan açılan savaşta da rakibe ait
            // özgün sefer portresini kullan. Özel sağlayıcı öncelikli kalır.
            if (g.Sablon.Taraf=='B' && !string.IsNullOrEmpty(g.Sablon.Mob))
            {
                var anahtar="mob:"+g.Sablon.Mob;
                if (_kadroResimleri.TryGetValue(anahtar,out var portre)) return portre;
                var res=Resources.Load<Texture2D>("KorantSefer/"+g.Sablon.Mob);
                if (res)
                {
                    int boy=Mathf.Min(res.width,res.height);
                    var alan=new Rect((res.width-boy)*.5f,(res.height-boy)*.5f,boy,boy);
                    portre=Sprite.Create(res,alan,new Vector2(.5f,.5f),100f,0,SpriteMeshType.FullRect);
                }
                _kadroResimleri.Add(anahtar,portre);
                return portre;
            }
            var anit = g.Sablon.Taraf == 'N';
            var sinif = g.Cozum.Sinif;
            if (!anit && (!g.Sablon.Kahraman || sinif.Adres == null)) return null;
            var ad = anit ? "sinir_aniti" : sinif.Halk+"_"+sinif.Meslek+"_"+sinif.Cins;
            if (_kadroResimleri.TryGetValue(ad,out var resim)) return resim;

            Texture2D doku = null;
            if (anit) doku = Resources.Load<Texture2D>("KorantKadro/"+ad);
            else
            {
                var kaynak = Resources.Load<TextAsset>("KorantFigur/"+ad);
                if (kaynak)
                {
                    try
                    {
                        const int boy = 216;
                        var rgba = KahramanResmi.KadroPortresi(kaynak.bytes,boy);
                        doku = new Texture2D(boy,boy,TextureFormat.RGBA32,true,false)
                            { name = ad, wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear };
                        _kadroDokulari.Add(doku);
                        doku.SetPixelData(rgba,0);
                        doku.Apply(true,true);
                    }
                    catch (Exception e) when (e is System.IO.InvalidDataException || e is System.IO.IOException)
                    {
                        Debug.LogWarning("Savaş portresi okunamadı " + ad);
                    }
                    finally { Resources.UnloadAsset(kaynak); }
                }
            }
            if (doku) resim = Sprite.Create(doku,new Rect(0,0,doku.width,doku.height),
                new Vector2(.5f,.5f),100f,0,SpriteMeshType.FullRect);
            _kadroResimleri.Add(ad,resim);
            return resim;
        }

        void OnDestroy()
        {
            foreach (var resim in _kadroResimleri.Values) if (resim) Destroy(resim);
            foreach (var doku in _kadroDokulari) if (doku) Destroy(doku);
        }

        void KartlariYaz(HudDegisiklik d)
        {
            if ((d & (HudDegisiklik.Oyuncu | HudDegisiklik.Can | HudDegisiklik.Mana)) != 0 && _oyuncuKarti != null)
            {
                var o = _model.Oyuncu;
                if (o != null)
                {
                    if ((d & HudDegisiklik.Oyuncu) != 0)
                        _oyuncuKarti.Kimlik(o.Ad, o.Seviye, KadroResmi(o.Id));
                    _oyuncuKarti.Degerler(o.Can, o.CanMax, o.Mp, o.MpMax, _model.DusukCan(o));
                }
            }

            if ((d & (HudDegisiklik.Hedef | HudDegisiklik.Can | HudDegisiklik.Birimler)) != 0 && _hedefKarti != null)
            {
                var h = _model.Hedef;
                _hedefKarti.Goster(h != null);
                if (h != null)
                {
                    if ((d & (HudDegisiklik.Hedef | HudDegisiklik.Birimler)) != 0)
                        _hedefKarti.Kimlik(h.Ad, h.Seviye, h.Boss, KadroResmi(h.Id));
                    _hedefKarti.Degerler(h.Can, h.CanMax);
                }
            }

            if (_bossCubugu != null && (d & (HudDegisiklik.Can | HudDegisiklik.Birimler | HudDegisiklik.Hedef)) != 0)
            {
                var b = _anitId>=0 ? _model.Birim(_anitId) : _model.Boss;
                _bossCubugu.Goster(b != null);
                if (b != null) _bossCubugu.Ayarla(_anitId>=0 ? _anitBaslik : b.Ad, b.Can, b.CanMax);
            }
        }

        void BasUstuDurumlari()
        {
            _bilgiSatiri?.EtkileriYenile();
            if (_basUstu == null) return;
            var et = _basUstu.Etkin;
            for (int i = 0; i < et.Count; i++)
            {
                var g = et[i];
                var b = _model.Birim(g.BirimId);
                if (b == null) continue;
                bool hedef = _hedeflenen.Contains(b.Id);
                string durum;
                if (hedef) durum = b.Dost ? "muttefik_hedef" : "dusman_hedeflenebilir";
                else if (b.Dost && b.Id == _model.AktifId) durum = "oyuncu_aktif";
                else if (b.Boss && !b.Dost) durum = "boss";
                else if (_model.DusukCan(b)) durum = "dusuk_can";
                else if (b.Durumlar.Count > 0) durum = "durumlu";
                else durum = b.Dost ? "oyuncu_aktif" : "dusman";
                g.Durum = durum;
                g.EtkileriYaz(b.Olu ? null : b.Durumlar);
                g.Hedeflenebilir(hedef,!b.Olu);
            }
        }

        // ------------------------------------------------------------------ seçim

        void YuvalariKur(BeceriSecimIstegi istek)
        {
            for (int i = 0; i < _yuvaVerisi.Length; i++)
            {
                _yuvaVerisi[i] = new BeceriYuvaVerisi { Bos = true };
                _yuvaBeceri[i] = null;
                _yuvaSecenek[i] = -1;
            }

            // yuva 0: temel saldırı (meta tur "basic"; yoksa ilk seçenek), 1-5: diğerleri sırayla, sonra kilitliler
            int temel = -1;
            for (int i = 0; i < istek.Beceriler.Count; i++)
            {
                var y = _meta?.Yetenek(istek.BirimId, istek.Beceriler[i].Id);
                if (istek.Beceriler[i].Temel || (_yerelKayit==null && y != null && y.Tur == "basic"))
                {
                    temel = i;
                    break;
                }
            }

            if (temel < 0 && istek.Beceriler.Count > 0) temel = 0;
            var sablon = _gorunumler.TryGetValue(istek.BirimId,out var gorunen) && gorunen ? gorunen.Sablon : null;
            int yuva = 0;
            for (int i = -1; i < istek.Beceriler.Count && yuva < _yuvaVerisi.Length; i++)
            {
                int no = i < 0 ? temel : i;
                if (no < 0 || (i >= 0 && i == temel)) continue;
                var s = istek.Beceriler[no];
                _yuvaVerisi[yuva] = new BeceriYuvaVerisi
                {
                    Id = s.Id,
                    Ad = _yerelKayit==null && _meta != null ? _meta.BeceriAdi(istek.BirimId, s.Id, s.Ad) :
                        BeceriMetni.GorunenAd(s.Id,s.Ad,sablon?.SilahModeli,sablon?.SilahTipi),
                    MpBedeli = (int)Math.Round(s.MpBedeli),
                    Bekleme = s.Bekleme,
                    Kullanilabilir = s.Kullanilabilir,
                    Ikon = BeceriIkonuSaglayici != null ? BeceriIkonuSaglayici(istek.BirimId, s.Id) : _ayarlar.BeceriIkonu(s.Id),
                };
                _yuvaBeceri[yuva] = s.Id;
                _yuvaSecenek[yuva] = no;
                yuva++;
            }

            var kilitli = _yerelKayit != null ? istek.Kilitli : KilitliBecerilerSaglayici?.Invoke(istek.BirimId) ?? istek.Kilitli;
            for (int i = 0; kilitli != null && i < kilitli.Count && yuva < _yuvaVerisi.Length; i++, yuva++)
                _yuvaVerisi[yuva] = new BeceriYuvaVerisi { Ad = kilitli[i].ad, Kilitli = true, KilitSeviye = kilitli[i].seviye };
            YuvalariYaz();
        }

        void YuvalariYaz()
        {
            if (_beceriCubugu == null) return;
            int birimId = _istek != null ? _istek.BirimId : _model.OyuncuId;
            if (birimId < 0) return;
            var o = _model.Birim(birimId);
            double mp = o != null ? o.Mp : 0;
            var yuvalar = _beceriCubugu.Yuvalar;
            for (int i = 0; i < yuvalar.Length && i < _yuvaVerisi.Length; i++) yuvalar[i].Ayarla(_yuvaVerisi[i], mp, i == _seciliYuva);
            foreach (var ik in _beceriCubugu.Iksirler)
            {
                int kalan=-1;
                if(_iksirler.TryGetValue(birimId,out var stok)) kalan=ik.Mana?stok.mana:stok.can;
                else if(_yerelKayit==null && _meta?.Birim(birimId) is { } m) kalan=ik.Mana?m.IksirMana:m.IksirCan;
                bool izin = _istek != null && (ik.Mana ? _istek.IksirMana : _istek.IksirCan);
                ik.Ayarla(kalan, izin);
            }

            _beceriCubugu.Secili(_seciliYuva);
            if (_istek == null) _beceriCubugu.Etkilesim(false);
        }

        /// <summary>Seçim isteği gelmeden (rakip sırası, demo kipi) çubuk oyuncunun meta becerileriyle dolar; tıklanmaz.</summary>
        void YuvalariMetadanKur()
        {
            if (_yerelKayit!=null || _istek != null || _beceriCubugu == null) return;
            var m = _meta?.Birim(_model.OyuncuId);
            if (m == null) return;
            for (int i = 0; i < _yuvaVerisi.Length; i++)
            {
                _yuvaVerisi[i] = new BeceriYuvaVerisi { Bos = true };
                _yuvaBeceri[i] = null;
                _yuvaSecenek[i] = -1;
            }

            int yuva = 0;
            for (int tur = 0; tur < 2; tur++) // önce temel ("basic"), sonra diğerleri
                for (int i = 0; i < m.Yetenekler.Count && yuva < _yuvaVerisi.Length; i++)
                {
                    var y = m.Yetenekler[i];
                    if ((y.Tur == "basic") != (tur == 0)) continue;
                    _yuvaVerisi[yuva] = new BeceriYuvaVerisi
                    {
                        Id = y.Id,
                        Ad = y.Ad,
                        MpBedeli = y.Mp,
                        Kullanilabilir = true,
                        Ikon = BeceriIkonuSaglayici != null ? BeceriIkonuSaglayici(m.Id, y.Id) : _ayarlar.BeceriIkonu(y.Id),
                    };
                    _yuvaBeceri[yuva++] = y.Id;
                }

            var kilitli = KilitliBecerilerSaglayici?.Invoke(m.Id);
            for (int i = 0; kilitli != null && i < kilitli.Count && yuva < _yuvaVerisi.Length; i++, yuva++)
                _yuvaVerisi[yuva] = new BeceriYuvaVerisi { Ad = kilitli[i].ad, Kilitli = true, KilitSeviye = kilitli[i].seviye };
            _seciliYuva = -1;
            YuvalariYaz();
            _beceriCubugu.Etkilesim(false);
        }

        int VarsayilanYuva(BeceriSecimIstegi istek)
        {
            int ilkEtkin = -1, temel = -1;
            for (int i = 0; i < _yuvaVerisi.Length; i++)
            {
                if (_yuvaSecenek[i] < 0) continue;
                var v = _yuvaVerisi[i];
                var o = _model.Birim(istek.BirimId);
                bool uygun = BeceriDurumlari.Tiklanir(BeceriDurumlari.Hesapla(v.Bos, v.Kilitli, v.Bekleme, v.MpBedeli, o != null ? o.Mp : 0, v.Kullanilabilir, false));
                if (!uygun) continue;
                if (v.Id == _sonKullanilan) return i;
                if (i == 0) temel = i;
                else if (ilkEtkin < 0) ilkEtkin = i;
            }

            return ilkEtkin >= 0 ? ilkEtkin : temel;
        }

        void YuvaSec(int yuva)
        {
            SecimSurumu++;
            _seciliYuva = yuva;
            _beceriCubugu?.Secili(yuva);
            YuvalariYaz();
            HedefleriIsaretle();
            if (_istek==null || yuva<0 || _yuvaSecenek[yuva]<0)
            {
                _kontrol?.BirincilYaz(null);
                _bilgiSatiri?.Ayarla(null,null);
                return;
            }
            var s=_istek.Beceriler[_yuvaSecenek[yuva]];
            string eylem=s.Temel ? "Saldır" : "Kullan";
            int id=_model.BirincilHedef(s.HedefTuru,Hedefler(yuva));
            _kontrol?.BirincilYaz(id>=0 ? eylem : null);
            if (_bilgiSatiri==null) return;
            var v=_yuvaVerisi[yuva];
            string ad=id>0 ? _model.Birim(id)?.Ad : null;
            bool kendi=id==_istek.BirimId && Hedefler(yuva)?.Count==1;
            _bilgiSatiri.Secim(BeceriMetni.Baslik(_model.Birim(_istek.BirimId)?.Ad,v.Ad,v.MpBedeli),
                BeceriMetni.Yonerge(s.HedefTuru,eylem,id,ad,kendi),
                BeceriAciklamasiSaglayici?.Invoke(_istek.BirimId,s.Id) ?? s.Aciklama,id);
        }

        IReadOnlyList<int> Hedefler(int yuva)
        {
            if (_istek == null || yuva < 0 || _yuvaSecenek[yuva] < 0) return null;
            int no = _yuvaSecenek[yuva];
            return no < _istek.Hedefler.Count ? _istek.Hedefler[no] : null;
        }

        void HedefleriIsaretle()
        {
            HalkalariKapat();
            var h = Hedefler(_seciliYuva);
            if (h != null && _istek.Beceriler[_yuvaSecenek[_seciliYuva]].HedefTuru!="dead")
                for (int i = 0; i < h.Count; i++)
                {
                    _hedeflenen.Add(h[i]);
                    if (_gorunumler.TryGetValue(h[i], out var g))
                    {
                        var b = _model.Birim(h[i]);
                        g.HalkaGoster(true, b != null && b.Dost ? _ayarlar.hedefHalkaDost : _ayarlar.hedefHalkaDusman);
                    }
                }

            BasUstuDurumlari();
        }

        void HalkalariKapat()
        {
            for (int i = 0; i < _hedeflenen.Count; i++)
                if (_gorunumler.TryGetValue(_hedeflenen[i], out var g))
                    g.HalkaGoster(false, Color.clear);
            _hedeflenen.Clear();
        }

        void BirincilKullan()
        {
            if (_istek==null || _geriCagri==null || _seciliYuva<0) return;
            int no=_yuvaSecenek[_seciliYuva];
            if(no<0 || no>=_istek.Beceriler.Count) return;
            var s=_istek.Beceriler[no];
            if(!s.Kullanilabilir) return;
            int id=_model.BirincilHedef(s.HedefTuru,Hedefler(_seciliYuva));
            if(id>=0) Gonder(new OyuncuSecimi(s.Id,id));
        }

        void BeceriTiklandi(int yuva)
        {
            if (_istek == null || yuva<0 || yuva>=_yuvaSecenek.Length || _yuvaSecenek[yuva]<0 ||
                !_yuvaVerisi[yuva].Kullanilabilir) return;
            if (yuva != _seciliYuva)
            {
                YuvaSec(yuva);
                return;
            }

            // seçili beceriye ikinci dokunuş: hedef gerekmiyorsa (öz / tüm / rastgele) gönder
            var h = Hedefler(yuva);
            if (h==null || h.Count<=1 || _istek.Beceriler[_yuvaSecenek[yuva]].HedefTuru=="dead")
                BirincilKullan();
        }

        void HedefTiklandi(int birimId)
        {
            if (_istek == null || _seciliYuva < 0) return;
            var h = Hedefler(_seciliYuva);
            if (h == null || !Icerir(h, birimId)) return;
            KartlariYaz(_model.HedefSecildi(birimId));
            Gonder(new OyuncuSecimi(_yuvaBeceri[_seciliYuva], birimId));
        }

        static bool Icerir(IReadOnlyList<int> l, int v)
        {
            for (int i = 0; i < l.Count; i++)
                if (l[i] == v)
                    return true;
            return false;
        }

        public void SahneyeDokunuldu(Vector2 ekranPx)
        {
            if (_istek == null || _kamera == null || _olcekleyici == null || !_kamera.pixelRect.Contains(ekranPx)) return;
            var isin=_kamera.ScreenPointToRay(ekranPx);
            var secim=new SavasDokunusu(_ayarlar.hedefDokunmaPx*_olcekleyici.Dpr);
            for(int i=0;i<_hedeflenen.Count;i++)
            {
                int id=_hedeflenen[i];
                if(!_gorunumler.TryGetValue(id,out var g) || !g || !g.isActiveAndEnabled) continue;
                var e=_kamera.WorldToScreenPoint(g.Nokta(BaglantiNoktasi.Gogus).position);
                if(e.z<_kamera.nearClipPlane || e.z>_kamera.farClipPlane) continue;
                // Boy zaten dünya ölçeğinde. Köke göre yalnız konumu ve yönü döndür.
                var ters=Quaternion.Inverse(g.transform.rotation);
                var p=ters*(isin.origin-g.transform.position);
                var v=ters*isin.direction;
                var uzaklik=SavasDokunusu.Kesisim(p.x,p.y,p.z,v.x,v.y,v.z,g.Boy);
                secim.Dene(id,uzaklik,e.x-ekranPx.x,e.y-ekranPx.y);
            }
            if(secim.Secilen>=0) HedefTiklandi(secim.Secilen);
        }

        void IksirTiklandi(bool mana)
        {
            if (_istek == null) return;
            if (!(mana ? _istek.IksirMana : _istek.IksirCan)) return;
            Gonder(OyuncuSecimi.Iksir(mana ? "mp" : "hp"));
        }

        void Gonder(OyuncuSecimi secim)
        {
            var geri = _geriCagri;
            if (geri==null) return;
            if (_canliSaat.Doldu(GercekAn)) secim=null;
            if (secim != null && !secim.BeceriId.StartsWith("@", StringComparison.Ordinal)) _sonKullanilan = secim.BeceriId;
            SecimiKapat();
            geri?.Invoke(secim);
        }

        void SecimiKapat()
        {
            if (_canliSaat.Etkin)
            {
                _canliSaat.Kapat();
                _kontrol?.HamleSayaci(-1);
            }
            _kontrol?.BirincilYaz(null);
            _istek = null;
            _geriCagri = null;
            _seciliYuva = -1;
            HalkalariKapat();
            YuvalariYaz(); // seçili vurgusu kalkar, yuvalar son içerikle kalır
            _beceriCubugu?.Etkilesim(false);
            _bilgiSatiri?.Ayarla(null, null);
            BasUstuDurumlari();
        }

        // ------------------------------------------------------------------ kontroller

        public void YerelKontrol(YerelSavas kayit)
        {
            _yerelKayit=kayit;
            _iksirler.Clear();
            _otomatik=false;
            HizOku();
            if(_yonetmen!=null) _yonetmen.HizAyarla(_hiz);
            KontrolYaz();
        }

        void HizDegistir()
        {
            if(_yerelKayit!=null && !_yerelKayit.HizSerbest) return;
            _hiz=ErisimAyarlari.SonrakiHiz(_hiz,_yavasBasla);
            PlayerPrefs.SetInt(ErisimAyarlari.HizAnahtari,_hiz<1f?1:(int)_hiz);
            if (_yonetmen != null) _yonetmen.HizAyarla(_hiz);
            KontrolYaz();
        }

        void OtomatikDegistir()
        {
            _otomatik = !_otomatik;
            KontrolYaz();
            if (_otomatik && _geriCagri != null) Gonder(null);
        }

        void OtoIksirDegistir()
        {
            _otoIksir = !_otoIksir;
            PlayerPrefs.SetInt("dd_autopot", _otoIksir ? 1 : 0);
            KontrolYaz();
        }

        void KontrolYaz()
        {
            if(_yonetmen!=null) _yonetmen.OtoIksir=_otoIksir;
            _kontrol?.Ayarla(_otomatik, _otoIksir, _hiz, _yerelKayit?.HizSerbest ?? true);
        }

        /// <summary>Kabul çekimi / dış kontrol: otomatik, oto iksir ve hız göstergesi.</summary>
        public void KontrolDurumu(bool otomatik, bool otoIksir, int hiz)
        {
            _otomatik = otomatik;
            _otoIksir = otoIksir;
            _hiz = _yerelKayit?.Hiz(hiz) ?? Mathf.Clamp(hiz, 1, 3);
            KontrolYaz();
        }

        /// <summary>Adım atlama (web'de sahneye çift dokunma yok; dış düğme bağlayabilir).</summary>
        public void AdimiAtla() => _yonetmen?.Atla();
    }
}
