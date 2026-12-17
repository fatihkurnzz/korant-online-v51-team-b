using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Threading.Tasks;
using Korant.Motor;

static class AnitTest
{
    static void Bekle(bool dogru,string neden)
    {
        if(!dogru) throw new Exception("Anıt Savaşı · "+neden);
    }

    public static async Task Sina(string kok,Dictionary<string,string> mod)
    {
        using var islem=Process.Start(new ProcessStartInfo("node","unity/tools/MotorTest/anit_ornek.mjs") {
            WorkingDirectory=kok,UseShellExecute=false,RedirectStandardOutput=true,StandardOutputEncoding=Encoding.UTF8
        });
        var veri=await islem.StandardOutput.ReadToEndAsync();
        await islem.WaitForExitAsync();
        Bekle(islem.ExitCode==0,"Node örnekleri");
        var ornekler=JsonNode.Parse(veri).AsArray();
        int sayi=0;
        var sonuclar=new HashSet<(bool,bool)>();
        foreach(var v in ornekler)
        {
            await Dene(mod,v);
            sayi+=v["adimlar"].AsArray().Count;
            if(v["q"]!=null) sonuclar.Add(((bool)v["q"]["win"],(bool)v["q"]["anit"]["monDown"]));
        }
        Bekle(ornekler.Count==15 && sonuclar.Count==4,"İki halk, beş kuşak, yıkılan ve ayakta kalan anıt");
        Console.WriteLine($"Anıt Savaşı · 2 halk, 13 savaş, {sayi} adım, kayıt dönüşü, ödül, seviye ve hak sınırı geçti.");
    }

    static void Adim(AdimSonucu adim,JsonNode beklenen)
    {
        var a=adim.Anit;
        Bekle(adim.OlaylarJson==(string)beklenen["olay"],"Savaş olayları");
        Bekle(a!=null && a.Kimlik==(int)beklenen["mon"] && a.Toplam==(int)beklenen["rounds"] &&
            a.Raunt==Math.Min(a.Toplam,1+(int)beklenen["round"]) &&
            a.Biz==(int)beklenen["pts"]["A"] && a.Rakip==(int)beklenen["pts"]["B"] &&
            a.Hasarimiz==(double)beklenen["dmg"]["A"] && a.Hasarlari==(double)beklenen["dmg"]["B"],"Canlı puan ve hasar");
    }

