using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class TakvimTest
{
    static void Bekle(bool ok,string bilgi)
    {
        if(!ok) throw new Exception("T23/T44 · "+bilgi);
    }
    static JsonElement Oku(string json)=>JsonSerializer.Deserialize<JsonElement>(json);
    static string Alan(JsonElement x,string alan)=>x.GetProperty(alan).GetString();
    static long Zaman(int ay,int gun,int saat=0)=>
        new DateTimeOffset(2027,ay,gun,saat,0,0,TimeSpan.FromHours(3)).ToUnixTimeMilliseconds();

    public static void Sina(Dictionary<string,string> mod)
    {
        Bekle(DonemSaati.Saniye(2000,1999)==1 && DonemSaati.Saniye(2000,2000)==0 &&
            DonemSaati.Saniye(2000,2001)==0 && DonemSaati.Saniye(2000,999)==2,"Son saniye");
        Bekle(DonemSaati.Kalan(90061)=="1 gün 01:01:01" && DonemSaati.Kalan(0)=="00:00:00","Saat biçimi");
        foreach(var halk in new[]{"sancak","ocak"}) Oyna(mod,halk);
    }

    static void Oyna(Dictionary<string,string> mod,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var env=new DunyaOrtami{Simdi=Zaman(1,1),Tohum=71};
        string durum=null;
        JsonElement Yap(string komut,string ret=null)
        {
            env.Tohum++;
            var r=m.Gonder(1,komut,env);
            Bekle(ret==null?r.Tamam:!r.Tamam&&r.Kod==ret,komut+" "+r.Kod+" "+r.Mesaj);
            if(ret!=null) return default;
            durum=r.DurumJson;
            return Oku(r.SonucJson);
        }
        void Gir(long an)
        {
            env.Simdi=an;
            Yap("{\"type\":\"ping\"}");
        }
        JsonElement Panel(string key,string kayit=null)
        {
            var veri=m.Menu(kayit??durum,key,env.Simdi);
            Bekle(!veri.Contains("undefined")&&!veri.Contains("NaN"),key+" eksik içerik");
            return Oku(veri);
        }
        long Son(string key)=>Panel(key).GetProperty("yenile").GetInt64();
        JsonElement[] Liste(string key)=>Panel(key).GetProperty("rows").EnumerateArray().ToArray();
        string Tus(string key,string ad,string etiket)
        {
            var x=Liste(key).First(x=>Alan(x,"ad").Contains(ad));
            string k=Alan(x,"komut");
            Bekle(Alan(x,"etiket")==etiket && (k.Length>0)==(etiket=="Al" || etiket=="Topla"),key+" · "+x);
            return k;
        }
        void YenidenAc()
        {
            m=DunyaMotoru.Olustur(mod,m.DepoJson());
            Gir(env.Simdi);
        }

        var kisi=JsonSerializer.Serialize(new{name="Elara",race=halk,cls="mage",gender="f"});
        Bekle(m.HesapIslemi("local","char.create",kisi,env).Tamam,"Karakter");
        Yap("{\"type\":\"tut.skip\"}");
        Bekle(Son("takvim")==Zaman(1,2) && Son("weekly")==Zaman(1,4) && Son("monthly")==Zaman(2,1),"İlk dönem");
        Bekle(Liste("takvim:n7").Length==8 && Liste("takvim:m28").Length==29,"Takvim günleri");
        int n7=0,oncekiGun=0,donus=0;
        for(int gun=1;gun<=31;gun++)
        {
            Gir(Zaman(1,gun,12));
            Bekle(Son("quests")==Zaman(1,gun)+86400000 && Son("takvim:n7")==Son("quests"),"Gün sonu");
            string giris=Tus("quests","Günlük giriş","Al");
            Yap(giris);
            Yap(giris,"claimed");
            Tus("quests","Günlük giriş","Alındı");
            Yap(Tus("mine","Maden Sv.","Topla"));
            string gorev=Tus("quests","Maden kazancını","Al");
            Yap(gorev);
            Yap(gorev,"claimed");
            Tus("quests","Maden kazancını","Alındı");
            Bekle(Alan(Liste("quests")[0],"ad").Contains("1/"),"Günlük toplu ilerleme");
            if(gun==10 || gun==25)
            {
                string ekran=gun==10?"weekly":"monthly";
                var al=Tus(ekran,"Maden kazancını","Al");
                Yap(al);
                YenidenAc();
                Yap(al,"claimed");
                Tus(ekran,"Maden kazancını","Alındı");
            }
            if(gun==11) Tus("weekly","Maden kazancını","Sürüyor");
            int bugun=(int)((Zaman(1,gun)+10800000)/86400000+3)%28+1;
            if(bugun==1 && oncekiGun==28) donus++;
            oncekiGun=bugun;
            if(gun==2) continue;
            if(gun==3 && bugun>1)
                Bekle(Alan(Liste("takvim:m28")[bugun-1],"etiket")=="Kaçtı","Kaçırılan gün");
            if(n7<7)
            {
                string al=Tus("takvim","İlk 7 gün","Al");
                Bekle(Alan(Liste("takvim:n7")[n7+1],"komut")==al,"İlk yedi gün bağlantısı");
                var cevap=Yap(al);
                Bekle(cevap.GetProperty("day").GetInt32()==++n7,"Sıra korunmadı");
                if(n7==7) Bekle(cevap.GetProperty("loot").EnumerateArray().Any(x=>Alan(x,"t")=="item"),"Ekipman");
                Yap(al,n7==7?"cal-done":"claimed");
            }
            if(n7==7) Tus("takvim","İlk 7 gün","Tamamlandı");
            var bugunku=Tus("takvim","28 gün","Al");
            var gunler=Liste("takvim:m28");
            Bekle(gunler.Count(x=>Alan(x,"komut")!="")==1 && Alan(gunler[bugun],"komut")==bugunku,"Yalnız bugün");
            var sonuc=Yap(bugunku);
            Bekle(sonuc.GetProperty("day").GetInt32()==bugun,"Takvim günü");
            if(bugun==28) YenidenAc();
            Yap(bugunku,"claimed");
            Tus("takvim","28 gün","Alındı");
        }
        Bekle(n7==7 && donus>0,"Takvim döngüsü");
        Gir(Zaman(2,1)-1);
        Bekle(Son("weekly")==Zaman(2,1)&&Son("monthly")==Zaman(2,1)&&Son("takvim")==Zaman(2,1),"Ortak sınır");
        Tus("monthly","Maden kazancını","Alındı");
        // Eski aylık saat politikası yalnızca görünüm kopyasında sınanır.
        var eski=JsonNode.Parse(durum).AsObject();
        eski.Remove("p35MonthClock");
        Gir(Zaman(2,1));
        Tus("monthly","Maden kazancını","Sürüyor");
        Tus("quests","Günlük giriş","Al");
        Tus("takvim","28 gün","Al");
        Tus("takvim","İlk 7 gün","Tamamlandı");
        Bekle(Son("monthly")==Zaman(3,1) && Son("weekly")==Zaman(2,8),"Yeni ay ve hafta");
        Bekle(Panel("monthly",eski.ToJsonString()).GetProperty("yenile").GetInt64()==Zaman(2,1,3),"Eski saat");
        Console.WriteLine($"T23/T44 · {halk}, 31 gün, 7 ve 28 günlük takvim, tek teslim, hafta/ay devri, eski saat görünümü GEÇTİ");
    }
}
