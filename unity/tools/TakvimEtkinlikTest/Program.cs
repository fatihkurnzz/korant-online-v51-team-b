// UT8 · İş 8 — Etkinlik ve takvim (Unity kesiti, saf C# + Jint).
// Kullanım (depo kökünden): nice -n 19 dotnet run --project unity/tools/TakvimEtkinlikTest -c Release -- [--saat] [--ay] [--kesif] [--kilit] [--menu]
// Bayrak verilmezse hepsi koşar. Çıkış: 0 = kalan yok, 1 = en az bir KALDI.
// Desteklenen test saati: YALNIZ motor ortamı (DunyaOrtami.Simdi = env.now ve Menu(now)). Saat yalnız İLERİ alınır; geri alma
// desteklenmez ve kabul kanıtı sayılmaz. Gerçek duvar saati hiçbir sınamada okunmaz; SaatTest menülerin duvar saatine bağlı
// olmadığını ayrıca kanıtlar.
// Sentetik web kaydı (iş 3 dışa aktarımı, {v,dump}) KORANT_UT8_KAYIT ortam değişkeniyle verilir; yoksa o değişke "atlandı" sayılır,
// yerine aynı sınamalar yeni (sentetik) karakterle koşar.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using Korant.Motor;

static class Program
{
    public static string Kok, Sa;
    static int gecen, kalan, atlanan;

    static int Main(string[] args)
    {
        CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
        Kok = KokBul();
        Sa = Path.Combine(Kok, "unity", "KorantKesit", "Assets", "StreamingAssets");
        var mod = Moduller();
        bool hepsi = args.Length == 0;
        bool Sec(string b) => hepsi || Array.IndexOf(args, "--" + b) >= 0;
        Console.WriteLine("Saat kaynağı: DunyaOrtami.Simdi (env.now) ve Menu(now); yalnız ileri alınır. Duvar saati okunmaz.");
        if (Sec("saat")) SaatTest.Sina(mod);
        if (Sec("ay")) AyTest.Sina(mod);
        if (Sec("kesif")) KesifTest.Sina(mod).GetAwaiter().GetResult();
        if (Sec("kilit")) KilitTest.Sina(mod);
        if (Sec("menu")) BayatTest.Sina(mod);
        Console.WriteLine($"\nUT8 SONUÇ: {gecen} geçti, {kalan} kaldı, {atlanan} atlandı");
        return kalan == 0 ? 0 : 1;
    }

    public static void Dene(string ad, Action is_)
    {
        try { is_(); gecen++; Console.WriteLine("  GEÇTİ   " + ad); }
        catch (Exception e) { kalan++; Console.WriteLine("  KALDI   " + ad + " · " + e.Message); }
    }

    public static void Atla(string ad, string neden) { atlanan++; Console.WriteLine("  ATLANDI " + ad + " · " + neden); }

    public static void Bilgi(string s) => Console.WriteLine("  BİLGİ   " + s);

    static string KokBul()
    {
        var d = new DirectoryInfo(AppContext.BaseDirectory);
        while (d != null && !Directory.Exists(Path.Combine(d.FullName, "unity", "KorantKesit"))) d = d.Parent;
        if (d == null) throw new Exception("depo kökü bulunamadı");
        return d.FullName;
    }

    static Dictionary<string, string> Moduller()
    {
        var js = Path.Combine(Sa, "js");
        var liste = SavasMotoru.ListeyiCoz(File.ReadAllText(Path.Combine(js, "liste.json")));
        var d = new Dictionary<string, string>();
        foreach (var f in liste) d[f] = File.ReadAllText(Path.Combine(js, "shared", f));
        return d;
    }
}
