using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Nodes;
using Korant.Motor;

static class IksirTest
{
    public static void Sina(Dictionary<string,string> mod,string kaynak)
    {
        // Geçici savaşta ilk düşman turu kahramanı can eşiğinin altına indirir.
        var k=JsonNode.Parse(kaynak);
        var grup=k["party"].AsArray();
        while(grup.Count>1) grup.RemoveAt(1);
        grup[0]["def"]=10;
        foreach(var dalga in k["waves"].AsArray())
            foreach(var hedef in dalga.AsArray()) hedef["maxHp"]=5000;
        foreach(bool acik in new[]{true,false})
        {
            var m=SavasMotoru.Olustur(mod,k.ToJsonString());
            m.Baslat();
            var ilk=m.OtoSecim(acik);
            var adim=m.Ilerle(ilk.BeceriId,ilk.HedefId);
            int id=adim.Bekleyen.Value;
            BirimDurumu Aktif()=>m.Birimler().Single(x=>x.Id==id);
            if(m.Beceriler(id).Count(x=>x.Temel)!=1 || m.Birimler().Count(x=>x.Taraf=="A")!=1)
                throw new Exception("T58 gerçek kadro ve temel saldırı");
            var once=Aktif();
            if(once.Can>=once.CanMax*.4 || once.CanIksiri!=2 || !m.IksirIcilebilir(id,"hp"))
                throw new Exception("T16 düşük can örneği");
            var sec=m.OtoSecim(acik);
            if((sec.BeceriId=="@hp")!=acik || Aktif().CanIksiri!=2)
                throw new Exception("T16 oto iksir tercihi");
            // Kapalı tercih elle içmeyi engellemez. İksir oyuncunun sırasını harcamaz.
            var ic=m.Ilerle("@hp",0);
            var sonra=Aktif();
            if(ic.Bekleyen!=id || sonra.Can<=once.Can || sonra.CanIksiri!=1 ||
                sonra.ManaIksiri!=once.ManaIksiri || m.IksirIcilebilir(id,"hp"))
                throw new Exception("T16 adet, sıra veya bekleme");
        }
        Console.WriteLine("T16 · düşük can, açık ve kapalı oto iksir, elle kullanım, kalan adet ve bekleme GEÇTİ");
    }
}
