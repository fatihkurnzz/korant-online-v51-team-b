// UT5 · Görev ve profil (Unity kesiti, saf C# + Jint). Kullanım (depo kökünden):
//   nice -n 19 dotnet run --project unity/tools/GorevProfilTest -c Release -- [--yonlendirme|--basarisizlik|--profil|--is3|--olumsuz]
// Bayraksız: olumsuz kontrol dışındaki bütün bölümler. İş 3 kayıtları KORANT_IS3_KAYIT ortam değişkeniyle bulunur (yoksa atlanır).
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using Korant.Motor;

static class Program
{
    public static string Kok, Sa;

    static int Main(string[] args)
    {
        CultureInfo.CurrentCulture=CultureInfo.InvariantCulture;
        var d=new DirectoryInfo(AppContext.BaseDirectory);
        while(d!=null && !Directory.Exists(Path.Combine(d.FullName,"unity","KorantKesit"))) d=d.Parent;
        if(d==null) { Console.WriteLine("depo kökü bulunamadı"); return 2; }
        Kok=d.FullName;
        Sa=Path.Combine(Kok,"unity","KorantKesit","Assets","StreamingAssets");
        var mod=Moduller();
        bool Var(string b)=>args.Length==0 || Array.IndexOf(args,b)>=0;
        try
        {
            if(Array.IndexOf(args,"--olumsuz")>=0) return Olumsuz.Sina(mod);
            if(Var("--yonlendirme")) YonlendirmeTest.Sina(mod);
            if(Var("--basarisizlik")) BasarisizlikTest.Sina(mod);
            if(Var("--profil")) ProfilYuvaTest.Sina(mod);
            if(Var("--is3")) Is3KayitTest.Sina(mod);
        }
        catch(Exception e)
        {
            Console.WriteLine("SONUÇ: KALDI · "+e.Message);
            if(Environment.GetEnvironmentVariable("GP_IZ")!=null) Console.WriteLine(e);
            return 1;
        }
        Console.WriteLine("SONUÇ: GEÇTİ");
        return 0;
    }

    // Unity'deki yol: liste.json → shared/ dosyaları.
    public static Dictionary<string,string> Moduller()
    {
        var js=Path.Combine(Sa,"js");
        var liste=SavasMotoru.ListeyiCoz(File.ReadAllText(Path.Combine(js,"liste.json")));
        var m=new Dictionary<string,string>();
        foreach(var f in liste) m[f]=File.ReadAllText(Path.Combine(js,"shared",f));
        return m;
    }
}
