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

        public string Oku()
        {
            string son = null;
            for (int i = 0; i < 2; i++)
            {
                byte[] b;
                try
                {
                    using var f = File.OpenRead(Yol(i));
                    if (f.Length < 8 || f.Length > Sinir + 52) { Yedekten = true; continue; }
                    using var r = new BinaryReader(f);
                    b = r.ReadBytes((int)f.Length);
                }
                catch (FileNotFoundException) { continue; }
                if (b.Length < 8 || BitConverter.ToInt32(b, 0) != 0x31354B44)
                { Yedekten = true; continue; }
                if (BitConverter.ToInt32(b, 4) != Surum)
                    throw new NotSupportedException("Bilinmeyen kayıt sürümü. Dosyalar korundu.");
                if (b.Length < 53 || BitConverter.ToInt32(b, 16) != b.Length - 52)
                { Yedekten = true; continue; }
                using var h = SHA256.Create();
                var ozet = h.ComputeHash(b, 0, b.Length - 32);
                bool uygun = true;
                for (int j = 0; j < 32; j++) uygun &= ozet[j] == b[b.Length - 32 + j];
                long no = BitConverter.ToInt64(b, 8);
                if (!uygun || no <= 0) { Yedekten = true; continue; }
                if (no == sira) throw new InvalidDataException("Çakışan dünya sürümleri.");
                if (no < sira) continue;
                son = Utf8.GetString(b, 20, b.Length - 52);
                etkin = i;
                sira = no;
            }
            if (Yedekten && etkin < 0) throw new InvalidDataException("Sağlam kayıt yok. Yeni dünya oluşturulmadı.");
            return son;
        }

        // İlk web aktarımında eski yuva boş dünyayı içerebilir. İki geçici
        // kopyayı da doğrulamadan mevcut dosyalara dokunma.
        public void Yaz(string json, bool ilkAktarim=false)
        {
            int n = Utf8.GetByteCount(json);
            if (n == 0 || n > Sinir) throw new InvalidDataException("Kayıt boyutu sınır dışında.");
            int yeni = etkin == 0 ? 1 : 0;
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
            string hedef = Yol(yuva);
            File.Delete(hedef);
            File.Move(hedef + ".tmp", hedef);
            etkin = yuva;
            sira = no;
        }

        static void Dogrula(string yol, byte[] beklenen)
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
