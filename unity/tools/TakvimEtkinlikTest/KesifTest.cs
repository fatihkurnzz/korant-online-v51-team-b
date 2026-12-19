// Keşif: eski kimlik ve yinelenen istekler. Web istemcisi erken dönüşü etkin keşfin kimliğiyle gönderir
// (oyun-son/js/ui-kesif.js: run('kesif.cancel', { id: S.kesif?.id })); kesifops.js V7 F02 eski kimliği reddeder.
// Unity Keşif menüsünün komutları burada aynı korumayı taşımalı: önceki keşfin ekranından kalan komut yeni keşfi bozmamalı.
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json.Nodes;
using System.Threading.Tasks;
using Korant.Motor;
using static Dunya;

static class KesifTest
{
    static void Bekle(bool ok, string s) { if (!ok) throw new Exception(s); }

    public static async Task Sina(Dictionary<string, string> mod)
    {
        Console.WriteLine("\n[kesif] Keşif eski kimlik, yinelenen istek, tek ödül");
        foreach (var halk in new[] { "sancak", "ocak" })
        {
            Program.Dene("Menüdeki erken dönüş komutu keşif kimliğini taşır · " + halk, () => Kimlik(mod, halk));
            Program.Dene("Eski keşfin 'Erken dön' komutu yeni keşfi iptal etmez · " + halk, () => EskiIptal(mod, halk));
            Program.Dene("Ödül: çift dokunma ve eski kimlik tek ödeme · " + halk, () => EskiOdul(mod, halk));
        }
        await KuyrukSina(mod);
    }

    static string Komut(JsonNode menu, string etiket) => S(Satir(menu, x => S(x, "etiket") == etiket) ?? new JsonObject(), "komut");

    static void Kimlik(Dictionary<string, string> mod, string halk)
    {
        long an = T(2027, 2, 9, 10);
        var d = Yeni(mod, halk, an);
        d.Yap(Komut(d.Getir("kesif", an), "Keşfe çık"), an);
        long id = (long)d.P["kesif"]["id"];
        var don = JsonNode.Parse(Komut(d.Getir("kesif", an + 1000), "Erken dön"));
        Bekle((string)don["type"] == "kesif.cancel", "erken dönüş satırı");
        Bekle(don["id"] != null && (long)don["id"] == id, "kesif.cancel komutunda id yok: " + don.ToJsonString());
    }

    static void EskiIptal(Dictionary<string, string> mod, string halk)
    {
        long an = T(2027, 2, 9, 10);
        var d = Yeni(mod, halk, an);
        string basla = Komut(d.Getir("kesif", an), "Keşfe çık");
        d.Yap(basla, an);
        string donA = Komut(d.Getir("kesif", an + 1000), "Erken dön");
        d.Yap(donA, an + 2000);
        Bekle(d.P["kesif"] == null, "A iptal");
        // Çift dokunma: aynı komut ikinci kez → etkin keşif yok, depo değişmez.
        d.Red(donA, an + 2100, "no-kesif");
        var b = d.Yap(basla, an + 3000)["kesif"];
        long idB = (long)b["id"];
        // Eski ekranın komutu B sürerken gelir: B yerinde kalmalı.
        var r = d.Gonder(donA, an + 4000);
        var p = d.P;
        Bekle(p["kesif"] != null && (long)p["kesif"]["id"] == idB,
            "eski komut (" + donA + ") yeni keşfi iptal etti: " + (r.Tamam ? "kabul" : r.Kod));
        Bekle(!r.Tamam && r.Kod == "kesif-id", "eski kimlik kodu " + r.Kod);
        // Doğru (güncel) erken dönüş çalışır.
        d.Yap(Komut(d.Getir("kesif", an + 5000), "Erken dön"), an + 5000);
        Bekle(d.P["kesif"] == null, "B güncel komutla iptal");
    }

