using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Nodes;
using Korant.Motor;

static class IksirTest
{
    public static void Sina(Dictionary<string,string> mod,string kaynak)
    {
        ManaSina(mod,kaynak);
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

    static void ManaSina(Dictionary<string,string> mod, string kaynak)
    {
        var k=JsonNode.Parse(kaynak);
        var grup=k["party"].AsArray();
        while(grup.Count>1) grup.RemoveAt(1);
        foreach(var dalga in k["waves"].AsArray())
            foreach(var hedef in dalga.AsArray()) hedef["maxHp"]=5000;
        // Aynı açık yeteneğin geçici bedeliyle 160 üzerinden 24 ve 23 mana bırak.
        grup[0]["mpr"]=0;
        foreach(int kalan in new[]{24,23})
        foreach(int adet in new[]{0,2})
        {
            grup[0]["mpc"]["siper5"]=160-kalan;
            grup[0]["pot"]["mp"]=adet;
            var m=SavasMotoru.Olustur(mod,k.ToJsonString());
            int id=m.Baslat().Bekleyen.Value;
            var ilk=m.OtoSecim();
            var secilen=m.Beceriler(id).Single(s=>s.Id==ilk.BeceriId);
            if(ilk.BeceriId!="siper5" || secilen.Ad!="Bağlama" || secilen.MpBedeli!=160-kalan ||
               string.IsNullOrWhiteSpace(secilen.Aciklama))
                throw new Exception("T16 başlangıç becerisi");
            var adim=m.Ilerle(ilk.BeceriId,ilk.HedefId);
            BirimDurumu Aktif()=>m.Birimler().Single(x=>x.Id==id);
            var once=Aktif();
            if(adim.Bekleyen!=id || once.Mp!=kalan || once.MpMax!=160 || once.Can<=once.CanMax*.4 ||
               m.IksirIcilebilir(id,"mp")!=(adet>0))
                throw new Exception("T16 mana örneği");
            foreach(bool acik in new[]{true,false,true})
                if((m.OtoSecim(acik).BeceriId=="@mp")!=(acik && kalan<24 && adet>0) || Aktif().ManaIksiri!=adet)
                    throw new Exception("T16 mana eşiği veya stok");
            if(adet==0) continue;
            var ic=m.Ilerle("@mp",0);
            var sonra=Aktif();
            if(ic.Bekleyen!=id || sonra.Mp<=kalan || sonra.ManaIksiri!=1 ||
               sonra.CanIksiri!=once.CanIksiri || m.IksirIcilebilir(id,"mp"))
                throw new Exception("T16 mana tüketimi veya bekleme");
        }
        Console.WriteLine("T16 · %15 sınırı, altı, boş stok, elle kullanım ve otomatik tercih değişimi GEÇTİ");
    }
}
