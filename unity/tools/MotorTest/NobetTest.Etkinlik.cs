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

static partial class NobetTest
{
    static async Task Etkinlik(string kok,Dictionary<string,string> mod)
    {
        using var islem=Process.Start(new ProcessStartInfo("node","unity/tools/MotorTest/nobet_ornek.mjs") {
            WorkingDirectory=kok,UseShellExecute=false,RedirectStandardOutput=true,StandardOutputEncoding=Encoding.UTF8
        });
        var veri=await islem.StandardOutput.ReadToEndAsync();
        await islem.WaitForExitAsync();
        Bekle(islem.ExitCode==0,"Örnekler");
        using var belge=JsonDocument.Parse(veri);
        Bekle(belge.RootElement.GetArrayLength()==2,"İki halk");
        foreach(var ornek in belge.RootElement.EnumerateArray())
        {
            var halk=ornek.GetProperty("race").GetString();
            await Parti(mod,halk,ornek.GetProperty("ortak").GetRawText());
            await Dalga(mod,halk,ornek.GetProperty("tek").GetRawText());
        }
    }

    static JsonNode Satir(JsonNode panel,string etiket) =>
        panel["rows"].AsArray().SingleOrDefault(x=>(string)x["etiket"]==etiket);

    static async Task Parti(Dictionary<string,string> mod,string halk,string ilk)
    {
        string yol=Path.Combine(Path.GetTempPath(),"korant-parti-"+Guid.NewGuid().ToString("N"));
        using(var depo=new YerelDepo(yol)) depo.Yaz(ilk);
        var d=await YerelDunya.Ac(yol,mod);
        long e=d.YeniEkran(),an=Kayit;
        uint tohum=17;
        async Task Ac()
        {
            await d.Kapat();
            d=await YerelDunya.Ac(yol,mod);
            e=d.YeniEkran();
        }
        async Task<DunyaSonucu> Yap(int id,string komut,string ret=null)
        {
            var r=await d.Gonder(e,id,komut,an,++tohum);
            Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret,komut+" · "+r.Kod+" · "+r.Mesaj);
            return r;
        }
        async Task<JsonNode> Panel(int id)
        {
            var r=await d.NobetOku(e,id,an,++tohum);
            Bekle(r.Tamam,"Parti görünümü "+r.Kod);
            return JsonNode.Parse(await d.Menu(e,r.DurumJson,"nobet",an,r.SonucJson));
        }
        try
        {
            for(int id=1;id<=2;id++) await Yap(id,(string)Satir(await Panel(id),"Kaydol")["komut"]);
            an=Basla;
            var katil=(string)Satir(await Panel(1),"Katıl")["komut"];
            await Yap(1,katil);
            await Ac();
            Bekle(await d.OrtakVar(e,1) && !await d.OrtakVar(e,2),"Lobi dönüşü yalnız üyeye");
            var lobi=await Panel(1);
            Bekle((long)lobi["yenile"]==Basla+8000 && Satir(lobi,"Savaş")==null,"Lobi sayacı ve tekli kilidi");
            await d.Kapat();
            using(var depo=new YerelDepo(yol)) LobiSinirlari(mod,depo.Oku());
            d=await YerelDunya.Ac(yol,mod);
            e=d.YeniEkran();
            await Yap(1,"{\"type\":\"battle.start\",\"mode\":\"nobet\"}","in-battle");
            await Yap(1,"{\"type\":\"nobet.leave\"}","in-battle");
            await Yap(1,(string)Satir(lobi,"Lobiden çık")["komut"]);
            Bekle(Satir(await Panel(1),"Katıl")!=null,"Kayıt korunarak lobiden çıkma");
            await Yap(1,katil);
            await Yap(2,katil);
            await Ac();
            var v=await d.NobetOku(e,1,an,++tohum);
            var oda=JsonNode.Parse(v.SonucJson);
            Bekle((string)oda["status"]=="run" && oda["humans"].AsArray().Count==2,"İki üye ile erken başlangıç");
            var idOda=(string)oda["id"];
            string bitir=JsonSerializer.Serialize(new {type="coop.done",id=idOda});
            await Yap(1,bitir,"not-over");
            int i=0;
            while(i<120)
            {
                var bir=await d.OrtakOku(e,1);
                var iki=await d.OrtakOku(e,2);
                if(bir==null && iki==null) break;
                Bekle(bir==null || iki==null,"Hamle yalnız tek üyede");
                var b=bir??iki;
                int pid=bir!=null?1:2;
                Bekle(b.Oda==idOda && b.Bitir==bitir && b.Hiz(3)==1 && b.Gecmis.Count==i,"Kayıtlı sıra");
                var panel=await Panel(pid);
                Bekle(Satir(panel,"Savaşa dön")!=null && Satir(await Panel(3-pid),"Savaşa dön")==null &&
                    (long)panel["yenile"]==b.HamleSonu,"Sıra sahibinin komutu");
                var motor=SavasMotoru.Olustur(mod,b.Kurulum);
                motor.Baslat();
                foreach(var h in b.Gecmis) motor.Ilerle(h.Beceri,h.Hedef,h.Nonce);
                var c=motor.OtoSecim();
                async Task Ret(int oyuncu,string kod)
                {
                    try { await d.OrtakHamle(e,oyuncu,b,i,c.BeceriId,c.HedefId,an,++tohum); }
                    catch(InvalidOperationException hata) when(hata.Message==kod) { return; }
                    throw new Exception("Ortak hamle reddi eksik "+kod);
                }
                if(i==0)
                {
                    await Ret(3-pid,"not-your-turn");
                    an=b.HamleSonu;
                    await Ret(pid,"stale");
                    await Panel(pid);
                }
                else
                {
                    an+=1000;
                    uint nz=await d.OrtakHamle(e,pid,b,i,c.BeceriId,c.HedefId,an,++tohum);
                    var sonuc=motor.Ilerle(c.BeceriId,c.HedefId,nz);
                    Bekle((sonuc.Bitti!=null)==(b.HamleSonu==0),"Sonuç ve süre");
                    if(i==1 && sonuc.Bitti==null) await Ret(pid,"stale");
                }
                if(++i<=2) await Ac();
            }
            Bekle(i>1 && i<120,"Oynanmış oda "+i);
            await Ac();
            int[] odul=new int[2];
            for(int pid=1;pid<=2;pid++)
            {
                var komut=(string)Satir(await Panel(pid),"Sonucu al")["komut"];
                Bekle(komut==bitir,"Kayıtlı oda sonucu");
                var sonuc=await Yap(pid,komut);
                odul[pid-1]=(int)JsonNode.Parse(sonuc.SonucJson)["akce"];
                Bekle((int)JsonNode.Parse(sonuc.DurumJson)["akce"]==odul[pid-1],"Kişisel ödeme");
                await Ac();
                await Yap(pid,komut,"done");
                Bekle(!await d.OrtakVar(e,pid) && Satir(await Panel(pid),"Sonucu al")==null,"Tek teslim");
            }
            Bekle(odul[0]==odul[1],"Eşit pay");
            Console.WriteLine($"T25/T40 · {halk} iki üyeli lobi, 7999/8000 ms, eski oda, sıra, süre aşımı, {i} hamle, kayıt dönüşü, kişi başı {odul[0]} Akçe GEÇTİ");
        }
        finally { await d.Kapat(); Directory.Delete(yol,true); }
    }
    static void LobiSinirlari(Dictionary<string,string> mod,string kayit)
    {
        var motor=DunyaMotoru.Olustur(mod,kayit);
        var ortam=new DunyaOrtami { Simdi=Basla+7999,Tohum=59 };
        DunyaSonucu Oku() => motor.Gonder(1,motor.NobetSorgu(1),ortam);
        Bekle((string)JsonNode.Parse(Oku().SonucJson)["status"]=="lobby","Lobi son milisaniyesi");
        ortam.Simdi++;
        var o=JsonNode.Parse(Oku().SonucJson);
        var b=motor.OrtakKayit(1);
        Bekle((string)o["status"]=="run" && b!=null && b.HamleSonu==ortam.Simdi+25000 &&
            motor.OrtakKayit(2)==null,"Lobi süresi dolunca yapay üyeyle başlangıç");

        // Eski biçimde nonce alanı yok. İlk hamlenin yeniden oynatımını ayrı kopyada denetle.
        var veri=JsonNode.Parse(motor.DepoJson());
        var belge=veri["docs"].AsArray().Single(x=>(string)x[0]=="coop")[1][0];
        var oda=JsonNode.Parse((string)belge["json"]).AsObject();
        oda.Remove("kor");
        belge["json"]=oda.ToJsonString();
        motor.DepoYukle(veri.ToJsonString());
        var eski=motor.OrtakKayit(1);
        Bekle(eski.EskiOrtak,"Önceki oda biçimi");
        var savas=SavasMotoru.Olustur(mod,eski.Kurulum);
        savas.Baslat();
        var secim=savas.OtoSecim();
        var komut=motor.OrtakKomut(eski.Oda,0,secim.BeceriId,secim.HedefId);
        Bekle(motor.Gonder(1,komut,ortam).Tamam,"Eski odada hamle");
        var ilk=savas.Ilerle(secim.BeceriId,secim.HedefId);
        motor.DepoYukle(motor.DepoJson());
        var geri=motor.OrtakKayit(1);
        Bekle(geri!=null && geri.EskiOrtak && geri.Gecmis.Count==1,"Eski oda dönüşü");
        var h=geri.Gecmis[0];
        var tekrar=SavasMotoru.Olustur(mod,geri.Kurulum);
        tekrar.Baslat();
        Bekle(tekrar.Ilerle(h.Beceri,h.Hedef).OlaylarJson==ilk.OlaylarJson,"Eski oda hamle tekrarı");

        motor.DepoYukle(kayit);
        ortam.Simdi=Son;
        var biten=Oku();
        var panel=JsonNode.Parse(motor.Menu(biten.DurumJson,"nobet",Son,biten.SonucJson));
        var tamamla=(string)Satir(panel,"Sonucu al")["komut"];
        var sonuc=motor.Gonder(1,tamamla,ortam);
        Bekle(sonuc.Tamam && (int)JsonNode.Parse(sonuc.SonucJson)["akce"]==0 &&
            motor.Gonder(1,tamamla,ortam).Kod=="done","Savaş kurulmadan süresi dolan oda");
    }

    // Aynı tohum ve saat dizisiyle iki halkın sonuca kadar oynanan tekli nöbeti.
    static async Task Dalga(Dictionary<string,string> mod,string halk,string ilk)
    {
        string yol=Path.Combine(Path.GetTempPath(),"korant-dalga-"+Guid.NewGuid().ToString("N"));
        using(var depo=new YerelDepo(yol)) depo.Yaz(ilk);
        var d=await YerelDunya.Ac(yol,mod);
        long e=d.YeniEkran(),an=Kayit;
        uint tohum=2;
        async Task Ac()
        {
            await d.Kapat();
            d=await YerelDunya.Ac(yol,mod);
            e=d.YeniEkran();
        }
        async Task<DunyaSonucu> Yap(string komut)
        {
            var r=await d.Gonder(e,1,komut,an,++tohum);
            Bekle(r.Tamam,komut+" · "+r.Kod+" · "+r.Mesaj);
            return r;
        }
        async Task<(JsonNode veri,JsonNode panel)> Gor()
        {
            var r=await d.NobetOku(e,1,an,++tohum);
            Bekle(r.Tamam,"Nöbet görünümü");
            return (JsonNode.Parse(r.SonucJson),JsonNode.Parse(await d.Menu(e,r.DurumJson,"nobet",an,r.SonucJson)));
        }
        try
        {
            await Yap("{\"type\":\"nobet.join\"}");
            an=Basla;
            int savas=0,hamle=0,boss=0;
            for(int tur=0;tur<64 && an<Son;tur++)
            {
                var (v,panel)=await Gor();
                var g=v["parties"].AsArray().Single(x=>(int)x["id"]==(int)v["mine"]);
                if((bool)v["over"] || (bool)g["failed"]) break;
                if(((bool)g["ok"] && !(bool)v["bossReady"]) || (bool)v["boss"]) { an+=15000; continue; }
                await Yap((string)Satir(panel,"Savaş")["komut"]);
                var b=await d.SavasOku(e,1);
                Bekle(b.Kip=="nobet" && b.Gecmis.Count==0,"Yeni dalga");
                var motor=SavasMotoru.Olustur(mod,b.Kurulum);
                var adim=motor.Baslat();
                int i=0;
                while(adim.Bitti==null && i<400)
                {
                    var c=motor.OtoSecim();
                    uint nz=await d.Hamle(e,1,b.Id,i++,c.BeceriId,c.HedefId,an+=1250,++tohum);
                    adim=motor.Ilerle(c.BeceriId,c.HedefId,nz);
                    if(i==1)
                    {
                        await Ac();
                        var geri=await d.SavasOku(e,1);
                        Bekle(geri.Id==b.Id && geri.Gecmis.Count==1 && geri.Gecmis[0].Nonce==nz,"İlk hamleden devam");
                        var tekrar=SavasMotoru.Olustur(mod,geri.Kurulum);
                        tekrar.Baslat();
                        var h=geri.Gecmis[0];
                        Bekle(tekrar.Ilerle(h.Beceri,h.Hedef,h.Nonce).OlaylarJson==adim.OlaylarJson,"Hamle eşliği");
                    }
                }
                Bekle(adim.Bitti=="A","Dalga zaferi");
                hamle+=i;
                savas++;
                await Ac();
                string bitir=JsonSerializer.Serialize(new {type="battle.finish",id=b.Id,actions=Array.Empty<int>()});
                var r=await Yap(bitir);
                var sonuc=JsonNode.Parse(r.SonucJson);
                Bekle((bool)sonuc["win"] && !(bool)sonuc["nobet"]["battleLost"],"Tekli sonuç");
                boss+=(int)sonuc["nobet"]["boss"];
                Bekle((await d.Gonder(e,1,bitir,an,tohum)).Kod=="no-battle","Tekli tekrar");
                an+=12000;
            }
            an=Son;
            var (son,pencere)=await Gor();
            bool kazandi=halk=="ocak";
            Bekle(savas==5 && boss==1 && (bool)son["won"]==kazandi && (int)son["waves"]==(kazandi?55:54),
                halk+" · "+savas+" karşılaşma · "+son["waves"]+" dalga");
            var al=Satir(pencere,"Al");
            Bekle((al!=null)==kazandi,"Sandık yalnız zaferde");
            if(kazandi)
            {
                Bekle(((string)al["ad"]).Contains("Yeşil Sandık") && ((string)al["uyari"]).Contains("30000 Akçe"),"Yeşil Sandık");
                var komut=(string)al["komut"];
                var once=JsonNode.Parse((await d.Gonder(e,1,"{\"type\":\"ping\"}",an,tohum)).DurumJson);
                var r=await Yap(komut);
                var sonra=JsonNode.Parse(r.DurumJson);
                var yazi=JsonNode.Parse(await d.Menu(e,r.DurumJson,"savasOdulu",an,r.SonucJson))["satirlar"];
                Bekle(yazi.AsArray().Select(x=>(string)x).SequenceEqual(new[]{
                    "Akçe ×30000","Yakut ×15","İnce Bileği Taşı ×3","Köz ×1"}),"Sandık bildirimi");
                Bekle((int)sonra["akce"]==(int)once["akce"]+30000 && (int)sonra["yakut"]==(int)once["yakut"]+15 &&
                    (int)sonra["stones"][1]==(int)once["stones"][1]+3 && (int)sonra["embers"]==(int)once["embers"]+1,
                    "Sandık bakiyeleri");
                await Ac();
                Bekle((await d.Gonder(e,1,komut,an,tohum)).Kod=="claimed" && Satir((await Gor()).panel,"Al")==null,
                    "Tek sandık");
            }
            Console.WriteLine($"T25/T40 · {halk} · {savas} savaş, {hamle} hamle, Lav Yürek, {son["waves"]}/55, "+
                (kazandi?"Yeşil Sandık ve tek teslim":"sandık yok")+" GEÇTİ");
        }
        finally { await d.Kapat(); Directory.Delete(yol,true); }
    }
}
