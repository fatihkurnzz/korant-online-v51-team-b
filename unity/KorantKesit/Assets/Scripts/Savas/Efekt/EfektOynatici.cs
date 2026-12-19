using System;
using UnityEngine;
using UnityEngine.Rendering;

namespace Korant.Savas.Efekt
{
    /// <summary>
    /// IEfektOynatici: havuzlu efekt oynatıcı. Her EfektTanimi için Awake'te ısıtılmış örnek havuzu kurulur (savaşta Instantiate yok);
    /// her örnek katman başına bir ParticleSystem taşır: şerit (Texture Sheet Animation flipbook), parçacık (biçime göre modüller),
    /// mermi başı + izi. Malzemeler paylaşılır; renk MaterialPropertyBlock (_BaseColor) ile verilir. Süreler çizelge saniyesidir:
    /// saat Time.deltaTime × hız ile ilerler, parçacık sistemleri simulationSpeed = hız ile oynar.
    /// Bütçe: kademeye göre aynı anda en çok N efekt (aşınca en eskisi erken biter); parçacık sayısı ve ışık sayısı da kademeyle değişir.
    /// Kademe QualitySettings'ten izlenir (KaliteYonetici Assembly-CSharp'ta olduğu için doğrudan bağlanamaz; adlar aynıdır).
    /// </summary>
    [DisallowMultipleComponent]
    public sealed class EfektOynatici : MonoBehaviour, IEfektOynatici, IOkUcusBilgisi
    {
        public const string BossGirisi = "giris.boss";
        /// <summary>Çekirdeğin varsayılan SavasZamanlamasi.EnUzunMermi'si; dönen süre bunu aşmaz.</summary>
        const float EnUzunMermi = 1.2f;

        [SerializeField] private EfektKatalogu katalog;
        [Tooltip("Tanımdaki sarsıntılar için (meteor, tepinme, boss girişi, patlatma). IKameraYonetmeni olmalı.")]
        [SerializeField] private MonoBehaviour kameraKancasi;
        [Tooltip("Savaş ortası (zafer gibi birimsiz efektler). Boşsa bu nesne.")]
        [SerializeField] private Transform merkez;
        [Tooltip("QualitySettings seviyesini izle (Dusuk/Orta/Yuksek).")]
        [SerializeField] private bool kademeyiIzle = true;
        [SerializeField] private EfektKademesi sabitKademe = EfektKademesi.Yuksek;
        [Tooltip("Katalogda olmayan anahtarı bir kez uyar.")]
        [SerializeField] private bool eksikleriUyar = true;

        const int TozGrubu = 4;

        static bool SadeToz(EfektTanimi t) =>
            !t.MermiVar && !t.isik.etkin && t.sarsinti<=0f && (t.seritler?.Length??0)==0 &&
            t.parcaciklar?.Length==1 && t.parcaciklar[0].bicim==ParcacikBicimi.Toz &&
            t.parcaciklar[0].gecikme<=0f;

        sealed class Havuz
        {
            public EfektTanimi T;
            public int[] Ornekler;
            public int[] SeritNo;
            public float Sure;
        }

        sealed class Ornek
        {
            public int Kimlik, Havuz;
            public int TozKaresi, TozAdedi;
            public long Sira;
            public GameObject Kok;
            public ParticleSystem[] Serit;
            public ParticleSystemRenderer[] SeritR;
            public ParticleSystem[] Parcacik;
            public ParticleSystemRenderer[] ParcacikR;
            public Transform MermiTr;
            public YayDonanimi Yay;
            public ParticleSystem MermiBas, MermiIz;
            public ParticleSystemRenderer MermiBasR, MermiIzR;
            public bool[] SeritOldu, ParcacikOldu;
            public bool IsikOldu, SarsintiOldu, Etkin, Ucuyor, IzAcik;
            public float T, Bitis, Varis, Siddet;
            public BirimGorunumu Kaynak, Hedef;
            public BaglantiNoktasi Cagri;
            public Vector3 KaynakKok, HedefKok, MermiBaslangic;
            public float KaynakBoy, HedefBoy;
            public bool RenkVar;
            public Color Renk;
        }

        EfektCozumTablosu _tablo;
        EfektGirdisi[] _girdiler;
        Havuz[] _havuzlar;
        Ornek[] _ornekler;
        int[] _etkin;
        int _etkinSayisi;
        EfektButcesi _butce;
        IKameraYonetmeni _kamera;
        MaterialPropertyBlock _mpb;
        Light[] _isiklar;
        float[] _isikKalan, _isikSure, _isikYogunluk;
        int[] _isikSahibi;
        string[] _seviyeAdlari;
        int _sonSeviye = int.MinValue;
        EfektKademesi _kademe;
        KademeAyari _ayar;
        float _hiz = 1f;
        long _sira;
        bool _hazir;

        public EfektKatalogu Katalog => katalog;
        public EfektKademesi Kademe => _kademe;
        public int EtkinEfekt => _butce?.Etkin ?? 0;
        public int OrnekSayisi => _ornekler?.Length ?? 0;
        public int ErkenBitirilen { get; private set; }
        public int EksikAnahtarSayisi => _tablo?.EksikAnahtarSayisi ?? 0;
        public int VarsayilanaDusmeSayisi => _tablo?.VarsayilanaDusmeSayisi ?? 0;
        public float Hiz => _hiz;

