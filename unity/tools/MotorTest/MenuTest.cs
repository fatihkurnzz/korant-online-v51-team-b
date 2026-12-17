using System;
using System.Collections.Generic;
using System.Text.Json;
using System.Threading.Tasks;
using System.IO;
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
            await Tik("canta","Çıkar");
            await Tik("canta","Kuşan");
            await Tik("wheel","Çevir");
            await Tik("iksir","Satın al");
            await Tik("anvil","Güçlendir");
            Console.WriteLine("13 öğretici adımı / 10 panel / yeniden açma / kuşanma / çark / iksir / örs GEÇTİ");
        }
        finally { await d.Kapat(); Directory.Delete(klasor,true); }
    }
}
