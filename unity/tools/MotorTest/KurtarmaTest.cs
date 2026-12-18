using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Threading;
using System.Threading.Tasks;
using Korant.Motor;

// UC-02 (P8 V7 Unity çapraz inceleme): çift bozulma ve aynı sürümde çatışma çıkmazı.
// Kişisel kayıt kullanılmaz; sentetik dünya geçici dizinde kurulur. Fable geliştirici katkısı; bağımsız kabul değildir.
static class KurtarmaTest
{
    static void Bekle(bool ok, string neden) { if (!ok) throw new Exception("UC-02 · " + neden); }
    static readonly DunyaOrtami An = new DunyaOrtami { Simdi = 1800000000000, Tohum = 51, Botlar = false };
    static string Yol(string d, int i) => Path.Combine(d, "dunya" + i + ".v51");
    static long Sira(byte[] b) => BitConverter.ToInt64(b, 8);
    static string Ozet(byte[] b) { using var h = SHA256.Create(); return BitConverter.ToString(h.ComputeHash(b)).Replace("-", "").ToLowerInvariant(); }
    static Dictionary<string, byte[]> Anlik(string d) => Directory.GetFiles(d, "*", SearchOption.AllDirectories)
        .Where(f => !f.EndsWith("dunya.lock")).ToDictionary(f => Path.GetRelativePath(d, f), File.ReadAllBytes);
    static bool Ayni(Dictionary<string, byte[]> a, Dictionary<string, byte[]> b) => a.Count == b.Count && a.All(x => b.TryGetValue(x.Key, out var v) && v.SequenceEqual(x.Value));
    static async Task<KurtarmaGerekli> AcilmazMi(string d, Dictionary<string, string> mod)
    {
        try { var w = await YerelDunya.Ac(d, mod); await w.Kapat(); }
        catch (KurtarmaGerekli k) { return k; }
        throw new Exception("UC-02 · dünya açıldı, kurtarma bekleniyordu");
    }

    // İki geçerli yuva (Işıkhan; sonra Işıkhan+Elara). İlk Kan ödülü hazır.
    static string Kur(Dictionary<string, string> mod, string d)
    {
        var m = DunyaMotoru.Olustur(mod);
        Bekle(m.HesapIslemi("local", "char.create", JsonSerializer.Serialize(new { name = "Işıkhan", race = "ocak", cls = "warrior" }), An).Tamam, "kurulum");
        Bekle(m.Gonder(1, "{\"type\":\"tut.skip\"}", An).Tamam, "öğretici");
        var j = JsonNode.Parse(m.DepoJson());
        j["players"][0]["state"]["stats"]["wins"] = 1;
        m.DepoYukle(j.ToJsonString());
        string bir = m.DepoJson();
        m.HesapIslemi("local", "char.create", JsonSerializer.Serialize(new { name = "Elara", race = "sancak", cls = "mage" }), An);
        using (var depo = new YerelDepo(d)) { depo.Oku(); depo.Yaz(bir); depo.Yaz(m.DepoJson()); }
        return m.DepoJson();
    }