        /// <summary>Kurulum (editör menüsü) için.</summary>
        public void Ayarla(EfektKatalogu k, MonoBehaviour kamera, Transform orta)
        {
            katalog = k;
            kameraKancasi = kamera;
            merkez = orta;
        }

        Korant.Motor.ErisimAyarlari _erisim;

        void Awake()
        {
            _erisim = new Korant.Motor.ErisimAyarlari(PlayerPrefs.GetInt);
            _mpb = new MaterialPropertyBlock();
            _kamera = kameraKancasi as IKameraYonetmeni;
            if (kameraKancasi != null && _kamera == null)
                Debug.LogError($"EfektOynatici: kameraKancasi ({kameraKancasi.GetType().Name}) IKameraYonetmeni değil.", this);
            _seviyeAdlari = QualitySettings.names;
            KademeSec(true);
            if (katalog == null)
            {
                Debug.LogError("EfektOynatici: katalog atanmamış. 'Korant/Savaş efekt katalogunu üret' ve 'Korant/Savaş sahnesine efekt ve kamerayı ekle' menülerini çalıştırın. Efektler oynamayacak.", this);
                return;
            }
            _tablo = katalog.TabloKur(out _girdiler);
            if (eksikleriUyar) _tablo.EksikUyarisi = EksikUyar;
            Isit();
            _hazir = true;
        }

        void EksikUyar(string anahtar, CozumKaynagi kaynak, string tur)
        {
            string ne = kaynak == CozumKaynagi.TurVarsayilani ? $"'{tur}' türünün varsayılanı oynuyor"
                : kaynak == CozumKaynagi.GenelVarsayilan ? "genel varsayılan oynuyor" : "hiçbir şey oynamıyor (genel varsayılan yok)";
            Debug.LogWarning($"EfektOynatici: '{anahtar}' katalogda yok; {ne}. (Bu anahtar için bir kez uyarılır; efekt_eslemesi.mjs'i güncelleyin.)", this);
        }

        // ---------------- Isıtma ----------------

        void Isit()
        {
            var tanimlar = katalog.tanimlar ?? Array.Empty<EfektTanimi>();
            _havuzlar = new Havuz[tanimlar.Length];
            int butce = Math.Max(1, _ayar.eszamanliEfekt);
            int toplam = 0;
            for (int i = 0; i < tanimlar.Length; i++)
            {
                var t = tanimlar[i];
                var h = new Havuz { T = t };
                _havuzlar[i] = h;
                if (t == null) { h.Ornekler = Array.Empty<int>(); continue; }
                h.SeritNo = new int[t.seritler?.Length ?? 0];
                for (int s = 0; s < h.SeritNo.Length; s++) h.SeritNo[s] = katalog.SeritBul(t.seritler[s].serit);
                h.Sure = Math.Max(0.05f, t.sure);
                h.Ornekler = new int[HavuzBoyutu.Hesapla(t.eszamanli, butce)];
                toplam += h.Ornekler.Length;
            }
            _ornekler = new Ornek[toplam];
            _etkin = new int[toplam];
            _butce = new EfektButcesi(Math.Max(1, toplam), _ayar.eszamanliEfekt);
            var kok = new GameObject("EfektHavuzu").transform;
            kok.SetParent(transform, false);
            int id = 0;
            for (int i = 0; i < _havuzlar.Length; i++)
            {
                var h = _havuzlar[i];
                for (int k = 0; k < h.Ornekler.Length; k++)
                {
                    _ornekler[id] = OrnekKur(h, i, id, kok);
                    h.Ornekler[k] = id++;
                }
            }
            int enCokIsik = 0;
            for (int k = 0; k < 3; k++) enCokIsik = Math.Max(enCokIsik, katalog.Kademe((EfektKademesi)k).isikSayisi);
            enCokIsik = Mathf.Clamp(enCokIsik, 0, 4);
            _isiklar = new Light[enCokIsik];
            _isikKalan = new float[enCokIsik];
            _isikSure = new float[enCokIsik];
            _isikYogunluk = new float[enCokIsik];
            _isikSahibi = new int[enCokIsik];
            for (int i = 0; i < enCokIsik; i++)
            {
                var go = new GameObject("EfektIsigi" + i);
                go.SetActive(false);
                go.transform.SetParent(kok, false);
                var l = go.AddComponent<Light>();
                l.type = LightType.Point;
                l.shadows = LightShadows.None;
                l.renderMode = LightRenderMode.Auto;
                _isiklar[i] = l;
                _isikSahibi[i] = -1;
            }
        }

