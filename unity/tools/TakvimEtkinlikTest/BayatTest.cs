// Açık menünün bayat veri göstermesi: Unity defteri menüyü bir kez çizer ve yalnız "yenile" anına gelince (DonemBitti →
// DonemYenile) ya da komuttan önce yeniden çizer. Bu yüzden [t, yenile) aralığında oyuncunun dokunabileceği içerik
// (etiket, komut, hedef) değişmemeli. Her etkinlik menüsü, bir haftalık ızgarada ve gün sınırlarının son milisaniyesinde,
// t anındaki çizim ile yenile−1 anındaki taze çizim (ping + sorgu + Menu) karşılaştırılarak sınanır. yenile=0 olan menüler
// ertesi gün başında yeniden çizilir. Yalnız yazı (sayı, sayaç) farkları bilgi olarak sayılır.
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Nodes;
using static Dunya;

static class BayatTest
{
    public static string[] Anahtarlar = { "anit", "monument", "seal", "vs:0:1-1", "baskin", "nobet", "hisar", "k_av", "kesif", "zaferAniti" };

    // Oba Avı sandığı: klan hasarı gün içinde yapay üyelerin (env.bots) katkısıyla birikir; takvim sınırı değildir.
    // Bu satır yalnız botlar kapalıyken birebir karşılaştırılır (Bayatlık · k_av · botsuz); botlu taramada dışarıda kalır.
    static bool ObaSandigi(JsonNode x) => S(x, "komut").Contains("clan.claim") || S(x, "etiket") == "Sandık al" ||
        (S(x, "ad").Contains(". sandık · ") && S(x, "ad").Contains(" hasar · "));

    public static void Sina(Dictionary<string, string> mod)
    {
        // İsteğe bağlı daraltma (olumsuz kontrol ve hızlı tekrar): KORANT_UT8_ANAHTAR=k_av,anit
        string suz = Environment.GetEnvironmentVariable("KORANT_UT8_ANAHTAR");
        if (!string.IsNullOrEmpty(suz)) Anahtarlar = suz.Split(',');
        Console.WriteLine("\n[menu] Gece yarısı, hafta ve etkinlik pencerelerinde açık menü bayatlığı");
        long M = T(2027, 2, 8); // pazartesi 00:00 TSİ, iş 3 kaydının son zaman damgasından (4.2.2027) sonra
        string web = WebTabani(mod, M - Gun);
        string sentetik = SentetikTaban(mod, "ocak", M - Gun);
        var anlar = new SortedSet<long>();
        for (int s = 0; s <= 8 * 24; s++) { anlar.Add(M + s * Saat + 7 * Dk); anlar.Add(M + s * Saat + 17 * Dk); }
        for (int g = 0; g <= 8; g++) { anlar.Add(M + g * Gun - 1); anlar.Add(M + g * Gun); anlar.Add(M + g * Gun + 3 * Saat - 1); }
        if (web == null) Program.Atla("Bayatlık taraması · iş 3 Sv65 web kaydı", "KORANT_UT8_KAYIT tanımlı değil");
        else
        {
            bool klan = Depodan(mod, web, "").P["clan"] != null;
            foreach (var k in Anahtarlar)
            {
                if (!klan && (k == "hisar" || k == "k_av")) { Program.Atla("Bayatlık · " + k + " · iş 3 web kaydı", "kayıtta klan yok (no-clan)"); continue; }
                Program.Dene("Bayatlık · " + k + " · iş 3 Sv65 web kaydı · " + anlar.Count + " an",
                    () => Tara(mod, web, k, anlar, true, k == "k_av" ? ObaSandigi : null));
            }
        }
        foreach (var k in Anahtarlar)
            Program.Dene("Bayatlık · " + k + " · sentetik Sv65 · " + anlar.Count + " an",
                () => Tara(mod, sentetik, k, anlar, true, k == "k_av" ? ObaSandigi : null));
        Program.Dene("Bayatlık · k_av · sentetik Sv65 · botsuz (Oba sandığı dahil)", () => Tara(mod, sentetik, "k_av", anlar, false, null));

        // Durumlu taramalar: gece yarısını kesen keşif, gece yarısı nöbetine kayıt, hakları bitmiş gün.
        var durumlar = new List<(string ad, long bas, Action<Dunya> kur)>
        {
            ("8 saatlik keşif (pazartesi 23:00 → salı 07:00)", M + 23 * Saat, d => d.Yap("{\"type\":\"kesif.start\",\"dur\":\"k8\"}", M + 23 * Saat)),
            ("salı 00:00 nöbetine kayıt (pazartesi 23:56)", M + 23 * Saat + 56 * Dk, d => d.Yap("{\"type\":\"nobet.join\"}", M + 23 * Saat + 56 * Dk)),
            ("haklar bitmiş cumartesi (22:00)", M + 5 * Gun + 22 * Saat, d =>
            {
                d.Yap("{\"type\":\"ping\"}", M + 5 * Gun + 22 * Saat);
                d.Kur(p => { p["daily"]["anit"] = 99; p["daily"]["baskin"] = 99; p["daily"]["farmRuns"] = 999; p["daily"]["well"] = 99; p["seals"] = 0; });
            }),
        };
        foreach (var (ad, bas, kur) in durumlar)
        {
            var d0 = Depodan(mod, sentetik, "");
            kur(d0);
            string depo = d0.M.DepoJson();
            var dar = new SortedSet<long>(anlar.Where(t => t >= bas && t <= bas + 2 * Gun));
            dar.Add(bas);
            foreach (var k in Anahtarlar)
                Program.Dene("Bayatlık · " + k + " · " + ad + " · " + dar.Count + " an",
                    () => Tara(mod, depo, k, dar, true, k == "k_av" ? ObaSandigi : null));
        }
    }

