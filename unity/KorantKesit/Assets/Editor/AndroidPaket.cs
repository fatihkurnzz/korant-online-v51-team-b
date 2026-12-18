using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Security.Cryptography;
using Korant.Motor;

namespace Korant.SahneEditor
{
    // Kurulum veya imza doğrulaması değildir. Derlenen APK ile bu kopyanın çevrimdışı
    // kural dosyalarını karşılaştırır. Paketten hiçbir dosya çalıştırılmaz.
    internal static class AndroidPaket
    {
        internal static string Dogrula(string yol, string kaynak)
        {
            using var dosya = File.OpenRead(yol);
            using var sha = SHA256.Create();
            using (var zip = new ZipArchive(dosya, ZipArchiveMode.Read, true))
            {
                var girisler = new Dictionary<string, ZipArchiveEntry>(StringComparer.Ordinal);
                foreach (var g in zip.Entries)
                {
                    if (g.Name.Length == 0) continue;
                    if (girisler.ContainsKey(g.FullName))
                        throw new InvalidDataException("Yinelenen APK girdisi: " + g.FullName);
                    girisler.Add(g.FullName, g);
                }

                ZipArchiveEntry Bul(string ad)
                {
                    if (!girisler.TryGetValue(ad, out var g) || g.Length == 0)
                        throw new InvalidDataException("Eksik veya boş APK girdisi: " + ad);
                    return g;
                }

                void Esle(string ad)
                {
                    var g = Bul("assets/" + ad);
                    using var asil = File.OpenRead(Path.Combine(kaynak, ad));
                    using var veri = g.Open();
                    if (g.Length != asil.Length ||
                        !string.Equals(BitConverter.ToString(sha.ComputeHash(asil)),
                            BitConverter.ToString(sha.ComputeHash(veri)), StringComparison.Ordinal))
                        throw new InvalidDataException("APK içeriği kaynaktan farklı: " + ad);
                }

                Bul("AndroidManifest.xml");
                Bul("classes.dex");
                foreach (var kutuphane in new[] { "libunity.so", "libil2cpp.so" })
                {
                    using var veri = Bul("lib/arm64-v8a/" + kutuphane).Open();
                    using var okuyucu = new BinaryReader(veri);
                    var h = okuyucu.ReadBytes(64);
                    // ELF64, little endian, ET_DYN, EM_AARCH64
                    if (h.Length != 64 || h[0] != 127 || h[1] != 'E' || h[2] != 'L' || h[3] != 'F' ||
                        h[4] != 2 || h[5] != 1 || h[16] != 3 || h[17] != 0 || h[18] != 183 || h[19] != 0)
                        throw new InvalidDataException("ARM64 kitaplığı doğrulanamadı: " + kutuphane);
                }

                Esle("js/liste.json");
                var moduller = SavasMotoru.ListeyiCoz(File.ReadAllText(Path.Combine(kaynak, "js/liste.json")));
                var adlar = new HashSet<string>(StringComparer.Ordinal);
                foreach (var ad in moduller)
                {
                    if (string.IsNullOrEmpty(ad) || ad.Contains(":") ||
                        Array.Exists(ad.Split('/'), x => x.Length == 0 || x == "." || x == "..") || ad.Contains("\\") ||
                        !ad.EndsWith(".js", StringComparison.Ordinal) || !adlar.Add(ad))
                        throw new InvalidDataException("Geçersiz veya yinelenen modül: " + ad);
                    Esle("js/shared/" + ad);
                }
                foreach (var ad in new[] { "account.js", "battle.js", "world.js", "memstore.js" })
                    if (!adlar.Contains(ad)) throw new InvalidDataException("Yerel modül eksik: " + ad);
            }
            dosya.Position = 0;
            return BitConverter.ToString(sha.ComputeHash(dosya)).Replace("-", "").ToLowerInvariant();
        }
    }
}
