using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Threading.Tasks;
using Korant.Motor;

// UC-03 (P8 V7 Unity çapraz inceleme): tek bozuk yuvanın ham baytları ilk üzerine yazımdan önce
// korunur ve doğrulanır. Kişisel kayıt kullanılmaz; her durum geçici dizinde sentetik dünyayla kurulur.
// Fable geliştirici katkısı; bağımsız kabul değildir.
static class KayitKoruTest
{
    static void Bekle(bool ok, string neden) { if (!ok) throw new Exception("UC-03 · " + neden); }
    static async Task Red<T>(Func<Task> islem, string neden) where T : Exception
    {
        try { await islem(); } catch (T) { return; }
        throw new Exception("UC-03 · beklenen hata yok: " + neden);
    }
    static readonly DunyaOrtami An = new DunyaOrtami { Simdi = 1800000000000, Tohum = 51, Botlar = false };
    static string Yol(string d, int i) => Path.Combine(d, "dunya" + i + ".v51");
    static long Sira(byte[] b) => BitConverter.ToInt64(b, 8);
    static string Ozet(byte[] b) { using var h = SHA256.Create(); return BitConverter.ToString(h.ComputeHash(b)).Replace("-", "").ToLowerInvariant(); }
    static string[] Yedekler(string d) => Directory.Exists(Path.Combine(d, "kurtarma")) ? Directory.GetFiles(Path.Combine(d, "kurtarma")).OrderBy(x => x, StringComparer.Ordinal).ToArray() : new string[0];

    // İki geçerli yuva: ilk yazımda Işıkhan, ikincide ayrıca Elara. İlk Kan ödülü hazır (wins=1).
    static string Kur(Dictionary<string, string> mod, string d)
    {
        var m = DunyaMotoru.Olustur(mod);
        Bekle(m.HesapIslemi("local", "char.create", JsonSerializer.Serialize(new { name = "Işıkhan", race = "ocak", cls = "warrior" }), An).Tamam, "kurulum 1");
        Bekle(m.Gonder(1, "{\"type\":\"tut.skip\"}", An).Tamam, "kurulum öğretici");
        var j = JsonNode.Parse(m.DepoJson());
        j["players"][0]["state"]["stats"]["wins"] = 1;
        m.DepoYukle(j.ToJsonString());
        string bir = m.DepoJson();
        Bekle(m.HesapIslemi("local", "char.create", JsonSerializer.Serialize(new { name = "Elara", race = "sancak", cls = "mage" }), An).Tamam, "kurulum 2");
        string iki = m.DepoJson();
        using (var depo = new YerelDepo(d)) { Bekle(depo.Oku() == null, "boş dizin"); depo.Yaz(bir); depo.Yaz(iki); }
        return iki;
    }

    public static async Task Sina(Dictionary<string, string> mod)
    {
        foreach (bool yeniBozuk in new[] { true, false })
            for (int ilkYuva = 0; ilkYuva < 2; ilkYuva++)
                await Senaryo(mod, yeniBozuk, ilkYuva);
        await YedekAlinamaz(mod);
        await YarimYedek(mod);
        await Cakisma(mod);
        Console.WriteLine("UC-03 · iki yuva sırası × yeni/eski bozuk, ham bayt koruma, tekrar açılış, tek ödül, yedek alınamazsa yazım yok, yarım yedek ve çatışma GEÇTİ");
    }

