// UC-05 · Web ilerleme örneklerinin Jint tekrarı (yalnız test; ürün koduna dokunmaz).
// Her örnek: web dışa aktarım kaydı (v2) + Unity DunyaOrtami kuralıyla (zaman, tohum) yazılmış düz dünya komutları + Node'un beklediği
// her komutun sonucu (ok/kod) ve son oyuncu durumunun kanonik SHA-256'sı. Kayıt YerelDunya.Aktar ile alınır, komutlar Gonder ile
// aynı zaman/tohumla gönderilir, "yeniden_ac" adımında dünya kapatılıp diskten açılır. Kullanım:
//   dotnet run --project unity/tools/MotorTest -c Release -- --ornek <örnek dizini>
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Korant.Motor;

static class OrnekTekrarTest
{
    public static async Task<int> Sina(IReadOnlyDictionary<string,string> mod, string dizin)
    {
        int toplamFark = 0, sayi = 0;
        foreach (var dosya in Directory.GetFiles(dizin, "S*.json").Where(f => !f.EndsWith(".senaryo.json")).OrderBy(f => f, StringComparer.Ordinal))
        {
            using var o = JsonDocument.Parse(File.ReadAllText(dosya));
            toplamFark += await Tek(o.RootElement, Path.GetDirectoryName(dosya), mod);
            sayi++;
        }
        Console.WriteLine($"UC-05 · {sayi} örnek, toplam fark {toplamFark}");
        if (sayi == 0 || toplamFark != 0) throw new Exception("UC-05 örnek tekrarı Node ile aynı değil");
        return toplamFark;
    }

    static async Task<int> Tek(JsonElement o, string kok, IReadOnlyDictionary<string,string> mod)
    {
        string ad = o.GetProperty("ad").GetString();
        var bas = o.GetProperty("baslangic");
        byte[] ham = File.ReadAllBytes(Path.Combine(kok, bas.GetProperty("dosya").GetString()));
        if (Hex(SHA256.HashData(ham)) != bas.GetProperty("sha256").GetString()) throw new Exception(ad + ": başlangıç kaydı SHA farklı");
        var komutlar = o.GetProperty("komutlar").EnumerateArray().ToList();
        long t0 = komutlar.First(k => k.TryGetProperty("zaman", out _)).GetProperty("zaman").GetInt64() - 3000;
        WebKaydi aday;
        using (var akis = new MemoryStream(ham, false)) aday = await WebKaydi.Hazirla(akis, mod, t0);
        string yol = Path.Combine(Path.GetTempPath(), "korant-ornek-" + Guid.NewGuid().ToString("N"));
        var d = await YerelDunya.Ac(yol, mod);
        int fark = 0; string sonDurum = null;
        try
        {
            long e = d.YeniEkran();
            if (!(await d.Hesap(e, "char.list", "{}", t0, 1)).Tamam) throw new Exception(ad + ": boş açılış");
            if (await d.Aktar(e, aday) != AktarimSonucu.Aktarildi) throw new Exception(ad + ": kayıt aktarılamadı");
            int i = 0;
            foreach (var k in komutlar)
            {
                i++;
                if (k.TryGetProperty("yeniden_ac", out _)) { await d.Kapat(); d = await YerelDunya.Ac(yol, mod); e = d.YeniEkran(); continue; }
                var r = await d.Gonder(e, 1, k.GetProperty("json").GetString(), k.GetProperty("zaman").GetInt64(), k.GetProperty("tohum").GetUInt32());
                bool ok = k.GetProperty("ok").GetBoolean();
                string kod = k.GetProperty("kod").ValueKind == JsonValueKind.Null ? null : k.GetProperty("kod").GetString();
                if (r.Tamam != ok || (!ok && r.Kod != kod))
                {
                    fark++;
                    if (fark <= 5) Console.WriteLine($"  FARK {ad} #{i}: Node ok={ok} kod={kod} · Jint ok={r.Tamam} kod={r.Kod} · {Kisalt(k.GetProperty("json").GetString())}");
                }
                if (r.DurumJson != null) sonDurum = r.DurumJson;
            }
            string beklenen = o.GetProperty("beklenen").GetProperty("durum_kanonik_sha256").GetString();
            string bulunan = sonDurum == null ? "(durum yok)" : Hex(SHA256.HashData(Encoding.UTF8.GetBytes(Kanon(JsonDocument.Parse(sonDurum).RootElement))));
            if (bulunan != beklenen) { fark++; Console.WriteLine($"  FARK {ad}: son durum {bulunan} ≠ Node {beklenen}"); }
            Console.WriteLine($"UC-05 · {ad} · {komutlar.Count} komut · fark {fark}");
        }
        finally { await d.Kapat(); Directory.Delete(yol, true); }
        return fark;
    }

    static string Kisalt(string s) => s.Length > 80 ? s[..80] + "…" : s;
    static string Hex(byte[] b) => Convert.ToHexString(b).ToLowerInvariant();

    // JS: anahtarları sıralı JSON (ornek_uret.mjs `kanon`). Sayılar ve dizgeler Jint'in JSON.stringify yazımıyla (ham metin) kalır.
    static string Kanon(JsonElement v)
    {
        switch (v.ValueKind)
        {
            case JsonValueKind.Object:
                return "{" + string.Join(",", v.EnumerateObject().OrderBy(p => p.Name, StringComparer.Ordinal).Select(p => Dizge(p.Name) + ":" + Kanon(p.Value))) + "}";
            case JsonValueKind.Array:
                return "[" + string.Join(",", v.EnumerateArray().Select(Kanon)) + "]";
            default:
                return v.GetRawText();
        }
    }
    // JSON.stringify(string) eşdeğeri: yalnız ", \ ve denetim karakterleri kaçışlanır
    static string Dizge(string s)
    {
        var b = new StringBuilder("\"");
        for (int i = 0; i < s.Length; i++)
        {
            char c = s[i];
            if (char.IsHighSurrogate(c) && i + 1 < s.Length && char.IsLowSurrogate(s[i + 1])) { b.Append(c).Append(s[++i]); continue; }
            switch (c)
            {
                case '"': b.Append("\\\""); break;
                case '\\': b.Append("\\\\"); break;
                case '\b': b.Append("\\b"); break;
                case '\f': b.Append("\\f"); break;
                case '\n': b.Append("\\n"); break;
                case '\r': b.Append("\\r"); break;
                case '\t': b.Append("\\t"); break;
                default: if (c < 0x20 || char.IsSurrogate(c)) b.Append("\\u").Append(((int)c).ToString("x4")); else b.Append(c); break;
            }
        }
        return b.Append('"').ToString();
    }
}
