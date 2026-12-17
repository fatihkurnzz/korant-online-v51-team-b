using System;
using System.Collections.Generic;
using System.IO;
using System.Threading.Tasks;

namespace Korant.Motor
{
    /// <summary>Bir yerel dünya, tek Jint motoru. Her yanıt kalıcı yazımdan sonra tamamlanır.</summary>
    public sealed class YerelDunya
    {
        readonly object kilit = new object();
        readonly YerelDepo depo;
        readonly DunyaMotoru motor;
        Task son = Task.CompletedTask;
        bool kapali, arizali;
        string kayit;
        long ekran;
        public bool YedektenAcildi => depo.Yedekten;

        YerelDunya(string kok, IReadOnlyDictionary<string,string> moduller)
        {
            depo = new YerelDepo(kok);
            try
            {
                string json = depo.Oku();
                motor = DunyaMotoru.Olustur(moduller, json);
                kayit = motor.DepoJson();
                if (json != null && json != kayit) throw new InvalidDataException("Dünya biçimi değişmiş. Göç gerekli.");
            }
            catch { depo.Dispose(); throw; }
        }

        public static Task<YerelDunya> Ac(string kok, IReadOnlyDictionary<string,string> moduller)
            => Task.Run(() => new YerelDunya(kok, moduller));

        public long YeniEkran() { lock (kilit) return ++ekran; }
        public bool Guncel(long id) { lock (kilit) return !kapali && ekran == id; }

        public Task<DunyaSonucu> Hesap(long id, string tur, string json, long zaman, uint tohum)
            => Sirala(id, () => motor.HesapIslemi("local", tur, json, new DunyaOrtami { Simdi = zaman, Tohum = tohum }));

        public Task<DunyaSonucu> Gonder(long id, int oyuncu, string json, long zaman, uint tohum)
            => Sirala(id, () => motor.Gonder(oyuncu, json, new DunyaOrtami { Simdi = zaman, Tohum = tohum }));

        Task<DunyaSonucu> Sirala(long id, Func<DunyaSonucu> islem)
        {
            lock (kilit)
            {
                if (kapali) throw new ObjectDisposedException(nameof(YerelDunya));
                if (id <= 0 || id != ekran) throw new InvalidOperationException("Ekran değişti.");
                var sonuc = son.ContinueWith(_ =>
                {
                    if (arizali) throw new IOException("Kayıt durduruldu. Dünyayı yeniden açın.");
                    lock (kilit) if (id != ekran) throw new OperationCanceledException("Önceki ekrandan bekleyen işlem.");
                    try
                    {
                        var yanit = islem();
                        string yeni = motor.DepoJson();
                        if (yeni != kayit)
                        {
                            depo.Yaz(yeni);
                            kayit = yeni;
                        }
                        return yanit;
                    }
                    catch
                    {
                        // Belirsiz yazım veya motor hatasında kalan komutlar çalıştırılmaz.
                        arizali = true;
                        throw;
                    }
                }, TaskScheduler.Default);
                son = sonuc;
                return sonuc;
            }
        }

        public Task Kapat()
        {
            lock (kilit)
            {
                if (!kapali)
                {
                    kapali = true;
                    son = son.ContinueWith(_ => depo.Dispose(), TaskScheduler.Default);
                }
                return son;
            }
        }
    }
}
