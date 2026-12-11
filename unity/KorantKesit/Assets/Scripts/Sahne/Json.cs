// Küçük JSON çözücü + sözlük erişim yardımcıları.
// Çıktı biçimi motorun (Korant.Motor) olay sözlükleriyle aynıdır:
// Dictionary<string,object> / List<object> / double / string / bool / null.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace Korant.Sahne
{
    public static class Json
    {
        public static object Coz(string metin)
        {
            if (string.IsNullOrEmpty(metin)) return null;
            var c = new Cozucu(metin);
            var v = c.Deger();
            return v;
        }

        sealed class Cozucu
        {
            readonly string s;
            int i;
            public Cozucu(string metin) { s = metin; i = 0; }

            void Bosluk()
            {
                while (i < s.Length && (s[i] == ' ' || s[i] == '\t' || s[i] == '\n' || s[i] == '\r' || s[i] == '﻿')) i++;
            }

            public object Deger()
            {
                Bosluk();
                if (i >= s.Length) throw new FormatException("JSON beklenmedik son");
                char ch = s[i];
                switch (ch)
                {
                    case '{': return Nesne();
                    case '[': return Dizi();
                    case '"': return Metin();
                    case 't': Bekle("true"); return true;
                    case 'f': Bekle("false"); return false;
                    case 'n': Bekle("null"); return null;
                    default: return Sayi();
                }
            }

            void Bekle(string k)
            {
                if (string.CompareOrdinal(s, i, k, 0, k.Length) != 0) throw new FormatException("JSON: '" + k + "' bekleniyordu @" + i);
                i += k.Length;
            }

            Dictionary<string, object> Nesne()
            {
                var d = new Dictionary<string, object>();
                i++; // {
                Bosluk();
                if (i < s.Length && s[i] == '}') { i++; return d; }
                while (true)
                {
                    Bosluk();
                    string anahtar = Metin();
                    Bosluk();
                    if (i >= s.Length || s[i] != ':') throw new FormatException("JSON: ':' bekleniyordu @" + i);
                    i++;
                    d[anahtar] = Deger();
                    Bosluk();
                    if (i >= s.Length) throw new FormatException("JSON: nesne kapanmadı");
                    if (s[i] == ',') { i++; continue; }
                    if (s[i] == '}') { i++; return d; }
                    throw new FormatException("JSON: ',' ya da '}' bekleniyordu @" + i);
                }
            }

            List<object> Dizi()
            {
                var l = new List<object>();
                i++; // [
                Bosluk();
                if (i < s.Length && s[i] == ']') { i++; return l; }
                while (true)
                {
                    l.Add(Deger());
                    Bosluk();
                    if (i >= s.Length) throw new FormatException("JSON: dizi kapanmadı");
                    if (s[i] == ',') { i++; continue; }
                    if (s[i] == ']') { i++; return l; }
                    throw new FormatException("JSON: ',' ya da ']' bekleniyordu @" + i);
                }
            }

            string Metin()
            {
                if (s[i] != '"') throw new FormatException("JSON: '\"' bekleniyordu @" + i);
                i++;
                var sb = new StringBuilder();
                while (i < s.Length)
                {
                    char ch = s[i++];
                    if (ch == '"') return sb.ToString();
                    if (ch != '\\') { sb.Append(ch); continue; }
                    if (i >= s.Length) break;
                    char e = s[i++];
                    switch (e)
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
                            sb.Append((char)int.Parse(s.Substring(i, 4), NumberStyles.HexNumber, CultureInfo.InvariantCulture));
                            i += 4;
                            break;
                        default: sb.Append(e); break;
                    }
                }
                throw new FormatException("JSON: metin kapanmadı");
            }

            object Sayi()
            {
                int bas = i;
                while (i < s.Length && "+-0123456789.eE".IndexOf(s[i]) >= 0) i++;
                if (i == bas) throw new FormatException("JSON: beklenmedik karakter '" + s[i] + "' @" + i);
                return double.Parse(s.Substring(bas, i - bas), NumberStyles.Float, CultureInfo.InvariantCulture);
            }
        }
    }

    /// <summary>Olay/meta sözlüklerine güvenli erişim (motorun ve JSON'un değer türleri için).</summary>
    public static class V
    {
        public static object Al(IDictionary<string, object> d, string k)
        {
            if (d == null) return null;
            object v;
            return d.TryGetValue(k, out v) ? v : null;
        }

        public static bool Var(IDictionary<string, object> d, string k) => d != null && d.ContainsKey(k) && d[k] != null;

        public static string Str(IDictionary<string, object> d, string k, string vars = null)
        {
            var v = Al(d, k);
            if (v == null) return vars;
            if (v is string s) return s;
            if (v is double db) return db.ToString(CultureInfo.InvariantCulture);
            return Convert.ToString(v, CultureInfo.InvariantCulture);
        }

        public static double Dbl(object v, double vars = 0)
        {
            if (v == null) return vars;
            if (v is double d) return d;
            if (v is bool b) return b ? 1 : 0;
            if (v is string s)
            {
                double r;
                return double.TryParse(s, NumberStyles.Float, CultureInfo.InvariantCulture, out r) ? r : vars;
            }
            if (v is IConvertible) { try { return Convert.ToDouble(v, CultureInfo.InvariantCulture); } catch { return vars; } }
            return vars;
        }

        public static double Dbl(IDictionary<string, object> d, string k, double vars = 0) => Dbl(Al(d, k), vars);
        public static int Int(IDictionary<string, object> d, string k, int vars = 0) => Var(d, k) ? (int)Math.Round(Dbl(Al(d, k), vars)) : vars;
        public static int Int(object v, int vars = 0) => v == null ? vars : (int)Math.Round(Dbl(v, vars));

        public static bool Bool(IDictionary<string, object> d, string k, bool vars = false)
        {
            var v = Al(d, k);
            if (v == null) return vars;
            if (v is bool b) return b;
            if (v is double db) return db != 0;
            if (v is string s) return s.Length > 0 && s != "false" && s != "0";
            return true;
        }

        public static Dictionary<string, object> Sozluk(object v)
        {
            if (v == null) return null;
            if (v is Dictionary<string, object> d) return d;
            if (v is IDictionary id)
            {
                var r = new Dictionary<string, object>();
                foreach (DictionaryEntry e in id) r[Convert.ToString(e.Key, CultureInfo.InvariantCulture)] = Normal(e.Value);
                return r;
            }
            return null;
        }

        public static Dictionary<string, object> Sozluk(IDictionary<string, object> d, string k) => Sozluk(Al(d, k));

        public static List<object> Liste(object v)
        {
            if (v == null || v is string) return null;
            if (v is List<object> l) return l;
            if (v is IEnumerable en)
            {
                var r = new List<object>();
                foreach (var x in en) r.Add(Normal(x));
                return r;
            }
            return null;
        }

        public static List<object> Liste(IDictionary<string, object> d, string k) => Liste(Al(d, k));

        public static List<Dictionary<string, object>> SozlukListesi(IDictionary<string, object> d, string k)
        {
            var r = new List<Dictionary<string, object>>();
            var l = Liste(d, k);
            if (l == null) return r;
            foreach (var x in l) { var s = Sozluk(x); if (s != null) r.Add(s); }
            return r;
        }

        public static List<int> IntListesi(IDictionary<string, object> d, string k)
        {
            var r = new List<int>();
            var l = Liste(d, k);
            if (l == null) return r;
            foreach (var x in l) r.Add(Int(x));
            return r;
        }

        /// <summary>Herhangi bir .NET değerini JSON biçimli değere çevirir (sayılar double).</summary>
        public static object Normal(object v)
        {
            if (v == null || v is string || v is bool || v is double) return v;
            if (v is IDictionary) return Sozluk(v);
            if (v is IEnumerable) return Liste(v);
            if (v is IConvertible) { try { return Convert.ToDouble(v, CultureInfo.InvariantCulture); } catch { return v.ToString(); } }
            return v.ToString();
        }
    }
}