        Ornek OrnekKur(Havuz h, int havuzNo, int id, Transform kok)
        {
            var t = h.T;
            var go = new GameObject(t.name + "_" + id);
            go.SetActive(false);
            go.transform.SetParent(kok, false);
            var o = new Ornek { Kimlik = id, Havuz = havuzNo, Kok = go };
            int ns = t.seritler?.Length ?? 0, np = t.parcaciklar?.Length ?? 0;
            o.Serit = new ParticleSystem[ns];
            o.SeritR = new ParticleSystemRenderer[ns];
            o.SeritOldu = new bool[ns];
            for (int i = 0; i < ns; i++)
            {
                var k = t.seritler[i];
                int sn = h.SeritNo[i];
                SeritKaydi sk = sn >= 0 ? katalog.seritler[sn] : null;
                if (sk == null) Debug.LogWarning($"EfektOynatici: '{t.name}' tanımındaki şerit '{k.serit}' katalogda yok.", this);
                o.Serit[i] = SistemKur(go.transform, "serit_" + k.serit, sk != null ? sk.malzeme : katalog.parcacikMalzemesi, false, out o.SeritR[i]);
                SeritAyarla(o.Serit[i], k, sk);
            }
            o.Parcacik = new ParticleSystem[np];
            o.ParcacikR = new ParticleSystemRenderer[np];
            o.ParcacikOldu = new bool[np];
            for (int i = 0; i < np; i++)
            {
                var k = t.parcaciklar[i];
                bool duman = k.bicim == ParcacikBicimi.Toz;
                o.Parcacik[i] = SistemKur(go.transform, "parcacik_" + k.bicim, duman ? katalog.dumanMalzemesi : katalog.parcacikMalzemesi, false, out o.ParcacikR[i]);
                ParcacikAyarla(o.Parcacik[i], o.ParcacikR[i], k);
                if (SadeToz(t))
                {
                    var ana = o.Parcacik[i].main;
                    ana.maxParticles = HavuzBoyutu.ParcacikTavani(k.sayi, 1.5f, TozGrubu);
                }
            }
            if (t.MermiVar)
            {
                var m = t.mermi;
                o.MermiTr = new GameObject("mermi").transform;
                o.MermiTr.SetParent(go.transform, false);
                int sn = katalog.SeritBul(m.serit);
                SeritKaydi sk = sn >= 0 ? katalog.seritler[sn] : null;
                o.MermiBas = SistemKur(o.MermiTr, "bas", sk != null ? sk.malzeme : katalog.parcacikMalzemesi, true, out o.MermiBasR);
                var main = o.MermiBas.main;
                main.startLifetime = 4f;
                main.maxParticles = 1;
                if (sk != null) SeritDokusu(o.MermiBas, sk, true);
                if (m.iz > 0f)
                {
                    o.MermiIz = SistemKur(o.MermiTr, "iz", katalog.parcacikMalzemesi, false, out o.MermiIzR);
                    var im = o.MermiIz.main;
                    im.startLifetime = new ParticleSystem.MinMaxCurve(0.18f, 0.3f);
                    im.startSize = new ParticleSystem.MinMaxCurve(m.boyut * 0.35f, m.boyut * 0.6f);
                    im.maxParticles = Mathf.Clamp(Mathf.CeilToInt(m.iz * 12f), 16, 600);
                    var em = o.MermiIz.emission;
                    em.rateOverTime = 0f;
                    em.rateOverDistance = m.iz;
                    em.enabled = false;
                    Solma(o.MermiIz, 0f, false);
                    var so = o.MermiIz.sizeOverLifetime;
                    so.enabled = true;
                    so.size = new ParticleSystem.MinMaxCurve(1f, AnimationCurve.Linear(0f, 1f, 1f, 0.2f));
                }
            }
            return o;
        }

        ParticleSystem SistemKur(Transform ust, string ad, Material m, bool yerel, out ParticleSystemRenderer r)
        {
            var go = new GameObject(ad);
            go.transform.SetParent(ust, false);
            var ps = go.AddComponent<ParticleSystem>();
            r = go.GetComponent<ParticleSystemRenderer>();
            ps.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            var main = ps.main;
            main.playOnAwake = true;     // örnek etkinleşince oynar; yayım kapalı, parçacıklar Emit ile gelir
            main.loop = true;
            main.duration = 1f;
            main.simulationSpace = yerel ? ParticleSystemSimulationSpace.Local : ParticleSystemSimulationSpace.World;
            main.scalingMode = ParticleSystemScalingMode.Hierarchy;
            main.startSpeed = 0f;
            main.startSize = 0.1f;
            main.startLifetime = 0.5f;
            main.startColor = Color.white;
            main.startRotation = 0f;
            main.gravityModifier = 0f;
            main.maxParticles = 1;
            main.cullingMode = ParticleSystemCullingMode.AlwaysSimulate;
            main.stopAction = ParticleSystemStopAction.None;
            var em = ps.emission;
            em.enabled = false;
            em.rateOverTime = 0f;
            var sh = ps.shape;
            sh.enabled = false;
            r.renderMode = ParticleSystemRenderMode.Billboard;
            r.alignment = ParticleSystemRenderSpace.View;
            r.sharedMaterial = m;
            r.maxParticleSize = 4f;
            r.minParticleSize = 0f;
            r.shadowCastingMode = ShadowCastingMode.Off;
            r.receiveShadows = false;
            r.lightProbeUsage = LightProbeUsage.Off;
            r.reflectionProbeUsage = ReflectionProbeUsage.Off;
            r.sortMode = ParticleSystemSortMode.None;
            return ps;
        }

        static void SeritDokusu(ParticleSystem ps, SeritKaydi sk, bool dongu)
        {
            var tsa = ps.textureSheetAnimation;
            tsa.enabled = true;
            tsa.mode = ParticleSystemAnimationMode.Grid;
            tsa.numTilesX = Math.Max(1, sk.kare);
            tsa.numTilesY = 1;
            tsa.animation = ParticleSystemAnimationType.WholeSheet;
            tsa.timeMode = dongu ? ParticleSystemAnimationTimeMode.FPS : ParticleSystemAnimationTimeMode.Lifetime;
            if (dongu) tsa.fps = sk.kare / Math.Max(0.05f, sk.sure);
            tsa.frameOverTime = new ParticleSystem.MinMaxCurve(1f, AnimationCurve.Linear(0f, 0f, 1f, 1f));
            tsa.startFrame = 0f;
            tsa.cycleCount = 1;
        }

