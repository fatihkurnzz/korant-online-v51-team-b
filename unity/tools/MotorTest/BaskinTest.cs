using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json.Nodes;
using System.Threading.Tasks;
using Korant.Motor;

static class BaskinTest
{
    static void Bekle(bool uygun,string ad)
    {
        if(!uygun) throw new Exception("Dünya Baskını · "+ad);
    }

    public static async Task Sina(string kok,Dictionary<string,string> mod)
    {
        using var islem=Process.Start(new ProcessStartInfo("node","unity/tools/MotorTest/baskin_ornek.mjs") {
            WorkingDirectory=kok,UseShellExecute=false,RedirectStandardOutput=true,StandardOutputEncoding=Encoding.UTF8
        });
        string metin=await islem.StandardOutput.ReadToEndAsync();
        await islem.WaitForExitAsync();
        Bekle(islem.ExitCode==0,"Node örneği");
        var v=JsonNode.Parse(metin);
        string ilk=(string)v["ilk"];
        long basla=(long)v["W"]["start"],bitis=(long)v["W"]["end"];
        Sinirlar(mod,ilk,basla);
        string yol=Path.Combine(Path.GetTempPath(),"korant-baskin-"+Guid.NewGuid().ToString("N"));
        using(var depo=new YerelDepo(yol)) depo.Yaz(ilk);
        var d=await YerelDunya.Ac(yol,mod);
        long e=d.YeniEkran();
        async Task Ac()
        {
            await d.Kapat();
            d=await YerelDunya.Ac(yol,mod);
            e=d.YeniEkran();
        }
        string gir=null,al=null;
        int odul=0,sonuc=0;
        SavasMotoru motor=null;
        AdimSonucu hamle=null;
        try
        {
            foreach(var a in v["adim"].AsArray())
            {
                var komut=a["komut"];
                int pid=(int)a["pid"];
                long an=(long)a["now"];
                uint n=(uint)a["n"];
                string tur=(string)komut["type"],ret=(string)a["ret"];
                if(tur=="battle.act")
                {
                    int i=(int)komut["i"],hedef=(int)komut["c"][1];
                    string beceri=(string)komut["c"][0];
                    uint nz=await d.Hamle(e,pid,(int)komut["id"],i,beceri,hedef,an,n);
                    Bekle(nz==(uint)a["nz"],"Hamle tohumu");
                    hamle=motor.Ilerle(beceri,hedef,nz);
                    if(i==0)
                    {
                        await Ac();
                        var b=await d.SavasOku(e,pid);
                        Bekle(b.Kip=="baskin" && b.Gecmis.Count==1,"Yarım baskına dönüş");
                        motor=SavasMotoru.Olustur(mod,b.Kurulum);
                        motor.Baslat();
                        var h=b.Gecmis[0];
                        Bekle(motor.Ilerle(h.Beceri,h.Hedef,h.Nonce).OlaylarJson==hamle.OlaylarJson,"Hamle eşliği");
                    }
                    continue;
                }
                string json=komut.ToJsonString();
                if(tur=="battle.start" && ret==null) Bekle(gir==json,"Açılan baskın komutu");
                if(tur=="mail.claim" && ret==null) Bekle(JsonNode.DeepEquals(JsonNode.Parse(al),komut),"Ödül mektubu");
                var r=await d.Gonder(e,pid,json,an,n);
                if(ret!=null) { Bekle(!r.Tamam && r.Kod==ret,tur+" · "+r.Kod+" / "+ret); continue; }
                Bekle(r.Tamam,tur+" "+r.Kod+" "+r.Mesaj);
                var q=a["sonuc"];
                if(q!=null) Bekle(JsonNode.DeepEquals(q,JsonNode.Parse(r.SonucJson)),tur+" · kaynak sonucu "+pid);
                async Task<JsonNode> Panel(string k)=>JsonNode.Parse(await d.Menu(e,r.DurumJson,k,an,r.SonucJson));
                if(tur=="baskin.view")
                {
                    foreach(string k in new[]{"baskin","baskinSira","baskinOdul"})
                        Bekle(ToplulukSorgusu.Oku(k)==json,"Sorgu "+k);
                    var ekran=await Panel("baskin");
                    var x=ekran["rows"];
                    gir=(string)x[0]["komut"];
                    Bekle((string)ekran["vs"]["kimlik"]=="karaduman" && (string)x[1]["hedef"]=="karakter" &&
                        (string)x[2]["hedef"]=="baskinSira" && (string)x[3]["hedef"]=="baskinOdul","Karaduman ve yollar");
                    Bekle(((string)ekran["vs"]["odul"]).Contains(q["total"]+" / "+q["target"]),"Ortak hasar");
                    if(an<bitis)
                    {
                        Bekle((long)ekran["yenile"]==(an<basla+86400000?basla+86400000:bitis),"Gün ve hafta devri");
                        Bekle((gir!="")==((int)q["used"]<3),"Günlük giriş");
                    }
                    else Bekle(gir=="" && (long)ekran["yenile"]==(long)q["start"],"Kapanış");
                    var sira=(await Panel("baskinSira"))["rows"].AsArray();
                    Bekle(sira.Count==4+q["top"].AsArray().Count && ((string)sira[1]["ad"]).Contains("Elentha") &&
                        ((string)sira[2]["ad"]).Contains("Kragmir"),"İki halk");
                    if(q["me"]!=null) Bekle(((string)sira[3]["ad"]).Contains(q["me"]["dmg"]+" hasar"),"Kişisel katkı");
                    var baraj=(await Panel("baskinOdul"))["rows"].AsArray();
                    Bekle((string)baraj[0]["hedef"]=="posta" && baraj.Count(t=>(string)t["etiket"]=="Açıldı")==(int)q["tier"],"Ödüller");
                }
                if(tur=="battle.start")
                {
                    var b=await d.SavasOku(e,pid);
                    motor=SavasMotoru.Olustur(mod,b.Kurulum);
                    hamle=motor.Baslat();
                }
                if(tur=="battle.finish")
                {
                    Bekle(hamle.Bitti!=null && await d.SavasOku(e,pid)==null,"Kapanan savaş");
                    var kart=await Panel("savasOdulu");
                    Bekle((string)kart["puan"]=="Katkın "+q["raid"]["d"]+" hasar","Hasar kartı");
                    var detay=(await Panel("baskinSonuc"))["rows"].AsArray();
                    Bekle(detay.Count==6 && ((string)detay[4]["ad"]).StartsWith("Köz payı +") &&
                        !detay.ToJsonString().Contains("undefined") && !detay.ToJsonString().Contains("NaN"),"Köz hesabı");
                    Bekle(((string)detay[1]["ad"]).Contains("Yeni baraj")==((int)q["raid"]["tier"]>(int)q["raid"]["was"]),"Yeni baraj");
                    sonuc++;
                }
                if(tur=="ping" && an==bitis) await Ac();
                if(tur=="mail.list")
                {
                    var satir=(await Panel("posta"))["rows"].AsArray().SingleOrDefault(x=>((string)x["ad"]).Contains("Dünya Baskını"));
                    al=(string)satir?["komut"];
                }
                if(tur=="mail.claim") odul++;
            }
            Bekle(sonuc==2 && odul==2,"Her iki halk için tek ödeme");
            await d.Kapat();
            using var oku=new YerelDepo(yol);
            Bekle(JsonNode.DeepEquals(JsonNode.Parse(oku.Oku()),JsonNode.Parse((string)v["son"])),"Hafta sonu kaydı");
            Console.WriteLine($"Dünya Baskını · iki halk, {v["adim"].AsArray().Count} işlem, kayıt dönüşü, Köz, ortak hasar, haftalık iki posta ve tek teslim geçti.");
        }
        finally { await d.Kapat(); Directory.Delete(yol,true); }
    }

