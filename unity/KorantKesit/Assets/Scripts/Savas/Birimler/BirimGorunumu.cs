// Sahnedeki bir birim: model örneği, animasyon (gerçek klip ya da yer tutucu), efekt bağlantı noktaları, seçim halkası, can çubuğu
// çapası. Havuzdan alınır/bırakılır (savaşta Instantiate/Destroy yok). Update ayırma yapmaz; bileşenler kurulumda önbelleğe alınır.
using System.Collections.Generic;
using Korant.Arayuz;
using UnityEngine;

namespace Korant.Savas
{
    public sealed class BirimGorunumu : MonoBehaviour
    {
        static readonly KubikBezier Egri = KubikBezier.Al(Yumusatma.EaseInOut);

        // ---- kurulum (havuzda kalıcı) ----
        Transform _pivot, _model, _canCapasi;
        SkinnedMeshRenderer _pelerin;
        ElDonanimi _marven;
        internal void EvreGoster()
        {
            if(_marven)_marven.MarvenKilicCek(true);
        }

        float _pelerinTam, _pelerinAn;
        readonly Transform[] _noktalar = new Transform[BaglantiNoktalari.Sayi];
        Renderer _halka;
        MaterialPropertyBlock _blok;
        IAnimasyonSurucusu _surucu;
        YerTutucuAnimasyon _yerTutucu;
        AnimasyonZamani[] _zamanlar;
        List<Material> _malzemeler;
        float _boy;
        public YayDonanimi Yay { get; internal set; }
        internal CiftElTutus[] Tutuslar { get; set; }
        internal CiftElTutus EtkinTutus
        {
            get
            {
                CiftElTutus etkin = null;
                if (Tutuslar == null) return null;
                foreach (var aday in Tutuslar)
                {
                    if (aday == null || !aday.isActiveAndEnabled) continue;
                    if (etkin != null) return null; // iki silah aynı kollara aynı anda yazamaz
                    etkin = aday;
                }
                return etkin;
            }
        }
        internal bool GercekKlip => _surucu != null && _surucu.Var(_anim);
        internal float HareketOrani
        {
            get
            {
                float sure = Zaman(_anim).Sure;
                return sure > 0f ? Mathf.Clamp01(1f - _animKalan / sure) : 0f;
            }
        }

        // ---- savaş (her Al'da) ----
        Vector3 _yuva;
        Quaternion _yuvaYonu = Quaternion.identity;

        // hareket
        HamleAdimi _adim;
        bool _geriAdim;
        bool _hareket;
        Vector3 _hBas, _hHedef;
        Quaternion _yonBas, _yonSon;
        float _ht, _hSure;

        // animasyon
        AnimasyonAdi _anim;
        float _animKalan;
        float _hiz = 1f;
        bool _halkaAcik;
        Color _halkaRengi;

        public int Id { get; private set; }
        public char Taraf { get; private set; }
        public BirimSablonu Sablon { get; private set; }
        public GorunumCozumu Cozum { get; private set; }
        public string HavuzAnahtari { get; private set; }
        internal void CozumuYenile(GorunumCozumu cozum) => Cozum = cozum;

        /// <summary>Sahnede (görünür) mü.</summary>
        public bool Sahnede => gameObject.activeSelf;

        /// <summary>Ölçekli boy (m).</summary>
        public float Boy => _boy;
        internal Transform SolAyak => _adim?.SolAyak;
        internal Transform SagAyak => _adim?.SagAyak;
        internal BirimGorunumu YakinHedef { get; private set; }

        // Dört ayaklı modelin standart temas alanını aşan kısmı. Oyun menzilini etkilemez.
        internal float OneTasma { get; set; }
        internal Transform TemasGovdesi { get; set; }
        internal Vector3 YerelTemas { get; set; }

        /// <summary>HUD can çubuğu bu noktaya bağlanır (başın biraz üstü).</summary>
        public Transform CanCubuguCapasi => _canCapasi;
        public Transform BasKemigi { get; internal set; }

        public Vector3 YuvaKonumu => _yuva;

        public AnimasyonAdi SimdikiAnimasyon => _anim;

        /// <summary>Efekt bağlantı noktası (kemiğe bağlı; animasyonla birlikte hareket eder).</summary>
        public Transform Nokta(BaglantiNoktasi n)
        {
            if (n == BaglantiNoktasi.Silah)
            {
                var tutus = EtkinTutus;
                if (tutus != null && tutus.Efekt != null) return tutus.Efekt;
            }
            int i = (int)n;
            return i >= 0 && i < _noktalar.Length && _noktalar[i] != null ? _noktalar[i] : transform;
        }

