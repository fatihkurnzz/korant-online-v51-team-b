using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Nodes;
using Korant.Motor;

static class MuhurTest
{
    public static void Sina(Dictionary<string,string> mod,string kurulum)
    {
        // Yeni oluşturulan geçici deponun kopyasında yalnız yönlendirmeyi sınar.
        // Gerçek bir Mühürlü Oda açma veya ödül hakkı testi değildir.
        var dunya=DunyaMotoru.Olustur(mod);
        var ortam=new DunyaOrtami { Simdi=1800000000000, Tohum=3, Botlar=false };
        if(!dunya.HesapIslemi("local","char.create","{\"name\":\"Elara\",\"race\":\"sancak\",\"cls\":\"warrior\"}",ortam).Tamam)
            throw new Exception("Örnek karakter");
        var depo=JsonNode.Parse(dunya.DepoJson());
        var p=depo["players"][0]["state"];
        var savas=JsonNode.Parse(kurulum);
        savas["id"]=1; savas["mode"]="seal"; savas["kor"]=1;
        savas["acts"]=new JsonArray(); savas["nz"]=new JsonArray();
        savas["opts"]=new JsonObject {["runes"]=1};
        p["battle"]=savas;
        dunya.DepoYukle(depo.ToJsonString());
        var oda=dunya.SavasOku(1);
        if(!oda.Muhurlu) throw new Exception("Rünlü kayıt normal savaş ekranına yönlendirildi");
        var tahta=SavasMotoru.Olustur(mod,oda.Kurulum);
        tahta.Baslat();
        if(tahta.Taslar().Length!=49) throw new Exception("Mühürlü Oda tahtası");
        foreach(string kip in new[]{"stage","worm","arena","live","banner","siege","feud","duel","pk","anit","coop"})
        {
            savas["mode"]=kip;
            dunya.DepoYukle(depo.ToJsonString());
            var k=dunya.SavasOku(1);
            if(k.Kip!=kip || k.Muhurlu) throw new Exception("Kip geçişi "+kip);
            foreach(int hiz in new[]{0,1,2,3,4})
                if(k.Hiz(hiz)!=((kip=="stage"||kip=="worm") && (hiz==2||hiz==3)?hiz:1))
                    throw new Exception("Savaş hızı "+kip);
        }
        Console.WriteLine("T14 · Rünlü kayıt, normal savaş ve 11 kipte hız izni GEÇTİ");
        // Yalnız kurulum örneği. Oyuncu kaydına veya kilitlerine yazılmaz.
        string json=kurulum.Insert(kurulum.IndexOf('{')+1,"\"runes\":1,");
        var ilk=SavasMotoru.Olustur(mod,json);
        var tekrar=SavasMotoru.Olustur(mod,json);
        var sonuc=ilk.Baslat(); tekrar.Baslat();
        int i=0;
        while(sonuc.Bitti==null && i<500)
        {
            var t=ilk.Taslar();
            if(t.Length!=49 || t.Any(x=>x<0||x>4) || ilk.Eslesir(0,48)) throw new Exception("Tahta");
            var h=ilk.OtoSecim();
            int a=h.HedefId/49,b=h.HedefId%49;
            if(h.BeceriId!="@rune" || !ilk.Eslesir(a,b) || !ilk.Eslesir(b,a)) throw new Exception("Rün seçimi");
            uint nz=(uint)++i;
            sonuc=ilk.Ilerle(h.BeceriId,h.HedefId,nz);
            var r=tekrar.Ilerle(h.BeceriId,h.HedefId,nz);
            if(r.OlaylarJson!=sonuc.OlaylarJson || !tekrar.Taslar().SequenceEqual(ilk.Taslar())) throw new Exception("Rün tekrar farkı");
        }
        if(i==0 || sonuc.Bitti==null) throw new Exception("Rün savaş sonu");
        Console.WriteLine("Mühürlü Oda / örnek savaş / "+i+" hamle / 49 hücre / tekrar GEÇTİ");
    }
}
