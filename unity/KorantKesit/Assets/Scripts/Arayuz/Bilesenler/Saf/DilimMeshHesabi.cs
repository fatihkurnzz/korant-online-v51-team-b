// CSS border-image'in uGUI karşılığı için dokuz dilim mesh hesabı (CiftOlcekliDilim.OnPopulateMesh bunu çağırır).
// uGUI Image.Sliced tek bir pixelsPerUnitMultiplier ile dört kenarı aynı oranda küçültür; web'de ise kenar kalınlığı
// (border-image-width) dilimden bağımsızdır: düğmede dilim 34/88, kalınlık 14px → dikey 34/28 = 1,214, yatay 88/28 = 3,143.
// Burada her kenarın çizim kalınlığı ayrı verilir; ayrıca:
//   · border-image-outset (taşma): dikdörtgen dışına büyütme,
//   · CSS çakışma kuralı: karşılıklı kalınlıklar kutuya sığmazsa HEPSİ tek oranla küçültülür
//     f = min(1, G/(sol+sağ), Y/(alt+üst)) (CSS Backgrounds 3 §6.4; Unity yalnız taşan ekseni küçültür),
//   · border-image-repeat "round": orta parça tam sayıda karoya bölünür (pencere çerçevesi "round stretch").
// Koordinatlar Unity yerel uzayı (y yukarı), UV'ler sprite atlas UV'si (DataUtility.GetOuterUV/GetInnerUV).
using System;
using System.Collections.Generic;

namespace Korant.Arayuz.Bilesenler
{
    public enum DilimTekrari
    {
        Esnet,
        Yuvarla,
    }

    public struct DilimDortgeni
    {
        public double X0, Y0, X1, Y1, U0, V0, U1, V1;
        public double Genislik => X1 - X0;
        public double Yukseklik => Y1 - Y0;
    }

    public struct DilimGirdisi
    {
        /// <summary>Çizilecek dikdörtgen (taşma hariç).</summary>
        public double X, Y, G, Yuk;

        /// <summary>Kenar çizim kalınlıkları (birim).</summary>
        public double CizimSol, CizimAlt, CizimSag, CizimUst;

        /// <summary>border-image-outset (birim).</summary>
        public double TasmaSol, TasmaAlt, TasmaSag, TasmaUst;

        /// <summary>Dış ve iç (dilim çizgileri) UV.</summary>
        public double U0, V0, U1, V1, IcU0, IcV0, IcU1, IcV1;

        /// <summary>Sprite border (doku pikseli) ve sprite boyutu: yalnız "round" karo genişliği için.</summary>
        public double DilimSol, DilimAlt, DilimSag, DilimUst, DokuG, DokuYuk;

        public bool Dolgu;
        public DilimTekrari YatayTekrar, DikeyTekrar;
    }

    public static class DilimMeshHesabi
    {
        /// <summary>Sprite border (doku px) ve kenar çarpanından çizim kalınlığı: border / (pixelsPerUnit * çarpan) — Image.Sliced ile aynı.</summary>
        public static double CizimKalinligi(double dilimPx, double pikselBirim, double carpan) =>
            pikselBirim <= 0 || carpan <= 0 ? 0 : dilimPx / (pikselBirim * carpan);

        /// <summary>Jetondaki çizim kalınlığından (CSS px) çarpan: dilim / (kalınlık × birim) — ppu_carpani alanıyla aynı.</summary>
        public static double Carpan(double dilimPx, double cizimCssPx, double birim) =>
            cizimCssPx <= 0 ? 0 : dilimPx / (cizimCssPx * birim);

        /// <summary>CSS çakışma ölçeği (taşma dahil kutuya göre).</summary>
        public static double CakismaOrani(double g, double yuk, double sol, double alt, double sag, double ust)
        {
            double f = 1;
            if (sol + sag > 0) f = Math.Min(f, g / (sol + sag));
            if (alt + ust > 0) f = Math.Min(f, yuk / (alt + ust));
            return Math.Max(0, f);
        }

        public static List<DilimDortgeni> Hesapla(in DilimGirdisi d)
        {
            var sonuc = new List<DilimDortgeni>(9);
            Hesapla(d, sonuc);
            return sonuc;
        }

