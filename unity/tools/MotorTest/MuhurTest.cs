using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Nodes;
using Korant.Motor;

static class MuhurTest
{
    // Seviye, donanım ve taş sentetik. Oda, rünler, hamleler ve sonuç oyun motorundan gelir.
    static void Oda(Dictionary<string,string> mod,string halk,string sinif,int seviye,uint tohum,bool zafer,string tahtaOzet)
    {
        void Bekle(bool tamam,string konu)
        {
            if(!tamam) throw new Exception("T25 Mühürlü Oda · "+halk+" · "+konu);
        }
        var m=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami{Simdi=1800000000000,Tohum=tohum,Botlar=false};
        var arg=System.Text.Json.JsonSerializer.Serialize(new{name="Elara",race=halk,cls=sinif});
        Bekle(m.HesapIslemi("local","char.create",arg,saat).Tamam,"Karakter");
        Bekle(m.Gonder(1,"{\"type\":\"ping\"}",saat).Tamam,"Şehir");
        var depo=JsonNode.Parse(m.DepoJson());
        var p=depo["players"][0]["state"];
        p["tut"]["end"]=saat.Simdi;
        JsonNode Kart(string yol,JsonNode durum=null)=>JsonNode.Parse(m.Menu((durum??p).ToJsonString(),yol,saat.Simdi));
        JsonNode Secim()=>Kart("seal")["rows"][0];
        p["lvl"]=29;
        p["seals"]=1;
        Bekle((string)Kart("zindan")["rows"][0]["hedef"]=="" && (string)Secim()["komut"]=="" &&
            (string)Secim()["etiket"]=="Sv. 30","Seviye kilidi");
        foreach(var (sv,adet) in new[]{(30,4),(39,4),(40,10),(59,10),(60,20),(65,20)})
        {
            p["lvl"]=sv;
            var liste=Kart("sealBoss")["rows"].AsArray();
            Bekle(liste.Count==adet+2 && liste.Skip(2).All(x=>!x["ad"].ToString().Contains("undefined")) &&
                liste.Skip(2).Select(x=>x["ad"].ToString()).Distinct().Count()==adet,"Boss havuzu "+sv);
        }
        p["lvl"]=seviye;
        if(seviye==65)
        {
            var h=p["heroes"].AsObject().First().Value;
            h["pts"]["mp"]=120;
            h["pts"]["int"]=60;
            var canta=p["items"].AsArray();
            foreach(string yuva in new[]{"wr","helm","chest","legs","gloves","boots"})
            {
                string esya=yuva=="wr"?"w:staff:7":"a:mage:7:"+yuva;
                canta.Add(new JsonObject { ["id"]=canta.Count+1, ["b"]=esya, ["g"]=2, ["p"]=8 });
                h["eq"][yuva]=canta.Count;
            }
            p["nextItem"]=canta.Count+1;
        }
        p["seals"]=0;
        Bekle((string)Secim()["komut"]=="" && (string)Secim()["etiket"]=="Taş gerekli","Taş kilidi");
        m.DepoYukle(depo.ToJsonString());
        p["seals"]=1;
        string once=m.DepoJson();
        var yol=Kart("zindan")["rows"][0];
        var kart=Kart((string)yol["hedef"]);
        var satir=kart["rows"][0];
        string komut=(string)satir["komut"];
        Bekle((string)yol["komut"]=="" && (string)yol["hedef"]=="seal" && Sefer.ZindanDonusu("seal")=="seal" &&
            (string)kart["vs"]["hak"]=="1 Mühür Taşı" && (string)kart["rows"][1]["hedef"]=="karakter" &&
            (string)kart["rows"][2]["hedef"]=="sealKurallar" && (string)kart["rows"][3]["hedef"]=="sealBoss" &&
            (long)satir["son"]==(long)kart["yenile"] && (long)satir["son"]>saat.Simdi,"Karşılaşma kartı");
        var kurallar=Kart("sealKurallar");
        Bekle((long)kurallar["yenile"]==(long)kart["yenile"] && kurallar["rows"].AsArray().Count>9 &&
            m.DepoJson()==once,"Haftalık düzen ve salt okuma");
        var engel=p.DeepClone();
        engel["kesif"]=new JsonObject{["end"]=saat.Simdi+12000};
        var bekle=Kart("seal",engel);
        Bekle((string)bekle["rows"][0]["komut"]=="" && (long)bekle["yenile"]==saat.Simdi+12000,"Keşif");
        engel=p.DeepClone();
        engel["nobet"]=new JsonObject{["start"]=saat.Simdi,["br"]="low"};
        Bekle((string)Kart("seal",engel)["rows"][0]["etiket"]=="Nöbet sürüyor","Nöbet");
        engel=p.DeepClone();
        var dolu=engel["items"].AsArray();
        while(dolu.Count<120) dolu.Add(new JsonObject{["id"]=dolu.Count+1,["b"]="j:ring:3",["g"]=1,["p"]=0});
        Bekle((string)Kart("seal",engel)["rows"][0]["etiket"]=="Çanta dolu","Çanta");
        var serbest=p.DeepClone();
        serbest["energy"]=0;
        serbest["daily"]["farmRuns"]=999;
        Bekle((string)Kart("seal",serbest)["rows"][0]["komut"]==komut,"Enerjisiz ve sefer hakkı olmadan giriş");
        Bekle(((string)satir["uyari"]).Contains("1 Mühür Taşı"),"Bedel onayı");
        var red=m.Gonder(1,komut,saat);
        Bekle(!red.Tamam && red.Kod=="no-seal" && m.SavasOku(1)==null,"Taşsız eski onay");
        m.DepoYukle(depo.ToJsonString());
        var giris=m.Gonder(1,komut,saat);
        Bekle(giris.Tamam,"Giriş "+giris.Kod);
        var b=m.SavasOku(1);
        Bekle(b.Muhurlu && b.Kip=="seal" && b.Gecmis.Count==0 && (int)JsonNode.Parse(giris.DurumJson)["seals"]==0,"Tek taş");
        var motor=SavasMotoru.Olustur(mod,b.Kurulum);
        var adim=motor.Baslat();
        var tahtalar=new List<string>{string.Concat(motor.Taslar())};
        int i=0;
        void YenidenAc()
        {
            m=DunyaMotoru.Olustur(mod,m.DepoJson());
            var kayit=m.SavasOku(1);
            Bekle(kayit.Muhurlu && kayit.Id==b.Id && kayit.Gecmis.Count==i && kayit.Kurulum==b.Kurulum,"Kayıt");
            var tekrar=SavasMotoru.Olustur(mod,kayit.Kurulum);
            var son=tekrar.Baslat();
            foreach(var h in kayit.Gecmis) son=tekrar.Ilerle(h.Beceri,h.Hedef,h.Nonce);
            Bekle(son.Bitti==adim.Bitti && son.OlaylarJson==adim.OlaylarJson &&
                tekrar.Taslar().SequenceEqual(motor.Taslar()),"Geri yüklenen tahta");
            motor=tekrar;
            adim=son;
        }
        while(adim.Bitti==null && i<500)
        {
            var h=motor.OtoSecim();
            Bekle(h.BeceriId=="@rune" && motor.Taslar().Length==49 && motor.Eslesir(h.HedefId/49,h.HedefId%49),"Hamle");
            var istek=m.Hamle(b.Id,i,h.BeceriId,h.HedefId);
            saat.Simdi+=5000;
            saat.Tohum++;
            var r=m.Gonder(1,istek,saat);
            Bekle(r.Tamam,"Hamle kaydı "+r.Kod);
            uint nz=m.Nonce(r.SonucJson);
            adim=motor.Ilerle(h.BeceriId,h.HedefId,nz);
            tahtalar.Add(string.Concat(motor.Taslar()));
            if(++i==1)
            {
                saat.Tohum++;
                var ayni=m.Gonder(1,istek,saat);
                Bekle(ayni.Tamam && m.Nonce(ayni.SonucJson)==nz,"Çift dokunma");
                YenidenAc();
            }
        }
        Bekle(i>0 && adim.Bitti!=null,"Savaş sonu");
        YenidenAc();
        var bitir="{\"type\":\"battle.finish\",\"id\":"+b.Id+",\"actions\":[]}";
        var sonuc=m.Gonder(1,bitir,saat);
        Bekle(sonuc.Tamam && m.SavasOku(1)==null,"Sonuç "+sonuc.Kod);
        var odul=JsonNode.Parse(sonuc.SonucJson);
        var durum=JsonNode.Parse(sonuc.DurumJson);
        bool kazandi=(bool)odul["win"];
        var donus=Kart("seal",durum);
        Bekle((string)donus["vs"]["hak"]=="0 Mühür Taşı" && (string)donus["rows"][0]["komut"]=="","Güncel dönüş");
        // Web Battle.advance ile aynı ekipman ve hamle tohumları. İlk hamlenin tekrarı bir tohum ilerletir.
        var ozet=Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(
            System.Text.Encoding.UTF8.GetBytes(string.Join("|",tahtalar)))).ToLowerInvariant();
        Bekle(kazandi==zafer && ozet==tahtaOzet,"Web ile rün tahtası veya sonuç farklı "+ozet);
        Bekle(kazandi==(adim.Bitti=="A") && (int)durum["energy"]==(int)p["energy"] && (int)durum["seals"]==0,"Zafer ve bedel");
        var adlar=JsonNode.Parse(m.Menu(sonuc.DurumJson,"savasOdulu",saat.Simdi,sonuc.SonucJson))["satirlar"].AsArray();
        Bekle(adlar.Count==odul["loot"].AsArray().Count && (!kazandi || (int)durum["stones"][1]>(int)p["stones"][1]),"Ganimet");
        m=DunyaMotoru.Olustur(mod,m.DepoJson());
        var tekrarSonuc=m.Gonder(1,bitir,saat);
        Bekle(!tekrarSonuc.Tamam && tekrarSonuc.Kod=="no-battle" && m.SavasOku(1)==null,"İkinci sonuç");
        var sonKayit=JsonNode.Parse(m.OyuncuJson(1));
        foreach(string alan in new[]{"seals","stones","items","xp","lvl","energy","akce","stats"})
            Bekle(JsonNode.DeepEquals(sonKayit[alan],durum[alan]),"Tek ödeme "+alan);
        Console.WriteLine($"T25/T40 · Mühürlü Oda · {halk} Sv. {seviye} · {i} hamle · {(kazandi?"zafer":"yenilgi")} · tek taş ve tek sonuç GEÇTİ");
    }

    static void Boyut()
    {
        int adet=0;
        foreach(int en in new[]{500,501,568,630,667,780,960,1024,1280,2200,2400})
        for(int boy=300;boy<=Math.Min(en,1080);boy++)
        {
            var d=new MuhurDuzeni(en,boy);
            float w=(1-2*d.Kenar)*en,h=(1-2*d.Alt)*boy;
            if(d.Kenar<.1899f || d.Alt<0 || Math.Abs(w-h)>.001f || d.Kenar*en*.79f<44 ||
                boy*MuhurDuzeni.GeriBoy<44 || boy*MuhurDuzeni.IpucuBoy<44 ||
                en*.54f*.2f<44 || boy*MuhurDuzeni.OzetBoy*MuhurDuzeni.SayfaBoy<44)
                throw new Exception("Oda kenarı veya düğmesi "+en+"×"+boy);
            for(int i=0;i<49;i++)
            {
                var a=d.Hucre(i);
                if(a.x<0 || a.y<0 || a.x+a.w>1.00001f || a.y+a.w>1.00001f ||
                    Math.Min(w,h)*a.w+.001f<Math.Min(44,boy/7f) ||
                    i%7!=0 && Math.Abs(d.Hucre(i-1).x+a.w-a.x)>.00001f ||
                    i>=7 && Math.Abs(d.Hucre(i-7).y-a.w-a.y)>.00001f)
                    throw new Exception("Taş yerleşimi "+en+"×"+boy+" · "+i);
            }
            adet++;
        }
        Console.WriteLine($"Mühürlü Oda · {adet} güvenli alan, 49 taş, kare tahta, komşuluk ve düğmeler geçti. 300–307 px yükseklikte taş boyu ekranın 1/7’si.");
    }

    public static void Sina(Dictionary<string,string> mod,string kurulum)
    {
        Boyut();
        Oda(mod,"sancak","warrior",30,3,false,"eb92a165276ae24c7a6237dc11414591615cd2fc6e218a809b1563a902e393ca");
        Oda(mod,"ocak","mage",65,9,true,"68cddd942d1977aa6c68d82658fd998b27067da4a7632ad13af001e231255d0d");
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
            if(k.Kip!=kip || k.Muhurlu || k.Oda!=null || k.Bitir!=null) throw new Exception("Kip geçişi "+kip);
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
