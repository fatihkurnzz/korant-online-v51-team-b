// UT2 · Çanta, kayıt ve öğretici sınırları (üçüncü tur iş 2).
// Kullanım (depo kökünden): dotnet run --project unity/tools/SinirTest -c Release
//  1) node unity/tools/SinirTest/sinir_ornek.mjs web kurallarıyla (oyun-son/shared) senaryoları üretir.
//  2) Her senaryo Unity yerel dünyasında (YerelDunya, Jint) diskten açılır; her adımdan sonra dünya kapatılır,
//     disk dökümü Node'unkiyle bayt bayt karşılaştırılır ve dünya yeniden açılır. Çift onay adımları kuyruğa
//     birlikte bırakılır (yanıt beklenmeden ikinci dokunuş).
//  3) Unity'ye özgü bağdaştırıcı menüleri (kutlama, rehber, posta, çanta) ve kayıt/kurtarma uçları ayrıca sınanır.
// Çıkış kodu: 0 geçti, 1 kaldı.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Threading.Tasks;
using Korant.Motor;

static class Program
{
    static int Hata, Gecen;
    static readonly SortedDictionary<string, int> MenuSay = new SortedDictionary<string, int>();
    static string Kok;
    static readonly string[] Adimlar = {"story","battle","bar","hunt","carsi","merchant","equip","child","worm","rescue","skills","quests","chat"};

    static void Bekle(bool ok, string neden)
    {
        if (ok) { Gecen++; return; }
        Hata++;
        if (Hata <= 40) Console.WriteLine("  HATA: " + neden);
    }

    static async Task<int> Main(string[] args)
    {
        CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
        Kok = KokBul();
        var mod = ModulleriYukle();
        var ornekler = Uret();
        Console.WriteLine($"Node senaryoları: {ornekler.Count}");
        async Task Guvenli(string ad, Func<Task> f)
        {
            try { await f(); }
            catch (Exception x) { Bekle(false, ad + " · beklenmeyen istisna " + x.GetType().Name + ": " + x.Message); Console.WriteLine("KALDI  " + ad); }
        }
        foreach (var s in ornekler) await Guvenli(s["ad"]!.GetValue<string>(), () => Senaryo(s, mod));
        await Guvenli("içe alım", () => IceAlimUclari(ornekler.First(x => x["ad"]!.GetValue<string>() == "web:v2-120"), mod));
        await Guvenli("kurtarma", () => AdaydanDonus(mod));
        await Guvenli("bozuk posta", () => BozukPosta(ornekler.First(x => x["ad"]!.GetValue<string>() == "posta:120"), mod));
        await Guvenli("çift onay", () => CiftOnay(mod));
        await Guvenli("çanta", () => { CantaSayfalari(); return Task.CompletedTask; });
        Console.WriteLine($"Açılış yolu (SavasOku + hud + rehber + çanta) denetlenen açılış: {Acilis}, bunların {AcikSavas} tanesinde açık savaş");
        Console.WriteLine("Denetlenen bağdaştırıcı menüleri: " + string.Join(", ", MenuSay.Select(x => x.Key + "×" + x.Value)));
        Console.WriteLine($"\nKontrol: {Gecen} geçti, {Hata} kaldı");
        Console.WriteLine(Hata == 0 ? "SONUÇ: GEÇTİ" : "SONUÇ: KALDI");
        return Hata == 0 ? 0 : 1;
    }

    static string KokBul()
    {
        var d = new DirectoryInfo(AppContext.BaseDirectory);
        while (d != null && !Directory.Exists(Path.Combine(d.FullName, "oyun-son", "shared"))) d = d.Parent;
        return d?.FullName ?? throw new Exception("depo kökü bulunamadı");
    }

    static Dictionary<string, string> ModulleriYukle()
    {
        var js = Path.Combine(Kok, "unity", "KorantKesit", "Assets", "StreamingAssets", "js");
        var d = new Dictionary<string, string>();
        foreach (var f in SavasMotoru.ListeyiCoz(File.ReadAllText(Path.Combine(js, "liste.json")))) d[f] = File.ReadAllText(Path.Combine(js, "shared", f));
        return d;
    }

