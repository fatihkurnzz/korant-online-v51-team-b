// Üst HUD: oyuncu kartı (#ystat), hedef kartı (#btgt), dalga (#bwave), boss çubuğu (#bboss), sıra şeridi (#border),
// parti rayı (#bparty). Değerler SavasArayuzu'ndan (olay değerleri) gelir; yalnız değişen alan yazılır, sayılar ayırmasız.
using Korant.Arayuz.Bilesenler;
using UnityEngine;

namespace Korant.Savas.Arayuz
{
    /// <summary>Can/mana çubuğu + iz (vuruşta eski değer parlamaSn kadar kalır, sonra iner) + "a / b" yazısı.</summary>
    public sealed class CubukBaglantisi
    {
        HudParcasi _dolu, _iz, _yazi;
        MetinKalibi _kalip;
        readonly KarakterYazici _y = new KarakterYazici(32);
        float _izOran = -1f, _izBekle;
        long _sonA = long.MinValue, _sonB = long.MinValue;

        public void Kur(HudParcasi dolu, HudParcasi iz, HudParcasi yazi, MetinKalibi kalip)
        {
            _dolu = dolu;
            _iz = iz;
            _yazi = yazi;
            _kalip = kalip ?? new MetinKalibi("{0} / {1}");
            if (dolu != null) Hazirla(dolu.Rt);
            if (iz != null) Hazirla(iz.Rt);
        }

        static void Hazirla(RectTransform rt)
        {
            // ebeveyni (çubuk zemini) dolduran, sol kenardan ölçeklenen dolum
            var ust = rt.parent as RectTransform;
            if (ust == null) return;
            var r = rt.rect;
            var u = ust.rect;
            if (u.width <= 0 || u.height <= 0) return;
            var solAlt = (Vector2)ust.InverseTransformPoint(rt.TransformPoint(r.min)) - u.min;
            var sagUst = (Vector2)ust.InverseTransformPoint(rt.TransformPoint(r.max)) - u.min;
            rt.anchorMin = new Vector2(solAlt.x / u.width, solAlt.y / u.height);
            rt.anchorMax = new Vector2(sagUst.x / u.width, sagUst.y / u.height);
            rt.offsetMin = rt.offsetMax = Vector2.zero;
            rt.pivot = new Vector2(0f, 0.5f);
        }

        public void Degerler(double a, double b, float parlamaSn)
        {
            float oran = SavasHudModeli.Oran(a, b);
            Olcekle(_dolu, oran);
            if (_iz != null)
            {
                if (_izOran < 0f || oran >= _izOran) _izOran = oran;
                else _izBekle = parlamaSn;
                Olcekle(_iz, _izOran);
            }

            long ta = SavasHudModeli.Tam(a), tb = SavasHudModeli.Tam(b);
            if (_yazi == null || (ta == _sonA && tb == _sonB)) return;
            _sonA = ta;
            _sonB = tb;
            _kalip.Yaz(_y.Sifirla(), ta, tb);
            _yazi.Yaz(_y);
        }

        /// <summary>Gerçek zaman: iz beklemesi bitince dolum oranına iner.</summary>
        public void Ilerle(float dt)
        {
            if (_iz == null || _izBekle <= 0f) return;
            _izBekle -= dt;
            if (_izBekle > 0f) return;
            _izOran = _dolu != null ? _dolu.Rt.localScale.x : 0f;
            Olcekle(_iz, _izOran);
        }

        static void Olcekle(HudParcasi p, float oran)
        {
            if (p == null) return;
            var s = p.Rt.localScale;
            if (Mathf.Abs(s.x - oran) < 1e-4f) return;
            p.Rt.localScale = new Vector3(oran, s.y, s.z);
        }
    }
}
