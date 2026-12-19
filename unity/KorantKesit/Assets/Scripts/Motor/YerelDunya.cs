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
        bool kapali;
        volatile bool arizali;
        string kayit;
        static long sonEkran;
        long ekran;
        public bool YedektenAcildi => depo.Yedekten;
        /// <summary>UC-03: okunamayan yuvaların ham kopyaları doğrulanmış olarak saklandı.</summary>
        public bool BozukKorundu => depo.BozukKorundu;
        /// <summary>Boş dünyaya aktarım yalnız okunamayan yuvaların ham kopyası güvendeyse açılır.</summary>
        public bool AktarimEngelli => depo.Yedekten && !depo.BozukKorundu;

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

        public long YeniEkran() { lock (kilit) return ekran=System.Threading.Interlocked.Increment(ref sonEkran); }
        public bool Guncel(long id) { lock (kilit) return !kapali && id > 0 && ekran == id; }

        public bool Guncel(DunyaSonucu yanit) => yanit!=null && Guncel(yanit.Ekran);

        // Ana iş parçacığında kilit tutmadan yalnız önceden sıraya giren yazımı bekle.
        // Süre aşımı komutu iptal etmez. Arka planda yazım normal biçimde sürer.
        public bool YazimiBekle(int milisaniye)
        {
            if(milisaniye<0) throw new ArgumentOutOfRangeException(nameof(milisaniye));
            Task bekleyen;
            lock(kilit) bekleyen=son;
            try { return bekleyen.Wait(milisaniye) && !arizali; }
            catch(AggregateException) { return false; }
        }

        public Task<DunyaSonucu> Hesap(long id, string tur, string json, long zaman, uint tohum)
            => Sirala(id, () => motor.HesapIslemi("local", tur, json, new DunyaOrtami { Simdi = zaman, Tohum = tohum }));

        public Task<DunyaSonucu> Gonder(long id, int oyuncu, string json, long zaman, uint tohum)
            => Sirala(id, () => motor.Gonder(oyuncu, json, new DunyaOrtami { Simdi = zaman, Tohum = tohum }));

        // Önizlemeden dönerken sıradaki yazımları bekle, yeni bir komut gönderme.
        public Task<string> EsyaKaydiniOku(long id,int oyuncu)
            => Sirala(id,()=>motor.OyuncuJson(oyuncu));

        // Karşılaştırma ve komut tek kuyruk adımıdır. Araya giren yazım oyuncu
        // kaydını değiştirdiyse komutu çalıştırmadan güncel kaydı döndür.
        public Task<(DunyaSonucu yanit,string yeniKayit)> EsyaGonder(long id,int oyuncu,string kaynak,
            string json,long zaman,uint tohum)
            => Sirala<(DunyaSonucu,string)>(id,()=>
            {
                string simdi=motor.OyuncuJson(oyuncu);
                if(string.IsNullOrEmpty(kaynak) || simdi!=kaynak) return (null,simdi);
                var r=motor.Gonder(oyuncu,json,new DunyaOrtami { Simdi=zaman,Tohum=tohum });
                r.Ekran=id;
                return (r,null);
            });

        public Task<string> AdSorun(long id,string ad) => Sirala(id,()=>motor.AdSorun(ad));
        public Task<string> AdOner(long id,string halk,string cins,string ad,uint tohum)
            => Sirala(id,()=>motor.AdOner(halk,cins,ad,tohum));

        public Task<string> KaideJson(long id,int oyuncu) => Sirala(id,()=>motor.KaideJson(oyuncu));
        public Task<string> GorunusJson(long id) => Sirala(id, motor.GorunusJson);

        public Task<(int bildirim,int haber)> MerkezSayilari(long id,int oyuncu,long zaman,uint tohum) =>
            Sirala(id,()=>motor.MerkezSayilari(oyuncu,new DunyaOrtami { Simdi=zaman, Tohum=tohum }));

        public Task<string> Menu(long id,string durum,string key,long now,string ek="{}")
            => Sirala(id, () => motor.Menu(durum,key,now,ek));

        /// <summary>Yalnız boş dünyaya, diğer yazımlarla aynı sırada. Başarı kalıcı yazımdan sonra döner.</summary>
        public Task<AktarimSonucu> Aktar(long id,WebKaydi aday)
        {
            if(aday==null) throw new ArgumentNullException(nameof(aday));
            return Sirala(id,()=>
            {
                if(kayit==aday.Json) return AktarimSonucu.AyniKayit;
                if(!motor.BosDunya() || AktarimEngelli) return AktarimSonucu.Dolu;
                motor.DepoYukle(aday.Json);
                if(motor.DepoJson()!=aday.Json) throw new InvalidDataException("Aktarılan kayıt uyuşmuyor.");
                return AktarimSonucu.Aktarildi;
            }, ilkAktarim:true);
        }

        public Task<YerelSavas> SavasOku(long id, int oyuncu)
            => Sirala(id, () => motor.SavasOku(oyuncu));

        public Task<bool> OrtakVar(long id,int oyuncu) => Sirala(id,()=>motor.OrtakVar(oyuncu));

        public Task<DunyaSonucu> OtagOku(long id,int oyuncu,string yol,long zaman,uint tohum)
            => Sirala(id,()=>motor.OtagOku(oyuncu,yol,new DunyaOrtami { Simdi=zaman, Tohum=tohum }));

        public Task<DunyaSonucu> NobetOku(long id,int oyuncu,long zaman,uint tohum)
            => Sirala(id,()=>motor.Gonder(oyuncu,motor.NobetSorgu(oyuncu),new DunyaOrtami { Simdi=zaman, Tohum=tohum }));

        public Task<YerelSavas> OrtakOku(long id,int oyuncu)
            => Sirala(id,()=>motor.OrtakKayit(oyuncu));

        public async Task<uint> OrtakHamle(long id,int oyuncu,YerelSavas savas,int no,string k,int hedef,long zaman,uint tohum)
        {
            // Sıra veya süre reddi bir dosya hatası değildir. Ret, yazım kuyruğu dışında bildirilir.
            var sonuc=await Sirala(id,()=>{
                var komut=motor.OrtakKomut(savas.Oda,no,k,hedef);
                var r=motor.Gonder(oyuncu,komut,new DunyaOrtami { Simdi=zaman, Tohum=tohum });
                if(!r.Tamam) return (kod:r.Kod,nonce:0u,son:0L);
                return (kod:(string)null,nonce:savas.EskiOrtak?0u:motor.Nonce(r.SonucJson),son:motor.OrtakSure(savas.Oda,oyuncu));
            }).ConfigureAwait(false);
            if(sonuc.kod!=null) throw new InvalidOperationException(sonuc.kod);
            savas.HamleSonu=sonuc.son;
            return sonuc.nonce;
        }

        public Task<uint> Hamle(long id, int oyuncu, int savas, int no, string k, int hedef, long zaman, uint tohum)
            => Sirala(id, () =>
            {
                var r = motor.Gonder(oyuncu, motor.Hamle(savas,no,k,hedef), new DunyaOrtami { Simdi=zaman, Tohum=tohum });
                if (!r.Tamam) throw new InvalidOperationException(r.Kod);
                return motor.Nonce(r.SonucJson);
            });

        Task<T> Sirala<T>(long id, Func<T> islem, bool ilkAktarim=false)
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
                        if(yanit is DunyaSonucu r) r.Ekran=id;
                        string yeni = motor.DepoJson();
                        if (yeni != kayit)
                        {
                            depo.Yaz(yeni,ilkAktarim);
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
