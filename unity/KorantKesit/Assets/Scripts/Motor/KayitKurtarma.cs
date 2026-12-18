using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Security.Cryptography;
using System.Text;
using System.Threading;

namespace Korant.Motor
{
    public enum KurtarmaNedeni { SaglamYok, Catisma }

    /// <summary>UC-02: dünya açılamadı ama dosyalar korundu. Kullanıcı bir kurtarma yolu seçmelidir.</summary>
    public sealed class KurtarmaGerekli : Exception
    {
        public KurtarmaNedeni Neden { get; }
        public KurtarmaGerekli(KurtarmaNedeni neden, string mesaj) : base(mesaj) { Neden = neden; }
    }

    public enum AdayDurumu { Gecerli, Bozuk, IleriSurum }

    public sealed class KayitAdayi
    {
        public string Yol;          // uygulama verisi içinde; kullanıcıya gösterilmez
        public string Ad;           // göreli ad (dunya0.v51, kurtarma/…)
        public AdayDurumu Durum;
        public long Sira;           // yalnız Gecerli için doğrulanmış sıra
        public long Boyut;
        public string Sha256;
        public DateTime Degisim;
    }

    /// <summary>
    /// UC-02 çift bozulma / aynı sürümde çatışma için kurtarma. Dünya açık değilken çalışır, dünya kilidini tutar.
    /// Yalnız okuyan işlemler (İncele, DışarıAktar) asıllara dokunmaz. Değiştiren işlemler (AdaydanDön, YeniDünya)
    /// önce mevcut yuvaların ham baytlarını kurtarma dizinine doğrulanmış olarak saklar; saklanamazsa hiçbir şey değişmez.
    /// Bilinmeyen ileri sürüm bozuk sayılmaz: böyle bir yuva varken değiştiren işlem reddedilir.
    /// </summary>
    public static class KayitKurtarma
    {
        const int Imza = 0x31354B44, Surum = 1;

        static FileStream Kilit(string kok)
        {
            Directory.CreateDirectory(kok);
            return new FileStream(Path.Combine(kok, "dunya.lock"), FileMode.OpenOrCreate, FileAccess.ReadWrite, FileShare.None);
        }

        static IEnumerable<string> Dosyalar(string kok)
        {
            var l = new List<string>();
            foreach (var f in Directory.GetFiles(kok))
            {
                string a = Path.GetFileName(f);
                if (a.StartsWith("dunya", StringComparison.Ordinal) && (a.EndsWith(".v51", StringComparison.Ordinal) || a.EndsWith(".v51.tmp", StringComparison.Ordinal))) l.Add(f);
            }
            string kd = Path.Combine(kok, YerelDepo.KurtarmaDizini);
            if (Directory.Exists(kd)) l.AddRange(Directory.GetFiles(kd));
            l.Sort(StringComparer.Ordinal);
            return l;
        }

        static string Hex(byte[] h) => BitConverter.ToString(h).Replace("-", "").ToLowerInvariant();

        internal static KayitAdayi Coz(string kok, string yol)
        {
            var fi = new FileInfo(yol);
            var a = new KayitAdayi { Yol = yol, Ad = Path.GetRelativePath(kok, yol).Replace('\\', '/'), Boyut = fi.Length, Degisim = fi.LastWriteTimeUtc, Durum = AdayDurumu.Bozuk };
            if (fi.Length > YerelDepo.Sinir + 52) return a;
            byte[] b = File.ReadAllBytes(yol);
            using (var h = SHA256.Create()) a.Sha256 = Hex(h.ComputeHash(b));
            if (b.Length < 8 || BitConverter.ToInt32(b, 0) != Imza) return a;
            if (BitConverter.ToInt32(b, 4) != Surum) { a.Durum = AdayDurumu.IleriSurum; return a; }
            if (b.Length < 53 || BitConverter.ToInt32(b, 16) != b.Length - 52) return a;
            using (var h = SHA256.Create())
            {
                var o = h.ComputeHash(b, 0, b.Length - 32);
                for (int j = 0; j < 32; j++) if (o[j] != b[b.Length - 32 + j]) return a;
            }
            long no = BitConverter.ToInt64(b, 8);
            if (no <= 0) return a;
            try { new UTF8Encoding(false, true).GetString(b, 20, b.Length - 52); }
            catch (ArgumentException) { return a; }
            a.Durum = AdayDurumu.Gecerli;
            a.Sira = no;
            return a;
        }

