using UnityEngine;
#if KORANT_CINEMACHINE
using Unity.Cinemachine;
#endif

namespace Korant.Savas.Kamera
{
    /// <summary>
    /// IKameraYonetmeni: savaş kamerası. Cinemachine 3 varsa üç sanal kamera (Genel, Odak, Zafer) + CinemachineImpulse sarsıntısı;
    /// kameralar kendi transformlarıyla sürülür (Follow/LookAt yok), konumlar saf hesaplardan gelir (KadrajHesabi, OdakHesabi,
    /// ZaferYorungesi). Geçiş süreleri web temposundandır (savas-kamera.js DUR) ve oynatma hızıyla kısalır.
    /// Cinemachine yoksa (KORANT_CINEMACHINE tanımsız) SabitKamera davranışına düşer: sabit genel çekim + sarsıntı; yalnız FOV
    /// en-boy oranına göre ayarlanır.
    /// En-boy: 20:9'dan 4:3'e her oranda iki tarafın yuvaları (birim yoksa en az dizilim kutusu) güvenli alanda kalır.
    /// </summary>
    [DefaultExecutionOrder(-100)]   // CinemachineBrain'in LateUpdate'inden önce sanal kameraları yerleştir
    [DisallowMultipleComponent]
    public sealed class KameraYonetmeni : MonoBehaviour, IKameraYonetmeni, IIkiliOdak
    {
        public enum Kip : byte { Yok, Genel, Odak, Zafer }

        [SerializeField] private Camera kamera;
        [Tooltip("Birimler, hız ve kazanan buradan okunur.")]
        [SerializeField] private SavasYonetmeni savas;
        [Header("Taban açı (SavasSahnesiKurulum ile aynı)")]
        [SerializeField] private Vector3 tabanKonum = new Vector3(-10.5f, 8.6f, -6f);
        [SerializeField] private Vector3 tabanBakis = new Vector3(0f, 1.1f, 0f);
        [Tooltip("Birim yokken de kadrajda kalacak dizilim kutusunun yarı boyu (dünya merkezinde; arka sıra x = ±(3,2 + 1,6), yan ±2).")]
        [SerializeField] private Vector3 enAzKutu = new Vector3(4.8f, 1.8f, 2.2f);
        [SerializeField] private KadrajAyari kadraj = KadrajAyari.Varsayilan;
        [SerializeField] private KameraZamanlari zamanlar = KameraZamanlari.Varsayilan;
        [SerializeField] private OdakAyari odak = OdakAyari.Varsayilan;
        [SerializeField] private OdakAyari bossOdak = OdakAyari.Boss;
        [SerializeField] private ZaferAyari zafer = ZaferAyari.Varsayilan;
#pragma warning disable CS0414 // Cinemachine yokken kullanılmaz (serileştirme düzeni iki durumda aynı kalsın)
        [Tooltip("Sarsıntı şiddeti 1 → itki büyüklüğü (m). Yalnız Cinemachine ile.")]
        [SerializeField] private float sarsintiOlcegi = 0.16f;
        [SerializeField] private float yakin = 0.3f;
        [SerializeField] private float uzak = 80f;
#pragma warning restore CS0414
#if KORANT_CINEMACHINE
        [Header("Cinemachine 3")]
        [SerializeField] private CinemachineBrain beyin;
        [SerializeField] private CinemachineCamera genelKamera;
        [SerializeField] private CinemachineCamera odakKamera;
        [SerializeField] private CinemachineCamera zaferKamera;
        [SerializeField] private CinemachineImpulseSource darbe;
#endif
        [Header("Cinemachine yoksa")]
        [SerializeField] private SabitKamera yedek;

        const int OnPlan = 20, ArkaPlan = 10;

        Kip _kip;
        BirimGorunumu _odak, _hedef;
        float _enBoy = -1f;
        bool _genelHazir;
        KadrajSonucu _genel;
        Vek3[] _noktalar = new Vek3[256];
        float _zaferT;
        Vek3 _zaferMerkez, _zaferOfset;
        readonly SarsintiBirlestirici _sarsinti = new SarsintiBirlestirici();

