// Korant.Motor köprü testi: Jint'teki gerçek JS motoru, Node kaydıyla bit bit aynı mı?
// Kullanım (depo kökünden): dotnet run --project unity/tools/MotorTest -c Release
//  1) ornek_kayit.json adım adım (Baslat/Ilerle): her adımın events JSON'u, pending, over ve birim anlık görüntüsü AYNI olmalı.
//  2) OtoSecim ile tam savaşlar: node unity/tools/oto_oyna.mjs çıktısıyla (hamleler, her adımın olayları, özet) AYNI olmalı.
//  3) V8 Math.exp/log aktarımı: Node'un ürettiği değerlerle bit bit.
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
        Sa = Path.Combine(Kok, "unity", "KorantKesit", "Assets", "StreamingAssets");
        var moduller = ModulleriYukle();
        var kurulum = File.ReadAllText(Path.Combine(Sa, "kesit", "kurulum.json"));

        MatematikSina();
        KayitSina(moduller, kurulum);
        const string Tohumlar = "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16";
        OtoSina(moduller, Tohumlar, "");        // kesit kurulumu (ornek_kayit ile aynı savaş türü)
        OtoSina(moduller, Tohumlar, "zor");     // uzun savaş: ölüm, iksir, ikinci dalga
        OtoSina(moduller, "1,2,3,4,5,6,7,8,9", "duello"); // bire bir Meydan: meydan-denge.js (Math.exp/log), son karşılık, akıllı oto
        SiralamaSina(moduller, kurulum);
        IsParcacigiSina(moduller, kurulum);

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