    // ilkYuva: ilk yazımın düştüğü yuva (0 ya da 1) — yuva sırasının iki yönü de sınanır.
    static async Task Senaryo(Dictionary<string, string> mod, bool yeniBozuk, int ilkYuva)
    {
        string d = Path.Combine(Path.GetTempPath(), "korant-uc03-" + Guid.NewGuid().ToString("N"));
        try
        {
            Directory.CreateDirectory(d);
            Kur(mod, d);
            if (ilkYuva == 1)
            {
                // Yuvaları yer değiştir: daha yeni kayıt bu kez 0. yuvada.
                File.Move(Yol(d, 0), Yol(d, 0) + ".x"); File.Move(Yol(d, 1), Yol(d, 0)); File.Move(Yol(d, 0) + ".x", Yol(d, 1));
            }
            var b0 = File.ReadAllBytes(Yol(d, 0)); var b1 = File.ReadAllBytes(Yol(d, 1));
            int yeni = Sira(b0) > Sira(b1) ? 0 : 1, hedef = yeniBozuk ? yeni : 1 - yeni;
            Bekle(yeni == (ilkYuva == 0 ? 1 : 0), "yuva sırası kurulumu");
            var asil = File.ReadAllBytes(Yol(d, hedef));
            var bozuk = (byte[])asil.Clone();
            bozuk[21] ^= 1;
            File.WriteAllBytes(Yol(d, hedef), bozuk);
            var saglam = File.ReadAllBytes(Yol(d, 1 - hedef));

            // 1) Açılış: ham bozuk baytlar kurtarma dizininde doğrulanmış olarak durur; asıllar değişmez.
            var w = await YerelDunya.Ac(d, mod);
            long e = w.YeniEkran();
            var liste = await w.Hesap(e, "char.list", "{}", An.Simdi, 1);
            Bekle(w.YedektenAcildi && w.BozukKorundu && !w.AktarimEngelli, "bayraklar");
            Bekle(liste.SonucJson.Contains("Işıkhan") && liste.SonucJson.Contains("Elara") == !yeniBozuk, "sağlam yuva");
            await w.Kapat();
            var y = Yedekler(d);
            Bekle(y.Length == 1 && File.ReadAllBytes(y[0]).SequenceEqual(bozuk) && Path.GetFileName(y[0]).Contains(Ozet(bozuk).Substring(0, 32)), "ham yedek");
            Bekle(File.ReadAllBytes(Yol(d, hedef)).SequenceEqual(bozuk) && File.ReadAllBytes(Yol(d, 1 - hedef)).SequenceEqual(saglam), "açılış asılları değiştirdi");

            // 2) Yazımdan önce yeniden açılış: ikinci yedek oluşmaz (içerik özeti ile ad).
            w = await YerelDunya.Ac(d, mod); await w.Kapat();
            Bekle(Yedekler(d).Length == 1, "tekrar açılışta çift yedek");

            // 3) İlk yazım (ödül): bozuk yuvanın üstüne yazılır, yedek kalır; ödül bir kez.
            w = await YerelDunya.Ac(d, mod);
            e = w.YeniEkran();
            var odul = await w.Gonder(e, 1, "{\"type\":\"mq.claim\",\"id\":\"m01\"}", An.Simdi + 1000, 2);
            Bekle(odul.Tamam, "ilk ödül " + odul.Kod);
            await w.Kapat();
            Bekle(File.ReadAllBytes(Yedekler(d)[0]).SequenceEqual(bozuk), "yazım sonrası yedek");
            Bekle(!File.ReadAllBytes(Yol(d, hedef)).SequenceEqual(bozuk) && File.ReadAllBytes(Yol(d, 1 - hedef)).SequenceEqual(saglam), "yazım bozuk yuvaya düşmeli, sağlam yuva korunmalı");
            for (int tur = 0; tur < 2; tur++)
            {
                w = await YerelDunya.Ac(d, mod);
                e = w.YeniEkran();
                Bekle(!w.YedektenAcildi, "yazımdan sonra hâlâ yedekten");
                var tekrar = await w.Gonder(e, 1, "{\"type\":\"mq.claim\",\"id\":\"m01\"}", An.Simdi + 2000, 3);
                Bekle(!tekrar.Tamam && tekrar.Kod == "claimed", "tekrar açılışta ikinci ödül");
                await w.Kapat();
            }
            Bekle(Yedekler(d).Length == 1, "yedek sayısı");
        }
        finally { Directory.Delete(d, true); }
    }

