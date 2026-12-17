// SavasMotoru'nu (Jint) ana iş parçacığının dışında çalıştırır. Rehber: "Jint çağrıları tahsis yapar; tur başına bir kez ve arka
// plan iş parçacığında". Her istek Task.Run ile iş havuzuna gider; SemaphoreSlim(1) motoru AYNI ANDA tek çağrıyla sınırlar (Jint
// örneği iş parçacığı güvenli değil, ama ardışık çağrılar farklı havuz iş parçacıklarından yapılabilir — SavasMotoru belgesi).
// Sonuç (olaylar ayrıştırılmış, anlık görüntü, oyuncu seçenekleri) ConcurrentQueue'ya girer; ana iş parçacığı SonucAl ile çeker.
// UnityEngine KULLANMAZ (SavasTest'te gerçek Jint ile sınanır).
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Diagnostics;
using System.Threading;
using System.Threading.Tasks;
using Korant.Motor;

namespace Korant.Savas
{
    public sealed class MotorIscisi : IDisposable
    {
        readonly ConcurrentQueue<AdimPaketi> _sonuclar = new ConcurrentQueue<AdimPaketi>();
        readonly SemaphoreSlim _kilit = new SemaphoreSlim(1, 1);
        readonly bool _kati;
        SavasMotoru _motor;
        int _adim;
        int _bekleyen;
        volatile bool _kapandi;

        /// <param name="katiAyristirma">true: bilinmeyen olay türü pakette istisna olur (geliştirme/test). false: uyarı.</param>
        public MotorIscisi(bool katiAyristirma = false) { _kati = katiAyristirma; }

        /// <summary>Kuyrukta ya da çalışmakta olan istek var.</summary>
        public bool Mesgul => Volatile.Read(ref _bekleyen) > 0;

        public Func<int,string,int,Task<uint>> Kaydet;
        public IReadOnlyList<KayitliHamle> Gecmis;
        public bool EskiOrtak;
        int _hamleNo;

        public bool Basladi => _motor != null;

        /// <summary>Motoru kurar (ilk derleme ~0,5 sn) ve ilk advance()'ı yapar.</summary>
        public void Baslat(IReadOnlyDictionary<string, string> moduller, string kurulumJson)
        {
            if (moduller == null) throw new ArgumentNullException(nameof(moduller));
            if (kurulumJson == null) throw new ArgumentNullException(nameof(kurulumJson));
            Calistir(() =>
            {
                _motor = SavasMotoru.Olustur(moduller, kurulumJson);
                _hamleNo = 0;
                return Paketle(_motor.Baslat(), null);
            });
        }

        /// <summary>Oyuncunun seçimiyle ilerler. Geçersizse paket HataKodu taşır (durum değişmez).</summary>
        public void Ilerle(OyuncuSecimi secim)
        {
            if (secim == null) throw new ArgumentNullException(nameof(secim));
            Calistir(() =>
            {
                try { return Paketle(Oyna(secim), secim); }
                catch (SavasHatasi h) when (Kaydet == null) { return new AdimPaketi { AdimNo = _adim, HataKodu = h.Kod, Secilen = secim }; }
            });
        }

        /// <summary>Motorun kendi oto seçimi (battle.autoChoice) ile ilerler — demo / oto kip.</summary>
        public void OtoIlerle(bool otoIksir=true)
        {
            Calistir(() =>
            {
                var c = _motor.OtoSecim(otoIksir);
                if (c == null) throw new InvalidOperationException("OtoSecim: bekleyen birim yok");
                var secim = new OyuncuSecimi(c.BeceriId, c.HedefId);
                return Paketle(Oyna(secim), secim);
            });
        }

        AdimSonucu Oyna(OyuncuSecimi secim)
        {
            if (Kaydet == null) return _motor.Ilerle(secim.BeceriId, secim.HedefId);
            uint nz;
            if (Gecmis != null && _hamleNo < Gecmis.Count)
            {
                var eski = Gecmis[_hamleNo];
                if (eski.Beceri != secim.BeceriId || eski.Hedef != secim.HedefId)
                    throw new InvalidOperationException("Kayıtlı hamle uyuşmuyor");
                nz = eski.Nonce;
            }
            else
            {
                // Yalnız motor işçisinde bekle. Kaydedilmeden rastgele sonuç üretilmez.
                nz = Kaydet(_hamleNo, secim.BeceriId, secim.HedefId).GetAwaiter().GetResult();
            }
            var r = _motor.Ilerle(secim.BeceriId, secim.HedefId, EskiOrtak ? (uint?)null : nz);
            _hamleNo++;
            return r;
        }