    static async Task Dene(Dictionary<string,string> mod,JsonNode v)
    {
        const string gir="{\"type\":\"battle.start\",\"mode\":\"anit\"}";
        string yol=Path.Combine(Path.GetTempPath(),"korant-anit-"+Guid.NewGuid().ToString("N"));
        string ilk=(string)v["ilk"], halk=(string)v["race"];
        int seviye=(int)v["lvl"];
        using(var depo=new YerelDepo(yol)) depo.Yaz(ilk);
        var d=await YerelDunya.Ac(yol,mod);
        long e=d.YeniEkran(),an=(long)v["now"];
        uint tohum=(uint)v["n"];
        async Task Ac()
        {
            await d.Kapat();
            d=await YerelDunya.Ac(yol,mod);
            e=d.YeniEkran();
        }
        async Task<DunyaSonucu> Yap(string komut,string ret=null)
        {
            var r=await d.Gonder(e,1,komut,an,++tohum);
            Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret,komut+" · "+r.Kod+" · "+r.Mesaj);
            return r;
        }
        var p=JsonNode.Parse(ilk)["players"][0]["state"];
        async Task<JsonNode> Panel(string ad="anit",string json=null) =>
            JsonNode.Parse(await d.Menu(e,json??p.ToJsonString(),ad,an));
        try
        {
            var sayfa=await Panel();
            var vs=sayfa["vs"];
            var satir=sayfa["rows"];
            Bekle((string)vs["dost"]=="anit_"+halk && (string)vs["kimlik"]=="anit_"+(halk=="ocak"?"sancak":"ocak")
                && (string)vs["ordu"]==(halk=="ocak"?"Kragmir":"Elentha"),"Halk sancakları");
            Bekle((string)satir[1]["hedef"]=="karakter" && (string)satir[2]["hedef"]=="anitKurallar","Kartlar");
            if(seviye==19)
            {
                Bekle((string)satir[0]["komut"]=="" && (string)satir[0]["etiket"]=="Sv. 20 gerekli","Seviye");
                await Yap(gir,"locked");
                return;
            }
            if(seviye==30)
            {
                foreach(string yer in new[]{"yashka","zindan"})
                {
                    var yollar=(await Panel(yer))["rows"].AsArray().Select(x=>(string)x["hedef"]).ToArray();
                    Bekle(yollar.Contains("anit") && yollar.Contains("nobet"),yer);
                }
                Bekle((await Panel("anitKurallar"))["rows"].AsArray().Count==7,"Kurallar");
                Bekle(((string)(await Panel("monument"))["rows"][0]["komut"]).Contains("yemin"),"Haftalık Taş Yemini");
                p["kesif"]=new JsonObject { ["end"]=an+1234 };
                var kilit=await Panel();
                Bekle((long)kilit["yenile"]==an+1234 && (string)kilit["rows"][0]["komut"]=="","Keşif");
                p["kesif"]=null;
                p["nobet"]=new JsonObject { ["start"]=an,["br"]="low" };
                kilit=await Panel();
                Bekle((long)kilit["yenile"]==an+900000 && (string)kilit["rows"][0]["komut"]=="","Nöbet");
            }
            Bekle((int)vs["kalan"]==(seviye==65?1:5) && ((string)vs["hak"]).Contains(((string)v["ref"]).Replace('-','–')),"Kuşak ve hak");
            Bekle((string)satir[0]["komut"]==gir && ((string)satir[0]["uyari"]).Contains("bir hak"),"Onay");
            var basla=await Yap((string)satir[0]["komut"]);
            Bekle((string)(await Panel("anit",basla.DurumJson))["rows"][0]["komut"]=="","İkinci giriş");
            var b=await d.SavasOku(e,1);
            Bekle(b.Kip=="anit" && b.Hiz(3)==1 && b.Gecmis.Count==0,"Savaş ve hız");
            var motor=SavasMotoru.Olustur(mod,b.Kurulum);
            var adimlar=v["adimlar"].AsArray();
            var ilkAdim=motor.Baslat();
            Adim(ilkAdim,adimlar[0]);
            var adim=ilkAdim;
            for(int i=1;i<adimlar.Count;i++)
            {
                var x=adimlar[i];
                string k=(string)x["c"][0];
                int hedef=(int)x["c"][1];
                uint nz=await d.Hamle(e,1,b.Id,i-1,k,hedef,an+=1500,++tohum);
                Bekle(nz==(uint)x["nz"],"Hamle tohumu");
                adim=motor.Ilerle(k,hedef,nz);
                Adim(adim,x);
                if(i==1)
                {
                    await Ac();
                    var geri=await d.SavasOku(e,1);
                    Bekle(geri.Id==b.Id && geri.Gecmis.Count==1 && geri.Kip=="anit","İlk hamleden devam");
                    motor=SavasMotoru.Olustur(mod,geri.Kurulum);
                    Adim(motor.Baslat(),adimlar[0]);
                    var h=geri.Gecmis[0];
                    adim=motor.Ilerle(h.Beceri,h.Hedef,h.Nonce);
                    Adim(adim,x);
                }
            }
            Adim(ilkAdim,adimlar[0]);
            var q=v["q"];
            Bekle(adim.Bitti==((bool)q["win"]?"A":"B") && adim.Anit.Pay==(double)q["anit"]["share"],"Kazanan ve pay");
            string bitir="{\"type\":\"battle.finish\",\"id\":"+b.Id+",\"actions\":[]}";
            an+=6000;
            var r=await Yap(bitir);
            Bekle(JsonNode.DeepEquals(JsonNode.Parse(r.SonucJson),q),"Sonuç ve ödül");
            Bekle(((string)vs["odul"]).Contains(((bool)q["win"]?"Zafer ":"Yenilgi ")+q["akce"]+" Akçe"),"Önizleme tutarı");
            var rapor=JsonNode.Parse(await d.Menu(e,r.DurumJson,"savasOdulu",an,r.SonucJson));
            Bekle(((string)rapor["puan"]).Contains("%"+q["anit"]["share"].ToString().Replace('.',',')) &&
                ((string)rapor["ayrinti"]).Contains((bool)q["anit"]["monDown"]?"yıkıldı":"ayakta") &&
                rapor["satirlar"].AsArray().Count>0,"Sonuç kartı");
            var son=await Panel("anit",r.DurumJson);
            Bekle((int)son["vs"]["kalan"]==(int)vs["kalan"]-1,"Tek hak");
            await Ac();
            await Yap(bitir,"no-battle");
            if(seviye==65)
            {
                Bekle((string)son["rows"][0]["komut"]=="","Son hak");
                await Yap(gir,"daily-limit");
            }
            await d.Kapat();
            using var depo=new YerelDepo(yol);
            Bekle(JsonNode.DeepEquals(JsonNode.Parse(depo.Oku()),JsonNode.Parse((string)v["son"])),"Son kayıt");
        }
        finally { await d.Kapat(); Directory.Delete(yol,true); }
    }
}
