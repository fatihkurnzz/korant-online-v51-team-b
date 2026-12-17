using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using Korant.Motor;

static class SureTest
{
    static void Bekle(bool ok,string ad)
    {
        if(!ok) throw new Exception("T23/T44 · "+ad);
    }
    static JsonElement Oku(string json)=>JsonSerializer.Deserialize<JsonElement>(json);
    static string Alan(JsonElement x,string alan)=>x.GetProperty(alan).GetString();
    static int Sayi(JsonElement x,string alan)=>x.GetProperty(alan).GetInt32();
    static string Al(int i)=>JsonSerializer.Serialize(new{type="online.claim",i});

    public static async Task Sina(Dictionary<string,string> mod)
    {
        var saat=new OyunSuresi();
        long gun=new DateTimeOffset(2027,1,12,0,0,0,TimeSpan.FromHours(3)).ToUnixTimeMilliseconds();
        long t=gun+3600000;
        Bekle(!saat.Gerekli(0,t,false) && saat.Gerekli(1,t,false),"Karakter girişi");
        saat.Bildirildi(1,t);
        Bekle(!saat.Gerekli(1,t+59999,false) && saat.Gerekli(1,t+60000,false),"Dakika");
        Bekle(!saat.Gerekli(1,t+2999,true) && saat.Gerekli(1,t+3000,true),"Eşik sıklığı");
        saat.Duraklat(true);
        Bekle(!saat.Gerekli(1,t+800000,true),"Arka plan bildirimi");
        saat.Duraklat(false);
        Bekle(saat.Gerekli(1,t+10000,false) && saat.Gerekli(2,t+1,false),"Dönüş ve karakter değişimi");
        saat.Ayril();
        Bekle(saat.Gerekli(1,t+1,false),"Yeniden giriş");

        string dizin=Path.Combine(Path.GetTempPath(),"sure-"+Guid.NewGuid().ToString("N"));
        var d=await YerelDunya.Ac(dizin,mod);
        long e=d.YeniEkran();
        int pid=1;
        uint seed=23;
        string durum=null;
        JsonElement P()=>Oku(durum);
        JsonElement O()=>P().GetProperty("online");
        async Task<JsonElement> Yap(string komut,string ret=null)
        {
            var r=await d.Gonder(e,pid,komut,t,++seed);
            Bekle(d.Guncel(r)&&(ret==null?r.Tamam:!r.Tamam&&r.Kod==ret),komut+" "+r.Kod+" "+r.Mesaj);
            if(ret!=null) return default;
            durum=r.DurumJson;
            return Oku(r.SonucJson);
        }
        async Task<JsonElement[]> Menu(string key="sandik")
        {
            var s=await d.Menu(e,durum,key,t);
            Bekle(!s.Contains("undefined")&&!s.Contains("NaN"),"Eksik sandık verisi");
            return Oku(s).GetProperty("rows").EnumerateArray().ToArray();
        }
        async Task Bildir()
        {
            Bekle(saat.Gerekli(pid,t,false),"Bildirim bekleniyor");
            saat.Bildirildi(pid,t);
            await Yap(OyunSuresi.Komut);
        }
        async Task YenidenAc()
        {
            await d.Kapat();
            d=await YerelDunya.Ac(dizin,mod);
            e=d.YeniEkran();
            saat.Ayril();
            await Yap("{\"type\":\"ping\"}");
        }
        try
        {
            foreach(var p in new[]{new{name="Elara",race="sancak",cls="mage",gender="f"},
                new{name="Işıkhan",race="ocak",cls="warrior",gender="m"}})
            {
                var r=await d.Hesap(e,"char.create",JsonSerializer.Serialize(p),t+=60000,++seed);
                Bekle(r.Tamam,p.name+" "+r.Kod);
            }
            foreach(int id in new[]{1,2})
            {
                pid=id;
                e=d.YeniEkran();
                await Yap("{\"type\":\"tut.skip\"}");
                await Bildir();
                Bekle(Sayi(O(),"ms")==0,"Ayrı sayaç");
                foreach(string key in new[]{"gunluk","takvim"})
                    Bekle((await Menu(key)).Any(x=>Alan(x,"hedef")=="sandik"),key+" bağlantı");
                await Yap(Al(1),"not-yet");
                var dakika=new[]{5,10,15,30,60};
                for(int i=0;i<5;i++)
                {
                    long bas=t;
                    var satir=await Menu();
                    Bekle(satir.Length==5 && Alan(satir[i],"komut")=="" &&
                        satir[i].GetProperty("son").GetInt64()==bas+dakika[i]*60000,"Başlangıç sayacı");
                    for(int n=0;n<dakika[i]-1;n++)
                    {
                        t+=60000;
                        await Bildir();
                        if(i==0 && n==1)
                        {
                            await YenidenAc();
                            Bekle(Sayi(O(),"ms")==120000,"Yarım sandık süresi");
                            await Bildir();
                            Bekle(Sayi(O(),"ms")==120000,"Aynı an iki kez sayıldı");
                        }
                    }
                    t+=60000;
                    // UI saati bitti ama motor henüz son dakikayı yazmadı.
                    Bekle(Alan((await Menu())[i],"komut")=="","Yerel süre ödül açtı");
                    await Yap(Al(i),"not-yet");
                    await Bildir();
                    var acik=await Menu();
                    Bekle(acik.Count(x=>Alan(x,"komut")!="")==1 && Alan(acik[i],"etiket")=="Al","Tek sandık");
                    string komut=Alan(acik[i],"komut");
                    var once=P();
                    var sonuc=await Yap(komut);
                    Bekle(Sayi(sonuc,"i")==i && sonuc.GetProperty("loot").GetArrayLength()==2 &&
                        Sayi(O(),"ms")==0 && O().GetProperty("got").GetArrayLength()==i+1,"Ödül ve sıfırlama");
                    if(i==0) Bekle(Sayi(P(),"akce")==Sayi(once,"akce")+300,"Akçe");
                    if(i==4) Bekle(Sayi(P(),"yakut")==Sayi(once,"yakut")+15 && Sayi(P(),"charms")==Sayi(once,"charms")+1,"Son sandık");
                    if(i==2 || i==4) { await YenidenAc(); await Bildir(); }
                    await Yap(komut,"claimed");
                    Bekle(Alan((await Menu())[i],"etiket")=="Alındı","Yeniden alım");
                }
                Bekle((await Menu()).All(x=>Alan(x,"etiket")=="Alındı"),"Tam seri");
                var gorev=(await Menu("quests")).Single(x=>Alan(x,"ad").Contains("sandık aç"));
                await Yap(Alan(gorev,"komut"));
                await Yap(Alan(gorev,"komut"),"claimed");
                Console.WriteLine($"T23/T44 · karakter {pid}, 120 dakika, beş ardışık teslim, üç açılış ve günlük görev GEÇTİ");
            }
            t=gun+86400000;
            await Bildir();
            Bekle(Sayi(O(),"ms")==0 && O().GetProperty("got").GetArrayLength()==0,"Türkiye gece yarısı");
            saat.Duraklat(true);
            t+=600000;
            Bekle(!saat.Gerekli(pid,t,false),"Duraklama");
            saat.Duraklat(false);
            await Bildir();
            Bekle(Sayi(O(),"ms")==90000,"Web bildirim aralığı üst sınırı");
            await Yap("{\"type\":\"battle.start\",\"stage\":\"1-1\"}");
            var savas=await d.SavasOku(e,pid);
            t+=60000;
            await Bildir();
            var sonra=await d.SavasOku(e,pid);
            Bekle(savas.Id==sonra.Id && savas.Kurulum==sonra.Kurulum && Sayi(O(),"ms")==150000,"Savaş korunmalı");
            pid=1;
            e=d.YeniEkran();
            await Bildir();
            Bekle(Sayi(O(),"ms")==0 && O().GetProperty("got").GetArrayLength()==0,"Karaktere ait yeni gün");
            Console.WriteLine("T44 · gün geçişi, 90 saniye sınırı, savaş kimliği ve karakter ayrımı GEÇTİ");
        }
        finally
        {
            await d.Kapat();
            if(Directory.Exists(dizin)) Directory.Delete(dizin,true);
        }
    }
}
