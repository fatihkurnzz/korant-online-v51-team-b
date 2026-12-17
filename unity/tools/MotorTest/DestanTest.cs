using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

// Yalnız geçici kayıtlar. Bölüm kilitleri için seviye ve önceki ilerleme testte kurulur.
static class DestanTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Destan · "+neden);
    }
    public static void Sina(Dictionary<string,string> mod)
    {
        foreach(string halk in new[]{"sancak","ocak"}) Dene(mod,halk);
    }
    static void Dene(Dictionary<string,string> mod,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var an=new DunyaOrtami{Simdi=1800000000000,Tohum=51,Botlar=false};
        var gir=m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name="Elara",race=halk,cls="warrior"}),an);
        Bekle(gir.Tamam,gir.Kod);
        JsonNode Yap(string komut,string ret=null)
        {
            var once=ret==null?null:m.DepoJson();
            var r=m.Gonder(1,komut,an);
            Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret && m.DepoJson()==once,komut+" "+r.Kod+" "+r.Mesaj);
            return ret==null?JsonNode.Parse(r.SonucJson):null;
        }
        void Kur(Action<JsonNode> f)
        {
            var d=JsonNode.Parse(m.DepoJson());
            f(d["players"][0]["state"]);
            m.DepoYukle(d.ToJsonString());
        }
        void Yukle()=>m=DunyaMotoru.Olustur(mod,m.DepoJson());
        JsonNode P()=>JsonNode.Parse(m.OyuncuJson(1));
        JsonNode Menu(string k)
        {
            string s=m.Menu(m.OyuncuJson(1),k,an.Simdi);
            Bekle(!s.Contains("undefined") && !s.Contains("NaN"),k+" metni");
            return JsonNode.Parse(s);
        }
        JsonArray Satir(string k)=>Menu(k)["rows"].AsArray();
        string Komut(JsonNode s)=>(string)s["komut"];
        Yap("{\"type\":\"tut.skip\"}");
        Kur(p=>p["lvl"]=1);
        JsonNode Son(string k)=>Satir(k).Last();
        string Hedef(JsonNode s)=>(string)s["hedef"];
        void Kapali(string k)=>Bekle(Satir(k).Count==0,"Kilit "+k);
        Bekle(Satir("destan").Count==8 && Hedef(Satir("destan")[0])=="","Seviye kilidi");
        foreach(string k in new[]{"bolum:1","ani:1","destanSon:1","bolum:0","bolum:01","bilmece:5:0"}) Kapali(k);
        Kur(p=>{p["lvl"]=65;p.AsObject().Remove("destan");});
        Bekle(Hedef(Satir("destan")[0])=="bolum:1" && Hedef(Satir("destan")[1])=="","Önceki bölüm");
        Kapali("bolum:2");
        Kapali("ani:1");
        JsonNode Savas(int id,bool ilk,bool zafer)
        {
            var sec=Son("bolum:"+id);
            Bekle(!string.IsNullOrEmpty((string)sec["uyari"]),"Savaş onayı");
            Yap(Komut(sec));
            var b=m.SavasOku(1);
            Bekle(b.Kip=="destan","Kip");
            var motor=SavasMotoru.Olustur(mod,b.Kurulum);
            var adim=motor.Baslat();
            int i=0;
            while(adim.Bitti==null && i<320)
            {
                var h=motor.OtoSecim();
                an.Simdi+=5000;
                an.Tohum++;
                var r=m.Gonder(1,m.Hamle(b.Id,i,h.BeceriId,h.HedefId),an);
                Bekle(r.Tamam,"Hamle "+r.Kod);
                adim=motor.Ilerle(h.BeceriId,h.HedefId,m.Nonce(r.SonucJson));
                if(++i==1)
                {
                    Yukle();
                    var geri=m.SavasOku(1);
                    Bekle(geri.Id==b.Id && geri.Gecmis.Count==1 && geri.Kip=="destan","Açık savaş");
                    motor=SavasMotoru.Olustur(mod,geri.Kurulum);
                    motor.Baslat();
                    var g=geri.Gecmis.Single();
                    var son=motor.Ilerle(g.Beceri,g.Hedef,g.Nonce);
                    Bekle(son.OlaylarJson==adim.OlaylarJson,"Devam");
                    adim=son;
                }
            }
            Bekle(i>0 && adim.Bitti!=null,"Savaş sonu");
            string bitir=JsonSerializer.Serialize(new{type="battle.finish",id=b.Id,actions=Array.Empty<int>()});
            var sonuc=Yap(bitir);
            Bekle((int)sonuc["chapter"]==id && (bool)sonuc["win"]==zafer && (bool)sonuc["first"]==ilk && m.SavasOku(1)==null,"Bölüm sonucu "+id);
            Yap(bitir,"no-battle");
            Yukle();
            return sonuc;
        }
        Bekle((int)Savas(1,true,true)["destan"]==1,"İlk zafer");
        int yakut=(int)P()["yakut"];
        long akce=(long)P()["akce"];
        var tekrar=Savas(1,false,true);
        Bekle((int)P()["yakut"]==yakut && (long)P()["akce"]==akce && (int)tekrar["xp"]==0 &&
            tekrar["destan"]==null && (tekrar["loot"]?.AsArray().Count??0)==0,"Tek ödül");
        void Tamamla(int id)=>Kur(p=>p["destan"]["done"][id.ToString()]=1);
        Tamamla(2); Tamamla(3);
        foreach(string k in new[]{"bilmece:1:","bilmece:4","bilmece:4:3","bilmece:4:000","bilmece:4::","bilmece:5:","ani:4","destanSon:4"}) Kapali(k);
        string Coz(int id,string yol)
        {
            string k="bilmece:"+id+":";
            for(int i=0;i<yol.Length;i++)
            {
                var satir=Satir(k);
                Bekle(satir.Count==4,"Soru ve üç seçenek");
                var s=satir[1+yol[i]-'0'];
                if(id==5)
                    foreach(var red in satir.Skip(1).Where(x=>x!=s))
                        Bekle(Hedef(red)=="izYanlis" && Komut(red)=="","Yanlış iz");
                if(i+1==yol.Length) return Komut(s);
                k=Hedef(s);
                Bekle(k=="bilmece:"+id+":"+yol.Substring(0,i+1),"İlerleme");
            }
            throw new Exception("Eksik seçim");
        }
        Bekle(Hedef(Son("bolum:4"))=="bilmece:4:","Arşiv");
        Yap(Coz(4,"001"),"wrong");
        Kapali("ani:4");
        Bekle(Yap(Coz(4,"201"))["loot"].AsArray().Count==2,"Arşiv ödülü");
        Yukle();
        Bekle(Yap(Coz(4,"201"))["loot"].AsArray().Count==0,"Arşiv tekrarı");
        Kapali("bilmece:5:1");
        Kapali("bilmece:5:002");
        Bekle((bool)Yap(Coz(5,"0012"))["done"],"İz sürme");
        Tamamla(6);
        Yap("{\"type\":\"battle.start\",\"mode\":\"destan\",\"ch\":7}","need-puzzle");
        Yap(Coz(7,"100"),"wrong");
        Bekle((bool)Yap(Coz(7,"101"))["battle"],"Rünler");
        Yukle();
        Kapali("ani:7"); Kapali("destanSon:7"); Kapali("bolum:8");
        Bekle((int)JsonNode.Parse(Komut(Son("bolum:7")))["ch"]==7 && m.SavasOku(1)==null,"Rünlerden sonra açık onay");
        Kur(p=>p["lvl"]=50);
        yakut=(int)P()["yakut"];
        akce=(long)P()["akce"];
        var kayip=Savas(7,true,false);
        Bekle(kayip["destan"]==null && (int)P()["yakut"]==yakut && (long)P()["akce"]==akce
            && (int)P()["destan"]["pz"]["7"]==1,"Yenilgide rün kaydı ve ödül");
        Kapali("ani:7"); Kapali("bolum:8");
        Kur(p=>p["lvl"]=65);
        Tamamla(7); Tamamla(8);
        for(int id=1;id<=8;id++)
        {
            var kendi=Satir("bolum:"+id);
            var oteki=Satir("ani:"+id);
            var son=Satir("destanSon:"+id);
            Bekle(son.Count>0 && son.Last()["ad"].ToString()==kendi.Last()["ad"].ToString(),"Sonsöz");
            Bekle(kendi[0]["ad"].ToString()!=oteki[0]["ad"].ToString() && Hedef(oteki.Last())=="destanaDon","Öteki anı");
            foreach(var s in kendi.Concat(son).Concat(oteki))
                Bekle((int)s["hikaye"]["resim"]==id && (string)s["hikaye"]["ani"]==(oteki.Contains(s)?"":"ani:"+id),"Çizim ve anı");
            Bekle(DefterDuzeni.Kapasite("bolum:"+id,4)==1 && DefterDuzeni.Sayfa("ani:"+id,2,5)==2,"Sayfalama");
        }
        Console.WriteLine("Destan · "+halk+" · 8 bölüm, anılar, üç bulmaca, kayıtlı zafer, yenilgi ve tekrarda tek ödül GEÇTİ");
    }
}