        /// <summary>Ana iş parçacığı: hazır sonuç varsa alır (ayırma yapmaz).</summary>
        public bool SonucAl(out AdimPaketi paket) => _sonuclar.TryDequeue(out paket);

        public void Dispose()
        {
            _kapandi = true;
            while (_sonuclar.TryDequeue(out _)) { }
        }

        void Calistir(Func<AdimPaketi> is_)
        {
            if (_kapandi) throw new ObjectDisposedException(nameof(MotorIscisi));
            Interlocked.Increment(ref _bekleyen);
            Task.Run(async () =>
            {
                await _kilit.WaitAsync().ConfigureAwait(false);
                try
                {
                    if (_kapandi) return;
                    var sw = Stopwatch.StartNew();
                    var p = is_();
                    p.MotorMs = sw.Elapsed.TotalMilliseconds;
                    if (!_kapandi) _sonuclar.Enqueue(p);
                }
                catch (Exception e)
                {
                    if (!_kapandi) _sonuclar.Enqueue(new AdimPaketi { AdimNo = _adim, Istisna = e });
                }
                finally
                {
                    _kilit.Release();
                    Interlocked.Decrement(ref _bekleyen);
                }
            });
        }

        // Arka iş parçacığında: olayları ayrıştır, anlık görüntüyü ve (varsa) oyuncu seçeneklerini topla.
        AdimPaketi Paketle(AdimSonucu r, OyuncuSecimi secilen)
        {
            int no = _adim++;
            var uyarilar = new List<string>();
            var ayr = new OlayAyristirici(_kati) { Uyari = uyarilar.Add };
            var olaylar = new List<SavasOlayi>(r.Olaylar.Count + 1);
            ayr.Ayristir(r.Olaylar, no, olaylar);

            var ham = _motor.Birimler();
            var birimler = new List<BirimAnlikDurumu>(ham.Count);
            for (int i = 0; i < ham.Count; i++)
            {
                var b = ham[i];
                birimler.Add(new BirimAnlikDurumu(b.Id, string.IsNullOrEmpty(b.Taraf) ? '\0' : b.Taraf[0], b.Can, b.CanMax, b.Mp, b.MpMax, b.Canli, b.Durumlar));
            }
            olaylar.Add(new AdimSonuOlayi(birimler, r.Bekleyen, r.Bitti) { AdimNo = no, Sira = olaylar.Count });

            BeceriSecimIstegi secim = null;
            if (r.Bitti == null && r.Bekleyen.HasValue)
            {
                int id = r.Bekleyen.Value;
                var bec = _motor.Beceriler(id);
                var hedefler = new List<IReadOnlyList<int>>(bec.Count);
                for (int i = 0; i < bec.Count; i++) hedefler.Add(bec[i].Kullanilabilir ? _motor.Hedefler(id, bec[i].Id) : (IReadOnlyList<int>)Array.Empty<int>());
                BirimDurumu aktif=null;
                foreach(var birim in ham) if(birim.Id==id) { aktif=birim; break; }
                if(aktif==null) throw new InvalidOperationException("Bekleyen birim bulunamadı");
                secim = new BeceriSecimIstegi(id, bec, hedefler, _motor.IksirIcilebilir(id, "hp"), _motor.IksirIcilebilir(id, "mp"),aktif.CanIksiri,aktif.ManaIksiri,
                    bec.Count < 6 ? _motor.KilitliBeceriler(id) : null);
            }

            return new AdimPaketi
            {
                AdimNo = no, Sonuc = r, Olaylar = olaylar, Birimler = birimler, Secim = secim, Uyarilar = uyarilar, Secilen = secilen,
                Ozet = r.Bitti != null ? _motor.Ozet() : null,
            };
        }
    }
}