    static List<JsonNode> Uret()
    {
        var psi = new ProcessStartInfo("node", "unity/tools/SinirTest/sinir_ornek.mjs")
        { WorkingDirectory = Kok, UseShellExecute = false, RedirectStandardOutput = true, StandardOutputEncoding = Encoding.UTF8 };
        using var p = Process.Start(psi);
        string veri = p.StandardOutput.ReadToEnd();
        p.WaitForExit();
        if (p.ExitCode != 0) throw new Exception("Node senaryo üretimi " + p.ExitCode);
        return JsonNode.Parse(veri).AsArray().Select(x => x).ToList();
    }

    static string GeciciDizin(string ad) => Path.Combine(Path.GetTempPath(), "ut2-" + ad.Replace(':', '-') + "-" + Guid.NewGuid().ToString("N"));

    static string DiskOku(string yol)
    {
        using var depo = new YerelDepo(yol);
        return depo.Oku();
    }

    static async Task Senaryo(JsonNode s, Dictionary<string, string> mod)
    {
        string ad = s["ad"]!.GetValue<string>();
        string yol = GeciciDizin(ad);
        int once = Hata;
        try
        {
            if (s["raw"] != null)
            {
                // Eski web dışa aktarımı: BOM ve boşlukla, doğrulanmış kopya; boş dünyaya tek aktarım.
                string raw = s["raw"]!.GetValue<string>();
                WebKaydi aday;
                using (var akis = new MemoryStream(Encoding.UTF8.GetBytes("\uFEFF " + raw + "\r\n"), false))
                    aday = await WebKaydi.Hazirla(akis, mod, s["t"]!.GetValue<long>());
                Bekle(aday.Json == s["aday"]!.GetValue<string>(), ad + " · aday dünya Node ile aynı");
                var w = await YerelDunya.Ac(yol, mod);
                long we = w.YeniEkran();
                var ilk = await w.Aktar(we, aday);
                var ikinci = await w.Aktar(we, aday);
                await w.Kapat();
                Bekle(ilk == AktarimSonucu.Aktarildi && ikinci == AktarimSonucu.AyniKayit, ad + " · tek aktarım");
                Bekle(DiskOku(yol) == aday.Json, ad + " · aktarım diske yazıldı");
                w = await YerelDunya.Ac(yol, mod);
                we = w.YeniEkran();
                var kart = await w.Hesap(we, "char.list", "{}", s["t"]!.GetValue<long>(), 123);
                await w.Kapat();
                Bekle(kart.SonucJson == s["liste"]!.GetValue<string>(), ad + " · karakter kartları");
            }
            else
            {
                using var depo = new YerelDepo(yol);
                depo.Yaz(s["giris"]!.GetValue<string>());
            }
            var adimlar = s["adimlar"]!.AsArray();
            string durum = null;
            for (int i = 0; i < adimlar.Count; i++)
            {
                var d = await YerelDunya.Ac(yol, mod);
                long e = d.YeniEkran();
                await AcilisYolu(ad, i, d, e, adimlar[i]!["oyuncu"]!.GetValue<int>(), adimlar[i]!["now"]!.GetValue<long>());
                var grup = new List<JsonNode> { adimlar[i] };
                if (i + 1 < adimlar.Count && adimlar[i + 1]!["cift"]!.GetValue<bool>()) grup.Add(adimlar[++i]);
                // Çift dokunuş: ikinci komut ilki yanıtlanmadan kuyruğa girer.
                var gorevler = grup.Select(a => d.Gonder(e, a["oyuncu"]!.GetValue<int>(), a["arg"]!.GetValue<string>(),
                    a["now"]!.GetValue<long>(), a["tohum"]!.GetValue<uint>())).ToList();
                var yanitlar = new List<DunyaSonucu>();
                foreach (var g in gorevler) yanitlar.Add(await g);
                for (int k = 0; k < grup.Count; k++)
                {
                    Bekle(yanitlar[k].Json == grup[k]["cikti"]!.GetValue<string>(), $"{ad} · adım {i - grup.Count + k + 2} zarfı Node ile aynı · {grup[k]["arg"]}");
                    if (yanitlar[k].Tamam) durum = yanitlar[k].DurumJson;
                }
                string menu = grup[0]["menu"]?.GetValue<string>();
                if (menu != null && yanitlar[0].Tamam)
                    MenuDenetle(s, ad, menu, JsonNode.Parse(await d.Menu(e, durum, menu, grup[0]["now"]!.GetValue<long>(), yanitlar[0].SonucJson ?? "{}")),
                        JsonNode.Parse(yanitlar[0].SonucJson ?? "{}"), JsonNode.Parse(durum), d, e);
                await d.Kapat();
                Bekle(DiskOku(yol) == grup[^1]["depo"]!.GetValue<string>(), $"{ad} · adım {i + 1} kapanış sonrası disk Node ile aynı");
            }
            if (s["raw"] != null)
            {
                // İlerleme yazıldıktan sonra aynı web kaydı ezilemez.
                var w = await YerelDunya.Ac(yol, mod);
                long we = w.YeniEkran();
                WebKaydi aday;
                using (var akis = new MemoryStream(Encoding.UTF8.GetBytes(s["raw"]!.GetValue<string>()), false))
                    aday = await WebKaydi.Hazirla(akis, mod, s["t"]!.GetValue<long>());
                var sonuc = await w.Aktar(we, aday);
                await w.Kapat();
                Bekle(sonuc == AktarimSonucu.Dolu && DiskOku(yol) == adimlar[^1]!["depo"]!.GetValue<string>(), ad + " · ilerlemenin üzerine onaysız aktarım yok");
                // Çanta menüsü bütün örnekleri tek kez listeler; son eşya kendi sayfasında seçilir.
                w = await YerelDunya.Ac(yol, mod);
                we = w.YeniEkran();
                var r = await w.Gonder(we, 1, "{\"type\":\"ping\"}", adimlar[^1]!["now"]!.GetValue<long>() + 6000, 9);
                var esyalar = JsonNode.Parse(r.DurumJson)!["items"]!.AsArray();
                var canta = JsonNode.Parse(await w.Menu(we, r.DurumJson, "canta", 0, new CantaSirasi().Sorgu()));
                await w.Kapat();
                var cr = Satirlar(canta).ToList();
                int sonId = esyalar[^1]!["id"]!.GetValue<int>();
                int sayfa = Canta.TekilEsyaSayfasi(cr.Count, sonId, j => cr[j]["esyaId"]!.GetValue<int>());
                Bekle(cr.Count == esyalar.Count && cr.Select(x => x["esyaId"]!.GetValue<int>()).Distinct().Count() == esyalar.Count &&
                    sayfa >= 0 && sayfa <= Canta.SonSayfa(esyalar.Count),
                    ad + $" · çanta {cr.Count}/{esyalar.Count} satır, son eşya sayfası {sayfa + 1}");
                Console.WriteLine($"       {ad} · çanta {cr.Count} satır, {Canta.SonSayfa(cr.Count) + 1} sayfa");
            }
            Console.WriteLine((Hata == once ? "GEÇTİ  " : "KALDI  ") + ad + $" · {adimlar.Count} adım, her adımda kapat/aç ve disk eşliği");
        }
        finally { if (Directory.Exists(yol)) Directory.Delete(yol, true); }
    }

