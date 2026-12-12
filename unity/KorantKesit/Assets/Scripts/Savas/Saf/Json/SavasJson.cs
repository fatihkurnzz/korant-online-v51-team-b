// Küçük JSON çözücü. Çıktı biçimi motorun olay sözlükleriyle (Korant.Motor.JsDonusturucu) birebir aynıdır:
// Dictionary<string, object> / List<object> / double / string / bool / null. Anahtar sırası korunmaz (gerekmez).
// Yalnız yükleme anında ve testlerde kullanılır (kurulum.json, karakter_kimlikleri.json, Node kayıtları); kare döngüsünde değil.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace Korant.Savas
{
    public static class SavasJson
    {
        public static object Coz(string metin)
        {
            if (metin == null) throw new ArgumentNullException(nameof(metin));
            var c = new Cozucu(metin);
            var v = c.Deger();
            c.Bosluk();
            if (!c.Bitti) throw new FormatException("JSON: fazladan içerik @" + c.Konum);
            return v;
        }

        public static Dictionary<string, object> Nesne(string metin) =>
            Coz(metin) as Dictionary<string, object> ?? throw new FormatException("JSON: kök nesne değil");

        public static List<object> Dizi(string metin) =>
            Coz(metin) as List<object> ?? throw new FormatException("JSON: kök dizi değil");

        // ---- Sözlük erişimi (yükleme kodu için; olay ayrıştırıcı kendi denetimli okuyucusunu kullanır) ----

        public static object Al(Dictionary<string, object> d, string k) => d != null && d.TryGetValue(k, out var v) ? v : null;

        public static string Metin(Dictionary<string, object> d, string k, string vars = null) => Al(d, k) is string s ? s : vars;

        public static double Sayi(Dictionary<string, object> d, string k, double vars = 0) => Al(d, k) is double x ? x : vars;

        public static int Tam(Dictionary<string, object> d, string k, int vars = 0) => Al(d, k) is double x ? (int)Math.Round(x) : vars;

        public static bool Mantik(Dictionary<string, object> d, string k, bool vars = false) => Al(d, k) is bool b ? b : vars;

        public static List<object> Liste(Dictionary<string, object> d, string k) => Al(d, k) as List<object>;

        public static Dictionary<string, object> Sozluk(Dictionary<string, object> d, string k) => Al(d, k) as Dictionary<string, object>;

        sealed class Cozucu
        {
            readonly string _s;
            int _i;

            public Cozucu(string s) { _s = s; }

            public bool Bitti => _i >= _s.Length;
            public int Konum => _i;

            public void Bosluk()
            {
                while (_i < _s.Length)
                {
                    char c = _s[_i];
                    if (c == ' ' || c == '\t' || c == '\n' || c == '\r' || c == '﻿') _i++;
                    else break;
                }
            }

            public object Deger()
            {
                Bosluk();
                if (_i >= _s.Length) throw new FormatException("JSON: beklenmedik son");
                switch (_s[_i])
                {
                    case '{': return Nesne();
                    case '[': return Dizi();
                    case '"': return Metin();
                    case 't': Sabit("true"); return true;
                    case 'f': Sabit("false"); return false;
                    case 'n': Sabit("null"); return null;
                    default: return Sayi();
                }
            }

            void Sabit(string k)
            {
                if (string.CompareOrdinal(_s, _i, k, 0, k.Length) != 0) throw new FormatException("JSON: '" + k + "' bekleniyordu @" + _i);
                _i += k.Length;
            }

            Dictionary<string, object> Nesne()
            {
                var d = new Dictionary<string, object>(StringComparer.Ordinal);
                _i++;
                Bosluk();
                if (_i < _s.Length && _s[_i] == '}') { _i++; return d; }
                while (true)
                {
                    Bosluk();
                    if (_i >= _s.Length || _s[_i] != '"') throw new FormatException("JSON: anahtar bekleniyordu @" + _i);
                    string anahtar = Metin();
                    Bosluk();
                    if (_i >= _s.Length || _s[_i] != ':') throw new FormatException("JSON: ':' bekleniyordu @" + _i);
                    _i++;
                    d[anahtar] = Deger();
                    Bosluk();
                    if (_i >= _s.Length) throw new FormatException("JSON: nesne kapanmadı");
                    char c = _s[_i++];
                    if (c == ',') continue;
                    if (c == '}') return d;
                    throw new FormatException("JSON: ',' ya da '}' bekleniyordu @" + (_i - 1));
                }
            }

            List<object> Dizi()
            {
                var l = new List<object>();
                _i++;
                Bosluk();
                if (_i < _s.Length && _s[_i] == ']') { _i++; return l; }
                while (true)
                {
                    l.Add(Deger());
                    Bosluk();
                    if (_i >= _s.Length) throw new FormatException("JSON: dizi kapanmadı");
                    char c = _s[_i++];
                    if (c == ',') continue;
                    if (c == ']') return l;
                    throw new FormatException("JSON: ',' ya da ']' bekleniyordu @" + (_i - 1));
                }
            }

            string Metin()
            {
                _i++; // "
                int bas = _i;
                // Kaçışsız metinlerde (çoğunluk) StringBuilder ayırma
                while (_i < _s.Length && _s[_i] != '"' && _s[_i] != '\\') _i++;
                if (_i < _s.Length && _s[_i] == '"') { var r = _s.Substring(bas, _i - bas); _i++; return r; }
                var sb = new StringBuilder(_s, bas, _i - bas, (_i - bas) + 16);
                while (_i < _s.Length)
                {
                    char c = _s[_i++];
                    if (c == '"') return sb.ToString();
                    if (c != '\\') { sb.Append(c); continue; }
                    if (_i >= _s.Length) break;
                    char e = _s[_i++];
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
                            if (_i + 4 > _s.Length) throw new FormatException("JSON: eksik \\u kaçışı");
                            sb.Append((char)int.Parse(_s.Substring(_i, 4), NumberStyles.HexNumber, CultureInfo.InvariantCulture));
                            _i += 4;
                            break;
                        default: throw new FormatException("JSON: geçersiz kaçış \\" + e);
                    }
                }
                throw new FormatException("JSON: metin kapanmadı");
            }

            double Sayi()
            {
                int bas = _i;
                while (_i < _s.Length)
                {
                    char c = _s[_i];
                    if ((c >= '0' && c <= '9') || c == '-' || c == '+' || c == '.' || c == 'e' || c == 'E') _i++;
                    else break;
                }
                if (_i == bas) throw new FormatException("JSON: beklenmedik karakter '" + _s[_i] + "' @" + _i);
                return double.Parse(_s.Substring(bas, _i - bas), NumberStyles.Float, CultureInfo.InvariantCulture);
            }
        }
    }
}
