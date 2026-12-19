using UnityEngine;
using V = System.Numerics.Vector3;

namespace Korant.Savas
{
    /// <summary>
    /// Yalnız iki elli silah kökünde. Kök, sağ el kemiğinin doğrudan çocuğudur ve
    /// sağ avuç merkezine hizalanır. +Y uca bakar. Sol el kabzaya ebeveyn olmaz.
    /// </summary>
    [DefaultExecutionOrder(200)]
    [DisallowMultipleComponent]
    public sealed class CiftElTutus : MonoBehaviour
    {
        [SerializeField] CiftElTuru tur;
        [SerializeField] Transform solAvuc;
        [SerializeField] Transform destek;
        [SerializeField] Transform efekt;

        bool _uyarla;
        int _kare=-1;
        float _saat;
        internal void VurusSaati(float t)
        {
            _saat=Mathf.Clamp01(t);
            _kare=Time.frameCount;
        }
        internal void UzunKilic(Transform sol, Transform kabza, Transform uc, CiftElTuru bicim=CiftElTuru.Kilic)
        {
            tur=bicim;
            solAvuc=sol;
            destek=kabza;
            efekt=uc;
            _uyarla=true;
        }

        BirimGorunumu _birim;
        Transform _pivot, _gogus;
        Kol _sag, _sol;
        bool _yazildi, _yalnizSol;
        public bool Temas { get; private set; }
        internal Transform Efekt => isActiveAndEnabled && _birim != null ? efekt : null;

        // Bu iskeletin başparmak ve dört parmak zinciri için 25,6 mm
        // yarıçaplı sap çevresinde ölçülmüş yerel eklem açıları.
        // Başka gövde veya silaha bu kalıbı aktarma.
        sealed class BaltaParmaklari
        {
            readonly Transform[] eklem=new Transform[30];
            readonly Quaternion[] once=new Quaternion[30], kavra=new Quaternion[30];

            public static BaltaParmaklari Hazirla(Transform sag,Transform sol)
            {
                var el=new BaltaParmaklari();
                if(!el.Bagla(sag,true) || !el.Bagla(sol,false))return null;
                return el;
            }

            bool Bagla(Transform el,bool sag)
            {
                int i=sag?0:15;
                string on=sag?"RightHand":"LeftHand";
                bool Zincir(string ad,Vector3 a,Vector3 b,Vector3 c)
                {
                    var kok=el;
                    for(int j=1;j<=3;++j)
                    {
                        var k=ModelKurucu.SonekleBul(kok,on+ad+j);
                        if(!k || k.parent!=kok)return false;
                        var aci=j==1?a:j==2?b:c;
                        float yan=sag?-1f:1f;
                        eklem[i]=k;
                        kavra[i++]=Quaternion.AngleAxis(yan*aci.z,Vector3.forward)
                                 *Quaternion.AngleAxis(yan*aci.y,Vector3.up)
                                 *Quaternion.AngleAxis(aci.x,Vector3.right);
                        kok=k;
                    }
                    return true;
                }
                bool Buk(string ad,float a,float b,float c)=>
                    Zincir(ad,Vector3.right*a,Vector3.right*b,Vector3.right*c);
                return Buk("Index",40.1f,78.1f,34.2f) && Buk("Middle",75f,23f,64.3f)
                    && Buk("Ring",67.2f,25.6f,61.1f) && Buk("Pinky",56.4f,23f,40f)
                    && Zincir("Thumb",new Vector3(48.1f,-2.2f,-5.8f),
                        new Vector3(-6.2f,-11.3f,24.8f),new Vector3(-8.1f,10.6f,32.9f));
            }

            bool kapali;
            public void Tut()
            {
                for(int i=0;i<eklem.Length;i++)
                {
                    once[i]=eklem[i].localRotation;
                    eklem[i].localRotation=kavra[i];
                }
                kapali=true;
            }

            public void Ac()
            {
                if(!kapali)return;
                for(int i=0;i<eklem.Length;i++)if(eklem[i])eklem[i].localRotation=once[i];
                kapali=false;
            }
        }

        BaltaParmaklari parmaklar;
        internal void BaltaKavramasi(Transform sag,Transform sol) =>
            parmaklar=BaltaParmaklari.Hazirla(sag,sol);

        // Sol avuç ve sağ kavrama aynı yön sözleşmesini kullanır. Kemik eksenleri serbesttir.
        internal struct Kol
        {
            readonly Transform omuz, dirsek, el, avuc;
            Quaternion ilkOmuz, ilkDirsek, ilkEl;
            Vector3 hedefDirsek, hedefEl;
            Quaternion hedefDonus;

