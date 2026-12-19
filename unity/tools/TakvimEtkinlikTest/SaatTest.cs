// UTC+3 gün, hafta ve ay sınırları: yıl sonu (cuma→cumartesi), pazar→pazartesi, artık yıl şubatı.
// TakvimTest (MotorTest) Ocak 2027'de 31 günlük döngüyü ve Şubat başını zaten sınar; burada yalnız eksik sınırlar ve
// saat kaynağı ayrımı var. İş 3'ün web motoru sınamaları (günlük sefer hakkı 100/101, haftalık ödül pazar 23:59:59) tekrarlanmaz.
using System;
using System.Collections.Generic;
using System.Reflection;
using System.Text.Json.Nodes;
using Korant.Motor;
using static Dunya;

static class SaatTest
{
    static void Bekle(bool ok, string s) { if (!ok) throw new Exception(s); }

    public static void Sina(Dictionary<string, string> mod)
    {
        Console.WriteLine("\n[saat] UTC+3 sınırları ve saat kaynağı");
        Program.Dene("DonemSaati · son milisaniye ve TSİ saat yazısı", () =>
        {
            long gece = T(2028, 1, 1);
            Bekle(DonemSaati.OyunSaati(gece - 1) == "23:59" && DonemSaati.OyunSaati(gece) == "00:00", "OyunSaati");
            Bekle(DonemSaati.OyunSaati(T(2028, 2, 29, 2, 59, 59, 999)) == "02:59", "OyunSaati 02:59");
            Bekle(!DonemSaati.Doldu(gece, gece - 1) && DonemSaati.Doldu(gece, gece) && !DonemSaati.Doldu(0, gece), "Doldu");
            Bekle(DonemSaati.Saniye(gece, gece - 1) == 1 && DonemSaati.Saniye(gece, gece) == 0, "Saniye");
        });

        foreach (var halk in new[] { "sancak", "ocak" })
        {
            Program.Dene("Yıl sonu, pazar/pazartesi ve artık yıl · " + halk, () => Sinirlar(mod, halk));
        }
        Program.Dene("Menüler duvar saatini okumaz (Date.now sabitlenince aynı çıktı)", () => DuvarSaati(mod));
        Program.Dene("Saat yalnız ileri: 2031 ortam saatinde gün anahtarı env.now'dan", () =>
        {
            var d = Yeni(mod, "sancak", T(2031, 6, 1, 12));
            d.Yap("{\"type\":\"ping\"}", T(2031, 6, 2, 0, 0, 0, 1));
            Bekle((long)d.P["daily"]["day"] == GunAnahtari(T(2031, 6, 2)), "gün anahtarı");
        });
        GeriAlmaBilgisi(mod);
    }

    static void Sinirlar(Dictionary<string, string> mod, string halk)
    {
        var d = Yeni(mod, halk, T(2027, 12, 29, 10));
        long Y(string k, long an) => Yenile(d.Getir(k, an));
        // 31.12.2027 cuma 23:59:59.999 → 1.1.2028 cumartesi 00:00:00.000 TSİ: gün ve ay döner, hafta dönmez.
        long once = T(2028, 1, 1) - 1;
        Bekle(Y("quests", once) == T(2028, 1, 1) && Y("takvim", once) == T(2028, 1, 1), "gün sonu yenile");
        Bekle(Y("monthly", once) == T(2028, 1, 1) && Y("weekly", once) == T(2028, 1, 3), "ay/hafta yenile (yıl sonu)");
        var p = d.P;
        Bekle((long)p["daily"]["day"] == GunAnahtari(once) && (long)p["weekly"]["week"] == HaftaAnahtari(once), "23:59:59.999 eski gün");
        long ay = (long)p["monthly"]["month"];
        d.Yap("{\"type\":\"ping\"}", T(2028, 1, 1));
        p = d.P;
        Bekle((long)p["daily"]["day"] == GunAnahtari(once) + 1, "00:00 yeni gün");
        Bekle((long)p["weekly"]["week"] == HaftaAnahtari(once), "cumartesi hafta aynı");
        Bekle((long)p["monthly"]["month"] == ay + 1, "ocak yeni ay");
        Bekle(Y("monthly", T(2028, 1, 1)) == T(2028, 2, 1) && Y("quests", T(2028, 1, 1)) == T(2028, 1, 2), "yeni dönem yenile");
        // Pazar 23:59:59.999 → pazartesi 00:00 TSİ hafta.
        long hafta = HaftaAnahtari(T(2028, 1, 2, 12));
        Bekle(Y("weekly", T(2028, 1, 3) - 1) == T(2028, 1, 3), "pazar yenile");
        Bekle((long)d.P["weekly"]["week"] == hafta, "pazar son ms eski hafta");
        d.Yap("{\"type\":\"ping\"}", T(2028, 1, 3));
        Bekle((long)d.P["weekly"]["week"] == hafta + 1 && Y("weekly", T(2028, 1, 3)) == T(2028, 1, 10), "pazartesi yeni hafta");
        // 2028 artık yıl: 28 Şubat → 29 Şubat → 1 Mart.
        Bekle(Y("quests", T(2028, 2, 29) - 1) == T(2028, 2, 29) && Y("monthly", T(2028, 2, 29) - 1) == T(2028, 3, 1), "28 Şubat");
        long subat = (long)d.P["monthly"]["month"];
        Bekle(Y("quests", T(2028, 3, 1) - 1) == T(2028, 3, 1) && (long)d.P["monthly"]["month"] == subat, "29 Şubat son ms");
        d.Yap("{\"type\":\"ping\"}", T(2028, 3, 1));
        Bekle((long)d.P["monthly"]["month"] == subat + 1 && (long)d.P["daily"]["day"] == GunAnahtari(T(2028, 3, 1)), "1 Mart");
    }

