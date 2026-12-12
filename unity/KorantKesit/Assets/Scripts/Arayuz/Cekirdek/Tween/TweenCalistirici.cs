// Sıfır ayırmalı küçük tween çalıştırıcısı (UI geçişleri için; dış paket yok, Animator yok).
// Kayıtlar struct dizisinde, yuvalar SurumluYuvaHavuzu ile yeniden kullanılır: çalışırken çöp üretmez; yalnız kapasite
// dolunca dizi iki katına büyür (başlangıç kapasitesi yeterli seçilmeli). Çöp üretmemek için "tamam"/"guncelle" temsilcileri
// çağıranda önbelleğe alınmış olmalıdır (her çağrıda yeni lambda yazılırsa tahsisi çağıran yapar).
// Aynı hedefte aynı türden yeni tween başlarsa eskisi tamam çağrılmadan durdurulur (göster/gizle çakışması olmasın).
// İlerletme ArayuzKoku.Update'tedir (Time.unscaledDeltaTime: oyun duraklasa da arayüz akar). Başlangıç değeri gecikme bitince okunur.
using System;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Arayuz
{
    public sealed class TweenCalistirici
    {
        readonly SurumluYuvaHavuzu _yuvalar;
        TweenKaydi[] _kayitlar;
        bool _ilerletiliyor;

        public TweenCalistirici(int kapasite = 64)
        {
            _yuvalar = new SurumluYuvaHavuzu(kapasite);
            _kayitlar = new TweenKaydi[_yuvalar.Kapasite];
        }

        public int EtkinSayisi => _yuvalar.DoluSayisi;
        public int Kapasite => _kayitlar.Length;

        /// <summary>CanvasGroup.alpha</summary>
        public TweenKimligi Alfa(CanvasGroup hedef, float son, float sure, Yumusatma egri = Yumusatma.HizliCikis, float gecikme = 0f, Action tamam = null)
            => Baslat(TweenTuru.GrupAlfa, hedef, new Vector4(son, 0, 0, 0), sure, egri, gecikme, tamam, null);

        /// <summary>Graphic.color.a</summary>
        public TweenKimligi Alfa(Graphic hedef, float son, float sure, Yumusatma egri = Yumusatma.HizliCikis, float gecikme = 0f, Action tamam = null)
            => Baslat(TweenTuru.GrafikAlfa, hedef, new Vector4(son, 0, 0, 0), sure, egri, gecikme, tamam, null);

        /// <summary>Transform.localScale</summary>
        public TweenKimligi Olcek(Transform hedef, Vector3 son, float sure, Yumusatma egri = Yumusatma.HizliCikis, float gecikme = 0f, Action tamam = null)
            => Baslat(TweenTuru.Olcek, hedef, son, sure, egri, gecikme, tamam, null);

        /// <summary>RectTransform.anchoredPosition</summary>
        public TweenKimligi Konum(RectTransform hedef, Vector2 son, float sure, Yumusatma egri = Yumusatma.HizliCikis, float gecikme = 0f, Action tamam = null)
            => Baslat(TweenTuru.Konum, hedef, son, sure, egri, gecikme, tamam, null);

        /// <summary>Graphic.color</summary>
        public TweenKimligi Renk(Graphic hedef, Color son, float sure, Yumusatma egri = Yumusatma.HizliCikis, float gecikme = 0f, Action tamam = null)
            => Baslat(TweenTuru.Renk, hedef, son, sure, egri, gecikme, tamam, null);

        /// <summary>Serbest değer: her karede guncelle(değer) çağrılır. Hedef nesne yoktur; durdurmak için kimliği saklayın.</summary>
        public TweenKimligi Deger(float bas, float son, float sure, Action<float> guncelle, Yumusatma egri = Yumusatma.HizliCikis, float gecikme = 0f, Action tamam = null)
        {
            if (guncelle == null) throw new ArgumentNullException(nameof(guncelle));
            var id = Baslat(TweenTuru.Deger, null, new Vector4(son, 0, 0, 0), sure, egri, gecikme, tamam, guncelle);
            ref var k = ref _kayitlar[id.Yuva];
            k.Bas = new Vector4(bas, 0, 0, 0);
            k.Basladi = true;
            return id;
        }

        /// <summary>Hazır eğri yerine özel cubic-bezier verir (ör. CSS'teki tek seferlik bir eğri).</summary>
        public bool EgriAyarla(TweenKimligi id, KubikBezier egri)
        {
            if (!Etkin(id)) return false;
            _kayitlar[id.Yuva].Egri = egri;
            return true;
        }

        public bool Etkin(TweenKimligi id) => _yuvalar.Gecerli(id.Yuva, id.Surum);

        /// <summary>Tween'i durdurur. sonaAtla: hedefi son değere getirir ve tamam'ı çağırır.</summary>
        public bool Durdur(TweenKimligi id, bool sonaAtla = false)
        {
            if (!Etkin(id)) return false;
            Bitir(id.Yuva, sonaAtla);
            return true;
        }

        /// <summary>Hedefteki bütün tween'leri durdurur; durdurulan sayısını döndürür.</summary>
        public int HedefiDurdur(UnityEngine.Object hedef, bool sonaAtla = false)
        {
            if (ReferenceEquals(hedef, null)) return 0;
            int n = 0;
            for (int i = 0; i < _yuvalar.UstSinir; i++)
            {
                if (!_yuvalar.Dolu(i) || !ReferenceEquals(_kayitlar[i].Hedef, hedef)) continue;
                Bitir(i, sonaAtla);
                n++;
            }

            return n;
        }

        public void HepsiniDurdur()
        {
            for (int i = 0; i < _yuvalar.UstSinir; i++)
            {
                if (!_yuvalar.Dolu(i)) continue;
                _kayitlar[i] = default;
                _yuvalar.Serbest(i);
            }
        }

        /// <summary>Bütün tween'leri dt kadar ilerletir (ArayuzKoku her karede çağırır).</summary>
        public void Ilerlet(float dt)
        {
            if (_yuvalar.DoluSayisi == 0) return;
            _ilerletiliyor = true;
            try
            {
                int ust = _yuvalar.UstSinir;
                for (int i = 0; i < ust; i++)
                {
                    if (!_yuvalar.Dolu(i)) continue;
                    ref var k = ref _kayitlar[i];
                    if (k.BuKareEklendi)
                    {
                        k.BuKareEklendi = false; // tamam geri çağrısında başlatılan tween bu karede ilerlemez
                        continue;
                    }

                    if (k.Tur != TweenTuru.Deger && k.Hedef == null)
                    {
                        k = default; // hedef yok edildi
                        _yuvalar.Serbest(i);
                        continue;
                    }

                    k.Gecen += dt;
                    if (k.Gecen < k.Gecikme) continue;
                    if (!k.Basladi)
                    {
                        k.Bas = Oku(k.Tur, k.Hedef);
                        k.Basladi = true;
                    }

                    float t = k.Sure <= 0f ? 1f : (k.Gecen - k.Gecikme) / k.Sure;
                    if (t >= 1f)
                    {
                        Bitir(i, true);
                        continue;
                    }

                    Uygula(ref k, k.Egri.Degerlendir(t));
                }
            }
            finally
            {
                _ilerletiliyor = false;
            }
        }

        TweenKimligi Baslat(TweenTuru tur, UnityEngine.Object hedef, Vector4 son, float sure, KubikBezier egri, float gecikme, Action tamam, Action<float> guncelle)
        {
            if (tur != TweenTuru.Deger)
            {
                if (hedef == null) throw new ArgumentNullException(nameof(hedef));
                AyniTuruDurdur(hedef, tur);
            }

            int yuva = _yuvalar.Al(out int surum);
            if (_kayitlar.Length < _yuvalar.Kapasite) Array.Resize(ref _kayitlar, _yuvalar.Kapasite);
            _kayitlar[yuva] = new TweenKaydi
            {
                Tur = tur,
                Hedef = hedef,
                Son = son,
                Egri = egri,
                Sure = sure,
                Gecikme = gecikme,
                Tamam = tamam,
                Guncelle = guncelle,
                BuKareEklendi = _ilerletiliyor,
            };
            return new TweenKimligi(yuva, surum);
        }

        void AyniTuruDurdur(UnityEngine.Object hedef, TweenTuru tur)
        {
            bool alfa = tur == TweenTuru.GrafikAlfa || tur == TweenTuru.Renk; // ikisi de Graphic.color'a yazar
            for (int i = 0; i < _yuvalar.UstSinir; i++)
            {
                if (!_yuvalar.Dolu(i)) continue;
                ref var k = ref _kayitlar[i];
                if (!ReferenceEquals(k.Hedef, hedef)) continue;
                bool cakisir = k.Tur == tur || (alfa && (k.Tur == TweenTuru.GrafikAlfa || k.Tur == TweenTuru.Renk));
                if (!cakisir) continue;
                k = default;
                _yuvalar.Serbest(i);
            }
        }

        void Bitir(int yuva, bool sonaAtla)
        {
            ref var k = ref _kayitlar[yuva];
            Action tamam = null;
            if (sonaAtla)
            {
                if (k.Tur == TweenTuru.Deger || k.Hedef != null)
                {
                    if (!k.Basladi)
                    {
                        k.Bas = Oku(k.Tur, k.Hedef);
                        k.Basladi = true;
                    }

                    Uygula(ref k, 1f);
                }

                tamam = k.Tamam;
            }

            k = default;
            _yuvalar.Serbest(yuva);
            tamam?.Invoke();
        }

        static Vector4 Oku(TweenTuru tur, UnityEngine.Object hedef)
        {
            switch (tur)
            {
                case TweenTuru.GrupAlfa: return new Vector4(((CanvasGroup)hedef).alpha, 0, 0, 0);
                case TweenTuru.GrafikAlfa: return new Vector4(((Graphic)hedef).color.a, 0, 0, 0);
                case TweenTuru.Olcek: return ((Transform)hedef).localScale;
                case TweenTuru.Konum: return ((RectTransform)hedef).anchoredPosition;
                case TweenTuru.Renk: return ((Graphic)hedef).color;
                default: return Vector4.zero;
            }
        }

        static void Uygula(ref TweenKaydi k, float e)
        {
            // e taşma eğrilerinde 1'i aşabilir (Firlama): LerpUnclamped
            switch (k.Tur)
            {
                case TweenTuru.GrupAlfa:
                    ((CanvasGroup)k.Hedef).alpha = Mathf.LerpUnclamped(k.Bas.x, k.Son.x, e);
                    break;
                case TweenTuru.GrafikAlfa:
                {
                    var g = (Graphic)k.Hedef;
                    var c = g.color;
                    c.a = Mathf.LerpUnclamped(k.Bas.x, k.Son.x, e);
                    g.color = c;
                    break;
                }
                case TweenTuru.Olcek:
                    ((Transform)k.Hedef).localScale = Vector3.LerpUnclamped(k.Bas, k.Son, e);
                    break;
                case TweenTuru.Konum:
                    ((RectTransform)k.Hedef).anchoredPosition = Vector2.LerpUnclamped(k.Bas, k.Son, e);
                    break;
                case TweenTuru.Renk:
                    ((Graphic)k.Hedef).color = Vector4.LerpUnclamped(k.Bas, k.Son, e);
                    break;
                case TweenTuru.Deger:
                    k.Guncelle?.Invoke(Mathf.LerpUnclamped(k.Bas.x, k.Son.x, e));
                    break;
            }
        }
    }
}