            public Kol(Transform ust, Transform alt, Transform bilek, Transform tutus)
            {
                this = default;
                omuz = ust;
                dirsek = alt;
                el = bilek;
                avuc = tutus;
            }

            public Vector3 Baslangic => omuz.position;

            // Sabit silah yönü için erişim küresinin merkezini avuca taşı.
            public Vector3 AvucMerkezi(Quaternion yon) =>
                omuz.position + yon * (Quaternion.Inverse(avuc.rotation) * (avuc.position-el.position));

            public float Erisim => Vector3.Distance(omuz.position,dirsek.position)
                + Vector3.Distance(dirsek.position,el.position) - .012f;

            public bool Hesapla(Vector3 konum, Quaternion yon, Vector3 dis)
            {
                Quaternion fark = yon * Quaternion.Inverse(avuc.rotation);
                hedefDonus = fark * el.rotation;
                hedefEl = konum - fark * (avuc.position - el.position);
                float ust = Vector3.Distance(omuz.position, dirsek.position);
                float alt = Vector3.Distance(dirsek.position, el.position);
                if (!CiftElPozu.Dirsek(Say(omuz.position), Say(hedefEl), ust, alt, Say(dis), out var ara))
                    return false;
                hedefDirsek = UnityVektor(ara);
                return true;
            }

            public void Uygula()
            {
                ilkOmuz = omuz.localRotation;
                ilkDirsek = dirsek.localRotation;
                ilkEl = el.localRotation;
                omuz.rotation = Quaternion.FromToRotation(dirsek.position - omuz.position, hedefDirsek - omuz.position) * omuz.rotation;
                dirsek.rotation = Quaternion.FromToRotation(el.position - dirsek.position, hedefEl - dirsek.position) * dirsek.rotation;
                el.rotation = hedefDonus;
            }

            public void GeriAl()
            {
                omuz.localRotation = ilkOmuz;
                dirsek.localRotation = ilkDirsek;
                el.localRotation = ilkEl;
            }
        }

        static V Say(Vector3 v) => new V(v.x, v.y, v.z);
        static Vector3 UnityVektor(V v) => new Vector3(v.X, v.Y, v.Z);

        internal bool Kur(BirimGorunumu birim, Transform pivot, Transform sagKol, Transform sagAlt, Transform sagEl,
            Transform solKol, Transform solAlt, Transform solEl)
        {
            if (sagKol == null || solKol == null || sagAlt == null || solAlt == null || sagEl == null || solEl == null ||
                !sagAlt.IsChildOf(sagKol) || !sagEl.IsChildOf(sagAlt) || !solAlt.IsChildOf(solKol) || !solEl.IsChildOf(solAlt) ||
                sagKol.IsChildOf(solKol) || solKol.IsChildOf(sagKol) ||
                transform.parent != sagEl || solAvuc == null || solAvuc.parent != solEl ||
                destek == null || destek.parent != transform || destek.localPosition.y >= 0f ||
                Mathf.Abs(destek.localPosition.x) > 0.0001f || Mathf.Abs(destek.localPosition.z) > 0.0001f ||
                efekt == null || efekt == transform || !efekt.IsChildOf(transform) || efekt == destek ||
                (tur != CiftElTuru.Kilic && tur != CiftElTuru.Balta)) return false;

            _sag = new Kol(sagKol, sagAlt, sagEl, transform);
            _sol = new Kol(solKol, solAlt, solEl, solAvuc);
            _pivot = pivot;
            _birim = birim;
            if (birim.Cozum.Sinif.Adres=="modeller/KragmirMuhafiz.glb" && birim.BasKemigi)
                for(var k=birim.BasKemigi.parent;k && k!=pivot;k=k.parent)
                    if(k.name.EndsWith("Spine2",System.StringComparison.Ordinal)){_gogus=k;break;}
            return true;
        }

        // Eski IK, bir sonraki klibin veya havuzdaki yeni sahibin başlangıç pozu olmasın.
        void Update() => Birak();
        void OnDisable() => Birak();

        void Birak()
        {
            parmaklar?.Ac();
            if (_yazildi)
            {
                if (!_yalnizSol) _sag.GeriAl();
                _sol.GeriAl();
            }
            _yazildi = Temas = false;
        }

