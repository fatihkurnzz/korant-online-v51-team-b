using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

// Sefer seçimlerini gerçek dispatch ile aynı geçici kaydın ayrı kopyalarında dene.
// İlerleme verisi sentetiktir. Oyuncunun 300 savaşı oynayıp kazandığı anlamına gelmez.
static class SeferTest
{
    static void Bekle(bool uygun,string soru)
    {
        if(!uygun) throw new Exception("T25 · "+soru);
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        var m=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami{Simdi=1800000000000,Tohum=517,Botlar=false};
        Bekle(m.HesapIslemi("local","char.create","{\"name\":\"Elara\",\"race\":\"sancak\",\"cls\":\"warrior\"}",saat).Tamam,"Karakter");
        Bekle(m.Gonder(1,"{\"type\":\"ping\"}",saat).Tamam,"Şehir");
        var depo=JsonNode.Parse(m.DepoJson());
        var p=depo["players"][0]["state"];
        p["tut"]["end"]="done";
        p["energy"]=120;
        p["lvl"]=65;
        JsonNode Yildizlar(int t)=>t==0?p["stages"]:p["tstages"][t.ToString()];
        JsonNode Menu(string key,JsonNode oyuncu=null)=>JsonNode.Parse(m.Menu((oyuncu??p).ToJsonString(),key,saat.Simdi));
        JsonArray Satirlar(string key)=>Menu(key)["rows"].AsArray();
        string Basla(string stage,int tier)=>JsonSerializer.Serialize(new{type="battle.start",stage,tier});
        void Red(string komut,string kod)
        {
            m.DepoYukle(depo.ToJsonString());
            var r=m.Gonder(1,komut,saat);
            Bekle(!r.Tamam && r.Kod==kod,komut+" "+kod+" yerine "+r.Kod);
            var sonra=JsonNode.Parse(m.OyuncuJson(1));
            Bekle(sonra["battle"]==null && (int)sonra["energy"]==(int)p["energy"] &&
                JsonNode.DeepEquals(sonra["daily"]["boss"],p["daily"]["boss"]),"Reddedilen girişte hak değişti");
        }
        foreach(string k in new[]{"asama:0:0","asama:0:5","asama:-1:1","asama:3:1","asama::1","asama:1:2:3","bolge:3","bolge:-1","bolge:"})
            Bekle(Satirlar(k).Count==0,"Geçersiz yol "+k);
        Red(Basla("1-2",0),"stage-locked");
        foreach(int t in new[]{-1,3}) Red(Basla("1-1",t),"bad-tier");
        for(int t=0;t<3;t++)
        for(int z=1;z<=4;z++)
        {
            foreach(int n in new[]{0,26}) Red(Basla(z+"-"+n,t),"bad-stage");
            for(int n=1;n<=25;n++) Yildizlar(t)[z+"-"+n]=t+1;
        }
        p["stages"]["1-26"]=1;
        p["stages"]["1-9"]=0;
        Bekle(((string)Satirlar("bolge:0")[0]["ad"]).EndsWith("24/25"),"Geçersiz ve yıldızsız kayıt sayılmaz");
        p["stages"].AsObject().Remove("1-26");
        p["stages"]["1-9"]=1;
        p["lvl"]=64;
        for(int t=1;t<=2;t++)
        {
            Bekle(((string)Satirlar("sefer")[t]["ad"]).Contains("65") &&
                (string)Satirlar("sefer")[t]["hedef"]=="","Seviye kilidi");
            Red(Basla("1-1",t),"stage-locked");
            p["p35TierLegacy"][t-1]=true;
            Bekle((string)Satirlar("sefer")[t]["hedef"]=="bolge:"+t,"Eski kademe hakkı");
            m.DepoYukle(depo.ToJsonString());
            Bekle(m.Gonder(1,Basla("1-1",t),saat).Tamam,"Eski hakla giriş");
            p["p35TierLegacy"][t-1]=false;
        }
        p["lvl"]=65;
        p["energy"]=0;
        Red(Basla("1-1",0),"no-energy");
        p["energy"]=120;
        int say=0,bossSay=0,kapiSay=0;
        string taban=depo.ToJsonString();
        for(int t=0;t<3;t++)
        {
            var bolgeler=Satirlar("bolge:"+t);
            Bekle(bolgeler.Count==4,"Bölge sayısı");
            for(int z=1;z<=4;z++)
            {
                string yol="asama:"+t+":"+z;
                Bekle((string)bolgeler[z-1]["hedef"]==yol,"Aşama yolu");
                var rows=Satirlar(yol);
                Bekle(rows.Count==25,"Aşama sayısı");
                for(int n=1;n<=25;n++)
                {
                    string id=z+"-"+n;
                    var x=rows[n-1];
                    string komut=(string)x["komut"], onay=(string)x["uyari"];
                    var giris=JsonNode.Parse(komut);
                    Bekle((string)giris["stage"]==id && (int)giris["tier"]==t &&
                        ((string)x["ad"]).Contains((t+1)+" yıldız"),"Aşama ve yıldız "+yol+" "+id);
                    m.DepoYukle(taban);
                    var r=m.Gonder(1,komut,saat);
                    Bekle(r.Tamam,id+" "+r.Kod+" "+r.Mesaj);
                    var durum=JsonNode.Parse(r.DurumJson);
                    var b=durum["battle"];
                    bool boss=(int)b["enrageTurn"]>0;
                    int bedel=120-(int)durum["energy"];
                    Bekle((string)b["ref"]==id && ((int?)b["opts"]["tier"]??0)==t &&
                        onay.StartsWith((string)b["title"]) && onay.Contains(" · "+bedel+" enerji") &&
                        onay.Contains(" · "+b["waves"].AsArray().Count+" dalga"),"Savaş ön izlemesi "+yol+" "+id);
                    Bekle(((bool?)b["opts"]["race"]??false)==(boss && t>0),"Boss kipi");
                    if(boss)
                    {
                        string anahtar=t>0?id+"@"+t:id;
                        var hak=durum["daily"]["boss"].AsObject();
                        Bekle(hak.Count==1 && (bool)hak[anahtar] && bedel==0 && onay.Contains("Günlük tek hak"),"Boss hakkı "+anahtar);
                        bossSay++;
                    }
                    else if(n%5==0)
                    {
                        Bekle(((string)x["ad"]).Contains("Kapı"),"Kapı "+id);
                        kapiSay++;
                    }
                    say++;
                }
            }
        }
        Bekle(say==300 && bossSay==42 && kapiSay==18,"Dağılım");
        Console.WriteLine($"T25 · {say} ayrı sefer girişi, {bossSay} boss, {kapiSay} kapı, yıldız, bedel, dalga ve sınırlar GEÇTİ");
        const string ilk="1-25", sayfa="asama:0:1";
        p["stages"].AsObject().Remove(ilk);
        Bekle(((string)Satirlar(sayfa)[24]["uyari"]).Contains("İlk zafere"),"İlk deneme");
        m.DepoYukle(depo.ToJsonString());
        var baslangic=m.Gonder(1,Basla(ilk,0),saat);
        Bekle(baslangic.Tamam && JsonNode.Parse(baslangic.DurumJson)["daily"]["boss"][ilk]==null,"İlk girişte hak");
        p["stages"][ilk]=1;
        p["daily"]["boss"][ilk]=true;
        var bugun=Menu(sayfa);
        Bekle((string)bugun["rows"][24]["komut"]=="" && (string)bugun["rows"][24]["etiket"]=="Hak bitti" &&
            (string)Satirlar("asama:1:1")[24]["etiket"]=="Savaş","Kademe hakları ayrı");
        Red(Basla(ilk,0),"boss-done");
        long yenile=(long)bugun["yenile"];
        Bekle(yenile>saat.Simdi && yenile<=saat.Simdi+86400000,"Gün sınırı");
        saat.Simdi=yenile;
        var yeni=m.Gonder(1,"{\"type\":\"ping\"}",saat);
        Bekle(yeni.Tamam && (string)Menu(sayfa,JsonNode.Parse(yeni.DurumJson))["rows"][24]["etiket"]=="Savaş","Gece yarısı");
        Bekle(m.Gonder(1,Basla(ilk,0),saat).Tamam,"Yenilenen hak");
        Console.WriteLine("T25 · İlk zafer öncesi deneme, kademeye özel günlük hak, gün değişimi ve eski kayıt hakkı GEÇTİ");
    }
}