    // Unity'nin açılışta okuduğu yol (YerelGiris.Akis.cs Diyar: SavasOku, rehber/şehir; HUD; çanta).
    // Bu kısımlar yalnız köprüde bulunan JS'tir (Node eşi yok); atış kuyruğu durdurur, bu yüzden her açılışta denenir.
    static async Task AcilisYolu(string ad, int adim, YerelDunya d, long e, int oyuncu, long now)
    {
        string durum = (await d.EsyaGonder(e, oyuncu, "-", "{}", 0, 0)).yeniKayit;
        var p = JsonNode.Parse(durum);
        var savas = await d.SavasOku(e, oyuncu);
        Bekle((savas != null) == (p["battle"] != null), $"{ad} · açılış {adim + 1} · açık savaş okuması");
        if (savas != null) AcikSavas++;
        if (savas != null) Bekle(!string.IsNullOrEmpty(savas.Kurulum) && savas.Gecmis.Count == p["battle"]!["acts"]!.AsArray().Count, $"{ad} · açılış {adim + 1} · kayıtlı hamleler");
        foreach (var k in new[] { "hud", "rehber", "canta" })
        {
            string ek = k == "canta" ? new CantaSirasi().Sorgu() : "{}";
            var m = JsonNode.Parse(await d.Menu(e, durum, k, now, ek));
            string metin = m.ToJsonString();
            Bekle(!metin.Contains("undefined") && !metin.Contains("NaN"), $"{ad} · açılış {adim + 1} · {k} tanımsız değer");
            if (k == "rehber")
            {
                var tut = p["tut"];
                bool acik = tut != null && string.IsNullOrEmpty(Str(tut, "end"));
                Bekle(Str(m, "step") == (acik ? Adimlar[tut["s"]!.GetValue<int>()] : ""), $"{ad} · açılış {adim + 1} · rehber adımı");
            }
            if (k == "canta")
            {
                var cr = Satirlar(m).ToList();
                Bekle(cr.Count == p["items"]!.AsArray().Count && cr.Select(x => x["esyaId"]!.GetValue<int>()).Distinct().Count() == cr.Count,
                    $"{ad} · açılış {adim + 1} · çanta {cr.Count} satır");
            }
        }
        Acilis++;
    }
    static int Acilis, AcikSavas;

