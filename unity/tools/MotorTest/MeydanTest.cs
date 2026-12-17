using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

// Seviye ve kaynaklar geçici kayıtta hazırlanır. Rakipler, klan, haklar ve sonuçlar dispatch'ten gelir.
static class MeydanTest
{
    const long Baslangic=1800000000000, Acilis=1800118800000, Kapanis=1800120600000;
    static void Bekle(bool dogru,string konu)
    {
        if(!dogru) throw new Exception("T25 · "+konu);
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        Dene(mod,"sancak","warrior");
        Dene(mod,"ocak","mage");
    }

    static void Dene(Dictionary<string,string> mod,string halk,string sinif)
    {
        var m=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami { Simdi=Baslangic,Tohum=37,Botlar=false };
        DunyaSonucu Yap(string komut)
        {
            saat.Tohum++;
            var r=m.Gonder(1,komut,saat);
            Bekle(r.Tamam,komut+" · "+r.Kod+" "+r.Mesaj);
            return r;
        }
        JsonNode Durum()=>JsonNode.Parse(m.OyuncuJson(1));
        void Red(string komut,string kod)
        {
            var once=Durum();
            var r=m.Gonder(1,komut,saat);
            Bekle(!r.Tamam && r.Kod==kod,kod+" yerine "+r.Kod+" "+komut);
            var sonra=Durum();
            foreach(var k in new[]{"akce","energy","daily","weekly","battle","arena","items","san","yakut"})
                Bekle(JsonNode.DeepEquals(once[k],sonra[k]),kod+" sonrası "+k);
        }
        void Kur(Action<JsonNode> ayarla)
        {
            var d=JsonNode.Parse(m.DepoJson());
            ayarla(d["players"][0]["state"]);
            m.DepoYukle(d.ToJsonString());
        }
        JsonNode Menu(string k,DunyaSonucu r)=>JsonNode.Parse(m.Menu(r.DurumJson,k,saat.Simdi,r.SonucJson));
        JsonNode Ac(string k)=>Menu(k,Yap(ToplulukSorgusu.Oku(k)));
        string Komut(JsonNode x)=>(string)x["komut"];
        string Ad(JsonNode x)=>(string)x["ad"];
        JsonNode Satir(JsonNode menu,string bas)=>menu["rows"].AsArray().Single(x=>Ad(x).StartsWith(bas));
        string Giris(JsonNode satir)
        {
            string komut=Komut(satir);
            Bekle(!string.IsNullOrEmpty(komut) && !string.IsNullOrEmpty((string)satir["uyari"]),"Onay eksik "+satir);
            var onay=new TekOnay<string>();
            onay.Ac(komut);
            onay.Vazgec();
            Bekle(onay.Al()==null,"Vazgeç");
            onay.Ac(komut);
            var tek=onay.Al();
            Bekle(tek==komut && onay.Al()==null,"Tek giriş");
            return tek;
        }
        JsonNode Oyna(string kip)
        {
            var b=m.SavasOku(1);
            Bekle(b.Kip==kip && !b.Muhurlu && b.Hiz(3)==1,"Kip ve hız "+kip);
            var savas=SavasMotoru.Olustur(mod,b.Kurulum);
            var noktalar=new List<string>();
            void Oku(AdimSonucu x)
            {
                Bekle(x.Anit==null,"Anıt kipleri ayrımı");
                foreach(var olay in x.Olaylar.Where(t=>(string)t["t"]=="bannerPoint"))
                {
                    Bekle(kip=="banner" && (double)olay["n"]==noktalar.Count,"Nokta sırası");
                    noktalar.Add((string)olay["winner"]);
                }
            }
            var r=savas.Baslat();
            Oku(r);
            int i=0;
            while(r.Bitti==null && i<310)
            {
                if(kip=="live")
                {
                    bool uzun=i%2!=0;
                    int sn=b.HamleSuresi(uzun);
                    var sayac=new CanliHamleSaati();
                    Bekle(sn==(uzun?30:15) && !sayac.Doldu(saat.Simdi),"Canlı hamle süresi");
                    sayac.Ac(saat.Simdi,sn);
                    Bekle(sayac.Kalan(saat.Simdi)==sn,"İlk saniye");
                    saat.Simdi+=sn*1000;
                    Bekle(!sayac.Doldu(saat.Simdi-1) && sayac.Kalan(saat.Simdi-1)==1 &&
                        sayac.Doldu(saat.Simdi) && sayac.Kalan(saat.Simdi)==0,"Otomatik hamle sınırı");
                    sayac.Kapat();
                    Bekle(!sayac.Etkin && !sayac.Doldu(saat.Simdi+1000),"İkinci hamleyi tetikleme");
                }
                else saat.Simdi+=1000;
                var h=savas.OtoSecim();
                var hamle=Yap(m.Hamle(b.Id,i++,h.BeceriId,h.HedefId));
                r=savas.Ilerle(h.BeceriId,h.HedefId,m.Nonce(hamle.SonucJson));
                Oku(r);
                if(i!=1) continue;
                m=DunyaMotoru.Olustur(mod,m.DepoJson());
                var k=m.SavasOku(1);
                Bekle(k.Id==b.Id && k.Kurulum==b.Kurulum && k.Gecmis.Count==1,"Başlamış savaş "+kip);
                Bekle(k.HamleSaniyesi==b.HamleSaniyesi && k.HamleSaniyesi==(kip=="live"?15:0),"Hamle süresi kaydı");
                var ilk=k.Gecmis[0];
                savas=SavasMotoru.Olustur(mod,k.Kurulum);
                savas.Baslat();
                var devam=savas.Ilerle(ilk.Beceri,ilk.Hedef,ilk.Nonce);
                Bekle(devam.OlaylarJson==r.OlaylarJson && devam.Bitti==r.Bitti,"İlk hamle "+kip);
                r=devam;
            }
            Bekle(i>0 && r.Bitti!=null,"Savaş bitti "+kip);
            string bitir=JsonSerializer.Serialize(new{type="battle.finish",id=b.Id,actions=Array.Empty<int>()});
            var sonuc=Yap(bitir);
            var s=JsonNode.Parse(sonuc.SonucJson);
            Bekle((bool)s["win"]==(r.Bitti=="A") && m.SavasOku(1)==null,"Sonuç "+kip);
            var kart=Menu("savasOdulu",sonuc);
            if(kip=="banner")
            {
                int puan=noktalar.Count(x=>x=="A");
                Bekle(noktalar.Count==3 && noktalar.SequenceEqual(s["pointResults"].AsArray().Select(x=>(string)x)) &&
                    (int)s["points"]==puan && (int)s["stars"]==puan,"Noktalar ve yıldızlar");
                Bekle((int)s["loot"].AsArray().Single(x=>(string)x["t"]=="san")["n"]==10+puan*20,"Şan ödülü");
                var ad=noktalar.Select((x,j)=>(j+1)+". "+(x=="A"?"Zafer":x=="B"?"Yenilgi":"Berabere"));
                Bekle((string)kart["ayrinti"]==string.Join(" · ",ad) && (string)kart["puan"]=="Sancak · "+puan+"/3 nokta"
                    && (bool)kart["berabere"]==(r.Bitti=="D"),"Üç raunt kartı");
            }
            else if(kip=="live")
            {
                var son=Durum();
                int puan=(int)s["rating"];
                Bekle((string)kart["puan"]=="Canlı · "+(puan>0?"+":"")+puan+" puan · Toplam "+(1000+puan) &&
                    (bool)kart["berabere"]==(r.Bitti=="D") && ((int?)son["arena"]["live"]??1000)==1000+puan,"Canlı puan");
                if(r.Bitti!="D") Bekle((int)s["loot"].AsArray().Single(x=>(string)x["t"]=="san")["n"]==(r.Bitti=="A"?45:12),"Canlı Şan");
            }
            else Bekle(((string)kart["puan"]).StartsWith(kip=="arena"?"Meydan · ":"Hisar · "+s["score"]+" ") &&
                (bool)kart["berabere"]==(r.Bitti=="D"),"Sonuç kartı "+kip);
            m.DepoYukle(m.DepoJson());
            Red(bitir,"no-battle");
            Console.WriteLine($"T25/T40 · {halk} {kip} · {i} hamle · {r.Bitti} · ilk hamleden dönüş ve tek ödeme GEÇTİ");
            return s;
        }

        var arg=JsonSerializer.Serialize(new{name="Elara",race=halk,cls=sinif});
        Bekle(m.HesapIslemi("local","char.create",arg,saat).Tamam,"Karakter");
        Yap("{\"type\":\"ping\"}");
        Kur(p=>{p["tut"]["end"]=Baslangic;p["lvl"]=11;p["akce"]=50000;});
        Red(ToplulukSorgusu.Oku("arena"),"locked");
        Kur(p=>p["lvl"]=12);
        var ilkListe=Ac("arena");
        var once=Durum();
        var rakipler=once["arena"]["opp"].AsArray();
        Bekle(rakipler.Count==3 && rakipler.All(x=>(string)x["faction"]!=halk) && (int)once["akce"]==50000,"Ücretsiz ilk liste");
        Bekle((long)ilkListe["yenile"]==Baslangic+900000 && (string)ilkListe["sayac"]=="Ücretsiz yenilemeye" && Ad(ilkListe["rows"][0]).Contains("10 hak"),"Meydan süresi ve hak");
        for(int i=0;i<3;i++)
        {
            var sec=ilkListe["rows"][i+1];
            Bekle(Ad(sec).StartsWith((string)rakipler[i]["name"]) && (int)JsonNode.Parse(Giris(sec))["opp"]==i,"Rakip konumu");
        }
        string yenile=Giris(Satir(ilkListe,"Rakipleri yenile"));
        var taban=m.DepoJson();
        Kur(p=>p["akce"]=99);
        Bekle(Komut(Satir(Ac("arena"),"Rakipleri yenile"))=="","Yetersiz Akçe");
        Red(yenile,"no-akce");
        m.DepoYukle(taban);
        saat.Simdi+=899999;
        var yeni=Yap(yenile);
        Bekle((int)Durum()["akce"]==49900 && (long)Menu("arena",yeni)["yenile"]==saat.Simdi+900000,"Ücretli yenileme");
        m.DepoYukle(taban);
        saat.Simdi++;
        var bedelsiz=Satir(Ac("arena"),"Rakipleri yenile");
        Bekle(Ad(bedelsiz).Contains("Ücretsiz"),"15 dakika");
        var ekran=Menu("arena",Yap(Giris(bedelsiz)));
        Bekle((int)Durum()["akce"]==50000,"Bedelsiz yenileme");
        var hedef=ekran["rows"][2];
        string savas=Giris(hedef);
        var rakip=Durum()["arena"]["opp"][1];
        var liste=m.DepoJson();
        Kur(p=>p["daily"]["arena"]=10);
        Bekle(Komut(Ac("arena")["rows"][2])=="","Hak bitti");
        Red(savas,"no-ticket");
        Kur(p=>p["daily"]["arenaBonus"]=2);
        Bekle(Ad(Ac("arena")["rows"][0]).Contains("2 hak"),"Eski ek hak");
        m.DepoYukle(liste);
        Kur(p=>p["arena"]["opp"][1]["faction"]=halk);
        Red(savas,"same-race");
        m.DepoYukle(liste);
        Bekle(rakip["id"]!=null,"Rakip kimliği");
        Kur(p=>p["daily"]["vs"]=new JsonObject{[rakip["id"].ToString()]=3});
        Bekle((string)Ac("arena")["rows"][2]["etiket"]=="Rakip sınırı","Aynı rakip");
        Red(savas,"same-opponent");
        m.DepoYukle(liste);
        var gecmis=JsonNode.Parse(m.Menu(Durum().ToJsonString(),"arena",saat.Simdi,yeni.SonucJson));
        Bekle(Komut(gecmis["rows"][2])=="","Eski listenin rakibi seçilemez");
        var giris=JsonNode.Parse(Yap(savas).DurumJson);
        Bekle((string)giris["battle"]["ref"]["name"]==(string)rakip["name"] && (int)giris["daily"]["arena"]==1 &&
            giris["arena"]["opp"].AsArray().Count==2 && (int)giris["energy"]==(int)once["energy"],"Seçilen rakip ve tek hak");
        var sonuc=Oyna("arena");
        Bekle((int)Durum()["arena"]["rating"]==(int)giris["arena"]["rating"]+(int)sonuc["rating"] &&
            (int)Durum()["daily"]["arena"]==1,"Meydan puanı");
        Console.WriteLine("T25 · "+halk+" · 3 rakip, liste sınırı 899999/900000 ms, 100/0 Akçe ve haklar GEÇTİ");

        // Sonuç kartı için örnek veri, kayıt değişmez.
        var ornek=JsonSerializer.Serialize(new {mode="banner",points=1,draw=true,pointResults=new[]{"A","D","B"}});
        var beraberlik=JsonNode.Parse(m.Menu(m.OyuncuJson(1),"savasOdulu",saat.Simdi,ornek));
        Bekle((bool)beraberlik["berabere"] && (string)beraberlik["ayrinti"]=="1. Zafer · 2. Berabere · 3. Yenilgi","Beraberlik kartı");
        var tabanSancak=m.DepoJson();
        var oncekiSaat=saat.Simdi;
        var oncekiTohum=saat.Tohum;
        const string sancak="{\"type\":\"battle.start\",\"mode\":\"banner\"}";
        JsonNode Karsilasma(string k="banner")=>JsonNode.Parse(m.Menu(m.OyuncuJson(1),k,saat.Simdi));
        Bekle((string)Satir(ilkListe,"Sancak Savaşı")["hedef"]=="banner","Meydan yolu");
        Kur(p=>p["lvl"]=39);
        Bekle((string)Karsilasma()["rows"][0]["etiket"]=="Sv. 40 gerekli","Sancak kilidi");
        Red(sancak,"locked");
        Kur(p=>{ p["lvl"]=40; p["daily"]["banner"]=4; });
        var on=Karsilasma();
        Bekle((int)on["vs"]["kalan"]==1 && (string)on["vs"]["dost"]=="anit_"+halk &&
            (string)on["rows"][2]["hedef"]=="bannerKurallar" && (long)on["yenile"]>saat.Simdi &&
            Karsilasma("bannerKurallar")["rows"].AsArray().Count==6,"Sancak ekranı");
        Bekle(Giris(on["rows"][0])==sancak,"Sancak onayı");
        Yap(sancak);
        Oyna("banner");
        Bekle((int)Durum()["daily"]["banner"]==5 && (int)Durum()["daily"]["arena"]==1 &&
            (string)Karsilasma()["rows"][0]["etiket"]=="Hak bitti","Bağımsız son hak");
        Red(sancak,"daily-limit");
        saat.Simdi=(long)on["yenile"];
        Yap("{\"type\":\"ping\"}");
        Bekle((int)Karsilasma()["vs"]["kalan"]==5,"Gün devri");
        m.DepoYukle(tabanSancak);
        saat.Simdi=oncekiSaat;
        saat.Tohum=oncekiTohum;

        const long ogle=1800007200000, aksam=ogle+8*3600000;
        const string ara="{\"type\":\"live.find\"}", canli="{\"type\":\"battle.start\",\"mode\":\"live\"}";
        JsonNode Sureli(bool uzun=false)=>JsonNode.Parse(m.Menu(m.OyuncuJson(1),"canli",saat.Simdi,uzun?"{\"uzun\":true}":"{}"));
        Bekle((string)Satir(ilkListe,"Canlı Meydan")["hedef"]=="canli","Canlı Meydan yolu");
        Kur(p=>p["lvl"]=29);
        saat.Simdi=ogle;
        Bekle((string)Sureli()["rows"][0]["etiket"]=="Sv. 30 gerekli","Canlı kilit");
        Red(ara,"locked");
        Kur(p=>{p["lvl"]=30;p["daily"]["arena"]=9;});
        var sonHak=m.DepoJson();
        foreach(long an in new[]{ogle,aksam})
        {
            m.DepoYukle(sonHak);
            saat.Simdi=an-1;
            var kapali=Sureli();
            Bekle(Komut(kapali["rows"][0])=="" && (long)kapali["yenile"]==an,"Açılış öncesi");
            Red(ara,"closed");
            saat.Simdi=an;
            Red(canli,"no-opponent");
            var pano=Sureli();
            Bekle((long)pano["yenile"]==an+3600000 && Komut(pano["rows"][0])==ara,"Canlı saat aralığı");
            Yap(ara);
            var aday=Durum()["arena"]["liveOpp"];
            var hazir=m.DepoJson();
            Bekle(aday!=null && (string)aday["faction"]!=halk && (int)Durum()["daily"]["arena"]==9,"Ücretsiz eşleşme");
            Bekle(Giris(Sureli()["rows"][1])==canli && ((string)Sureli(true)["rows"][1]["uyari"]).Contains("30 sn") &&
                (string)Sureli()["rows"][2]["hedef"]=="canliSure","Kurallar ve süre uzatma");
            Kur(p=>p["arena"]["liveOpp"]["faction"]=halk);
            Bekle(Komut(Sureli()["rows"][1])=="","Aynı halk");
            Red(canli,"same-race");
            m.DepoYukle(hazir);
            Kur(p=>p["daily"]["vs"]=new JsonObject{[aday["id"].ToString()]=3});
            Bekle((string)Sureli()["rows"][1]["etiket"]=="Rakip sınırı","Rakip kısıtı");
            Red(canli,"same-opponent");
            m.DepoYukle(hazir);
            Kur(p=>p["daily"]["arena"]=10);
            Red(ara,"no-ticket");
            Red(canli,"no-ticket");
            m.DepoYukle(hazir);
            saat.Simdi=an+3600000;
            Bekle(Komut(Sureli()["rows"][1])=="","Süresi dolan eşleşme");
            Red(canli,"closed");
            saat.Simdi--;
            Yap(canli);
            Bekle(Durum()["arena"]["liveOpp"]==null && (int)Durum()["daily"]["arena"]==10,"Tek hakla başlama");
            Oyna("live");
            Bekle((int)Durum()["arena"]["rating"]==(int)sonuc["rating"]+(int)giris["arena"]["rating"] &&
                (int)Durum()["daily"]["arena"]==10,"Meydan puanı korunur, hak paylaşılır");
        }
        m.DepoYukle(tabanSancak);
        saat.Simdi=oncekiSaat;
        saat.Tohum=oncekiTohum;
        // Aynı haftanın serbest saldırıları ve Cumartesi kuşatması ayrı sayaçlardır.
        const string kusatma="{\"type\":\"battle.start\",\"mode\":\"siege\"}";
        Kur(p=>p["lvl"]=40);
        Red(kusatma,"no-clan");
        Kur(p=>p["lvl"]=39);
        Yap("{\"type\":\"clan.create\",\"name\":\"Ay Işığı\"}");
        var av=Ac("k_av");
        Bekle(Komut(Satir(av,"Haftalık saldırı"))=="" && (string)Satir(av,"Haftalık saldırı")["etiket"]=="Sv. 40","Hisar seviye kilidi");
        Red(kusatma,"locked");
        Kur(p=>{
            p["lvl"]=65;
            var h=p["heroes"].AsObject().First().Value;
            h["pts"][sinif=="mage"?"mp":"str"]=120;
            h["pts"]["vit"]=70;
            var canta=p["items"].AsArray();
            foreach(string yuva in new[]{"wr","helm","chest","legs","gloves","boots"})
            {
                string esya=yuva=="wr"?(sinif=="mage"?"w:staff:7":"w:sword2:7"):"a:"+sinif+":7:"+yuva;
                canta.Add(new JsonObject{["id"]=canta.Count+1,["b"]=esya,["g"]=2,["p"]=8});
                h["eq"][yuva]=canta.Count;
            }
            p["nextItem"]=canta.Count+1;
        });
        saat.Simdi=Acilis-1;
        av=Ac("k_av");
        Bekle((long)av["yenile"]==Acilis && Ad(Satir(av,"Haftalık saldırı")).Contains("3 hak"),"Pencere açılışı");
        string hisar=(string)Satir(av,"Hisar takvimi")["hedef"];
        var bilgi=Ac(hisar);
        Bekle(hisar=="hisar" && (long)bilgi["yenile"]==Acilis && Ad(bilgi["rows"][0]).Contains("20:00–20:30"),"Hisar takvimi");
        var klan=m.DepoJson();
        var erken=JsonNode.Parse(Yap(Giris(Satir(av,"Haftalık saldırı"))).DurumJson);
        Bekle((int)erken["weekly"]["siege"]==1 && (string)erken["battle"]["ref"]=="siege","Haftalık bedel");
        m.DepoYukle(klan);
        Kur(p=>p["weekly"]["siege"]=3);
        Bekle(Komut(Satir(Ac("k_av"),"Haftalık saldırı"))=="","Haftalık hak kilidi");
        Red(kusatma,"weekly-limit");
        saat.Simdi=Acilis;
        av=Ac("k_av");
        Bekle((long)av["yenile"]==Kapanis && Ad(Satir(av,"Hisar kuşatması")).Contains("5 hak"),"Bağımsız kuşatma hakları");
        var etkin=m.DepoJson();
        Kur(p=>p["weekly"]["hisar"]=5);
        Bekle(Komut(Satir(Ac("k_av"),"Hisar kuşatması"))=="","Kuşatma hakkı bitti");
        Red(kusatma,"weekly-limit");
        m.DepoYukle(etkin);
        var oda=JsonNode.Parse(Yap(Giris(Satir(av,"Hisar kuşatması"))).DurumJson);
        Bekle((int)oda["weekly"]["siege"]==3 && (int)oda["weekly"]["hisar"]==1 &&
            (string)oda["battle"]["ref"]=="hisar:2976" && oda["battle"]["waves"].AsArray().Count==4,"Kuşatma girişi");
        var sonucHisar=Oyna("siege");
        int puan=(int)sonucHisar["score"];
        Bekle(puan>0,"Kuşatma puanı senaryosu");
        var tablo=Ac(hisar);
        Bekle((long)tablo["yenile"]==Kapanis && Ad(Satir(tablo,"Kalan saldırı")).Contains("4 · Sonuç 20:45"),"Kuşatma takvimi");
        Bekle(Ad(Satir(tablo,"Kuşatma puanı"))=="Kuşatma puanı "+puan+" · Katkın "+puan,"Klan puanı "+puan);
        Bekle(Ad(Satir(Ac("k_av"),"Hisar ·")).Contains("· "+puan+" klan puanı"),"Haftalık klan puanı");
        saat.Simdi=Kapanis;
        var bekleme=Ac(hisar);
        Bekle(Komut(Satir(Ac("k_av"),"Haftalık saldırı"))=="" && (long)bekleme["yenile"]==Kapanis+900000 &&
            Ad(bekleme["rows"][0])=="Kuşatma bitti · Sonuç 20:45 TSİ","Pencere kapandı");
        saat.Simdi+=900000;
        var son=Ac(hisar);
        Bekle((long)son["yenile"]>saat.Simdi && Ad(Satir(son,"Hisar sahibi")).Contains("Ay Işığı") && Ad(Satir(son,"1. Ay Işığı")).Contains(puan+" puan"),"Kuşatma sonucu");
        saat.Simdi=1800219600000;
        Bekle(Ad(Satir(Ac("k_av"),"Haftalık saldırı")).Contains("3 hak"),"Yeni haftanın hakları");
        Console.WriteLine($"T25 · {halk} · iki Hisar sayacı, {puan} puan, 20.00, 20.30, 20.45 ve hafta devri GEÇTİ");
    }
}
