using System;
using System.Collections.Generic;
using System.Text.Json;
using System.Threading.Tasks;
using System.IO;
using System.Linq;
using Korant.Motor;

static class MenuTest
{
    public static async Task Sina(Dictionary<string,string> mod)
    {
        string klasor=Path.Combine(Path.GetTempPath(),"menu-"+Guid.NewGuid().ToString("N"));
        var d=await YerelDunya.Ac(klasor,mod);
        long e=d.YeniEkran(),t=1800000000000;
        string durum=null;
        async Task Yap(string json)
        {
            var r=await d.Gonder(e,1,json,t+=5000,(uint)t);
            if(!r.Tamam) throw new Exception(json+" "+r.Kod+" "+r.Mesaj);
            durum=r.DurumJson;
        }
        async Task<JsonElement> Menu(string key)
        {
            using var j=JsonDocument.Parse(await d.Menu(e,durum,key,t));
            return j.RootElement.Clone();
        }
        async Task Tik(string k,string ad)
        {
            var j=await Menu(k);
            foreach(var x in j.GetProperty("rows").EnumerateArray())
                if(x.GetProperty("etiket").GetString()==ad)
                {
                    await Yap(x.GetProperty("komut").GetString());
                    return;
                }
            throw new Exception(k+" "+ad+" "+j);
        }
        async Task Savas()
        {
            var b=await d.SavasOku(e,1);
            var m=SavasMotoru.Olustur(mod,b.Kurulum);
            var r=m.Baslat();
            for(int i=0;r.Bitti==null && i<200;i++)
            {
                var c=m.OtoSecim();
                var nz=await d.Hamle(e,1,b.Id,i,c.BeceriId,c.HedefId,t+=5000,(uint)t);
                r=m.Ilerle(c.BeceriId,c.HedefId,nz);
            }
            await Yap("{\"type\":\"battle.finish\",\"id\":"+b.Id+",\"actions\":[]}");
        }
        try
        {
            var yeni=await d.Hesap(e,"char.create","{\"name\":\"Elara\",\"race\":\"sancak\",\"cls\":\"warrior\",\"gender\":\"f\"}",t,1);
            if(!yeni.Tamam) throw new Exception(yeni.Kod);
            await Yap("{\"type\":\"ping\"}");
            await Yap("{\"type\":\"tut.next\",\"s\":1}");
            await Yap("{\"type\":\"battle.start\",\"stage\":\"1-1\",\"tut\":1}");
            await Savas();
            await Yap("{\"type\":\"tut.next\",\"s\":2}");
            foreach(var key in new[]{"canta","merchant","c_silah","anvil","mine","wheel","skills","quests","iksir","rehber"}) await Menu(key);
            for(int i=0;i<30;i++)
            {
                var j=await Menu("rehber");
                string adim=j.GetProperty("step").GetString();
                if(adim=="") break;
                if(j.GetProperty("rows")[0].GetProperty("etiket").GetString()=="Savaşa gir")
                {
                    await Tik("rehber","Savaşa gir"); await Savas(); continue;
                }
                switch(adim)
                {
                    case "carsi": await Yap("{\"type\":\"tut.next\",\"s\":5}"); continue;
                    case "merchant": await Tik("merchant","Satın al"); break;
                    case "equip": await Tik("canta","Kuşan"); break;
                    case "child": await Tik("rehber","Yardım et"); continue;
                    case "skills": await Tik("skills","Uygula"); break;
                    case "quests": await Tik("quests","Al"); break;
                    case "chat": await Tik("rehber","Bitir"); continue;
                }
                await Tik("rehber","İlerle");
            }
            if(!durum.Contains("\"end\":\"done\"")) throw new Exception("Öğretici bitmedi");
            await d.Kapat();
            d=await YerelDunya.Ac(klasor,mod);
            e=d.YeniEkran();
            await Yap("{\"type\":\"ping\"}");
            if(!durum.Contains("\"end\":\"done\"")) throw new Exception("Kayıt kaybı");
            foreach(string k in new[]{"nitelik","uzman","yol","sefer","bolge:0","kesif","zindan","monument","destan","bolum:1","han","ahir","karaborsa","gunluk","ana","weekly","monthly","takvim","unvan"})
            {
                var q=await Menu(k);
                if(q.GetProperty("rows").GetArrayLength()==0 || q.GetProperty("rows").EnumerateArray().Any(x=>x.GetProperty("ad").GetString().Contains("undefined"))) throw new Exception(k+" satır eksik");
            }
            var yollar=(await Menu("yol")).GetProperty("rows").EnumerateArray().ToArray();
            if(!yollar.Select(x=>x.GetProperty("hedef").GetString()).SequenceEqual(new[]{"sefer","kesif","zindan","arena"}) ||
               yollar.Any(x=>x.GetProperty("komut").GetString()!="")) throw new Exception("Savaş kartları hedef veya komut hatası");
            Console.WriteLine("Savaş girişinde dört ayrı yönlendirme GEÇTİ");
            int toplam=0;
            for(int a=0;a<3;a++) for(int b=1;b<=4;b++)
            {
                var q=await Menu("asama:"+a+":"+b);
                foreach(var x in q.GetProperty("rows").EnumerateArray())
                {
                    if(a>0 && x.GetProperty("komut").GetString()!="") throw new Exception("Zorluk kilidi");
                    toplam++;
                }
            }
            if(toplam!=300) throw new Exception("Aşama sayısı değişti: "+toplam);
            await Tik("nitelik","+1");
            await Tik("skills","Çıkar");
            await Tik("skills","Tak");
            await Tik("asama:0:1","Savaş");
            await Savas();
            await Tik("kesif","Keşfe çık");
            var engel=await d.Gonder(e,1,"{\"type\":\"battle.start\",\"stage\":\"1-1\"}",t+=5000,7);
            if(engel.Tamam || engel.Kod!="kesif") throw new Exception("Keşif kilidi");
            await Tik("kesif","Erken dön");
            await Tik("kesif","Keşfe çık");
            t+=901000;
            await Tik("kesif","Ödülü al");
            await Tik("takvim","Al");
            await Tik("takvim","Al");
            foreach(var k in new[]{"sosyal","kanal","pazar","balik","sat"}) await Menu(k);
            foreach(var (k,cmd) in new[]{("posta","mail.list"),("arkadas","friend.list"),("sohbet:g","chat.list"),("sohbet:f","chat.list")})
            {
                var r=await d.Gonder(e,1,"{\"type\":\""+cmd+"\""+(cmd=="chat.list"?",\"ch\":\""+k.Substring(7)+"\"":"")+"}",t+=5100,126);
                if(!r.Tamam) throw new Exception(k+" "+r.Kod);
                using var menu=JsonDocument.Parse(await d.Menu(e,r.DurumJson,k,t,r.SonucJson));
                if(k=="posta") await Yap(menu.RootElement.GetProperty("rows").EnumerateArray().First(x=>x.GetProperty("etiket").GetString()=="Teslim al").GetProperty("komut").GetString());
            }
            var cast=await d.Gonder(e,1,"{\"type\":\"fish.cast\"}",t+=5000,919);
            if(!cast.Tamam) throw new Exception(cast.Kod);
            using var olta=JsonDocument.Parse(cast.SonucJson);
            t+=olta.RootElement.GetProperty("wait").GetInt32()+800;
            var reel=await d.Gonder(e,1,"{\"type\":\"fish.reel\",\"ok\":true}",t,920);
            if(!reel.Tamam || !reel.SonucJson.Contains("\"ok\":true")) throw new Exception("Olta");
            durum=reel.DurumJson;
            await Tik("balik","Sat");
            foreach(var tip in new[]{"arena.list","clan.search","market.list"}){
                var r=await d.Gonder(e,1,"{\"type\":\""+tip+"\"}",t+=5000,127);
                if(r.Tamam || (r.Kod!="locked" && r.Kod!="too-new")) throw new Exception(tip+" "+r.Kod);
            }
            Console.WriteLine("Posta, arkadaşlar, yerel sohbet, olta, satış ve erişim kilitleri GEÇTİ");
            Console.WriteLine("Sefer / 300 aşama / keşif / takvim / şehir menüleri GEÇTİ");
            var once=(await Menu("canta")).GetProperty("rows").EnumerateArray().First(x=>x.GetProperty("takili").GetBoolean());
            var id=once.GetProperty("esyaId").GetInt32();
            string ikon=once.GetProperty("ikon").GetString();
            if(string.IsNullOrEmpty(ikon) || ikon.Contains(':')) throw new Exception("Çanta simgesi");
            await Tik("canta","Çıkar");
            foreach(var menu in new[]{"canta","anvil"}) {
                var ayni=(await Menu(menu)).GetProperty("rows").EnumerateArray().Single(x=>x.GetProperty("esyaId").GetInt32()==id);
                if(ayni.GetProperty("takili").GetBoolean() || ayni.GetProperty("ikon").GetString()!=ikon) throw new Exception("Çanta ve örs eşleşmiyor");
            }
            Console.WriteLine("Çanta ve örs / simge ve donanım durumu GEÇTİ");
            await Tik("canta","Kuşan");
            await Tik("wheel","Çevir");
            await Tik("iksir","Satın al");
            await Tik("anvil","Güçlendir");
            Console.WriteLine("13 öğretici adımı / 10 panel / yeniden açma / kuşanma / çark / iksir / örs GEÇTİ");
        }
        finally { await d.Kapat(); Directory.Delete(klasor,true); }
    }
}
