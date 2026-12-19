// Üçüncü tur iş 4 · U4-3 taslak kuralı. UT4_taslak ürün yamasına bağlıdır (DefterDuzeni.TaslakKorunur).
// Yalnız sentetik geçici dünya kullanılır.
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using Korant.Motor;

static partial class Program
{
    static partial void TaslakKos(Dictionary<string,string> mod) =>
        Kos("U4-3 Reddedilen klan adı ve sohbet iletisinde taslak, iki halk",()=>Taslak(mod));

    static void Taslak(Dictionary<string,string> mod)
    {
        // Saf kural tablosu: sohbet yalnız kendi kanalında, klan adı yalnız yazıdan gelen ad retlerinde.
        Bekle(DefterDuzeni.TaslakKorunur("chat.send","chat-fast","sohbet:g",true),"Sohbet reddi");
        Bekle(DefterDuzeni.TaslakKorunur("chat.send","blocked","sohbet:p:2:Elara",false),"Özel ileti reddi");
        Bekle(!DefterDuzeni.TaslakKorunur("chat.send","chat-fast","sosyal",true),"Başka kanala taşıma");
        Bekle(!DefterDuzeni.TaslakKorunur("chat.send","chat-fast",null,true),"Bölümsüz");
        foreach(var kod in new[]{"bad-name","name-taken"})
        {
            Bekle(DefterDuzeni.TaslakKorunur("clan.create",kod,"sosyal",true),"Klan adı reddi "+kod);
            Bekle(!DefterDuzeni.TaslakKorunur("clan.create",kod,"sosyal",false),"Yazıdan gelmeyen klan komutu "+kod);
        }
        foreach(var kod in new[]{"in-clan","no-akce","locked","busy"})
            Bekle(!DefterDuzeni.TaslakKorunur("clan.create",kod,"sosyal",true),"Ad dışı ret "+kod);
        foreach(var tur in new[]{"clan.settings","clan.donate","market.sell","realm.announce"})
            Bekle(!DefterDuzeni.TaslakKorunur(tur,"bad-name","sosyal",true),"Başka yazı alanı "+tur);

        // Gerçek motor: aynı adla ikinci kuruluş ve kısa ad reddedilir, Akçe düşmez. Bu kodlarda yazı geri açılmalı.
        foreach(string halk in new[]{"sancak","ocak"})
        {
            var d=new Dunya(mod);
            d.Karakter("Elara",halk,"mage");
            d.Karakter("Doruk",halk,"warrior");
            for(int i=1;i<=2;i++) d.Yap(i,"{\"type\":\"tut.skip\"}");
            d.Hazirla(25,15000);
            string ad=halk=="sancak"?"Ay Işığı":"Kızıl Dağ";
            var kur=d.Ac(2,"sosyal").sayfa["rows"].AsArray().Single(x=>(string)x["hedef"]=="yaz:klan");
            Bekle(((string)kur["uyari"]).Contains("5000 Akçe"),"Kuruluş onayı");
            d.Yap(1,JsonSerializer.Serialize(new{type="clan.create",name=ad}));
            foreach(var (metin,kod) in new[]{(ad,"name-taken"),(ad.ToUpperInvariant(),"name-taken"),("Ay","bad-name"),(" a ","bad-name")})
            {
                var r=d.Ham(2,JsonSerializer.Serialize(new{type="clan.create",name=metin}));
                Bekle(!r.Tamam && r.Kod==kod,halk+" "+metin+" beklenen "+kod+" gelen "+r.Kod);
                Bekle(DefterDuzeni.TaslakKorunur("clan.create",r.Kod,"sosyal",true),"Taslak geri açılmalı "+kod);
                Bekle((int)d.Durum(2)["akce"]==15000 && d.Durum(2)["clan"]==null,"Retten sonra Akçe ve üyelik");
            }
            d.Yap(2,JsonSerializer.Serialize(new{type="clan.create",name=ad+" İki"}));
            Bekle((int)d.Durum(2)["akce"]==10000,"Düzeltilmiş adla tek ödeme");
        }
    }
}
