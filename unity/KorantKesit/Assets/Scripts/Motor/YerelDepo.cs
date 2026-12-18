using System;
using System.IO;
using System.Security.Cryptography;
using System.Text;

namespace Korant.Motor
{
    // Yalnız cihaz içi kayıt. Haricî dosya içe aktarma API'si değildir.
    internal sealed class YerelDepo : IDisposable
    {
        const int Surum = 1;
        internal const int Sinir = 32 * 1024 * 1024;
        static readonly UTF8Encoding Utf8 = new UTF8Encoding(false, true);
        readonly FileStream kilit;
        readonly string kok;
        long sira;
        int etkin = -1;
        public bool Yedekten { get; private set; }

        public YerelDepo(string dizin)
        {
            kok = Path.GetFullPath(dizin);
            Directory.CreateDirectory(kok);
            kilit = new FileStream(Path.Combine(kok, "dunya.lock"), FileMode.OpenOrCreate, FileAccess.ReadWrite, FileShare.None);
        }

        string Yol(int i) => Path.Combine(kok, "dunya" + i + ".v51");

        // UC-03: okunamayan yuvanın ham baytları, o yuvaya ilk yazımdan önce özel kurtarma
        // dizininde içerik özetiyle adlandırılmış bir dosyada saklanır ve geri okunarak doğrulanır.
        // Yedek doğrulanamazsa o yuvaya yazılmaz; asıl dosyalar değişmez.
        readonly byte[][] bozukHam = new byte[2][];
        readonly string[] bozukYedek = new string[2];
        internal const string KurtarmaDizini = "kurtarma";

        /// <summary>Okunamayan her yuvanın ham kopyası doğrulanmış olarak saklandı mı?</summary>
        public bool BozukKorundu => (bozukHam[0] == null || bozukYedek[0] != null) && (bozukHam[1] == null || bozukYedek[1] != null);
        /// <summary>Saklanan ham kopyaların yolları (yalnız uygulama verisi içinde).</summary>
        public string[] BozukYedekleri => Array.FindAll(bozukYedek, y => y != null);

        public string Oku()
        {
            string son = null;
            for (int i = 0; i < 2; i++)
            {
                byte[] b;
                try
                {
                    using var f = File.OpenRead(Yol(i));
                    if (f.Length > Sinir + 52) { Yedekten = true; BozukAyir(i, null); continue; }
                    using var r = new BinaryReader(f);
                    b = r.ReadBytes((int)f.Length);
                }
                catch (FileNotFoundException) { continue; }
                if (b.Length < 8 || BitConverter.ToInt32(b, 0) != 0x31354B44)
                { Yedekten = true; BozukAyir(i, b); continue; }
                if (BitConverter.ToInt32(b, 4) != Surum)
                    throw new NotSupportedException("Bilinmeyen kayıt sürümü. Dosyalar korundu.");
                if (b.Length < 53 || BitConverter.ToInt32(b, 16) != b.Length - 52)
                { Yedekten = true; BozukAyir(i, b); continue; }
                using var h = SHA256.Create();
                var ozet = h.ComputeHash(b, 0, b.Length - 32);
                bool uygun = true;
                for (int j = 0; j < 32; j++) uygun &= ozet[j] == b[b.Length - 32 + j];
                long no = BitConverter.ToInt64(b, 8);
                if (!uygun || no <= 0) { Yedekten = true; BozukAyir(i, b); continue; }
                if (no == sira)
                {
                    // Bayt bayt aynı iki yuva çatışma değildir.
                    if (etkin >= 0 && Ayni(b, File.ReadAllBytes(Yol(etkin)))) continue;
                    throw new KurtarmaGerekli(KurtarmaNedeni.Catisma, "Çakışan dünya sürümleri. Dosyalar korundu.");
                }
                if (no < sira) continue;
                son = Utf8.GetString(b, 20, b.Length - 52);
                etkin = i;
                sira = no;
            }
            if (Yedekten && etkin < 0) throw new KurtarmaGerekli(KurtarmaNedeni.SaglamYok, "Sağlam kayıt yok. Yeni dünya oluşturulmadı.");
            for (int i = 0; i < 2; i++)
                if (bozukHam[i] != null)
                {
                    try { Koru(i); }
                    catch (IOException) { }
                    catch (UnauthorizedAccessException) { }
                }
            return son;
        }

        void BozukAyir(int i, byte[] b)
        {
            if (b == null)
            {
                // Sınırı aşan dosya belleğe alınmaz. Yuvaya yazılmaz; yedek için diskten kopyalanır.
                bozukHam[i] = Array.Empty<byte>();
                return;
            }
            bozukHam[i] = b;
        }

        static bool Ayni(byte[] a, byte[] b)
        {
            if (a.Length != b.Length) return false;
            for (int i = 0; i < a.Length; i++) if (a[i] != b[i]) return false;
            return true;
        }

        // Ham baytları kurtarma/dunyaN-<özet>.bozuk dosyasına CreateNew ile yaz, diske boşalt, geri oku.
        // Aynı içerik ikinci kez açıldığında var olan doğrulanmış dosya kullanılır.
        void Koru(int i)
        {
            if (bozukHam[i] == null || bozukYedek[i] != null) return;
            if (bozukHam[i].Length == 0) throw new IOException("Sınır dışı bozuk yuva otomatik saklanmaz; ham dışa aktarım kullanılmalı.");
            bozukYedek[i] = HamSakla(kok, "dunya" + i, bozukHam[i]);
        }

