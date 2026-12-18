using System;
using System.IO;
using System.Linq;
using System.Collections.Generic;
using System.Threading.Tasks;
using Korant.Motor;
using System.Text.Json;
using System.Text.Json.Nodes;

static class YerelSavasTest
{
    public static async Task Sina(Dictionary<string,string> mod)
    {
        var motor=DunyaMotoru.Olustur(mod);
        var once=motor.DepoJson();
        string[] Liste(string json)=>JsonNode.Parse(motor.Menu("{}","savasOdulu",0,json))["satirlar"].Deserialize<string[]>();
        var ekran=Liste(JsonSerializer.Serialize(new {loot=new object[]{
            new {t="stone",g=1,n=2},new {t="item",b="w:mace:2",nt=1},
            new {t="item",dusted=7},new {t="yakut",n=5},
            new {t="item",donustu=new {g=2,tas=3,akce=480}},
            new {t="item",donustu=new {g=0,tas=0,akce=10}}
        }}));
        if(ekran.Length!=6 || ekran[0]!="İnce Bileği Taşı ×2" || ekran[1].StartsWith("Eşya") ||
            !ekran[1].EndsWith("(Bağlı, pazara konamaz)") || ekran[2]!="7 Toz (çanta dolu)" ||
            ekran[3]!="Yakut ×5" || ekran[4]!="Çanta dolu · 480 Akçe · Usta Bileği Taşı ×3" ||
            ekran[5]!="Çanta dolu · 10 Akçe" || Liste("{}").Length!=0 || once!=motor.DepoJson())
            throw new Exception("T39 ödül kartı");
        Console.WriteLine("T39 · " + string.Join(" · ",ekran));
        await Tur(mod,"sancak","warrior");
        await Tur(mod,"ocak","mage");
    }

    // İki yuvalı dosya yazımının son adımını ayrı bir test dizininde kes.
    // Yeni sonuç .tmp içinde kalırken önceki sağlam yuvada son hamle vardır.
    static async Task Kesinti(string dizin, Dictionary<string,string> mod, string bitir,
        int hamle, long zaman, string beklenen)
    {
        string kopya=Directory.CreateDirectory(Path.Combine(dizin,"kesinti")).FullName;
        var yuvalar=Directory.GetFiles(dizin,"*.v51")
            .OrderBy(y=>BitConverter.ToInt64(File.ReadAllBytes(y),8)).ToArray();
        if(yuvalar.Length!=2) throw new Exception("T40 iki kayıt yuvası");
        File.Copy(yuvalar[0],Path.Combine(kopya,Path.GetFileName(yuvalar[0])));
        File.Copy(yuvalar[1],Path.Combine(kopya,Path.GetFileName(yuvalar[1])+".tmp"));
        var d=await YerelDunya.Ac(kopya,mod);
        try
        {
            var ekran=d.YeniEkran();
            if((await d.SavasOku(ekran,1))?.Gecmis.Count!=hamle)
                throw new Exception("T40 kesintiden sonra son hamle");
            var sonuc=await d.Gonder(ekran,1,bitir,zaman,(uint)zaman);
            if(!sonuc.Tamam) throw new Exception("T40 kesinti sonucu "+sonuc.Kod);
        }
        finally { await d.Kapat(); }
        using var depo=new YerelDepo(kopya);
        if(depo.Oku()!=beklenen) throw new Exception("T40 kesinti sonrası farklı kayıt");
    }