        /// <summary>Dosyaları değiştirmeden listeler. Geçerli adaylar en yeni sıradan eskiye.</summary>
        public static List<KayitAdayi> Incele(string kok)
        {
            kok = Path.GetFullPath(kok);
            using var kilit = Kilit(kok);
            var l = new List<KayitAdayi>();
            foreach (var f in Dosyalar(kok)) l.Add(Coz(kok, f));
            l.Sort((x, y) => x.Durum != y.Durum ? x.Durum.CompareTo(y.Durum) : y.Sira != x.Sira ? y.Sira.CompareTo(x.Sira) : string.CompareOrdinal(x.Ad, y.Ad));
            return l;
        }

        /// <summary>
        /// Tüm dünya dosyalarını (yuvalar, yarım yazımlar, kurtarma kopyaları) ham hâliyle kullanıcının seçtiği akışa
        /// ZIP olarak yazar; içinde SHA-256 listesi (manifest.json) bulunur. Asıllar yalnız okunur.
        /// İptal veya yazma hatasında istisna akar; asıllar değişmez, yarım hedefi çağıran siler.
        /// </summary>
        public static int DisariAktar(string kok, Stream hedef, CancellationToken iptal = default)
        {
            if (hedef == null || !hedef.CanWrite) throw new ArgumentException("Yazılabilir hedef gerekli.", nameof(hedef));
            kok = Path.GetFullPath(kok);
            using var kilit = Kilit(kok);
            var dosyalar = new List<string>(Dosyalar(kok));
            var liste = new StringBuilder("{\"bicim\":\"korant-v51-ham\",\"dosyalar\":[");
            using (var zip = new ZipArchive(hedef, ZipArchiveMode.Create, true, Encoding.UTF8))
            {
                for (int i = 0; i < dosyalar.Count; i++)
                {
                    iptal.ThrowIfCancellationRequested();
                    string ad = Path.GetRelativePath(kok, dosyalar[i]).Replace('\\', '/');
                    var giris = zip.CreateEntry(ad, CompressionLevel.Optimal);
                    using var h = SHA256.Create();
                    using (var oku = File.OpenRead(dosyalar[i]))
                    using (var yaz = giris.Open())
                    {
                        var parca = new byte[65536];
                        int n;
                        while ((n = oku.Read(parca, 0, parca.Length)) > 0)
                        {
                            iptal.ThrowIfCancellationRequested();
                            h.TransformBlock(parca, 0, n, null, 0);
                            yaz.Write(parca, 0, n);
                        }
                        h.TransformFinalBlock(parca, 0, 0);
                    }
                    if (i > 0) liste.Append(',');
                    liste.Append("{\"ad\":\"").Append(ad).Append("\",\"sha256\":\"").Append(Hex(h.Hash)).Append("\"}");
                }
                liste.Append("]}");
                iptal.ThrowIfCancellationRequested();
                using var m = new StreamWriter(zip.CreateEntry("manifest.json").Open(), new UTF8Encoding(false));
                m.Write(liste.ToString());
            }
            hedef.Flush();
            return dosyalar.Count;
        }

        // Mevcut yuva ve yarım yazım dosyalarının ham kopyalarını doğrulayarak sakla. İleri sürüm varsa hiçbirine dokunma.
        static List<string> MevcutlariSakla(string kok)
        {
            var kaynak = new List<string>();
            foreach (var f in Dosyalar(kok))
                if (!Path.GetDirectoryName(f).EndsWith(YerelDepo.KurtarmaDizini, StringComparison.Ordinal)) kaynak.Add(f);
            foreach (var f in kaynak)
                if (Coz(kok, f).Durum == AdayDurumu.IleriSurum) throw new NotSupportedException("Bilinmeyen kayıt sürümü. Dosyalar korundu.");
            var yedek = new List<string>();
            foreach (var f in kaynak)
            {
                if (new FileInfo(f).Length > YerelDepo.Sinir + 52) throw new IOException("Sınır dışı dosya otomatik saklanmaz; önce dışa aktar.");
                yedek.Add(YerelDepo.HamSakla(kok, Path.GetFileName(f).Replace(".", "_"), File.ReadAllBytes(f)));
            }
            return kaynak;
        }

