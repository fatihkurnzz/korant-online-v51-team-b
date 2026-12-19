// p35MonthClock: eski kayıt (bayrak yok) ayın 1'i 00:00–03:00 TSİ penceresinde eski ayını bitirir, 03:00'te yeni saate geçer.
// TakvimTest yalnız görünüm kopyasında "Eski saat" yenile=03:00'ü sınar. Burada dispatch yolu: teslim, geçiş, tek sıfırlama,
// dönem başına tek ödeme; yeni kayıtla karşılaştırma.
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Nodes;
using static Dunya;

static class AyTest
{
    const string Al = "{\"type\":\"monthly.claim\",\"id\":\"break\"}";
    static void Bekle(bool ok, string s) { if (!ok) throw new Exception(s); }

    public static void Sina(Dictionary<string, string> mod)
    {
        Console.WriteLine("\n[ay] Ay sınırı ve p35MonthClock (eski/yeni kayıt)");
        foreach (var halk in new[] { "sancak", "ocak" })
        {
            Program.Dene("Eski kayıt · 00:30'da eski ay, 03:00'te tek geçiş, dönem başına tek ödül · " + halk, () => Eski(mod, halk));
            Program.Dene("Yeni kayıt · 00:00 TSİ'de yeni ay, tek ödül · " + halk, () => Yeni_(mod, halk));
        }
        Program.Dene("Eski kayıt · pencerede ay zaten yeniyse bayrak açılır, ikinci sıfırlama yok", () => ZatenYeni(mod));
    }

    static int Akce(Dunya d) => (int)d.P["akce"];
    static void Doldur(Dunya d) => d.Kur(p => { p["monthly"]["q"]["break"] = 120; });
    static string Etiket(Dunya d, long an) =>
        S(Satir(d.Getir("monthly", an), x => S(x, "ad").Contains("parçala")), "etiket");

    static void Eski(Dictionary<string, string> mod, string halk)
    {
        var d = Yeni(mod, halk, T(2027, 1, 20, 12));
        long ocak = (long)d.P["monthly"]["month"];
        // Ocak dönemini eski saate taşı: bayrağı kaldır (yalnız sentetik). 31 Ocak 22:00 TSİ'de legacy==yeni → tick bayrağı geri açar;
        // bu yüzden eski kayıt ancak geçiş penceresinde gözlemlenebilir.
        d.Kur(p => p.Remove("p35MonthClock"));
        d.Yap("{\"type\":\"ping\"}", T(2027, 1, 31, 22));
        Bekle((int?)d.P["p35MonthClock"] == 1, "pencere dışında bayrak açılmalı");
        d.Kur(p => p.Remove("p35MonthClock"));
        Doldur(d);
        // 1 Şubat 00:30 TSİ: eski saat → hâlâ Ocak dönemi; teslim tek kez.
        long a = T(2027, 2, 1, 0, 30);
        d.Yap("{\"type\":\"ping\"}", a);
        Bekle(d.P["p35MonthClock"] == null && (long)d.P["monthly"]["month"] == ocak, "00:30 eski ay korunmalı");
        Bekle(Yenile(d.Getir("monthly", a)) == T(2027, 2, 1, 3), "eski kayıt yenile 03:00");
        int once = Akce(d);
        d.Yap(Al, a);
        Bekle(Akce(d) == once + 10000, "Ocak ödülü");
        d.Red(Al, a + 1, "claimed");
        Bekle(Etiket(d, a + 2) == "Alındı", "Ocak · Alındı");
        // 02:59:59.999 hâlâ Ocak, 03:00:00.000 Şubat.
        d.Red(Al, T(2027, 2, 1, 3) - 1, "claimed");
        Bekle(d.P["p35MonthClock"] == null && (long)d.P["monthly"]["month"] == ocak, "02:59:59.999 eski ay");
        d.Yap("{\"type\":\"ping\"}", T(2027, 2, 1, 3));
        var p = d.P;
        Bekle((int?)p["p35MonthClock"] == 1 && (long)p["monthly"]["month"] == ocak + 1, "03:00 geçiş");
        Bekle(p["monthly"]["done"].AsObject().Count == 0, "Şubat temiz dönem");
        Bekle(Yenile(d.Getir("monthly", T(2027, 2, 1, 3))) == T(2027, 3, 1), "yeni saat yenile 1 Mart 00:00");
        d.Red(Al, T(2027, 2, 1, 3, 0, 1), "not-done");
        Doldur(d);
        once = Akce(d);
        d.Yap(Al, T(2027, 2, 1, 3, 1));
        d.Red(Al, T(2027, 2, 1, 3, 1, 1), "claimed");
        Bekle(Akce(d) == once + 10000, "Şubat tek ödül");
        // Mart: artık 00:00 TSİ (03:00 değil); 28 Şubat 23:59:59.999 hâlâ Şubat.
        d.Red(Al, T(2027, 3, 1) - 1, "claimed");
        d.Yap("{\"type\":\"ping\"}", T(2027, 3, 1));
        Bekle((long)d.P["monthly"]["month"] == ocak + 2, "1 Mart 00:00 yeni ay");
    }

    static void Yeni_(Dictionary<string, string> mod, string halk)
    {
        var d = Yeni(mod, halk, T(2027, 1, 20, 12));
        long ocak = (long)d.P["monthly"]["month"];
        Doldur(d);
        d.Yap(Al, T(2027, 1, 31, 23, 59, 59, 999));
        d.Yap("{\"type\":\"ping\"}", T(2027, 2, 1));
        Bekle((int?)d.P["p35MonthClock"] == 1 && (long)d.P["monthly"]["month"] == ocak + 1, "00:00 yeni ay");
        Doldur(d);
        int once = Akce(d);
        d.Yap(Al, T(2027, 2, 1, 0, 30));
        d.Red(Al, T(2027, 2, 1, 3), "claimed");
        Bekle(Akce(d) == once + 10000 && Etiket(d, T(2027, 2, 1, 3)) == "Alındı", "Şubat tek ödül");
    }

    static void ZatenYeni(Dictionary<string, string> mod)
    {
        var d = Yeni(mod, "sancak", T(2027, 2, 1, 0, 10));
        long subat = (long)d.P["monthly"]["month"];
        Doldur(d);
        d.Yap(Al, T(2027, 2, 1, 0, 20));
        d.Kur(p => p.Remove("p35MonthClock"));
        d.Yap("{\"type\":\"ping\"}", T(2027, 2, 1, 0, 30));
        Bekle((int?)d.P["p35MonthClock"] == 1 && (long)d.P["monthly"]["month"] == subat &&
            d.P["monthly"]["done"]?["break"] != null, "bayrak açılmalı, dönem korunmalı");
        d.Red(Al, T(2027, 2, 1, 3, 0, 1), "claimed");
    }
}
