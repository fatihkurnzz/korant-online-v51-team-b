using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class DiyarTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Diyar · "+neden);
    }
    static void Yerlesim()
    {
        var pin=new[]{(1412,690),(1837,431),(931,993),(656,424)};
        foreach(var (w,h) in new[]{(500,300),(568,320),(667,375),(800,384),(780,330),(960,723),(2200,990)})
        {
            var d=new DiyarDuzeni(w,h);
            Bekle(d.Sigiyor && d.Hedef>=44 && d.Satir>=44 && Math.Abs(d.HaritaEn*3-d.HaritaBoy*4)<.01f,"Yatay ekran "+w);
            Bekle(d.Sol+d.HaritaEn<d.Sutun && d.SatirAlt(0)+d.Satir<h-d.Baslik,"Sütun ve başlık");
            for(int i=0;i<4;i++)
            {
                var (x,y)=d.Merkez(i+1);
                float r=d.Hedef/2;
                Bekle(Math.Abs((x-d.Sol)*2336/d.HaritaEn-pin[i].Item1)<.01 &&
                      Math.Abs((1-(y-d.Alt)/d.HaritaBoy)*1752-pin[i].Item2)<.01,"Kaynak işareti "+i);
                Bekle(x-r>=d.Sol && x+r<=d.Sol+d.HaritaEn && y-r>=d.Alt && y+r<=d.Alt+d.HaritaBoy,"Harita sınırı");
                Bekle(d.SatirAlt(i)>d.SatirAlt(i+1)+d.Satir,"Satır çakışması");
                for(int j=0;j<i;j++)
                {
                    var (a,b)=d.Merkez(j+1);
                    Bekle(Math.Max(Math.Abs(x-a),Math.Abs(y-b))>=d.Hedef+2,"İşaret çakışması");
                }
            }
        }
        Bekle(!new DiyarDuzeni(480,260).Sigiyor && !new DiyarDuzeni(360,360).Sigiyor,"Dar ekranda liste");
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        Yerlesim();
        var m=DunyaMotoru.Olustur(mod);
        var an=new DunyaOrtami{Simdi=1800000000000,Tohum=345,Botlar=false};
        string[] halk={"sancak","ocak"};
        JsonNode Oku(int id)
        {
            var r=m.Gonder(id,ToplulukSorgusu.Oku("diyarHarita"),an);
            Bekle(r.Tamam,"realm.map "+r.Kod);
            return JsonNode.Parse(r.SonucJson);
        }
        JsonNode Menu(JsonNode p,string k,string ek="{}")=>JsonNode.Parse(m.Menu(p.ToJsonString(),k,an.Simdi,ek));
        JsonNode Harita(JsonNode p,JsonNode v,int t)=>Menu(p,"diyarHarita",JsonSerializer.Serialize(new{harita=v.ToJsonString(),kademe=t}));
        bool Var(JsonNode menu,string ad)=>menu["rows"].AsArray().Any(x=>((string)x["ad"]).Contains(ad));
        foreach(var k in new[]{"diyarHarita","diyarDurum","diyarNufus"})
            Bekle((string)JsonNode.Parse(ToplulukSorgusu.Oku(k))["type"]=="realm.map",k);
        long son=0;
        for(int i=0;i<2;i++)
        {
            var r=m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name=i==0?"Elara":"Doruk",race=halk[i],cls="warrior"}),an);
            Bekle(r.Tamam && m.Gonder(i+1,"{\"type\":\"tut.skip\"}",an).Tamam,"Yeni karakter");
            var once=JsonNode.Parse(m.OyuncuJson(i+1));
            var v=Oku(i+1);
            son=(long)v["endsAt"];
            var p=JsonNode.Parse(m.OyuncuJson(i+1));
            Bekle(p["battle"]==null && (int)p["energy"]==(int)once["energy"],"Harita enerji harcamaz");
            Bekle(Menu(p,"sefer")["rows"].AsArray().Any(a=>(string)a["hedef"]=="diyarHarita"),"Seferden ulaşım");
            void Karsilastir(int secim,int etkin,int acik)
            {
                var a=Harita(p,v,secim);
                var normal=Menu(p,"bolge:"+etkin)["rows"];
                var b=a["bolgeler"].AsArray();
                var satir=a["rows"].AsArray();
                Bekle(b.Count==4 && satir.Count==6 && (long)a["yenile"]==son &&
                    (string)satir[4]["hedef"]=="diyarDurum" && (string)satir[5]["hedef"]=="diyarNufus","Panel");
                for(int j=0;j<4;j++)
                {
                    string yol=j<acik?"asama:"+etkin+":"+(j+1):"";
                    Bekle((int)b[j]["id"]==j+1 && (string)b[j]["hedef"]==yol &&
                        (string)satir[j]["hedef"]==yol && (string)normal[j]["hedef"]==yol,"Bölge "+j+" kademe "+secim);
                }
            }
            Karsilastir(2,0,1);
            Karsilastir(-1,0,1);
            p["lvl"]=65;
            for(int t=0;t<3;t++)
            {
                var y=t==0?p["stages"]:p["tstages"][t.ToString()];
                for(int z=1;z<=4;z++)
                {
                    Karsilastir(t,t,z);
                    y[z+"-25"]=1;
                }
            }
            p["lvl"]=64;
            Karsilastir(2,0,4);
            p["p35TierLegacy"][1]=true;
            Karsilastir(2,2,4);
            var n=Menu(p,"diyarNufus",v.ToJsonString());
            Bekle(Var(n,"Kayıtlı oyuncular") && (long)n["yenile"]==an.Simdi+600000,"Nüfus sayacı");
            // Görünüm örneği. Güncel nüfus ile karakterdeki son etkin bonus ayrıdır.
            v["nufus"]["minor"]=halk[i];
            v["nufus"]["closed"]=halk[1-i];
            v["nufus"]["by"]="act";
            p["nufus"]["minor"]=null;
            n=Menu(p,"diyarNufus",v.ToJsonString());
            Bekle(Var(n,"Etkin oyuncular") && Var(n,"dolu") && Var(n,"etkin değil"),"Nüfus görünümü");
            p["nufus"]["minor"]=halk[i];
            Bekle(Var(Menu(p,"diyarNufus",v.ToJsonString()),"Bereket etkin."),"Karakterin etkin bonusu");
        }
        // İki geçici kayıtta kazanılmış gibi yalnız bekleyen puan ve galibiyet sayısını hazırla.
        var depo=JsonNode.Parse(m.DepoJson());
        for(int i=0;i<2;i++)
        {
            var t=depo["players"][i]["state"]["terr"];
            t["wins"]=3;
            t["pend"][i]=8;
        }
        m.DepoYukle(depo.ToJsonString());
        for(int i=0;i<2;i++)
        {
            var v=Oku(i+1);
            var z=v["zones"][i];
            Bekle((bool)v["mine"]["active"] && (int)v["act"][halk[i]]==1 &&
                  (int)z["pts"][halk[i]]==8 && (int)z["score"][halk[i]]==1600,"Haftalık puan");
        }
        m=DunyaMotoru.Olustur(mod,m.DepoJson());
        an.Simdi=son-1;
        var eski=Oku(1);
        Bekle(eski["zones"].AsArray().All(z=>z["owner"]==null) && (int)eski["zones"][0]["pts"]["sancak"]==8,"Yüklemede tek sayım");
        an.Simdi=son;
        for(int i=0;i<2;i++)
        {
            var v=Oku(i+1);
            var p=JsonNode.Parse(m.OyuncuJson(i+1));
            var b=Harita(p,v,0)["bolgeler"];
            Bekle((string)b[i]["sahip"]==halk[i] && (string)b[2]["sahip"]=="" &&
                  ((string)b[i]["bonus"]).Contains(i==0?"Akçe":"Eşya") && (int)v["mine"]["wins"]==0,"Yeni hafta");
            var durum=Menu(p,"diyarDurum",v.ToJsonString());
            Bekle(Var(durum,"Sende etkin") && Var(durum,"1600") && Var(durum,"Eşitlik"),"Haftalık görünüm");
        }
        an.Simdi=(long)Oku(1)["endsAt"];
        var yeni=Oku(1);
        Bekle((string)yeni["zones"][0]["owner"]=="sancak" && (string)yeni["zones"][1]["owner"]=="ocak","Eşitlik");
        Console.WriteLine("Diyar OK · 7 yatay alan, dar liste, iki halk, üç kademe, 4 bölge, nüfus ve Bereket, puan, kayıt dönüşü, hafta ve eşitlik");
    }
}