    static string Yeni(Dictionary<string, string> mod, bool takas)
    {
        string d = Path.Combine(Path.GetTempPath(), "korant-uc02-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(d);
        Kur(mod, d);
        if (takas) { File.Move(Yol(d, 0), Yol(d, 0) + ".x"); File.Move(Yol(d, 1), Yol(d, 0)); File.Move(Yol(d, 0) + ".x", Yol(d, 1)); }
        return d;
    }

    static void IkisiniBoz(string d)
    {
        for (int i = 0; i < 2; i++) { var b = File.ReadAllBytes(Yol(d, i)); b[25 + i] ^= 1; File.WriteAllBytes(Yol(d, i), b); }
    }

    sealed class KesilenAkis : MemoryStream
    {
        readonly long sinir;
        public KesilenAkis(long sinir) { this.sinir = sinir; }
        public override void Write(byte[] buffer, int offset, int count)
        {
            if (Length + count > sinir) throw new IOException("Aygıtta yer kalmadı (benzetim).");
            base.Write(buffer, offset, count);
        }
    }

    public static async Task Sina(Dictionary<string, string> mod)
    {
        foreach (bool takas in new[] { false, true })
        {
            await CiftBozulma(mod, takas);
            await YarimYazimdanDonus(mod, takas);
            await Catisma(mod, takas);
        }
        await IleriSurum(mod);
        Console.WriteLine("UC-02 · iki yuva sırası: çift bozulma (dışa aktarım, iptal, yer yok, onaysız/engelli yeni dünya), yarım yazımdan dönüş, çatışmada seçim, ileri sürüm koruması, tekrar açılışta tek ödül GEÇTİ");
    }

    static async Task CiftBozulma(Dictionary<string, string> mod, bool takas)
    {
        string d = Yeni(mod, takas);
        try
        {
            IkisiniBoz(d);
            var once = Anlik(d);
            Bekle((await AcilmazMi(d, mod)).Neden == KurtarmaNedeni.SaglamYok, "neden");
            var l = KayitKurtarma.Incele(d);
            Bekle(l.Count == 2 && l.All(x => x.Durum == AdayDurumu.Bozuk), "inceleme");
            Bekle(Ayni(once, Anlik(d)), "açılış/inceleme asılları değiştirdi");

            // Dışa aktarım: ham baytlar ve SHA-256 listesi; asıllar değişmez.
            var zipBellek = new MemoryStream();
            Bekle(KayitKurtarma.DisariAktar(d, zipBellek) == 2, "dışa aktarım sayısı");
            zipBellek.Position = 0;
            using (var z = new ZipArchive(zipBellek, ZipArchiveMode.Read))
            {
                foreach (var x in once)
                {
                    using var s = z.GetEntry(x.Key.Replace('\\', '/')).Open();
                    var m = new MemoryStream(); s.CopyTo(m);
                    Bekle(m.ToArray().SequenceEqual(x.Value), "zip içeriği " + x.Key);
                }
                using var r = new StreamReader(z.GetEntry("manifest.json").Open());
                var man = r.ReadToEnd();
                Bekle(once.All(x => man.Contains(Ozet(x.Value))), "manifest özetleri");
            }
            // İptal ve yer yokluğu: istisna, asıllar aynı.
            var iptal = new CancellationTokenSource(); iptal.Cancel();
            try { KayitKurtarma.DisariAktar(d, new MemoryStream(), iptal.Token); throw new Exception("UC-02 · iptal yok sayıldı"); }
            catch (OperationCanceledException) { }
            try { KayitKurtarma.DisariAktar(d, new KesilenAkis(64)); throw new Exception("UC-02 · yer yokluğu yok sayıldı"); }
            catch (IOException) { }
            Bekle(Ayni(once, Anlik(d)), "dışa aktarım hatası asılları değiştirdi");

            // Onaysız yeni dünya yok; saklama engelliyse hiçbir şey silinmez.
            try { KayitKurtarma.YeniDunya(d, false); throw new Exception("UC-02 · onaysız yeni dünya"); }
            catch (InvalidOperationException) { }
            File.WriteAllText(Path.Combine(d, "kurtarma"), "engel");
            try { KayitKurtarma.YeniDunya(d, true); throw new Exception("UC-02 · saklanmadan yeni dünya"); }
            catch (IOException) { }
            File.Delete(Path.Combine(d, "kurtarma"));
            Bekle(Ayni(once, Anlik(d)), "başarısız yeni dünya asılları değiştirdi");

            // Onaylı yeni dünya: ham kopyalar doğrulanmış olarak durur; boş dünya açılır; iki açılışta aynı.
            KayitKurtarma.YeniDunya(d, true);
            var kopya = Directory.GetFiles(Path.Combine(d, "kurtarma")).Select(File.ReadAllBytes).ToList();
            Bekle(once.Values.All(v => kopya.Any(k => k.SequenceEqual(v))) && !File.Exists(Yol(d, 0)) && !File.Exists(Yol(d, 1)), "yeni dünya öncesi saklama");
            for (int tur = 0; tur < 2; tur++)
            {
                var w = await YerelDunya.Ac(d, mod);
                long e = w.YeniEkran();
                var liste = await w.Hesap(e, "char.list", "{}", An.Simdi, 1);
                Bekle(liste.Tamam && !liste.SonucJson.Contains("Işıkhan"), "boş dünya");
                if (tur == 0) Bekle((await w.Hesap(e, "char.create", JsonSerializer.Serialize(new { name = "Doruk", race = "sancak", cls = "priest" }), An.Simdi, 2)).Tamam, "yeni karakter");
                else Bekle(liste.SonucJson.Contains("Doruk"), "yeniden açılışta yeni karakter");
                await w.Kapat();
            }
            Bekle(Directory.GetFiles(Path.Combine(d, "kurtarma")).Length == kopya.Count, "kopyalar korunmalı");
        }
        finally { Directory.Delete(d, true); }
    }

    // Çökme: sağlam yazım dunya0.v51.tmp olarak kaldı, iki yuva bozuk. Doğrulanmış adaydan dönüş.
    static async Task YarimYazimdanDonus(Dictionary<string, string> mod, bool takas)
    {
        string d = Yeni(mod, takas);
        try
        {
            int yeni = Sira(File.ReadAllBytes(Yol(d, 0))) > Sira(File.ReadAllBytes(Yol(d, 1))) ? 0 : 1;
            File.Copy(Yol(d, yeni), Yol(d, 1 - yeni) + ".tmp");
            IkisiniBoz(d);
            await AcilmazMi(d, mod);
            var aday = KayitKurtarma.Incele(d).First();
            Bekle(aday.Durum == AdayDurumu.Gecerli && aday.Ad.EndsWith(".tmp"), "aday");
            var once = Anlik(d);
            // Yazım engeli (ikinci geçici adın yerinde dizin): yuvalar ve aday değişmez.
            string engel = Yol(d, 1) + ".kurtar";
            Directory.CreateDirectory(engel);
            try { KayitKurtarma.AdaydanDon(d, aday.Yol); throw new Exception("UC-02 · engelli dönüş başarı sayıldı"); }
            catch (Exception x) when (x is IOException || x is UnauthorizedAccessException) { }
            Directory.Delete(engel);
            var sonra = Anlik(d);
            Bekle(once.All(x => sonra.TryGetValue(x.Key, out var v) && v.SequenceEqual(x.Value)) && !Directory.GetFiles(d, "*.kurtar").Any(), "engelli dönüşte dosyalar değişti");
            aday = KayitKurtarma.Incele(d).First(x => x.Durum == AdayDurumu.Gecerli);
            KayitKurtarma.AdaydanDon(d, aday.Yol);
            Bekle(!Directory.GetFiles(d, "*.tmp").Any(), "dönüş sonrası geçici");
            var kurt = Directory.GetFiles(Path.Combine(d, "kurtarma")).Select(File.ReadAllBytes).ToList();
            Bekle(kurt.Any(k => k.SequenceEqual(once["dunya0.v51"])) && kurt.Any(k => k.SequenceEqual(once["dunya1.v51"])), "bozuk yuvalar saklanmalı");
            var w = await YerelDunya.Ac(d, mod);
            long e = w.YeniEkran();
            Bekle(!w.YedektenAcildi && (await w.Hesap(e, "char.list", "{}", An.Simdi, 1)).SonucJson.Contains("Elara"), "dönüş içeriği");
            Bekle((await w.Gonder(e, 1, "{\"type\":\"mq.claim\",\"id\":\"m01\"}", An.Simdi + 1, 2)).Tamam, "ödül");
            await w.Kapat();
            for (int tur = 0; tur < 2; tur++)
            {
                w = await YerelDunya.Ac(d, mod);
                e = w.YeniEkran();
                var r = await w.Gonder(e, 1, "{\"type\":\"mq.claim\",\"id\":\"m01\"}", An.Simdi + 2, 3);
                Bekle(!r.Tamam && r.Kod == "claimed", "tekrar açılışta ikinci ödül");
                await w.Kapat();
            }
        }
        finally { Directory.Delete(d, true); }
    }

    // Aynı sıra, farklı gövde: kullanıcı yuvalardan birini seçer; diğeri saklanır.
    static async Task Catisma(Dictionary<string, string> mod, bool takas)
    {
        string d = Yeni(mod, takas);
        try
        {
            int yeni = Sira(File.ReadAllBytes(Yol(d, 0))) > Sira(File.ReadAllBytes(Yol(d, 1))) ? 0 : 1;
            long hedefSira = Sira(File.ReadAllBytes(Yol(d, yeni)));
            var m = DunyaMotoru.Olustur(mod);
            m.HesapIslemi("local", "char.create", JsonSerializer.Serialize(new { name = "Doruk", race = "sancak", cls = "priest" }), An);
            string baska = Path.Combine(d, "..", Path.GetFileName(d) + "-b");
            try
            {
                using (var depo = new YerelDepo(baska)) { depo.Oku(); for (long i = 0; i < hedefSira; i++) depo.Yaz(m.DepoJson()); }
                var kaynak = Directory.GetFiles(baska, "*.v51").Select(File.ReadAllBytes).First(b => Sira(b) == hedefSira);
                File.WriteAllBytes(Yol(d, 1 - yeni), kaynak);
            }
            finally { Directory.Delete(baska, true); }
            var once = Anlik(d);
            Bekle((await AcilmazMi(d, mod)).Neden == KurtarmaNedeni.Catisma, "çatışma nedeni");
            var l = KayitKurtarma.Incele(d);
            Bekle(l.Count == 2 && l.All(x => x.Durum == AdayDurumu.Gecerli && x.Sira == hedefSira), "çatışma adayları");
            var secilen = l.Single(x => x.Ad == "dunya" + (1 - yeni) + ".v51");
            KayitKurtarma.AdaydanDon(d, secilen.Yol);
            var kurt = Directory.GetFiles(Path.Combine(d, "kurtarma")).Select(File.ReadAllBytes).ToList();
            Bekle(kurt.Any(k => k.SequenceEqual(once["dunya" + yeni + ".v51"])), "seçilmeyen kopya saklanmalı");
            var w = await YerelDunya.Ac(d, mod);
            var liste = (await w.Hesap(w.YeniEkran(), "char.list", "{}", An.Simdi, 1)).SonucJson;
            await w.Kapat();
            Bekle(liste.Contains("Doruk") && !liste.Contains("Elara"), "seçilen kopya açılmalı");
        }
        finally { Directory.Delete(d, true); }
    }

    // Bilinmeyen ileri sürüm bozuk sayılmaz: açılış NotSupported, yeni dünya ve dönüş reddedilir, dosya aynen kalır.
    static async Task IleriSurum(Dictionary<string, string> mod)
    {
        string d = Yeni(mod, false);
        try
        {
            var b = File.ReadAllBytes(Yol(d, 1)); b[4] = 2; File.WriteAllBytes(Yol(d, 1), b);
            var c = File.ReadAllBytes(Yol(d, 0)); c[30] ^= 1; File.WriteAllBytes(Yol(d, 0), c);
            var once = Anlik(d);
            try { await YerelDunya.Ac(d, mod); throw new Exception("UC-02 · ileri sürüm açıldı"); }
            catch (NotSupportedException) { }
            Bekle(KayitKurtarma.Incele(d).Any(x => x.Durum == AdayDurumu.IleriSurum), "ileri sürüm etiketi");
            try { KayitKurtarma.YeniDunya(d, true); throw new Exception("UC-02 · ileri sürüm silindi"); }
            catch (NotSupportedException) { }
            Bekle(Ayni(once, Anlik(d)), "ileri sürüm dosyaları değişti");
        }
        finally { Directory.Delete(d, true); }
    }
}
