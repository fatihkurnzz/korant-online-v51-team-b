using System;
using System.IO;
using System.Collections.Generic;
using System.Diagnostics;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Korant.Motor;

static class WebKaydiTest
{
    static void Kontrol(bool ok,string bilgi)
    {
        if(!ok) throw new Exception("T10 "+bilgi);
    }

    static async Task<WebKaydi> Hazirla(string metin,Dictionary<string,string> mod,long t)
    {
        using var oku=new MemoryStream(Encoding.UTF8.GetBytes(metin),false);
        return await WebKaydi.Hazirla(oku,mod,t);
    }

    public static async Task Sina(string kok,Dictionary<string,string> mod)
    {
        var psi=new ProcessStartInfo("node","unity/tools/MotorTest/web_kaydi.mjs")
        {
            WorkingDirectory=kok, UseShellExecute=false,
            RedirectStandardOutput=true, StandardOutputEncoding=Encoding.UTF8
        };
        using var p=Process.Start(psi);
        string veri=await p.StandardOutput.ReadToEndAsync();
        await p.WaitForExitAsync();
        Kontrol(p.ExitCode==0,"Node kayıt üretimi");
        using var ornekler=JsonDocument.Parse(veri);
        foreach(var ornek in ornekler.RootElement.EnumerateArray()) await Tur(ornek,mod);
        await Bozuk(ornekler.RootElement[1].GetProperty("raw").GetString(),mod);
    }

    static async Task Tur(JsonElement ornek,Dictionary<string,string> mod)
    {
        var raw=ornek.GetProperty("raw").GetString();
        long t=ornek.GetProperty("t").GetInt64();
        var aday=await Hazirla("\uFEFF "+raw+"\r\n",mod,t);
        int v=aday.Surum;
        Kontrol(aday.KarakterSayisi==(v==1?1:3) && aday.Json==ornek.GetProperty("aday").GetString(),"Geçici dünya v"+v);
        if(v==1) await YazmaHatasi(aday,mod,t);
        string yol=Path.Combine(Path.GetTempPath(),"korant-web-"+Guid.NewGuid().ToString("N"));
        var d=await YerelDunya.Ac(yol,mod);
        long e=d.YeniEkran();
        string Oku()
        {
            using var depo=new YerelDepo(yol);
            return depo.Oku();
        }
        try
        {
            Kontrol((await d.Hesap(e,"char.list","{}",t,123)).Tamam,"Boş açılış");
            var ilk=d.Aktar(e,aday);
            var tekrar=d.Aktar(e,aday);
            await d.Kapat();
            Kontrol(await ilk==AktarimSonucu.Aktarildi && await tekrar==AktarimSonucu.AyniKayit,"Çift aktarım");
            Kontrol(Oku()==aday.Json,"İlk yazım");
            for(int i=0;i<2;i++)
            {
                d=await YerelDunya.Ac(yol,mod);
                e=d.YeniEkran();
                if(i==0)
                {
                    var kart=await d.Hesap(e,"char.list","{}",t,123);
                    Kontrol(kart.SonucJson==ornek.GetProperty("liste").GetString(),"Karakter kartları");
                }
                else Kontrol(await d.Aktar(e,aday)==AktarimSonucu.Dolu,"İlerleme üzerine yazıldı");
                var giris=d.Gonder(e,1,"{\"type\":\"ping\"}",t+=6000,123);
                await d.Kapat();
                var r=await giris;
                Kontrol(r.Tamam,"Açılış "+r.Kod);
                var beklenen=ornek.GetProperty("depolar")[i].GetString();
                Kontrol(Oku()==beklenen,$"v{v} tam dünya {i+1}");
                using var oyuncu=JsonDocument.Parse(r.DurumJson);
                var s=oyuncu.RootElement;
                if(v==1)
                {
                    var hak=s.GetProperty("solo");
                    Kontrol(hak.GetProperty("refund").GetInt32()==600 && hak.GetProperty("got").GetInt32()==0 &&
                        s.GetProperty("premium").GetProperty("until").GetInt64()==1800086400000 &&
                        s.GetProperty("heroes").GetProperty("h0").GetProperty("pts").GetProperty("mp").GetInt32()==4 &&
                        s.GetProperty("tut").GetProperty("s").GetInt32()==3,"Eski haklar ve öğretici");
                }
            }
            if(v==2)
            {
                d=await YerelDunya.Ac(yol,mod);
                e=d.YeniEkran();
                var b=await d.SavasOku(e,1);
                Kontrol(b.Gecmis.Count==1,"Yarım savaş");
                var motor=SavasMotoru.Olustur(mod,b.Kurulum);
                motor.Baslat();
                var h=b.Gecmis[0];
                var adim=motor.Ilerle(h.Beceri,h.Hedef,h.Nonce);
                for(int i=1;i<80 && adim.Bitti==null;i++)
                {
                    var sec=motor.OtoSecim();
                    var n=await d.Hamle(e,1,b.Id,i,sec.BeceriId,sec.HedefId,t+=6000,123);
                    adim=motor.Ilerle(sec.BeceriId,sec.HedefId,n);
                }
                string bitir=JsonSerializer.Serialize(new {type="battle.finish",id=b.Id,actions=Array.Empty<int>()});
                Kontrol(adim.Bitti=="A" && (await d.Gonder(e,1,bitir,t+=6000,123)).Tamam,"Savaşa devam");
                await d.Kapat();
                d=await YerelDunya.Ac(yol,mod);
                e=d.YeniEkran();
                Kontrol((await d.Gonder(e,1,bitir,t+=6000,123)).Kod=="no-battle","Aktarımdan sonra çift sonuç");
            }
            Console.WriteLine($"T10 · Web v{v} · {aday.KarakterSayisi} karakter, çift aktarım, iki açılış ve Node dünya eşliği GEÇTİ");
        }
        finally { await d.Kapat(); Directory.Delete(yol,true); }
    }

