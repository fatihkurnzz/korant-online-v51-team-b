using System;
using System.IO;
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

    public static async Task Sina(Dictionary<string,string> mod)
    {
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
            await Red<InvalidDataException>(() => YerelDunya.Ac(dizin, mod));
            File.Delete(a);
            File.Delete(b);
            Directory.CreateDirectory(a + ".tmp");
            d = await YerelDunya.Ac(dizin, mod);
            id = d.YeniEkran();
            await Red<UnauthorizedAccessException>(() => d.Hesap(id, "char.create", "{\"name\":\"Elara\",\"race\":\"sancak\",\"cls\":\"mage\",\"gender\":\"f\"}", zaman, 7));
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
