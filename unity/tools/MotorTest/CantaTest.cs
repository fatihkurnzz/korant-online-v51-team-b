using System;
using System.Collections.Generic;
using System.IO;
using System.Diagnostics;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Threading.Tasks;
using Korant.Motor;

static class CantaTest
{
    static void Kontrol(bool uygun,string neden)
    {
        if(!uygun) throw new Exception("Çanta / "+neden);
    }

    // Gerçek katalogdan oku. Çanta ve örs aynı hatalı simgeyi döndürürse de yakala.
    static Dictionary<string,string> Tabanlar(string kok)
    {
        var baslat=new ProcessStartInfo("node") {
            WorkingDirectory=kok, RedirectStandardOutput=true, UseShellExecute=false,
            ArgumentList={"--input-type=module","-e",
                "import {allBases,starterBases,itemBase} from './oyun-son/shared/items.js';"+
                "import './oyun-son/js/adlar-tr.js';"+
                "console.log(JSON.stringify(Object.fromEntries([...allBases(),...starterBases()].map(id=>[id,itemBase(id).name]))));"}
        };
        using var kaynak=Process.Start(baslat);
        string veri=kaynak.StandardOutput.ReadToEnd();
        kaynak.WaitForExit();
        Kontrol(kaynak.ExitCode==0,"Eşya kataloğu okunamadı");
        return System.Text.Json.JsonSerializer.Deserialize<Dictionary<string,string>>(veri);
    }

    static void CantaBilgisi(JsonNode menu,JsonNode p)
    {
        var adet=p["items"].AsArray().Count;
        bool dolu=adet>=120, bos=menu["rows"].AsArray().Count==0;
        var malzeme=p["f01"]!=null?p["stones"][0]+" Kaba Bileği Taşı":p["toz"]+" Örs Tozu";
        Kontrol((string)menu["cantaYer"]==(dolu?"Dolu ":"")+adet+"/120","Filtre dışı kapasite "+adet);
        Kontrol((string)menu["cantaBakiye"]==p["akce"]+" Akçe · "+p["yakut"]+" Yakut · "+malzeme,
            "Çanta bakiyesi "+malzeme);
        var bilgi=(string)menu["cantaBilgi"];
        Kontrol(bilgi.Contains("Çanta dolu")==dolu && bilgi.Contains("sat veya parçala")==dolu &&
            bilgi.Contains("Bu seçimde eşya yok")==bos,"Doluluk uyarısı "+bilgi);
    }