        static void SeritAyarla(ParticleSystem ps, SeritKatmani k, SeritKaydi sk)
        {
            float tek = sk != null ? Math.Max(0.05f, sk.sure) : 0.6f;
            float omur = k.dongu && k.donguSuresi > 0f ? k.donguSuresi : tek;
            var main = ps.main;
            main.startLifetime = omur;
            main.maxParticles = 2;
            if (sk != null)
            {
                SeritDokusu(ps, sk, false);
                var tsa = ps.textureSheetAnimation;
                tsa.cycleCount = k.dongu ? Math.Max(1, Mathf.RoundToInt(omur / tek)) : 1;
            }
            Solma(ps, 0.85f, false);
        }

        static void Solma(ParticleSystem ps, float tutma, bool girisli)
        {
            var col = ps.colorOverLifetime;
            col.enabled = true;
            var g = new Gradient();
            g.SetKeys(
                new[] { new GradientColorKey(Color.white, 0f), new GradientColorKey(Color.white, 1f) },
                girisli
                    ? new[] { new GradientAlphaKey(0f, 0f), new GradientAlphaKey(1f, 0.15f), new GradientAlphaKey(1f, Math.Max(0.2f, tutma)), new GradientAlphaKey(0f, 1f) }
                    : new[] { new GradientAlphaKey(1f, 0f), new GradientAlphaKey(1f, Math.Max(0f, tutma)), new GradientAlphaKey(0f, 1f) });
            col.color = new ParticleSystem.MinMaxGradient(g);
        }

        static void ParcacikAyarla(ParticleSystem ps, ParticleSystemRenderer r, ParcacikKatmani k)
        {
            float h = Math.Abs(k.hiz), y = Math.Max(0.1f, k.yayilma);
            var main = ps.main;
            main.startLifetime = new ParticleSystem.MinMaxCurve(k.omur * 0.65f, k.omur);
            main.startSpeed = new ParticleSystem.MinMaxCurve(h * 0.55f * Math.Sign(k.hiz == 0f ? 1f : k.hiz), k.hiz);
            main.startSize = new ParticleSystem.MinMaxCurve(k.boyut * 0.7f, k.boyut * 1.25f);
            main.startRotation = new ParticleSystem.MinMaxCurve(0f, Mathf.PI * 2f);
            main.gravityModifier = k.yercekimi / 9.81f;
            main.maxParticles = HavuzBoyutu.ParcacikTavani(k.sayi, 1.5f);
            var sh = ps.shape;
            sh.enabled = true;
            sh.radiusThickness = 1f;
            sh.randomDirectionAmount = 0f;
            var so = ps.sizeOverLifetime;
            switch (k.bicim)
            {
                case ParcacikBicimi.Kivilcim:
                    sh.shapeType = ParticleSystemShapeType.Sphere;
                    sh.radius = 0.08f * y;
                    so.enabled = true;
                    so.size = new ParticleSystem.MinMaxCurve(1f, AnimationCurve.Linear(0f, 1f, 1f, 0.2f));
                    r.renderMode = ParticleSystemRenderMode.Stretch;
                    r.velocityScale = 0.04f;
                    r.lengthScale = 1.5f;
                    break;
                case ParcacikBicimi.Patlama:
                    sh.shapeType = ParticleSystemShapeType.Sphere;
                    sh.radius = 0.15f * y;
                    so.enabled = true;
                    so.size = new ParticleSystem.MinMaxCurve(1f, AnimationCurve.Linear(0f, 1f, 1f, 0.3f));
                    break;
                case ParcacikBicimi.Halka:
                case ParcacikBicimi.Yorunge:
                    sh.shapeType = ParticleSystemShapeType.Circle;
                    sh.radius = (k.hiz < 0f ? 1.1f : k.bicim == ParcacikBicimi.Yorunge ? 0.35f : 0.25f) * y;
                    sh.radiusThickness = 0f;
                    sh.arc = 360f;
                    sh.rotation = new Vector3(90f, 0f, 0f);   // yatay (XZ) çember
                    if (k.bicim == ParcacikBicimi.Yorunge)
                    {
                        main.startSpeed = 0f;
                        var vol = ps.velocityOverLifetime;
                        vol.enabled = true;
                        vol.space = ParticleSystemSimulationSpace.Local;
                        vol.orbitalX = 0f;
                        vol.orbitalY = h;
                        vol.orbitalZ = 0f;
                    }
                    break;
                case ParcacikBicimi.Yukselen:
                case ParcacikBicimi.Aura:
                    sh.shapeType = ParticleSystemShapeType.Cone;
                    sh.angle = k.bicim == ParcacikBicimi.Aura ? 0f : 8f;
                    sh.radius = (k.bicim == ParcacikBicimi.Aura ? 0.45f : 0.3f) * y;
                    sh.radiusThickness = k.bicim == ParcacikBicimi.Aura ? 0f : 1f;
                    sh.rotation = new Vector3(-90f, 0f, 0f);  // yukarı
                    break;
                case ParcacikBicimi.Dusen:
                    sh.shapeType = ParticleSystemShapeType.Cone;
                    sh.angle = 8f;
                    sh.radius = 0.3f * y;
                    sh.rotation = new Vector3(90f, 0f, 0f);   // aşağı
                    break;
                case ParcacikBicimi.Toz:
                    sh.shapeType = ParticleSystemShapeType.Sphere;
                    sh.radius = 0.25f * y;
                    so.enabled = true;
                    so.size = new ParticleSystem.MinMaxCurve(1f, AnimationCurve.Linear(0f, 0.6f, 1f, 1.6f));
                    r.sortMode = ParticleSystemSortMode.OldestInFront;
                    break;
                case ParcacikBicimi.IceCekim:
                    sh.shapeType = ParticleSystemShapeType.Sphere;
                    sh.radius = 0.7f * y;
                    sh.radiusThickness = 0f;
                    main.startSpeed = new ParticleSystem.MinMaxCurve(-h, -h * 0.7f);
                    main.startLifetime = new ParticleSystem.MinMaxCurve(Math.Min(k.omur, 0.7f * y / Math.Max(0.1f, h)) * 0.8f, Math.Min(k.omur, 0.7f * y / Math.Max(0.1f, h)));
                    break;
            }
            Solma(ps, k.bicim == ParcacikBicimi.Toz ? 0.2f : 0.55f, k.bicim == ParcacikBicimi.Toz);
        }