    // DunyaMotoru.Menu, Cagir ile çalışır ve SabitSaat'i kurmaz: menü yolunda Date.now() olsaydı duvar saatini okurdu.
    // Aynı girdiyle Date.now() 0'a sabitlenip yeniden çizilen menü aynı olmalı.
    static void DuvarSaati(Dictionary<string, string> mod)
    {
        long an = T(2027, 2, 13, 12, 7);
        var taban = SentetikTaban(mod, "ocak", an - Gun);
        var d = Depodan(mod, taban, "sentetik Sv65");
        var alan = typeof(DunyaMotoru).GetField("_saat", BindingFlags.NonPublic | BindingFlags.Instance);
        var saat = alan.GetValue(d.M);
        var ms = saat.GetType().GetField("Ms");
        foreach (var k in BayatTest.Anahtarlar)
        {
            var g = d.Gonder("{\"type\":\"ping\"}", an);
            string durum = g.DurumJson, ek = "{}";
            string komut = k == "nobet" ? d.M.NobetSorgu(1) : Sefer.Sorgu(k) ?? ToplulukSorgusu.Oku(k);
            if (komut != null)
            {
                var v = d.Gonder(komut, an);
                if (!v.Tamam) { Program.Bilgi(k + " sorgusu reddedildi (" + v.Kod + "); Unity de menüyü çizmez"); continue; }
                durum = v.DurumJson ?? durum; ek = v.SonucJson;
            }
            string serbest;
            try { serbest = d.M.Menu(durum, k, an, ek); }
            catch (Exception e) { throw new Exception(k + ": " + e.Message); }
            ms.SetValue(saat, (long?)0);
            string sabit;
            try { sabit = d.M.Menu(durum, k, an, ek); }
            finally { ms.SetValue(saat, null); }
            Bekle(serbest == sabit, k + " menüsü duvar saatine bağlı");
        }
    }

    static void GeriAlmaBilgisi(Dictionary<string, string> mod)
    {
        // Desteklenmeyen kip: kayıt yalnız ileri giden env.now ile sınanır. Geri alma davranışı yalnız bilgi olarak yazılır.
        var d = Yeni(mod, "sancak", T(2027, 3, 1, 10));
        d.Yap("{\"type\":\"daily.gift\"}", T(2027, 3, 2, 10));
        var r = d.Gonder("{\"type\":\"daily.gift\"}", T(2027, 3, 1, 23));
        Program.Bilgi("Geri alınan saat (desteklenmez): ertesi gün alınan giriş ödülünden sonra önceki güne dönülünce daily.gift → " +
            (r.Tamam ? "KABUL (gün anahtarı geri döner)" : "ret " + r.Kod) + ". Kabul kanıtında saat geri alınmaz.");
    }
}