    static void TopluSinamasi(DunyaMotoru motor,JsonNode depo,DunyaOrtami ortam)
    {
        var ayar=new JsonSerializerOptions { IncludeFields=true };
        var p=depo["players"][0]["state"];
        var items=p["items"].AsArray();
        items.Clear();
        // Takılı, başlangıç, basılmış, su verilmiş, nadir, eşsiz ve iki aynı takı.
        for(int id=1;id<=120;id++)
        {
            var x=new JsonObject {["id"]=id,["b"]=id==6?"u:kurtcekici":id==7||id==8?"j:ring:0":"w:sword:0",
                ["p"]=id==3?9:id==7?0:1,["g"]=id==5||id==119?1:0,["x"]=9600+id};
            if(id==4) x["r"]=1;
            items.Add(x);
        }
        p["nextItem"]=121;
        p["heroes"]["h0"]["eq"]=new JsonObject {["wr"]=1};
        motor.DepoYukle(depo.ToJsonString());
        string ilk=motor.DepoJson();
        var toplu=JsonNode.Parse(motor.Menu(p.ToJsonString(),"canta",ortam.Simdi,"{\"toplu\":true}"));
        Kontrol(toplu["cantaBakiye"]==null && toplu["cantaBilgi"]==null,"Toplu seçimde bedel alanı");
        var satir=toplu["rows"].AsArray();
        var parcalar=satir.Select(x=>x["coklu"].Deserialize<TopluParca>(ayar)).ToArray();
        for(int i=0;i<parcalar.Length;i++) parcalar[i].ad=(string)satir[i]["ad"];
        Kontrol(parcalar.Length==119 && parcalar.All(x=>x.id!=1) &&
            satir.All(x=>(int)x["esyaId"]==(int)x["coklu"]["id"]),"Takılı eşya veya yanlış örnek");
        var secim=new TopluSecim(parcalar);
        secim.Degistir(1);
        secim.Degistir(121);
        Kontrol(secim.Teklif(true)==null,"Boş seçim");
        secim.Grup(1);
        Kontrol(secim.Adet==113 && secim.Secili(2) && !secim.Secili(3) && !secim.Secili(4) &&
            !secim.Secili(5) && !secim.Secili(6) && secim.Secili(7) && !secim.Secili(8),"Standart seçim");
        secim.Grup(2);
        Kontrol(secim.Adet==115 && secim.Secili(119) && secim.Secili(5),"Nadir seçimi");
        secim.Degistir(7);
        secim.Degistir(6);
        secim.Degistir(3);
        var ids=Enumerable.Range(2,119).Except(new[]{3,4,6,7,8}).Concat(new[]{6,3}).ToArray();
        // İki yüzüğü son sayfada incele. Gerçek komut yalnız kalan örnekleri içermeli.
        secim.Degistir(8);
        secim.Degistir(7);
        var eski=secim.Teklif(true);
        Kontrol(secim.SonSayfa==29 && secim.AyniSecim(eski) && secim.Satir(29,2)==null &&
            secim.Satir(30,0)==null && secim.Satir(0,4)==null && secim.Satir(-1,0)==null,"Liste sınırları");
        for(int i=0;i<eski.Komut.ids.Length;i++)
        {
            var x=secim.Satir(i/4,i%4);
            Kontrol(x.id==eski.Komut.ids[i] && !string.IsNullOrEmpty(x.ad) &&
                x.Ozet(true).Contains("#"+x.id+" · ") && x.Ozet(true).Contains(x.ad) &&
                x.Ozet(true).EndsWith(x.akce+" Akçe") && x.Ozet(false).EndsWith(x.bedel.Onizleme()) &&
                x.Ozet(false).Contains(" · Özel · ")==(x.grup==0),"Liste sırası ve bedel "+i);
        }
        var yuzuk=secim.Satir(29,0);
        Kontrol(yuzuk.id==8 && secim.SecimdenCikar(8) && !secim.SecimdenCikar(8) &&
            !secim.SecimdenCikar(1) && secim.Satir(29,0).id==7 && !secim.AyniSecim(eski) &&
            secim.Teklif(true).Akce==eski.Akce-yuzuk.akce,"Yalnız seçilen yüzüğü çıkar");
        secim.Degistir(8);
        Kontrol(!secim.AyniSecim(eski) && secim.SecimdenCikar(8) && secim.SecimdenCikar(7) &&
            secim.SonSayfa==28 && secim.Satir(29,0)==null && motor.DepoJson()==ilk,"Aynı adet farklı sıra ve boşalan sayfa");
        var satis=secim.Teklif(true);
        var parcala=secim.Teklif(false);
        secim.Grup(0);
        Kontrol(!secim.AyniSecim(satis) && secim.Satir(0,0)==null && secim.Teklif(false)==null,"Liste boşaldı");
        Kontrol(secim.Adet==0 && parcala.Ozel==2 && satis.Komut.ids.SequenceEqual(ids) &&
            parcala.Komut.ids.SequenceEqual(ids) && motor.DepoJson()==ilk,"Seçim sırası, kopya ve önizleme");
        foreach(var teklif in new[]{satis,parcala})
        {
            motor.DepoYukle(ilk);
            var onay=new TekOnay<TopluBedel>();
            var dokunus=new SecimDokunusu();
            object tus=new object();
            onay.Ac(teklif);
            dokunus.Bas(tus,4,true);
            dokunus.Gizle(tus);
            onay.Vazgec();
            Kontrol(onay.Al()==null && motor.DepoJson()==ilk,"Toplu vazgeçme");
            onay.Ac(teklif);
            ortam.Simdi+=5000;
            Kontrol(!dokunus.Birak(tus,4) && onay.Bekliyor && motor.DepoJson()==ilk,"Eski toplu dokunuş");
            dokunus.Bas(tus,4,true);
            Kontrol(dokunus.Birak(tus,4),"Yeni toplu onay");
            var r=motor.Gonder(1,JsonSerializer.Serialize(onay.Al().Komut,ayar),ortam);
            Kontrol(r.Tamam && onay.Al()==null,"Toplu komut "+r.Kod);
            var durum=JsonNode.Parse(r.DurumJson);
            var sonuc=JsonNode.Parse(r.SonucJson);
            CantaBilgisi(JsonNode.Parse(motor.Menu(r.DurumJson,"canta",ortam.Simdi)),durum);
            var kalan=durum["items"].AsArray();
            Kontrol(kalan.Count==4 && kalan.All(x=>JsonNode.DeepEquals(x,items[(int)x["id"]-1])) &&
                kalan.Select(x=>(int)x["id"]).SequenceEqual(new[]{1,4,7,8}) &&
                (int)durum["heroes"]["h0"]["eq"]["wr"]==1,"Kalan örnekler değişti");
            int akce=(int?)sonuc["akce"]??0,toz=(int?)sonuc["toz"]??0;
            var tas=sonuc["tas"]?.Deserialize<int[]>();
            string ileti=teklif.Sonuc(akce,toz,tas);
            Kontrol(akce==teklif.Akce && toz==teklif.Toz && (int)durum["akce"]==(int)p["akce"]+akce &&
                (int)durum["toz"]==(int)p["toz"]+toz && ileti.StartsWith(ids.Length+" eşya"),"Toplam bedel");
            if(teklif==parcala && p["f01"]!=null)
            {
                for(int k=0;k<3;k++)
                {
                    var b=parcalar.Where(x=>ids.Contains(x.id) && x.bedel.kademe==k).Select(x=>x.bedel).ToArray();
                    Kontrol(b.Length>0 && tas[k]>=b.Sum(x=>x.alt) && tas[k]<=b.Sum(x=>x.ust) &&
                        (int)durum["stones"][k]==(int)p["stones"][k]+tas[k] &&
                        teklif.Onizleme().Contains(b[0].tasAdi) && (tas[k]==0 || ileti.Contains("+"+tas[k]+" "+b[0].tasAdi)),
                        "Taş aralığı ve gerçek adet "+k);
                }
            }
            else Kontrol(tas==null && (teklif==satis?akce>0:toz>0),"Satış veya eski toz kuralı");
        }
        foreach(var yanlis in new[]{new[]{2,1},new[]{2,2},new[]{2,121}})
        {
            motor.DepoYukle(ilk);
            ortam.Simdi+=5000;
            var r=motor.Gonder(1,JsonSerializer.Serialize(new {type="item.sell",ids=yanlis}),ortam);
            Kontrol(!r.Tamam && ilk==motor.DepoJson(),"Hatalı toplu gönderimde kısmi satış");
        }
        Console.WriteLine("T19 · "+p["char"]["race"]+" · 120 eşya, 118 satır ve 30 sayfa, iki yüzüğü seçimden çıkar, 116 seçili, tek onay, toplu satış ve parçalama, üç ret GEÇTİ");
    }

