using System;

namespace Korant.Savas.Efekt
{
    /// <summary>
    /// Overdraw bütçesi: aynı anda en çok <see cref="Sinir"/> efekt. Yenisi için yer yoksa en eski (ilk başlayan) efekt
    /// erken bitirilir. Kimlikler çağıranın örnek numaralarıdır (0..kapasite-1). Diziler baştan ayrılır; çalışırken ayırma yok.
    /// </summary>
    public sealed class EfektButcesi
    {
        readonly long[] _sira;   // 0: etkin değil; >0: başlama sırası
        long _sayac;
        int _sinir;

        public EfektButcesi(int kapasite, int sinir)
        {
            if (kapasite <= 0) throw new ArgumentOutOfRangeException(nameof(kapasite));
            _sira = new long[kapasite];
            Sinir = sinir;
        }

        public int Kapasite => _sira.Length;
        public int Etkin { get; private set; }

        /// <summary>En az 1. Düşürülünce fazlalık <see cref="Fazlalik"/> ile okunur ve çağıran <see cref="EnEski"/>'yi bitirir.</summary>
        public int Sinir
        {
            get => _sinir;
            set => _sinir = Math.Max(1, value);
        }

        public int Fazlalik => Math.Max(0, Etkin - _sinir);

        public bool EtkinMi(int kimlik) => kimlik >= 0 && kimlik < _sira.Length && _sira[kimlik] > 0;

        /// <summary>Yeni efekt için bitirilmesi gereken en eski efekt; yer varsa -1.</summary>
        public int YerAc() => Etkin >= _sinir ? EnEski() : -1;

        public void Ekle(int kimlik)
        {
            if (kimlik < 0 || kimlik >= _sira.Length) throw new ArgumentOutOfRangeException(nameof(kimlik));
            if (_sira[kimlik] == 0) Etkin++;
            _sira[kimlik] = ++_sayac;
        }

        public void Birak(int kimlik)
        {
            if (kimlik < 0 || kimlik >= _sira.Length || _sira[kimlik] == 0) return;
            _sira[kimlik] = 0;
            Etkin--;
        }

        public int EnEski()
        {
            int en = -1;
            long enSira = long.MaxValue;
            for (int i = 0; i < _sira.Length; i++)
            {
                long s = _sira[i];
                if (s > 0 && s < enSira)
                {
                    enSira = s;
                    en = i;
                }
            }
            return en;
        }

        public void Temizle()
        {
            Array.Clear(_sira, 0, _sira.Length);
            Etkin = 0;
        }
    }

    /// <summary>Havuz boyutlandırma: savaşta Instantiate olmasın diye her tanım için baştan ısıtılacak örnek sayısı.</summary>
    public static class HavuzBoyutu
    {
        public const int EnCok = 12;

        /// <summary>
        /// Tanımın beklenen eşzamanlılığı (ör. alan vuruşunda 5 hedef) bütçeyi aşamaz; en az 1, en çok <see cref="EnCok"/>.
        /// Havuz dolarsa aynı tanımın en eski örneği yeniden kullanılır (yeni nesne yaratılmaz).
        /// </summary>
        public static int Hesapla(int tahminiEszamanli, int butce)
        {
            int n = Math.Min(Math.Max(1, tahminiEszamanli), Math.Max(1, butce));
            return Math.Min(n, EnCok);
        }

        /// <summary>Bütün tanımların ısıtılacak toplam örnek sayısı.</summary>
        public static int Toplam(int[] tahminler, int butce)
        {
            int t = 0;
            if (tahminler == null) return 0;
            for (int i = 0; i < tahminler.Length; i++) t += Hesapla(tahminler[i], butce);
            return t;
        }

        /// <summary>Bir katmanın parçacık sistemi tavanı (maxParticles): en yüksek kademede bir örneğin en çok yayımı, en az 1.</summary>
        public static int ParcacikTavani(int tabanSayi, float enYuksekCarpan, int yayimSayisi = 1)
        {
            int n = EfektKademeleri.ParcacikSayisi(tabanSayi, enYuksekCarpan) * Math.Max(1, yayimSayisi);
            return Math.Max(1, n);
        }
    }
}
