using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class HavaTest
{
    static void Bekle(bool dogru,string ad)
    {
        if(!dogru) throw new Exception("Hava · "+ad);
    }

    public static void Sina(string kok,Dictionary<string,string> mod)
    {
        using var kaynak=Process.Start(new ProcessStartInfo("node"){
            WorkingDirectory=kok,RedirectStandardOutput=true,UseShellExecute=false,
            ArgumentList={"--input-type=module","-e",@"
                import {forecast,clockOf,weatherAt,WEATHER} from './oyun-son/shared/realm.js';
                import {dayKey} from './oyun-son/shared/content.js';
                const ornek=[];
                for(let i=0;i<12;i++) for(const fark of [-1,0]){
                    const t=1799982000000+i*21600000+fark;
                    const dilimler=forecast(t).map(d=>({...d,...WEATHER[d.k],
                      bugun:dayKey(t)===dayKey(d.from),aralik:clockOf(d.from)+'–'+clockOf(d.to)}));
                    ornek.push({t,saat:clockOf(t),hava:weatherAt(t),dilimler});
                }
                console.log(JSON.stringify(ornek));"}
        });
        var veri=kaynak.StandardOutput.ReadToEnd();
        kaynak.WaitForExit();
        Bekle(kaynak.ExitCode==0,"Web takvimi");
        var ornek=JsonNode.Parse(veri).AsArray();
        Bekle(ornek.Count==24 && ornek.Select(x=>(string)x["hava"]).Distinct().Count()==4,"Dört hava");
        foreach(string halk in new[]{"sancak","ocak"}) Dene(mod,ornek,halk);
    }

    static void Dene(Dictionary<string,string> mod,JsonArray ornek,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var an=new DunyaOrtami{Simdi=1799981999999,Tohum=51,Botlar=false};
        Bekle(m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name="Elara",race=halk,cls="warrior"}),an).Tamam,"Oluşturma");
        JsonNode Menu(string k)=>JsonNode.Parse(m.Menu(m.OyuncuJson(1),k,an.Simdi));
        Bekle(Menu("hud")["hud"]["hava"]==null,"Öğreticide başlık");
        Bekle(m.Gonder(1,"{\"type\":\"tut.skip\"}",an).Tamam,"Öğretici");
        var once=m.DepoJson();
        foreach(var x in ornek)
        {
            an.Simdi=(long)x["t"];
            var liste=x["dilimler"].AsArray();
            var ilk=liste[0];
            long son=(long)ilk["to"];
            var simdi=Menu("hava");
            var takvim=Menu("havaTakvim");
            var satir=simdi["rows"].AsArray();
            var gunler=takvim["rows"].AsArray();
            var hud=Menu("hud")["hud"]["hava"].AsArray();
            Bekle((string)x["saat"]==DonemSaati.OyunSaati(an.Simdi) && son>an.Simdi &&
                (long)simdi["yenile"]==son && (long)takvim["yenile"]==son && (long)Menu("anvil")["yenile"]==son,
                "Saat ve örs sınırı "+an.Simdi);
            Bekle(((string)Menu("mine")["rows"][0]["ad"]).Contains((string)ilk["name"]),"Maden");
            Bekle(gunler.Count==liste.Count && hud.Count==liste.Count && satir.Count==4 &&
                (string)satir[0]["hedef"]=="havaTakvim" && ((string)satir[0]["ad"]).Contains((string)ilk["name"]) &&
                ((string)satir[3]["ad"]).Contains((string)liste[1]["name"]) &&
                ((string)satir[3]["ad"]).Contains((string)liste[1]["aralik"]),"Şimdi ve sonraki");
            bool acik=(string)x["hava"]=="clear";
            Bekle((string)satir[1]["ad"]==(acik?"Ek kazanç yok.":"Kazanç · "+ilk["bonus"]) &&
                (string)satir[2]["ad"]==(acik?"Kayıp yok.":"Bedel · "+ilk["cost"]),"Kazanç ve bedel");
            Bekle(satir.Concat(gunler).All(s=>(string)s["komut"]=="") && gunler.All(s=>(string)s["hedef"]==""),"Salt okuma");
            for(int i=0;i<liste.Count;i++)
            {
                var d=liste[i];
                string ad=(string)gunler[i]["ad"];
                Bekle((long)hud[i]["ilk"]==(long)d["from"] && (long)hud[i]["son"]==(long)d["to"] &&
                    (string)hud[i]["ad"]==(string)d["name"] && ad.Contains((string)d["name"]) &&
                    ad.StartsWith(i==0?"Şimdi":(bool)d["bugun"]?"Bugün":"Yarın") && ad.Contains((string)d["aralik"]) &&
                    ad.Contains((string)d["k"]=="clear"?"Etkisi yok":(string)d["short"]),"Dilim "+i);
            }
        }
        Bekle(m.DepoJson()==once,"Kayıt değişti");
        Console.WriteLine("Hava · "+halk+" · dört hava, 12 sınırın iki yanı, TSİ, tüm tahminler, örs, maden ve kayıt geçti.");
    }
}