        public Kip SimdikiKip => _kip;
        public KadrajSonucu GenelKadraj => _genel;
        public bool CinemachineVar
        {
            get
            {
#if KORANT_CINEMACHINE
                return true;
#else
                return false;
#endif
            }
        }

        /// <summary>Kurulum (editör menüsü) için.</summary>
        public void Ayarla(Camera kam, SavasYonetmeni yonetmen, SabitKamera sabit)
        {
            kamera = kam;
            savas = yonetmen;
            yedek = sabit;
            if (kam != null)
            {
                // Bakış: kameranın ileri ışınının göğüs yüksekliğindeki (y = 1,1) düzlemi kestiği nokta
                var p = kam.transform.position;
                var f = kam.transform.forward;
                tabanKonum = p;
                tabanBakis = f.y < -0.01f ? p + f * ((1.1f - p.y) / f.y) : p + f * 12f;
            }
        }

        bool _takip=true, _sarsilsin=true;
        void Awake()
        {
            var ayar=new Korant.Motor.ErisimAyarlari(PlayerPrefs.GetInt);
            _takip=ayar.TakipEtkin;
            _sarsilsin=ayar.SarsintiEtkin;
            if (kamera == null) kamera = Camera.main;
            if (savas == null) savas = FindFirstObjectByType<SavasYonetmeni>();
#if KORANT_CINEMACHINE
            DuzenKur();
            if (yedek != null) yedek.enabled = false;   // kamerayı beyin sürer; SabitKamera'nın sarsıntısı çakışmasın
#else
            if (yedek == null && kamera != null) yedek = kamera.GetComponent<SabitKamera>();
#endif
        }

        void Start() => Genel();

        // ---------------- IKameraYonetmeni ----------------

        public void Genel()
        {
            GenelHesapla();
            float sure = _kip == Kip.Yok || _kip == Kip.Zafer ? zamanlar.acilis : zamanlar.genel;
            Gec(Kip.Genel, sure);
#if !KORANT_CINEMACHINE
            if (yedek != null) yedek.Genel();
#endif
        }

        public void Odakla(BirimGorunumu birim) => Odakla(birim, null);

        public void Odakla(BirimGorunumu birim, BirimGorunumu hedef)
        {
            if (!_takip) return;
            if (birim == null || !birim.Sahnede)
            {
                Genel();
                return;
            }
            if (!_genelHazir) GenelHesapla();
            _odak = birim;
            _hedef = hedef != birim && hedef != null && hedef.Sahnede ? hedef : null;
            bool boss = birim.Sablon != null && (birim.Sablon.Boss || birim.Sablon.Kaptan);
            Gec(Kip.Odak, boss ? zamanlar.bossOdak : zamanlar.odak);
#if !KORANT_CINEMACHINE
            if (yedek != null) yedek.Odakla(birim);
#endif
        }

        public void Sarsinti(float siddet)
        {
            if (!_sarsilsin) return;
            float g = _sarsinti.Ekle(siddet, Time.unscaledTime);
            if (g <= 0f) return;
#if KORANT_CINEMACHINE
            if (darbe != null)
            {
                var v = new Vector3(Random.Range(-0.35f, 0.35f), -1f, 0f).normalized;
                darbe.GenerateImpulseWithVelocity(v * (g * sarsintiOlcegi));
            }
#else
            if (yedek != null) yedek.Sarsinti(g);
#endif
        }

        public void Zafer()
        {
            if (!_takip) return;
            if (!_genelHazir) GenelHesapla();
            _zaferT = 0f;
            _zaferMerkez = KazananMerkezi();
            _zaferOfset = _genel.Konum - _genel.Bakis;
            Gec(Kip.Zafer, zamanlar.zafer);
#if !KORANT_CINEMACHINE
            if (yedek != null) yedek.Zafer();
#endif
        }

        // ---------------- Hesap ----------------

        float Hiz => savas != null ? savas.Hiz : 1f;

        float EnBoy => kamera != null && kamera.aspect > 0.01f ? kamera.aspect : Screen.height > 0 ? (float)Screen.width / Screen.height : 16f / 9f;

        static Vek3 V(Vector3 v) => new Vek3(v.x, v.y, v.z);
        static Vector3 U(Vek3 v) => new Vector3(v.X, v.Y, v.Z);

