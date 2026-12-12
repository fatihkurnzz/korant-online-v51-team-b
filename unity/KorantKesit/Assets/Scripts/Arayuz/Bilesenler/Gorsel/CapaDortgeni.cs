// RectTransform çapa + öteleme kaydı (BilesenUretici vitrin ölçümünden CapaUyumu ile hesaplar; bileşen duruma göre uygular).
using System;
using UnityEngine;

namespace Korant.Arayuz.Bilesenler
{
    [Serializable]
    public struct CapaDortgeni
    {
        public Vector2 capaMin, capaMax, otelemeMin, otelemeMax;

        public bool Bos => capaMin == Vector2.zero && capaMax == Vector2.zero && otelemeMin == Vector2.zero && otelemeMax == Vector2.zero;

        public void Uygula(RectTransform rt)
        {
            if (rt == null || Bos) return;
            rt.anchorMin = capaMin;
            rt.anchorMax = capaMax;
            rt.pivot = new Vector2(0.5f, 0.5f);
            rt.offsetMin = otelemeMin;
            rt.offsetMax = otelemeMax;
        }

        public static CapaDortgeni Oku(RectTransform rt) => new CapaDortgeni
        {
            capaMin = rt.anchorMin, capaMax = rt.anchorMax, otelemeMin = rt.offsetMin, otelemeMax = rt.offsetMax,
        };

        /// <summary>CapaUyumu sonucundan (x: yatay, y: dikey eksen üstten ölçülü).</summary>
        public static CapaDortgeni Olustur(CapaEkseni x, CapaEkseni y)
        {
            var u = CapaUyumu.Unity(x, y);
            return new CapaDortgeni
            {
                capaMin = new Vector2((float)u.minX, (float)u.minY),
                capaMax = new Vector2((float)u.maxX, (float)u.maxY),
                otelemeMin = new Vector2((float)u.offMinX, (float)u.offMinY),
                otelemeMax = new Vector2((float)u.offMaxX, (float)u.offMaxY),
            };
        }
    }
}
