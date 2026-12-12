// Sabit dizide yuva (slot) dağıtıcısı: boş yuvalar yığında tutulur, her yuvanın bir sürüm sayacı vardır. Bırakılan yuva
// yeniden verilince sürümü artar; eski kimlikle (yuva, sürüm) yapılan çağrılar böylece yanlış kayda dokunmaz.
// Tween çalıştırıcısı struct kayıtlarını bu yuvalarla tutar: çalışırken tahsis yok, yalnız kapasite dolunca iki katına büyür.
using System;

namespace Korant.Arayuz
{
    public sealed class SurumluYuvaHavuzu
    {
        int[] _surumler;
        bool[] _dolu;
        int[] _bos;
        int _bosSayisi;
        int _ustSinir;

        public SurumluYuvaHavuzu(int kapasite = 32)
        {
            if (kapasite < 1) kapasite = 1;
            _surumler = new int[kapasite];
            _dolu = new bool[kapasite];
            _bos = new int[kapasite];
        }

        public int Kapasite => _dolu.Length;
        public int DoluSayisi { get; private set; }

        /// <summary>Şimdiye dek kullanılmış en yüksek yuva + 1 (döngüler buraya kadar gezer).</summary>
        public int UstSinir => _ustSinir;

        /// <summary>Boş bir yuva verir; sürümü <paramref name="surum"/>'e yazar. Kapasite doluysa iki katına büyür.</summary>
        public int Al(out int surum)
        {
            int yuva;
            if (_bosSayisi > 0) yuva = _bos[--_bosSayisi];
            else
            {
                if (_ustSinir == _dolu.Length) Buyut();
                yuva = _ustSinir++;
            }

            _dolu[yuva] = true;
            surum = ++_surumler[yuva];
            DoluSayisi++;
            return yuva;
        }

        public bool Gecerli(int yuva, int surum) => yuva >= 0 && yuva < _ustSinir && _dolu[yuva] && _surumler[yuva] == surum;

        public bool Dolu(int yuva) => yuva >= 0 && yuva < _ustSinir && _dolu[yuva];

        public int Surum(int yuva) => _surumler[yuva];

        /// <summary>Yuvayı bırakır (sürüm tutmalı); başarılıysa true.</summary>
        public bool Birak(int yuva, int surum)
        {
            if (!Gecerli(yuva, surum)) return false;
            Serbest(yuva);
            return true;
        }

        /// <summary>Sürüm denetimi olmadan bırakır (sahibin kendi döngüsünden).</summary>
        public void Serbest(int yuva)
        {
            if (!Dolu(yuva)) return;
            _dolu[yuva] = false;
            _bos[_bosSayisi++] = yuva;
            DoluSayisi--;
        }

        public void HepsiniBirak()
        {
            for (int i = 0; i < _ustSinir; i++)
                if (_dolu[i]) Serbest(i);
        }

        void Buyut()
        {
            int yeni = _dolu.Length * 2;
            Array.Resize(ref _surumler, yeni);
            Array.Resize(ref _dolu, yeni);
            Array.Resize(ref _bos, yeni);
        }
    }
}
