// Türkçe büyük/küçük harf ve web ile aynı sayı biçimi. Kültür (CultureInfo) KULLANILMAZ: cihaz dili ne olursa olsun aynı sonuç
// çıksın, IL2CPP'de kültür verisi eksik olsa da bozulmasın diye kurallar burada elle yazılıdır.
//
// Sayı biçimi web karşılıkları (Intl.NumberFormat varsayılanları; testler Node çıktısıyla karşılaştırıldı):
//   Sayi(n)      ↔ ui-core.js  fmt = n => Math.round(n).toLocaleString('tr-TR')      1234.5 → "1.235", -0.4 → "-0"
//   Ondalik(n)   ↔ i18n.js     fmtNum(n)  (en çok 3 ondalık, yarım sıfırdan uzağa)     1234.5678 → "1.234,568"
//   Yuzde(v, h)  ↔ i18n.js     fmtPct(v, h)                                          0.155, 1 → "%15,5" (en: "15.5%")
// Türkçede binlik "." ondalık ","; İngilizcede binlik "," ondalık ".". Yüzde işareti Türkçede başta ("%15", "-%5").
// Sınır: çok büyük sayılarda (|n| ≥ 1e15) ve 15'ten fazla anlamlı basamakta double→decimal dönüşümü yüzünden son basamaklar
// web'den ayrılabilir; oyunda böyle değer gösterilmez.
using System;

namespace Korant.Arayuz
{
    public static class MetinYardimci
    {
        /// <summary>Biçimlenmiş bir sayının en çok uzunluğu (char tamponları bu boyda olursa yeter).</summary>
        public const int AzamiSayiUzunlugu = 64;

        // ---------- Büyük / küçük harf (tr-TR) ----------

        public static char BuyukHarf(char c)
        {
            if (c == 'i') return 'İ';
            if (c == 'ı') return 'I';
            return char.ToUpperInvariant(c);
        }

        public static char KucukHarf(char c)
        {
            if (c == 'I') return 'ı';
            if (c == 'İ') return 'i';
            return char.ToLowerInvariant(c);
        }

        /// <summary>Türkçe büyük harf: "i" → "İ", "ı" → "I", "ß" → "SS" (JS toLocaleUpperCase('tr') ile aynı). Değişmeyen metin aynen döner.</summary>
        public static string BuyukHarf(string s)
        {
            if (string.IsNullOrEmpty(s)) return s;
            int ek = 0;
            bool degisti = false;
            for (int i = 0; i < s.Length; i++)
            {
                char c = s[i];
                if (c == 'ß')
                {
                    ek++;
                    degisti = true;
                }
                else if (BuyukHarf(c) != c) degisti = true;
            }

            if (!degisti) return s;
            var t = new char[s.Length + ek];
            int j = 0;
            for (int i = 0; i < s.Length; i++)
            {
                char c = s[i];
                if (c == 'ß')
                {
                    t[j++] = 'S';
                    t[j++] = 'S';
                }
                else t[j++] = BuyukHarf(c);
            }

            return new string(t);
        }

        /// <summary>Türkçe küçük harf: "I" → "ı", "İ" → "i".</summary>
        public static string KucukHarf(string s)
        {
            if (string.IsNullOrEmpty(s)) return s;
            int i = 0;
            while (i < s.Length && KucukHarf(s[i]) == s[i]) i++;
            if (i == s.Length) return s;
            var t = s.ToCharArray();
            for (; i < t.Length; i++) t[i] = KucukHarf(t[i]);
            return new string(t);
        }

        /// <summary>Yalnız ilk harfi Türkçe kurala göre büyütür.</summary>
        public static string IlkHarfBuyuk(string s)
        {
            if (string.IsNullOrEmpty(s)) return s;
            char b = BuyukHarf(s[0]);
            if (b == s[0] || s[0] == 'ß') return s;
            return b + s.Substring(1);
        }

        /// <summary>Tampondaki karakterleri yerinde büyütür (tahsissiz; "ß" tek harf kalır).</summary>
        public static void BuyukHarf(Span<char> metin)
        {
            for (int i = 0; i < metin.Length; i++) metin[i] = BuyukHarf(metin[i]);
        }

        // ---------- Sayı ----------

        /// <summary>JavaScript Math.round: en yakın tamsayı, tam yarım +∞ yönüne; (-0.5, 0) aralığı -0 verir.</summary>
        public static double JsYuvarla(double x)
        {
            if (double.IsNaN(x) || double.IsInfinity(x)) return x;
            double f = Math.Floor(x);
            double r = x - f >= 0.5 ? f + 1 : f;
            if (r == 0 && (x < 0 || EksiSifirMi(x))) return -0.0;
            return r;
        }

        /// <summary>web fmt: Math.round + binlik ayraç ("1.235").</summary>
        public static string Sayi(double sayi, Dil dil = Dil.Turkce)
        {
            Span<char> t = stackalloc char[AzamiSayiUzunlugu];
            int n = SayiYaz(sayi, t, dil);
            return new string(t.Slice(0, n));
        }

        /// <summary>web fmtNum: en çok <paramref name="azamiOndalik"/> ondalık, sondaki sıfırlar atılır ("1.234,5").</summary>
        public static string Ondalik(double sayi, int azamiOndalik = 3, int asgariOndalik = 0, Dil dil = Dil.Turkce)
        {
            Span<char> t = stackalloc char[AzamiSayiUzunlugu];
            int n = OndalikYaz(sayi, t, azamiOndalik, asgariOndalik, dil);
            return new string(t.Slice(0, n));
        }

