// UT6 · Ticaret ve eşya yönetimi: iki başkent, Pazar (oyuncu ve yapay alıcı/satıcı), vergi, ilan geri çekme, sayfa sınırı,
// Tüccar satışı, Kervan ve Örs yeniden denemesi. Kurallar oyun-son/shared'den Jint ile (DunyaMotoru) çalışır; ekonomi değerleri
// değiştirilmez, yalnız sentetik kayıt kullanılır.
// Kullanım (depo kökünden): dotnet run --project unity/tools/UT6TicaretTest -c Release [-- --pazar|--sayfa|--kervan|--ors]
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using Korant.Motor;

static class Program
{
    static int Main(string[] args)
    {
        CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
        var kok = KokBul();
        var js = Path.Combine(kok, "unity", "KorantKesit", "Assets", "StreamingAssets", "js");
        var liste = SavasMotoru.ListeyiCoz(File.ReadAllText(Path.Combine(js, "liste.json")));
        var mod = new Dictionary<string, string>();
        foreach (var f in liste) mod[f] = File.ReadAllText(Path.Combine(js, "shared", f));
        bool Hepsi(string a) => args.Length == 0 || Array.IndexOf(args, a) >= 0;
        try
        {
            if (Hepsi("--pazar")) TicaretTest.Pazar(mod);
            if (Hepsi("--sayfa")) TicaretTest.Sayfa(mod);
            if (Hepsi("--kervan")) TicaretTest.Kervan(mod);
            if (Hepsi("--ors")) TicaretTest.Ors(mod);
            if (Hepsi("--ulufe")) TicaretTest.Ulufe(mod);
            if (Hepsi("--mekan")) TicaretTest.Mekan(mod);
            if (Hepsi("--gozlem")) TicaretTest.Gozlem(mod);
        }
        catch (Exception e)
        {
            Console.WriteLine("UT6 DÜŞTÜ · " + e.Message + (e is System.Exception && e.GetType()!=typeof(System.Exception) ? "\n" + e : ""));
            return 1;
        }
        Console.WriteLine("UT6 · " + TicaretTest.Sayac + " denetim GEÇTİ");
        return 0;
    }

    static string KokBul()
    {
        var d = new DirectoryInfo(AppContext.BaseDirectory);
        while (d != null && !Directory.Exists(Path.Combine(d.FullName, "oyun-son", "shared"))) d = d.Parent;
        if (d == null) throw new Exception("depo kökü bulunamadı");
        return d.FullName;
    }
}