    static (string d, byte[] bozuk, byte[] saglam, int hedef) Hazir(Dictionary<string, string> mod)
    {
        string d = Path.Combine(Path.GetTempPath(), "korant-uc03-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(d);
        Kur(mod, d);
        int hedef = Sira(File.ReadAllBytes(Yol(d, 0))) > Sira(File.ReadAllBytes(Yol(d, 1))) ? 0 : 1;
        var bozuk = File.ReadAllBytes(Yol(d, hedef));
        bozuk[30] ^= 4;
        File.WriteAllBytes(Yol(d, hedef), bozuk);
        return (d, bozuk, File.ReadAllBytes(Yol(d, 1 - hedef)), hedef);
    }

    // Yedek yazılamazsa (kurtarma adında dosya → dizin kurulamaz) hiçbir yuvaya yazılmaz.
    static async Task YedekAlinamaz(Dictionary<string, string> mod)
    {
        var (d, bozuk, saglam, hedef) = Hazir(mod);
        try
        {
            string engel = Path.Combine(d, "kurtarma");
            File.WriteAllText(engel, "engel");
            var w = await YerelDunya.Ac(d, mod);
            long e = w.YeniEkran();
            Bekle(w.YedektenAcildi && !w.BozukKorundu && w.AktarimEngelli, "yedeksiz bayraklar");
            await Red<IOException>(() => w.Gonder(e, 1, "{\"type\":\"mq.claim\",\"id\":\"m01\"}", An.Simdi, 4), "yedeksiz yazım");
            Bekle(!w.YazimiBekle(250), "yedeksiz yazım başarı sayıldı");
            await w.Kapat();
            Bekle(File.ReadAllBytes(Yol(d, hedef)).SequenceEqual(bozuk) && File.ReadAllBytes(Yol(d, 1 - hedef)).SequenceEqual(saglam), "yedeksiz yazımda asıllar değişti");
            Bekle(!Directory.GetFiles(d, "*.tmp").Any(), "yedeksiz yazımda geçici dosya");
            File.Delete(engel);
            w = await YerelDunya.Ac(d, mod);
            e = w.YeniEkran();
            Bekle((await w.Gonder(e, 1, "{\"type\":\"mq.claim\",\"id\":\"m01\"}", An.Simdi, 5)).Tamam, "engel kalkınca ödül");
            await w.Kapat();
            Bekle(Yedekler(d).Length == 1 && File.ReadAllBytes(Yedekler(d)[0]).SequenceEqual(bozuk), "engel sonrası yedek");
        }
        finally { Directory.Delete(d, true); }
    }

    // Önceki denemeden kalan yarım yedek doğrulanmış sayılmaz ve ezilmez; yeni adla tam yedek alınır.
    static async Task YarimYedek(Dictionary<string, string> mod)
    {
        var (d, bozuk, saglam, hedef) = Hazir(mod);
        try
        {
            string kd = Directory.CreateDirectory(Path.Combine(d, "kurtarma")).FullName;
            string ad = Path.Combine(kd, "dunya" + hedef + "-" + Ozet(bozuk).Substring(0, 32) + ".bozuk");
            File.WriteAllBytes(ad, bozuk.Take(bozuk.Length / 2).ToArray());
            var yarim = File.ReadAllBytes(ad);
            var w = await YerelDunya.Ac(d, mod);
            Bekle(w.BozukKorundu, "yarım yedekten sonra koruma");
            await w.Kapat();
            var y = Yedekler(d);
            Bekle(y.Length == 2 && File.ReadAllBytes(ad).SequenceEqual(yarim) && y.Count(x => File.ReadAllBytes(x).SequenceEqual(bozuk)) == 1, "yarım yedek");
        }
        finally { Directory.Delete(d, true); }
    }

    // Aynı sıra numarası: bayt bayt aynıysa çatışma değil; farklıysa açılmaz, dosyalar korunur (kurtarma yolu UC-02).
    static async Task Cakisma(Dictionary<string, string> mod)
    {
        string d = Path.Combine(Path.GetTempPath(), "korant-uc03-" + Guid.NewGuid().ToString("N"));
        try
        {
            Directory.CreateDirectory(d);
            Kur(mod, d);
            int yeni = Sira(File.ReadAllBytes(Yol(d, 0))) > Sira(File.ReadAllBytes(Yol(d, 1))) ? 0 : 1;
            File.Copy(Yol(d, yeni), Yol(d, 1 - yeni), true);
            var w = await YerelDunya.Ac(d, mod);
            Bekle(!w.YedektenAcildi, "aynı iki yuva");
            await w.Kapat();
            // Farklı gövde, aynı sıra: geçerli özetli ikinci bir dünya üret.
            var m = DunyaMotoru.Olustur(mod);
            m.HesapIslemi("local", "char.create", JsonSerializer.Serialize(new { name = "Doruk", race = "sancak", cls = "priest" }), An);
            string baska = Path.Combine(d, "baska");
            using (var depo = new YerelDepo(baska)) { depo.Oku(); for (int i = 0; i < Sira(File.ReadAllBytes(Yol(d, yeni))); i++) depo.Yaz(m.DepoJson()); }
            var kaynak = Directory.GetFiles(baska, "*.v51").Select(File.ReadAllBytes).OrderByDescending(Sira).First();
            Bekle(Sira(kaynak) == Sira(File.ReadAllBytes(Yol(d, yeni))), "çatışma kurulumu");
            File.WriteAllBytes(Yol(d, 1 - yeni), kaynak);
            var a0 = File.ReadAllBytes(Yol(d, 0)); var a1 = File.ReadAllBytes(Yol(d, 1));
            try { await YerelDunya.Ac(d, mod); throw new Exception("UC-03 · çatışma açıldı"); }
            catch (KurtarmaGerekli k) { Bekle(k.Neden == KurtarmaNedeni.Catisma, "çatışma nedeni"); }
            Bekle(File.ReadAllBytes(Yol(d, 0)).SequenceEqual(a0) && File.ReadAllBytes(Yol(d, 1)).SequenceEqual(a1), "çatışmada asıllar");
        }
        finally { Directory.Delete(d, true); }
    }
}