    static string Eylem(JsonNode menu, Func<JsonNode, bool> haric)
    {
        if (haric == null) return Dunya.Eylem(menu);
        var kopya = JsonNode.Parse(menu.ToJsonString()).AsObject();
        var satirlar = new JsonArray();
        foreach (var x in Satirlar(kopya))
        {
            var y = JsonNode.Parse(x.ToJsonString());
            // Satır yerinde kalır (hizalama); yalnız bot katkısına bağlı eylemi boşaltılır.
            if (haric(x)) { y["etiket"] = ""; y["komut"] = ""; }
            satirlar.Add(y);
        }
        kopya["rows"] = satirlar;
        return Dunya.Eylem(kopya);
    }

    static void Tara(Dictionary<string, string> mod, string depo, string k, IEnumerable<long> anlar, bool botlar, Func<JsonNode, bool> haric)
    {
        var d = Depodan(mod, depo, "");
        d.E.Botlar = botlar;
        // Taban her anda yeniden kurulur: ping kopyada çalışır, asıl taban değişmez (kayıt yalnız ileri alınır).
        (long y, string eylem, string metin) Ciz(long an)
        {
            d.M.DepoYukle(depo);
            var m = d.Getir(k, an);
            return (Yenile(m), Eylem(m, haric), Metin(m));
        }
        var hatalar = new List<string>();
        int yazi = 0, sifir = 0, zararsiz = 0;
        foreach (long t in anlar)
        {
            var a = Ciz(t);
            long sonra;
            if (a.y > 0 && a.y <= t) { hatalar.Add(Tsi(t) + " geçmiş yenile " + Tsi(a.y)); continue; }
            if (a.y > 0) { if (a.y - 1 == t) continue; sonra = a.y - 1; }
            else { sifir++; sonra = ((GunAnahtari(t) + 1) * Gun - 3 * Saat); }
            var b = Ciz(sonra);
            if (a.eylem != b.eylem && a.y == 0 && k == "nobet" && ZararsizSonuc(d, depo, a.eylem, sonra))
            {
                // nobet.view sonuç ekranını (yenile=0) bitişten 6 saat sonra bırakır (shared/nobet.js mySlot). Eski
                // ekranın komutu o anda hâlâ geçerli ve zararsız: kural kusuru değil, bilgi.
                zararsiz++;
                continue;
            }
            if (a.eylem != b.eylem)
                hatalar.Add(Tsi(t) + " → " + Tsi(sonra) + (a.y == 0 ? " (yenile=0)" : "") + " eylem değişti:\n      " +
                    Fark(a.eylem, b.eylem));
            else if (a.metin != b.metin) yazi++;
        }
        if (yazi > 0 || sifir > 0) Program.Bilgi(k + " · yalnız yazı farkı " + yazi + " an · yenile=0 " + sifir + " an" +
            (zararsiz > 0 ? " · nöbet sonuç ekranı 6 sa sonra değişti, eski komut geçerli: " + zararsiz + " an" : ""));
        if (hatalar.Count > 0) throw new Exception(hatalar.Count + " bayat an; ilk: " + string.Join("\n    ", hatalar.Take(4)));
    }

    // Eski sonuç ekranındaki her nöbet komutu (Devam et / Sandık) yeni anda kabul edilmeli ve başka bir şeyi bozmamalı.
    static bool ZararsizSonuc(Dunya d, string depo, string eylem, long an)
    {
        var komutlar = eylem.Split('\n').Select(x => x.Split('␟')).Where(x => x.Length == 3 && x[1].Contains("nobet.")).Select(x => x[1]).ToList();
        if (komutlar.Count == 0 || komutlar.Any(c => !c.Contains("nobet.leave") && !c.Contains("nobet.claim"))) return false;
        foreach (var c in komutlar)
        {
            d.M.DepoYukle(depo);
            d.Gonder("{\"type\":\"ping\"}", an);
            var r = d.Gonder(c, an);
            if (!r.Tamam) return false;
        }
        return true;
    }

    static string Fark(string a, string b)
    {
        var x = a.Split('\n'); var y = b.Split('\n');
        for (int i = 0; i < Math.Max(x.Length, y.Length); i++)
        {
            string u = i < x.Length ? x[i] : "∅", v = i < y.Length ? y[i] : "∅";
            if (u != v) return "satır " + i + ": [" + u + "] → [" + v + "]";
        }
        return "";
    }
}
