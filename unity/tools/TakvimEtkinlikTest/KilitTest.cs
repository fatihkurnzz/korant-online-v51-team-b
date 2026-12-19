// Etkinlik menüleri arası kilit eşliği: savaş, keşif veya nöbet sürerken her menü ya giriş komutunu sunmaz ve bir gerekçe yazar
// (dispatch da reddeder, depo değişmez) ya da sunduğu komut gerçekten kabul edilir. Çift dokunma ile ikinci giriş hak/taş harcamaz.
// Mod başına tam savaş, ödül ve devam sınamaları MotorTest'te (AnitTest, MuhurTest, BaskinTest, NobetTest, SeferTest) zaten var.
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Nodes;
using static Dunya;

static class KilitTest
{
    static void Bekle(bool ok, string s) { if (!ok) throw new Exception(s); }

    // Cumartesi 11:56 TSİ: Dünya Baskını açık, 12:00 nöbetinin kaydı açık.
    public static readonly long An = T(2027, 2, 13, 11, 56);
    static readonly string[] Girisler = { "anit", "seal", "baskin", "vs:0:1-1", "kesif", "nobet", "monument", "k_av", "k_av#oba" };
    // "k_av#oba": aynı Oba Avı ve Hisar menüsündeki Oba Avı (clanboss) satırı.
    static string Menu_(string k) => k.Split('#')[0];

    public static void Sina(Dictionary<string, string> mod)
    {
        Console.WriteLine("\n[kilit] Etkinlik menülerinde kilit gerekçesi, giriş ve çift dokunma");
        string web = Dunya.WebTabani(mod, An - Gun);
        if (web == null) Program.Atla("İş 3 Sv65 web kaydı ile kilit matrisi", "KORANT_UT8_KAYIT tanımlı değil");
        else Program.Dene("Kilit matrisi · iş 3 Sv65 web kaydı", () => Matris(mod, web));
        foreach (var halk in new[] { "sancak", "ocak" })
            Program.Dene("Kilit matrisi · sentetik Sv65 · " + halk, () => Matris(mod, SentetikTaban(mod, halk, An - Gun)));
    }

    static string GirisKomutu(JsonNode menu, string k)
    {
        string tur = k == "kesif" ? "kesif.start" : k == "nobet" ? "nobet.join" : k == "monument" ? "yemin" : k == "k_av" ? "\"siege\"" : k == "k_av#oba" ? "clanboss" : "battle.start";
        return Satirlar(menu).Select(x => S(x, "komut")).FirstOrDefault(c => c.Contains(tur)) ?? "";
    }

    static void Matris(Dictionary<string, string> mod, string taban)
    {
        var d = Depodan(mod, taban, "");
        var komut = new Dictionary<string, string>();
        foreach (var k in Girisler)
        {
            var menu = d.Getir(Menu_(k), An);
            komut[k] = GirisKomutu(menu, k);
            if (k.StartsWith("k_av") && d.P["clan"] == null) { Program.Bilgi(k + ": tabanda klan yok, bu tabanda sınanmaz"); continue; }
            if (k != "monument")
                Bekle(komut[k] != "", k + " tabanda giriş yok · " + S(Satirlar(menu).FirstOrDefault() ?? new JsonObject(), "etiket"));
        }
        string tasima = d.M.DepoJson();
        var hatalar = new List<string>();
        void Durum(string engel, Action kur, string beklenenEtiket)
        {
            d.M.DepoYukle(tasima);
            kur();
            string hazir = d.M.DepoJson();
            foreach (var k in Girisler)
            {
                // Engelin kendi menüsü (keşif sürerken Keşif, nöbette Nöbet) devam/ayrılma gösterir; o ekran ayrıca sınanır.
                if (komut[k] == "" || (engel == "keşif" && k == "kesif") || (engel == "nöbet" && k == "nobet")) continue;
                d.M.DepoYukle(hazir);
                var menu = d.Getir(Menu_(k), An + 30000);
                string sunulan = GirisKomutu(menu, k);
                d.M.DepoYukle(hazir);
                var r = d.Gonder(komut[k], An + 30000);
                bool degisti = d.M.DepoJson() != hazir;
                if (sunulan != "" && !r.Tamam)
                    hatalar.Add(engel + " · " + k + ": menü girişi sunuyor ama kural reddediyor (" + r.Kod + ")");
                if (sunulan == "" && r.Tamam)
                    Program.Bilgi(engel + " · " + k + ": menü girişi gizliyor, kural kabul ediyor (menü daha sıkı)");
                if (!r.Tamam && degisti) hatalar.Add(engel + " · " + k + ": ret depoyu değiştirdi");
                if (sunulan == "" && k != "monument")
                {
                    string etiket = string.Join(",", Satirlar(menu).Select(x => S(x, "etiket")));
                    if (beklenenEtiket != null && !etiket.Contains(beklenenEtiket) && k != "nobet")
                        hatalar.Add(engel + " · " + k + ": kilit gerekçesi yok [" + etiket + "]");
                }
            }
        }
        Durum("savaş", () =>
        {
            d.Yap(komut["anit"], An);
            string sonra = d.M.DepoJson();
            // Çift dokunma: aynı giriş ikinci kez → ret, hak ikinci kez harcanmaz.
            d.Red(komut["anit"], An + 1);
            Bekle(d.M.DepoJson() == sonra, "çift giriş");
        }, "Savaş sürüyor");
        Durum("keşif", () => d.Yap(komut["kesif"], An), "Keşif sürüyor");
        Durum("nöbet", () => d.Yap(komut["nobet"], An), "Nöbet sürüyor");
        // Mühürlü Oda çift dokunma: tek taş.
        d.M.DepoYukle(tasima);
        int tas = (int)d.P["seals"];
        d.Yap(komut["seal"], An);
        d.Red(komut["seal"], An + 1, "in-battle");
        Bekle((int)d.P["seals"] == tas - 1, "Mühürlü Oda çift dokunma iki taş harcadı");
        Bekle(hatalar.Count == 0, string.Join(" | ", hatalar));
    }
}
