using System;
using System.Linq;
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
        string raw=ornekler.RootElement[1].GetProperty("raw").GetString();
        await Icerik(raw,mod);
        await Bozuk(raw,mod);
    }

    static async Task Tur(JsonElement ornek,Dictionary<string,string> mod)
    {
        var raw=ornek.GetProperty("raw").GetString();
        long t=ornek.GetProperty("t").GetInt64();
        var aday=await Hazirla("\uFEFF "+raw+"\r\n",mod,t);
        int v=aday.Surum;
        bool tasli=ornek.GetProperty("tasli").GetBoolean();
        using var kaynak=JsonDocument.Parse(raw);
        var eski=kaynak.RootElement.GetProperty("dump").GetProperty("players").EnumerateArray()
            .Single(x=>x.GetProperty("id").GetInt32()==1).GetProperty("state");
        int toz=eski.GetProperty("toz").GetInt32();
        long ilkGiris=t+6000;
        Kontrol(aday.KarakterSayisi==(v==1?1:3) && aday.Json==ornek.GetProperty("aday").GetString(),"Geçici dünya v"+v);
        if(v==1)
        {
            await YazmaHatasi(aday,mod,t);
            await IkinciTasimaHatasi(aday,mod);
        }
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
            await IlkGirisOncesi(yol,aday,mod,t,ornek.GetProperty("liste").GetString());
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
                var ach=s.GetProperty("ach");
                Kontrol(s.GetProperty("items").GetRawText()==eski.GetProperty("items").GetRawText() &&
                    s.GetProperty("items")[0].GetProperty("r").GetInt32()==1 &&
                    ach.GetProperty("c").GetProperty("reforge").GetInt32()==7 && ach.GetProperty("c").GetProperty("craft").GetInt32()==41 &&
                    ach.GetProperty("t").GetProperty("reforge").GetInt32()==2 && ach.GetProperty("t").GetProperty("craft").GetInt32()==1 &&
                    ach.GetProperty("title").GetString()=="reforge","Su verilmiş eşya, sayaçlar ve unvan");
                int iade=tasli && v==1?300:0, tas=tasli?(v==1?13:1):0;
                Kontrol(s.GetProperty("toz").GetInt32()==(tasli?0:toz) &&
                    s.GetProperty("akce").GetInt32()==eski.GetProperty("akce").GetInt32()+iade &&
                    s.GetProperty("stones")[0].GetInt32()==eski.GetProperty("stones")[0].GetInt32()+tas,
                    "İki açılışta bir kez stok dönüşümü ve bakım iadesi");
                if(tasli)
                {
                    var goc=s.GetProperty("f01");
                    var bakim=goc.GetProperty("bakim");
                    Kontrol(goc.GetProperty("at").GetInt64()==ilkGiris && goc.GetProperty("v").GetInt32()==1 &&
                        goc.GetProperty("toz").GetInt32()==toz && goc.GetProperty("tas").GetInt32()==tas &&
                        s.GetProperty("upkeep").ValueKind==JsonValueKind.Null &&
                        (v==1?bakim.GetProperty("iade").GetInt32()==iade && bakim.GetProperty("kalan").GetInt64()==43200000:
                            bakim.ValueKind==JsonValueKind.Null),"F01 işareti ve bakım");
                }
                else Kontrol(!s.TryGetProperty("f01",out _) && s.GetProperty("upkeep").GetRawText()==eski.GetProperty("upkeep").GetRawText(),
                    "Önceki sürümde stok ve bakım değişmedi");
                if(i==1) Console.WriteLine($"T10/T53 · v{v}, {toz} toz, +{tas} Kaba, +{iade} Akçe, r=1, sayaç ve unvan GEÇTİ");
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
                int surum=eski.GetProperty("battle").GetProperty("eng").GetInt32();
                using var kurulum=JsonDocument.Parse(b.Kurulum);
                Kontrol(b.Gecmis.Count==1 && kurulum.RootElement.GetProperty("v").GetInt32()==surum,
                    "Yarım savaş ve kayıtlı motor sürümü");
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
                Console.WriteLine($"T10 · Motor {surum} ile yarım savaşa devam ve tek sonuç GEÇTİ");
            }
            Console.WriteLine($"T10 · Web v{v} · {aday.KarakterSayisi} karakter, çift aktarım, iki açılış ve Node dünya eşliği GEÇTİ");
        }
        finally { await d.Kapat(); Directory.Delete(yol,true); }
    }

    static async Task IlkGirisOncesi(string yol,WebKaydi aday,Dictionary<string,string> mod,long t,string liste)
    {
        // İçe aktarımın hemen ardından, ilk ping veya göçten önce tek yuva kaybolabilir.
        var yuvalar=Directory.GetFiles(yol,"*.v51");
        Kontrol(yuvalar.Length==2,"İlk giriş öncesinde iki yerel yuva bekleniyor");
        foreach(string bozuk in yuvalar)
        {
            string kopya=Directory.CreateDirectory(Path.Combine(yol,Path.GetFileName(bozuk)+".kontrol")).FullName;
            foreach(string f in yuvalar)
            {
                string hedef=Path.Combine(kopya,Path.GetFileName(f));
                if(f==bozuk) File.WriteAllText(hedef,"yarım");
                else File.Copy(f,hedef);
            }
            using(var depo=new YerelDepo(kopya))
                Kontrol(depo.Oku()==aday.Json && depo.Yedekten,"İlk girişten önce yedekteki dünya değişti");
            var d=await YerelDunya.Ac(kopya,mod);
            try
            {
                var id=d.YeniEkran();
                Kontrol(d.YedektenAcildi && await d.Aktar(id,aday)==AktarimSonucu.AyniKayit,"Yedekte çift aktarım");
                var kart=await d.Hesap(id,"char.list","{}",t,123);
                Kontrol(kart.Tamam && kart.SonucJson==liste,"Tek yuvadan karakterler");
            }
            finally { await d.Kapat(); }
        }
        Console.WriteLine($"T10/T35 · Web v{aday.Surum} · İlk giriş öncesi iki ayrı yuva kaybında tam dünya ve kartlar GEÇTİ");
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

            // İlk kopya yazılabilirken ikinci kopyayı engelle. Hiçbir yuva yayımlanmamalı.
            string mevcut=Directory.GetFiles(yol,"*.v51").Single();
            var onceki=File.ReadAllBytes(mevcut);
            Directory.CreateDirectory(mevcut+".tmp");
            d=await YerelDunya.Ac(yol,mod);
            try
            {
                await d.Aktar(d.YeniEkran(),aday);
                throw new Exception("Eksik ikinci kopya başarı sayıldı");
            }
            catch(Exception hata) when(hata is UnauthorizedAccessException || hata is IOException) { }
            Kontrol(!d.YazimiBekle(250),"Yazım hatası görünmedi");
            await d.Kapat();
            Kontrol(Directory.GetFiles(yol,"*.v51").Length==1 && File.ReadAllBytes(mevcut).SequenceEqual(onceki)
                && !File.Exists(gecici),"İkinci kopya hatasında önceki dosya veya geçici alan");
            Directory.Delete(mevcut+".tmp");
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

    static async Task IkinciTasimaHatasi(WebKaydi aday,Dictionary<string,string> mod)
    {
        // Boş bir dünyada ilk taşıma tamamlandıktan sonra ikincisi engelleniyor.
        string yol=Path.Combine(Path.GetTempPath(),"korant-tasima-"+Guid.NewGuid().ToString("N"));
        var d=await YerelDunya.Ac(yol,mod);
        try
        {
            string engel=Directory.CreateDirectory(Path.Combine(yol,"dunya1.v51")).FullName;
            try
            {
                await d.Aktar(d.YeniEkran(),aday);
                throw new Exception("İkinci taşıma hatası başarı sayıldı");
            }
            catch(Exception hata) when(hata is UnauthorizedAccessException || hata is IOException) { }
            await d.Kapat();
            Directory.Delete(engel);
            using var depo=new YerelDepo(yol);
            Kontrol(depo.Oku()==aday.Json && !Directory.GetFiles(yol,"*.tmp").Any(),"İlk yayımlanan kopya");
            Console.WriteLine("T10/T35 · İkinci taşıma hatasında başarı yok, yayımlanan ilk kopya eksiksiz GEÇTİ");
        }
        finally { await d.Kapat(); Directory.Delete(yol,true); }
    }

    static async Task Icerik(string raw,Dictionary<string,string> mod)
    {
        using var kaynak=JsonDocument.Parse(raw);
        var dump=kaynak.RootElement.GetProperty("dump");
        var p=dump.GetProperty("players")[0].GetProperty("state");
        string ilk=dump.GetRawText(), durum=p.GetRawText();
        var motor=DunyaMotoru.Olustur(mod,ilk);
        string Degistir(string k,string yeni)
        {
            string parca=$"\"{k}\":"+p.GetProperty(k).GetRawText();
            string son=durum.Replace(parca,$"\"{k}\":"+yeni);
            using var deneme=JsonDocument.Parse(son);
            Kontrol(deneme.RootElement.GetProperty(k).GetRawText()==yeni && durum!=son,"İçerik örneği "+k);
            return ilk.Replace(durum,son);
        }
        async Task Reddet(string json)
        {
            try { motor.DepoYukle(json); throw new Exception("Bozuk dünya yüklendi"); }
            catch(InvalidDataException) { }
            Kontrol(motor.DepoJson()==ilk,"Bozuk yükleme canlı dünyayı değiştirdi");
            try { await Hazirla(raw.Replace(ilk,json),mod,1800000000000); }
            catch(InvalidDataException) { return; }
            throw new Exception("Bozuk içerik aktarılabildi");
        }
        foreach(string k in new[]{"lvl","akce","yakut","xp"}) await Reddet(Degistir(k,"\"0\""));
        await Reddet(Degistir("lvl","null"));
        await Reddet(Degistir("akce","false"));
        await Reddet(Degistir("items","{}"));
        await Reddet(Degistir("heroes","[]"));
        await Reddet(Degistir("daily","null"));
        var belge=dump.GetProperty("docs")[0][1][0].GetProperty("json").GetRawText();
        await Reddet(ilk.Replace(belge,"\"{\""));
        // Eksik eski alan, yanlış türden ayrı tutulmalı. Değeri kendiliğinden doldurma.
        string eski=ilk.Replace(durum,durum.Replace("\"daily\":"+p.GetProperty("daily").GetRawText()+",",""));
        Kontrol(eski!=ilk,"Eksik alan örneği");
        motor.DepoYukle(eski);
        Kontrol(motor.DepoJson()==eski,"Eski dünya açılırken değişti");
        Kontrol((await Hazirla(raw.Replace(ilk,eski),mod,1800000000000)).KarakterSayisi==3,"Eski kayıt reddedildi");

        foreach(string k in new[]{"xp","akce","yakut"})
        {
            string bos=Degistir(k,"null");
            var aday=await Hazirla(raw.Replace(ilk,bos),mod,1800000000000);
            motor.DepoYukle(aday.Json);
            Kontrol(aday.KarakterSayisi==3 && motor.DepoJson()==bos,"Boş sayı alanı değişti "+k);
            var liste=motor.HesapIslemi("local","char.list","{}",new DunyaOrtami{Simdi=1800000000000,Botlar=false});
            Kontrol(liste.Tamam && motor.DepoJson()==bos,"Kartta veri değişti "+k);
        }
        // İki yuvanın da özeti doğru. Bozuk içerik sessiz geri alma veya yazım başlatmamalı.
        string yol=Path.Combine(Path.GetTempPath(),"korant-icerik-"+Guid.NewGuid().ToString("N"));
        try
        {
            using(var depo=new YerelDepo(yol)) { depo.Yaz(ilk); depo.Yaz(Degistir("akce","false")); }
            var once=Directory.GetFiles(yol,"*.v51").ToDictionary(x=>x,File.ReadAllBytes);
            Kontrol(once.Count==2,"Yuva sayısı");
            try
            {
                var dunya=await YerelDunya.Ac(yol,mod);
                await dunya.Kapat();
                throw new Exception("İçeriği bozuk yuva açıldı");
            }
            catch(InvalidDataException) { }
            using var kontrol=new YerelDepo(yol);
            Kontrol(once.All(x=>File.ReadAllBytes(x.Key).SequenceEqual(x.Value)) &&
                !Directory.GetFiles(yol,"*.tmp").Any(),"Yuva koruması");
            Console.WriteLine("T10 · 10 hatalı içerik reddedildi, boş XP, Akçe, Yakut ve eksik günlük alanı kabul edildi, canlı dünya ve iki yuva korundu.");
        }
        finally { if(Directory.Exists(yol)) Directory.Delete(yol,true); }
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