    static async Task YazmaHatasi(WebKaydi aday,Dictionary<string,string> mod,long t)
    {
        string yol=Path.Combine(Path.GetTempPath(),"korant-kesinti-"+Guid.NewGuid().ToString("N"));
        var d=await YerelDunya.Ac(yol,mod);
        try
        {
            long e=d.YeniEkran();
            await d.Hesap(e,"char.list","{}",t,123);
            await d.Kapat();
            string once;
            using(var depo=new YerelDepo(yol)) once=depo.Oku();
            string hedef=File.Exists(Path.Combine(yol,"dunya0.v51"))?"dunya1.v51":"dunya0.v51";
            string gecici=Path.Combine(yol,hedef+".tmp");
            // Yazım hedefini yalnız bu test dizininde kullanılamaz yap.
            Directory.CreateDirectory(gecici);
            d=await YerelDunya.Ac(yol,mod);
            try
            {
                await d.Aktar(d.YeniEkran(),aday);
                throw new Exception("Yazım hatası başarı sayıldı");
            }
            catch(Exception hata) when(hata is UnauthorizedAccessException || hata is IOException) { }
            await d.Kapat();
            using(var depo=new YerelDepo(yol)) Kontrol(depo.Oku()==once,"Yazım hatasında yedek");
            Directory.Delete(gecici);
            File.WriteAllText(gecici,"yarım");
            d=await YerelDunya.Ac(yol,mod);
            Kontrol(await d.Aktar(d.YeniEkran(),aday)==AktarimSonucu.Aktarildi,"Yarım aktarımdan dönüş");
            await d.Kapat();
            using var son=new YerelDepo(yol);
            Kontrol(son.Oku()==aday.Json,"Yarım aktarımdan sonra kayıt");
            Console.WriteLine("T10/T35 · yazma engeli, sağlam yuvayı koruma ve yarım dosyadan dönüş GEÇTİ");
        }
        finally { await d.Kapat(); Directory.Delete(yol,true); }
    }

    static async Task Bozuk(string raw,Dictionary<string,string> mod)
    {
        async Task Red(string bozuk,bool surum=false)
        {
            Kontrol(bozuk!=raw,"Geçersiz test örneği");
            try { await Hazirla(bozuk,mod,1800000000000); }
            catch(InvalidDataException) when(!surum) { return; }
            catch(NotSupportedException) when(surum) { return; }
            throw new Exception("Geçersiz aktarım kabul edildi");
        }
        await Red(raw.Substring(0,raw.Length/2));
        await Red(new string('[',100)+new string(']',100));
        await Red("{\"v\":2,"+raw.Substring(1));
        await Red(raw.Replace("{\"v\":2,\"dump\":","{\"v\":99,\"dump\":"),true);
        await Red(raw.Replace("\"v\":6,","\"v\":999,"),true);
        await Red(raw.Replace("local#2","local#1"));
        await Red(raw.Replace("local#3","remote"));
        await Red(raw.Replace("\"wr\":1","\"wr\":999"));
        await Red(raw.Replace("\"nz\":[","\"nz\":[1,"));
        await Red(raw.Replace("[[\"r_basic\",2]]","[[\"bilinmeyen\",2]]"));
        await Red(System.Text.RegularExpressions.Regex.Replace(raw,@"""nz"":\[\d+\]","\"nz\":[-1]"));
        await Red(raw.Replace("\"cls\":\"rogue\"","\"cls\":\"belirsiz\""));
        await Red(raw.Replace("\"nextId\":4","\"nextId\":1"));
        Console.WriteLine("T10/T35 · bozuk kayıt, ileri sürüm, çakışma, kayıp eşya ve hamle reddi GEÇTİ");
    }
}