    static IEnumerable<JsonNode> Satirlar(JsonNode m) => m["rows"]?.AsArray().Select(x => x) ?? Enumerable.Empty<JsonNode>();
    static string Str(JsonNode n, string k) => n?[k]?.GetValue<string>() ?? "";

    static void MenuDenetle(JsonNode s, string ad, string menu, JsonNode m, JsonNode sonuc, JsonNode durum, YerelDunya d, long e)
    {
        MenuSay[menu] = MenuSay.TryGetValue(menu, out var n) ? n + 1 : 1;
        string metin = m.ToJsonString();
        Bekle(!metin.Contains("undefined") && !metin.Contains("NaN"), ad + " · " + menu + " menüsünde tanımsız değer");
        var rows = Satirlar(m).ToList();
        switch (menu)
        {
            case "kutlama":
            {
                var tut = durum["tut"];
                if (Str(tut, "end") == "done")
                {
                    Bekle(Str(m, "baslik") == "Öğreticiyi tamamladın" && rows.Count == 4 && Str(rows[3], "hedef") == "kapat", ad + " · bitiş kartı");
                    break;
                }
                Bekle(Str(m, "baslik") == "Öğreticiyi atladın" && rows.Count == 4, ad + " · atlama kartı " + metin);
                var starter = sonuc["starter"];
                string eylem = Str(starter, "action");
                var son = rows.Count > 0 ? rows[^1] : null;
                bool donustu = sonuc["loot"]!.AsArray().Any(x => Str(x, "t") == "item" && x["donustu"] != null);
                Bekle(!donustu || Str(rows[0], "ad").Contains("Çanta dolu"), ad + " · dönüşen miğfer satırı");
                if (eylem is "equip-owned" or "equip-gift")
                {
                    int id = starter["id"]!.GetValue<int>();
                    Bekle(Str(son, "hedef") == "canta" && son["esyaId"]?.GetValue<int>() == id && Str(son, "etiket") == "Çantada aç", ad + " · başlangıç silahı kısayolu");
                    var esya = durum["items"]!.AsArray().Single(x => x["id"]!.GetValue<int>() == id);
                    Bekle(esya["b"]!.GetValue<string>().StartsWith("w:", StringComparison.Ordinal), ad + " · kısayol silahı gösteriyor");
                    // Çantada aynı örneği tek sayfada bul (120 eşyada da).
                    var canta = JsonNode.Parse(d.Menu(e, durum.ToJsonString(), "canta", 0, new CantaSirasi().Sorgu()).GetAwaiter().GetResult());
                    var cr = Satirlar(canta).ToList();
                    int sayfa = Canta.TekilEsyaSayfasi(cr.Count, id, i => cr[i]["esyaId"]!.GetValue<int>());
                    Bekle(sayfa >= 0 && cr.Count == durum["items"]!.AsArray().Count, ad + $" · çanta {cr.Count} satır, silah sayfası {sayfa + 1}");
                }
                else if (eylem == "free-bag-buy")
                    Bekle(Str(son, "hedef") == "canta" && Str(son, "ad").Contains("yer aç"), ad + " · dolu çanta yönlendirmesi");
                else
                    Bekle(Str(son, "hedef") == "kapat" && son["esyaId"] == null, ad + " · takılı silah değişmiyor");
                if (s["sinif"] != null) Bekle(eylem == (s["eylem"]?.GetValue<string>() ?? ""), ad + " · beklenen başlangıç eylemi " + eylem);
                break;
            }
            case "rehber":
            {
                var tut = durum["tut"];
                bool acik = string.IsNullOrEmpty(Str(tut, "end"));
                string beklenen = acik ? Adimlar[tut["s"]!.GetValue<int>()] : "";
                Bekle(Str(m, "step") == beklenen, ad + $" · rehber adımı {Str(m, "step")} ≠ {beklenen}");
                break;
            }
            case "posta":
                Bekle(rows.Count > 0, ad + " · posta satırları");
                break;
            case "savasOdulu":
            {
                var satir = m["satirlar"]?.AsArray().Select(x => x.GetValue<string>()).ToList() ?? new List<string>();
                if (ad.StartsWith("posta", StringComparison.Ordinal)) Bekle(satir.Any(x => x.Contains("Çanta dolu")), ad + " · dönüşen hediye eşya bildirimi " + metin);
                else Bekle(satir.Any(x => x.Contains("600")) && sonuc["win"]?.GetValue<bool>() == true, ad + " · solucan ödül satırı " + metin);
                break;
            }
        }
    }

