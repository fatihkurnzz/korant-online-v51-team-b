using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using Korant.Motor;

static class KlanTest
{
    static void Bekle(bool ok,string bilgi)
    {
        if(!ok) throw new Exception("T24/T45 · "+bilgi);
    }
    static JsonElement Oku(string metin) => JsonSerializer.Deserialize<JsonElement>(metin);
    static int Sayi(JsonElement x,string alan) => x.GetProperty(alan).GetInt32();
    static string Alan(JsonElement x,string alan) => x.GetProperty(alan).GetString();

    // Yalnız gerçek hesap ve keşif komutları. Test saati ilerler, oyuncu belgesi düzenlenmez.
    static long Hazirla(Dictionary<string,string> mod,string dizin)
    {
        var m=DunyaMotoru.Olustur(mod);
        var env=new DunyaOrtami { Simdi=1800000000000,Tohum=32 };
        DunyaSonucu Gonder(int id,string komut)
        {
            env.Simdi+=5000;
            env.Tohum++;
            var r=m.Gonder(id,komut,env);
            Bekle(r.Tamam,komut+" "+r.Kod+" "+r.Mesaj);
            return r;
        }
        int pid=0;
        foreach(var kisi in new[]{new{name="Elara",race="sancak",cls="mage",gender="f"},
            new{name="Doruk",race="sancak",cls="warrior",gender="m"},
            new{name="Işıkhan",race="ocak",cls="warrior",gender="m"}})
        {
            env.Simdi+=60000;
            var yeni=m.HesapIslemi("local","char.create",JsonSerializer.Serialize(kisi),env);
            Bekle(yeni.Tamam,kisi.name+" "+yeni.Kod);
            var ilk=Gonder(++pid,"{\"type\":\"tut.skip\"}");
            Bekle(!m.Menu(ilk.DurumJson,"sosyal",env.Simdi).Contains("yaz:klan"),"Erken klan");
        }
        int tur=0;
        for(;tur<200;tur++)
        {
            var ids=new int[3];
            for(int i=0;i<3;i++)
            {
                var kesif=Gonder(i+1,"{\"type\":\"kesif.start\",\"dur\":\"k8\"}");
                ids[i]=Sayi(Oku(kesif.SonucJson).GetProperty("kesif"),"id");
            }
            env.Simdi+=8*3600000;
            bool hazir=true;
            for(int i=0;i<3;i++)
            {
                var sonuc=Gonder(i+1,JsonSerializer.Serialize(new{type="kesif.claim",id=ids[i]}));
                var oyuncu=Oku(sonuc.DurumJson);
                hazir &= Sayi(oyuncu,"lvl")>=20 && Sayi(oyuncu,"akce")>=45000;
            }
            if(hazir) break;
        }
        Bekle(tur<200,"Seviye 20 ve iki günlük bağış bütçesi");
        using(var depo=new YerelDepo(dizin)) depo.Yaz(m.DepoJson());
        Console.WriteLine($"T24 · 3 karakter, kişi başı {tur+1} keşif, iki halkta Sv. 20 kapısı GEÇTİ");
        return env.Simdi;
    }