        // ---------------- Kademe ----------------

        void KademeSec(bool zorla)
        {
            int seviye = QualitySettings.GetQualityLevel();
            if (!zorla && seviye == _sonSeviye) return;
            _sonSeviye = seviye;
            var yeni = kademeyiIzle
                ? EfektKademeleri.Cozumle(_seviyeAdlari != null && seviye >= 0 && seviye < _seviyeAdlari.Length ? _seviyeAdlari[seviye] : null, seviye, _seviyeAdlari?.Length ?? 0)
                : sabitKademe;
            KademeUygula(yeni);
        }

        /// <summary>Kademeyi elle uygular (KaliteYonetici.Degisti'ye bağlamak isteyen Assembly-CSharp kodu çağırabilir).</summary>
        public void KademeUygula(EfektKademesi k)
        {
            _kademe = k;
            _ayar = katalog != null ? katalog.Kademe(k) : EfektKademeleri.Varsayilan(k);
            if (_butce == null) return;
            _butce.Sinir = _ayar.eszamanliEfekt;
            while (_butce.Fazlalik > 0)
            {
                int e = _butce.EnEski();
                if (e < 0) break;
                EnEskiyiBitir(e);
            }
            for (int i = 0; i < _isiklar.Length; i++)
                if (i >= _ayar.isikSayisi && _isikSahibi[i] >= 0) IsikKapat(i);
        }

        // ---------------- IEfektOynatici ----------------

        public bool OkUcar(string anahtar)
        {
            if(!_hazir || string.IsNullOrEmpty(anahtar))return false;
            var c=_tablo.Coz(anahtar);
            if(!c.Oynar)return false;
            int i=_girdiler[c.Indeks].Tanim;
            if(i<0 || i>=_havuzlar.Length)return false;
            var h=_havuzlar[i];
            return h.T!=null && h.Ornekler.Length>0 && h.T.MermiVar && h.T.mermi.tur==MermiTuru.Ok;
        }

