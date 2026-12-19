// glTFast'in çalışma anında (AnimationMethod.Legacy) eklediği Animation bileşeni: klipler adla oynatılır (Xbot: idle, walk, agree …).
using UnityEngine;

namespace Korant.Savas
{
    public sealed class GomuluKlipSurucusu : IAnimasyonSurucusu
    {
        readonly Animation _animasyon;
        readonly string[] _adlar = new string[AnimasyonAdlari.Sayi];
        readonly float[] _klipHizi = new float[AnimasyonAdlari.Sayi];
        readonly float _gecis;
        AnimasyonAdi _simdiki;
        float _hiz = 1f;
        bool _herhangi;

        public GomuluKlipSurucusu(Animation animasyon, AnimasyonSeti set, float gecisSuresi, bool yay=false)
        {
            _animasyon = animasyon;
            _gecis = gecisSuresi;
            for (int i = 0; i < _klipHizi.Length; i++) _klipHizi[i] = 1f;
            if (animasyon == null || set == null) return;
            animasyon.playAutomatically = false;
            animasyon.cullingType = AnimationCullingType.BasedOnRenderers;
            for (int i = 0; i < _adlar.Length; i++)
            {
                var ad = (AnimasyonAdi)i;
                var kayit = set.Kayit(ad);
                string klip = set.GomuluKlip(ad);
                var ek = "Korant_" + ad;
                bool yerel = (string.IsNullOrEmpty(klip) || !animasyon.GetClip(klip)) && animasyon.GetClip(ek);
                if (yay && (ad==AnimasyonAdi.Saldiri1 || ad==AnimasyonAdi.Saldiri2) && animasyon.GetClip("Korant_Yay"))
                {
                    ek="Korant_Yay";
                    yerel=true;
                }
                if (yerel) klip = ek;
                if (klip == null || animasyon.GetClip(klip) == null) continue;
                _adlar[i] = klip;
                _klipHizi[i] = kayit != null ? kayit.Hiz : 1f;
                // Kaydın zaman çizelgesi değişmez. Yalnız görsel klibi bu süreye sığdır.
                if (yerel && set.Zaman(ad).Sure > 0)
                    _klipHizi[i] = animasyon.GetClip(klip).length / set.Zaman(ad).Sure;
                var durum = animasyon[klip];
                if (durum != null) durum.wrapMode = AnimasyonAdlari.Dongulu(ad) ? WrapMode.Loop : WrapMode.ClampForever;
                _herhangi = true;
            }
        }

        // Yere yakın ve ayaktaki hedefler aynı savaş saatini kullanır.
        internal void HedefYuksekligi(AnimasyonAdi ad,bool alcak)
        {
            if(ad!=AnimasyonAdi.Saldiri1 && ad!=AnimasyonAdi.Saldiri2)return;
            const string alttan="Korant_SaldiriAlcak";
            if(!_animasyon.GetClip(alttan))return;
            string varsayilan=ad==AnimasyonAdi.Saldiri1?"Korant_Saldiri1":"Korant_Saldiri2";
            if(!_animasyon.GetClip(varsayilan))return;
            string secim=alcak?alttan:varsayilan;
            int i=(int)ad;
            _klipHizi[i]*=_animasyon.GetClip(secim).length/_animasyon.GetClip(_adlar[i]).length;
            _adlar[i]=secim;
            _animasyon[secim].wrapMode=WrapMode.ClampForever;
        }

        public bool KemikleriYazar => _herhangi && _animasyon != null && _animasyon.isPlaying;

        public bool Var(AnimasyonAdi ad) => _adlar[(int)ad] != null;

        public void Oynat(AnimasyonAdi ad, float hiz)
        {
            string klip = _adlar[(int)ad];
            if (_animasyon == null || klip == null) return;
            bool surer = ad == _simdiki && AnimasyonAdlari.Dongulu(ad) && _animasyon.IsPlaying(klip);
            _simdiki = ad;
            _hiz = hiz;
            var durum = _animasyon[klip];
            if (surer) { if (durum != null) durum.speed = hiz * _klipHizi[(int)ad]; return; }
            if (durum != null)
            {
                durum.speed = hiz * _klipHizi[(int)ad];
                if (!AnimasyonAdlari.Dongulu(ad)) durum.time = 0f;
            }
            // Legacy geçişi gerçek saniye kullanır. Hızlandırılmış vuruşta
            // koşu pozunun kılıcı yukarıda tutmaması için süreyi de ölçekle.
            bool darbe = ad == AnimasyonAdi.Saldiri1 || ad == AnimasyonAdi.Saldiri2;
            _animasyon.CrossFade(klip, darbe ? _gecis / Mathf.Max(1f, hiz) : _gecis);
        }

        public void HizAyarla(float hiz)
        {
            _hiz = hiz;
            string klip = _adlar[(int)_simdiki];
            if (_animasyon == null || klip == null) return;
            var durum = _animasyon[klip];
            if (durum != null) durum.speed = hiz * _klipHizi[(int)_simdiki];
        }

        public void Aninda(AnimasyonAdi ad)
        {
            string klip = _adlar[(int)ad];
            if (_animasyon == null || klip == null) return;
            _simdiki = ad;
            var durum = _animasyon[klip];
            _animasyon.Play(klip);
            if (durum != null)
            {
                durum.speed = _hiz * _klipHizi[(int)ad];
                durum.normalizedTime = AnimasyonAdlari.SondaKalir(ad) ? 1f : 0f;
            }
        }
    }
}