        /// <summary>Genel kadrajı yeniden kurar (yuvalar + en az kutu, şimdiki en-boy).</summary>
        public void GenelHesapla()
        {
            _enBoy = EnBoy;
            int n = 0;
            _birimSayisi = savas?.Birimler.Count ?? 0;
            _ustSerit = false;
            _takimNoktalari = 0;
            int sol=0, sag=0;
            if (savas != null)
            {
                var b = savas.Birimler;
                for (int i = 0; i < b.Count && n + 4 <= _noktalar.Length; i++)
                {
                    var u = b[i];
                    if (u == null || !u.Sahnede) continue;
                    var yuva=V(u.YuvaKonumu);
                    n += KadrajNoktalari.BirimEkle(_noktalar, n, yuva, u.Boy, 0.45f);
                    if (u.Taraf=='N' || (u.Taraf=='B' && u.Sablon!=null && u.Sablon.Boss)) _ustSerit=true;
                    if (u.Taraf!='N')
                    {
                        if (u.Taraf=='A') sol++;
                        if (u.Taraf=='B') sag++;
                        // Yakın çekimde ön sıranın beli ve arka sıranın başı
                        // sabit HUD alanlarının içinde kaybolmasın.
                        _takimNoktalari+=KadrajNoktalari.BirimEkle(_takim,_takimNoktalari,
                            yuva+Vek3.Yukari*(.32f*u.Boy),.65f*u.Boy,.28f);
                    }
                }
            }
            if(!_ustSerit && (sol<3 || sag<3)) _takimNoktalari=0;
            // Dolu sahnede asgari stüdyo kutusu boş arka sıraları kadraja taşımasın.
            if (n == 0)
            {
                for (int x=-1;x<=1;x+=2)
                for (int z=-1;z<=1;z+=2)
                for (int y=0;y<=1;y++)
                    _noktalar[n++]=new Vek3(x*enAzKutu.x,y*enAzKutu.y,z*enAzKutu.z);
            }
            var aci = kadraj;
            aci.altPay = Mathf.Max(aci.altPay,.29f);
            aci.ustPay = Mathf.Max(aci.ustPay,_ustSerit ? .285f : .155f);
            aci.fovEnAz = Mathf.Min(aci.fovEnAz,17f);
            // Genel çekimde küçük grup da takımın arkasından görülür.
            var yon = tabanKonum - tabanBakis;
            var goz = tabanBakis + new Vector3(yon.x,yon.y*.84f,yon.z);
            _genel = KadrajHesabi.Savas(V(goz),V(tabanBakis),_enBoy,_noktalar,n,aci);
            _genelHazir = true;
        }

        Vek3 KazananMerkezi()
        {
            string k = savas != null && savas.Durum != null ? savas.Durum.Kazanan : null;
            char taraf = !string.IsNullOrEmpty(k) && k.Length == 1 && (k[0] == 'A' || k[0] == 'B') ? k[0] : '\0';
            float x = 0f, y = 0f, z = 0f;
            int n = 0;
            if (savas != null)
            {
                var b = savas.Birimler;
                for (int gecis = 0; gecis < 2 && n == 0; gecis++)
                    for (int i = 0; i < b.Count; i++)
                    {
                        var u = b[i];
                        if (u == null || !u.Sahnede) continue;
                        if (gecis == 0 && (taraf == '\0' || u.Taraf != taraf)) continue;
                        var p = u.transform.position;
                        x += p.x;
                        y += p.y;
                        z += p.z;
                        n++;
                    }
            }
            if (n == 0) return new Vek3(_genel.Bakis.X, 0f, _genel.Bakis.Z);
            return new Vek3(x / n, y / n, z / n);
        }

        void Gec(Kip kip, float sure)
        {
            _kip = kip;
            if (kip != Kip.Odak) { _odak = null; _hedef = null; }
            float gercek = KameraZamanlari.Olcekle(sure, Hiz, zamanlar.enAz);
#if KORANT_CINEMACHINE
            if (beyin != null) beyin.DefaultBlend = new CinemachineBlendDefinition(CinemachineBlendDefinition.Styles.EaseInOut, gercek);
            Yerlestir();
            Oncelik(genelKamera, kip == Kip.Genel);
            Oncelik(odakKamera, kip == Kip.Odak);
            Oncelik(zaferKamera, kip == Kip.Zafer);
#else
            _ = gercek;
            Yerlestir();
#endif
        }