    static async Task Tur(Dictionary<string,string> mod, string halk, string sinif)
    {
        string dizin=Path.Combine(Path.GetTempPath(),"korant-"+Guid.NewGuid().ToString("N"));
        long t=1800000000000;
        var d=await YerelDunya.Ac(dizin,mod);
        long sayfa=d.YeniEkran();
        async Task YenidenAc()
        {
            await d.Kapat();
            d=await YerelDunya.Ac(dizin,mod);
            sayfa=d.YeniEkran();
            if(d.YedektenAcildi) throw new Exception("T40 sağlam kayıt bekleniyordu");
        }
        async Task<DunyaSonucu> Gonder(string json)
        {
            var sonuc=await d.Gonder(sayfa,1,json,t+=6000,(uint)t);
            if(!sonuc.Tamam) throw new Exception(sonuc.Kod+" "+sonuc.Mesaj);
            return sonuc;
        }
        try
        {
            var arg=JsonSerializer.Serialize(new {name="Elara",race=halk,cls=sinif,gender="f"});
            var yeni=await d.Hesap(sayfa,"char.create",arg,t,1);
            if(!yeni.Tamam) throw new Exception(yeni.Kod);
            await Gonder("{\"type\":\"ping\"}");
            await Gonder("{\"type\":\"tut.next\",\"s\":1}");
            var giris=await Gonder("{\"type\":\"battle.start\",\"stage\":\"1-1\",\"tut\":1}");
            var b=await d.SavasOku(sayfa,1);
            if(!b.KulKurdu || b.SeferKarti!=null) throw new Exception("Kül Kurdu normal sefer olarak gösterildi");
            var m=SavasMotoru.Olustur(mod,b.Kurulum);
            var r=m.Baslat();
            var olaylar=new List<string>{r.OlaylarJson};
            int i=0;
            while(r.Bitti==null && i<80)
            {
                var c=m.OtoSecim();
                uint n=await d.Hamle(sayfa,1,b.Id,i,c.BeceriId,c.HedefId,t+=6000,(uint)t);
                if(i==0 && n!=await d.Hamle(sayfa,1,b.Id,i,c.BeceriId,c.HedefId,t+=100,77))
                    throw new Exception("Aynı hamle ikinci zar üretti");
                r=m.Ilerle(c.BeceriId,c.HedefId,n);
                olaylar.Add(r.OlaylarJson);
                if(++i==1)
                {
                    await YenidenAc();
                    var devam=await d.SavasOku(sayfa,1);
                    if(!devam.KulKurdu || devam.Gecmis.Count!=1) throw new Exception("Tekrar kayıt sayısı");
                    var k=devam.Gecmis[0];
                    m=SavasMotoru.Olustur(mod,devam.Kurulum);
                    m.Baslat();
                    var tekrar=m.Ilerle(k.Beceri,k.Hedef,k.Nonce);
                    if(tekrar.OlaylarJson!=r.OlaylarJson) throw new Exception("Olaylar farklı");
                }
            }
            if(i==0 || r.Bitti!="A") throw new Exception("Öğretici tamamlanmadı");
            // T40 · Son hamle yazıldı, sonuç henüz istenmedi.
            await YenidenAc();
            var son=await d.SavasOku(sayfa,1);
            if(son==null || !son.KulKurdu || son.Id!=b.Id || son.Kurulum!=b.Kurulum || son.Gecmis.Count!=i)
                throw new Exception("T40 son hamle eksik");
            m=SavasMotoru.Olustur(mod,son.Kurulum);
            var oynat=m.Baslat();
            if(oynat.OlaylarJson!=olaylar[0]) throw new Exception("T40 ilk olaylar");
            for(int j=0;j<i;j++)
            {
                var h=son.Gecmis[j];
                oynat=m.Ilerle(h.Beceri,h.Hedef,h.Nonce);
                if(oynat.OlaylarJson!=olaylar[j+1]) throw new Exception("T40 farklı olay "+j);
            }
            if(oynat.Bitti!=r.Bitti) throw new Exception("T40 farklı sonuç");
            string bitir="{\"type\":\"battle.finish\",\"id\":"+b.Id+",\"actions\":[]}";
            // Kuyruğa giren ödül işlemi sürerken ekranı kapat, yanıtı ancak kapanıştan sonra oku.
            var bekleyen=d.Gonder(sayfa,1,bitir,t+=6000,(uint)t);
            await d.Kapat();
            var odeme=await bekleyen;
            if(!odeme.Tamam) throw new Exception("T40 sonuç "+odeme.Kod);
            var ilk=JsonNode.Parse(odeme.SonucJson);
            var once=JsonNode.Parse(giris.DurumJson);
            var kesin=JsonNode.Parse(odeme.DurumJson);
            if(!(bool)ilk["win"] || !(bool)ilk["first"] || (int)ilk["akce"]<=0 ||
               (long)kesin["akce"]!=(long)once["akce"]+(long)ilk["akce"])
                throw new Exception("T40 ilk ödeme");
            string DepoOku()
            {
                using var depo=new YerelDepo(dizin);
                return depo.Oku();
            }
            var kayit=DepoOku();
            await Kesinti(dizin,mod,bitir,i,t,kayit);
            await YenidenAc();
            var satirlar=JsonNode.Parse(await d.Menu(sayfa,odeme.DurumJson,"savasOdulu",t,odeme.SonucJson))["satirlar"].AsArray();
            if(satirlar.Count!=ilk["loot"].AsArray().Count || satirlar.Any(x=>string.IsNullOrEmpty((string)x)))
                throw new Exception("T39 savaş ödülleri eksik");
            if(await d.SavasOku(sayfa,1)!=null) throw new Exception("T40 sonuçlanmış savaş açık");
            var red=await d.Gonder(sayfa,1,bitir,t+=5000,111);
            if(red.Tamam || red.Kod!="no-battle") throw new Exception("Çifte ödül koruması");
            ilk.AsObject().Remove("report");
            if(!JsonNode.DeepEquals(ilk,JsonNode.Parse(red.Json)["info"]?["done"]))
                throw new Exception("T40 yinelenen bildirimde ilk sonuç yok");
            await d.Kapat();
            if(kayit!=DepoOku()) throw new Exception("T40 ikinci bildirim kaydı değiştirdi");
            await YenidenAc();
            var durum=JsonNode.Parse((await Gonder("{\"type\":\"ping\"}")).DurumJson);
            foreach(string alan in new[]{"akce","yakut","xp","lvl","energy","stages","tut","items","nextItem","heroes","stats"})
                if(kesin[alan]==null || !JsonNode.DeepEquals(kesin[alan],durum[alan]))
                    throw new Exception("T40 yeniden açılış "+alan);
            await Gonder("{\"type\":\"tut.next\",\"s\":2}");
            Console.WriteLine($"T40 · {halk} · {i} hamle, kapanış, yeniden oynatma, tek ödül ve kayıt eşliği GEÇTİ");
            if(halk=="ocak") return;
            await Gonder("{\"type\":\"zafer.view\"}");
            const string odul="{\"type\":\"zafer.claim\"}";
            var al=await d.Gonder(sayfa,1,odul,t+=5000,112);
            if(!al.Tamam || !al.SonucJson.Contains("\"claimedToday\":true")) throw new Exception("Anıt: "+al.Kod);
            await YenidenAc();
            var tekrarAl=await d.Gonder(sayfa,1,odul,t+=5000,113);
            if(tekrarAl.Tamam || tekrarAl.Kod!="daily-limit") throw new Exception("Anıt çift ödül");
            var maden=await d.Gonder(sayfa,1,"{\"type\":\"mine.collect\"}",t+=5000,114);
            if(maden.Tamam || maden.Kod!="empty") throw new Exception("Boş maden: "+maden.Kod);
            var cevher=await d.Gonder(sayfa,1,"{\"type\":\"mine.collect\"}",t+=3600000,115);
            if(!cevher.Tamam || !cevher.SonucJson.Contains("\"ore\":")) throw new Exception("Maden üretimi: "+cevher.Kod);
            var yine=await d.Gonder(sayfa,1,"{\"type\":\"mine.collect\"}",t+=100,116);
            if(yine.Tamam || yine.Kod!="empty") throw new Exception("Maden çift toplama");
            var yukselt=await d.Gonder(sayfa,1,"{\"type\":\"mine.upgrade\"}",t+=5000,117);
            if(yukselt.Tamam || yukselt.Kod!="locked") throw new Exception("Maden yükseltme kilidi: "+yukselt.Kod);
            Console.WriteLine("Anıt / yeniden açma / günlük sınır / cevher birikimi ve yükseltme kilidi GEÇTİ");
        }
        finally { await d.Kapat(); Directory.Delete(dizin,true); }
    }
}
