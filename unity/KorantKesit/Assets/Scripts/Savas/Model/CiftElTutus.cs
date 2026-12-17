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

        BirimGorunumu _birim;
        Transform _pivot;
        Kol _sag, _sol;
        bool _yazildi, _yalnizSol;
        public bool Temas { get; private set; }
        internal Transform Efekt => isActiveAndEnabled && _birim != null ? efekt : null;

        // Sol avuç ve sağ kavrama aynı yön sözleşmesini kullanır. Kemik eksenleri serbesttir.
        struct Kol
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
            return true;
        }

        // Eski IK, bir sonraki klibin veya havuzdaki yeni sahibin başlangıç pozu olmasın.
        void Update() => Birak();
        void OnDisable() => Birak();

        void Birak()
        {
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
            if (ad != AnimasyonAdi.Bekleme && ad != AnimasyonAdi.Giris && ad != AnimasyonAdi.Hazirlik &&
                (!saldiri || _birim.GercekKlip))
            {
                if (!_sol.Hesapla(destek.position, transform.rotation, asagi - dis)) return;
                _sol.Uygula();
                _yalnizSol = true;
            }
            else
            {
                float aralik = Vector3.Distance(transform.position, destek.position);
                if (!CiftElPozu.Ornekle(tur, _birim.Boy, aralik, ad, _birim.HareketOrani,
                    _birim.Zaman(ad).VurusAni, out var poz)) return;
                Vector3 merkez = (_sag.Baslangic + _sol.Baslangic) * 0.5f;
                Quaternion yon = _pivot.rotation * Quaternion.FromToRotation(Vector3.up, UnityVektor(poz.Eksen));
                Vector3 sag = merkez + _pivot.rotation * UnityVektor(poz.Sag);
                Vector3 sol = merkez + _pivot.rotation * UnityVektor(poz.Sol);
                if (!_sag.Hesapla(sag, yon, asagi + dis) || !_sol.Hesapla(sol, yon, asagi - dis)) return;
                _sag.Uygula();
                _sol.Uygula();
                _yalnizSol = false;
            }
            _yazildi = true;
            Temas = (solAvuc.position - destek.position).sqrMagnitude < 0.000001f;
            if (!Temas) Birak();
        }
    }
}