        int _birimSayisi;
        int _takimNoktalari;
        bool _ustSerit;
        readonly Vek3[] _takim = new Vek3[128];

        void LateUpdate()
        {
            if (_kip == Kip.Yok) return;
            if (Mathf.Abs(EnBoy - _enBoy) > 0.001f || (savas != null && _birimSayisi != savas.Birimler.Count)) GenelHesapla();   // döndürme / pencere boyu
            if (_kip == Kip.Zafer) _zaferT += Time.deltaTime;
            if (_kip == Kip.Odak && (_odak == null || !_odak.Sahnede ||
                (!ReferenceEquals(_hedef, null) && (_hedef == null || !_hedef.Sahnede))))
            {
                Genel(); // Sanal kamera öncelikleri de geri dönmeli.
                return;
            }
            Yerlestir();
        }

        void Yerlestir()
        {
            if (!_genelHazir) return;
#if KORANT_CINEMACHINE
            Koy(genelKamera, _genel.Konum, _genel.Bakis, _genel.Fov);
            if (_kip == Kip.Odak && _odak != null)
            {
                var a = _odak.Sablon != null && (_odak.Sablon.Boss || _odak.Sablon.Kaptan) ? bossOdak : odak;
                int taraf = _odak.Taraf == 'A' ? -1 : _odak.Taraf == 'B' ? 1 : 0;
                if (_hedef != null)
                {
                    var cift = OdakHesabi.Ikili(_genel, _enBoy, kadraj, a, taraf,
                        V(_odak.transform.position), _odak.Boy, V(_hedef.transform.position), _hedef.Boy, _noktalar);
                    OdakKoy(cift.Konum,cift.Bakis);
                }
                else
                {
                    OdakHesabi.Hesapla(_genel.Konum, _genel.Bakis, V(_odak.Nokta(BaglantiNoktasi.Gogus).position), taraf, a, out var k, out var b);
                    OdakKoy(k,b);
                }
            }
            if (_kip == Kip.Zafer)
            {
                ZaferYorungesi.Hesapla(_zaferMerkez, _zaferOfset, _zaferT, zafer, out var k, out var b);
                Koy(zaferKamera, k, b, _genel.Fov);
            }
#else
            // SabitKamera davranışı: konum sabit, yalnız FOV en-boya göre (FOV tavanı yetmezse geniş açı)
            if (kamera != null)
            {
                kamera.transform.SetPositionAndRotation(U(_genel.Konum),Quaternion.LookRotation(U(_genel.Bakis-_genel.Konum)));
                kamera.fieldOfView = _genel.Fov;
            }
#endif
        }

#if KORANT_CINEMACHINE
        void OdakKoy(Vek3 konum,Vek3 bakis)
        {
            if (_takimNoktalari>0)
            {
                var alan=kadraj;
                alan.fovEnAz=alan.fovEnCok=_genel.Fov;
                alan.ustPay=Mathf.Max(alan.ustPay,_ustSerit ? .285f : .165f);
                alan.altPay=Mathf.Max(alan.altPay,.214f);
                alan.yanOrtala=true;
                var k=KadrajHesabi.Savas(konum,bakis,_enBoy,_takim,_takimNoktalari,alan);
                konum=k.Konum;
                bakis=k.Bakis;
            }
            Koy(odakKamera,konum,bakis,_genel.Fov);
        }

        static void Koy(CinemachineCamera c, Vek3 konum, Vek3 bakis, float fov)
        {
            if (c == null) return;
            var p = U(konum);
            var d = U(bakis) - p;
            c.transform.SetPositionAndRotation(p, d.sqrMagnitude > 1e-6f ? Quaternion.LookRotation(d, Vector3.up) : c.transform.rotation);
            c.Lens.FieldOfView = fov;
        }