        public float Oynat(string fxTuru, BirimGorunumu kaynakBirim, BirimGorunumu hedefBirim, BaglantiNoktasi baglamNoktasi, float siddet)
        {
            if (!_hazir) return 0f;
            string anahtar = fxTuru;
            if (hedefBirim != null && string.Equals(fxTuru, EfektAnahtarlari.Giris, StringComparison.Ordinal)
                && hedefBirim.Sablon != null && (hedefBirim.Sablon.Boss || hedefBirim.Sablon.Kaptan) && _tablo.TamVar(BossGirisi))
                anahtar = BossGirisi;
            var c = _tablo.Coz(anahtar);
            if (!c.Oynar) return 0f;
            var g = _girdiler[c.Indeks];
            if (g.Tanim < 0 || g.Tanim >= _havuzlar.Length) return 0f;
            var h = _havuzlar[g.Tanim];
            if (h.T == null || h.Ornekler.Length == 0) return 0f;

            // Aynı karedeki giriş tozları dünya koordinatlarında çıkar.
            // Her ayakta ayrı yayım yap, önceki askerin tozunu erken silme.
            // Boss şeridi, ışık ve gecikmeli katmanlar kendi örneğini alır.
            bool toz = anahtar==EfektAnahtarlari.Giris && kaynakBirim==null &&
                hedefBirim!=null && !g.RenkVar && SadeToz(h.T);
            if (toz)
            {
                for (int i=0;i<h.Ornekler.Length;i++)
                {
                    var e=_ornekler[h.Ornekler[i]];
                    if (!e.Etkin || e.TozAdedi==0 || e.TozKaresi!=Time.frameCount || e.TozAdedi>=TozGrubu) continue;
                    e.Hedef=hedefBirim;
                    e.HedefKok=hedefBirim.transform.position;
                    e.HedefBoy=hedefBirim.Boy;
                    e.Cagri=baglamNoktasi;
                    e.Siddet=siddet>0f?siddet:1f;
                    ParcacikYay(e,0,h.T.parcaciklar[0]);
                    e.TozAdedi++;
                    return e.Bitis;
                }
            }

            // Havuzdan boş örnek; yoksa bu tanımın en eski örneği yeniden kullanılır (yeni nesne yok)
            Ornek o = null, enEski = null;
            for (int i = 0; i < h.Ornekler.Length; i++)
            {
                var a = _ornekler[h.Ornekler[i]];
                if (!a.Etkin) { o = a; break; }
                if (enEski == null || a.Sira < enEski.Sira) enEski = a;
            }
            if (o == null)
            {
                Bitir(enEski, true);
                o = enEski;
            }
            int yer;
            while ((yer = _butce.YerAc()) >= 0) EnEskiyiBitir(yer);

            var t = h.T;
            o.TozAdedi = toz ? 1 : 0;
            o.TozKaresi = Time.frameCount;
            o.Kaynak = kaynakBirim;
            o.Hedef = hedefBirim;
            o.Cagri = baglamNoktasi;
            o.Siddet = siddet > 0f ? siddet : 1f;
            o.KaynakKok = kaynakBirim != null ? kaynakBirim.transform.position : Merkez;
            o.HedefKok = hedefBirim != null ? hedefBirim.transform.position : Merkez;
            o.KaynakBoy = kaynakBirim != null ? kaynakBirim.Boy : BirimOlcegi.TabanBoy;
            o.HedefBoy = hedefBirim != null ? hedefBirim.Boy : BirimOlcegi.TabanBoy;
            o.RenkVar = g.RenkVar;
            o.Renk = g.Renk;
            o.T = 0f;
            o.Varis = 0f;
            o.Ucuyor = false;
            o.IzAcik = false;
            o.IsikOldu = !_erisim.ParlamaAcik || !t.isik.etkin;
            o.SarsintiOldu = !_erisim.SarsintiEtkin || !(t.sarsinti > 0f);
            Array.Clear(o.SeritOldu, 0, o.SeritOldu.Length);
            Array.Clear(o.ParcacikOldu, 0, o.ParcacikOldu.Length);

            if (t.MermiVar && kaynakBirim != null && hedefBirim != null)
            {
                Vector3 bas = MermiBaslangici(o, t.mermi), son = MermiHedefi(o, t.mermi);
                if(t.mermi.tur==MermiTuru.Ok && kaynakBirim.Yay && kaynakBirim.Yay.UcusuBaslat(hedefBirim,out var uc))
                {
                    o.Yay=kaynakBirim.Yay;
                    bas=uc;
                    son=o.Yay.UcusHedefi;
                }
                o.MermiBaslangic = bas;
                o.Varis = MermiSuresi.Hesapla(Vector3.Distance(bas, son), t.mermi.hiz, t.mermi.enAz, t.mermi.enCok, t.mermi.sabitSure, EnUzunMermi);
                o.MermiTr.position = bas;
                o.Ucuyor = o.Varis > 0f;
            }
            o.Bitis = o.Varis + h.Sure;

            o.Kok.SetActive(true);
            RenkVeHizUygula(o, t);
            if (o.Ucuyor)
            {
                var ep = new ParticleSystem.EmitParams();
                ep.startSize = t.mermi.boyut * BirimOlcegi.Hesapla(o.KaynakBoy);
                ep.position = Vector3.zero;
                if(!o.Yay)o.MermiBas.Emit(ep, 1);
            }
            o.Etkin = true;
            o.Sira = ++_sira;
            _butce.Ekle(o.Kimlik);
            _etkin[_etkinSayisi++] = o.Kimlik;
            Ilerle(o, 0f);   // gecikmesiz başlangıç katmanları bu karede

            bool vurus = fxTuru != null && fxTuru.StartsWith(EfektAnahtarlari.OnekVurus, StringComparison.Ordinal);
            return vurus ? o.Varis + Math.Max(0f, t.ekBekleme) : o.Bitis;
        }

        public void HizDegisti(float hiz)
        {
            _hiz = EfektSaati.Sinirla(hiz);
            for (int i = 0; i < _etkinSayisi; i++)
            {
                var o = _ornekler[_etkin[i]];
                HizUygula(o);
            }
        }

        public void HepsiniDurdur()
        {
            for (int i = _etkinSayisi - 1; i >= 0; i--) Bitir(_ornekler[_etkin[i]], false);
            if (_isiklar != null)
                for (int i = 0; i < _isiklar.Length; i++) IsikKapat(i);
        }

        void OnDisable()
        {
            if (_hazir) HepsiniDurdur();
        }

        // ---------------- Oynatma ----------------

        Vector3 Merkez => merkez != null ? merkez.position : transform.position;

        void Update()
        {
            if (kademeyiIzle) KademeSec(false);
            if (!_hazir) return;
            float dt = Time.deltaTime * _hiz;
            for (int i = _etkinSayisi - 1; i >= 0; i--)
            {
                if (i >= _etkinSayisi) continue;
                Ilerle(_ornekler[_etkin[i]], dt);
            }
            for (int i = 0; i < _isiklar.Length; i++)
            {
                if (_isikSahibi[i] < 0) continue;
                _isikKalan[i] -= dt;
                if (_isikKalan[i] <= 0f) { IsikKapat(i); continue; }
                float u = _isikKalan[i] / Math.Max(0.01f, _isikSure[i]);
                _isiklar[i].intensity = _isikYogunluk[i] * u * u;
            }
        }

