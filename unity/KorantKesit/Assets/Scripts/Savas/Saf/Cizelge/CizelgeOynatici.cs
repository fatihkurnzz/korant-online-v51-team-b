// Zaman çizelgesini sırayla oynatır. Hız çarpanı yalnız bekleme sürelerini böler: işaretlerin SIRASI hızdan bağımsızdır.
// "Atla": kalan işaretlerden durum değiştirenleri (can, ölüm, dalga, sıra, bitiş) animasyonsuz uygular, görselleri atlar.
// Kare başına ayırma yapmaz (struct kuyruk, kapasite yeniden kullanılır).
using System;
using System.Collections.Generic;

namespace Korant.Savas
{
    public sealed class CizelgeOynatici
    {
        public const float EnDusukHiz = 0.1f;

        readonly IIpucuAlici _alici;
        readonly List<Ipucu> _kuyruk;
        int _indeks;
        float _zaman;
        float _ek;
        float _hiz = 1f;
        bool _calisiyor;

        public CizelgeOynatici(IIpucuAlici alici, int kapasite = 256)
        {
            _alici = alici ?? throw new ArgumentNullException(nameof(alici));
            _kuyruk = new List<Ipucu>(kapasite);
        }

        /// <summary>1x, 2x, 3x … (bekleme süreleri bu çarpana bölünür).</summary>
        public float Hiz
        {
            get => _hiz;
            set => _hiz = value < EnDusukHiz ? EnDusukHiz : value;
        }

        /// <summary>Oynatılacak işaret kalmadı.</summary>
        public bool Bos => _indeks >= _kuyruk.Count;

        public int KalanSayisi => _kuyruk.Count - _indeks;

        /// <summary>Şimdiye kadar alıcıya verilen işaret sayısı (atlananlar dahil değil).</summary>
        public int UygulananSayisi { get; private set; }

        public void Ekle(List<Ipucu> isaretler)
        {
            if (isaretler == null) throw new ArgumentNullException(nameof(isaretler));
            if (Bos) Sifirla();
            _kuyruk.AddRange(isaretler);
        }

        /// <summary>dt (gerçek saniye) kadar ilerler; zamanı gelen işaretleri sırayla uygular.</summary>
        public void Ilerle(float dt)
        {
            if (Bos || _calisiyor) return;
            _calisiyor = true;
            try
            {
                _zaman += dt * _hiz;
                while (_indeks < _kuyruk.Count)
                {
                    float gerekli = _kuyruk[_indeks].Gecikme + _ek;
                    if (_zaman < gerekli) break;
                    _zaman -= gerekli;
                    var ip = _kuyruk[_indeks];
                    _indeks++;
                    UygulananSayisi++;
                    float ek = _alici.Uygula(in ip, false);
                    _ek = ek > 0f ? ek : 0f;
                }
                if (Bos) { _kuyruk.Clear(); _indeks = 0; _zaman = 0f; }
            }
            finally { _calisiyor = false; }
        }

        /// <summary>Kalan işaretlerden durum değiştirenleri hemen (animasyonsuz) uygular; sonra AtlamaBitti.</summary>
        public void Atla()
        {
            if (_calisiyor) throw new InvalidOperationException("Atla, işaret uygulanırken çağrılamaz");
            _calisiyor = true;
            try
            {
                while (_indeks < _kuyruk.Count)
                {
                    var ip = _kuyruk[_indeks];
                    _indeks++;
                    if (ip.DurumDegistirir) _alici.Uygula(in ip, true);
                }
                Sifirla();
            }
            finally { _calisiyor = false; }
            _alici.AtlamaBitti();
        }

        /// <summary>Kuyruğu boşaltır (uygulamadan). Savaş kapanırken.</summary>
        public void Temizle() => Sifirla();

        void Sifirla()
        {
            _kuyruk.Clear();
            _indeks = 0;
            _zaman = 0f;
            _ek = 0f;
        }
    }
}