        public static void Hesapla(in DilimGirdisi d, List<DilimDortgeni> sonuc)
        {
            sonuc.Clear();
            double x0 = d.X - d.TasmaSol, y0 = d.Y - d.TasmaAlt;
            double x3 = d.X + d.G + d.TasmaSag, y3 = d.Y + d.Yuk + d.TasmaUst;
            double g = x3 - x0, yuk = y3 - y0;
            if (g <= 0 || yuk <= 0) return;

            double f = CakismaOrani(g, yuk, d.CizimSol, d.CizimAlt, d.CizimSag, d.CizimUst);
            double sol = d.CizimSol * f, sag = d.CizimSag * f, alt = d.CizimAlt * f, ust = d.CizimUst * f;
            double[] xs = { x0, x0 + sol, x3 - sag, x3 };
            double[] ys = { y0, y0 + alt, y3 - ust, y3 };
            double[] us = { d.U0, d.IcU0, d.IcU1, d.U1 };
            double[] vs = { d.V0, d.IcV0, d.IcV1, d.V1 };

            // round: karo sayısı (her bant kendi kenarının ölçeğiyle; orta bant üst kenarınkiyle, yoksa alt — CSS kuralı)
            double ortaDokuG = d.DokuG - d.DilimSol - d.DilimSag, ortaDokuY = d.DokuYuk - d.DilimAlt - d.DilimUst;
            int nAlt = KaroSayisi(d.YatayTekrar, xs[2] - xs[1], ortaDokuG, alt, d.DilimAlt);
            int nUst = KaroSayisi(d.YatayTekrar, xs[2] - xs[1], ortaDokuG, ust, d.DilimUst);
            int nOrtaSatir = d.DilimUst > 0 && ust > 0 ? nUst : nAlt;
            int nSol = KaroSayisi(d.DikeyTekrar, ys[2] - ys[1], ortaDokuY, sol, d.DilimSol);
            int nSag = KaroSayisi(d.DikeyTekrar, ys[2] - ys[1], ortaDokuY, sag, d.DilimSag);
            int nOrtaSutun = d.DilimSol > 0 && sol > 0 ? nSol : nSag;

            for (int satir = 0; satir < 3; satir++)
            {
                for (int sutun = 0; sutun < 3; sutun++)
                {
                    if (satir == 1 && sutun == 1 && !d.Dolgu) continue;
                    double cx0 = xs[sutun], cx1 = xs[sutun + 1], cy0 = ys[satir], cy1 = ys[satir + 1];
                    if (cx1 - cx0 <= 1e-6 || cy1 - cy0 <= 1e-6) continue;
                    int nx = sutun == 1 ? (satir == 0 ? nAlt : satir == 2 ? nUst : nOrtaSatir) : 1;
                    int ny = satir == 1 ? (sutun == 0 ? nSol : sutun == 2 ? nSag : nOrtaSutun) : 1;
                    double kg = (cx1 - cx0) / nx, ky = (cy1 - cy0) / ny;
                    for (int j = 0; j < ny; j++)
                    for (int i = 0; i < nx; i++)
                    {
                        sonuc.Add(new DilimDortgeni
                        {
                            X0 = cx0 + kg * i,
                            X1 = i == nx - 1 ? cx1 : cx0 + kg * (i + 1),
                            Y0 = cy0 + ky * j,
                            Y1 = j == ny - 1 ? cy1 : cy0 + ky * (j + 1),
                            U0 = us[sutun],
                            U1 = us[sutun + 1],
                            V0 = vs[satir],
                            V1 = vs[satir + 1],
                        });
                    }
                }
            }
        }

        /// <summary>
        /// CSS round: karo ölçeği kenar kalınlığı / dilim; karo uzunluğu = orta doku uzunluğu × ölçek;
        /// sayı = max(1, yuvarla(uzunluk / karo)).
        /// </summary>
        public static int KaroSayisi(DilimTekrari tekrar, double uzunluk, double ortaDokuPx, double kenarKalinligi, double kenarDilimPx)
        {
            if (tekrar != DilimTekrari.Yuvarla || uzunluk <= 0 || ortaDokuPx <= 0 || kenarKalinligi <= 0 || kenarDilimPx <= 0) return 1;
            double karo = ortaDokuPx * (kenarKalinligi / kenarDilimPx);
            if (karo <= 1e-6) return 1;
            return Math.Max(1, (int)Math.Round(uzunluk / karo, MidpointRounding.AwayFromZero));
        }
    }
}
