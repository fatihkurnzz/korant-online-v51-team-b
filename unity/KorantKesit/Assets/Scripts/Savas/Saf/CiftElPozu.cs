using System;
using System.Numerics;

namespace Korant.Savas
{
    public enum CiftElTuru { Yok, Kilic, Balta }

    /// <summary>Omuzların orta noktasına göre metre, +Y yukarı, +Z ileri, +X karakterin sağı.</summary>
    public readonly struct CiftElPozu
    {
        public readonly Vector3 Sag, Sol, Eksen;
        public Vector3 Uc(float uzunluk) => Sag + Eksen * uzunluk;

        CiftElPozu(Vector3 merkez, Vector3 eksen, float aralik)
        {
            Eksen = Vector3.Normalize(eksen);
            Sag = merkez + Eksen * (aralik * 0.5f);
            Sol = merkez - Eksen * (aralik * 0.5f);
        }

        static float Yumusat(float t)
        {
            t = Math.Clamp(t, 0f, 1f);
            return t * t * (3f - 2f * t);
        }

        // Aralık silahın gerçek iki kavrama merkezi arasındaki mesafe. Boya göre silahı uzatma.
        public static bool Ornekle(CiftElTuru tur, float boy, float aralik, AnimasyonAdi ad,
            float zaman, float vurus, out CiftElPozu poz)
        {
            poz = default;
            if ((tur != CiftElTuru.Kilic && tur != CiftElTuru.Balta) ||
                !(boy > 0f && boy < float.PositiveInfinity && aralik > 0f && aralik < boy) ||
                !(zaman >= 0f && zaman <= 1f) || !(vurus >= 0f && vurus <= 1f)) return false;

            bool kilic = tur == CiftElTuru.Kilic;
            float olcek = boy / 1.8f;
            Vector3 merkez = new Vector3(0f, kilic ? -0.335f : -0.32f, 0.33f);
            Vector3 yon = kilic ? new Vector3(0.76f, 0.81f, 0.23f) : new Vector3(0.86f, 0.57f, 0.18f);
            if (ad == AnimasyonAdi.Saldiri1 || ad == AnimasyonAdi.Saldiri2)
            {
                // Aynı savaş saatini izle. Temasın öncesinde kur, sonrasında kabzayı gövde önüne geri al.
                float an = vurus > 0f && vurus < 1f ? vurus : 0.5f;
                float kur = an * 0.45f;
                float yuk = Yumusat(zaman / kur) - Yumusat((zaman - kur) / (an - kur));
                float darbe = Yumusat((zaman - kur) / (an - kur)) - Yumusat((zaman - an) / (1f - an));
                bool agir = ad == AnimasyonAdi.Saldiri2;
                var hazirYon = new Vector3(0.65f, 0.73f, 0.23f);
                var hazirKayma = new Vector3(0.07f, agir ? 0.28f : 0.18f, -0.02f);
                if (!kilic && agir)
                {
                    // Sağ avuç göz hizasının yaklaşık 3,5 cm üstünde. Sap aralığı metre olarak sabit kalır.
                    hazirYon = Vector3.Normalize(new Vector3(0.43f, 0.89f, 0.16f));
                    float sagY = 0.223f * (boy / 1.775f) + 0.035f;
                    float ortaY = sagY - hazirYon.Y * aralik * 0.5f;
                    hazirKayma = new Vector3(0.035f, ortaY / olcek - merkez.Y, -0.02f);
                }
                merkez += hazirKayma * yuk
                    + (kilic ? new Vector3(-0.035f, 0.14f, 0.06f) : new Vector3(0.04f, 0.19f, 0.045f)) * darbe;
                yon = yon * (1f - yuk - darbe) + hazirYon * yuk
                    + new Vector3(kilic ? -0.26f : 0.36f, agir ? -0.23f : -0.08f, 0.93f) * darbe;
            }
            poz = new CiftElPozu(merkez * olcek, yon, aralik);
            return true;
        }

        // İki kemikli zincir. Erişilemeyen konumda kemik boyu veya silah uzunluğu değiştirilmez.
        public static bool Dirsek(Vector3 omuz, Vector3 bilek, float ust, float alt,
            Vector3 disYon, out Vector3 dirsek)
        {
            dirsek = default;
            Vector3 fark = bilek - omuz;
            float mesafe = fark.Length();
            if (!(ust > 0f && alt > 0f && mesafe > Math.Abs(ust - alt) + 1e-5f && mesafe < ust + alt - 1e-5f))
                return false;
            Vector3 yon = fark / mesafe;
            Vector3 dis = disYon - Vector3.Dot(disYon, yon) * yon;
            if (!(dis.LengthSquared() > 1e-8f && dis.LengthSquared() < float.PositiveInfinity)) return false;
            float izd = (ust * ust - alt * alt + mesafe * mesafe) / (2f * mesafe);
            float h2 = ust * ust - izd * izd;
            if (!(h2 > 0f && h2 < float.PositiveInfinity)) return false;
            dirsek = omuz + yon * izd + Vector3.Normalize(dis) * (float)Math.Sqrt(h2);
            return true;
        }
    }
}
