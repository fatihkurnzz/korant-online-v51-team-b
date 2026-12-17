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
            var r=savas.Baslat();
            int i=0;
            while(r.Bitti==null && i<310)
            {
                var h=savas.OtoSecim();
                saat.Simdi+=1000;
                var hamle=Yap(m.Hamle(b.Id,i++,h.BeceriId,h.HedefId));
                r=savas.Ilerle(h.BeceriId,h.HedefId,m.Nonce(hamle.SonucJson));
                if(i!=1) continue;
                m=DunyaMotoru.Olustur(mod,m.DepoJson());
                var k=m.SavasOku(1);
                Bekle(k.Id==b.Id && k.Kurulum==b.Kurulum && k.Gecmis.Count==1,"Başlamış savaş "+kip);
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
            Bekle(((string)kart["puan"]).StartsWith(kip=="arena"?"Meydan · ":"Hisar · "+s["score"]+" ") &&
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
