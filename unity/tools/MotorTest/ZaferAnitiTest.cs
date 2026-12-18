using System;
using System.Collections.Generic;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class ZaferAnitiTest
{
    static void Bekle(bool ok,string s)
    {
        if(!ok) throw new Exception("Zafer Anıtı · "+s);
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        long pazartesi=new DateTimeOffset(2027,2,1,0,0,0,TimeSpan.FromHours(3)).ToUnixTimeMilliseconds();
        long saat=3600000,gun=saat*24;
        var an=new DunyaOrtami{Simdi=pazartesi-saat,Tohum=51,Botlar=false};
        var m=DunyaMotoru.Olustur(mod);
        const string talep="{\"type\":\"zafer.claim\"}";
        string oku=ToplulukSorgusu.Oku("zaferAniti");
        Bekle(oku=="{\"type\":\"zafer.view\"}","Pano sorgusu");
        JsonNode Yap(int id,string k)
        {
            var r=m.Gonder(id,k,an);
            Bekle(r.Tamam,k+" "+r.Kod);
            return JsonNode.Parse(r.SonucJson);
        }
        JsonNode Pano(int id)
        {
            var veri=Yap(id,oku);
            var json=m.Menu(m.OyuncuJson(id),"zaferAniti",an.Simdi,veri.ToJsonString());
            Bekle(!json.Contains("undefined") && !json.Contains("NaN"),"Görünüm");
            var p=JsonNode.Parse(json);
            Bekle((string)p["rows"][1]["hedef"]=="halkYarisi" && (string)p["baslik"]=="Zafer Anıtı","Sefer yolu");
            return p;
        }
        void Al(int id,int akce,int enerji,long son)
        {
            var once=Pano(id);
            var tus=once["rows"][0];
            Bekle((string)tus["komut"]==talep && (long)tus["son"]==son && (long)once["hud"]["zaferSon"]==0,"Hak açık");
            var r=Yap(id,(string)tus["komut"]);
            Bekle((int)r["akce"]==akce && (int)r["energy"]==enerji && (bool)r["zafer"]["claimedToday"],"Teslim");
            m=DunyaMotoru.Olustur(mod,m.DepoJson());
            var sonra=Pano(id);
            Bekle((string)sonra["rows"][0]["komut"]=="" && (long)sonra["hud"]["zaferSon"]==son &&
                (long)sonra["hud"]["akce"]==(long)once["hud"]["akce"]+akce &&
                (int)sonra["hud"]["enerji"]==(int)once["hud"]["enerji"]+enerji,"Yükleme ve hak");
            var depo=m.DepoJson();
            var red=m.Gonder(id,talep,an);
            Bekle(!red.Tamam && red.Kod=="daily-limit" && m.DepoJson()==depo,"İkinci talep");
        }
        for(int id=1;id<=2;id++)
        {
            var a=new{name=id==1?"Elara":"Doruk",race=id==1?"sancak":"ocak",cls="warrior"};
            Bekle(m.HesapIslemi("local","char.create",JsonSerializer.Serialize(a),an).Tamam,"Karakter");
            Yap(id,"{\"type\":\"tut.skip\"}");
            var ilk=Pano(id);
            var z=ilk["zafer"];
            Bekle((long)ilk["yenile"]==pazartesi && (string)z["sonuc"]=="Elentha galip" &&
                ((string)z["tarih"]).StartsWith("Örnek savaş") && z["kahramanlar"].AsArray().Count==3 &&
                (string)z["kahramanlar"][0]["ad"]=="1. Kaelen" && (string)z["kahramanlar"][2]["puan"]=="1985" &&
                (string)z["ad"]==(id==1?"Zafer Lütufu":"İntikam Yemini"),"Örnek sonuç ve kahramanlar");
        }
        Al(1,1200,25,pazartesi);
        Al(2,500,15,pazartesi);
        string baslangic=m.DepoJson();
        // Geçici oyuncu katkısını gerçek war.view çağrısıyla haftalık belgeye işle.
        foreach(int puan in new[]{9,3})
        {
            an.Simdi=pazartesi-1;
            var depo=JsonNode.Parse(baslangic);
            for(int id=1;id<=2;id++) depo["players"][id-1]["state"]["pend"]["war"]=id==1?3:puan;
            m.DepoYukle(depo.ToJsonString());
            for(int id=1;id<=2;id++) Yap(id,ToplulukSorgusu.Oku("halkYarisi"));
            Bekle((string)Pano(1)["rows"][0]["komut"]=="","Gün erken açılmadı");
            an.Simdi=pazartesi;
            bool esit=puan==3;
            var ekran=Pano(1);
            var z=ekran["zafer"];
            Bekle((string)z["sonuc"]==(esit?"Berabere":"Kragmir galip") &&
                (string)z["tarih"]=="Son Büyük Sefer · 31.01.2027" &&
                (string)z["sol"]=="Elentha · 3" && (string)z["sag"]=="Kragmir · "+puan &&
                (double)z["oran"]==(esit?.5:.25) && z["kahramanlar"].AsArray().Count==0,"Gerçek belge ve boş liste");
            Bekle((long)ekran["yenile"]==pazartesi+23*saat && (long)z["gun"]==pazartesi+gun &&
                (long)z["lutuf"]==pazartesi+23*saat && (string)z["etki"]=="","Dünden kalan lütuf");
            Al(1,500,15,pazartesi+gun);
            Al(2,esit?500:1200,esit?15:25,pazartesi+gun);
            Bekle(((string)Pano(2)["zafer"]["etki"]).Contains("+%5 XP")==!esit,"Galibiyet etkisi");
            an.Simdi+=23*saat;
            var bitti=Pano(1);
            Bekle((long)bitti["zafer"]["lutuf"]==0 && (long)bitti["yenile"]==pazartesi+gun &&
                (string)bitti["rows"][0]["komut"]=="","Lütuf bitişi hakkı açmaz");
        }
        Console.WriteLine("Zafer Anıtı · iki halk, örnek ve iki sefer sonucu, beraberlik, üç kahraman, TSİ gün ve hafta, altı teslim, kayıt dönüşü, tekrar reddi ve lütuf bitişi geçti.");
    }
}
