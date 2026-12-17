using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

// Yalnız geçici kayıtlar. Bakiye, seviye ve sınır durumları test için hazırlanır.
static class MekanTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Mekân · "+neden);
    }
    public static void Sina(Dictionary<string,string> mod)
    {
        foreach(string halk in new[]{"sancak","ocak"}) Dene(mod,halk);
    }
    static void Dene(Dictionary<string,string> mod,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var an=new DunyaOrtami{Simdi=1800000000000,Tohum=51,Botlar=false};
        var gir=m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name="Elara",race=halk,cls="warrior"}),an);
        Bekle(gir.Tamam,gir.Kod);
        JsonNode Yap(string komut,string ret=null)
        {
            var once=ret==null?null:m.DepoJson();
            var r=m.Gonder(1,komut,an);
            Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret && m.DepoJson()==once,komut+" "+r.Kod+" "+r.Mesaj);
            return ret==null?JsonNode.Parse(r.SonucJson):null;
        }
        void Kur(Action<JsonNode> f)
        {
            var d=JsonNode.Parse(m.DepoJson());
            f(d["players"][0]["state"]);
            m.DepoYukle(d.ToJsonString());
        }
        void Yukle()=>m=DunyaMotoru.Olustur(mod,m.DepoJson());
        JsonNode P()=>JsonNode.Parse(m.OyuncuJson(1));
        JsonNode Menu(string k)
        {
            string s=m.Menu(m.OyuncuJson(1),k,an.Simdi);
            Bekle(!s.Contains("undefined") && !s.Contains("NaN"),k+" metni");
            return JsonNode.Parse(s);
        }
        JsonArray Satir(string k)=>Menu(k)["rows"].AsArray();
        string Komut(JsonNode s)=>(string)s["komut"];
        JsonNode Sec(string k,string ad)=>Satir(k).Single(s=>((string)s["ad"]).Contains(ad));
        long Son(string k)=>(long)Menu(k)["yenile"];
        Yap("{\"type\":\"tut.skip\"}");
        string[] adlar=halk=="sancak"?new[]{"elentha_at","elentha_sahin","elentha_aslan"}:
            new[]{"kragmir_kurt","kragmir_domuz","kragmir_ejder"};
        string rakip=halk=="sancak"?"kragmir_kurt":"elentha_at";
        string ahir="ahir:"+adlar[0], ikinci="ahir:"+adlar[1], son="ahir:"+adlar[2];
        Bekle(Satir("ahir").Take(3).Select(x=>(string)x["hedef"]).SequenceEqual(adlar.Select(x=>"ahir:"+x)),"Halk");
        Bekle(Satir("ahir:"+rakip).Count==0 && Satir(ahir+":x").Count==0 && Satir("ahir:__proto__").Count==0,"Geçersiz yoldaş");
        Bekle(Satir(ahir).All(x=>Komut(x)=="") && (string)Satir(ahir)[0]["etiket"]=="Kilitli","Seviye");
        Yap(JsonSerializer.Serialize(new{type="ahir.unlock",id=rakip}),"wrong-faction");
        Yap(JsonSerializer.Serialize(new{type="ahir.unlock",id=adlar[0]}),"locked");
        Kur(p=>{p["energy"]=70;p["energyAt"]=an.Simdi;p["akce"]=100000;p["yakut"]=10000;p["lvl"]=25;});
        var onay=new TekOnay<string>();
        var ilk=Sec("han","Kanlı Bal");
        Bekle(((string)ilk["uyari"]).Contains("45 dk veya 5"),"Süre");
        Yap(Komut(ilk));
        var degisim=Sec("han","Demir Kalkan");
        long bitis=Son("han");
        Bekle(bitis==an.Simdi+2700000 && ((string)degisim["uyari"]).Contains("Kanlı Bal Şarabı etkisi silinecek"),"İçecek değişimi");
        onay.Ac(Komut(degisim));onay.Vazgec();
        Bekle(onay.Al()==null && (int)P()["akce"]==99400,"Vazgeçme");
        Yap("{\"type\":\"han.drink\",\"id\":\"savunma\"}","needConfirm");
        onay.Ac(Komut(degisim)); Yap(onay.Al());
        Bekle(onay.Al()==null && (int)P()["akce"]==98800 && (string)P()["han"]["buff"]["id"]=="savunma","Tek onay");
        string corba=Komut(Sec("han","Çorbası"));
        Bekle((int)Yap(corba)["energy"]==35 && ((string)Sec("han","Çorbası")["ad"]).Contains("+15 Enerji"),"Çorba");
        Bekle((int)Yap(corba)["energy"]==15 && Komut(Sec("han","Çorbası"))=="","Çorba üst sınırı");
        Yap(corba,"daily-limit");
        Yukle();
        Bekle((int)P()["han"]["buff"]["left"]==5 && (int)P()["han"]["soups"]==2,"Çorba etkiyi korur");
        an.Simdi=bitis-1;
        Bekle(Son("han")==bitis && !DonemSaati.Doldu(bitis,an.Simdi),"Son milisaniye");
        an.Simdi++;
        Bekle(Son("han")>bitis && DonemSaati.Doldu(bitis,an.Simdi) && Satir("han").Count==4,"Etki bitti");
        string ac=Komut(Sec(ahir,"2500 Akçe"));
        Yap(ac); Yap(ac,"owned");
        Yap(Komut(Sec(ikinci,"8000 Akçe")));
        Bekle(Komut(Sec(son,"18000 Akçe")).Contains("akce"),"Akçe seçeneği");
        Yap(Komut(Sec(son,"150 Yakut")));
        Bekle((int)P()["yakut"]==9850 && (int)P()["akce"]==87300,"İki para birimi");
        foreach(string yol in new[]{ahir,ikinci,ikinci,ahir})
            Yap(Komut(Satir(yol)[0]));
        Bekle((string)P()["ahir"]["active"]==adlar[0],"Tek etkin yoldaş");
        string besle=Komut(Sec(ahir,"deneyim"));
        for(int i=0;i<3;i++) Yap(besle);
        Yap(besle,"daily-limit");
        Yukle();
        var c=P()["ahir"]["own"][adlar[0]];
        Bekle((int)c["lv"]==2 && (int)c["xp"]==20 && Komut(Sec(ikinci,"deneyim"))=="" &&
            (int)P()["akce"]==86100,"Seviye ve ortak besleme hakkı");
        long gece=Son(ahir);
        an.Simdi=gece-1;
        Bekle(Komut(Sec(ahir,"deneyim"))=="" && Son("han")==gece,"Yeni günden önce");
        an.Simdi++;
        Yap("{\"type\":\"ping\"}");
        Bekle((string)Sec("han","Çorbası")["etiket"]=="Enerji dolu" && ((string)Sec("han","Çorbası")["ad"]).Contains("2/2"),"Çorba sıfırlandı");
        Yap(corba,"energy-full");
        Bekle((int)Yap(Komut(Sec(ahir,"deneyim")))["cost"]==800,"Yeni gün ve güncel yem bedeli");
        Kur(p=>{var a=p["ahir"]["own"][adlar[0]];a["lv"]=9;a["xp"]=890;});
        Yap(Komut(Sec(ahir,"deneyim")));
        Bekle(Satir(ahir).Any(x=>(string)x["etiket"]=="Sv. 10") && (int)P()["ahir"]["own"][adlar[0]]["xp"]==0,"Son seviye");
        Yap(besle,"max");

        const string kb="karaborsa";
        var raf=Yap("{\"type\":\"karaborsa.view\"}");
        var teklifler=raf["offers"].AsArray();
        var s=Satir(kb);
        long rafSonu=Son(kb);
        Bekle(s.Count==9 && teklifler.Count==9 && rafSonu==(long)raf["ends"],"Raf dönemi");
        for(int j=0;j<9;j++)
        {
            var o=teklifler[j];
            var fiyat=$"{o["base"]} yerine {o["price"]} Yakut · %{o["disc"]} indirim";
            Bekle(((string)s[j]["ad"]).Contains(fiyat) && ((string)s[j]["uyari"]).Contains(fiyat) &&
                (int)JsonNode.Parse(Komut(s[j]))["i"]==j && (long)s[j]["son"]==rafSonu,"Teklif "+j);
        }
        var para=(int)P()["yakut"];
        var esya=P()["items"].AsArray().Count;
        var al=Komut(s[0]);
        Yap(al); Yap(al,"sold");
        Yukle();
        Bekle((int)P()["yakut"]==para-(int)teklifler[0]["price"] && P()["items"].AsArray().Count==esya+1 &&
            Komut(Satir(kb)[0])=="" && (string)Satir(kb)[0]["etiket"]=="Alındı","Satın alma ve tekrar giriş");
        var yedek=m.DepoJson();
        Kur(p=>{var a=p["items"].AsArray(); while(a.Count<120){var x=a[0].DeepClone();x["id"]=10000+a.Count;a.Add(x);}});
        Bekle((string)Satir(kb)[1]["etiket"]=="Çanta dolu" && Komut(Satir(kb)[8])!="","Malzeme için boşluk gerekmez");
        Yap(Komut(s[1]),"bag-full");
        Yap(Komut(s[8]));
        m.DepoYukle(yedek);
        Kur(p=>p["yakut"]=0);
        Yap(Komut(s[1]),"no-yakut");
        m.DepoYukle(yedek);
        an.Simdi=rafSonu-1;
        onay.Ac(Komut(Satir(kb)[1]));
        Bekle(!DonemSaati.Doldu(Son(kb),an.Simdi),"Raf sona ermedi");
        an.Simdi++;
        if(DonemSaati.Doldu(rafSonu,an.Simdi)) onay.Vazgec();
        Bekle(onay.Al()==null && Son(kb)==rafSonu+28800000 && Komut(Satir(kb)[0])!="" &&
            (int)P()["yakut"]==para-(int)teklifler[0]["price"],"Eski onayla yeni ürün alınmaz");
        Console.WriteLine("Mekân · "+halk+" · içecek, çorba, yoldaş, ortak hak, seviye, 9 teklif, dolu çanta, kayıt ve dönem sınırları geçti");
    }
}