    static void EskiOdul(Dictionary<string, string> mod, string halk)
    {
        long an = T(2027, 2, 9, 10);
        var d = Yeni(mod, halk, an);
        string basla = Komut(d.Getir("kesif", an), "Keşfe çık");
        var a = d.Yap(basla, an)["kesif"];
        long bit = (long)a["end"];
        Bekle(Yenile(d.Getir("kesif", bit - 1)) == bit, "keşif yenile = bitiş");
        Bekle(Komut(d.Getir("kesif", bit - 1), "Ödülü al") == "", "bitmeden ödül satırı");
        // Bitiş anındaki yarış: son milisaniyede çizilen güncel 'Erken dön' bitişte gelir → kesif-done, ödül korunur.
        string donGuncel = Komut(d.Getir("kesif", bit - 1), "Erken dön");
        d.Red(donGuncel, bit, "kesif-done");
        string al = Komut(d.Getir("kesif", bit), "Ödülü al");
        Bekle(al.Contains("\"id\":" + (long)a["id"]), "ödül komutu kimlik taşır");
        int akce = (int)d.P["akce"];
        var o = d.Yap(al, bit);
        int odenen = (int)d.P["akce"] - akce;
        Bekle(odenen == (int)a["akce"] && odenen > 0, "tek ödeme");
        // Çift dokunma: makbuz döner, ödeme yok.
        var tekrar = d.Yap(al, bit + 1);
        Bekle((bool?)tekrar["done"] == true && (int)d.P["akce"] == akce + odenen, "çift dokunma ödeme yaptı");
        // Yeni keşif sürerken eski ödül komutu: makbuz, yeni keşif dokunulmaz.
        var c = d.Yap(basla, bit + 2)["kesif"];
        var eski = d.Yap(al, bit + 3);
        Bekle((bool?)eski["done"] == true && (long)d.P["kesif"]["id"] == (long)c["id"] && (int)d.P["akce"] == akce + odenen,
            "eski ödül komutu yeni keşfi etkiledi");
        // Kimliksiz ödül isteği (kullanılmaz) erken teslim etmez.
        d.Red("{\"type\":\"kesif.claim\"}", bit + 4, "kesif-active");
        // Gün sınırı: günlük keşif görevi bir kez sayıldı.
        Bekle((int)d.P["daily"]["q"]["kesif"] == 1, "günlük sayaç tek");
    }

    // YerelDunya düzeyi: aynı ekrandan sıraya giren istekler (çift dokunma ve eski ekran komutu) tek yazım kuyruğunda.
    static async Task KuyrukSina(Dictionary<string, string> mod)
    {
        foreach (var halk in new[] { "sancak", "ocak" })
        {
            string yol = Path.Combine(Path.GetTempPath(), "korant-ut8-kesif-" + Guid.NewGuid().ToString("N"));
            long an = T(2027, 2, 9, 10);
            var taban = Yeni(mod, halk, an);
            string basla = Komut(taban.Getir("kesif", an), "Keşfe çık");
            taban.Yap(basla, an);
            string donA = Komut(taban.Getir("kesif", an + 1000), "Erken dön");
            using (var depo = new YerelDepo(yol)) depo.Yaz(taban.M.DepoJson());
            YerelDunya w = null;
            try
            {
                w = await YerelDunya.Ac(yol, mod);
                long e = w.YeniEkran();
                Program.Dene("Yazım kuyruğu · çift 'Erken dön' + yeni başlangıç + eski komut · " + halk, () =>
                {
                    // Beklemeden sıraya: iptal A, iptal A (çift dokunma), başlat B, eski iptal A.
                    var t1 = w.Gonder(e, 1, donA, an + 2000, 11);
                    var t2 = w.Gonder(e, 1, donA, an + 2001, 12);
                    var t3 = w.Gonder(e, 1, basla, an + 3000, 13);
                    var t4 = w.Gonder(e, 1, donA, an + 4000, 14);
                    Task.WaitAll(t1, t2, t3, t4);
                    Bekle(t1.Result.Tamam && !t2.Result.Tamam && t2.Result.Kod == "no-kesif" && t3.Result.Tamam, "sıra: " +
                        t1.Result.Kod + "/" + t2.Result.Kod + "/" + t3.Result.Kod);
                    Bekle(!t4.Result.Tamam && t4.Result.Kod == "kesif-id",
                        "eski ekran komutu yeni keşfi " + (t4.Result.Tamam ? "İPTAL ETTİ" : "reddetti ama kod " + t4.Result.Kod));
                });
                // Eski ekrandan gelen istek yazım kuyruğuna girmez (ekran kimliği).
                Program.Dene("Yazım kuyruğu · önceki ekran kimliğiyle istek reddedilir · " + halk, () =>
                {
                    long yeni = w.YeniEkran();
                    try { w.Gonder(e, 1, donA, an + 5000, 15).GetAwaiter().GetResult(); throw new Exception("eski ekran kabul edildi"); }
                    catch (InvalidOperationException) { }
                    e = yeni;
                });
            }
            finally
            {
                if (w != null) await w.Kapat();
                if (Directory.Exists(yol)) Directory.Delete(yol, true);
            }
        }
    }
}