        /// <summary>Saf çizelgenin bu birim için kullanacağı süreler (null: yer tutucu varsayılanları).</summary>
        public AnimasyonZamani[] Zamanlar => _zamanlar;

        public SaldiriTarzi SaldiriTarzi => Cozum.Tanim != null ? Cozum.Tanim.SaldiriTarzi : SaldiriTarzi.YakinDovus;

        /// <summary>Oynatma hızı (1/2/3x): animasyon ve hareket buna göre hızlanır.</summary>
        public float Hiz
        {
            get => _hiz;
            set
            {
                _hiz = Mathf.Max(0.1f, value);
                _surucu?.HizAyarla(_hiz);
                if (_yerTutucu != null) _yerTutucu.Hiz = _hiz;
            }
        }

        internal void Kur(GorunumCozumu cozum, string havuzAnahtari, Transform pivot, Transform model, Transform canCapasi, Transform[] noktalar,
            Renderer halka, IAnimasyonSurucusu surucu, YerTutucuAnimasyon yerTutucu, AnimasyonZamani[] zamanlar, List<Material> malzemeler, float boy)
        {
            Cozum = cozum;
            HavuzAnahtari = havuzAnahtari;
            _pivot = pivot;
            _model = model;
            if(model && (cozum.Donanim!=null || cozum.Sinif.Adres!=null || cozum.Insansi.yol!=null))
                _adim=HamleAdimi.Kur(model);
            if(model && cozum.Anahtar=="mob:erlik")
                _marven=model.GetComponent<ElDonanimi>();
            _canCapasi = canCapasi;
            // Kısa kılıç düzeninde Sinif.Adres boş kalır. Pelerinli gövdeyi gerçek ağından bul.
            if(model && (cozum.Insansi.yol=="modeller/KaraMuhafiz.glb" ||
                cozum.Sinif.Adres=="modeller/KragmirMuhafiz.glb" || cozum.Sinif.Adres==ElDonanimi.Elentha || cozum.Donanim!=null))
            {
                foreach(var r in model.GetComponentsInChildren<SkinnedMeshRenderer>(true))
                {
                    var m=r.sharedMesh;
                    if(!r.enabled || !m || (m.name!="Kor_Pelerin" && m.name!="Sancak_Pelerin") || m.blendShapeCount==0)continue;
                    _pelerin=r;
                    _pelerinTam=m.GetBlendShapeFrameWeight(0,0);
                    break;
                }
            }
            for (int i = 0; i < _noktalar.Length && i < noktalar.Length; i++) _noktalar[i] = noktalar[i];
            _halka = halka;
            _blok = new MaterialPropertyBlock();
            _surucu = surucu;
            _yerTutucu = yerTutucu;
            _zamanlar = zamanlar;
            _malzemeler = malzemeler;
            _boy = boy;
            HalkaGoster(false, Color.clear);
        }

        /// <summary>Havuzdan alınınca: kimlik ve şablon.</summary>
        public void Ata(int id, BirimSablonu sablon)
        {
            Id = id;
            Sablon = sablon;
            if(_marven)_marven.MarvenKilicCek(false);
            _pelerinAn=0f;
            if(_pelerin)_pelerin.SetBlendShapeWeight(0,0f);
            Taraf = sablon != null ? sablon.Taraf : 'B';
            name = "Birim#" + id + (sablon != null && sablon.Ad != null ? " " + sablon.Ad : "");
        }

        /// <summary>Havuza dönerken: hareket/animasyon/halka sıfırlanır, gizlenir.</summary>
        public void Sifirla()
        {
            _adim?.GeriAl();
            _geriAdim=false;
            _hareket = false;
            _animKalan = 0f;
            YakinHedef = null;
            _anim = AnimasyonAdi.Bekleme;
            _yerTutucu?.Aninda(AnimasyonAdi.Bekleme);
            _surucu?.Aninda(AnimasyonAdi.Bekleme);
            HalkaGoster(false, Color.clear);
            Id = 0;
            Sablon = null;
            if(_marven)_marven.MarvenKilicCek(false);
            gameObject.SetActive(false);
        }

        public void Goster(bool acik)
        {
            if (gameObject.activeSelf != acik) gameObject.SetActive(acik);
        }

