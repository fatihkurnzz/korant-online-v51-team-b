// Küçük JSON okuyucu (Unity JsonUtility sözlük ve karışık dizi okuyamaz; tasarım jetonları ve vitrin düzeni böyle).
// Sonuç: Dictionary<string, object> (sıra korunur), List<object>, double, string, bool, null.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace Korant.Arayuz.Bilesenler
{
    public static class JsonCozucu
    {
        public static object Coz(string metin)
        {
            if (metin == null) throw new ArgumentNullException(nameof(metin));
            int i = 0;
            var deger = Deger(metin, ref i);
            Bosluk(metin, ref i);
            if (i != metin.Length) throw Hata(metin, i, "fazla karakter");
            return deger;
        }

        static object Deger(string s, ref int i)
        {
            Bosluk(s, ref i);
            if (i >= s.Length) throw Hata(s, i, "beklenmeyen son");
            char c = s[i];
            switch (c)
            {
                case '{': return Nesne(s, ref i);
                case '[': return Dizi(s, ref i);
                case '"': return Metin(s, ref i);
                case 't': Sabit(s, ref i, "true"); return true;
                case 'f': Sabit(s, ref i, "false"); return false;
                case 'n': Sabit(s, ref i, "null"); return null;
                case 'N': Sabit(s, ref i, "NaN"); return double.NaN; // Python json.dump NaN yazabilir
                default: return Sayi(s, ref i);
            }
        }

        static Dictionary<string, object> Nesne(string s, ref int i)
        {
            var d = new Dictionary<string, object>(StringComparer.Ordinal);
            i++;
            Bosluk(s, ref i);
            if (i < s.Length && s[i] == '}')
            {
                i++;
                return d;
            }

            while (true)
            {
                Bosluk(s, ref i);
                if (i >= s.Length || s[i] != '"') throw Hata(s, i, "anahtar bekleniyor");
                var anahtar = Metin(s, ref i);
                Bosluk(s, ref i);
                if (i >= s.Length || s[i] != ':') throw Hata(s, i, "':' bekleniyor");
                i++;
                d[anahtar] = Deger(s, ref i);
                Bosluk(s, ref i);
                if (i >= s.Length) throw Hata(s, i, "'}' bekleniyor");
                if (s[i] == ',')
                {
                    i++;
                    continue;
                }

                if (s[i] == '}')
                {
                    i++;
                    return d;
                }

                throw Hata(s, i, "',' ya da '}' bekleniyor");
            }
        }

        static List<object> Dizi(string s, ref int i)
        {
            var l = new List<object>();
            i++;
            Bosluk(s, ref i);
            if (i < s.Length && s[i] == ']')
            {
                i++;
                return l;
            }

            while (true)
            {
                l.Add(Deger(s, ref i));
                Bosluk(s, ref i);
                if (i >= s.Length) throw Hata(s, i, "']' bekleniyor");
                if (s[i] == ',')
                {
                    i++;
                    continue;
                }

                if (s[i] == ']')
                {
                    i++;
                    return l;
                }

                throw Hata(s, i, "',' ya da ']' bekleniyor");
            }
        }

        static string Metin(string s, ref int i)
        {
            i++;
            var sb = new StringBuilder();
            while (i < s.Length)
            {
                char c = s[i++];
                if (c == '"') return sb.ToString();
                if (c != '\\')
                {
                    sb.Append(c);
                    continue;
                }

                if (i >= s.Length) break;
                char k = s[i++];
                switch (k)
                {
                    case '"': sb.Append('"'); break;
                    case '\\': sb.Append('\\'); break;
                    case '/': sb.Append('/'); break;
                    case 'b': sb.Append('\b'); break;
                    case 'f': sb.Append('\f'); break;
                    case 'n': sb.Append('\n'); break;
                    case 'r': sb.Append('\r'); break;
                    case 't': sb.Append('\t'); break;
                    case 'u':
                        if (i + 4 > s.Length) throw Hata(s, i, "\\u kısa");
                        sb.Append((char)int.Parse(s.Substring(i, 4), NumberStyles.HexNumber, CultureInfo.InvariantCulture));
                        i += 4;
                        break;
                    default: throw Hata(s, i, "geçersiz kaçış");
                }
            }

            throw Hata(s, i, "kapanmayan metin");
        }

        static double Sayi(string s, ref int i)
        {
            int bas = i;
            while (i < s.Length && "+-0123456789.eE".IndexOf(s[i]) >= 0) i++;
            if (bas == i) throw Hata(s, i, "değer bekleniyor");
            return double.Parse(s.Substring(bas, i - bas), NumberStyles.Float, CultureInfo.InvariantCulture);
        }

        static void Sabit(string s, ref int i, string sabit)
        {
            if (string.CompareOrdinal(s, i, sabit, 0, sabit.Length) != 0) throw Hata(s, i, sabit + " bekleniyor");
            i += sabit.Length;
        }

        static void Bosluk(string s, ref int i)
        {
            while (i < s.Length && (s[i] == ' ' || s[i] == '\t' || s[i] == '\n' || s[i] == '\r' || s[i] == '﻿')) i++;
        }

        static FormatException Hata(string s, int i, string neden) => new FormatException("JSON: " + neden + " (konum " + i + ")");

        // ---- erişim yardımcıları ----

        public static Dictionary<string, object> Nesne(object o, string anahtar) =>
            o is Dictionary<string, object> d && d.TryGetValue(anahtar, out var v) ? v as Dictionary<string, object> : null;

        public static List<object> Dizi(object o, string anahtar) =>
            o is Dictionary<string, object> d && d.TryGetValue(anahtar, out var v) ? v as List<object> : null;

        public static string Metin(object o, string anahtar) =>
            o is Dictionary<string, object> d && d.TryGetValue(anahtar, out var v) ? v as string : null;

        public static double Sayi(object o, string anahtar, double varsayilan = double.NaN) =>
            o is Dictionary<string, object> d && d.TryGetValue(anahtar, out var v) && v is double x ? x : varsayilan;

        public static bool Var(object o, string anahtar) => o is Dictionary<string, object> d && d.ContainsKey(anahtar);
    }
}
