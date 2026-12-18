using System;
using System.IO;
using System.IO.Compression;
using System.Security.Cryptography;
using Korant.Motor;
using Korant.SahneEditor;

static class AndroidPaketTest
{
    public static void Sina(string kaynak)
    {
        string klasor=Directory.CreateTempSubdirectory("korant-apk-").FullName;
        string yol=Path.Combine(klasor,"test.apk");
        try
        {
            var liste=File.ReadAllBytes(Path.Combine(kaynak,"js/liste.json"));
            var adlar=SavasMotoru.ListeyiCoz(System.Text.Encoding.UTF8.GetString(liste));
            void Paket(string hata)
            {
                using var f=File.Create(yol);
                using var z=new ZipArchive(f,ZipArchiveMode.Create);
                void Ekle(string ad,byte[] veri)
                {
                    if(hata=="eksik "+ad) return;
                    using var v=z.CreateEntry(ad,CompressionLevel.NoCompression).Open();
                    v.Write(veri,0,veri.Length);
                }
                Ekle("AndroidManifest.xml",new byte[]{1});
                Ekle("classes.dex",hata=="boş"?Array.Empty<byte>():new byte[]{1});
                var h=new byte[64];
                new byte[]{127,69,76,70,2,1}.CopyTo(h,0);
                h[16]=3;
                h[18]=183;
                Ekle("lib/arm64-v8a/libunity.so",h);
                if(hata=="yanlış işlemci") h[18]=62;
                Ekle("lib/arm64-v8a/libil2cpp.so",h);
                Ekle("assets/js/liste.json",liste);
                if(hata=="çift") Ekle("assets/js/liste.json",liste);
                foreach(var ad in adlar)
                {
                    byte[] veri=File.ReadAllBytes(Path.Combine(kaynak,"js/shared",ad));
                    if(hata=="bayt" && ad=="battle.js") veri[0]^=1;
                    Ekle("assets/js/shared/"+ad,veri);
                }
            }
            Paket("");
            string beklenen=Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(yol))).ToLowerInvariant();
            if(AndroidPaket.Dogrula(yol,kaynak)!=beklenen) throw new Exception("APK karması");
            string[] kusurlar={"eksik AndroidManifest.xml","boş","yanlış işlemci","çift","bayt",
                "eksik lib/arm64-v8a/libil2cpp.so","eksik lib/arm64-v8a/libunity.so",
                "eksik assets/js/shared/world.js","eksik assets/js/liste.json","kesik"};
            foreach(var kusur in kusurlar)
            {
                if(kusur=="kesik") File.WriteAllBytes(yol,new byte[]{80,75});
                else Paket(kusur);
                try { AndroidPaket.Dogrula(yol,kaynak); }
                catch(InvalidDataException) { continue; }
                throw new Exception("Bozuk paket kabul edildi: "+kusur);
            }
            Console.WriteLine($"Sentetik APK · {adlar.Length} modül ve SHA-256 eşleşti, {kusurlar.Length} bozuk paket reddedildi.");
        }
        finally { Directory.Delete(klasor,true); }
    }
}