        void Ilerle(Ornek o, float dt)
        {
            if (!o.Etkin) return;
            o.T += dt;
            var t = _havuzlar[o.Havuz].T;
            if (o.Ucuyor)
            {
                float u = Mathf.Clamp01(o.T / o.Varis);
                Vector3 son = o.Yay && o.Hedef ? o.Yay.UcusHedefi : MermiHedefi(o, t.mermi);
                if (!_erisim.HareketAz && !o.IzAcik && o.MermiIz != null && o.T > 0f)
                {
                    var em = o.MermiIz.emission;
                    em.enabled = true;
                    o.IzAcik = true;
                }
                o.MermiTr.position = Vector3.Lerp(o.MermiBaslangic, son, u) + Vector3.up * MermiSuresi.YayYuksekligi(u, t.mermi.yay);
                if(o.Yay)o.Yay.Izle(o.MermiTr.position,son-o.MermiBaslangic+Vector3.up*(4*(1-2*u)*t.mermi.yay),u);
                if (u >= 1f)
                {
                    o.Ucuyor = false;
                    o.MermiBas.Clear(false);
                    if (o.MermiIz != null)
                    {
                        var em = o.MermiIz.emission;
                        em.enabled = false;
                    }
                }
            }
            for (int i = 0; i < o.SeritOldu.Length; i++)
            {
                if (o.SeritOldu[i]) continue;
                var k = t.seritler[i];
                if (o.T < An(o, k.an) + k.gecikme) continue;
                o.SeritOldu[i] = true;
                SeritYay(o, i, k);
            }
            for (int i = 0; i < o.ParcacikOldu.Length; i++)
            {
                if (o.ParcacikOldu[i]) continue;
                var k = t.parcaciklar[i];
                if (o.T < An(o, k.an) + k.gecikme) continue;
                o.ParcacikOldu[i] = true;
                ParcacikYay(o, i, k);
            }
            if (!o.IsikOldu && o.T >= An(o, t.isik.an))
            {
                o.IsikOldu = true;
                IsikYak(o, t.isik);
            }
            if (!o.SarsintiOldu && o.T >= (t.MermiVar ? o.Varis : 0f))
            {
                o.SarsintiOldu = true;
                _kamera?.Sarsinti(t.sarsinti);
            }
            if (o.T >= o.Bitis) Bitir(o, false);
        }

        static float An(Ornek o, EfektAni an) => an == EfektAni.Varis ? o.Varis : 0f;

        static float SiddetOlcegi(float s) => 0.75f + 0.25f * Mathf.Clamp(s, 0.5f, 1.6f);

        void SeritYay(Ornek o, int i, SeritKatmani k)
        {
            var ps = o.Serit[i];
            ps.transform.position = Konum(o, k.yer, k.nokta, k.yOfset, out float olcek);
            var ep = new ParticleSystem.EmitParams();
            ep.startSize = Math.Max(0.01f, k.boyut * olcek * SiddetOlcegi(o.Siddet));
            if (k.rastgeleDonus > 0f) ep.rotation = UnityEngine.Random.Range(-k.rastgeleDonus, k.rastgeleDonus) * Mathf.Rad2Deg;
            ps.Emit(ep, 1);
        }

        void ParcacikYay(Ornek o, int i, ParcacikKatmani k)
        {
            var ps = o.Parcacik[i];
            var tr = ps.transform;
            tr.position = Konum(o, k.yer, k.nokta, k.yOfset, out float olcek);
            tr.localScale = new Vector3(olcek, olcek, olcek);
            int n = EfektKademeleri.ParcacikSayisi(k.sayi, _ayar.parcacikCarpani * Mathf.Clamp(o.Siddet, 0.5f, 1.5f));
            if (n > 0) ps.Emit(_erisim.ParcacikAdedi(n));
        }

        void IsikYak(Ornek o, IsikKatmani k)
        {
            int bos = -1;
            for (int i = 0; i < _isiklar.Length && i < _ayar.isikSayisi; i++)
                if (_isikSahibi[i] < 0) { bos = i; break; }
            if (bos < 0) return;   // kademe izin vermiyor ya da hepsi dolu: ışıksız oynar
            var l = _isiklar[bos];
            l.transform.position = Konum(o, EfektYeri.Hedef, EfektNoktasi.Gogus, 0.3f, out _);
            l.color = k.renk;
            l.range = k.menzil;
            l.intensity = k.yogunluk;
            _isikSahibi[bos] = o.Kimlik;
            _isikSure[bos] = Math.Max(0.05f, k.sure);
            _isikKalan[bos] = _isikSure[bos];
            _isikYogunluk[bos] = k.yogunluk;
            l.gameObject.SetActive(true);
        }

        void IsikKapat(int i)
        {
            if (_isiklar[i] != null) _isiklar[i].gameObject.SetActive(false);
            _isikSahibi[i] = -1;
        }

        void EnEskiyiBitir(int kimlik)
        {
            var e = _ornekler[kimlik];
            if (e.Etkin) Bitir(e, true);
            else _butce.Birak(kimlik);   // tutarsızlığa karşı: sonsuz döngü olmasın
        }

