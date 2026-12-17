using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using Korant.Motor;

static class GorunusResimTest
{
    public static void Sina(string kok,Dictionary<string,string> mod)
    {
        var dizin=Path.Combine(kok,"unity/KorantKesit/Assets/_Korant/Karakter/Resources/KorantFigur");
        var okunan=new HashSet<string>();
        var resim=new KahramanResmi(ad=>{
            okunan.Add(ad);
            return File.ReadAllBytes(Path.Combine(dizin,ad+".bytes"));
        });
        var motor=DunyaMotoru.Olustur(mod);
        var katalog=JsonSerializer.Deserialize<GorunusKatalogu>(motor.GorunusJson(),
            new JsonSerializerOptions {IncludeFields=true});
        var kare=new HashSet<string>();
        int adet=0;
        foreach(var s in katalog.secimler)
        {
            var g=s.Taslak();
            string id=g.race+"_"+g.cls+"_"+g.gender;
            var ilk=resim.Ciz(g,s.ilk).ToArray();
            if(resim.GozX<108 || resim.GozX>404 || resim.GozY<46 || resim.GozY>240)
                throw new Exception("Portre göz hattı "+id);
            using var sha=System.Security.Cryptography.SHA256.Create();
            if(!kare.Add(Convert.ToHexString(sha.ComputeHash(ilk)))) throw new Exception("Yinelenen karakter "+id);
            void Dene(KarakterGorunusu yeni,bool fark,string alan)
            {
                if(ilk.AsSpan().SequenceEqual(resim.Ciz(yeni,s.ilk))==fark)
                    throw new Exception(id+" beklenmeyen katman "+alan);
                adet++;
            }
            foreach(int n in s.hair)
            {
                var t=s.Taslak(); t.hair=n;
                Dene(t,t.GorunenSac!=g.GorunenSac,"saç "+n);
            }
            foreach(int n in s.beard)
            {
                var t=s.Taslak(); t.beard=n;
                Dene(t,n!=g.beard,"sakal "+n);
            }
            var ton=s.Taslak();
            ton.skin=s.skin.Last();
            Dene(ton,true,"ten");
            ton=s.Taslak();
            ton.eyeColor=s.eyeColor.Last();
            Dene(ton,true,"göz");
            ton=s.Taslak();
            ton.hairColor=s.hairColor.Last();
            Dene(ton,true,"saç rengi");
            Dene(g,false,"varsayılana dönüş");
        }
        if(kare.Count!=16 || okunan.Count!=31) throw new Exception("Görünüş kapsamı");
        Console.WriteLine($"T11 · {kare.Count} ayrı önizleme, {okunan.Count} katman, {adet} görüntü karşılaştırması GEÇTİ");
    }
}