    static void SiraSinamasi(DunyaMotoru motor,JsonNode p,long an)
    {
        // Aynı taban ve eşit puanlı örnekler, takılı iki parça, kalkan ve ikinci sayfa.
        string[] turler={"w:sword:0","w:shield:0","j:ring:0","j:ear:0","w:dagger:2",
            "a:warrior:1:helm","a:warrior:0:boots","w:sword:1"};
        var esyalar=p["items"].AsArray();
        esyalar.Clear();
        for(int i=1;i<=20;i++)
            esyalar.Add(new JsonObject {["id"]=i,["b"]=i>8?turler[0]:turler[i-1],
                ["g"]=i==7?2:i==3?1:0,["p"]=i==15?3:0});
        p["nextItem"]=21;
        p["heroes"]["h0"]["eq"]=new JsonObject {["wr"]=1,["wl"]=2};
        // Üç farklı sayaç. V7 taş bakiyesini eski toz hanesinden okumamalı.
        p["yakut"]=731;
        p["stones"][0]=79;
        var sirala=new CantaSirasi();
        string[] sekmeAdlari={"Hepsi","Silah","Zırh","Takı","Boşta","Kuşanılı"};
        Kontrol(CantaSirasi.FiltreSayisi==sekmeAdlari.Length,"Altı doğrudan tür sekmesi");
        foreach(int i in new[]{5,2,4,1,3,0})
        {
            sirala.FiltreSec(i);
            sirala.FiltreSec(-1);
            sirala.FiltreSec(sekmeAdlari.Length);
            Kontrol(sirala.SeciliFiltre==i && sirala.FiltreAdi==sekmeAdlari[i] &&
                CantaSirasi.TurAdi(i)==sekmeAdlari[i] && sirala.SiraAdi=="Değer","Doğrudan tür seçimi");
        }
        foreach(string adim in new[]{"bar","hunt","carsi","merchant"})
            Kontrol(sirala.SilahYolu(0,adim) && !sirala.SilahYolu(1,adim),"Silah yolu / "+adim);
        foreach(string adim in new string[]{null,"","equip","child","worm","chat"})
            Kontrol(!sirala.SilahYolu(0,adim),"Öğretici dışı yönlendirme / "+adim);
        sirala.Degistir(true);
        Kontrol(!sirala.TumTurler && !sirala.SilahYolu(0,"hunt"),"Boş filtre öğretici göstermemeli");
        sirala.Hepsi();
        Kontrol(sirala.TumTurler && sirala.SilahYolu(0,"hunt"),"Tür filtresini temizle");
        JsonNode Liste(int donus=0)=>JsonNode.Parse(motor.Menu(p.ToJsonString(),"canta",an,sirala.Sorgu(donus)));
        int[] Kimlikler(JsonNode sayfa)=>sayfa["rows"].AsArray().Select(x=>(int)x["esyaId"]).ToArray();
        string sabit=motor.DepoJson();
        var siralar=new[]{
            new[]{1,2,7,3,4,5,6,8,15,9,10,11,12,13,14,16,17,18,19,20},
            new[]{4,5,6,8,7,3,15,1,2,9,10,11,12,13,14,16,17,18,19,20},
            Enumerable.Range(1,20).Reverse().ToArray()
        };
        Func<int,bool>[] kosullar={x=>true,x=>x==1||x==2||x==5||x>=8,x=>x==6||x==7,
            x=>x==3||x==4,x=>x>2,x=>x<=2};
        foreach(var beklenen in siralar)
        {
            foreach(var dahil in kosullar)
            {
                var liste=Liste();
                CantaBilgisi(liste,p);
                var sira=Kimlikler(liste);
                Kontrol(sira.SequenceEqual(beklenen.Where(dahil)),"Çanta "+sirala.FiltreAdi+" "+sirala.SiraAdi+" "+string.Join(",",sira));
                foreach(var r in liste["rows"].AsArray())
                {
                    int id=(int)r["esyaId"];
                    var kaynak=p["items"].AsArray().Single(x=>(int)x["id"]==id);
                    Kontrol((int)r["arti"]==(int)kaynak["p"] &&
                        ((int)r["yanAdet"]>0)==!string.IsNullOrEmpty((string)r["ozetYan"]),"Kart eşyası ve yan nitelik özeti");
                    Kontrol(id<=2 ? r["sat"]==null && r["parcala"]==null :
                        (int)JsonNode.Parse((string)r["sat"])["ids"][0]==id &&
                        (int)JsonNode.Parse((string)r["parcala"])["ids"][0]==id,"Filtrede satış koruması");
                }
                sirala.Degistir(true);
            }
            sirala.Degistir(false);
        }
        sirala.Degistir(true);
        Kontrol(!(bool)Liste(2)["cantaHepsi"] && Kimlikler(Liste(2)).Contains(2),"Kalkan silahlar arasında");
        var tum=Liste(7);
        Kontrol((bool)tum["cantaHepsi"] && Kimlikler(tum).SequenceEqual(siralar[0]),"Örsten farklı türle dönüş");
        sirala.Sifirla();
        p["tut"]["end"]=0;
        p["tut"]["s"]=6;
        p["tut"]["f"]=new JsonObject {["buyId"]=20,["buy"]=1};
        var ilk=Liste();
        var ids=Kimlikler(ilk);
        int sayfa=Canta.EsyaSayfasi(ids.Length,0,(int)ilk["ogreticiEsya"],i=>ids[i]);
        Kontrol(sayfa==1 && Canta.Secim(ids.Length,sayfa,20,i=>ids[i])==4,"Öğretici silahı");
        sirala.Degistir(true);
        sirala.Degistir(true);
        esyalar.RemoveAt(6);
        esyalar.RemoveAt(5);
        Kontrol(Kimlikler(Liste()).Length==0 && sabit==motor.DepoJson(),"Boş filtre ve kayıt");
        Console.WriteLine("T19 · 6 filtre × 3 sıra, kalkan, satış ve parçalama kimliği, örs dönüşü ve öğretici seçimi GEÇTİ");
    }

    static void DokunusSinamasi()
    {
        var d=new SecimDokunusu();
        object sat=new object(), yuva=new object();
        foreach(int ilk in new[]{-1,0,17})
        {
            int ikinci=ilk+1;
            d.Bas(sat,ilk,true);
            d.Bas(yuva,ikinci,true);
            Kontrol(!d.Birak(sat,ilk) && !d.Birak(yuva,ilk) && !d.Birak(sat,ikinci) &&
                d.Birak(yuva,ikinci) && !d.Birak(yuva,ikinci),"Yalnız son parmak ve doğru düğme");
            d.Bas(sat,ilk,true);
            d.Bas(sat,ikinci,true);
            Kontrol(d.Birak(sat,ikinci) && !d.Birak(sat,ilk),"İki parmakla aynı işlem");
            d.Bas(sat,ilk,true);
            d.Gizle(yuva);
            Kontrol(d.Birak(sat,ilk),"Başka düğmeyi gizleme");
            d.Bas(yuva,ilk,true);
            d.Gizle(yuva);
            Kontrol(!d.Birak(yuva,ilk),"Kapanan hücre");
            d.Bas(yuva,ilk,false);
            Kontrol(!d.Birak(yuva,ilk),"Basış anında kapalı düğme");
            d.Bas(sat,ilk,true);
            d.Iptal();
            Kontrol(!d.Birak(sat,ilk),"Seçim, sayfa veya uygulama odağı değişti");
        }
    }

