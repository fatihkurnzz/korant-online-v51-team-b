using System;
using System.IO;
using System.Text.Json;
using System.Collections.Generic;
using System.Threading.Tasks;
using Korant.Motor;

static class YerelTest
{
    static void Dogru(bool ok, string ad) { if (!ok) throw new Exception(ad); }
    static async Task Red<T>(Func<Task> islem) where T : Exception
    {
        try { await islem(); } catch (T) { return; }
        throw new Exception("Beklenen hata alınmadı " + typeof(T));
    }

    static async Task Oturum(Dictionary<string,string> mod)
    {
        string dizin=Path.Combine(Path.GetTempPath(),"korant-oturum-"+Guid.NewGuid().ToString("N"));
        long t=1800000000000;
        var d=await YerelDunya.Ac(dizin,mod);
        try
        {
            long id=d.YeniEkran();
            const string bir=@"{""name"":""Işıkhan"",""race"":""ocak"",""cls"":""warrior"",""gender"":""m""}";
            const string iki=@"{""name"":""Elara"",""race"":""sancak"",""cls"":""mage"",""gender"":""f""}";
            var ilk=d.Hesap(id,"char.create",bir,t,1);
            var cift=d.Hesap(id,"char.create",bir,t,1);
            Dogru((await ilk).Tamam && (await cift).Kod=="name-taken","Çift karakter oluşturma");
            var eski=await d.Gonder(id,1,@"{""type"":""ping""}",t+=6000,2);
            Dogru(eski.Tamam && d.Guncel(eski) && eski.DurumJson.Contains("Işıkhan"),"İlk oyuncu");
            id=d.YeniEkran();
            var sec=await d.Hesap(id,"char.create",iki,t+=60000,3);
            var yeni=await d.Gonder(id,2,@"{""type"":""ping""}",t+=6000,4);
            // Önceki sonucu ancak yeni karakterin yanıtından sonra ekrana vermeyi dene.
            Dogru(sec.Tamam && yeni.Tamam && yeni.DurumJson.Contains("Elara") &&
                d.Guncel(yeni) && d.Guncel(sec) && !d.Guncel(eski) && !d.Guncel(await cift),
                "T09 gecikmiş başarı veya ret");
            await Red<InvalidOperationException>(()=>d.Gonder(eski.Ekran,1,"{}",t,5));
            var istek=d.Gonder(id,2,@"{""type"":""tut.skip""}",t+=6000,6);
            // Arayüz henüz yanıtı almadan, kapatmayı çağırmadan yazımın bitmesini bekle.
            bool yazildi=d.YazimiBekle(250);
            Dogru((yazildi || d.YazimiBekle(10000)) && istek.IsCompletedSuccessfully,"T36 bekleyen yazım");
            string anlik=Directory.CreateDirectory(Path.Combine(dizin,"anlik")).FullName;
            foreach(var f in Directory.GetFiles(dizin,"*.v51")) File.Copy(f,Path.Combine(anlik,Path.GetFileName(f)));
            var kayit=await istek;
            Dogru(kayit.Tamam && d.Guncel(kayit),"T36 son işlem");
            using var hak=JsonDocument.Parse(kayit.DurumJson);
            void Haklar(string json)
            {
                using var acilan=JsonDocument.Parse(json);
                foreach(var k in new[]{"name","akce","yakut","items","heroes","lvl","tut","nextItem"})
                    Dogru(acilan.RootElement.GetProperty(k).GetRawText()==hak.RootElement.GetProperty(k).GetRawText(),
                        "T36 son hak "+k);
            }
            using(var depo=new YerelDepo(anlik))
            {
                var motor=DunyaMotoru.Olustur(mod,depo.Oku());
                Haklar(motor.OyuncuJson(2));
            }
            await d.Kapat();
            Dogru(!d.Guncel(kayit),"Kapalı dünya");
            d=await YerelDunya.Ac(dizin,mod);
            id=d.YeniEkran();
            var liste=await d.Hesap(id,"char.list","{}",t+=6000,7);
            Dogru(!d.Guncel(eski) && d.Guncel(liste) && liste.SonucJson.Contains(@"""cur"":""2"""),"T09 yeni oturum");
            var red=await d.Gonder(id,2,@"{""type"":""tut.skip""}",t+=6000,8);
            Dogru(!red.Tamam && red.Kod=="tut-ended","T36 öğretici tekrarı "+red.Kod);
            var son=await d.Gonder(id,2,@"{""type"":""ping""}",t+=6000,9);
            Dogru(son.Tamam,"T36 tekrar giriş");
            Haklar(son.DurumJson);
            Console.WriteLine("T09/T36 · çift oluşturma, gecikmiş başarı ve ret, iki karakter, yazım ve geri dönüş GEÇTİ");
        }
        finally { await d.Kapat(); Directory.Delete(dizin,true); }
    }

