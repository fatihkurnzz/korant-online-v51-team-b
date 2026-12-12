// Ekran yığını ve modal kuyruğunun saf mantığı (UnityEngine'siz; EkranYoneticisi bunu kullanır, testler doğrudan bunu sınar).
// Web karşılığı: oyun-son/js/ui-core.js openWin (tek pencere + back) ve showModal (tek kutu). Unity'de pencereler yığın olur:
// "Ac" üste koyar, "Geri" üsttekini kapatır; ortan (tam ekran) bir ekran altındakileri gizler, örtmeyen (derli pencere)
// altındakini görünür bırakır. Görünürlük her değişiklikten sonra yukarıdan aşağı yeniden hesaplanır ve yalnız değişenler bildirilir.
using System;
using System.Collections.Generic;

namespace Korant.Arayuz
{
    public sealed class EkranGezgini<T> where T : class
    {
        struct Kayit
        {
            public T Ekran;
            public bool Ortuyor;
            public bool Gorunur;
        }

        readonly struct Degisim
        {
            public readonly T Ekran;
            public readonly bool Gorunur;

            public Degisim(T ekran, bool gorunur)
            {
                Ekran = ekran;
                Gorunur = gorunur;
            }
        }

        readonly List<Kayit> _yigin = new List<Kayit>(8);
        readonly List<T> _modalKuyrugu = new List<T>(4);
        readonly List<Degisim> _degisimler = new List<Degisim>(8);
        T _modal;
        bool _guncelleniyor;
        bool _yeniden;

        /// <summary>true iken en alttaki (kök) ekran Geri ile kapanmaz; Geri "Kokte" döner.</summary>
        public bool KokKorunur { get; set; } = true;

        /// <summary>Geri tuşunda önce üstteki modal/ekrana sorulur; true dönerse isteği kendisi karşılamıştır.</summary>
        public Func<T, bool> GeriIsleyici { get; set; }

        /// <summary>Ekran yığına girdi.</summary>
        public event Action<T> Acildi;
        /// <summary>Ekran yığından çıktı. Ekran o an görünürse gizlenmesi de bu olayın işidir (ayrıca GorunurlukDegisti gelmez).</summary>
        public event Action<T> Kapandi;
        /// <summary>Yığındaki bir ekranın görünürlüğü değişti (örten bir ekran üstüne açıldı ya da üstündeki kapandı).</summary>
        public event Action<T, bool> GorunurlukDegisti;
        public event Action<T> ModalAcildi;
        public event Action<T> ModalKapandi;

        public int Sayi => _yigin.Count;
        public T Ust => _yigin.Count > 0 ? _yigin[_yigin.Count - 1].Ekran : null;
        public T Modal => _modal;
        public int BekleyenModalSayisi => _modalKuyrugu.Count;

        /// <summary>0 = en alt (kök).</summary>
        public T this[int indeks] => _yigin[indeks].Ekran;

        public bool Iceriyor(T ekran) => IndeksBul(ekran) >= 0;

        public bool GorunurMu(T ekran)
        {
            int i = IndeksBul(ekran);
            return i >= 0 && _yigin[i].Gorunur;
        }

        public bool ModalBekliyor(T ekran) => _modalKuyrugu.IndexOf(ekran) >= 0;

        /// <summary>
        /// Ekranı yığının üstüne koyar. Zaten yığındaysa üstündekiler kapanır ve o üste gelir (aynı pencereyi yeniden açmak
        /// yeni bir kopya açmaz; web openWin aynı başlıkta kabuğu yıkmadan yeniden çizer).
        /// </summary>
        /// <param name="ortuyor">true: tam ekran, altındakiler gizlenir. false: altındaki görünür kalır (derli pencere).</param>
        public void Ac(T ekran, bool ortuyor = true)
        {
            if (ekran == null) throw new ArgumentNullException(nameof(ekran));
            int i = IndeksBul(ekran);
            if (i >= 0)
            {
                var k = _yigin[i];
                k.Ortuyor = ortuyor;
                _yigin[i] = k;
                while (_yigin.Count - 1 > i) IndekstenKapat(_yigin.Count - 1);
                GorunurlukGuncelle();
                return;
            }

            _yigin.Add(new Kayit { Ekran = ekran, Ortuyor = ortuyor, Gorunur = false });
            Acildi?.Invoke(ekran);
            GorunurlukGuncelle();
        }

        /// <summary>Ekranı yığında nerede olursa olsun kapatır. Kök korunuyor olsa da açıkça istenen kapatma yapılır.</summary>
        public bool Kapat(T ekran)
        {
            int i = IndeksBul(ekran);
            if (i < 0) return false;
            IndekstenKapat(i);
            GorunurlukGuncelle();
            return true;
        }

        /// <summary>Üstteki ekranı kapatır (kök korunuyorsa kök kapanmaz).</summary>
        public bool Geri()
        {
            int taban = KokKorunur ? 1 : 0;
            if (_yigin.Count <= taban) return false;
            IndekstenKapat(_yigin.Count - 1);
            GorunurlukGuncelle();
            return true;
        }

