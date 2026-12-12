// ACT kapsam aracı: unity/tools/act_listesi.json (unity/tools/act_listesi.mjs üretir) ile komut tablosunu karşılaştırır.
// JSON'un yalnız "adlar" dizisi okunur; UnityEngine/JsonUtility gerekmesin diye küçük bir dizgi dizisi ayrıştırıcısı vardır.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace Korant.Arayuz
{
    public static class KomutKapsami
    {
        public static KomutKapsamRaporu Hesapla(KomutTablosu tablo, IReadOnlyList<string> webAdlari)
        {
            if (tablo == null) throw new ArgumentNullException(nameof(tablo));
            if (webAdlari == null) throw new ArgumentNullException(nameof(webAdlari));
            var web = new HashSet<string>(webAdlari, StringComparer.Ordinal);
            var kayitli = new List<string>();
            var eksik = new List<string>();
            foreach (var ad in web)
            {
                if (tablo.KayitliMi(ad)) kayitli.Add(ad);
                else eksik.Add(ad);
            }

            var yalniz = new List<string>();
            foreach (var ad in tablo.Adlar)
                if (!web.Contains(ad)) yalniz.Add(ad);
            kayitli.Sort(StringComparer.Ordinal);
            eksik.Sort(StringComparer.Ordinal);
            yalniz.Sort(StringComparer.Ordinal);
            return new KomutKapsamRaporu(web.Count, kayitli, eksik, yalniz);
        }

        /// <summary>act_listesi.json içeriğinden "adlar" dizisini okur.</summary>
        public static List<string> ActAdlariniOku(string json)
        {
            if (json == null) throw new ArgumentNullException(nameof(json));
            int i = json.IndexOf("\"adlar\"", StringComparison.Ordinal);
            if (i < 0) throw new FormatException("act_listesi: \"adlar\" anahtarı yok");
            i += 7;
            BoslukAtla(json, ref i);
            Bekle(json, ref i, ':');
            BoslukAtla(json, ref i);
            Bekle(json, ref i, '[');
            var sonuc = new List<string>(512);
            BoslukAtla(json, ref i);
            if (i < json.Length && json[i] == ']') return sonuc;
            while (true)
            {
                BoslukAtla(json, ref i);
                sonuc.Add(DizgiOku(json, ref i));
                BoslukAtla(json, ref i);
                if (i >= json.Length) throw new FormatException("act_listesi: dizi kapanmadı");
                char c = json[i++];
                if (c == ']') return sonuc;
                if (c != ',') throw new FormatException("act_listesi: beklenmeyen karakter '" + c + "'");
            }
        }

        static void BoslukAtla(string s, ref int i)
        {
            while (i < s.Length && char.IsWhiteSpace(s[i])) i++;
        }

        static void Bekle(string s, ref int i, char c)
        {
            if (i >= s.Length || s[i] != c) throw new FormatException("act_listesi: '" + c + "' bekleniyordu");
            i++;
        }

        static string DizgiOku(string s, ref int i)
        {
            Bekle(s, ref i, '"');
            var sb = new StringBuilder(24);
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
                char e = s[i++];
                switch (e)
                {
                    case 'n': sb.Append('\n'); break;
                    case 't': sb.Append('\t'); break;
                    case 'r': sb.Append('\r'); break;
                    case 'b': sb.Append('\b'); break;
                    case 'f': sb.Append('\f'); break;
                    case 'u':
                        if (i + 4 > s.Length) throw new FormatException("act_listesi: eksik \\u kaçışı");
                        sb.Append((char)int.Parse(s.Substring(i, 4), NumberStyles.HexNumber, CultureInfo.InvariantCulture));
                        i += 4;
                        break;
                    default: sb.Append(e); break; // \" \\ \/
                }
            }

            throw new FormatException("act_listesi: dizgi kapanmadı");
        }
    }
}