        /// <summary>Yuvayı (dizilim konumu ve yönü) atar; anında oraya ışınlamaz.</summary>
        public void YuvaAta(Vector3 konum, float yonDerece)
        {
            _yuva = konum;
            _yuvaYonu = Quaternion.Euler(0f, yonDerece, 0f);
        }

        public void Isinla(Vector3 konum)
        {
            _adim?.GeriAl();
            _geriAdim=false;
            _hareket = false;
            YakinHedef = null;
            transform.SetPositionAndRotation(konum, _yuvaYonu);
        }

        public void YuvayaIsinla() => Isinla(_yuva);

        // Menzilli saldırıda ayakların yerini ve kamerayı değiştirmeden
        // rakibe dön. Giriş yürüyüşüyle örtüşen atışlarda bakış önceliklidir.
        internal void NisanYonu(BirimGorunumu hedef,float oran)
        {
            if(_hareket && oran<=0)return;
            var d=hedef ? hedef.transform.position-transform.position : Vector3.zero;
            d.y=0;
            transform.rotation=oran>0 && d.sqrMagnitude>.001f
                ? Quaternion.Slerp(_yuvaYonu,Quaternion.LookRotation(d),oran)
                : _yuvaYonu;
        }

        /// <summary>1x saniyede hedefe yumuşak yürür (oynatma hızıyla ölçeklenir).</summary>
        public void Git(Vector3 hedef, float sure, BirimGorunumu yakinHedef = null)
        {
            _adim?.GeriAl();
            _geriAdim=false;
            YakinHedef = yakinHedef;
            _hBas = transform.position;
            _yonBas = transform.rotation;
            _yonSon = _yuvaYonu;
            if(yakinHedef && (Cozum.YaratikModeli!=null || Cozum.Sinif.Adres!=null || ElDonanimi.Adres(Cozum.Donanim,"modeller/Xbot.glb")==ElDonanimi.Kragmir))
            {
                var yon=yakinHedef.transform.position-_hBas;
                yon.y=0;
                if(yon.sqrMagnitude>.001f)_yonSon=Quaternion.LookRotation(yon);
            }
            _hHedef = hedef;
            _ht = 0f;
            _hSure = Mathf.Max(0.01f, sure);
            _hareket = true;
        }

        public void YuvayaDon(float sure)
        {
            Git(_yuva, sure);
            _geriAdim=true;
        }

        /// <summary>Hedefin önüne (yakın dövüş): aradaki doğrunun üzerinde hedefe pay kadar uzakta durur.</summary>
        public Vector3 Onune(BirimGorunumu hedef, float pay)
        {
            if (hedef == null) return _yuva;
            Vector3 a = transform.position, b = hedef.transform.position;
            Vector3 d = a - b;
            d.y = 0f;
            float m = d.magnitude;
            if (m < 0.01f) return a;
            var yon = d / m;
            float bosluk = hedef.OneTasma * Mathf.Clamp01(Vector3.Dot(hedef.transform.forward, yon))
                + OneTasma * Mathf.Clamp01(Vector3.Dot(transform.forward, -yon));
            // Yumruk erişimi kısa. Motorun hedefini, süresini ve hasarını değiştirme.
            var plan=Cozum.Donanim;
            // Rakip ve yoldaşlarda oyuncunun donanım kaydı bulunmaz.
            // Sınıfın görünür silahı, boş el varsayılanını da kapsar.
            var sinif=Cozum.Sinif;
            bool yumruk=sinif.Adres!=null
                ? sinif.Silah=="none" && (sinif.Sol==null || sinif.Kalkan)
                : plan?.mevcut!=null && ElDonanimi.Adres(plan,"modeller/Xbot.glb")==ElDonanimi.Kragmir &&
                  !System.Array.Exists(plan.mevcut,e=>e!=null && (e.yuva=="wr" ||
                      e.yuva=="wl" && SavasParcasi.Bul(e.taban).Tur!="shield"));
            if(yumruk)
                pay=Mathf.Max(.58f,pay-.46f);
            return b + yon * Mathf.Min(pay + bosluk, m);
        }