        void Bitir(Ornek o, bool erken)
        {
            if (o == null || !o.Etkin) return;
            o.Etkin = false;
            if (erken) ErkenBitirilen++;
            for (int i = 0; i < o.Serit.Length; i++) o.Serit[i].Clear(false);
            for (int i = 0; i < o.Parcacik.Length; i++) o.Parcacik[i].Clear(false);
            if (o.MermiBas != null) o.MermiBas.Clear(false);
            if (o.MermiIz != null)
            {
                var em = o.MermiIz.emission;
                em.enabled = false;
                o.MermiIz.Clear(false);
            }
            o.Kok.SetActive(false);
            o.Yay = null;
            o.Kaynak = null;
            o.Hedef = null;
            _butce.Birak(o.Kimlik);
            for (int i = 0; i < _isiklar.Length; i++)
                if (_isikSahibi[i] == o.Kimlik) IsikKapat(i);
            for (int i = 0; i < _etkinSayisi; i++)
            {
                if (_etkin[i] != o.Kimlik) continue;
                _etkin[i] = _etkin[--_etkinSayisi];
                break;
            }
        }

        void RenkVeHizUygula(Ornek o, EfektTanimi t)
        {
            for (int i = 0; i < o.Serit.Length; i++)
            {
                var k = t.seritler[i];
                Renklendir(o.SeritR[i], o.RenkVar ? o.Renk : k.renkVar ? k.renk : Color.white, k.parlaklik, k.alfa);
            }
            for (int i = 0; i < o.Parcacik.Length; i++)
            {
                var k = t.parcaciklar[i];
                Renklendir(o.ParcacikR[i], o.RenkVar ? o.Renk : k.renkVar ? k.renk : Color.white, 1f, 1f);
            }
            if (o.MermiBasR != null)
            {
                var m = t.mermi;
                Color r = o.RenkVar ? o.Renk : m.renkVar ? m.renk : Color.white;
                Renklendir(o.MermiBasR, r, 1.3f, 1f);
                if (o.MermiIzR != null) Renklendir(o.MermiIzR, r, 1f, 0.8f);
            }
            HizUygula(o);
        }

        void Renklendir(ParticleSystemRenderer r, Color c, float parlaklik, float alfa)
        {
            float p = _erisim.Parlaklik(parlaklik > 0f ? parlaklik : 1f);
            _mpb.Clear();
            _mpb.SetColor(EfektMalzemesi.BaseColor, new Color(c.r * p, c.g * p, c.b * p, Mathf.Clamp01(alfa > 0f ? alfa : 1f)));
            r.SetPropertyBlock(_mpb);
        }

        void HizUygula(Ornek o)
        {
            for (int i = 0; i < o.Serit.Length; i++) SimHiz(o.Serit[i]);
            for (int i = 0; i < o.Parcacik.Length; i++) SimHiz(o.Parcacik[i]);
            if (o.MermiBas != null) SimHiz(o.MermiBas);
            if (o.MermiIz != null) SimHiz(o.MermiIz);
        }

        void SimHiz(ParticleSystem ps)
        {
            var main = ps.main;
            main.simulationSpeed = EfektSaati.SimulasyonHizi(_hiz);
        }

        // ---------------- Konumlar ----------------

        Vector3 Konum(Ornek o, EfektYeri yer, EfektNoktasi nokta, float yOfset, out float olcek)
        {
            if (yer == EfektYeri.Merkez || (o.Hedef == null && o.Kaynak == null))
            {
                olcek = 1f;
                return Merkez + Vector3.up * yOfset;
            }
            bool hedef = yer == EfektYeri.Hedef ? o.Hedef != null || o.Kaynak == null : o.Kaynak == null;
            var b = hedef ? o.Hedef : o.Kaynak;
            float boy = hedef ? o.HedefBoy : o.KaynakBoy;
            olcek = BirimOlcegi.Hesapla(boy);
            var n = nokta == EfektNoktasi.Cagri ? o.Cagri : (BaglantiNoktasi)((int)nokta - 1);
            Vector3 p;
            if (b != null && b.Sahnede) p = b.Nokta(n).position;
            else p = (hedef ? o.HedefKok : o.KaynakKok) + Vector3.up * (boy * YedekYukseklik(n));
            return p + Vector3.up * (yOfset * olcek);
        }

        static float YedekYukseklik(BaglantiNoktasi n)
        {
            switch (n)
            {
                case BaglantiNoktasi.Ayak: return 0f;
                case BaglantiNoktasi.Bas: return 0.95f;
                case BaglantiNoktasi.Gogus: return 0.62f;
                default: return 0.55f;
            }
        }

        Vector3 MermiBaslangici(Ornek o, MermiKatmani m)
        {
            if (m.tur == MermiTuru.Gokten)
                return Konum(o, EfektYeri.Hedef, EfektNoktasi.Ayak, 0f, out _) + m.ofset;
            return Konum(o, EfektYeri.Kaynak, EfektNoktasi.Silah, 0f, out _);
        }

        Vector3 MermiHedefi(Ornek o, MermiKatmani m)
        {
            if (m.tur == MermiTuru.Gokten)
                return Konum(o, EfektYeri.Hedef, EfektNoktasi.Ayak, 0f, out _) + Vector3.up * 0.4f;
            return Konum(o, EfektYeri.Hedef, EfektNoktasi.Gogus, 0f, out _);
        }
    }
}