        /// <summary>
        /// Doğrulanmış bir adaydan (geçerli yuva, yarım yazım ya da kurtarma kopyası) dünyayı geri kurar.
        /// Önce mevcut dosyalar saklanır; iki yuva aynı içerikle, eski her sıradan büyük yeni sırayla yazılır.
        /// </summary>
        public static void AdaydanDon(string kok, string adayYol)
        {
            kok = Path.GetFullPath(kok);
            adayYol = Path.GetFullPath(adayYol);
            if (!adayYol.StartsWith(kok + Path.DirectorySeparatorChar, StringComparison.Ordinal)) throw new ArgumentException("Aday dünya dizininde değil.");
            using (var kilit = Kilit(kok))
            {
                var aday = Coz(kok, adayYol);
                if (aday.Durum != AdayDurumu.Gecerli) throw new InvalidDataException("Aday doğrulanamadı.");
                byte[] b = File.ReadAllBytes(adayYol);
                long enBuyuk = aday.Sira;
                foreach (var f in Dosyalar(kok)) { var c = Coz(kok, f); if (c.Durum == AdayDurumu.Gecerli && c.Sira > enBuyuk) enBuyuk = c.Sira; }
                var eskiler = MevcutlariSakla(kok);
                string json = new UTF8Encoding(false, true).GetString(b, 20, b.Length - 52);
                YuvalariYaz(kok, json, checked(enBuyuk + 1));
                foreach (var f in eskiler)
                    if (f.EndsWith(".tmp", StringComparison.Ordinal) && File.Exists(f)) File.Delete(f);
            }
        }

        /// <summary>
        /// Kullanıcı açıkça onayladıktan sonra: mevcut dosyalar doğrulanmış olarak saklanır, sonra yuvalar kaldırılır.
        /// Bir sonraki açılış boş dünya kurar. Saklama başarısızsa hiçbir dosya silinmez.
        /// </summary>
        public static void YeniDunya(string kok, bool kullaniciOnayi)
        {
            if (!kullaniciOnayi) throw new InvalidOperationException("Yeni dünya için kullanıcı onayı gerekli.");
            kok = Path.GetFullPath(kok);
            using var kilit = Kilit(kok);
            var eskiler = MevcutlariSakla(kok);
            foreach (var f in eskiler) File.Delete(f);
        }

        // İki yuvayı geçici dosyaya yaz, geri oku, sonra yerine taşı. Hata olursa yalnız açılan geçiciler silinir.
        static void YuvalariYaz(string kok, string json, long no)
        {
            var utf8 = new UTF8Encoding(false, true);
            int n = utf8.GetByteCount(json);
            if (n == 0 || n > YerelDepo.Sinir) throw new InvalidDataException("Kayıt boyutu sınır dışında.");
            var acilan = new List<string>();
            try
            {
                var veriler = new byte[2][];
                for (int yuva = 0; yuva < 2; yuva++)
                {
                    var veri = new byte[n + 52];
                    using (var bellek = new MemoryStream(veri))
                    using (var w = new BinaryWriter(bellek, utf8, true))
                    {
                        w.Write(Imza); w.Write(Surum); w.Write(no + yuva); w.Write(n);
                    }
                    utf8.GetBytes(json, 0, json.Length, veri, 20);
                    using (var h = SHA256.Create()) Buffer.BlockCopy(h.ComputeHash(veri, 0, n + 20), 0, veri, n + 20, 32);
                    string tmp = Path.Combine(kok, "dunya" + yuva + ".v51.kurtar"); // aday .tmp dosyasını ezmemek için ayrı ad
                    using (var f = new FileStream(tmp, FileMode.Create, FileAccess.Write, FileShare.None))
                    {
                        acilan.Add(tmp);
                        f.Write(veri, 0, veri.Length);
                        f.Flush(true);
                    }
                    YerelDepo.Dogrula(tmp, veri);
                    veriler[yuva] = veri;
                }
                for (int yuva = 0; yuva < 2; yuva++)
                {
                    string hedef = Path.Combine(kok, "dunya" + yuva + ".v51");
                    File.Delete(hedef);
                    File.Move(hedef + ".kurtar", hedef);
                }
            }
            catch
            {
                foreach (var t in acilan) { try { if (File.Exists(t)) File.Delete(t); } catch (IOException) { } }
                throw;
            }
        }
    }
}
