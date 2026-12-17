using System;
using System.Collections.Generic;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class BildirimTest
{
    const long Dk=60000,Hafta=7*24*60*Dk;
    static void Bekle(bool ok,string konu)
    {
        if(!ok) throw new Exception("Hatırlatma · "+konu);
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        const long bitis=1800000000000;
        var cihaz=new Dictionary<string,string>();
        string Oku(string k)=>cihaz.GetValueOrDefault(k);
        var t=new EtkinlikTakvimi{baskin=bitis,hisar=bitis,sezon=bitis};
        foreach(long kalan in new[]{60*Dk+1,50*Dk,5*Dk+1,3*Dk,1,0,-1})
            Bekle(t.Sec(bitis-kalan,Oku)==null,"Pencere dışı "+kalan);
        foreach(long dk in new[]{60L,5L})
        {
            long an=bitis-dk*Dk;
            foreach(var hedef in new[]{"baskin","hisar","arena"})
            {
                var a=t.Sec(an,Oku);
                Bekle(a?.Hedef==hedef && a.Metin.Contains(dk+" dk"),"Eşik ve öncelik "+hedef);
                Bekle(t.Sec(bitis-(dk==60?50:3)*Dk-1,Oku)?.Hedef==hedef,"Gösterim öncesi tüketildi");
                a.Gosterildi((k,v)=>cihaz[k]=v);
            }
            Bekle(t.Sec(an,Oku)==null,"Tekrar");
        }
        t.baskin+=Hafta;
        t.Sec(t.baskin-5*Dk,Oku).Gosterildi((k,v)=>cihaz[k]=v);
        Bekle(cihaz.Count==6 && t.Sec(t.baskin-5*Dk,Oku)==null,"Yeni etkinlik");
        t.baskin-=Hafta;
        Bekle(t.Sec(bitis-5*Dk,Oku)==null,"Saat geri alındı");
        foreach(var (en,boy) in new[]{(500,300),(568,320),(840,380),(1920,1080)})
        {
            var s=new SehirHaritasi.Serit(en,boy);
            var a=s.Hatirlatma;
            Bekle(a.x>s.Profil && a.x+a.w<1-s.Kaynak && a.w*en>=99 && a.h*boy>=43.99f &&
                Math.Abs(a.y+a.h-1)<.00001,"Şehir şeridi");
        }
        CihazTest.Sina(mod);
        BildirimMerkeziTest.Sina(mod);
        foreach(string halk in new[]{"sancak","ocak"})
        {
            var m=DunyaMotoru.Olustur(mod);
            var ortam=new DunyaOrtami{Simdi=bitis,Tohum=51,Botlar=false};
            var g=m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name="Elara",race=halk,cls="warrior"}),ortam);
            Bekle(g.Tamam,g.Kod);
            var ayar=new JsonSerializerOptions{IncludeFields=true};
            EtkinlikTakvimi Bak(long an)
            {
                var json=m.Menu(m.OyuncuJson(1),"hatirlat",an);
                return JsonSerializer.Deserialize<EtkinlikTakvimi>(json,ayar);
            }
            Bekle(Bak(bitis).baskin==0,"Öğretici");
            Bekle(m.Gonder(1,"{\"type\":\"tut.skip\"}",ortam).Tamam,"Öğretici bitişi");
            var once=m.DepoJson();
            var ilk=Bak(bitis);
            var b=DateTimeOffset.FromUnixTimeMilliseconds(ilk.baskin).ToOffset(TimeSpan.FromHours(3));
            Bekle(ilk.hisar==0 && ilk.baskin>bitis && b.DayOfWeek==DayOfWeek.Saturday && b.TimeOfDay==TimeSpan.Zero,"Baskın ve klansız oyuncu");
            Bekle(ilk.sezon>bitis && Bak(ilk.sezon-1).sezon==ilk.sezon && Bak(ilk.sezon).sezon>ilk.sezon,"Sezon sonu");
            Bekle(Bak(ilk.baskin-1).baskin==ilk.baskin && Bak(ilk.baskin).baskin==ilk.baskin+Hafta,"Baskın başı");
            Bekle(once==m.DepoJson(),"Okuma kaydı değiştirdi");
            var d=JsonNode.Parse(once);
            d["players"][0]["state"]["clan"]=1;
            m.DepoYukle(d.ToJsonString());
            once=m.DepoJson();
            long hisar=ilk.baskin+20*60*Dk;
            Bekle(Bak(hisar-1).hisar==hisar && Bak(hisar).hisar==hisar+Hafta,"Klan ve hisar");
            Bekle(once==m.DepoJson(),"Klan kaydı değişti");
        }
        Console.WriteLine("Bildirim · iki halk, öğretici, klan, üç takvim, iki eşik, cihaz geçmişi ve salt okuma geçti.");
    }
}