    static async Task EsyaKuyrugu(Dictionary<string,string> mod,string kaynak,long an)
    {
        var dunya=JsonNode.Parse(kaynak);
        var p=dunya["players"][0]["state"];
        p["tut"]["end"]=an;
        p["akce"]=500000;
        p["stones"][0]=50;
        var parcalar=p["items"].AsArray();
        for(int i=0;i<3;i++) parcalar.Add(new JsonObject {
            ["id"]=100+i,["b"]=i==2?"w:sword:0":"j:ring:0",["p"]=0,["g"]=0,["x"]=9700+i});
        p["nextItem"]=103;
        string yol=Path.Combine(Path.GetTempPath(),"korant-esya-"+Guid.NewGuid().ToString("N"));
        YerelDunya d=null;
        try
        {
            var motor=DunyaMotoru.Olustur(mod,dunya.ToJsonString());
            using(var dosya=new YerelDepo(yol)) dosya.Yaz(motor.DepoJson());
            d=await YerelDunya.Ac(yol,mod);
            long ekran=d.YeniEkran();
            var ilk=await d.Gonder(ekran,1,"{\"type\":\"ping\"}",an+=6000,12);
            string once=ilk.DurumJson;
            async Task<string> Komut(string kayit,int id,string alan)
            {
                string bolum=alan=="komut"?"anvil":"canta";
                var menu=JsonNode.Parse(await d.Menu(ekran,kayit,bolum,an));
                return (string)menu["rows"].AsArray().Single(x=>(int)x["esyaId"]==id)[alan];
            }
            var sat=await Komut(once,100,"sat");
            var parcala=await Komut(once,101,"parcala");
            var guclendir=await Komut(once,102,"komut");
            // Örs sonucu ekrana ulaşmadan iki ayrı pencereden gelen eski onayları sırala.
            var islem=d.EsyaGonder(ekran,1,once,guclendir,an+=6000,13);
            var bekleyen=d.EsyaGonder(ekran,1,once,sat,an+=6000,14);
            var eski=d.EsyaGonder(ekran,1,once,parcala,an+=6000,15);
            var (ors,yok)=await islem;
            Kontrol(ors?.Tamam==true && d.Guncel(ors) && yok==null && once!=ors.DurumJson,"Örs kuyruk yanıtı");
            foreach(var sonuc in new[]{await bekleyen,await eski})
                Kontrol(sonuc.yanit==null && sonuc.yeniKayit==ors.DurumJson,"Eski satış veya parçalama");
            var guncel=ors.DurumJson;
            var eksik=await d.EsyaGonder(ekran,1,null,sat,an,14);
            Kontrol(eksik.yanit==null && eksik.yeniKayit==guncel,"Eksik kaynak");
            byte[][] Dosyalar()=>Directory.GetFiles(yol,"*.v51").OrderBy(x=>x).Select(File.ReadAllBytes).ToArray();
            var dosyalar=Dosyalar();
            var tekrar=await d.EsyaGonder(ekran,1,once,guclendir,an,13);
            var sonra=Dosyalar();
            Kontrol(tekrar.yanit==null && tekrar.yeniKayit==guncel && dosyalar.Length==2 &&
                sonra.Length==2 && dosyalar.Zip(sonra,(a,b)=>a.SequenceEqual(b)).All(x=>x),"İkinci örs ücreti veya kayıt yazımı");
            var satis=await d.EsyaGonder(ekran,1,guncel,await Komut(guncel,100,"sat"),an+=6000,16);
            Kontrol(satis.yanit?.Tamam==true && d.Guncel(satis.yanit),"Güncel satış");
            var kalan=JsonNode.Parse(satis.yanit.DurumJson)["items"].AsArray();
            Kontrol(!kalan.Any(x=>(int)x["id"]==100) && kalan.Any(x=>(int)x["id"]==101),"Yanlış yüzük satıldı");
            var yeni=satis.yanit.DurumJson;
            var son=await d.EsyaGonder(ekran,1,yeni,await Komut(yeni,101,"parcala"),an+=6000,17);
            Kontrol(son.yanit?.Tamam==true && d.Guncel(son.yanit),"Güncel parçalama");
            await d.Kapat();
            using(var dosya=new YerelDepo(yol))
            {
                motor.DepoYukle(dosya.Oku());
                Kontrol(motor.OyuncuJson(1)==son.yanit.DurumJson,"Yeniden açılan eşya kaydı");
            }
            Console.WriteLine("T19/T09 · "+p["char"]["race"]+" · aynı kayıttan Örs, eski satış ve parçalama, iki kayıt yuvası, güncel iki yüzük ve yeniden açma GEÇTİ");
        }
        finally
        {
            if(d!=null) await d.Kapat();
            if(Directory.Exists(yol)) Directory.Delete(yol,true);
        }
    }

