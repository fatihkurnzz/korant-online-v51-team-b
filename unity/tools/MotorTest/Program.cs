// Korant.Motor köprü testi: Jint'teki gerçek JS motoru, Node kaydıyla bit bit aynı mı?
// Kullanım (depo kökünden): dotnet run --project unity/tools/MotorTest -c Release
//  1) ornek_kayit.json adım adım (Baslat/Ilerle): her adımın events JSON'u, pending, over ve birim anlık görüntüsü AYNI olmalı.
//  2) OtoSecim ile tam savaşlar: node unity/tools/oto_oyna.mjs çıktısıyla (hamleler, her adımın olayları, özet) AYNI olmalı.
//  3) V8 Math.exp/log aktarımı: Node'un ürettiği değerlerle bit bit.
//  5) DunyaMotoru: node unity/tools/dunya_kayit.mjs eylem dizisi (world.js dispatch + account.js charOp) her adımda zarf ve
//     depo JSON'u bayt bayt; calc.js hesapları; depo kaydet/yükle ile ortadan devam.
//  6) V8/ICU uyum eşdeğerleri (toLocale*/localeCompare/structuredClone, karşılaştırıcılı sort): unity/tools/uyum_sina.js Node vs Jint.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using Jint;
using Korant.Motor;

static class Program
{
    static string Kok, Sa;
    static int Hata;

