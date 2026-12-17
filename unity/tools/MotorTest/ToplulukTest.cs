using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using Korant.Motor;

static class ToplulukTest
{
    static void Bekle(bool kosul,string ad)
    {
        if(!kosul) throw new Exception("T24/T45 "+ad);
    }
    static string Alan(JsonElement j,string k)=>j.GetProperty(k).GetString();
    static string Hedef(JsonElement[] satir,string onEk)=>
        satir.Select(x=>Alan(x,"hedef")).First(x=>x.StartsWith(onEk,StringComparison.Ordinal));
    static string Islem(JsonElement[] satir,string tus)=>
        Alan(satir.First(x=>Alan(x,"etiket")==tus),"komut");

    public static async Task Sina(Dictionary<string,string> mod)
    {
        string yol=Path.Combine(Path.GetTempPath(),"topluluk-"+Guid.NewGuid().ToString("N"));
        var d=await YerelDunya.Ac(yol,mod);
        long e=d.YeniEkran(),t=1800000000000;
        async Task<JsonElement> Yap(int pid,string komut,string ret=null)
        {
            var r=await d.Gonder(e,pid,komut,t+=9100,(uint)t);
            Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret,komut+" "+r.Kod+" "+r.Mesaj);
            return ret==null?JsonSerializer.Deserialize<JsonElement>(r.SonucJson):default;
        }
        async Task<JsonElement[]> Ac(int pid,string k)
        {
            var r=await d.Gonder(e,pid,ToplulukSorgusu.Oku(k)??"{\"type\":\"ping\"}",t+=9100,(uint)t);
            Bekle(r.Tamam,k+" "+r.Kod);
            var menu=JsonSerializer.Deserialize<JsonElement>(await d.Menu(e,r.DurumJson,k,t,r.SonucJson));
            var metin=menu.GetRawText();
            Bekle(!metin.Contains("undefined")&&!metin.Contains("NaN"),k+" eksik metin");
            return menu.GetProperty("rows").EnumerateArray().ToArray();
        }
        async Task YenidenAc()
        {
            await d.Kapat();
            d=await YerelDunya.Ac(yol,mod);
            e=d.YeniEkran();
        }
        string Yaz(JsonElement[] satir,string metin)
        {
            var h=ToplulukSorgusu.Hedef(Hedef(satir,"yaz:").Substring(4));
            return JsonSerializer.Serialize(new {type="chat.send",ch=h.kanal,to=h.alici,text=metin});
        }
        try
        {
            foreach(var k in new[]{"kart:1\"","kart:bot:1","sohbet:p:bot:1:2:3","sohbet:p:1x","sohbet:f:1"})
            {
                try { ToplulukSorgusu.Oku(k); throw new Exception(k); }
                catch(ArgumentException) { }
            }
            foreach(var p in new[]{new{name="Elara",race="sancak",cls="mage",gender="f"},
                                    new{name="Işıkhan",race="ocak",cls="warrior",gender="m"}})
            {
                var r=await d.Hesap(e,"char.create",JsonSerializer.Serialize(p),t+=60000,(uint)t);
                Bekle(r.Tamam,"Karakter "+r.Kod);
            }
            await Yap(1,"{\"type\":\"tut.skip\"}");
            await Yap(2,"{\"type\":\"tut.skip\"}");
            async Task<JsonElement[]> SehirdenKanal(int pid)
            {
                var menu=await Ac(pid,"sehirMenu");
                Bekle(Hedef(menu,"posta")=="posta","Şehirden posta");
                var sosyal=await Ac(pid,Hedef(menu,"sosyal"));
                var kanallar=await Ac(pid,Hedef(sosyal,"kanal"));
                Bekle(Hedef(kanallar,"sohbet:g")=="sohbet:g" && Hedef(kanallar,"sohbet:f")=="sohbet:f","Şehirden kanallar");
                return kanallar;
            }
            var kanal=await SehirdenKanal(1);
            await SehirdenKanal(2);
            string genel=Hedef(kanal,"sohbet:g"),ozel=Hedef(kanal,"ozel");
            await Yap(1,Yaz(await Ac(1,genel),"Herkese selam"));
            Bekle(!(await Ac(2,"sohbet:f")).Any(x=>Alan(x,"ad").Contains("Herkese selam")),"Genel → Halk sızıntısı");
            string kart=Hedef(await Ac(2,genel),"oku:kart:1").Substring(4);
            var elara=await Ac(2,kart);
            await Yap(2,Islem(elara,"Ekle"));
            await Yap(1,Islem(await Ac(1,"arkadas"),"Kabul et"));
            var arkadas=await Ac(1,Hedef(await Ac(1,"arkadas"),"kart:2"));
            Bekle(Islem(arkadas,"Çıkar").Contains("friend.remove"),"Karşılıklı arkadaşlık");
            string kime=Hedef(elara,"sohbet:p:1:");
            var yaz=Yaz(await Ac(2,kime),"Örs hazır mı?");
            Bekle((await Yap(2,yaz)).GetProperty("sent").GetBoolean(),"Özel mesaj");
            var hizli=await d.Gonder(e,2,yaz,t+=100,9);
            Bekle(!hizli.Tamam && hizli.Kod=="chat-fast","Hızlı ikinci ileti reddi");
            await YenidenAc();
            var gelen=await Ac(1,ozel);
            Bekle(gelen.Any(x=>Alan(x,"ad").Contains("1 yeni")),"Okunmamış sayaç");
            var cevap=await Ac(1,Hedef(gelen,"sohbet:p:2:"));
            Bekle(cevap.Any(x=>Alan(x,"ad").Contains("Örs hazır mı?")),"Özel mesaj geçmişi");
            Bekle(!(await Ac(1,genel)).Any(x=>Alan(x,"ad").Contains("Örs hazır mı?")),"Özel → Genel sızıntısı");
            await Yap(1,Yaz(cevap,"Hazır."));
            await YenidenAc();
            Bekle(!(await Ac(1,ozel)).Any(x=>Alan(x,"ad").Contains("1 yeni")),"Okundu kaydı");
            Bekle((await Ac(2,kime)).Any(x=>Alan(x,"ad").Contains("Hazır.")),"Yanıt");
            string uzun=new string('Ş',140);
            await Yap(1,Yaz(cevap,uzun));
            Bekle((await Ac(2,kime)).Any(x=>Alan(x,"ad").EndsWith(uzun) && Alan(x,"hedef")=="oku:"),"140 harflik tam metin");
            await Yap(1,Islem(arkadas,"Engelle"));
            await YenidenAc();
            await Yap(2,yaz,"blocked");
            Bekle(!(await Ac(1,"sohbet:p:2:Işıkhan")).Any(x=>Alan(x,"hedef").StartsWith("yaz:")),"Engelli karttan geri");
            Bekle(!(await Ac(1,ozel)).Any(x=>Alan(x,"hedef").StartsWith("sohbet:p:")),"Engelde görünür konuşma");
            await Yap(1,Islem(await Ac(1,"arkadas"),"Engeli kaldır"));
            Bekle((await Ac(2,kart)).Any(x=>Alan(x,"etiket")=="Ekle"),"Engel sonrası arkadaşlık");
            var bot=Hedef(await Ac(1,Hedef(await Ac(1,"sosyal"),"siralama")),"kart:bot:");
            var yapay=await Ac(1,bot);
            Bekle(!yapay.Any(x=>Alan(x,"hedef").StartsWith("sohbet:p:")),"Yapay alıcı");
            await Yap(1,Islem(yapay,"Ekle"));
            Bekle(Hedef(await Ac(1,"arkadas"),"kart:bot:")==bot,"Yapay arkadaş");
            string ayni=Yaz(await Ac(1,genel),"Taş köprü");
            for(int i=1;i<=3;i++) Bekle((await Yap(1,ayni)).GetProperty("sent").GetBoolean()==(i<3),"Susturma kararı");
            var sus=await Ac(1,genel);
            Bekle(sus.Any(x=>Alan(x,"ad").Contains("Susturuldun")) &&
                !sus.Any(x=>Alan(x,"hedef").StartsWith("yaz:")) &&
                sus.Count(x=>Alan(x,"ad").Contains("Taş köprü"))==2,"Susturma ve gönderim");
            t+=601000;
            Bekle(Hedef(await Ac(1,genel),"yaz:")=="yaz:g","Susturma bitişi");
            Console.WriteLine("T24/T45 · İki halk, kişisel konuşma, üç açılış, kanal ayrımı, engel, arkadaş, yapay oyuncu ve susturma GEÇTİ");
        }
        finally
        {
            await d.Kapat();
            if(Directory.Exists(yol)) Directory.Delete(yol,true);
        }
    }
}