        /// <summary>web fmtPct: oran (0.15) yüzde olarak ("%15"; İngilizce "15%").</summary>
        public static string Yuzde(double oran, int hane = 0, Dil dil = Dil.Turkce)
        {
            Span<char> t = stackalloc char[AzamiSayiUzunlugu];
            int n = YuzdeYaz(oran, t, hane, dil);
            return new string(t.Slice(0, n));
        }

        /// <summary>Sayi'nın tahsissiz biçimi: hedefe yazar, yazılan uzunluğu döndürür.</summary>
        public static int SayiYaz(double sayi, Span<char> hedef, Dil dil = Dil.Turkce)
        {
            return Bicimle(JsYuvarla(sayi), hedef, 0, 0, dil, false);
        }

        /// <summary>Ondalik'ın tahsissiz biçimi.</summary>
        public static int OndalikYaz(double sayi, Span<char> hedef, int azamiOndalik = 3, int asgariOndalik = 0, Dil dil = Dil.Turkce)
        {
            return Bicimle(sayi, hedef, azamiOndalik, asgariOndalik, dil, false);
        }

        /// <summary>Yuzde'nin tahsissiz biçimi.</summary>
        public static int YuzdeYaz(double oran, Span<char> hedef, int hane = 0, Dil dil = Dil.Turkce)
        {
            return Bicimle(oran, hedef, hane, 0, dil, true);
        }

        static bool EksiSifirMi(double x) => x == 0 && BitConverter.DoubleToInt64Bits(x) < 0;

        static int Bicimle(double sayi, Span<char> hedef, int azami, int asgari, Dil dil, bool yuzde)
        {
            if (azami < 0) azami = 0;
            if (azami > 15) azami = 15;
            if (asgari < 0) asgari = 0;
            if (asgari > azami) asgari = azami;
            Span<char> t = stackalloc char[AzamiSayiUzunlugu];
            int n = 0;
            bool tr = dil == Dil.Turkce;
            char binlik = tr ? '.' : ',';
            char ondalik = tr ? ',' : '.';

            if (double.IsNaN(sayi))
            {
                t[n++] = 'N';
                t[n++] = 'a';
                t[n++] = 'N';
                return Kopyala(t, n, hedef);
            }

            bool eksi = sayi < 0 || EksiSifirMi(sayi);
            if (eksi) t[n++] = '-';
            if (yuzde && tr) t[n++] = '%';
            double mutlak = Math.Abs(sayi);
            double olcek = yuzde ? 100 : 1;

            if (double.IsInfinity(mutlak))
            {
                t[n++] = '∞';
            }
            else if (mutlak * olcek >= 7.9e27)
            {
                // decimal sınırının üstü (oyunda olmayan bir durum): tamsayı basamakları, çok uzunsa bilimsel gösterim
                string s = (mutlak * olcek).ToString("F0", System.Globalization.CultureInfo.InvariantCulture);
                if (s.Length <= 40) n = TamsayiYaz(s, t, n, binlik);
                else foreach (char c in (mutlak * olcek).ToString("R", System.Globalization.CultureInfo.InvariantCulture)) t[n++] = c;
            }
            else
            {
                // yüzde çarpımı decimal'de yapılır: 0.155 × 100 = 15.5 (double'da 15.500000000000002 olurdu; Intl de ondalık çarpar)
                decimal d = (decimal)mutlak;
                if (yuzde) d *= 100;
                d = Math.Round(d, azami, MidpointRounding.AwayFromZero);
                decimal tam = decimal.Truncate(d);
                decimal kesir = d - tam;
                n = TamsayiYaz(tam, t, n, binlik);

                // ondalık basamaklar (en çok "azami"), sondaki sıfırlar "asgari"ye kadar atılır
                Span<char> b = stackalloc char[16];
                int bn = 0;
                for (int i = 0; i < azami; i++)
                {
                    kesir *= 10;
                    int basamak = (int)decimal.Truncate(kesir);
                    kesir -= basamak;
                    b[bn++] = (char)('0' + basamak);
                }

                while (bn > asgari && b[bn - 1] == '0') bn--;
                if (bn > 0)
                {
                    t[n++] = ondalik;
                    for (int i = 0; i < bn; i++) t[n++] = b[i];
                }
            }

            if (yuzde && !tr) t[n++] = '%';
            return Kopyala(t, n, hedef);
        }

        static int TamsayiYaz(decimal tam, Span<char> t, int n, char binlik)
        {
            Span<char> ters = stackalloc char[40];
            int k = 0;
            if (tam == 0) ters[k++] = '0';
            while (tam > 0)
            {
                decimal bolum = decimal.Truncate(tam / 10);
                int basamak = (int)(tam - bolum * 10);
                ters[k++] = (char)('0' + basamak);
                tam = bolum;
            }

            for (int i = k - 1; i >= 0; i--)
            {
                t[n++] = ters[i];
                if (i > 0 && i % 3 == 0) t[n++] = binlik;
            }

            return n;
        }

        static int TamsayiYaz(string basamaklar, Span<char> t, int n, char binlik)
        {
            int k = basamaklar.Length;
            for (int i = 0; i < k; i++)
            {
                t[n++] = basamaklar[i];
                int kalan = k - 1 - i;
                if (kalan > 0 && kalan % 3 == 0) t[n++] = binlik;
            }

            return n;
        }

        static int Kopyala(Span<char> kaynak, int n, Span<char> hedef)
        {
            if (hedef.Length < n) throw new ArgumentException("hedef tampon kısa: en az " + n + " karakter gerekli", nameof(hedef));
            kaynak.Slice(0, n).CopyTo(hedef);
            return n;
        }
    }
}