        static void Oncelik(CinemachineCamera c, bool on)
        {
            if (c == null) return;
            c.Priority = on ? OnPlan : ArkaPlan;
            if (on) c.Prioritize();
        }

        /// <summary>
        /// Beyin, üç sanal kamera ve itki kaynağı/dinleyicileri eksikse kurar (editör menüsü de çağırır; varsa dokunmaz,
        /// yalnız alanları tamamlar). Kameralar bu nesnenin çocuklarıdır.
        /// </summary>
        public void DuzenKur()
        {
            if (kamera == null) kamera = Camera.main;
            if (kamera != null)
            {
                if (beyin == null) beyin = kamera.GetComponent<CinemachineBrain>();
                if (beyin == null) beyin = kamera.gameObject.AddComponent<CinemachineBrain>();
                beyin.UpdateMethod = CinemachineBrain.UpdateMethods.LateUpdate;
                beyin.BlendUpdateMethod = CinemachineBrain.BrainUpdateMethods.LateUpdate;
                beyin.IgnoreTimeScale = false;
                beyin.DefaultBlend = new CinemachineBlendDefinition(CinemachineBlendDefinition.Styles.EaseInOut, zamanlar.acilis);
            }
            genelKamera = SanalKamera(genelKamera, "CM Genel", OnPlan);
            odakKamera = SanalKamera(odakKamera, "CM Odak", ArkaPlan);
            zaferKamera = SanalKamera(zaferKamera, "CM Zafer", ArkaPlan);
            if (darbe == null) darbe = GetComponent<CinemachineImpulseSource>();
            if (darbe == null) darbe = gameObject.AddComponent<CinemachineImpulseSource>();
            var d = darbe.ImpulseDefinition ?? (darbe.ImpulseDefinition = new CinemachineImpulseDefinition());
            d.ImpulseChannel = 1;
            d.ImpulseShape = CinemachineImpulseDefinition.ImpulseShapes.Bump;
            d.ImpulseType = CinemachineImpulseDefinition.ImpulseTypes.Uniform;
            d.ImpulseDuration = 0.25f;
            d.DissipationRate = 0.25f;
            d.DissipationDistance = 100f;
            d.PropagationSpeed = 343f;
            if (d.CustomImpulseShape == null) d.CustomImpulseShape = new AnimationCurve();
            darbe.DefaultVelocity = Vector3.down;
            if (!_genelHazir) GenelHesapla();
            Koy(genelKamera, _genel.Konum, _genel.Bakis, _genel.Fov);
            Koy(odakKamera, _genel.Konum, _genel.Bakis, _genel.Fov);
            Koy(zaferKamera, _genel.Konum, _genel.Bakis, _genel.Fov);
        }

        CinemachineCamera SanalKamera(CinemachineCamera c, string ad, int oncelik)
        {
            if (c == null)
            {
                var t = transform.Find(ad);
                if (t != null) c = t.GetComponent<CinemachineCamera>();
            }
            if (c == null)
            {
                var go = new GameObject(ad);
                go.transform.SetParent(transform, false);
                c = go.AddComponent<CinemachineCamera>();
            }
            c.Priority = oncelik;
            var l = c.Lens;
            l.NearClipPlane = yakin;
            l.FarClipPlane = uzak;
            l.FieldOfView = kamera != null ? kamera.fieldOfView : 40f;
            c.Lens = l;
            var dinleyici = c.GetComponent<CinemachineImpulseListener>();
            if (dinleyici == null) dinleyici = c.gameObject.AddComponent<CinemachineImpulseListener>();
            // Reset() yalnız editörde çağrılır; alanlar açıkça verilir
            dinleyici.ApplyAfter = CinemachineCore.Stage.Noise;
            dinleyici.ChannelMask = 1;
            dinleyici.Gain = 1f;
            dinleyici.Use2DDistance = false;
            dinleyici.UseCameraSpace = true;
            dinleyici.SignalCombinationMode = CinemachineImpulseListener.SignalCombinationModes.Additive;
            var r = dinleyici.ReactionSettings;
            r.AmplitudeGain = 1f;
            r.FrequencyGain = 1f;
            r.Duration = 1f;
            dinleyici.ReactionSettings = r;
            return c;
        }
#endif
    }
}