    // ---- Hatalı içe alım uçları (WebKaydiTest.Bozuk kapsamında olmayanlar) ----
    static void Ozet(int once, string metin) => Console.WriteLine((Hata == once ? "GEÇTİ  " : "KALDI  ") + metin);

    static async Task IceAlimUclari(JsonNode s, Dictionary<string, string> mod)
    {
        int oncekiHata = Hata;
        string raw = s["raw"]!.GetValue<string>();
        long t = s["t"]!.GetValue<long>();
        async Task<string> Dene(byte[] veri)
        {
            try { using var a = new MemoryStream(veri, false); await WebKaydi.Hazirla(a, mod, t); return "kabul"; }
            catch (NotSupportedException) { return "surum"; }
            catch (InvalidDataException) { return "bozuk"; }
        }
        byte[] B(string x) => Encoding.UTF8.GetBytes(x);
        string Z(string v) => "{\"v\":" + v + "," + raw.Substring(raw.IndexOf("\"dump\"", StringComparison.Ordinal));
        var durumlar = new (string ad, byte[] veri, string beklenen)[]
        {
            ("v=0", B(Z("0")), "surum"),
            ("v=3", B(Z("3")), "surum"),
            ("v=\"2\"", B(Z("\"2\"")), "bozuk"),
            ("v=2.5", B(Z("2.5")), "bozuk"),
            ("v yok", B("{" + raw.Substring(raw.IndexOf("\"dump\"", StringComparison.Ordinal))), "bozuk"),
            ("yalnız BOM", new byte[] { 0xef, 0xbb, 0xbf }, "bozuk"),
            ("boş", Array.Empty<byte>(), "bozuk"),
            ("UTF-16", Encoding.Unicode.GetBytes(raw), "bozuk"),
            ("32 MiB üstü", B(raw + new string(' ', 32 * 1024 * 1024)), "bozuk"),
            ("ek anahtar", B(raw.Substring(0, raw.Length - 1) + ",\"x\":1}"), "bozuk"),
            ("eşya kimliği tekrar", B(TekrarEsya(raw)), "bozuk"),
        };
        string yol = GeciciDizin("icealim");
        try
        {
            // Dolu dünya: hiçbir ret diske dokunmamalı.
            var w = await YerelDunya.Ac(yol, mod);
            long e = w.YeniEkran();
            Bekle((await w.Hesap(e, "char.create", JsonSerializer.Serialize(new { name = "Yerinde", race = "ocak", cls = "priest" }), t, 5)).Tamam, "içe alım · kurulum");
            await w.Kapat();
            var once = Directory.GetFiles(yol, "*.v51").ToDictionary(x => x, File.ReadAllBytes);
            foreach (var (adi, veri, beklenen) in durumlar)
            {
                string r = await Dene(veri);
                Bekle(r == beklenen, $"içe alım · {adi} → {r} (beklenen {beklenen})");
            }
            Bekle(once.All(x => File.ReadAllBytes(x.Key).SequenceEqual(x.Value)) && !Directory.GetFiles(yol, "*.tmp").Any(), "içe alım · retlerde yuvalar değişmedi");
            // Geçerli kayıt da dolu dünyanın üzerine yazılamaz.
            w = await YerelDunya.Ac(yol, mod);
            e = w.YeniEkran();
            WebKaydi aday;
            using (var a = new MemoryStream(B(raw), false)) aday = await WebKaydi.Hazirla(a, mod, t);
            var sonuc = await w.Aktar(e, aday);
            await w.Kapat();
            Bekle(sonuc == AktarimSonucu.Dolu && once.All(x => File.ReadAllBytes(x.Key).SequenceEqual(x.Value)), "içe alım · dolu dünyaya onaysız ezme yok");
            Ozet(oncekiHata, $"içe alım · {durumlar.Length} hatalı/ileri sürüm girdisi ve dolu dünyaya ezme denetlendi");
        }
        finally { if (Directory.Exists(yol)) Directory.Delete(yol, true); }
    }

