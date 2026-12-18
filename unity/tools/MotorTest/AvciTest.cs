using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json.Nodes;
using Korant.Motor;

static class AvciTest
{
    static void Bekle(bool dogru,string neden)
    {
        if(!dogru) throw new Exception("Avcı Seferi · "+neden);
    }

    public static void Sina(string kok,Dictionary<string,string> mod)
    {
        using var islem=Process.Start(new ProcessStartInfo("node","unity/tools/MotorTest/avci_ornek.mjs") {
            WorkingDirectory=kok,UseShellExecute=false,RedirectStandardOutput=true,StandardOutputEncoding=Encoding.UTF8
        });
        string metin=islem.StandardOutput.ReadToEnd();
        islem.WaitForExit();
        Bekle(islem.ExitCode==0,"Örnekler");
        var ornekler=JsonNode.Parse(metin).AsArray();
        Bekle(ornekler.Count==18,"İki halk, sekiz rota ve eski planlar");
        var m=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami();
        int adet=0,oynanan=0;
        foreach(var v in ornekler)
        {
            var kod=(string)v["kod"];
            m.DepoYukle((string)v["ilk"]);
            saat.Simdi=(long)v["now"];
            saat.Tohum=(uint)v["n"];
            string p=m.OyuncuJson(1);
            JsonNode Panel(string yol,string ek="{}")=>JsonNode.Parse(m.Menu(p,yol,saat.Simdi,ek));
            if(kod=="000")
            {
                Bekle(Panel("zindan")["rows"].AsArray().Any(x=>(string)x["hedef"]=="avci:000"),"Giriş");
                foreach(string gecersiz in new[]{"avci:1","avci:002","avci:000:x","avci:abc"})
                    Bekle(Panel(gecersiz)["rows"].AsArray().Count==0,"Geçersiz rota "+gecersiz);
                var dusuk=JsonNode.Parse(p);
                dusuk["lvl"]=24;
                Bekle(JsonNode.Parse(m.Menu(dusuk.ToJsonString(),"avci:000",saat.Simdi))["rows"].AsArray().Count==0,"Seviye kilidi");
                var kayip=Panel("savasOdulu","{\"mode\":\"well\",\"cleared\":0}");
                Bekle((string)kayip["kazanan"]=="B" && !(bool)kayip["kismi"],"Boş dönüş");
            }
            var menu=Panel("avci:"+kod);
            bool ek=kod.EndsWith("1") && (int)v["bonus"]==1;
            const string bonusMetni="10/10 bitirince +1 Usta Bileği Taşı";
            Bekle(((string)menu["avci"]["bilgi"]).Contains(bonusMetni)==ek &&
                menu["rows"][0].ToJsonString().Contains("10/10 bitirince")==ek,"Tam bitiriş bilgisi");
            var izler=menu["avci"]["izler"].AsArray();
            Bekle(izler.Count==6 && izler.Count(x=>(bool)x["secili"])==3,"İz sayısı");
            Bekle(((string)menu["avci"]["bilgi"]).Contains("zırh delme")==kod.EndsWith("1"),"Derin av");
            for(int n=0;n<6;n++)
            {
                var hedef=kod.ToCharArray();
                hedef[n/2]=(char)('0'+n%2);
                Bekle((string)izler[n]["hedef"]=="avci:"+new string(hedef) &&
                    (bool)izler[n]["secili"]==(hedef[n/2]==kod[n/2]) &&
                    !string.IsNullOrEmpty((string)izler[n]["kimlik"]),"Tek aşama değişimi");
            }
            var detay=Panel((string)menu["rows"][1]["hedef"]);
            Bekle(detay.ToJsonString().Contains("10/10 bitirince")==ek,"Ayrıntıda ek ödül");
            Bekle(detay["rows"].AsArray().Count>=9 && !detay.ToJsonString().Contains("undefined"),"Ayrıntılar");
            Bekle(p==m.OyuncuJson(1),"Önizleme hak tüketti");
            DunyaSonucu Yap(string komut,string ret=null)
            {
                saat.Tohum++;
                var x=m.Gonder(1,komut,saat);
                Bekle(ret==null?x.Tamam:!x.Tamam&&x.Kod==ret,komut+" · "+x.Kod);
                return x;
            }
            var basla=(string)menu["rows"][0]["komut"];
            if(v["eski"]!=null)
            {
                saat.Tohum++;
                m=DunyaMotoru.Olustur(mod,(string)v["eski"]);
            }
            else Yap(basla);
            var b=m.SavasOku(1);
            Bekle(b.Kip=="well" && b.Kurulum==(string)v["kurulum"],"Dalga kurulumu "+kod);
            if(v["q"]==null) continue;
            var motor=SavasMotoru.Olustur(mod,b.Kurulum);
            var r=motor.Baslat();
            int i=0;
            foreach(var adim in v["adim"].AsArray())
            {
                string k=(string)adim["c"][0];
                int h=(int)adim["c"][1];
                saat.Simdi+=1500;
                var a=Yap(m.Hamle(b.Id,i++,k,h));
                uint nz=m.Nonce(a.SonucJson);
                Bekle(nz==(uint)adim["nz"],"Tohum");
                r=motor.Ilerle(k,h,nz);
                if(i==1)
                {
                    m=DunyaMotoru.Olustur(mod,m.DepoJson());
                    var devam=m.SavasOku(1);
                    var ilk=devam.Gecmis.Single();
                    motor=SavasMotoru.Olustur(mod,devam.Kurulum);
                    motor.Baslat();
                    Bekle(motor.Ilerle(ilk.Beceri,ilk.Hedef,ilk.Nonce).OlaylarJson==r.OlaylarJson,"İlk hamleden dönüş");
                }
            }
            adet+=i;
            oynanan++;
            saat.Simdi+=6000;
            string bitir="{\"type\":\"battle.finish\",\"id\":"+b.Id+",\"actions\":[]}";
            var son=Yap(bitir);
            Bekle(JsonNode.DeepEquals(JsonNode.Parse(son.SonucJson),v["q"]) &&
                JsonNode.DeepEquals(JsonNode.Parse(m.DepoJson()),JsonNode.Parse((string)v["son"])),"Sonuç ve kayıt");
            p=son.DurumJson;
            var kart=Panel("savasOdulu",son.SonucJson);
            Bekle((bool)kart["kismi"]==((string)v["tur"]=="kismi") &&
                (string)kart["kazanan"]==r.Bitti && ((string)kart["puan"]).Contains(v["q"]["cleared"]+"/10"),"Sonuç kartı");
            Bekle((string)Panel("avci:"+kod)["rows"][0]["komut"]=="","Son hak");
            var odemeSonrasi=m.OyuncuJson(1);
            m=DunyaMotoru.Olustur(mod,m.DepoJson());
            Yap(bitir,"no-battle");
            Bekle(odemeSonrasi==m.OyuncuJson(1),"Yeniden açınca ikinci ödeme");
            Yap(basla,"daily-limit");
        }
        Bekle(oynanan==6,"Savaş sayısı");
        Console.WriteLine($"Avcı Seferi · iki halk, 16 güncel ve 2 eski kurulum, 6 savaş, {adet} hamle, rota seçimi, kayıt ve tek ödeme geçti.");
    }
}