    public static async Task Sina(string kok,Dictionary<string,string> mod)
    {
        DokunusSinamasi();
        Console.WriteLine("T19 · Dokunuş, ikinci parmak, kapanma, seçim ve odak değişimi GEÇTİ");
        foreach(var (en,boy) in new[]{(568,320),(500,300),(667,375),(880,406),(840,380),(1024,768),(2400,1080)})
        {
            var panel=Canta.Panel(en,boy);
            float w=en*panel.en, h=boy*panel.boy;
            Kontrol(panel.en<=1 && panel.boy<=1 && w*Canta.GeriEn>=44 && h*Canta.GezintiBoy>=44,
                "Güvenli alan ve geri "+en);
            float gridW=w*Canta.AlanEn, gridH=h*Canta.AlanBoy;
            Kontrol(Math.Min(gridW*Canta.YuvaEn,gridH*Canta.YuvaBoy)>=44 &&
                gridH*Canta.IslemBoy>=44 && gridW*.123f>=44,"Yuva ve işlem boyutu "+en);
        }
        Console.WriteLine("T34 · 7 güvenli alanda çanta ve örs içi dokunma boyutu hesabı GEÇTİ");
        var motor=DunyaMotoru.Olustur(mod);
        var ortam=new DunyaOrtami { Simdi=1800000000000, Tohum=23, Botlar=false };
        string bos=motor.DepoJson();
        foreach(var halk in new[]{"sancak","ocak"})
        foreach(var cins in new[]{"m","f"})
        foreach(var sinif in new[]{"warrior","rogue","mage","priest"})
        {
            motor.DepoYukle(bos);
            var girdi=new JsonObject { ["name"]="Elara",["race"]=halk,["gender"]=cins,["cls"]=sinif };
            var ac=motor.HesapIslemi("local","char.create",girdi.ToJsonString(),ortam);
            Kontrol(ac.Tamam,ac.Kod);
            var gir=motor.Gonder(1,"{\"type\":\"ping\"}",ortam);
            var karakter=JsonNode.Parse(gir.DurumJson)["char"];
            Kontrol((string)karakter["race"]==halk && (string)karakter["gender"]==cins &&
                (string)karakter["cls"]==sinif,"Başlangıç kimliği");
            var ilkMenu=JsonNode.Parse(motor.Menu(gir.DurumJson,"canta",ortam.Simdi));
            CantaBilgisi(ilkMenu,JsonNode.Parse(gir.DurumJson));
            var ilkSatirlar=ilkMenu["rows"].AsArray();
            string[] beklenen=sinif switch {
                "warrior"=>Array.Empty<string>(), "mage"=>new[]{"w_staff_0"},
                "rogue"=>new[]{"w_dagger_0","w_dagger_0"}, _=>new[]{"w_mace_0","w_shield_0"}
            };
            Kontrol(ilkSatirlar.Select(x=>(string)x["ikon"]).SequenceEqual(beklenen) &&
                ilkSatirlar.Select(x=>(int)x["esyaId"]).Distinct().Count()==ilkSatirlar.Count &&
                ilkSatirlar.All(x=>(bool)x["takili"] && x["sat"]==null && x["parcala"]==null),
                "Başlangıç çantası "+sinif);
            string sabit=motor.DepoJson();
            if(ilkSatirlar.Count==0)
                Kontrol(motor.Menu(gir.DurumJson,"donanim",ortam.Simdi,"{\"id\":1}")=="{}","Boş çanta");
            foreach(var s in ilkSatirlar)
            {
                int id=(int)s["esyaId"];
                var plan=JsonNode.Parse(motor.Menu(gir.DurumJson,"donanim",ortam.Simdi,
                    JsonSerializer.Serialize(new {id})));
                var kalan=plan["secimler"][0]["parcalar"].AsArray();
                Kontrol((int)plan["id"]==id && (string)plan["cins"]==cins && (string)plan["sinif"]==sinif &&
                    (string)plan["halk"]==halk && (bool)plan["takili"] &&
                    plan["mevcut"].AsArray().Count==beklenen.Length && kalan.Count==beklenen.Length-1 &&
                    kalan.All(x=>(int)x["id"]!=id),"Başlangıç denemesi "+sinif);
            }
            Kontrol(sabit==motor.DepoJson(),"Deneme başlangıç kaydını değiştirdi");
            if(cins=="f" && sinif=="warrior") await EsyaKuyrugu(mod,sabit,ortam.Simdi);
            if(halk=="ocak" && cins=="f" && sinif=="warrior")
            {
                var ornek=JsonNode.Parse(sabit);
                ornek["players"][0]["state"]["tut"]["end"]=ortam.Simdi;
                TopluSinamasi(motor,ornek,new DunyaOrtami { Simdi=ortam.Simdi,Tohum=23,Botlar=false });
            }
        }
        Console.WriteLine("T19 · İki halk, dört sınıf, iki cinsiyet ve başlangıç çantası GEÇTİ");
        motor.DepoYukle(bos);
        var yeni=motor.HesapIslemi("local","char.create",
            "{\"name\":\"Elara\",\"race\":\"sancak\",\"cls\":\"warrior\",\"gender\":\"m\"}",ortam);
        Kontrol(yeni.Tamam,yeni.Kod);
        Kontrol(motor.Gonder(1,"{\"type\":\"ping\"}",ortam).Tamam,"İlk şehir girişi");
        var depo=JsonNode.Parse(motor.DepoJson());
        var p=depo["players"][0]["state"];
        p["tut"]["end"]=ortam.Simdi;
        p["akce"]=500000;
        bool tasli=p["f01"]!=null;
        int stok=tasli?0:123;
        p["toz"]=stok;
        var esyalar=p["items"].AsArray();
        void Hazirla(int adet,string[] tabanlar=null)
        {
            esyalar.Clear();
            for(int i=1;i<=adet;i++)
                esyalar.Add(new JsonObject { ["id"]=i, ["b"]=tabanlar?[i-1]??"w:sword:0", ["g"]=0, ["p"]=0 });
            p["nextItem"]=adet+1;
            motor.DepoYukle(depo.ToJsonString());
        }
        JsonArray Menu(string key="canta") =>
            JsonNode.Parse(motor.Menu(p.ToJsonString(),key,ortam.Simdi))["rows"].AsArray();
        DunyaSonucu Gonder(string komut)
        {
            ortam.Simdi+=5000;
            return motor.Gonder(1,komut,ortam);
        }
        void Red(string komut,string kod)
        {
            string once=motor.DepoJson();
            var r=Gonder(komut);
            Kontrol(!r.Tamam && r.Kod==kod && motor.DepoJson()==once,komut+" "+r.Kod);
        }
        SiraSinamasi(motor,p.DeepClone(),ortam.Simdi);
        TopluSinamasi(motor,depo.DeepClone(),ortam);
        var katalog=Tabanlar(kok);
        var anahtarlar=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        int sayfalar=0;
        foreach(var grup in katalog.Keys.Chunk(120))
        {
            Hazirla(grup.Length,grup);
            var canta=Menu();
            var orsPanel=JsonNode.Parse(motor.Menu(p.ToJsonString(),"anvil",ortam.Simdi));
            Kontrol(orsPanel["cantaBakiye"]==null && orsPanel["cantaYer"]==null,"Örs özeti");
            var orste=orsPanel["rows"].AsArray();
            var satista=Menu("sat");
            var ganimet=System.Text.Json.JsonSerializer.Serialize(new { loot=grup.Select(b=>new {t="item",b}) });
            var odul=JsonNode.Parse(motor.Menu(p.ToJsonString(),"savasOdulu",ortam.Simdi,ganimet))["satirlar"].AsArray();
            Kontrol(satista.Count==grup.Length && odul.Count==grup.Length,"Pazar ve ganimet kapsamı");
            Kontrol(canta.Count==grup.Length && orste.Count==grup.Length,"Simge satır sayısı");
            for(int sayfa=0;sayfa<=Canta.SonSayfa(grup.Length);sayfa++)
            {
                sayfalar++;
                int baslangic=sayfa*Canta.Kapasite;
                for(int i=baslangic;i<Math.Min(baslangic+Canta.Kapasite,grup.Length);i++)
                {
                    string ikon=grup[i].Replace(':','_');
                    int id=(int)canta[i]["esyaId"];
                    int Kimlik(int j)=>(int)orste[j]["esyaId"];
                    int orsSayfa=Canta.EsyaSayfasi(orste.Count,sayfa,id,Kimlik);
                    int yuva=Canta.Secim(orste.Count,orsSayfa,id,Kimlik);
                    var hedef=orste[orsSayfa*Canta.Kapasite+yuva];
                    string ad=katalog[grup[i]]+" +0";
                    Kontrol(((string)satista[i]["ad"]).StartsWith(ad+" · ",StringComparison.Ordinal) &&
                        ((string)satista[i]["ad"]).EndsWith(" · #"+id,StringComparison.Ordinal) &&
                        (string)satista[i]["hedef"]=="fiyat:"+id && (string)odul[i]==katalog[grup[i]] &&
                        (string)canta[i]["ad"]==ad && (string)hedef["ad"]==ad &&
                        ((string)hedef["uyari"]).StartsWith(ad+" ›",StringComparison.Ordinal),
                        "Türkçe ad "+grup[i]+" / "+canta[i]["ad"]);
                    var komut=JsonNode.Parse((string)hedef["komut"]);
                    Kontrol((string)komut["type"]=="anvil.upgrade" && (int)komut["id"]==id,
                        "Güçlendirme hedefi "+grup[i]);
                    Kontrol(id==i+1 && yuva>=0 && yuva<Canta.Kapasite && (int)hedef["esyaId"]==id &&
                        (string)canta[i]["ikon"]==ikon && (string)hedef["ikon"]==ikon &&
                        anahtarlar.Add(ikon),"Sayfa, örnek veya simge uyuşmazlığı "+grup[i]);
                }
            }
        }
        Kontrol(anahtarlar.Count==702,"T54 tam simge kapsamı");
        // Her örnek için geçerli bir satış fiyatı. Fiyat bandı dışındaki ilanlar satın alınamaz.
        int[] tutar={50,2400,7200,7200};
        var ilanlar=System.Text.Json.JsonSerializer.Serialize(new {
            listings=new[]{"w:staff:0","s:asa","u:kurtcekici","u:bozkurtcekici"}.Select((b,i)=>
                new {item=new {b,p=1,g=0},name="Doruk",price=tutar[i],id=i+1,mine=false,exp=ortam.Simdi+120000})
        });
        var ilan=JsonNode.Parse(motor.Menu(p.ToJsonString(),"ilan",ortam.Simdi,ilanlar))["rows"].AsArray();
        string[] korunan={"Meşe Asa","Kahraman Asası","Bozkurt Çekici","Yaban Kurt Çekici"};
        var satirlar=ilan.Where(x=>((string)x["hedef"]).StartsWith("pazar:sec:")).ToArray();
        var ayrintilar=satirlar.Select(x=>{
            var arama=new PazarArama();
            arama.Yenile(ilanlar);
            arama.Sec((string)x["hedef"]);
            var veri=System.Text.Json.JsonSerializer.Serialize(arama.Veri,new System.Text.Json.JsonSerializerOptions{IncludeFields=true});
            return JsonNode.Parse(motor.Menu(p.ToJsonString(),"ilan",ortam.Simdi,veri))["rows"][0];
        }).ToArray();
        Kontrol(ayrintilar.Length==korunan.Length && ayrintilar.Select((s,i)=>
            (string)satirlar[i]["ad"]==(string)s["ad"] && (string)satirlar[i]["komut"]=="" &&
            (string)s["ad"]==korunan[i]+" +1 · "+tutar[i]+" Akçe" &&
            ((string)s["uyari"]).StartsWith((string)s["ad"]+" · ",StringComparison.Ordinal) &&
            ((string)s["uyari"]).EndsWith("\nSatıcı · Doruk\nKalan "+(500000-tutar[i])+" Akçe. Satın alınsın mı?",StringComparison.Ordinal) &&
            (int)JsonNode.Parse((string)s["komut"])["id"]==i+1).All(x=>x),"Pazar ilanlarının kimliği ve fiyatı");
        Console.WriteLine($"T19/T41/T54 · {sayfalar} sayfada {anahtarlar.Count} Türkçe ad, çanta ve örs simgesi, örnek, seçim, pazar ve ganimet GEÇTİ");

        foreach(var (adet,son) in new[]{(0,0),(1,0),(15,0),(16,1),(119,7),(120,7)})
        {
            Hazirla(adet);
            string once=motor.DepoJson();
            var panel=JsonNode.Parse(motor.Menu(p.ToJsonString(),"canta",ortam.Simdi));
            CantaBilgisi(panel,p);
            var bosFiltre=JsonNode.Parse(motor.Menu(p.ToJsonString(),"canta",ortam.Simdi,"{\"filtre\":\"jewel\"}"));
            CantaBilgisi(bosFiltre,p);
            Kontrol(bosFiltre["rows"].AsArray().Count==0 && motor.DepoJson()==once,"Boş filtrede bakiye ve kayıt");
            var satir=panel["rows"].AsArray();
            Kontrol(satir.Count==adet && Canta.SonSayfa(adet)==son,"Sayfa "+adet);
            int secim=Canta.Secim(adet,son,adet,i=>(int)satir[i]["esyaId"]);
            Kontrol(secim==(adet==0?-1:(adet-1)%15),"Son eşya "+adet);
            if(adet==120) Red("{\"type\":\"battle.start\",\"stage\":\"1-1\"}","bag-full");
        }
        Console.WriteLine("T19 · İki halk, 18 filtre ve sıra, 0–120 eşya, boş filtrede dolu çanta uyarısı ve "+(tasli?"Kaba Bileği Taşı":"Örs Tozu")+" GEÇTİ");
        var secenekler=new JsonSerializerOptions { IncludeFields=true };
        foreach(var (adet,alan,g,taban,arti,kademe) in new[]{
            (16,"sat",0,"w:sword:0",1,0),(1,"parcala",0,"w:sword:0",1,0),
            (1,"parcala",1,"w:sword:0",1,1),(1,"parcala",0,"u:kurtcekici",1,2),
            (1,"parcala",0,"w:sword:0",9,0)})
        {
            Hazirla(adet);
            var it=esyalar[adet-1];
            it["b"]=taban;it["g"]=g;it["p"]=arti;
            motor.DepoYukle(depo.ToJsonString());
            string once=motor.DepoJson();
            var s=Menu()[adet-1];
            string komut=(string)s[alan];
            var teklif=s["parcalaBedeli"].Deserialize<ParcalaTeklifi>(secenekler);
            var silmeOnayi=new TekOnay<string>();
            silmeOnayi.Ac(komut);
            silmeOnayi.Vazgec();
            Kontrol(silmeOnayi.Al()==null && once==motor.DepoJson(),"Önizleme ve vazgeçme");
            silmeOnayi.Ac(komut);
            var r=Gonder(silmeOnayi.Al());
            Kontrol(r.Tamam && silmeOnayi.Al()==null,komut+" "+r.Kod);
            var sonra=JsonNode.Parse(r.DurumJson);
            var sonuc=JsonNode.Parse(r.SonucJson);
            var kalan=sonra["items"].AsArray();
            if(alan=="sat")
                Kontrol((int)sonuc["akce"]==(int)s["akce"] && (int)sonra["akce"]==(int)p["akce"]+(int)s["akce"],"Satış önizlemesi");
            else if(!tasli)
            {
                int toz=(int)sonuc["toz"];
                Kontrol(toz==teklif.toz && (int)sonra["toz"]==stok+toz &&
                    teklif.Onizleme()==toz+" Örs Tozu" && teklif.Sonuc(toz,0,null).EndsWith("+"+toz+" Örs Tozu"),"Toz önizlemesi");
            }
            else
            {
                int akce=(int)sonuc["akce"];
                var tas=sonuc["tas"].Deserialize<int[]>();
                int n=tas[kademe];
                string ad=new[]{"Kaba","İnce","Usta"}[kademe]+" Bileği Taşı";
                string metin=teklif.Sonuc(0,akce,tas);
                Kontrol(teklif.kademe==kademe && teklif.tasAdi==ad && teklif.akce==akce &&
                    akce<(int)s["akce"] && (int)sonra["akce"]==(int)p["akce"]+akce &&
                    (int)sonra["toz"]==0 && n>=teklif.alt && n<=teklif.ust && teklif.ust-teklif.alt<=1 &&
                    teklif.Onizleme().Contains(akce+" Akçe") && teklif.Onizleme().Contains(ad) &&
                    !teklif.Onizleme().Contains("Toz") && metin.Contains("+"+akce+" Akçe") &&
                    metin.EndsWith(n==0?"Taş çıkmadı":"+"+n+" "+ad),"Taş ve Akçe sonucu "+metin);
                Kontrol(arti==9 ? teklif.alt==1 && teklif.ust==1 : teklif.ust==teklif.alt+1 &&
                    teklif.Onizleme().Contains(teklif.alt+" veya "+teklif.ust),"Kesirli taş önizlemesi");
                for(int i=0;i<3;i++) Kontrol((int)sonra["stones"][i]==(int)p["stones"][i]+(i==kademe?n:0),"Taş bakiyesi");
            }
            CantaBilgisi(JsonNode.Parse(motor.Menu(sonra.ToJsonString(),"canta",ortam.Simdi)),sonra);
            Kontrol(kalan.Count==adet-1 && kalan.All(x=>(int)x["id"]!=adet)
                && Canta.SonSayfa(kalan.Count)==0,"Son yuvayı kaldırma");
            Red(komut,"no-item");
        }
        Console.WriteLine("T19/T52 · Parçala, üç nadirlik, onay, ret, bakiye · "+(tasli?"taş ve Akçe":"Örs Tozu")+" GEÇTİ");
        Hazirla(2);
        esyalar[0]["b"]="u:kurtcekici";
        esyalar[1]["b"]="u:bozkurtcekici";
        var cekicler=Menu();
        Kontrol((string)cekicler[0]["ikon"]=="u_kurtcekici" &&
            (string)cekicler[1]["ikon"]=="u_bozkurtcekici","Korunan çekiçler");
        Hazirla(3);
        esyalar[1]["b"]="w:shield:0";
        esyalar[2]["b"]="w:axe2:0";
        motor.DepoYukle(depo.ToJsonString());
        var eylemler=Menu();
        foreach(int i in new[]{0,1,2,0})
        {
            var r=Gonder((string)eylemler[i]["komut"]);
            Kontrol(r.Tamam,"Kuşan "+i+" "+r.Kod);
            var durum=JsonNode.Parse(r.DurumJson);
            var eq=durum["heroes"]["h0"]["eq"];
            Kontrol((int)eq["wr"]==(i==2?3:1) && (i==1?(int)eq["wl"]==2:eq["wl"]==null),"İki el");
            var sec=JsonNode.Parse(motor.Menu(r.DurumJson,"canta",ortam.Simdi))["rows"][i];
            Kontrol((bool)sec["takili"] && sec["sat"]==null && sec["parcala"]==null,"Takılı eşya");
        }
        Red((string)eylemler[0]["sat"],"item-equipped");
        Red((string)eylemler[0]["parcala"],"item-equipped");
        Console.WriteLine("T19/T52 · 0/1/15/16/119/120, tam çanta, örnek, tek/çift el ve satış GEÇTİ");

        Hazirla(2);
        esyalar[0]["r"]=1;
        esyalar[1]["p"]=9;
        motor.DepoYukle(depo.ToJsonString());
        var ors=Menu("anvil");
        Kontrol(ors.All(x=>x["sat"]==null && x["parcala"]==null &&
            (string)JsonNode.Parse((string)x["komut"])["type"]=="anvil.upgrade"),"Örs işlemleri");
        Red("{\"type\":\"anvil.reforge\",\"id\":1}",tasli?"removed":"reforged");
        if(tasli)
        {
            Red("{\"type\":\"anvil.craft\",\"g\":0}","removed");
            Red("{\"type\":\"upkeep.buy\",\"tier\":\"usta\"}","removed");
            Console.WriteLine("T53 · Su Ver, Taş Üret ve Bakım reddi, depo değişmedi GEÇTİ");
        }
        JsonNode IkinciOrnek(JsonArray liste)=>liste.Single(x=>(int)x["esyaId"]==2);
        string bas=(string)IkinciOrnek(ors)["komut"];
        Kontrol((int)JsonNode.Parse(bas)["id"]==2 &&
            ((string)IkinciOrnek(ors)["uyari"]).Contains("#2"),"Örs seçili örneği");
        Red(bas,"no-stone");
        p["stones"][0]=50;
        p["charms"]=1;
        p["embers"]=1;
        motor.DepoYukle(depo.ToJsonString());
        string ilk=motor.DepoJson();
        var onay=new TekOnay<string>();
        onay.Ac(bas);
        onay.Vazgec();
        Kontrol(onay.Al()==null && motor.DepoJson()==ilk,"Vazgeç");
        var klasor=Path.Combine(Path.GetTempPath(),"ors-"+Guid.NewGuid().ToString("N"));
        try
        {
            using(var dosya=new YerelDepo(klasor)) dosya.Yaz(ilk);
            var d=await YerelDunya.Ac(klasor,mod);
            var ekran=d.YeniEkran();
            onay.Ac(bas);
            var islem=d.Gonder(ekran,1,onay.Al(),ortam.Simdi+5000,98123);
            Kontrol(onay.Al()==null,"Çift onay");
            await d.Kapat();
            var yanit=await islem;
            Kontrol(yanit.Tamam,yanit.Kod);
            var sonuc=JsonNode.Parse(yanit.SonucJson);
            Kontrol((string)sonuc["out"]=="drop","Beklenen başarısızlık "+yanit.SonucJson);
            File.WriteAllText(Path.Combine(klasor,"dunya0.v51.tmp"),"kesinti");
            int ikinciUcret=0, ikinciTas=0;
            const string detay="{\"id\":2}";
            (string ad,string deger)[] onizleme=null;
            (string ad,string deger)[] Degerler(string json,string sutun) =>
                JsonNode.Parse(json)["satirlar"].AsArray()
                    .Select(x=>((string)x["ad"],(string)x[sutun])).ToArray();
            var tekrar=await YerelDunya.Ac(klasor,mod);
            try
            {
                var yeniEkran=tekrar.YeniEkran();
                var okuma=await tekrar.Gonder(yeniEkran,1,"{\"type\":\"ping\"}",ortam.Simdi+10000,24);
                var son=JsonNode.Parse(okuma.DurumJson);
                Kontrol((int)son["akce"]==500000-(int)sonuc["fee"] &&
                    (int)son["stones"][0]==50-(int)sonuc["stones"] &&
                    (int)son["items"][1]["p"]==8 && (int)son["items"][0]["r"]==1 &&
                    (int)son["toz"]==stok,"Tek harcama, eski haklar ve başarısız güçlendirme");
                Kontrol((int)son["charms"]==1 && (int)son["embers"]==1,"Seçilmemiş destek korunmalı");
                var menu=JsonNode.Parse(await tekrar.Menu(yeniEkran,okuma.DurumJson,"anvil",ortam.Simdi+10000));
                var secenek=IkinciOrnek(menu["rows"].AsArray())["ors"]["denemeler"].AsArray().Single(x=>(bool)x["muska"] && (bool)x["koz"]);
                string destekli=(string)secenek["komut"];
                var gorunum=await tekrar.Menu(yeniEkran,okuma.DurumJson,"esyaAyrinti",ortam.Simdi+10000,detay);
                onizleme=Degerler(gorunum,"sonra");
                Kontrol(onizleme.Length>0 && !onizleme.SequenceEqual(Degerler(gorunum,"once")),"+9 kazanımı");
                onay.Ac(destekli);
                onay.Vazgec();
                Kontrol(onay.Al()==null,"Destekli denemeden vazgeçme");
                onay.Ac(destekli);
                // +8'de 12 tohumunun zarı 0,288. Közle başarı %30, sade denemede %25.
                var ikinci=await tekrar.Gonder(yeniEkran,1,onay.Al(),ortam.Simdi+15000,12);
                Kontrol(ikinci.Tamam && onay.Al()==null,"Destekli denemede çift harcama");
                var basari=JsonNode.Parse(ikinci.SonucJson);
                Kontrol((string)basari["out"]=="ok" && (int)basari["plus"]==9,"Köz ile başarı "+ikinci.SonucJson);
                var gercek=await tekrar.Menu(yeniEkran,ikinci.DurumJson,"esyaAyrinti",ortam.Simdi+15000,detay);
                Kontrol(onizleme.SequenceEqual(Degerler(gercek,"once")),"Başarı ile önizleme eşleşmesi");
                ikinciUcret=(int)basari["fee"];
                ikinciTas=(int)basari["stones"];
            }
            finally { await tekrar.Kapat(); }
            var sonAcilis=await YerelDunya.Ac(klasor,mod);
            try
            {
                long e=sonAcilis.YeniEkran();
                var g=await sonAcilis.Gonder(e,1,"{\"type\":\"ping\"}",ortam.Simdi+20000,24);
                var kayit=JsonNode.Parse(g.DurumJson);
                var acilan=await sonAcilis.Menu(e,g.DurumJson,"esyaAyrinti",ortam.Simdi+20000,detay);
                Kontrol(onizleme.SequenceEqual(Degerler(acilan,"once")),"Yeniden açılan +9 nitelikleri");
                var menu=JsonNode.Parse(await sonAcilis.Menu(e,g.DurumJson,"anvil",ortam.Simdi+20000));
                Kontrol((int)kayit["akce"]==500000-(int)sonuc["fee"]-ikinciUcret &&
                    (int)kayit["stones"][0]==50-(int)sonuc["stones"]-ikinciTas &&
                    (int)kayit["charms"]==0 && (int)kayit["embers"]==0 &&
                    (int)kayit["items"][1]["p"]==9 && (int)kayit["items"][0]["r"]==1 &&
                    (int)kayit["toz"]==stok && IkinciOrnek(menu["rows"].AsArray())["ors"]["denemeler"].AsArray().Count==1,
                    "Yeniden açılışta kalan malzeme, örnek ve kazanılmış haklar");
            }
            finally { await sonAcilis.Kapat(); }
        }
        finally { if(Directory.Exists(klasor)) Directory.Delete(klasor,true); }
        Console.WriteLine("T41/T53 · r=1, ret, vazgeçme, tek onay, düşüş, +9 önizlemesi, muska ve közle başarı, iki kez yeniden açma GEÇTİ");
    }
}