    static string TekrarEsya(string raw)
    {
        var j = JsonNode.Parse(raw);
        var items = j["dump"]!["players"]![0]!["state"]!["items"]!.AsArray();
        items[1]!["id"] = items[0]!["id"]!.GetValue<int>();
        return j.ToJsonString();
    }

    // ---- Kurtarma kopyasından geri yükleme: açık dünyada engel, kapalıyken mevcut yuvalar saklanır ----
    static async Task AdaydanDonus(Dictionary<string, string> mod)
    {
        int oncekiHata = Hata;
        string yol = GeciciDizin("kurtar");
        long t = 1800000000000;
        try
        {
            var w = await YerelDunya.Ac(yol, mod);
            long e = w.YeniEkran();
            Bekle((await w.Hesap(e, "char.create", JsonSerializer.Serialize(new { name = "Eskidunya", race = "sancak", cls = "warrior" }), t, 1)).Tamam, "kurtarma · A");
            Bekle((await w.Gonder(e, 1, "{\"type\":\"tut.skip\"}", t + 1000, 2)).Tamam, "kurtarma · A atlama");
            await w.Kapat();
            string a = DiskOku(yol);
            KayitKurtarma.YeniDunya(yol, true);
            w = await YerelDunya.Ac(yol, mod);
            e = w.YeniEkran();
            Bekle((await w.Hesap(e, "char.create", JsonSerializer.Serialize(new { name = "Yenidunya", race = "ocak", cls = "mage" }), t + 2000, 3)).Tamam, "kurtarma · B");
            // Dünya açıkken inceleme de kilide takılır (yalnız okuyan işlem bile).
            bool kilitli = false;
            try { KayitKurtarma.Incele(yol); } catch (IOException) { kilitli = true; }
            await w.Kapat();
            Bekle(kilitli, "kurtarma · açık dünyada inceleme kilide takıldı");
        }
        catch { if (Directory.Exists(yol)) Directory.Delete(yol, true); throw; }
        try
        {
            var once = Anlik(yol);
            // Açık dünya kapatılmadan dönüş denemesi: kilit.
            var w = await YerelDunya.Ac(yol, mod);
            bool engel = false;
            try { KayitKurtarma.AdaydanDon(yol, Directory.GetFiles(Path.Combine(yol, "kurtarma"))[0]); }
            catch (IOException) { engel = true; }
            await w.Kapat();
            Bekle(engel && Ayni(once, Anlik(yol)), "kurtarma · açık dünyada geri yükleme engellendi, dosyalar aynı");
            var adaylar = KayitKurtarma.Incele(yol);
            var eski = adaylar.First(x => x.Ad.StartsWith("kurtarma/", StringComparison.Ordinal) && x.Durum == AdayDurumu.Gecerli);
            string b = DiskOku(yol);
            KayitKurtarma.AdaydanDon(yol, eski.Yol);
            string geri = DiskOku(yol);
            Bekle(geri.Contains("Eskidunya") && !geri.Contains("Yenidunya"), "kurtarma · kurtarma kopyasından dönüş");
            // B dünyasının iki yuvası da ham olarak saklanmış olmalı.
            var kopyalar = Directory.GetFiles(Path.Combine(yol, "kurtarma")).Select(File.ReadAllBytes).ToList();
            Bekle(once.Where(x => x.Key.EndsWith(".v51", StringComparison.Ordinal)).All(x => kopyalar.Any(k => k.SequenceEqual(x.Value))), "kurtarma · dönülmeden önce mevcut yuvalar saklandı");
            var w2 = await YerelDunya.Ac(yol, mod);
            long e2 = w2.YeniEkran();
            var liste = await w2.Hesap(e2, "char.list", "{}", t + 9000, 4);
            var tekrar = await w2.Gonder(e2, 1, "{\"type\":\"tut.skip\"}", t + 9000, 5);
            await w2.Kapat();
            Bekle(liste.SonucJson.Contains("Eskidunya") && !tekrar.Tamam && tekrar.Kod == "tut-ended", "kurtarma · dönüşten sonra atlama hediyesi tekrarlanmaz");
            Bekle(b.Contains("Yenidunya"), "kurtarma · B kurulumu");
            Ozet(oncekiHata, "kurtarma · kurtarma/ kopyasından dönüş, açık dünyada kilit, mevcut yuvaların saklanması ve tek hediye");
        }
        finally { if (Directory.Exists(yol)) Directory.Delete(yol, true); }
    }

