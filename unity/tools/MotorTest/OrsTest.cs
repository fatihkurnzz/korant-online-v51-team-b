using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class OrsTest
{
    static readonly JsonSerializerOptions Alanlar=new JsonSerializerOptions { IncludeFields=true };

    static void Kontrol(bool uygun,string neden)
    {
        if(!uygun) throw new Exception("Büyük Örs / "+neden);
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        var motor=DunyaMotoru.Olustur(mod);
        string bos=motor.DepoJson();
        foreach(string halk in new[]{"sancak","ocak"})
        {
            motor.DepoYukle(bos);
            const long sis=1800154800000;
            var ortam=new DunyaOrtami { Simdi=sis-15000, Tohum=98123, Botlar=false };
            var girdi=new JsonObject { ["name"]="Elara",["race"]=halk,["gender"]="f",["cls"]="warrior" };
            Kontrol(motor.HesapIslemi("local","char.create",girdi.ToJsonString(),ortam).Tamam,"Karakter");
            Kontrol(motor.Gonder(1,"{\"type\":\"ping\"}",ortam).Tamam,"Giriş");
            var depo=JsonNode.Parse(motor.DepoJson());
            var p=depo["players"][0]["state"];
            p["tut"]["end"]=ortam.Simdi;
            p["akce"]=500000;
            p["stones"][0]=50;
            p["charms"]=1;
            p["embers"]=1;
            var esya=p["items"].AsArray();
            // Aynı simge, farklı örnek ve iki sayfa. Son eşya seçilecek.
            for(int i=0;i<16;i++)
                esya.Add(new JsonObject { ["id"]=100+i, ["b"]="w:sword:0", ["g"]=0, ["p"]=i==15?9:i%11 });
            p["nextItem"]=116;
            JsonNode Panel(long an) => JsonNode.Parse(motor.Menu(p.ToJsonString(),"anvil",an));
            JsonNode Satir(JsonNode panel,int id)=>panel["rows"].AsArray().Single(x=>(int)x["esyaId"]==id);
            OrsTeklifi Teklif(JsonNode panel,int id=115) =>
                Satir(panel,id)["ors"].Deserialize<OrsTeklifi>(Alanlar);
            var once=Panel(sis-1);
            var sonra=Panel(sis);
            Kontrol((long)once["yenile"]==sis && (long)sonra["yenile"]>sis,"Hava sınırı");
            Kontrol(Teklif(once,102).denemeler.Length==1 && Teklif(once,103).Bul(false,true)!=null &&
                Teklif(once,105).Bul(true,false)==null && Teklif(once,106).Bul(true,false)!=null &&
                Satir(once,110)["ors"]==null && (string)Satir(once,110)["komut"]=="","Güvenli aralık ve tavan");
            var satirlar=once["rows"].AsArray();
            int Kimlik(int i)=>(int)satirlar[i]["esyaId"];
            Kontrol(Canta.EsyaSayfasi(16,0,111,Kimlik)==1 && Canta.EsyaSayfasi(16,1,115,Kimlik)==0 &&
                Canta.EsyaSayfasi(15,1,111,Kimlik)==0 && Canta.EsyaSayfasi(0,1,0,Kimlik)==0,
                "Dönüşte örnek ve sayfa");
            (int id,int sayfa) Sec(JsonNode panel,int id)
            {
                var liste=panel["rows"].AsArray();
                return Canta.OrsSecimi(liste.Count,id,i=>(int)liste[i]["esyaId"],
                    i=>liste[i]["ors"]?.Deserialize<OrsTeklifi>(Alanlar));
            }
            Kontrol(satirlar.Select(x=>(int)x["esyaId"]).SequenceEqual(esya.OrderByDescending(x=>(int)x["p"])
                .Select(x=>(int)x["id"])),"Artı sırası ve eşitlikte eski sıra");
            Kontrol(Sec(once,0)==(109,0) && Sec(sonra,999)==(109,0) && Sec(once,110)==(110,0) &&
                Sec(sonra,115)==(115,0) && Sec(once,111)==(111,1),"Tavan, kayıp ve ikinci sayfada açık seçim");
            Kontrol(Canta.OrsSecimi(0,115,i=>throw new Exception(),i=>throw new Exception())==(0,0),"Boş Örs");
            var sade=Teklif(once);
            Kontrol(sade.Bul(false,false).komut==(string)Satir(once,115)["komut"] &&
                sade.ozet.Contains("#115\n") && sade.denemeler.Length==4,"Varsayılan onay");
            foreach(var tercih in sade.denemeler)
            {
                string fark="Saldırı 105 › 111 · Can 10 › 12";
                Kontrol(sade.OnayOzeti(tercih,fark)==sade.ozet+"\nBaşarıda "+fark+"\n"+tercih.olasilik &&
                    sade.OnayOzeti(tercih,"")==sade.ozet+"\n"+tercih.olasilik &&
                    sade.OnayOzeti(tercih,null)==sade.OnayOzeti(tercih,""),"Seçim değiştiğinde kısa özet");
            }
            foreach(bool sisli in new[]{false,true})
            foreach(var secim in Teklif(sisli?sonra:once).denemeler)
            {
                string sarf=secim.muska?(secim.koz?"Muska ve köz":"Yalnız muska"):(secim.koz?"Yalnız köz":"Muska ve köz kapalı");
                Kontrol(secim.Onizleme==sarf+" · Geri tuşuyla seçime dön\n"+secim.olasilik,"Önizlemede seçim ve olasılık");
                var komut=JsonNode.Parse(secim.komut);
                Kontrol((int)komut["id"]==115 && (bool)komut["charm"]==secim.muska &&
                    (bool)komut["ember"]==secim.koz,"Seçim komutu");
                motor.DepoYukle(depo.ToJsonString());
                ortam.Simdi=sisli?sis:sis-1;
                var dokunus=new SecimDokunusu();
                var onay=new TekOnay<OrsDenemesi>();
                object uygula=new object(), tercih=new object();
                var eskiDepo=motor.DepoJson();
                onay.Ac(Teklif(sisli?sonra:once).Bul(!secim.muska,secim.koz));
                dokunus.Bas(uygula,1,true);
                dokunus.Bas(tercih,2,true);
                Kontrol(dokunus.Birak(tercih,2),"İkinci parmakla tercih");
                onay.Ac(secim);
                if(dokunus.Birak(uygula,1)) motor.Gonder(1,onay.Al().komut,ortam);
                Kontrol(onay.Bekliyor && eskiDepo==motor.DepoJson(),"Eski basış yeni teklifi harcadı");
                dokunus.Bas(uygula,1,true);
                Kontrol(dokunus.Birak(uygula,1) && !dokunus.Birak(uygula,1),"Yeni onay tek seferlik");
                var r=motor.Gonder(1,onay.Al().komut,ortam);
                Kontrol(r.Tamam,halk+" "+r.Kod);
                var sonuc=JsonNode.Parse(r.SonucJson);
                var durum=JsonNode.Parse(r.DurumJson);
                string Yuzde(double oran)=>"%"+(Math.Floor(oran*10000+.5)/100)
                    .ToString(System.Globalization.CultureInfo.InvariantCulture).Replace('.',',');
                double sans=(double)sonuc["chance"], kayip=(double)sonuc["odds"]["drop"];
                double kalir=(double)sonuc["odds"]["stay"];
                Kontrol(secim.olasilik.Contains("Başarı "+Yuzde(sans)+" ·") &&
                    secim.olasilik.Contains("Sis")==sisli &&
                    (kayip>0?secim.olasilik.EndsWith("Seviye kaybı "+Yuzde(kayip)+" (+8)"):
                        secim.olasilik.EndsWith("Muska koruması "+Yuzde(kalir)+" (+9)")),"Gösterilen olasılık "+secim.olasilik);
                Kontrol((int)durum["charms"]==(secim.muska?0:1) && (int)durum["embers"]==(secim.koz?0:1)
                    && (int)durum["akce"]==500000-(int)sonuc["fee"] && (int)durum["stones"][0]==50-(int)sonuc["stones"]
                    && sade.ozet.Contains((int)sonuc["fee"]+" Akçe") && sade.ozet.Contains((int)sonuc["stones"]+" Kaba"),
                    "Malzeme ve ücret");
                Kontrol((string)sonuc["out"]==(secim.muska?"safe":"drop") &&
                    (int)durum["items"][15]["p"]==(secim.muska?9:8) && (int)durum["items"][9]["p"]==9,
                    "Seçili örnek dışındaki eşyalar "+r.SonucJson);
            }
            Kontrol(Teklif(sonra).Bul(false,false).olasilik=="Sis · Başarı %15,75 · Seviye kaybı %84,25 (+8)" &&
                Teklif(sonra).Bul(false,false).bilgi.Contains("Sis olmasa başarı %15.") &&
                Teklif(sonra).Bul(true,true).bilgi.Contains("Sis olmasa başarı %18.") &&
                Teklif(once,105).Bul(false,false).olasilik=="Başarı %60 · Aynı kalır %40 (+5)" &&
                Teklif(sonra,103).Bul(false,true).bilgi=="Başarı kesin.","Sis, köz ve zararsız başarısızlık");

            // On altı aynı simge arasından birinci veya sonuncu örnek sıra değiştiriyor.
            void Donus(int id,int arti,bool muska,bool koz,string kod,string aciklama,int hedef,int sayfa)
            {
                var kayit=depo.DeepClone();
                var kisi=kayit["players"][0]["state"];
                foreach(var parca in kisi["items"].AsArray()) parca["p"]=arti;
                motor.DepoYukle(kayit.ToJsonString());
                var denemeOrtami=new DunyaOrtami { Simdi=sis-1, Tohum=1, Botlar=false };
                var sira=new CantaSirasi();
                sira.Degistir(true); // Silah
                void Cantada(string durum,int donus,int beklenen)
                {
                    var canta=JsonNode.Parse(motor.Menu(durum,"canta",denemeOrtami.Simdi,sira.Sorgu(donus)));
                    var liste=canta["rows"].AsArray();
                    int Bul(int i)=>(int)liste[i]["esyaId"];
                    int no=Canta.EsyaSayfasi(liste.Count,1-beklenen,id,Bul);
                    int n=Canta.Secim(liste.Count,no,id,Bul);
                    Kontrol(!(bool)canta["cantaHepsi"] && no==beklenen && n>=0 &&
                        Bul(no*Canta.Kapasite+n)==id,"Çanta seçimi "+kod);
                }
                int ilkSayfa=(id-100)/Canta.Kapasite;
                Cantada(kisi.ToJsonString(),0,ilkSayfa);
                var panel=JsonNode.Parse(motor.Menu(kisi.ToJsonString(),"anvil",denemeOrtami.Simdi));
                Kontrol(Sec(panel,id)==(id,ilkSayfa),"Örs giriş sayfası "+kod);
                var teklif=Teklif(panel,id).Bul(muska,koz);
                var yanit=motor.Gonder(1,teklif.komut,denemeOrtami);
                Kontrol(yanit.Tamam,"Deneme "+yanit.Kod);
                var sonuc=JsonSerializer.Deserialize<OrsSonucu>(yanit.SonucJson,Alanlar);
                var metin=sonuc.Bildirim(id,muska,koz);
                var yeni=JsonNode.Parse(yanit.DurumJson);
                Kontrol(sonuc.@out==kod && sonuc.from==arti && sonuc.plus==hedef &&
                    (int)yeni["akce"]+sonuc.fee==500000 && (int)yeni["stones"][0]+sonuc.stones==50 &&
                    metin.StartsWith("#"+id+" · "+aciklama+" · ") && metin.Contains("+"+arti+" › +"+hedef) &&
                    metin.Contains("Harcanan "+sonuc.fee+" Akçe · "+sonuc.stones+" taş") &&
                    metin.Contains("1 muska")==muska && metin.Contains("1 köz")==koz,"Örs sonucu "+kod+" "+metin);
                Kontrol(yeni["items"].AsArray().All(x=>(int)x["p"]==((int)x["id"]==id?hedef:arti)),
                    "Aynı simgeden yanlış parça değişti");
                string sonrasi=motor.DepoJson();
                panel=JsonNode.Parse(motor.Menu(yanit.DurumJson,"anvil",denemeOrtami.Simdi));
                Kontrol(Sec(panel,id)==(id,sayfa),"Örs sonuç sayfası "+kod);
                Cantada(yanit.DurumJson,id,sayfa);
                Kontrol(motor.DepoJson()==sonrasi,"Dönüşte ikinci kez harcama");
            }
            Donus(115,3,false,true,"ok","Güçlendirme başarılı",4,0);
            Donus(100,9,false,false,"drop","Seviye düştü",8,1);
            Donus(115,9,true,true,"safe","Muska korudu",9,1);
            Donus(100,5,false,false,"fail","Seviye değişmedi",5,0);
            Console.WriteLine($"T19/T41 · {halk}, dört sonuç, iki yönlü sayfa değişimi, örnek ve tek ödeme GEÇTİ");
            p["charms"]=0;
            p["embers"]=0;
            var yetersiz=Teklif(Panel(sis));
            Kontrol(yetersiz.denemeler.Length==1 && yetersiz.Bul(true,true)==null,"Stoksuz seçim");
            motor.DepoYukle(depo.ToJsonString());
            foreach(var secim in sade.denemeler.Where(x=>x.muska || x.koz))
            {
                var ilk=motor.DepoJson();
                var r=motor.Gonder(1,secim.komut,ortam);
                Kontrol(!r.Tamam && r.Kod==(secim.muska?"no-charm":"no-ember") && ilk==motor.DepoJson(),
                    "Eski stokla harcama engeli "+r.Kod);
            }
            p["stones"][0]=11;
            var azTas=Panel(sis);
            var tas=Teklif(azTas);
            Kontrol(Sec(azTas,0)==(108,0) && Sec(azTas,115)==(115,0),"Eksik taş ve açık seçim");
            p["stones"][0]=12;
            p["akce"]=0;
            var parasiz=Panel(sis);
            var para=Teklif(parasiz);
            Kontrol(Sec(parasiz,0)==(110,0) && Sec(parasiz,115)==(115,0),"Uygun yoksa ilk veya açık seçim");
            Kontrol(!tas.Onaylanabilir && tas.eksik.StartsWith("1 Kaba") && !para.Onaylanabilir &&
                para.eksik.Contains("Akçe") && sade.Onaylanabilir,"Eksik kaynak bildirimi");
            var oneriler=Enumerable.Repeat(tas,31).ToArray();
            string Uyari(OrsTeklifi secilen)=>secilen.Uyari(oneriler.Length,i=>300+i,i=>oneriler[i]);
            Kontrol(tas.tasEksik && !para.tasEksik && Uyari(tas)==tas.eksik,"Taşa uygun başka eşya yok");
            oneriler[30]=sade;
            Kontrol(Uyari(tas)==tas.eksik+" 3. sayfadaki #330 güçlendirilebilir." &&
                Uyari(para)==para.eksik && Uyari(sade)=="" && !tas.Onaylanabilir,"Öneri yalnızca taş eksiğinde");
            Kontrol(Canta.OrsSecimi(31,0,i=>300+i,i=>oneriler[i])==(330,2) &&
                Canta.OrsSecimi(31,315,i=>300+i,i=>oneriler[i])==(315,1),"Sayfalar arası öneri ve önceki seçim");
            Console.WriteLine($"T41 · {halk} · Örs sırası, ilk uygun eşya, tavan, taş uyarısı ve açık seçimi koruma GEÇTİ");
            Console.WriteLine($"T41/T53 · {halk}, sis geçişi, 8 eski dokunuş iptali, 8 güçlendirme, muska, köz, kayıp, stok ve dönüş GEÇTİ");
        }
    }
}
