// CSS cubic-bezier(x1, y1, x2, y2) zamanlama işlevi. Çözüm tarayıcılardaki (WebKit/Blink UnitBezier) yöntemle aynıdır:
// önce Newton (8 adım), olmazsa ikiye bölme. Yapı (struct) olduğu için kopyalanır, çöp üretmez.
using System;

namespace Korant.Arayuz
{
    public readonly struct KubikBezier
    {
        const float Hassasiyet = 1e-6f;

        readonly float _ax, _bx, _cx, _ay, _by, _cy;
        readonly bool _dogrusal;

        public readonly float X1, Y1, X2, Y2;

        public KubikBezier(float x1, float y1, float x2, float y2)
        {
            // CSS: x değerleri [0,1] aralığında olmalı (y serbest: taşma eğrileri)
            X1 = x1 < 0 ? 0 : x1 > 1 ? 1 : x1;
            X2 = x2 < 0 ? 0 : x2 > 1 ? 1 : x2;
            Y1 = y1;
            Y2 = y2;
            _cx = 3f * X1;
            _bx = 3f * (X2 - X1) - _cx;
            _ax = 1f - _cx - _bx;
            _cy = 3f * Y1;
            _by = 3f * (Y2 - Y1) - _cy;
            _ay = 1f - _cy - _by;
            _dogrusal = X1 == Y1 && X2 == Y2;
        }

        public static KubikBezier Dogrusal => new KubikBezier(0, 0, 1, 1);

        /// <summary>Hazır eğrinin bezier değerleri.</summary>
        public static KubikBezier Al(Yumusatma y)
        {
            switch (y)
            {
                case Yumusatma.Ease: return new KubikBezier(.25f, .1f, .25f, 1f);
                case Yumusatma.EaseIn: return new KubikBezier(.42f, 0f, 1f, 1f);
                case Yumusatma.EaseOut: return new KubikBezier(0f, 0f, .58f, 1f);
                case Yumusatma.EaseInOut: return new KubikBezier(.42f, 0f, .58f, 1f);
                case Yumusatma.HizliCikis: return new KubikBezier(.2f, .8f, .2f, 1f);
                case Yumusatma.YumusakCikis: return new KubikBezier(.2f, .7f, .3f, 1f);
                case Yumusatma.Firlama: return new KubikBezier(.2f, 1.2f, .4f, 1f);
                case Yumusatma.GucluFirlama: return new KubikBezier(.2f, 1.4f, .4f, 1f);
                case Yumusatma.Sekme: return new KubikBezier(.2f, .9f, .3f, 1.2f);
                case Yumusatma.GirisCikis: return new KubikBezier(.55f, 0f, .35f, 1f);
                default: return Dogrusal;
            }
        }

        public static implicit operator KubikBezier(Yumusatma y) => Al(y);

        /// <summary>Eğri parametresi s'deki x (zaman).</summary>
        public float OrnekX(float s) => ((_ax * s + _bx) * s + _cx) * s;

        /// <summary>Eğri parametresi s'deki y (ilerleme).</summary>
        public float OrnekY(float s) => ((_ay * s + _by) * s + _cy) * s;

        float TurevX(float s) => (3f * _ax * s + 2f * _bx) * s + _cx;

        /// <summary>Zaman oranı t (0–1) için ilerleme. t aralık dışındaysa 0 ya da 1'e kırpılır.</summary>
        public float Degerlendir(float t)
        {
            if (t <= 0f) return 0f;
            if (t >= 1f) return 1f;
            if (_dogrusal) return t;
            return OrnekY(XCoz(t));
        }

        float XCoz(float x)
        {
            float s = x;
            for (int i = 0; i < 8; i++)
            {
                float hata = OrnekX(s) - x;
                if (Math.Abs(hata) < Hassasiyet) return s;
                float d = TurevX(s);
                if (Math.Abs(d) < 1e-6f) break;
                s -= hata / d;
            }

            float alt = 0f, ust = 1f;
            s = x;
            for (int i = 0; i < 32 && alt < ust; i++)
            {
                float v = OrnekX(s);
                if (Math.Abs(v - x) < Hassasiyet) return s;
                if (x > v) alt = s;
                else ust = s;
                s = (ust - alt) * .5f + alt;
            }

            return s;
        }
    }
}
