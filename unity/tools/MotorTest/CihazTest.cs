using System;
using System.Linq;
using System.Collections.Generic;
using System.Text.Json.Nodes;
using Korant.Motor;

static class CihazTest
{
    static void Bekle(bool ok,string ad)
    {
        if(!ok) throw new Exception("Cihaz planı · "+ad);
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        var m=DunyaMotoru.Olustur(mod);
        var an=new DunyaOrtami{Simdi=1800000000000,Tohum=51};
        foreach(string ad in new[]{"Elara","Işıkhan"})
        {
            string halk=ad=="Elara"?"sancak":"ocak";
            var sonuc=m.HesapIslemi("local","char.create","{\"name\":\""+ad+"\",\"race\":\""+halk+"\",\"gender\":\"f\",\"cls\":\"mage\"}",an);
            Bekle(sonuc.Tamam,"Karakter oluşturma");
            an.Simdi+=60000;
        }
        JsonArray Satir(int id,string ek)=>JsonNode.Parse(m.Menu(m.OyuncuJson(id),"cihazBildirim",an.Simdi,ek))["rows"].AsArray();
        string Plan(string p,long t,int tz)=>m.Menu(p,"cihazPlan",t,"{\"tz\":"+tz+"}");
        void Degistir(int id,string k,bool ac)
        {
            var sonuc=m.Gonder(id,"{\"type\":\"notif.set\",\"cat\":\""+k+"\",\"on\":"+(ac?"true":"false")+"}",an);
            Bekle(sonuc.Tamam,k+" ayarı "+sonuc.Kod);
            an.Simdi+=6000;
        }
        const string etkin="{\"android\":true,\"izin\":true,\"etkin\":true}";
        int kapsam=0;
        foreach(int id in new[]{1,2})
        {
            Bekle(m.Gonder(id,"{\"type\":\"tut.skip\"}",an).Tamam,"Öğretici");
            Bekle(Plan(m.OyuncuJson(id),an.Simdi,180)=="","İlk kullanım kapalı");
            Bekle((string)Satir(id,"{}")[0]["hedef"]=="","Android dışı");
            Bekle((string)Satir(id,etkin)[0]["hedef"]=="cihazAc","Açma işlemi");
            Degistir(id,"device",true);
            Bekle((string)Satir(id,etkin)[0]["hedef"]=="cihazKapat","Kapatma işlemi");
            Bekle((string)Satir(id,"{\"android\":true,\"izin\":true}")[0]["hedef"]=="cihazAc","Aktarım otomatik açtı");
            var izinsiz=Satir(id,"{\"android\":true,\"etkin\":true}");
            Bekle((string)izinsiz[0]["etiket"]=="İzin ver" && (string)izinsiz[1]["hedef"]=="cihazKapat","İzni geri alma");
            var ilk=m.DepoJson();
            var p=JsonNode.Parse(m.OyuncuJson(id));
            p["lvl"]=65;
            p["energy"]=119;
            p["mine"]=new JsonObject{["at"]=0};
            var gorulen=new HashSet<int>();
            const long gun=86400000;
            foreach(int tz in new[]{-720,-210,0,180,345,840})
            {
                long t=an.Simdi/gun*gun+23*3600000-tz*60000L;
                p["energyAt"]=t-205714+5001;
                p["kesif"]=new JsonObject{["end"]=t+5000};
                JsonNode Oku()=>JsonNode.Parse(Plan(p.ToJsonString(),t,tz));
                var sonuc=Oku();
                var liste=sonuc["liste"].AsArray();
                Bekle((bool)sonuc["sessiz"] && (long)liste.Single(x=>(int)x["id"]==7101)["at"]==t+9*3600000,"23–08 erteleme");
                Bekle(!liste.Any(x=>(int)x["id"] is 7108 or 7109 or 7110),"Beş saniye ve etkinlik tercihi");
                p["kesif"]["end"]=t+5002;
                p["upkeep"]=new JsonObject{["t"]=0,["until"]=t+5003};
                p["mine"]["at"]=t;
                var satir=Oku()["liste"].AsArray();
                Bekle(satir.GroupBy(x=>((long)x["at"]+tz*60000L)/gun).All(g=>g.Count()<=4),"Günlük tavan");
                Bekle((long)satir.Single(x=>(int)x["id"]==7108)["at"]==t+9*3600000+60000,"Dakika aralığı");
                p["upkeep"]=null;
                p["mine"]["at"]=0;
            }
            Bekle(m.DepoJson()==ilk,"Plan kayda yazdı");
            var secim=Satir(id,etkin);
            foreach(string kat in new[]{"quiet","event"})
            {
                var sat=secim.Single(s=>((string)s["komut"]).Contains("\"cat\":\""+kat+"\""));
                Bekle(m.Gonder(id,(string)sat["komut"],an).Tamam,"Menü "+kat);
                an.Simdi+=6000;
            }
            m=DunyaMotoru.Olustur(mod,m.DepoJson());
            p["notif"]=JsonNode.Parse(m.OyuncuJson(id))["notif"].DeepClone();
            for(int i=0;i<35;i++)
            {
                long t=an.Simdi+i*gun;
                p["energyAt"]=t;
                p["mine"]["at"]=t;
                p["kesif"]=new JsonObject{["end"]=t+8000};
                p["upkeep"]=new JsonObject{["t"]=0,["until"]=t+7000};
                var plan=JsonNode.Parse(Plan(p.ToJsonString(),t,180));
                Bekle(!(bool)plan["sessiz"],"Tercih kalıcı");
                foreach(var n in plan["liste"].AsArray())
                {
                    gorulen.Add((int)n["id"]);
                    Bekle((long)n["at"]>t+5000 && !string.IsNullOrWhiteSpace((string)n["title"]) &&
                        !string.IsNullOrWhiteSpace((string)n["body"]) && n.AsObject().Count==4,"Bildirim içeriği");
                }
            }
            var beklenen=new HashSet<int>{7101,7102,7104,7105,7108,7109,7110};
            if(p["f01"]==null) beklenen.Add(7107); // V7’de Bakım hizmeti kapalı.
            Bekle(gorulen.SetEquals(beklenen),"Beklenmeyen yollar "+string.Join(",",gorulen));
            kapsam=gorulen.Count;
            Degistir(id,"energy",false);
            p["notif"]=JsonNode.Parse(m.OyuncuJson(id))["notif"].DeepClone();
            Bekle(!JsonNode.Parse(Plan(p.ToJsonString(),an.Simdi,180))["liste"].AsArray().Any(x=>(int)x["id"]==7101),"Kategori sessiz");
            Degistir(id,"device",false);
            Bekle(Plan(m.OyuncuJson(id),an.Simdi,180)=="","Kapalı plan");
        }
        Console.WriteLine($"Cihaz planı · iki halk, {kapsam} yol, 6 saat dilimi, sınır, günlük tavan, kapatma ve izin durumları geçti.");
    }
}