        internal static string HamSakla(string kok, string onek, byte[] ham)
        {
            string dizin = Path.Combine(kok, KurtarmaDizini);
            Directory.CreateDirectory(dizin);
            string ozet;
            using (var h = SHA256.Create()) ozet = BitConverter.ToString(h.ComputeHash(ham)).Replace("-", "").ToLowerInvariant();
            // Aynı ada sahip yarım/yabancı dosya varsa ona dokunmadan bir sonraki adı dene.
            for (int n = 0; n < 16; n++)
            {
                string yol = Path.Combine(dizin, onek + "-" + ozet.Substring(0, 32) + (n == 0 ? "" : "-" + n) + ".bozuk");
                if (File.Exists(yol))
                {
                    try { Dogrula(yol, ham); return yol; }
                    catch (IOException) { continue; }
                }
                using (var f = new FileStream(yol, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                {
                    f.Write(ham, 0, ham.Length);
                    f.Flush(true);
                }
                Dogrula(yol, ham);
                return yol;
            }
            throw new IOException("Kurtarma kopyası için uygun ad bulunamadı.");
        }

        // İlk web aktarımında eski yuva boş dünyayı içerebilir. İki geçici
        // kopyayı da doğrulamadan mevcut dosyalara dokunma.
        public void Yaz(string json, bool ilkAktarim=false)
        {
            int n = Utf8.GetByteCount(json);
            if (n == 0 || n > Sinir) throw new InvalidDataException("Kayıt boyutu sınır dışında.");
            int yeni = etkin == 0 ? 1 : 0;
            // Okunamayan yuvanın ham kopyası doğrulanmadan o yuvaya yazılmaz.
            Koru(yeni);
            if (ilkAktarim) Koru(1 - yeni);
            long no = checked(sira + 1);
            long son = ilkAktarim ? checked(no + 1) : no;
            // İki yuva için aynı gövdeyi kullan. Yalnız sıra ve özeti değişir.
            var veri = new byte[n + 52];
            using var bellek = new MemoryStream(veri);
            using var w = new BinaryWriter(bellek, Utf8, true);
            w.Write(0x31354B44);
            w.Write(Surum);
            bellek.Position = 16;
            w.Write(n);
            Utf8.GetBytes(json, 0, json.Length, veri, 20);
            using var h = SHA256.Create();
            void Hazirla(int yuva, long numara, ref string acilan)
            {
                bellek.Position = 8;
                w.Write(numara);
                bellek.Position = n + 20;
                w.Write(h.ComputeHash(veri, 0, n + 20));
                string yol = Yol(yuva) + ".tmp";
                using (var f = new FileStream(yol, FileMode.Create, FileAccess.Write, FileShare.None))
                {
                    acilan = yol;
                    f.Write(veri, 0, veri.Length);
                    f.Flush(true);
                }
                if (ilkAktarim) Dogrula(yol, veri);
            }

            string ilk = null, ikinci = null;
            try
            {
                Hazirla(yeni, no, ref ilk);
                if (ilkAktarim) Hazirla(1 - yeni, son, ref ikinci);
                // Önce etkin olmayan yuvayı tamamla. İkinci taşıma kesilirse
                // ilk dosya tek başına aynı karakterleri ve açık savaşı taşır.
                YuvayaTasi(yeni, no);
                if (ilkAktarim) YuvayaTasi(1 - yeni, son);
            }
            catch
            {
                // Alan yetersizse yalnız bu işlemde açtığımız geçici dosyaları kaldır.
                GeciciSil(ilk);
                GeciciSil(ikinci);
                throw;
            }
        }

        static void GeciciSil(string yol)
        {
            if (yol == null) return;
            try { File.Delete(yol); }
            catch (IOException) { }
            catch (UnauthorizedAccessException) { }
        }

        void YuvayaTasi(int yuva, long no)
        {
            if (bozukHam[yuva] != null && bozukYedek[yuva] == null) throw new IOException("Bozuk yuvanın yedeği doğrulanmadı.");
            string hedef = Yol(yuva);
            File.Delete(hedef);
            File.Move(hedef + ".tmp", hedef);
            etkin = yuva;
            sira = no;
        }

        internal static void Dogrula(string yol, byte[] beklenen)
        {
            using var f = File.OpenRead(yol);
            const string hata = "Aktarım kopyası doğrulanamadı.";
            if (f.Length != beklenen.Length) throw new IOException(hata);
            var parca = new byte[Math.Min(65536, beklenen.Length)];
            for (int i = 0; i < beklenen.Length;)
            {
                int adet = f.Read(parca, 0, Math.Min(parca.Length, beklenen.Length - i));
                if (adet == 0) throw new IOException(hata);
                for (int j = 0; j < adet; j++)
                    if (parca[j] != beklenen[i + j]) throw new IOException(hata);
                i += adet;
            }
        }

        public void Dispose() => kilit.Dispose();
    }
}