    static void Sinirlar(Dictionary<string,string> mod,string ilk,long an)
    {
        var m=DunyaMotoru.Olustur(mod,ilk);
        var saat=new DunyaOrtami {Simdi=an-1,Tohum=72};
        var k=ToplulukSorgusu.Oku("baskin");
        var r=m.Gonder(1,k,saat);
        var menu=JsonNode.Parse(m.Menu(r.DurumJson,"baskin",saat.Simdi,r.SonucJson));
        Bekle((long)menu["yenile"]==an && (string)menu["rows"][0]["komut"]=="","Cumartesi öncesi");
        saat.Simdi=an;
        r=m.Gonder(1,k,saat);
        var p=JsonNode.Parse(r.DurumJson);
        JsonNode Panel(string ad)=>JsonNode.Parse(m.Menu(p.ToJsonString(),ad,an,r.SonucJson));
        foreach(string ad in new[]{"takvim","zindan"})
            Bekle(Panel(ad)["rows"].AsArray().Any(x=>(string)x["hedef"]=="baskin"),ad);
        p["lvl"]=14;
        Bekle((string)Panel("baskin")["rows"][0]["etiket"]=="Sv. 15 gerekli","Sv. 14");
        p["lvl"]=15;
        Bekle((string)Panel("baskin")["rows"][0]["etiket"]=="Saldır","Sv. 15");
        p["lvl"]=50;
        Bekle(Panel("baskinKurallar")["rows"].AsArray().Count==4,"Öfke altı");
        p["lvl"]=51;
        Bekle(Panel("baskinKurallar")["rows"].AsArray().Count==5,"Öfke başlangıcı");
    }
}
