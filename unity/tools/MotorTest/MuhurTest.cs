using System;
using System.Collections.Generic;
using System.Linq;
using Korant.Motor;

static class MuhurTest
{
    public static void Sina(Dictionary<string,string> mod,string kurulum)
    {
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