    // Bilinmeyen eşya tabanlı posta: web kuralı GameError değil TypeError atar. Unity yazımı durdurmalı, diski
    // değiştirmemeli, yeniden açılışta dünya ve posta yerinde olmalı (çökme veya kayıp yok).
    static async Task BozukPosta(JsonNode s, Dictionary<string, string> mod)
    {
        int oncekiHata = Hata;
        string yol = GeciciDizin("bozukposta");
        try
        {
            string giris = s["giris"]!.GetValue<string>().Replace("w:mace:0", "w:yok:0");
            Bekle(giris != s["giris"]!.GetValue<string>(), "bozuk posta · örnek");
            using (var depo = new YerelDepo(yol)) depo.Yaz(giris);
            var once = Anlik(yol);
            long t = 1900000000000;
            var w = await YerelDunya.Ac(yol, mod);
            long e = w.YeniEkran();
            string hata1 = null, hata2 = null;
            try { await w.Gonder(e, 1, "{\"type\":\"mail.claim\",\"id\":\"ut2hediye01\"}", t, 1); } catch (Exception x) { hata1 = x.GetType().Name; }
            try { await w.Gonder(e, 1, "{\"type\":\"ping\"}", t + 1, 2); } catch (Exception x) { hata2 = x.GetType().Name; }
            await w.Kapat();
            Bekle(hata1 != null && hata2 == nameof(IOException) && Ayni(once, Anlik(yol)), $"bozuk posta · yazım durdu ({hata1}, {hata2}), disk aynı");
            w = await YerelDunya.Ac(yol, mod);
            e = w.YeniEkran();
            var liste = await w.Gonder(e, 1, "{\"type\":\"mail.list\"}", t + 2, 3);
            var diger = await w.Gonder(e, 1, "{\"type\":\"mail.claim\",\"id\":\"ut2esya001\"}", t + 3, 4);
            await w.Kapat();
            Bekle(liste.Tamam && liste.SonucJson.Contains("ut2hediye01") && !diger.Tamam && diger.Kod == "bag-full", "bozuk posta · yeniden açılış, posta yerinde, diğer işlemler sürüyor");
            Ozet(oncekiHata, $"bozuk posta · bilinmeyen taban: komut {hata1}, kuyruk durdu, disk değişmedi, yeniden açılışta posta korunuyor");
        }
        finally { if (Directory.Exists(yol)) Directory.Delete(yol, true); }
    }

    static Dictionary<string, byte[]> Anlik(string yol) =>
        Directory.GetFiles(yol, "*", SearchOption.AllDirectories).Where(x => !x.EndsWith("dunya.lock", StringComparison.Ordinal)).ToDictionary(x => x, File.ReadAllBytes);
    static bool Ayni(Dictionary<string, byte[]> a, Dictionary<string, byte[]> b) =>
        a.Count == b.Count && a.All(x => b.TryGetValue(x.Key, out var v) && v.SequenceEqual(x.Value));

