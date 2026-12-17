using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json.Nodes;
using System.Threading.Tasks;
using Korant.Motor;

static class AkinTest
{
    const long Saat=3600000;
    const string Gir="{\"type\":\"battle.start\",\"mode\":\"akin\"}";
    static void Bekle(bool uygun,string ad)
    {
        if(!uygun) throw new Exception("Akın · "+ad);
    }

    public static async Task Sina(string kok,Dictionary<string,string> mod)
    {
        using var islem=Process.Start(new ProcessStartInfo("node","unity/tools/MotorTest/akin_ornek.mjs") {
            WorkingDirectory=kok,UseShellExecute=false,RedirectStandardOutput=true,StandardOutputEncoding=Encoding.UTF8
        });
        string metin=await islem.StandardOutput.ReadToEndAsync();
        await islem.WaitForExitAsync();
        Bekle(islem.ExitCode==0,"Node hazırlığı");
        var ornekler=JsonNode.Parse(metin).AsArray();
        Bekle(ornekler.Count==4,"Örnek sayısı");
        foreach(var v in ornekler)
        {
            if((int)v["seed"]==0) Sinirlar(mod,(string)v["ilk"],(long)v["now"]+1-Saat);
            await Oyna(mod,v);
        }
    }

    static void Sinirlar(Dictionary<string,string> mod,string ilk,long acilis)
    {
        var m=DunyaMotoru.Olustur(mod,ilk);
        var saat=new DunyaOrtami {Simdi=acilis,Tohum=93,Botlar=false};
        var p=JsonNode.Parse(ilk)["players"][0]["state"];
        void Yukle()
        {
            var d=JsonNode.Parse(ilk);
            d["players"][0]["state"]=p.DeepClone();
            m.DepoYukle(d.ToJsonString());
        }
        JsonNode Pano()
        {
            var r=m.Gonder(1,ToplulukSorgusu.Oku("akin"),saat);
            Bekle(r.Tamam,"Etkinlik okuma "+r.Kod);
            return JsonNode.Parse(m.Menu(r.DurumJson,"akin",saat.Simdi,r.SonucJson));
        }
        void Red(string kod)
        {
            var once=JsonNode.Parse(m.OyuncuJson(1));
            var r=m.Gonder(1,Gir,saat);
            var son=JsonNode.Parse(m.OyuncuJson(1));
            Bekle(!r.Tamam && r.Kod==kod && son["battle"]==null &&
                JsonNode.DeepEquals(once["daily"],son["daily"]) && (int)once["energy"]==(int)son["energy"],"Ret "+kod+" / "+r.Kod);
        }
        foreach(string yol in new[]{"takvim","zindan"})
        {
            var menu=JsonNode.Parse(m.Menu(m.OyuncuJson(1),yol,acilis));
            Bekle(menu["rows"].AsArray().Any(x=>(string)x["hedef"]=="akin"),yol);
        }
        p["lvl"]=11;
        Yukle();
        Bekle((string)Pano()["rows"][0]["etiket"]=="Sv. 12 gerekli","Seviye sınırı");
        Red("locked");
        p["lvl"]=12;
        p["kesif"]=new JsonObject{["end"]=acilis+1599};
        Yukle();
        var k=Pano();
        Bekle((long)k["yenile"]==acilis+1599 && (string)k["rows"][0]["komut"]=="","Keşif");
        Red("kesif");
        p["kesif"]=null;
        p["nobet"]=new JsonObject{["br"]="low",["start"]=acilis};
        Yukle();
        k=Pano();
        Bekle((long)k["yenile"]==acilis+900000 && (string)k["rows"][0]["komut"]=="","Nöbet");
        Red("nobet");
        m.DepoYukle(ilk);
        for(int i=0;i<6;i++)
        {
            long an=acilis+i*4*Saat;
            saat.Simdi=an-1;
            var kapali=Pano();
            Bekle((long)kapali["yenile"]==an && (string)kapali["rows"][0]["komut"]=="" &&
                (string)kapali["sayac"]=="Açılışa","Açılış öncesi");
            Red("closed");
            saat.Simdi=an;
            var acik=Pano();
            Bekle((long)acik["yenile"]==an+Saat && (string)acik["rows"][0]["komut"]==Gir &&
                (string)acik["sayac"]=="Kapanışa","Açılış");
            if(i==5) Bekle(((string)acik["rows"][0]["ad"]).Contains("3/3"),"Gün devri");
            saat.Simdi=an+Saat;
            var son=Pano();
            Bekle((string)son["rows"][0]["komut"]=="" && (long)son["yenile"]==an+3*Saat &&
                (string)son["sayac"]=="Yeni sıralamaya","UTC dönemi ve TSİ girişi");
            Red("closed");
        }
        var sifir=JsonNode.Parse(m.Menu(m.OyuncuJson(1),"savasOdulu",saat.Simdi,
            "{\"mode\":\"akin\",\"score\":0,\"turns\":4,\"deaths\":1,\"win\":false}"));
        Bekle((string)sifir["kazanan"]=="B","Sıfır puan");
    }