    public static async Task Sina(Dictionary<string,string> mod)
    {
        await Oturum(mod);
        string dizin = Path.Combine(Path.GetTempPath(), "korant-" + Guid.NewGuid().ToString("N"));
        const long zaman = 1800000000000;
        string a = Path.Combine(dizin, "dunya0.v51"), b = Path.Combine(dizin, "dunya1.v51");
        YerelDunya d = null;
        try
        {
            d = await YerelDunya.Ac(dizin, mod);
            await Red<IOException>(() => YerelDunya.Ac(dizin, mod));
            long id = d.YeniEkran();
            var ilk = d.Hesap(id, "char.create", "{\"name\":\"Işıkhan\",\"race\":\"ocak\",\"cls\":\"warrior\",\"gender\":\"m\"}", zaman, 1);
            var ikinci = d.Hesap(id, "char.create", "{\"name\":\"Elara\",\"race\":\"sancak\",\"cls\":\"mage\",\"gender\":\"f\"}", zaman+60000, 2);
            await d.Kapat();
            Dogru((await ilk).Tamam && (await ikinci).Tamam, "İki halk ve kuyruk kapanışı");
            var saglam = File.ReadAllBytes(b);
            File.WriteAllText(b + ".tmp", "yarım");
            for (int tur=0; tur<2; tur++)
            {
                d = await YerelDunya.Ac(dizin, mod);
                id = d.YeniEkran();
                var liste = await d.Hesap(id, "char.list", "{}", zaman+70000, 3);
                Dogru(liste.Tamam && liste.SonucJson.Contains("Işıkhan") && liste.SonucJson.Contains("Elara"), "İkinci açılış");
                d.YeniEkran();
                Dogru(!d.Guncel(id), "Eski yanıt");
                await Red<InvalidOperationException>(() => d.Gonder(id, 1, "{}", zaman, 4));
                await d.Kapat();
            }
            var bozuk = (byte[])saglam.Clone();
            bozuk[21] ^= 1;
            File.WriteAllBytes(b, bozuk);
            d = await YerelDunya.Ac(dizin, mod);
            id = d.YeniEkran();
            var eski = await d.Hesap(id, "char.list", "{}", zaman+80000, 5);
            Dogru(d.YedektenAcildi && eski.SonucJson.Contains("Işıkhan") && !eski.SonucJson.Contains("Elara"), "Bozuk yuvadan dönüş");
            await d.Kapat();
            saglam[4] = 2;
            File.WriteAllBytes(b, saglam);
            await Red<NotSupportedException>(() => YerelDunya.Ac(dizin, mod));
            Dogru(File.ReadAllBytes(b)[4] == 2, "İleri sürüm korunmalı");
            File.WriteAllText(b, "eksik");
            File.WriteAllText(a, "eksik");
            await Red<KurtarmaGerekli>(() => YerelDunya.Ac(dizin, mod)); // UC-02: InvalidDataException → KurtarmaGerekli
            File.Delete(a);
            File.Delete(b);
            Directory.CreateDirectory(a + ".tmp");
            d = await YerelDunya.Ac(dizin, mod);
            id = d.YeniEkran();
            await Red<UnauthorizedAccessException>(() => d.Hesap(id, "char.create", "{\"name\":\"Elara\",\"race\":\"sancak\",\"cls\":\"mage\",\"gender\":\"f\"}", zaman, 7));
            Dogru(!d.YazimiBekle(250),"Hatalı yazım başarı sayıldı");
            await Red<IOException>(() => d.Hesap(id, "char.list", "{}", zaman, 8));
            Console.WriteLine("Yerel dünya / iki halk, FIFO, kapanış, kilit, yedek, eski ekran, ileri sürüm ve yazma hatası GEÇTİ");
        }
        finally
        {
            if (d != null) await d.Kapat();
            if (Directory.Exists(dizin)) Directory.Delete(dizin, true);
        }
    }
}