    // ---- Aynı işlemi iki kez onaylama: kuşanma kaynağı ve tek onay ----
    static async Task CiftOnay(Dictionary<string, string> mod)
    {
        int oncekiHata = Hata;
        string yol = GeciciDizin("cift");
        long t = 1800000000000;
        try
        {
            var w = await YerelDunya.Ac(yol, mod);
            long e = w.YeniEkran();
            Bekle((await w.Hesap(e, "char.create", JsonSerializer.Serialize(new { name = "Ciftonay", race = "sancak", cls = "warrior" }), t, 1)).Tamam, "çift onay · kurulum");
            var atla = await w.Gonder(e, 1, "{\"type\":\"tut.skip\"}", t + 1000, 2);
            int id = JsonNode.Parse(atla.SonucJson)!["starter"]!["id"]!.GetValue<int>();
            string kaynak = atla.DurumJson;
            string komut = "{\"type\":\"item.equip\",\"id\":" + id + ",\"slot\":\"wr\"}";
            var a = w.EsyaGonder(e, 1, kaynak, komut, t + 2000, 3);
            var b = w.EsyaGonder(e, 1, kaynak, komut, t + 2000, 3);
            var ra = await a; var rb = await b;
            Bekle(ra.yanit?.Tamam == true && ra.yeniKayit == null && rb.yanit == null && rb.yeniKayit == ra.yanit.DurumJson,
                "çift onay · aynı kaynaktan ikinci kuşanma çalışmadı, güncel kayıt döndü");
            // İkinci karakter yoksa ödeme yapılmamalı: aynı satın alma çift dokunuşta yalnız eski kaynak denetimiyle durur.
            var satis = JsonNode.Parse(ra.yanit.DurumJson)!["items"]!.AsArray().First(x => x["id"]!.GetValue<int>() != id && JsonNode.Parse(ra.yanit.DurumJson)!["heroes"]!["h0"]!["eq"]!.AsObject().All(y => y.Value!.GetValue<int>() != x["id"]!.GetValue<int>()))["id"]!.GetValue<int>();
            string sat = "{\"type\":\"item.sell\",\"ids\":[" + satis + "]}";
            var s1 = w.EsyaGonder(e, 1, ra.yanit.DurumJson, sat, t + 3000, 4);
            var s2 = w.EsyaGonder(e, 1, ra.yanit.DurumJson, sat, t + 3000, 4);
            var x1 = await s1; var x2 = await s2;
            Bekle(x1.yanit?.Tamam == true && x2.yanit == null && x2.yeniKayit == x1.yanit.DurumJson, "çift onay · satışta tek ödeme");
            await w.Kapat();
            var onay = new TekOnay<string>();
            onay.Ac("x");
            Bekle(onay.Al() == "x" && onay.Al() == null && !onay.Bekliyor, "çift onay · TekOnay ikinci alımda boş");
            Ozet(oncekiHata, "çift onay · kuşanma ve satış aynı kaynaktan iki kez çalışmaz, TekOnay tek kullanımlık");
        }
        finally { if (Directory.Exists(yol)) Directory.Delete(yol, true); }
    }

    // ---- 119/120/121 eşyada sayfa sınırları ----
    static void CantaSayfalari()
    {
        int oncekiHata = Hata;
        foreach (var (adet, son) in new[] { (119, 7), (120, 7), (121, 8) })
        {
            Bekle(Canta.SonSayfa(adet) == son, $"çanta · {adet} eşyada son sayfa {Canta.SonSayfa(adet) + 1}");
            Bekle(Canta.TekilEsyaSayfasi(adet, adet, i => i + 1) == (adet - 1) / Canta.Kapasite, $"çanta · {adet}. eşyanın sayfası");
            Bekle(Canta.Secim(adet, son, adet, i => i + 1) == (adet - 1) % Canta.Kapasite, $"çanta · {adet}. eşyanın hücresi");
        }
        Ozet(oncekiHata, "çanta · 119/120/121 eşyada son sayfa, sayfa ve hücre");
    }
}
