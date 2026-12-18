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
            OrsTeklifi Teklif(JsonNode panel,int i=15) =>
                panel["rows"][i]["ors"].Deserialize<OrsTeklifi>(Alanlar);
            var once=Panel(sis-1);
            var sonra=Panel(sis);
            Kontrol((long)once["yenile"]==sis && (long)sonra["yenile"]>sis,"Hava sınırı");
            Kontrol(Teklif(once,2).denemeler.Length==1 && Teklif(once,3).Bul(false,true)!=null &&
                Teklif(once,5).Bul(true,false)==null && Teklif(once,6).Bul(true,false)!=null &&
                once["rows"][10]["ors"]==null && (string)once["rows"][10]["komut"]=="","Güvenli aralık ve tavan");
            var satirlar=once["rows"].AsArray();
            int Kimlik(int i)=>(int)satirlar[i]["esyaId"];
            Kontrol(Canta.EsyaSayfasi(16,0,115,Kimlik)==1 && Canta.EsyaSayfasi(16,1,103,Kimlik)==0 &&
                Canta.EsyaSayfasi(15,1,115,Kimlik)==0 && Canta.EsyaSayfasi(0,1,0,Kimlik)==0,
                "Dönüşte örnek ve sayfa");
            var sade=Teklif(once);
            Kontrol(sade.Bul(false,false).komut==(string)satirlar[15]["komut"] &&
                sade.ozet.Contains("#115\n") && sade.denemeler.Length==4,"Varsayılan onay");
            foreach(bool sisli in new[]{false,true})
            foreach(var secim in Teklif(sisli?sonra:once).denemeler)
            {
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
                string Yuzde(double oran)=>"%"+(Math.Floor(oran*1000+.5)/10)
                    .ToString(System.Globalization.CultureInfo.InvariantCulture).Replace('.',',');
                double sans=(double)sonuc["chance"], kayip=(double)sonuc["odds"]["drop"];
                Kontrol(secim.olasilik.Contains("Başarı "+Yuzde(sans)) &&
                    secim.olasilik.Contains("Sis")==sisli &&
                    (kayip>0?secim.olasilik.Contains("Seviye kaybı "+Yuzde(kayip)):
                        secim.olasilik.Contains("Muska koruması")),"Gösterilen olasılık "+secim.olasilik);
                Kontrol((int)durum["charms"]==(secim.muska?0:1) && (int)durum["embers"]==(secim.koz?0:1)
                    && (int)durum["akce"]==500000-(int)sonuc["fee"] && (int)durum["stones"][0]==50-(int)sonuc["stones"]
                    && sade.ozet.Contains((int)sonuc["fee"]+" Akçe") && sade.ozet.Contains((int)sonuc["stones"]+" Kaba"),
                    "Malzeme ve ücret");
                Kontrol((string)sonuc["out"]==(secim.muska?"safe":"drop") &&
                    (int)durum["items"][15]["p"]==(secim.muska?9:8) && (int)durum["items"][9]["p"]==9,
                    "Seçili örnek dışındaki eşyalar "+r.SonucJson);
            }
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
            var tas=Teklif(Panel(sis));
            p["stones"][0]=12;
            p["akce"]=0;
            var para=Teklif(Panel(sis));
            Kontrol(!tas.Onaylanabilir && tas.eksik.StartsWith("1 Kaba") && !para.Onaylanabilir &&
                para.eksik.Contains("Akçe") && sade.Onaylanabilir,"Eksik kaynak bildirimi");
            Console.WriteLine($"T41/T53 · {halk}, sis geçişi, 8 eski dokunuş iptali, 8 güçlendirme, muska, köz, kayıp, stok ve dönüş GEÇTİ");
        }
    }
}
