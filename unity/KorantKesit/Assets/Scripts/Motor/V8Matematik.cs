// V8 (Node) ile bit bit aynı Math.log / Math.exp.
// V8 bu iki işlevi fdlibm'den (src/base/ieee754.cc) uygular; .NET'in System.Math.Exp/Log'u platformun C kütüphanesine gider ve
// son bitte ayrışabilir (ör. Math.exp(1.7): V8 5.473947391727199, .NET 5.4739473917272). Motor Math.exp'i meydan-denge.js'te,
// Math.log'u birim imzasında (gx/gq) kullanır; istemci ile sunucu aynı sonucu vermeli. Bu dosya fdlibm'in birebir aktarımıdır.
// Saf C#: UnityEngine yok; netstandard2.1 / C# 9.
using System;

namespace Korant.Motor
{
    internal static class V8Matematik
    {
        static double D(long bits) => BitConverter.Int64BitsToDouble(bits);
        static int Yuksek(double x) => (int)(BitConverter.DoubleToInt64Bits(x) >> 32);
        static uint Dusuk(double x) => (uint)BitConverter.DoubleToInt64Bits(x);
        static double Kelimeler(int hi, uint lo) => BitConverter.Int64BitsToDouble(((long)hi << 32) | lo);
        static double YuksekKoy(double x, int hi) => Kelimeler(hi, Dusuk(x));

        // ---- log ----
        static readonly double Ln2Hi = D(0x3fe62e42fee00000L), Ln2Lo = D(0x3dea39ef35793c76L), Two54 = D(0x4350000000000000L);
        static readonly double Lg1 = D(0x3FE5555555555593L), Lg2 = D(0x3FD999999997FA04L), Lg3 = D(0x3FD2492494229359L),
            Lg4 = D(0x3FCC71C51D8E78AFL), Lg5 = D(0x3FC7466496CB03DEL), Lg6 = D(0x3FC39A09D078C69FL), Lg7 = D(0x3FC2F112DF3E5244L);

        public static double Log(double x)
        {
            double hfsq, f, s, z, R, w, t1, t2, dk;
            int k, hx, i, j;
            uint lx;
            hx = Yuksek(x); lx = Dusuk(x);
            k = 0;
            if (hx < 0x00100000)
            {
                if (((hx & 0x7fffffff) | (int)lx) == 0) return double.NegativeInfinity;
                if (hx < 0) return double.NaN;
                k -= 54;
                x *= Two54;
                hx = Yuksek(x);
            }
            if (hx >= 0x7ff00000) return x + x;
            k += (hx >> 20) - 1023;
            hx &= 0x000fffff;
            i = (hx + 0x95f64) & 0x100000;
            x = YuksekKoy(x, hx | (i ^ 0x3ff00000));
            k += (i >> 20);
            f = x - 1.0;
            if ((0x000fffff & (2 + hx)) < 3)
            {
                if (f == 0.0)
                {
                    if (k == 0) return 0.0;
                    dk = k;
                    return dk * Ln2Hi + dk * Ln2Lo;
                }
                R = f * f * (0.5 - 0.33333333333333333 * f);
                if (k == 0) return f - R;
                dk = k;
                return dk * Ln2Hi - ((R - dk * Ln2Lo) - f);
            }
            s = f / (2.0 + f);
            dk = k;
            z = s * s;
            i = hx - 0x6147a;
            w = z * z;
            j = 0x6b851 - hx;
            t1 = w * (Lg2 + w * (Lg4 + w * Lg6));
            t2 = z * (Lg1 + w * (Lg3 + w * (Lg5 + w * Lg7)));
            i |= j;
            R = t2 + t1;
            if (i > 0)
            {
                hfsq = 0.5 * f * f;
                if (k == 0) return f - (hfsq - s * (hfsq + R));
                return dk * Ln2Hi - ((hfsq - (s * (hfsq + R) + dk * Ln2Lo)) - f);
            }
            if (k == 0) return f - s * (f - R);
            return dk * Ln2Hi - ((s * (f - R) - dk * Ln2Lo) - f);
        }

        // ---- exp ----
        static readonly double OThreshold = D(0x40862E42FEFA39EFL), UThreshold = D(unchecked((long)0xc0874910D52D3051UL));
        static readonly double[] Ln2HI = { D(0x3fe62e42fee00000L), D(unchecked((long)0xbfe62e42fee00000UL)) };
        static readonly double[] Ln2LO = { D(0x3dea39ef35793c76L), D(unchecked((long)0xbdea39ef35793c76UL)) };
        static readonly double[] HalF = { 0.5, -0.5 };
        static readonly double InvLn2 = D(0x3ff71547652b82feL);
        static readonly double P1 = D(0x3FC555555555553EL), P2 = D(unchecked((long)0xBF66C16C16BEBD93UL)), P3 = D(0x3F11566AAF25DE2CL),
            P4 = D(unchecked((long)0xBEBBBD41C5D26BF1UL)), P5 = D(0x3E66376972BEA4D0L);
        static readonly double E = D(0x4005bf0a8b145769L);
        const double Huge = 1.0e+300;
        static readonly double Twom1000 = D(0x0170000000000000L), Two1023 = D(0x7fe0000000000000L);

        public static double Exp(double x)
        {
            double y, hi = 0.0, lo = 0.0, c, t, twopk;
            int k = 0, xsb;
            uint hx;
            hx = (uint)Yuksek(x);
            xsb = (int)((hx >> 31) & 1);
            hx &= 0x7fffffff;
            if (hx >= 0x40862E42)
            {
                if (hx >= 0x7ff00000)
                {
                    uint lx = Dusuk(x);
                    if (((hx & 0xfffff) | lx) != 0) return x + x;
                    return xsb == 0 ? x : 0.0;
                }
                if (x > OThreshold) return double.PositiveInfinity;
                if (x < UThreshold) return 0.0;
            }
            if (hx > 0x3fd62e42)
            {
                if (hx < 0x3FF0A2B2)
                {
                    if (x == 1.0) return E;
                    hi = x - Ln2HI[xsb];
                    lo = Ln2LO[xsb];
                    k = 1 - xsb - xsb;
                }
                else
                {
                    k = (int)(InvLn2 * x + HalF[xsb]);
                    t = k;
                    hi = x - t * Ln2HI[0];
                    lo = t * Ln2LO[0];
                }
                x = hi - lo;
            }
            else if (hx < 0x3e300000)
            {
                if (Huge + x > 1.0) return 1.0 + x;
            }
            else
            {
                k = 0;
            }
            t = x * x;
            if (k >= -1021) twopk = Kelimeler(0x3ff00000 + (k << 20), 0);
            else twopk = Kelimeler(0x3ff00000 + ((k + 1000) << 20), 0);
            c = x - t * (P1 + t * (P2 + t * (P3 + t * (P4 + t * P5))));
            if (k == 0) return 1.0 - ((x * c) / (c - 2.0) - x);
            y = 1.0 - ((lo - (x * c) / (2.0 - c)) - hi);
            if (k >= -1021)
            {
                if (k == 1024) return y * 2.0 * Two1023;
                return y * twopk;
            }
            return y * twopk * Twom1000;
        }
    }
}