        /// <summary>Standart animasyon: klip varsa sürücü, yoksa yer tutucu (altında bekleme klibi sürer).</summary>
        public void Animasyon(AnimasyonAdi ad)
        {
            _anim = ad;
            var z = Zaman(ad);
            _animKalan = AnimasyonAdlari.Dongulu(ad) || AnimasyonAdlari.SondaKalir(ad) ? 0f : z.Sure;
            if (_surucu != null && _surucu.Var(ad))
            {
                _yerTutucu?.Sustur();
                if(!Yay && _surucu is GomuluKlipSurucusu glb)
                    glb.HedefYuksekligi(ad,YakinHedef && YakinHedef.Boy<Boy*.76f);
                _surucu.Oynat(ad, _hiz);
                return;
            }
            // klip yok: altta bekleme klibi (varsa) sürer, yer tutucu üstüne eklenir
            if (_surucu != null && _surucu.Var(AnimasyonAdi.Bekleme)) _surucu.Oynat(AnimasyonAdi.Bekleme, _hiz);
            _yerTutucu?.Oynat(ad, z.Sure, z.VurusAni);
        }

        /// <summary>Atlama: geçişsiz son poz (ölümde devrik, değilse bekleme), yuvada.</summary>
        public void Aninda(AnimasyonAdi ad)
        {
            _adim?.GeriAl();
            _geriAdim=false;
            YakinHedef = null;
            _anim = AnimasyonAdlari.SondaKalir(ad) ? ad : AnimasyonAdi.Bekleme;
            _animKalan = 0f;
            _hareket = false;
            if (_surucu != null && _surucu.Var(_anim)) { _yerTutucu?.Sustur(); _surucu.Aninda(_anim); }
            else
            {
                if (_surucu != null && _surucu.Var(AnimasyonAdi.Bekleme)) _surucu.Aninda(AnimasyonAdi.Bekleme);
                _yerTutucu?.Aninda(_anim);
            }
        }

        public AnimasyonZamani Zaman(AnimasyonAdi ad) => _zamanlar != null ? _zamanlar[(int)ad] : YerTutucuSureleri.Al(ad);

        public void HalkaGoster(bool acik, Color renk)
        {
            if (_halka == null) return;
            if (_halkaAcik == acik && (!acik || _halkaRengi == renk)) return;
            _halkaAcik = acik;
            _halkaRengi = renk;
            _halka.enabled = acik;
            if (!acik) return;
            SavasMalzemeleri.BlokRengi(_blok, renk);
            _halka.SetPropertyBlock(_blok);
        }

        void LateUpdate()
        {
            if(_hareket && (_geriAdim || YakinHedef))
                _adim?.Uygula(_hHedef-_hBas,transform.forward,_boy,_ht,_geriAdim);
        }

        void Update()
        {
            _adim?.GeriAl();
            float dt = Time.deltaTime * _hiz;
            if(_pelerin)
            {
                float t=HareketOrani;
                float yuk = _anim switch
                {
                    AnimasyonAdi.Saldiri2 => Mathf.SmoothStep(0,1,Mathf.InverseLerp(.02f,.29f,t)),
                    AnimasyonAdi.Saldiri1 => .51f*Mathf.Sin(Mathf.PI*t),
                    AnimasyonAdi.Giris => .36f,
                    _ => 0f
                };
                // Toparlanma, klip bitiminde bir karede sıfıra atlamasın.
                _pelerinAn=Mathf.MoveTowards(_pelerinAn,yuk,dt*(yuk>_pelerinAn ? 7.5f : 3.7f));
                _pelerin.SetBlendShapeWeight(0,_pelerinAn*_pelerinTam);
            }
            if (_hareket)
            {
                _ht += dt / _hSure;
                float t = _ht >= 1f ? 1f : Egri.Degerlendir(_ht);
                transform.SetPositionAndRotation(Vector3.LerpUnclamped(_hBas,_hHedef,t),
                    Quaternion.Slerp(_yonBas,_yonSon,Mathf.SmoothStep(0,1,t*1.5f)));
                if (_ht >= 1f)
                {
                    _hareket = false;
                    if (_anim == AnimasyonAdi.Giris) Animasyon(AnimasyonAdi.Bekleme); // giriş yürüyüşü yuvada biter
                }
            }
            if (_animKalan > 0f)
            {
                _animKalan -= dt;
                if (_animKalan <= 0f) Animasyon(AnimasyonAdi.Bekleme);
            }
        }

        void OnDestroy()
        {
            if (_malzemeler == null) return;
            for (int i = 0; i < _malzemeler.Count; i++) if (_malzemeler[i] != null) Destroy(_malzemeler[i]);
            _malzemeler.Clear();
        }
    }
}
