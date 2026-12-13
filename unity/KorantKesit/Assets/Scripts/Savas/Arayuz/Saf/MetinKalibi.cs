// Ayırmasız metin yazımı: KarakterYazici sabit char[] tamponu doldurur (TMP_Text.SetCharArray ile verilir);
// MetinKalibi jeton örnek metninden ("692 / 692", "Sv. 1", "Dalga 1 / 3", "KRİTİK 256") türetilen "{0} / {1}" biçimli kalıptır.
// Sayılar tr-TR biçiminde (binlik ayırıcı nokta; web sayiB / toLocaleString('tr-TR')).
using System;
using System.Collections.Generic;
using System.Text;
using System.Text.RegularExpressions;

namespace Korant.Savas.Arayuz
{
    public sealed class KarakterYazici
    {
        public readonly char[] Tampon;
        public int Uzunluk;

        public KarakterYazici(int kapasite = 64) => Tampon = new char[kapasite];

        public KarakterYazici Sifirla()
        {
            Uzunluk = 0;
            return this;
        }

        public KarakterYazici Ekle(char c)
        {
            if (Uzunluk < Tampon.Length) Tampon[Uzunluk++] = c;
            return this;
        }

        public KarakterYazici Ekle(string s)
        {
            if (s == null) return this;
            for (int i = 0; i < s.Length; i++) Ekle(s[i]);
            return this;
        }

        /// <summary>Tamsayı, tr-TR binlik ayırıcı ('.'); 4 basamaktan azsa ayırıcısız.</summary>
        public KarakterYazici Sayi(long n, char binlik = '.')
        {
            if (n < 0)
            {
                Ekle('-');
                n = -n;
            }

            int bas = Uzunluk, basamak = 0;
            do
            {
                if (basamak > 0 && basamak % 3 == 0 && binlik != '\0') Ekle(binlik);
                Ekle((char)('0' + (int)(n % 10)));
                n /= 10;
                basamak++;
            } while (n > 0);

            Array.Reverse(Tampon, bas, Uzunluk - bas);
            return this;
        }

        public override string ToString() => new string(Tampon, 0, Uzunluk);
    }

    [Serializable]
    public sealed class MetinKalibi
    {
        public string kalip;
        [NonSerialized] string[] _parcalar;
        [NonSerialized] int[] _yer;

        public MetinKalibi() { }

        public MetinKalibi(string kalip) => this.kalip = kalip;

        static readonly Regex SayiDeseni = new Regex(@"\d{1,3}(?:\.\d{3})+|\d+");

        /// <summary>Örnek metindeki sayıları sırayla {0},{1}… ile değiştirir ("Sv. 1" → "Sv. {0}").</summary>
        public static MetinKalibi OrnektenTuret(string ornek)
        {
            if (ornek == null) return null;
            int i = 0;
            var k = SayiDeseni.Replace(ornek, _ => "{" + i++ + "}");
            return new MetinKalibi(k);
        }

        public int YerSayisi
        {
            get
            {
                Hazirla();
                return _yer.Length;
            }
        }

        void Hazirla()
        {
            if (_parcalar != null) return;
            var parcalar = new List<string>();
            var yer = new List<int>();
            var s = kalip ?? "";
            var sb = new StringBuilder();
            for (int i = 0; i < s.Length; i++)
            {
                if (s[i] == '{')
                {
                    int kapa = s.IndexOf('}', i);
                    if (kapa > i && int.TryParse(s.Substring(i + 1, kapa - i - 1), out var no))
                    {
                        parcalar.Add(sb.ToString());
                        sb.Clear();
                        yer.Add(no);
                        i = kapa;
                        continue;
                    }
                }

                sb.Append(s[i]);
            }

            parcalar.Add(sb.ToString());
            _parcalar = parcalar.ToArray();
            _yer = yer.ToArray();
        }

        /// <summary>Kalıbı yazar; {n} yerine n. sayı (yoksa boş).</summary>
        public void Yaz(KarakterYazici y, long a = 0, long b = 0, long c = 0)
        {
            Hazirla();
            for (int i = 0; i < _parcalar.Length; i++)
            {
                y.Ekle(_parcalar[i]);
                if (i >= _yer.Length) break;
                y.Sayi(_yer[i] == 0 ? a : _yer[i] == 1 ? b : c);
            }
        }

        /// <summary>Kalıptaki sabit metin (sayısız kalıp: "Direndi", "◈ Emildi").</summary>
        public string Sabit
        {
            get
            {
                Hazirla();
                return _yer.Length == 0 ? _parcalar[0] : null;
            }
        }

        public override string ToString() => kalip;
    }
}