        /// <summary>Kök dışındaki bütün ekranları kapatır.</summary>
        public void KokeDon()
        {
            while (_yigin.Count > 1) IndekstenKapat(_yigin.Count - 1);
            GorunurlukGuncelle();
        }

        /// <summary>Modal ve kuyruk dahil her şeyi kapatır (çıkış, sahne değişimi).</summary>
        public void HepsiniKapat()
        {
            _modalKuyrugu.Clear();
            if (_modal != null)
            {
                var m = _modal;
                _modal = null;
                ModalKapandi?.Invoke(m);
            }
            while (_yigin.Count > 0) IndekstenKapat(_yigin.Count - 1);
        }

        public void ModalAc(T modal, ModalKipi kip = ModalKipi.Kuyruk)
        {
            if (modal == null) throw new ArgumentNullException(nameof(modal));
            if (ReferenceEquals(modal, _modal)) return;
            int s = _modalKuyrugu.IndexOf(modal);
            if (s >= 0)
            {
                if (kip == ModalKipi.Kuyruk) return;
                _modalKuyrugu.RemoveAt(s);
            }

            if (_modal == null)
            {
                _modal = modal;
                ModalAcildi?.Invoke(modal);
                return;
            }

            if (kip == ModalKipi.Kuyruk)
            {
                _modalKuyrugu.Add(modal);
                return;
            }

            var eski = _modal;
            _modal = modal;
            ModalKapandi?.Invoke(eski);
            ModalAcildi?.Invoke(modal);
        }

        /// <summary>Açık modalı kapatır; kuyrukta bekleyen varsa sıradakini açar.</summary>
        public bool ModalKapat()
        {
            if (_modal == null) return false;
            var m = _modal;
            _modal = null;
            ModalKapandi?.Invoke(m);
            if (_modal == null && _modalKuyrugu.Count > 0)
            {
                var sonraki = _modalKuyrugu[0];
                _modalKuyrugu.RemoveAt(0);
                _modal = sonraki;
                ModalAcildi?.Invoke(sonraki);
            }

            return true;
        }

        /// <summary>Belirli bir modalı kapatır: açıksa ModalKapat, kuyruktaysa sessizce kuyruktan çıkarır.</summary>
        public bool ModalKapat(T modal)
        {
            if (modal == null) return false;
            if (ReferenceEquals(modal, _modal)) return ModalKapat();
            int s = _modalKuyrugu.IndexOf(modal);
            if (s < 0) return false;
            _modalKuyrugu.RemoveAt(s);
            return true;
        }

        /// <summary>Geri tuşu: önce modal, sonra üstteki ekran; ikisi de isteği karşılamazsa kapatılır.</summary>
        public GeriSonucu GeriTusu()
        {
            if (_modal != null)
            {
                if (GeriIsleyici != null && GeriIsleyici(_modal)) return GeriSonucu.Islendi;
                ModalKapat();
                return GeriSonucu.ModalKapandi;
            }

            var ust = Ust;
            if (ust != null && GeriIsleyici != null && GeriIsleyici(ust)) return GeriSonucu.Islendi;
            return Geri() ? GeriSonucu.EkranKapandi : GeriSonucu.Kokte;
        }

        int IndeksBul(T ekran)
        {
            if (ekran == null) return -1;
            for (int i = _yigin.Count - 1; i >= 0; i--)
                if (ReferenceEquals(_yigin[i].Ekran, ekran)) return i;
            return -1;
        }

        void IndekstenKapat(int i)
        {
            var e = _yigin[i].Ekran;
            _yigin.RemoveAt(i);
            Kapandi?.Invoke(e);
        }

        void GorunurlukGuncelle()
        {
            if (_guncelleniyor)
            {
                _yeniden = true; // olay işleyicisi yığını değiştirdi: dış döngü yeniden hesaplar
                return;
            }

            _guncelleniyor = true;
            try
            {
                do
                {
                    _yeniden = false;
                    _degisimler.Clear();
                    bool ortuldu = false;
                    for (int i = _yigin.Count - 1; i >= 0; i--)
                    {
                        var k = _yigin[i];
                        bool hedef = !ortuldu;
                        if (k.Ortuyor) ortuldu = true;
                        if (k.Gorunur == hedef) continue;
                        k.Gorunur = hedef;
                        _yigin[i] = k;
                        _degisimler.Add(new Degisim(k.Ekran, hedef));
                    }

                    var olay = GorunurlukDegisti;
                    if (olay == null) continue;
                    // önce gizlenenler, sonra görünenler (geçişte iki tam ekranın aynı anda etkileşime açık kalmaması için)
                    for (int i = 0; i < _degisimler.Count; i++)
                        if (!_degisimler[i].Gorunur) olay(_degisimler[i].Ekran, false);
                    for (int i = 0; i < _degisimler.Count; i++)
                        if (_degisimler[i].Gorunur) olay(_degisimler[i].Ekran, true);
                }
                while (_yeniden);
            }
            finally
            {
                _guncelleniyor = false;
            }
        }
    }
}
