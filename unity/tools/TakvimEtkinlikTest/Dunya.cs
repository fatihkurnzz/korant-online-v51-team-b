// Ortak yardımcı: tek oyunculu motor, ileri alınan env.now ve menüyü Unity'deki Getir sırasıyla üretme
// (ping → varsa salt okunur sorgu → Menu). Komutlar yalnız world.dispatch'ten geçer.
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

sealed class Dunya
{
    public DunyaMotoru M;
    public readonly DunyaOrtami E = new DunyaOrtami { Tohum = 801 };
    public string Kaynak = "";

    public const long Gun = 86400000, Saat = 3600000, Dk = 60000;

    /// <summary>TSİ (UTC+3) takvim anı → ms.</summary>
    public static long T(int y, int a, int g, int s = 0, int d = 0, int sn = 0, int ms = 0) =>
        new DateTimeOffset(y, a, g, s, d, sn, TimeSpan.FromHours(3)).ToUnixTimeMilliseconds() + ms;
    public static long GunAnahtari(long an) => (an + 3 * Saat) / Gun;          // content.js dayKey
    public static long HaftaAnahtari(long an) => (GunAnahtari(an) + 3) / 7;    // content.js weekKey
    public static string Tsi(long an) => DateTimeOffset.FromUnixTimeMilliseconds(an).ToOffset(TimeSpan.FromHours(3)).ToString("yyyy-MM-dd HH:mm:ss.fff");

    Dunya(DunyaMotoru m) { M = m; }

    /// <summary>Yeni karakter (öğretici atlanmış). Tamamen sentetik.</summary>
    public static Dunya Yeni(Dictionary<string, string> mod, string halk, long an, string ad = "Deneme")
    {
        var d = new Dunya(DunyaMotoru.Olustur(mod)) { Kaynak = "yeni karakter (" + halk + ")" };
        d.E.Simdi = an;
        var kisi = JsonSerializer.Serialize(new { name = ad, race = halk, cls = "warrior", gender = "m" });
        var r = d.M.HesapIslemi("local", "char.create", kisi, d.E);
        if (!r.Tamam) throw new Exception("karakter: " + r.Kod);
        d.Yap("{\"type\":\"tut.skip\"}", an);
        return d;
    }

    public static Dunya Depodan(Dictionary<string, string> mod, string depo, string kaynak)
        => new Dunya(DunyaMotoru.Olustur(mod, depo)) { Kaynak = kaynak };

    /// <summary>Sentetik etkinlik tabanı: KORANT_UT8_KAYIT varsa iş 3 web kaydı (WebKaydi ile doğrulanır), yoksa null.</summary>
    public static string WebTabani(Dictionary<string, string> mod, long an)
    {
        string yol = Environment.GetEnvironmentVariable("KORANT_UT8_KAYIT");
        if (string.IsNullOrEmpty(yol) || !File.Exists(yol)) return null;
        using var akis = File.OpenRead(yol);
        return WebKaydi.Hazirla(akis, mod, an).GetAwaiter().GetResult().Json;
    }

    /// <summary>Kayıtsız tabanda aynı etkinlikler: Sv. 65, yeterli Akçe, Mühür Taşı ve enerji (yalnız sentetik düzenleme).</summary>
    public static string SentetikTaban(Dictionary<string, string> mod, string halk, long an)
    {
        var d = Yeni(mod, halk, an, halk == "ocak" ? "SinamaKrag" : "SinamaElen");
        d.Kur(p => { p["lvl"] = 65; p["akce"] = 5000000; p["seals"] = 5; p["energy"] = 120; p["energyAt"] = an; });
        d.Yap("{\"type\":\"ping\"}", an);
        // Hisar kuşatması klan üyeliği ister.
        d.Yap("{\"type\":\"clan.create\",\"name\":\"Sınama Obası\"}", an);
        return d.M.DepoJson();
    }

    public DunyaSonucu Gonder(string komut, long an)
    {
        E.Simdi = an;
        E.Tohum++;
        return M.Gonder(1, komut, E);
    }

    public JsonNode Yap(string komut, long an)
    {
        var r = Gonder(komut, an);
        if (!r.Tamam) throw new Exception(komut + " reddedildi: " + r.Kod + " · " + r.Mesaj);
        return JsonNode.Parse(r.SonucJson);
    }

    /// <summary>Ret beklenir ve depo bayt bayt değişmez.</summary>
    public string Red(string komut, long an, string kod = null)
    {
        string once = M.DepoJson();
        var r = Gonder(komut, an);
        if (r.Tamam) throw new Exception(komut + " kabul edildi (ret bekleniyordu) · " + Tsi(an));
        if (kod != null && r.Kod != kod) throw new Exception(komut + " kodu " + r.Kod + " (beklenen " + kod + ")");
        if (M.DepoJson() != once) throw new Exception(komut + " reddedildi ama depo değişti");
        return r.Kod;
    }

    public JsonObject P => JsonNode.Parse(M.OyuncuJson(1)).AsObject();

    public void Kur(Action<JsonObject> f)
    {
        var d = JsonNode.Parse(M.DepoJson());
        f(d["players"][0]["state"].AsObject());
        M.DepoYukle(d.ToJsonString());
    }

    /// <summary>YerelGiris.Getir sırası: ping (tazele=false), Ansiklopedi/Sefer/Topluluk sorgusu, Nöbet için oda/görünüm, sonra Menu.</summary>
    public JsonNode Getir(string key, long an)
    {
        var g = Gonder("{\"type\":\"ping\"}", an);
        if (!g.Tamam) throw new Exception("ping: " + g.Kod);
        string durum = g.DurumJson, ek = "{}";
        string komut = key == "nobet" ? M.NobetSorgu(1) : Sefer.Sorgu(key) ?? ToplulukSorgusu.Oku(key);
        if (komut != null)
        {
            var v = Gonder(komut, an);
            if (!v.Tamam) return new JsonObject { ["hata"] = v.Kod, ["yenile"] = 0L, ["rows"] = new JsonArray() };
            durum = v.DurumJson ?? durum;
            ek = v.SonucJson;
        }
        var json = M.Menu(durum, key, an, ek);
        if (json.Contains("undefined") || json.Contains("NaN")) throw new Exception(key + " eksik içerik");
        return JsonNode.Parse(json);
    }

    public static JsonNode[] Satirlar(JsonNode menu) => menu["rows"].AsArray().ToArray();
    public static string S(JsonNode x, string alan) => (string)x[alan] ?? "";

    /// <summary>Satırdaki eylem imzası: etiket, komut, hedef (oyuncunun dokunabileceği her şey).</summary>
    public static string Eylem(JsonNode menu)
    {
        var sb = new StringBuilder((string)menu["baslik"] ?? "");
        if (menu["hata"] != null) sb.Append("|hata:" + (string)menu["hata"]);
        foreach (var x in Satirlar(menu)) sb.Append('\n').Append(S(x, "etiket")).Append('␟').Append(S(x, "komut")).Append('␟').Append(S(x, "hedef"));
        return sb.ToString();
    }

    public static string Metin(JsonNode menu) => string.Join("\n", Satirlar(menu).Select(x => S(x, "ad")));

    public static long Yenile(JsonNode menu) => menu["yenile"] == null ? 0 : (long)menu["yenile"];

    /// <summary>Menüde komutu verilen içeriği arayan ilk satır.</summary>
    public static JsonNode Satir(JsonNode menu, Func<JsonNode, bool> f) => Satirlar(menu).FirstOrDefault(f);
}