    public static async Task Sina(Dictionary<string,string> mod)
    {
        string dizin=Path.Combine(Path.GetTempPath(),"klan-"+Guid.NewGuid().ToString("N"));
        try
        {
            long t=Hazirla(mod,dizin);
            await Oyna(mod,dizin,t);
        }
        finally { if(Directory.Exists(dizin)) Directory.Delete(dizin,true); }
    }
    static async Task Oyna(Dictionary<string,string> mod,string dizin,long t)
    {
        var d=await YerelDunya.Ac(dizin,mod);
        long e=d.YeniEkran();
        const long gun=86400000;
        // İlk cuma öğleninden pazartesiye, Türkiye saatinde.
        long cuma=(t+10800000)/gun+1;
        while((cuma+3)%7!=4) cuma++;
        t=cuma*gun+9*3600000;
        JsonElement oyuncu=default;
        async Task<JsonElement> Yap(int pid,string komut,string ret=null)
        {
            var r=await d.Gonder(e,pid,komut,t+=5100,(uint)t);
            Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret,komut+" "+r.Kod+" "+r.Mesaj);
            if(ret!=null) return default;
            oyuncu=Oku(r.DurumJson);
            return Oku(r.SonucJson);
        }
        async Task<JsonElement[]> Ac(int pid,string key)
        {
            var veri=await Yap(pid,ToplulukSorgusu.Oku(key)??"{\"type\":\"ping\"}");
            var json=await d.Menu(e,oyuncu.GetRawText(),key,t,veri.GetRawText());
            Bekle(!json.Contains("undefined")&&!json.Contains("NaN"),key+" eksik alan");
            var panel=Oku(json);
            var yerel=DateTimeOffset.FromUnixTimeMilliseconds(t).ToOffset(TimeSpan.FromHours(3));
            int kac=key=="k_dukkan"?7-((int)yerel.DayOfWeek+6)%7:
                key=="k_hazine"||key=="k_gorev"||key=="k_av"?1:0;
            long beklenen=kac==0?0:new DateTimeOffset(yerel.Date.AddDays(kac),yerel.Offset).ToUnixTimeMilliseconds();
            // Günlük Oba Avı ile cumartesi kuşatmasının ilk değişen hakkını izle.
            if(key=="k_av" && yerel.DayOfWeek==DayOfWeek.Saturday)
            {
                var acilis=new DateTimeOffset(yerel.Date.AddHours(20),yerel.Offset);
                var son=acilis.AddMinutes(30);
                if(yerel<son) beklenen=(yerel<acilis?acilis:son).ToUnixTimeMilliseconds();
            }
            Bekle(panel.GetProperty("yenile").GetInt64()==beklenen,key+" dönem sınırı");
            return panel.GetProperty("rows").EnumerateArray().ToArray();
        }
        JsonElement Bul(JsonElement[] rows,string s)
        {
            foreach(var x in rows) if(Alan(x,"ad").Contains(s)) return x;
            throw new Exception(s+" yok · "+string.Join(", ",rows.Select(x=>Alan(x,"ad"))));
        }
        string Tus(JsonElement x,string etiket,bool acik=true)
        {
            string k=Alan(x,"komut");
            Bekle(Alan(x,"etiket")==etiket && (k.Length>0)==acik,etiket+" · "+x);
            return k;
        }
        async Task YenidenAc()
        {
            await d.Kapat();
            d=await YerelDunya.Ac(dizin,mod);
            e=d.YeniEkran();
        }
        int Bakiye()=>Sayi(oyuncu,"nisan");
        int Tas()=>oyuncu.GetProperty("stones")[0].GetInt32();
        try
        {
            foreach(int pid in new[]{1,3})
            {
                var kur=Bul(await Ac(pid,"sosyal"),"Klan kur");
                Bekle(Alan(kur,"hedef")=="yaz:klan" && Alan(kur,"uyari").Contains("5000 Akçe"),"Kuruluş bedeli");
                int once=Sayi(oyuncu,"akce");
                await Yap(pid,JsonSerializer.Serialize(new{type="clan.create",name=pid==1?"Ay Işığı":"Kızıl Dağ"}));
                Bekle(Sayi(oyuncu,"akce")==once-5000,"Tek kuruluş ücreti");
                var merkez=await Ac(pid,"k_hq");
                foreach(string sayfa in new[]{"uyeler","k_hazine","k_dukkan","k_gorev","k_av","k_sancak","sohbet:c"})
                {
                    Bekle(merkez.Any(x=>Alan(x,"hedef")==sayfa),sayfa+" yolu");
                    Bekle((await Ac(pid,sayfa)).Length>0,sayfa+" boş");
                }
                var raf=await Ac(pid,"k_dukkan");
                Tus(Bul(raf,"Kaba Bileği"),"Nişan eksik",false);
                Tus(Bul(raf,"İnce Bileği"),"Klan Sv. 3",false);
                var hazine=await Ac(pid,"k_hazine");
                int para=Sayi(oyuncu,"akce"),nisan=Bakiye();
                var satir=Bul(hazine,"20000 Akçe ·");
                Bekle(Alan(satir,"uyari").Contains("200 nişan"),"Bağış önizleme");
                var bagis=Tus(satir,"Bağışla");
                var kazan=await Yap(pid,bagis);
                Bekle(Sayi(kazan,"xp")==1000 && Bakiye()==nisan+200 && Sayi(oyuncu,"akce")==para-20000,"Bağış");
                await Yap(pid,bagis,"daily-limit");
                hazine=await Ac(pid,"k_hazine");
                Bul(hazine,"Hazine · 20000 Akçe");
                Bul(hazine,"bağış · 0 / 20000 Akçe");
                Tus(Bul(hazine,"1000 Akçe ·"),"Sınır dolu",false);
                var odul=Tus(Bul(await Ac(pid,"k_gorev"),"Ortak Kese"),"Al");
                await Yap(pid,odul);
                await Yap(pid,odul,"claimed");
                Tus(Bul(await Ac(pid,"k_gorev"),"Ortak Kese"),"Alındı",false);
                Bekle(Bakiye()==nisan+220 && Sayi(oyuncu,"akce")==para-20000,"Tek ödeme");
            }
            await YenidenAc();
            t+=gun;
            var klanlar=await Ac(2,"klan");
            Bekle(!klanlar.Any(x=>Alan(x,"ad").Contains("Kızıl Dağ")),"Karşı halk");
            await Yap(2,Tus(Bul(klanlar,"Ay Işığı"),"Katıl"));
            var g=await Ac(1,"k_hazine");
            Bul(g,"20000 / 20000 Akçe");
            await Yap(1,Tus(Bul(g,"20000 Akçe ·"),"Bağışla"));
            var al=Tus(Bul(await Ac(1,"k_gorev"),"Ortak Kese"),"Al");
            await Yap(1,al);
            Tus(Bul(await Ac(2,"k_gorev"),"Ortak Kese"),"Bugün kilitli",false);
            int eski=Bakiye();
            await Yap(2,al,"too-new");
            await Yap(2,"{\"type\":\"ping\"}");
            Bekle(Bakiye()==eski,"Erken ödül");
            string satinAl=null;
            int tas=0,bakiye=0;
            for(int i=0;i<10;i++)
            {
                if(i==5) await YenidenAc();
                var satir=Bul(await Ac(1,"k_dukkan"),"Kaba Bileği");
                if(i==0) { tas=Tas(); bakiye=Bakiye(); }
                Bekle(Alan(satir,"ad").Contains("Hafta "+(10-i)+"/10"),"Kalan alış");
                satinAl=Tus(satir,"Satın al");
                await Yap(1,satinAl);
                Bekle(Tas()==tas+3*(i+1) && Bakiye()==bakiye-30*(i+1),"Taş teslimi "+i);
            }
            await Yap(1,satinAl,"weekly-limit");
            await YenidenAc();
            t+=gun;
            Tus(Bul(await Ac(1,"k_dukkan"),"Kaba Bileği"),"Hak bitti",false);
            Bekle(Tas()==tas+30 && Bakiye()==bakiye-300,"Haftalık sınır ve tekrar açılış");
            var uye=await Ac(2,"k_hazine");
            await Yap(2,Tus(Bul(uye,"1000 Akçe ·"),"Bağışla"));
            uye=await Ac(2,"k_hazine");
            Bul(uye,"19000 / 20000");
            Tus(Bul(uye,"20000 Akçe ·"),"Sınırı aşar",false);
            // Pazar günü üye yeni sayılmaz. Kalan hedefi ikinci karakter tamamlar.
            for(int i=0;i<3;i++) await Yap(2,Tus(Bul(uye,"5000 Akçe ·"),"Bağışla"));
            for(int i=0;i<4;i++) await Yap(2,Tus(Bul(uye,"1000 Akçe ·"),"Bağışla"));
            var yeni=Tus(Bul(await Ac(2,"k_gorev"),"Ortak Kese"),"Al");
            int onceki=Bakiye();
            await Yap(2,yeni);
            Bekle(Bakiye()==onceki+20,"Yeni üye ertesi gün ödülü");
            long donus=(cuma+3)*gun-10800000;
            t=donus-6000;
            Tus(Bul(await Ac(1,"k_dukkan"),"Kaba Bileği"),"Hak bitti",false);
            var yeniRaf=Bul(await Ac(1,"k_dukkan"),"Kaba Bileği");
            Bekle(Alan(yeniRaf,"ad").Contains("Hafta 10/10"),"Pazartesi 00.00");
            await Yap(1,Tus(yeniRaf,"Satın al"));
            Bekle(Tas()==tas+33 && Bakiye()==bakiye-330,"Yeni hafta hakları");
            Console.WriteLine("T24/T45 · İki klan, bağış, bir kez görev ödülü, yeni üye, on alış ve haftalık devir, üç açılış GEÇTİ");
        }
        finally { await d.Kapat(); }
    }
}