    static async Task Oyna(Dictionary<string,string> mod,JsonNode v)
    {
        string yol=Path.Combine(Path.GetTempPath(),"korant-akin-"+Guid.NewGuid().ToString("N"));
        using(var depo=new YerelDepo(yol)) depo.Yaz((string)v["ilk"]);
        var d=await YerelDunya.Ac(yol,mod);
        long e=d.YeniEkran(),an=(long)v["now"];
        uint n=(uint)v["n"];
        async Task<DunyaSonucu> Yap(string komut,string ret=null)
        {
            var r=await d.Gonder(e,1,komut,an,++n);
            Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret,komut+" · "+r.Kod+" "+r.Mesaj);
            return r;
        }
        async Task<JsonNode> Menu(string k,DunyaSonucu r) =>
            JsonNode.Parse(await d.Menu(e,r.DurumJson,k,an,r.SonucJson));
        try
        {
            var ac=await Menu("akin",await Yap(ToplulukSorgusu.Oku("akin")));
            var sec=ac["rows"][0];
            Bekle((string)sec["komut"]==Gir && ((string)sec["uyari"]).Contains("1/3") &&
                (string)ac["rows"][1]["hedef"]=="akinSira","Son hak ve onay");
            await Yap((string)sec["komut"]);
            var b=await d.SavasOku(e,1);
            Bekle(b.Kip=="akin" && b.Hiz(3)==3 && b.Gecmis.Count==0,"Başlangıç");
            var motor=SavasMotoru.Olustur(mod,b.Kurulum);
            var r=motor.Baslat();
            var adim=v["adim"].AsArray();
            for(int i=0;i<adim.Count;i++)
            {
                var x=adim[i];
                var beceri=(string)x["c"][0];
                int hedef=(int)x["c"][1];
                uint nz=await d.Hamle(e,1,b.Id,i,beceri,hedef,an+=1500,++n);
                Bekle(nz==(uint)x["nz"],"Hamle tohumu");
                r=motor.Ilerle(beceri,hedef,nz);
                if(i!=adim.Count/2) continue;
                await d.Kapat();
                d=await YerelDunya.Ac(yol,mod);
                e=d.YeniEkran();
                var geri=await d.SavasOku(e,1);
                Bekle(geri.Id==b.Id && geri.Gecmis.Count==i+1,"Yarım savaşın kaydı");
                motor=SavasMotoru.Olustur(mod,geri.Kurulum);
                var son=motor.Baslat();
                foreach(var h in geri.Gecmis) son=motor.Ilerle(h.Beceri,h.Hedef,h.Nonce);
                Bekle(son.OlaylarJson==r.OlaylarJson,"Kayıttan aynı hamleye dönüş");
            }
            Bekle(r.Bitti==(string)v["kazanan"],"Son dalga");
            an+=6000;
            string bitir="{\"type\":\"battle.finish\",\"id\":"+b.Id+",\"actions\":[]}";
            var bitis=await Yap(bitir);
            var q=v["q"];
            Bekle(JsonNode.DeepEquals(JsonNode.Parse(bitis.SonucJson),q),"Kaynak puan, ödül ve rapor");
            var kart=await Menu("savasOdulu",bitis);
            Bekle((string)kart["puan"]=="Akın · "+q["score"]+" puan" &&
                (string)kart["kazanan"]==((bool)q["win"]?"A":"B"),"Etkinlik sonucu");
            if((int)v["seed"]==0) Bekle(r.Bitti=="B" && (bool)q["win"],"Kapanış sonrası puanlı dönüş");
            else Bekle((int)q["score"]>=500,"Taş ve Köz eşiği");
            var sirala=await Yap(ToplulukSorgusu.Oku("akinSira"));
            Bekle(JsonNode.DeepEquals(JsonNode.Parse(sirala.SonucJson),v["liste"]),"Kaynak ilk on");
            var liste=await Menu("akinSira",sirala);
            var ilkOn=liste["rows"].AsArray().Skip(1).ToArray();
            var top=v["liste"]["top"].AsArray();
            Bekle(ilkOn.Length==top.Count && ilkOn.Count(x=>((string)x["ad"]).EndsWith(" · Sen"))==1,"Kişisel sıra");
            for(int i=0;i<top.Count;i++) Bekle(((string)ilkOn[i]["ad"]).StartsWith((i+1)+". "+top[i]["name"]+" · "),"İsim sırası");
            var pano=await Menu("akin",sirala);
            Bekle((string)pano["rows"][0]["etiket"]=="Hak bitti" &&
                ((string)pano["rows"][1]["ad"]).Contains(q["score"]+" puan"),"Kişisel rekor ve hak");
            await Yap(bitir,"no-battle");
            if((bool)v["liste"]["open"]) await Yap(Gir,"daily-limit");
            await d.Kapat();
            using var depo=new YerelDepo(yol);
            Bekle(JsonNode.DeepEquals(JsonNode.Parse(depo.Oku()),JsonNode.Parse((string)v["son"])),"Son kayıt");
            Console.WriteLine($"Akın · {v["race"]} · {adim.Count} hamle · {q["score"]} puan · ilk on, kayıt dönüşü ve tek ödeme geçti.");
        }
        finally { await d.Kapat(); Directory.Delete(yol,true); }
    }
}