    static int Main(string[] args)
    {
        CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
        Kok = KokBul();
        if (Array.IndexOf(args,"--uyum")>=0) { YerelAyarSina(); return Hata==0?0:1; }
        Sa = Path.Combine(Kok, "unity", "KorantKesit", "Assets", "StreamingAssets");
        if (args.Length==0 || Array.IndexOf(args,"--apk-test")>=0)
        {
            AndroidPaketTest.Sina(Sa);
            if (args.Length!=0) return 0;
        }
        var moduller = ModulleriYukle();
        if(args.Length==0 || Array.IndexOf(args,"--aktar")>=0 || Array.IndexOf(args,"--yerel")>=0)
        {
            WebKaydiTest.Sina(Kok,moduller).GetAwaiter().GetResult();
            if(Array.IndexOf(args,"--aktar")>=0) return 0;
        }
        if(args.Length==0 || Array.IndexOf(args,"--koru")>=0 || Array.IndexOf(args,"--yerel")>=0)
        {
            KayitKoruTest.Sina(moduller).GetAwaiter().GetResult();
            KurtarmaTest.Sina(moduller).GetAwaiter().GetResult();
            if(Array.IndexOf(args,"--koru")>=0) return 0;
        }
        if(args.Length==0 || Array.IndexOf(args,"--iksir")>=0 || Array.IndexOf(args,"--yerel")>=0)
        {
            string ornek=File.ReadAllText(Path.Combine(Sa,"kesit","kurulum.json"));
            IksirTest.Sina(moduller,ornek);
            BeceriBilgisiTest.Sina(Kok,moduller,ornek);
            if(Array.IndexOf(args,"--iksir")>=0) return 0;
        }
        if(args.Length==0 || Array.IndexOf(args,"--web-guncel")>=0)
        {
            WebGuncelTest.Sina(Kok,moduller).GetAwaiter().GetResult();
            if(Array.IndexOf(args,"--web-guncel")>=0) return 0;
        }
        if (Array.IndexOf(args, "--oturum") >= 0) { YerelTest.Sina(moduller).GetAwaiter().GetResult(); return 0; }
        if (Array.IndexOf(args, "--sonuc") >= 0) { YerelSavasTest.Sina(moduller).GetAwaiter().GetResult(); return 0; }
        if (Array.IndexOf(args, "--oda") >= 0)
        {
            MuhurTest.Sina(moduller,File.ReadAllText(Path.Combine(Sa,"kesit","kurulum.json")));
            return 0;
        }
        if (Array.IndexOf(args, "--baskin") >= 0) { BaskinTest.Sina(Kok,moduller).GetAwaiter().GetResult(); return 0; }
        if (Array.IndexOf(args, "--avci") >= 0) { AvciTest.Sina(Kok,moduller); return 0; }
        if (Array.IndexOf(args, "--akin") >= 0) { AkinTest.Sina(Kok,moduller).GetAwaiter().GetResult(); return 0; }
        if (Array.IndexOf(args, "--zindan") >= 0) { ZindanTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--ocak") >= 0) { OcakTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--zafer-aniti") >= 0) { ZaferAnitiTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--yemin") >= 0) { YeminTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--anit") >= 0) { AnitTest.Sina(Kok,moduller).GetAwaiter().GetResult(); return 0; }
        if (Array.IndexOf(args, "--nobet") >= 0) { NobetTest.Sina(Kok,moduller); return 0; }
        if (Array.IndexOf(args, "--meydan") >= 0) { MeydanTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--rapor") >= 0) { RaporTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--sefer") >= 0) { SeferTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--uzman") >= 0) { UzmanlikTest.Sina(Kok,moduller); return 0; }
        if (Array.IndexOf(args, "--koleksiyon") >= 0) { KoleksiyonTest.Sina(Kok,moduller); return 0; }
        if (Array.IndexOf(args, "--ansiklopedi") >= 0) { AnsiklopediTest.Sina(moduller,true); return 0; }
        if (Array.IndexOf(args, "--basarim") >= 0) { BasarimTest.Sina(Kok,moduller); return 0; }
        if (Array.IndexOf(args, "--profil") >= 0) { ProfilTest.Sina(Kok,moduller); return 0; }
        if (Array.IndexOf(args, "--harita") >= 0) { HaritaTest.Sina(); return 0; }
        if (Array.IndexOf(args, "--oyuncu-turu") >= 0) { MenuTest.Sina(moduller).GetAwaiter().GetResult(); return 0; }
        if (Array.IndexOf(args, "--ilk-sefer") >= 0) { MenuTest.IlkSefer(moduller).GetAwaiter().GetResult(); return 0; }
        if (Array.IndexOf(args, "--rehber") >= 0) { MenuTest.Sina(moduller,true).GetAwaiter().GetResult(); return 0; }
        if (Array.IndexOf(args, "--siralama") >= 0) { SiralamaTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--topluluk") >= 0) { ToplulukTest.Sina(moduller).GetAwaiter().GetResult(); return 0; }
        if (Array.IndexOf(args, "--hava") >= 0) { HavaTest.Sina(Kok,moduller); return 0; }
        if (Array.IndexOf(args, "--dukkan") >= 0) { DukkanTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--mekan") >= 0) { MekanTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--diyar") >= 0) { DiyarTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--otag") >= 0) { OtagTest.Sina(moduller).GetAwaiter().GetResult(); return 0; }
        if (Array.IndexOf(args, "--iskele") >= 0) { IskeleTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--pazar") >= 0) { PazarTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--klan") >= 0) { KlanTest.Sina(moduller).GetAwaiter().GetResult(); return 0; }
        if (Array.IndexOf(args, "--klan-yetki") >= 0) { KlanYetkiTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--hizli-av") >= 0) { HizliAvTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--duyuru") >= 0) { DuyuruTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--bildirim") >= 0) { BildirimTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--okuma") >= 0) { OkumaTest.Sina(); return 0; }
        if (Array.IndexOf(args, "--erisim") >= 0) { ErisimTest.Sina(); return 0; }
        if (Array.IndexOf(args, "--destan") >= 0) { DestanTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--ana-gorev") >= 0) { AnaGorevTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--gorev") >= 0) { GorevTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--takvim") >= 0) { TakvimTest.Sina(moduller); return 0; }
        if (Array.IndexOf(args, "--sure") >= 0) { SureTest.Sina(moduller).GetAwaiter().GetResult(); return 0; }
        if (Array.IndexOf(args, "--resim") >= 0) { GorunusResimTest.Sina(Kok,moduller); return 0; }
        if (Array.IndexOf(args, "--gorunus") >= 0) { GorunusTest.Sina(moduller).GetAwaiter().GetResult(); return 0; }
        OkumaTest.Sina();
        BildirimTest.Sina(moduller);
        DuyuruTest.Sina(moduller);
        CantaTest.Sina(Kok,moduller).GetAwaiter().GetResult();
        OrsTest.Sina(moduller);
        EsyaAyrintiTest.Sina(Kok,moduller);
        KusanmaTest.Sina(moduller);
        if (Array.IndexOf(args, "--canta") >= 0) return 0;
        GorunusTest.Sina(moduller).GetAwaiter().GetResult();
        HaritaTest.Sina();
        ProfilTest.Sina(Kok,moduller);
        AnsiklopediTest.Sina(moduller,false);
        KoleksiyonTest.Sina(Kok,moduller);
        BasarimTest.Sina(Kok,moduller);
        UzmanlikTest.Sina(Kok,moduller);
        SeferTest.Sina(moduller);
        MeydanTest.Sina(moduller);
        RaporTest.Sina(moduller);
        NobetTest.Sina(Kok,moduller);
        BaskinTest.Sina(Kok,moduller).GetAwaiter().GetResult();
        AvciTest.Sina(Kok,moduller);
        AkinTest.Sina(Kok,moduller).GetAwaiter().GetResult();
        ZindanTest.Sina(moduller);
        OcakTest.Sina(moduller);
        ZaferAnitiTest.Sina(moduller);
        YeminTest.Sina(moduller);
        AnitTest.Sina(Kok,moduller).GetAwaiter().GetResult();
        MuhurTest.Sina(moduller,File.ReadAllText(Path.Combine(Sa,"kesit","kurulum.json")));
        ErisimTest.Sina();
        MenuTest.Sina(moduller).GetAwaiter().GetResult();
        SiralamaTest.Sina(moduller);
        ToplulukTest.Sina(moduller).GetAwaiter().GetResult();
        PazarTest.Sina(moduller);
        IskeleTest.Sina(moduller);
        MekanTest.Sina(moduller);
        HavaTest.Sina(Kok,moduller);
        DukkanTest.Sina(moduller);
        DiyarTest.Sina(moduller);
        AnaGorevTest.Sina(moduller);
        OtagTest.Sina(moduller).GetAwaiter().GetResult();
        KlanTest.Sina(moduller).GetAwaiter().GetResult();
        KlanYetkiTest.Sina(moduller);
        TakvimTest.Sina(moduller);
        SureTest.Sina(moduller).GetAwaiter().GetResult();
        YerelTest.Sina(moduller).GetAwaiter().GetResult();
        YerelSavasTest.Sina(moduller).GetAwaiter().GetResult();
        if (Array.IndexOf(args, "--yerel") >= 0) return 0;
        var kurulum = File.ReadAllText(Path.Combine(Sa, "kesit", "kurulum.json"));

        MatematikSina();
        KayitSina(moduller, kurulum);
        const string Tohumlar = "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16";
        OtoSina(moduller, Tohumlar, "");        // kesit kurulumu (ornek_kayit ile aynı savaş türü)
        OtoSina(moduller, Tohumlar, "zor");     // uzun savaş: ölüm, iksir, ikinci dalga
        OtoSina(moduller, "1,2,3,4,5,6,7,8,9", "duello"); // bire bir Meydan: meydan-denge.js (Math.exp/log), son karşılık, akıllı oto
        SiralamaSina(moduller, kurulum);
        IsParcacigiSina(moduller, kurulum);
        DunyaSina(moduller);
        YerelAyarSina();

        Console.WriteLine(Hata == 0 ? "\nSONUÇ: GEÇTİ (hepsi bit bit aynı)" : $"\nSONUÇ: KALDI ({Hata} hata)");
        return Hata == 0 ? 0 : 1;
    }

    static void Kaldi(string m) { Hata++; if (Hata <= 30) Console.WriteLine("  HATA: " + m); }

    static string KokBul()
    {
        var d = new DirectoryInfo(AppContext.BaseDirectory);
        while (d != null && !Directory.Exists(Path.Combine(d.FullName, "oyun-son", "shared"))) d = d.Parent;
        if (d == null) throw new Exception("depo kökü bulunamadı");
        return d.FullName;
    }

    // Unity'deki yol: liste.json → her dosya (Android'de UnityWebRequest ile)
    static Dictionary<string, string> ModulleriYukle()
    {
        var js = Path.Combine(Sa, "js");
        var liste = SavasMotoru.ListeyiCoz(File.ReadAllText(Path.Combine(js, "liste.json")));
        var d = new Dictionary<string, string>();
        foreach (var f in liste) d[f] = File.ReadAllText(Path.Combine(js, "shared", f));
        Console.WriteLine($"modüller: {d.Count} dosya ({string.Join(", ", liste)})");
        return d;
    }

    static (SavasMotoru m, double ms) Olustur(Dictionary<string, string> mod, string kurulum)
    {
        var sw = Stopwatch.StartNew();
        var m = SavasMotoru.Olustur(mod, kurulum);
        return (m, sw.Elapsed.TotalMilliseconds);
    }

    // ---------- 1) kayıt ----------
    static void KayitSina(Dictionary<string, string> mod, string kurulum)
    {
        Console.WriteLine("\n[1] ornek_kayit.json adım adım");
        using var doc = JsonDocument.Parse(File.ReadAllText(Path.Combine(Sa, "kesit", "ornek_kayit.json")));
        var (m, olusturMs) = Olustur(mod, kurulum);
        var (m2, ikinciMs) = Olustur(mod, kurulum);
        Console.WriteLine($"  Olustur: ilk {olusturMs:F0} ms, ikinci {ikinciMs:F0} ms");
        var adimlar = doc.RootElement.GetProperty("adimlar");
        var sureler = new List<double>();
        int i = 0, hataOnce = Hata;
        foreach (var adim in adimlar.EnumerateArray())
        {
            var secim = adim.GetProperty("secim");
            AdimSonucu r;
            var sw = Stopwatch.StartNew();
            if (secim.ValueKind == JsonValueKind.Null) r = m.Baslat();
            else
            {
                var id = secim[0].GetString();
                var hedef = secim.GetArrayLength() > 1 ? secim[1].GetInt32() : 0;
                SecenekleriSina(m, id, hedef, i);
                sw.Restart();
                r = m.Ilerle(id, hedef);
            }
            sureler.Add(sw.Elapsed.TotalMilliseconds);
            AdimKarsilastir($"adım {i}", adim.GetProperty("sonuc"), r);
            BirimKarsilastir($"adım {i}", adim.GetProperty("birimler"), m.Birimler());
            i++;
        }
        var ozet = Kanonik(doc.RootElement.GetProperty("ozet"));
        var ozetC = KanonikNesne(m.Ozet());
        if (ozet != ozetC) Kaldi($"özet farklı:\n    node {ozet}\n    jint {ozetC}");
        // Bitmiş savaşta Ilerle: motor over döndürür (hata değil)
        Console.WriteLine($"  {i} adım, {(Hata == hataOnce ? "hepsi AYNI (olay JSON'u bayt bayt, pending, over, birimler, özet)" : "FARKLI")}");
        Console.WriteLine($"  süre/advance: ort {sureler.Skip(1).Average():F2} ms, en çok {sureler.Max():F2} ms, ilk (Baslat) {sureler[0]:F2} ms");
    }

    // Kayıttaki seçim, köprünün yasal listelerinde olmalı; geçersiz seçim SavasHatasi vermeli ve durumu değiştirmemeli
    static void SecenekleriSina(SavasMotoru m, string id, int hedef, int i)
    {
        var birimler = m.Birimler();
        var bekleyen = birimler.First(b => b.Taraf == "A" && b.Canli); // yalnız tür denetimi; gerçek bekleyen aşağıda
        if (id.StartsWith("@"))
        {
            // bekleyeni bilmiyoruz: herhangi bir A biriminde içilebilir olmalı
            if (!birimler.Any(b => b.Taraf == "A" && m.IksirIcilebilir(b.Id, id))) Kaldi($"adım {i}: iksir {id} içilemez görünüyor");
            return;
        }
        var sahip = birimler.Where(b => b.Taraf == "A" && b.Canli && m.Beceriler(b.Id).Any(s => s.Id == id && s.Kullanilabilir)).ToList();
        if (sahip.Count == 0) { Kaldi($"adım {i}: {id} hiçbir birimde kullanılabilir değil"); return; }
        var hedefler = m.Hedefler(sahip[0].Id, id);
        if (hedef == 0 ? hedefler.Count != 0 : !hedefler.Contains(hedef)) Kaldi($"adım {i}: hedef {hedef} yasal listede değil [{string.Join(",", hedefler)}]");
        try { m.Ilerle("yok_boyle_beceri", 0); Kaldi($"adım {i}: geçersiz seçim hata vermedi"); }
        catch (SavasHatasi e) { if (e.Kod != "skill-not-equipped") Kaldi($"adım {i}: beklenmeyen kod {e.Kod}"); }
        if (hedef != 0)
        {
            try { m.Ilerle(id, 99999); Kaldi($"adım {i}: geçersiz hedef hata vermedi"); }
            catch (SavasHatasi e) { if (e.Kod != "bad-target") Kaldi($"adım {i}: beklenmeyen kod {e.Kod}"); }
        }
    }

    static void AdimKarsilastir(string ad, JsonElement sonuc, AdimSonucu r)
    {
        var olaylarHam = sonuc.GetProperty("events").GetRawText(); // kayıt JSON.stringify ile yazıldı: ham metin = Node'un JSON.stringify'ı
        if (olaylarHam != r.OlaylarJson) Kaldi($"{ad}: olay JSON'u farklı\n    node {Kisalt(olaylarHam)}\n    jint {Kisalt(r.OlaylarJson)}");
        // Dönüştürülmüş C# nesneleri de kanonik olarak aynı olmalı (sayılar bit bit)
        var kan = Kanonik(sonuc.GetProperty("events"));
        var kanC = KanonikNesne(r.Olaylar.Cast<object>().ToList());
        if (kan != kanC) Kaldi($"{ad}: dönüştürülmüş olaylar farklı\n    node {Kisalt(kan)}\n    c#   {Kisalt(kanC)}");
        var p = sonuc.GetProperty("pending");
        int? pn = p.ValueKind == JsonValueKind.Null ? null : p.GetInt32();
        if (pn != r.Bekleyen) Kaldi($"{ad}: pending {pn} != {r.Bekleyen}");
        var o = sonuc.GetProperty("over");
        var on = o.ValueKind == JsonValueKind.Null ? null : o.GetString();
        if (on != r.Bitti) Kaldi($"{ad}: over {on} != {r.Bitti}");
    }

    static void BirimKarsilastir(string ad, JsonElement node, IReadOnlyList<BirimDurumu> c)
    {
        if (node.GetArrayLength() != c.Count) { Kaldi($"{ad}: birim sayısı {node.GetArrayLength()} != {c.Count}"); return; }
        var i = 0;
        foreach (var u in node.EnumerateArray())
        {
            var b = c[i++];
            var mp = u.TryGetProperty("mp", out var x) ? x.GetDouble() : 0;
            var mx = u.TryGetProperty("maxMp", out var y) ? y.GetDouble() : 0;
            var st = string.Join(",", u.GetProperty("st").EnumerateArray().Select(s => s.GetProperty("s").GetString()));
            if (u.GetProperty("id").GetInt32() != b.Id || u.GetProperty("side").GetString() != b.Taraf || u.GetProperty("hp").GetDouble() != b.Can
                || u.GetProperty("maxHp").GetDouble() != b.CanMax || mp != b.Mp || mx != b.MpMax || u.GetProperty("alive").GetBoolean() != b.Canli || st != string.Join(",", b.Durumlar))
                Kaldi($"{ad}: birim {b.Id} farklı: node {u.GetRawText()} / c# hp={b.Can} mp={b.Mp} alive={b.Canli} st={string.Join(",", b.Durumlar)}");
        }
    }

    // ---------- 2) oto ----------
    static void OtoSina(Dictionary<string, string> mod, string tohumlar, string kip)
    {
        Console.WriteLine($"\n[2] OtoSecim ile tam savaş vs Node autoPlay ({(kip == "" ? "kesit kurulumu" : kip)}, tohumlar {tohumlar})");
        var psi = new ProcessStartInfo("node", $"unity/tools/oto_oyna.mjs \"\" {tohumlar} {kip}")
        { WorkingDirectory = Kok, RedirectStandardOutput = true, UseShellExecute = false, StandardOutputEncoding = Encoding.UTF8 };
        string cikti;
        using (var p = Process.Start(psi)) { cikti = p.StandardOutput.ReadToEnd(); p.WaitForExit(); if (p.ExitCode != 0) { Kaldi("node oto_oyna.mjs başarısız"); return; } }
        using var doc = JsonDocument.Parse(cikti);
        var otoMs = new List<double>(); var ilerleMs = new List<double>(); int hamle = 0, hataOnce = Hata;
        foreach (var s in doc.RootElement.EnumerateArray())
        {
            var seed = s.GetProperty("seed").GetUInt32();
            var (m, _) = Olustur(mod, s.GetProperty("kurulum").GetString());
            var olaylar = s.GetProperty("olaylar").EnumerateArray().Select(e => e.GetString()).ToList();
            var r = m.Baslat();
            if (r.OlaylarJson != olaylar[0]) Kaldi($"tohum {seed}: Baslat olayları farklı");
            var hamleler = new List<string>(); var k = 1;
            while (r.Bitti == null)
            {
                var sw = Stopwatch.StartNew();
                var c = m.OtoSecim();
                otoMs.Add(sw.Elapsed.TotalMilliseconds);
                hamleler.Add($"[\"{c.BeceriId}\",{c.HedefId}]");
                sw.Restart();
                r = m.Ilerle(c.BeceriId, c.HedefId);
                ilerleMs.Add(sw.Elapsed.TotalMilliseconds);
                if (k >= olaylar.Count || r.OlaylarJson != olaylar[k]) { Kaldi($"tohum {seed} adım {k}: olaylar farklı\n    node {Kisalt(k < olaylar.Count ? olaylar[k] : "-")}\n    jint {Kisalt(r.OlaylarJson)}"); break; }
                k++;
                if (k > 2000) { Kaldi("sonsuz savaş?"); break; }
            }
            hamle += hamleler.Count;
            var na = Kanonik(s.GetProperty("actions"));
            var ca = "[" + string.Join(",", hamleler) + "]";
            if (na != ca) Kaldi($"tohum {seed}: hamleler farklı\n    node {Kisalt(na)}\n    jint {Kisalt(ca)}");
            var ns = Kanonik(s.GetProperty("summary")); var cs = KanonikNesne(m.Ozet());
            if (ns != cs) Kaldi($"tohum {seed}: özet farklı\n    node {ns}\n    jint {cs}");
        }
        Console.WriteLine($"  {doc.RootElement.GetArrayLength()} savaş, {hamle} hamle: {(Hata == hataOnce ? "hamleler, tüm olaylar ve özetler AYNI" : "FARKLI")}");
        Console.WriteLine($"  süre: OtoSecim ort {otoMs.Average():F2} ms (en çok {otoMs.Max():F2}), Ilerle ort {ilerleMs.Average():F2} ms (en çok {ilerleMs.Max():F2})");
    }

    // ---------- 3) Math.exp/log ----------
    static void MatematikSina()
    {
        Console.WriteLine("\n[0] V8 Math.exp / Math.log aktarımı (Node değerleriyle bit bit)");
        var betik = @"
const r=(()=>{let a=12345;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})();
const xs=[0,-0,1,-1,0.5,1e-300,5e-324,1e300,709.78,709.79,-745.1,-746,Infinity,-Infinity,NaN,2.718281828459045,0.34657359027997264,1.0397207708399179];
for(let i=0;i<40000;i++){const u=r();xs.push((u-0.5)*1400, u*50-25, Math.pow(10,(u-0.5)*600), u*4, 1+(u-0.5)*1e-5);}
const h=x=>{const b=new DataView(new ArrayBuffer(8));b.setFloat64(0,x);return b.getBigUint64(0).toString(16)};
process.stdout.write(xs.map(x=>[h(x),h(Math.exp(x)),h(Math.log(x))].join(' ')).join('\n'));";
        var psi = new ProcessStartInfo("node", "-") { RedirectStandardInput = true, RedirectStandardOutput = true, UseShellExecute = false };
        string cikti;
        using (var p = Process.Start(psi)) { p.StandardInput.Write(betik); p.StandardInput.Close(); cikti = p.StandardOutput.ReadToEnd(); p.WaitForExit(); }
        int n = 0, farkExp = 0, farkLog = 0, netExp = 0;
        foreach (var satir in cikti.Split('\n'))
        {
            var q = satir.Split(' ');
            if (q.Length != 3) continue;
            double D(string s) => BitConverter.Int64BitsToDouble((long)ulong.Parse(s, NumberStyles.HexNumber));
            var x = D(q[0]); var e = D(q[1]); var l = D(q[2]);
            n++;
            if (!Ayni(V8Matematik.Exp(x), e)) { farkExp++; if (farkExp < 5) Kaldi($"exp({x:R}) {V8Matematik.Exp(x):R} != {e:R}"); }
            if (!Ayni(V8Matematik.Log(x), l)) { farkLog++; if (farkLog < 5) Kaldi($"log({x:R}) {V8Matematik.Log(x):R} != {l:R}"); }
            if (!Ayni(Math.Exp(x), e)) netExp++;
        }
        Console.WriteLine($"  {n} değer: exp farkı {farkExp}, log farkı {farkLog} (karşılaştırma: .NET Math.Exp {netExp} değerde V8'den farklı)");
    }
    static bool Ayni(double a, double b) => BitConverter.DoubleToInt64Bits(a) == BitConverter.DoubleToInt64Bits(b) || (double.IsNaN(a) && double.IsNaN(b));

    // ---------- 4) kararlı sıralama ----------
    static void SiralamaSina(Dictionary<string, string> mod, string kurulum)
    {
        Console.WriteLine("\n[3] Array.prototype.sort kararlılığı (Jint)");
        var e = new Jint.Engine();
        var ok = e.Evaluate("let ok=true; for (const n of [2,10,11,50,200,5000,50000]) { const a=[]; for(let i=0;i<n;i++) a.push({k:(i*7919)%5,i}); a.sort((x,y)=>x.k-y.k); for(let i=1;i<n;i++) if(a[i].k===a[i-1].k&&a[i].i<a[i-1].i) ok=false; } ok").AsBoolean();
        if (!ok) Kaldi("Jint sort kararlı değil"); else Console.WriteLine("  kararlı (2..50000 öğe)");
    }

    // ---------- 5) iş parçacıkları ----------
    // Unity'de önerilen kullanım: Olustur ve Ilerle/OtoSecim arka planda (Task.Run), sonuç ana iş parçacığında işlenir.
    // Aynı örneğe çağrılar SIRALI olmak koşuluyla farklı iş parçacıklarından gelebilir.
    static void IsParcacigiSina(Dictionary<string, string> mod, string kurulum)
    {
        Console.WriteLine("\n[4] iş parçacıkları: Olustur arka planda, adımlar dönüşümlü ana/arka iş parçacığında");
        using var doc = JsonDocument.Parse(File.ReadAllText(Path.Combine(Sa, "kesit", "ornek_kayit.json")));
        var sw = Stopwatch.StartNew();
        var m = System.Threading.Tasks.Task.Run(() => SavasMotoru.Olustur(mod, kurulum)).Result;
        Console.WriteLine($"  Olustur (arka plan, ayrıştırma önbellekte): {sw.Elapsed.TotalMilliseconds:F0} ms");
        int i = 0, hataOnce = Hata;
        foreach (var adim in doc.RootElement.GetProperty("adimlar").EnumerateArray())
        {
            var secim = adim.GetProperty("secim");
            Func<AdimSonucu> f = secim.ValueKind == JsonValueKind.Null ? m.Baslat : () => m.Ilerle(secim[0].GetString(), secim[1].GetInt32());
            var r = i % 2 == 0 ? System.Threading.Tasks.Task.Run(f).Result : f();
            AdimKarsilastir($"adım {i}", adim.GetProperty("sonuc"), r);
            i++;
        }
        Console.WriteLine($"  {i} adım: {(Hata == hataOnce ? "AYNI" : "FARKLI")}");
    }

    // ---------- 6) dünya ----------
    static DunyaOrtami OrtamOku(JsonElement o) => new DunyaOrtami
    {
        Simdi = o.GetProperty("now").GetInt64(),
        Tohum = o.GetProperty("tohum").GetUInt32(),
        Gelistirici = o.GetProperty("dev").GetBoolean(),
        Botlar = o.GetProperty("bots").GetBoolean(),
        Kor = o.GetProperty("kor").GetBoolean(),
        Bekci = o.GetProperty("guard").GetBoolean(),
        Hesap = o.GetProperty("acct").GetString(),
    };

    static DunyaSonucu AdimOyna(DunyaMotoru m, JsonElement a)
    {
        var o = OrtamOku(a.GetProperty("ortam"));
        return a.GetProperty("tur").GetString() == "hesap"
            ? m.HesapIslemi(a.GetProperty("hesap").GetString(), a.GetProperty("tip").GetString(), a.GetProperty("arg").GetString(), o)
            : m.Gonder(a.GetProperty("oyuncu").GetInt32(), a.GetProperty("arg").GetString(), o);
    }

    static void DunyaSina(Dictionary<string, string> mod)
    {
        Console.WriteLine("\n[5] DunyaMotoru: world.js dispatch / account.js charOp / calc.js vs Node (dunya_kayit.mjs)");
        var dosya = Path.Combine(Path.GetTempPath(), $"korant_dunya_{Environment.ProcessId}.json");
        var psi = new ProcessStartInfo("node", $"unity/tools/dunya_kayit.mjs \"{dosya}\"")
        { WorkingDirectory = Kok, RedirectStandardError = true, UseShellExecute = false, StandardErrorEncoding = Encoding.UTF8 };
        using (var p = Process.Start(psi))
        {
            var err = p.StandardError.ReadToEnd(); p.WaitForExit();
            foreach (var l in err.Split('\n', StringSplitOptions.RemoveEmptyEntries)) Console.WriteLine("  node: " + l);
            if (p.ExitCode != 0) { Kaldi("node dunya_kayit.mjs başarısız"); return; }
        }
        using var doc = JsonDocument.Parse(File.ReadAllText(dosya));
        File.Delete(dosya);
        var adimlar = doc.RootElement.GetProperty("adimlar").EnumerateArray().ToList();

        var sw = Stopwatch.StartNew();
        var m = DunyaMotoru.Olustur(mod);
        var ilkMs = sw.Elapsed.TotalMilliseconds;
        sw.Restart();
        var m2 = DunyaMotoru.Olustur(mod);
        var ikinciMs = sw.Elapsed.TotalMilliseconds;
        Console.WriteLine($"  Olustur: ilk {ilkMs:F0} ms (78 modül ayrıştırma + yükleme), ikinci {ikinciMs:F0} ms");

        int hataOnce = Hata, karsilastirma = 0, basarili = 0, ret = 0;
        var turler = new SortedSet<string>(StringComparer.Ordinal);
        var sureler = new List<(string tip, double ms)>();
        foreach (var a in adimlar)
        {
            var ad = $"adım {a.GetProperty("no").GetInt32()} ({a.GetProperty("ad").GetString()})";
            DunyaSonucu r;
            sw.Restart();
            try { r = AdimOyna(m, a); }
            catch (Exception e) { Kaldi($"{ad}: istisna {e.GetType().Name}: {e.Message}"); continue; }
            sureler.Add((a.GetProperty("tip").GetString(), sw.Elapsed.TotalMilliseconds));
            turler.Add(a.GetProperty("tip").GetString());
            var beklenen = a.GetProperty("cikti").GetString();
            karsilastirma++;
            if (r.Json != beklenen) Kaldi($"{ad}: çıktı farklı{Fark(beklenen, r.Json)}");
            if (r.Tamam) basarili++; else ret++;
            using (var z = JsonDocument.Parse(beklenen))
            {
                var zk = z.RootElement;
                if (zk.GetProperty("ok").GetBoolean() != r.Tamam) Kaldi($"{ad}: Tamam alanı zarfla uyuşmuyor");
                else if (!r.Tamam && zk.GetProperty("code").GetString() != r.Kod) Kaldi($"{ad}: Kod alanı zarfla uyuşmuyor");
                if (r.Tamam && zk.GetProperty("result").GetRawText() != r.SonucJson) Kaldi($"{ad}: SonucJson zarfla uyuşmuyor");
                if (r.Tamam && zk.TryGetProperty("state", out var st) && st.GetRawText() != r.DurumJson) Kaldi($"{ad}: DurumJson zarfla uyuşmuyor");
            }
            var depo = m.DepoJson();
            karsilastirma++;
            if (depo != a.GetProperty("depo").GetString()) Kaldi($"{ad}: depo farklı{Fark(a.GetProperty("depo").GetString(), depo)}");
        }
        var ozet = Hata == hataOnce ? "hepsi AYNI" : "FARKLI";
        Console.WriteLine($"  {adimlar.Count} adım ({basarili} başarılı, {ret} kural reddi), {turler.Count} eylem türü; {karsilastirma} bayt bayt karşılaştırma (zarf + depo): {ozet}");
        Console.WriteLine($"  türler: {string.Join(", ", turler)}");
        var dis = sureler.Where(x => x.tip.StartsWith("battle.")).Select(x => x.ms).ToList();
        var digr = sureler.Where(x => !x.tip.StartsWith("battle.")).Select(x => x.ms).ToList();
        var enUzun = sureler.OrderByDescending(x => x.ms).First();
        Console.WriteLine($"  süre/dispatch: ort {sureler.Skip(1).Average(x => x.ms):F2} ms (savaş dışı {digr.Skip(1).Average():F2}, battle.* {dis.Average():F2}), en uzun {enUzun.ms:F1} ms ({enUzun.tip}), ilk çağrı {sureler[0].ms:F1} ms");

        // Depo kaydet/yükle: ikinci motor ortadaki adımın deposundan başlar, kalan adımları aynı sonuçla oynamalı
        hataOnce = Hata;
        var orta = adimlar.Count / 2;
        m2.DepoYukle(adimlar[orta - 1].GetProperty("depo").GetString());
        if (m2.DepoJson() != adimlar[orta - 1].GetProperty("depo").GetString()) Kaldi("DepoYukle → DepoJson gidiş-dönüş farklı");
        int devam = 0;
        for (var i = orta; i < adimlar.Count; i++)
        {
            var r = AdimOyna(m2, adimlar[i]);
            if (r.Json != adimlar[i].GetProperty("cikti").GetString() || m2.DepoJson() != adimlar[i].GetProperty("depo").GetString()) { Kaldi($"yükle-devam adım {i}: farklı"); break; }
            devam++;
        }
        var pid = adimlar.First(a => a.GetProperty("tur").GetString() == "gonder").GetProperty("oyuncu").GetInt32();
        using (var son = JsonDocument.Parse(adimlar[^1].GetProperty("cikti").GetString()))
            if (m2.OyuncuJson(pid) != son.RootElement.GetProperty("state").GetRawText()) Kaldi("OyuncuJson son durumla farklı");
        if (m2.OyuncuJson(987654) != null) Kaldi("olmayan oyuncu null dönmedi");
        Console.WriteLine($"  depo yükle (adım {orta - 1}) + {devam} adım devam, OyuncuJson: {(Hata == hataOnce ? "AYNI" : "FARKLI")}");

        // calc.js görünüm hesapları
        hataOnce = Hata;
        var hesaplar = doc.RootElement.GetProperty("hesaplar").EnumerateArray().ToList();
        var adlar = new SortedSet<string>(StringComparer.Ordinal);
        sw.Restart();
        foreach (var h in hesaplar)
        {
            var ad = h.GetProperty("ad").GetString(); adlar.Add(ad);
            var c = m.Hesapla(ad, h.GetProperty("arg").GetString());
            if (c != h.GetProperty("cikti").GetString()) Kaldi($"calc {ad}{Kisalt(h.GetProperty("arg").GetString())}: node {h.GetProperty("cikti").GetString()} / jint {c}");
        }
        var hesapMs = sw.Elapsed.TotalMilliseconds / Math.Max(1, hesaplar.Count);
        var eksik = m.Hesaplar().Where(x => !adlar.Contains(x)).ToList();
        try { m.Hesapla("yokBoyle", "[]"); Kaldi("bilinmeyen hesap hata vermedi"); } catch (Jint.Runtime.JavaScriptException) { }
        Console.WriteLine($"  calc.js: {hesaplar.Count} hesap ({adlar.Count} işlev: {string.Join(", ", adlar)}) {(Hata == hataOnce ? "AYNI" : "FARKLI")}, ort {hesapMs:F2} ms"
            + (eksik.Count > 0 ? $"; sınanmayan dışa aktarım: {string.Join(", ", eksik)}" : ""));
    }

    // İlk farklı konumun çevresi
    static string Fark(string a, string b)
    {
        if (a == null || b == null) return $"\n    node {Kisalt(a ?? "null")}\n    jint {Kisalt(b ?? "null")}";
        var i = 0; while (i < a.Length && i < b.Length && a[i] == b[i]) i++;
        var s = Math.Max(0, i - 120);
        string Parca(string x) => x.Substring(s, Math.Min(x.Length - s, 240));
        return $" (konum {i}, uzunluk {a.Length}/{b.Length})\n    node …{Parca(a)}\n    jint …{Parca(b)}";
    }

    // ---------- 7) yerel ayar eşdeğerleri ----------
    static void YerelAyarSina()
    {
        Console.WriteLine("\n[6] V8/ICU uyum eşdeğerleri (YerelAyarEsdegeri, V8Siralama) vs Node: uyum_sina.js derlemi");
        var betik = File.ReadAllText(Path.Combine(Kok, "unity", "tools", "uyum_sina.js"));
        var psi = new ProcessStartInfo("node", "-")
        { RedirectStandardInput = true, RedirectStandardOutput = true, UseShellExecute = false, StandardOutputEncoding = Encoding.UTF8, StandardInputEncoding = new UTF8Encoding(false) };
        // Kural kimliklerinde kök sıra sabittir. Ana makinenin tr-TR varsayılanı I/i önceliğini ters çevirir.
        string cikti;
        using (var p = Process.Start(psi)) { p.StandardInput.Write(betik + "\nprocess.stdout.write(JSON.stringify(uyumDerlemi(new Intl.Collator('en-US').compare)));"); p.StandardInput.Close(); cikti = p.StandardOutput.ReadToEnd(); p.WaitForExit(); if (p.ExitCode != 0) { Kaldi("node uyum_sina.js başarısız"); return; } }
        var e = MotorKurulumu.Olustur(new Dictionary<string, string>(), new Dictionary<string, string>());
        YerelAyarEsdegeri.Kur(e);
        V8Siralama.Kur(e);
        var sw = Stopwatch.StartNew();
        e.Execute(betik);
        var jint = e.Evaluate("JSON.stringify(uyumDerlemi())").AsString();
        var ms = sw.Elapsed.TotalMilliseconds;
        using var dn = JsonDocument.Parse(cikti);
        using var dj = JsonDocument.Parse(jint);
        foreach (var b in dn.RootElement.EnumerateObject())
        {
            var n = b.Value.EnumerateArray().Select(x => x.GetString()).ToList();
            var j = dj.RootElement.GetProperty(b.Name).EnumerateArray().Select(x => x.GetString()).ToList();
            var bilgi = b.Name.StartsWith("bilgi_");
            int fark = 0; var ornek = new List<string>();
            for (var i = 0; i < Math.Max(n.Count, j.Count); i++)
            {
                var x = i < n.Count ? n[i] : "<yok>"; var y = i < j.Count ? j[i] : "<yok>";
                if (x == y) continue;
                fark++;
                if (ornek.Count < 6) ornek.Add($"#{i}: node {JsonSerializer.Serialize(x)} / jint {JsonSerializer.Serialize(y)}");
            }
            if (bilgi) { Console.WriteLine($"  {b.Name}: {n.Count} öğe, {fark} fark (kapsam dışı, yalnız bilgi){(ornek.Count > 0 ? " örn. " + ornek[0] : "")}"); continue; }
            Console.WriteLine($"  {b.Name}: {n.Count} öğe, {(fark == 0 ? "AYNI" : fark + " FARK")}");
            foreach (var o in ornek) Kaldi($"{b.Name} {o}");
            if (fark > ornek.Count) Kaldi($"{b.Name}: toplam {fark} fark");
        }
        Console.WriteLine($"  Jint süresi: {ms:F0} ms");
    }

    // ---------- kanonik JSON ----------
    static string Kisalt(string s) => s.Length > 400 ? s.Substring(0, 400) + "…" : s;

    static string Kanonik(JsonElement e) { var sb = new StringBuilder(); Yaz(sb, e); return sb.ToString(); }
    static void Yaz(StringBuilder sb, JsonElement e)
    {
        switch (e.ValueKind)
        {
            case JsonValueKind.Object:
                sb.Append('{'); var ilk = true;
                foreach (var p in e.EnumerateObject()) { if (!ilk) sb.Append(','); ilk = false; sb.Append(JsonSerializer.Serialize(p.Name)).Append(':'); Yaz(sb, p.Value); }
                sb.Append('}'); break;
            case JsonValueKind.Array:
                sb.Append('['); var i = 0;
                foreach (var x in e.EnumerateArray()) { if (i++ > 0) sb.Append(','); Yaz(sb, x); }
                sb.Append(']'); break;
            case JsonValueKind.Number: sb.Append(Sayi(e.GetDouble())); break;
            case JsonValueKind.String: sb.Append(JsonSerializer.Serialize(e.GetString())); break;
            case JsonValueKind.True: sb.Append("true"); break;
            case JsonValueKind.False: sb.Append("false"); break;
            default: sb.Append("null"); break;
        }
    }
    static string KanonikNesne(object o) { var sb = new StringBuilder(); YazN(sb, o); return sb.ToString(); }
    static void YazN(StringBuilder sb, object o)
    {
        switch (o)
        {
            case null: sb.Append("null"); break;
            case bool b: sb.Append(b ? "true" : "false"); break;
            case double d: sb.Append(Sayi(d)); break;
            case string s: sb.Append(JsonSerializer.Serialize(s)); break;
            case Dictionary<string, object> m:
                sb.Append('{'); var ilk = true;
                foreach (var kv in m) { if (!ilk) sb.Append(','); ilk = false; sb.Append(JsonSerializer.Serialize(kv.Key)).Append(':'); YazN(sb, kv.Value); }
                sb.Append('}'); break;
            case List<object> l:
                sb.Append('['); for (var i = 0; i < l.Count; i++) { if (i > 0) sb.Append(','); YazN(sb, l[i]); } sb.Append(']'); break;
            default: throw new Exception("beklenmeyen tür " + o.GetType());
        }
    }
    // Sayılar bit düzeyinde (gidiş-dönüş "R"); -0 JSON'da 0 olduğu için 0'a katlanır
    static string Sayi(double d) => d == 0 ? "0" : d.ToString("R", CultureInfo.InvariantCulture);
}
