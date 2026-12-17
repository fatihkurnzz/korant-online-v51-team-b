using System;
using System.IO;
using System.Collections.Generic;
using System.Threading.Tasks;
using Korant.Motor;

static class YerelSavasTest
{
    public static async Task Sina(Dictionary<string,string> mod)
    {
        string dizin=Path.Combine(Path.GetTempPath(),"korant-"+Guid.NewGuid().ToString("N"));
        long t=1800000000000;
        var d=await YerelDunya.Ac(dizin,mod);
        long sayfa=d.YeniEkran();
        async Task Gonder(string json)
        {
            var sonuc=await d.Gonder(sayfa,1,json,t+=6000,(uint)t);
            if(!sonuc.Tamam) throw new Exception(sonuc.Kod+" "+sonuc.Mesaj);
        }
        try
        {
            var yeni=await d.Hesap(sayfa,"char.create","{\"name\":\"Elara\",\"race\":\"sancak\",\"cls\":\"warrior\",\"gender\":\"f\"}",t,1);
            if(!yeni.Tamam) throw new Exception(yeni.Kod);
            await Gonder("{\"type\":\"ping\"}");
            await Gonder("{\"type\":\"tut.next\",\"s\":1}");
            await Gonder("{\"type\":\"battle.start\",\"stage\":\"1-1\",\"tut\":1}");
            var b=await d.SavasOku(sayfa,1);
            var m=SavasMotoru.Olustur(mod,b.Kurulum);
            var r=m.Baslat();
            int i=0;
            while(r.Bitti==null && i<80)
            {
                var c=m.OtoSecim();
                uint n=await d.Hamle(sayfa,1,b.Id,i,c.BeceriId,c.HedefId,t+=6000,(uint)t);
                if(i==0 && n!=await d.Hamle(sayfa,1,b.Id,i,c.BeceriId,c.HedefId,t+=100,77))
                    throw new Exception("Aynı hamle ikinci zar üretti");
                r=m.Ilerle(c.BeceriId,c.HedefId,n);
                if(++i==1)
                {
                    await d.Kapat();
                    d=await YerelDunya.Ac(dizin,mod);
                    sayfa=d.YeniEkran();
                    var devam=await d.SavasOku(sayfa,1);
                    if(devam.Gecmis.Count!=1) throw new Exception("Tekrar kayıt sayısı");
                    var k=devam.Gecmis[0];
                    m=SavasMotoru.Olustur(mod,devam.Kurulum);
                    m.Baslat();
                    var tekrar=m.Ilerle(k.Beceri,k.Hedef,k.Nonce);
                    if(tekrar.OlaylarJson!=r.OlaylarJson) throw new Exception("Olaylar farklı");
                }
            }
            if(i==0 || r.Bitti!="A") throw new Exception("Öğretici tamamlanmadı");
            string bitir="{\"type\":\"battle.finish\",\"id\":"+b.Id+",\"actions\":[]}";
            await Gonder(bitir);
            var red=await d.Gonder(sayfa,1,bitir,t+=5000,111);
            if(red.Tamam || red.Kod!="no-battle") throw new Exception("Çifte ödül koruması");
            await Gonder("{\"type\":\"tut.next\",\"s\":2}");
            await Gonder("{\"type\":\"zafer.view\"}");
            const string odul="{\"type\":\"zafer.claim\"}";
            var al=await d.Gonder(sayfa,1,odul,t+=5000,112);
            if(!al.Tamam || !al.SonucJson.Contains("\"claimedToday\":true")) throw new Exception("Anıt: "+al.Kod);
            await d.Kapat();
            d=await YerelDunya.Ac(dizin,mod);
            sayfa=d.YeniEkran();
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
            Console.WriteLine("Gerçek öğretici / yeniden açma / "+i+" hamle / tek ödül GEÇTİ");
        }
        finally { await d.Kapat(); Directory.Delete(dizin,true); }
    }
}
