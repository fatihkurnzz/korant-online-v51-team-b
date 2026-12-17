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

        public void Yaz(string json)
        {
            int n = Utf8.GetByteCount(json);
            if (n == 0 || n > Sinir) throw new InvalidDataException("Kayıt boyutu sınır dışında.");
            int yeni = etkin == 0 ? 1 : 0;
            long no = checked(sira + 1);
            using var bellek = new MemoryStream(n + 52);
            using var w = new BinaryWriter(bellek, Utf8, true);
            w.Write(0x31354B44);
            w.Write(Surum);
            w.Write(no);
            w.Write(n);
            w.Write(Utf8.GetBytes(json));
            using var h = SHA256.Create();
            w.Write(h.ComputeHash(bellek.GetBuffer(), 0, n + 20));
            string hedef = Yol(yeni), gecici = hedef + ".tmp";
            using (var f = new FileStream(gecici, FileMode.Create, FileAccess.Write, FileShare.None))
            {
                f.Write(bellek.GetBuffer(), 0, n + 52);
                f.Flush(true);
            }
            // Önceki başarılı yuva bu döngüde hiçbir zaman silinmez.
            File.Delete(hedef);
            File.Move(gecici, hedef);
            etkin = yeni;
            sira = no;
        }

        public void Dispose() => kilit.Dispose();
    }
}