        void LateUpdate()
        {
            if (_birim == null || _birim.EtkinTutus != this) return;
            var ad = _birim.SimdikiAnimasyon;
            bool saldiri = ad == AnimasyonAdi.Saldiri1 || ad == AnimasyonAdi.Saldiri2;
            if (ad == AnimasyonAdi.Olum || ad == AnimasyonAdi.Dirilme) return;

            Vector3 dis = _pivot.right * 0.75f;
            Vector3 asagi = -_pivot.up - _pivot.forward * 0.35f;
            // Özgün vuruş klibinde silahı sağ el taşır. Konumunu değiştirmeden yalnız desteği çöz.
            if (!_uyarla && ad != AnimasyonAdi.Bekleme && ad != AnimasyonAdi.Giris && ad != AnimasyonAdi.Hazirlik &&
                (!saldiri || _birim.GercekKlip))
            {
                if (!_sol.Hesapla(destek.position, transform.rotation, asagi - dis)) return;
                _sol.Uygula();
                _yalnizSol = true;
            }
            else
            {
                float aralik = Vector3.Distance(transform.position, destek.position);
                float saat=_kare==Time.frameCount ? _saat : _birim.HareketOrani;
                if (!CiftElPozu.Ornekle(tur, _birim.Boy, aralik, ad, saat,
                    _birim.Zaman(ad).VurusAni, out var poz)) return;
                Vector3 merkez = (_sag.Baslangic + _sol.Baslangic) * 0.5f;
                Quaternion yon = _pivot.rotation * Quaternion.FromToRotation(Vector3.up, UnityVektor(poz.Eksen));
                Vector3 sag = merkez + _pivot.rotation * UnityVektor(poz.Sag);
                Vector3 sol = merkez + _pivot.rotation * UnityVektor(poz.Sol);
                if(_uyarla)
                {
                    // Geniş gövdede boşta beklerken de omuz eksenini izle.
                    // Dönük duruşta silahı sahne ileri eksenine kilitlemek
                    // sağ ön kolu göğsün içinden karşı omza taşıyordu.
                    if(_gogus)
                    {
                        var on=Vector3.ProjectOnPlane(_gogus.forward,_pivot.up);
                        if(on.sqrMagnitude>.01f)
                        {
                            float aci=Vector3.SignedAngle(_pivot.forward,on,_pivot.up);
                            float darbe=saldiri?Mathf.SmoothStep(0f,1f,Mathf.Min(saat,1f-saat)/.18f):0f;
                            float oran=Mathf.Lerp(1f,Mathf.SmoothStep(0f,1f,Mathf.InverseLerp(22f,65f,Mathf.Abs(aci))),darbe);
                            var don=Quaternion.AngleAxis(aci*oran,_pivot.up);
                            // Darbede erişim ve zamanlama aynı kalır. Hazır
                            // duruşta sapla göğüs arasına kolçak payı bırak.
                            float bosluk=(1f-darbe)*_birim.Boy*.065f;
                            sag=merkez+don*(sag-merkez+_pivot.forward*bosluk);
                            yon=don*yon;
                            asagi=don*asagi;
                            dis=don*dis;
                        }
                    }
                    if(saldiri && _birim.YakinHedef)
                    {
                        var hedef=_birim.YakinHedef;
                        float vurus=_birim.Zaman(ad).VurusAni;
                        float an=Mathf.SmoothStep(0f,1f,1f-Mathf.Abs(saat-vurus)/.28f);
                        var niyet=hedef.transform.position+Vector3.up*(hedef.Boy*.67f)-sag;
                        var ileri=yon*Vector3.up;
                        yon=Quaternion.FromToRotation(ileri,Vector3.Slerp(ileri,niyet.normalized,an))*yon;
                    }
                    // Tek gövdeyi iki kolun ortak erişimine al. Kabza aralığı,
                    // bilek dönüşü ve kemik uzunlukları her adımda sabit kalır.
                    var arka=yon*Vector3.up*aralik;
                    var a=_sag.AvucMerkezi(yon);
                    var b=_sol.AvucMerkezi(yon)+arka;
                    float r=_sag.Erisim, l=_sol.Erisim;
                    for(int i=0;i<6;i++)
                    {
                        sag=a+Vector3.ClampMagnitude(sag-a,r);
                        sag=b+Vector3.ClampMagnitude(sag-b,l);
                        if((sag-a).sqrMagnitude<=r*r+.00001f)break;
                    }
                    sol=sag-arka;
                }
                if (!_sag.Hesapla(sag, yon, asagi + dis) || !_sol.Hesapla(sol, yon, asagi - dis)) return;
                _sag.Uygula();
                _sol.Uygula();
                _yalnizSol = false;
            }
            _yazildi = true;
            Temas = (solAvuc.position - destek.position).sqrMagnitude < 0.000001f;
            if (!Temas) Birak();
            else parmaklar?.Tut();
        }
    }
}
