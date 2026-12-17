using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static partial class NobetTest
{
    const long Basla=1800000000000, Kayit=Basla-300000, Son=Basla+900000;
    static void Bekle(bool dogru,string s)
    {
        if(!dogru) throw new Exception("Kristal Nöbeti · "+s);
    }

    public static void Sina(string kok,Dictionary<string,string> mod)
    {
        Dene(mod,"sancak","warrior",46,"low");
        Dene(mod,"ocak","mage",60,"high");
        Etkinlik(kok,mod).GetAwaiter().GetResult();
    }
    static void Dene(Dictionary<string,string> mod,string halk,string sinif,int seviye,string grup)
    {
        var m=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami { Simdi=Kayit-1,Tohum=37,Botlar=false };
        DunyaSonucu Yap(string s)
        {
            var r=m.Gonder(1,s,saat);
            Bekle(r.Tamam,r.Kod+" · "+r.Mesaj);
            return r;
        }
        void Red(string s,string kod)
        {
            var once=m.OyuncuJson(1);
            var r=m.Gonder(1,s,saat);
            Bekle(!r.Tamam && r.Kod==kod && once==m.OyuncuJson(1),s+" · "+r.Kod+" yerine "+kod);
        }
        JsonNode Ac()
        {
            var r=Yap(ToplulukSorgusu.Oku("nobet"));
            var menu=m.Menu(r.DurumJson,"nobet",saat.Simdi,r.SonucJson);
            Bekle(!menu.Contains("undefined") && !menu.Contains("farm."),"Menü");
            return JsonNode.Parse(menu);
        }
        JsonNode Bul(JsonNode menu,string etiket)=>menu["rows"].AsArray().SingleOrDefault(x=>(string)x["etiket"]==etiket);
        string Onay(JsonNode menu,string etiket,string metin)
        {
            var x=Bul(menu,etiket);
            Bekle(x!=null && ((string)x["uyari"]).Contains(metin) && (string)x["komut"]!="",etiket);
            return (string)x["komut"];
        }
        var arg=JsonSerializer.Serialize(new{name="Elara",race=halk,cls=sinif});
        Bekle(m.HesapIslemi("local","char.create",arg,saat).Tamam,"Karakter");
        Yap("{\"type\":\"ping\"}");
        var ilk=JsonNode.Parse(m.DepoJson());
        var p=ilk["players"][0]["state"];
        p["tut"]["end"]=saat.Simdi;
        p["lvl"]=45;
        p["akce"]=100000;
        m.DepoYukle(ilk.ToJsonString());
        const string katil="{\"type\":\"nobet.join\"}";
        Bekle(Bul(Ac(),"Kilitli")!=null,"Alt sınır");
        Red(katil,"locked");
        p["lvl"]=seviye;
        m.DepoYukle(ilk.ToJsonString());
        var zindan=JsonNode.Parse(m.Menu(p.ToJsonString(),"zindan",saat.Simdi));
        Bekle(zindan["rows"].AsArray().Any(x=>(string)x["hedef"]=="nobet"),"Zindan yolu");
        Bekle((long)Ac()["yenile"]==Kayit,"Kayıt saati");
        Red(katil,"closed");
        Red("{\"type\":\"farm.start\"}","removed");
        saat.Simdi=Kayit;
        p["akce"]=99999;
        m.DepoYukle(ilk.ToJsonString());
        Bekle(Bul(Ac(),"Kaydol")==null,"Yetersiz Akçe");
        Red(katil,"no-akce");
        p["akce"]=100000;
        m.DepoYukle(ilk.ToJsonString());
        var sec=Ac();
        Bekle((long)sec["yenile"]==Basla && Onay(sec,"Kaydol","100000 Akçe")==katil,"Kayıt bedeli");
        var giris=JsonNode.Parse(Yap(katil).DurumJson);
        Bekle((int)giris["akce"]==0 && (string)giris["nobet"]["key"]==grup+":"+Basla,"Tek ücret ve seviye grubu");
        Red(katil,"joined");
        Red("{\"type\":\"battle.start\",\"stage\":\"1-1\"}","nobet");
        var kayit=m.DepoJson();
        var ayril=Onay(Ac(),"Ayrıl","iade edilmez");
        Bekle((int)JsonNode.Parse(Yap(ayril).DurumJson)["akce"]==0 && Bul(Ac(),"Kaydol")==null,"Ücret iade edilmedi");
        Red(katil,"joined");
        saat.Simdi=Basla;
        m=DunyaMotoru.Olustur(mod,kayit);
        foreach(int dakika in new[]{5,10})
        {
            saat.Simdi=Basla+dakika*60000;
            var ekran=Ac();
            Bekle((long)ekran["yenile"]==Basla+(dakika==5?10:12)*60000,"Muhafız süresi");
            var koruma=Yap(Onay(ekran,"Savaş","Kristal Muhafızı"));
            Bekle((int)JsonNode.Parse(koruma.DurumJson)["battle"]["opts"]["guard"]==1,"Muhafız");
            m.DepoYukle(kayit);
        }
        saat.Simdi=Basla+12*60000;
        var sonAsama=Ac();
        Bekle((long)sonAsama["yenile"]==Son,"Son aşama süresi");
        var boss=JsonNode.Parse(Yap(Onay(sonAsama,"Savaş","Lav")).DurumJson)["battle"];
        Bekle(boss["waves"].AsArray().Count==1,"Lav Yürek");
        m.DepoYukle(kayit);
        saat.Simdi=Basla;
        var etkin=Ac();
        Bekle((long)etkin["yenile"]==Basla+5*60000 && Bul(etkin,"Kaydol")==null,"Nöbet başladı");
        var savas=JsonNode.Parse(Yap(Onay(etkin,"Savaş","Dalga savaşı")).DurumJson)["battle"];
        Bekle((string)savas["ref"]==grup+":"+Basla && savas["waves"].AsArray().Count==3,"Nöbet savaşı");
        m.DepoYukle(m.DepoJson());
        var b=m.SavasOku(1);
        Bekle(b.Kip=="nobet","Savaş kaydı");
        var motor=SavasMotoru.Olustur(mod,b.Kurulum);
        var adim=motor.Baslat();
        int i=0;
        while(adim.Bitti==null && i<400)
        {
            var secim=motor.OtoSecim();
            saat.Simdi+=1000;
            saat.Tohum++;
            var y=Yap(m.Hamle(b.Id,i++,secim.BeceriId,secim.HedefId));
            adim=motor.Ilerle(secim.BeceriId,secim.HedefId,m.Nonce(y.SonucJson));
        }
        Bekle(i>0 && adim.Bitti!=null,"Nöbet savaşının sonu");
        var bitir=JsonSerializer.Serialize(new {type="battle.finish",id=b.Id,actions=Array.Empty<int>()});
        var sonuc=Yap(bitir);
        var katki=JsonNode.Parse(sonuc.SonucJson)["nobet"];
        var ozet=JsonNode.Parse(m.Menu(sonuc.DurumJson,"savasOdulu",saat.Simdi,sonuc.SonucJson));
        Bekle((bool)katki["battleLost"]==(adim.Bitti!="A") && (string)ozet["puan"]==
            "Nöbet · "+katki["w"]+" dalga · "+katki["d"]+" hasar","Katkı");
        m.DepoYukle(m.DepoJson());
        Red(bitir,"no-battle");
        var devam=JsonNode.Parse(Yap(ToplulukSorgusu.Oku("nobet")).SonucJson);
        Bekle((int)devam["parties"][0]["dmg"]==(int)katki["d"] && (int)devam["waves"]==(int)katki["w"],"Tek katkı");
        Console.WriteLine($"T25/T40 · {halk} · {i} hamle, {adim.Bitti}, parti katkısı ve yinelenen sonuç GEÇTİ");
        m.DepoYukle(kayit);
        saat.Simdi=Son;
        Bekle(Bul(Ac(),"Al")==null,"Başarısız nöbet");
        const string al="{\"type\":\"nobet.claim\"}";
        Red(al,"no-chest");

        // Yalnız sandık sözleşmesi için geçici bir bitiş kaydı. Oynanmış bir zafer değildir.
        var d=JsonNode.Parse(kayit);
        var belge=d["docs"].AsArray().Single(x=>(string)x[0]=="nobet")[1][0];
        var g=JsonNode.Parse((string)belge["json"]);
        g["pw"]["0"]=54;
        g["boss"]=1;
        g["end"]=Son-1;
        g["by"]["1"]=new JsonObject{["d"]=12000,["w"]=54,["lost"]=0,["wins"]=18};
        belge["json"]=g.ToJsonString();
        foreach(int n in new[]{0,1})
        {
            d["players"][0]["state"]["nobetW"]=new JsonObject{["wk"]=2976,["n"]=n};
            m.DepoYukle(d.ToJsonString());
            var panel=Ac();
            Bekle(Onay(panel,"Al","60000 Akçe")==al && ((string)Bul(panel,"Al")["uyari"]).Contains("Yakut")==(n==0),"Sandık önizleme");
            var odeme=Yap(al);
            var r=JsonNode.Parse(odeme.SonucJson);
            Bekle((int)JsonNode.Parse(odeme.DurumJson)["akce"]==60000 && (bool)r["capped"]==(n==1) &&
                r["loot"].AsArray().Count==(n==1?1:5),"Haftalık tam sandık sınırı");
            m.DepoYukle(m.DepoJson());
            Red(al,"claimed");
            Bekle(Bul(Ac(),"Al")==null,"Kayıt sonrası hak");
        }
        Console.WriteLine($"T25 · {halk} Sv. {seviye} · kayıt, ayrılma, 3 dalgaya giriş, örnek tam ve sınırlı sandık, tek ödeme GEÇTİ");
    }
}
