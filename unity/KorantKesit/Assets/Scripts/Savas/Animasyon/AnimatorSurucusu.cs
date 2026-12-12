// Animator + AnimatorOverrideController. Temel kontrolcüde (SavasVarlikUretici üretir) her standart ad için bir durum vardır ve
// durumun klibi "yer_<ad>" adlı boş bir yer tutucudur. AnimasyonSeti'ndeki gerçek klipler bu yer tutucuların yerine override edilir.
// Gerçek Humanoid klipler gelince yalnız AnimasyonSeti doldurulur: kod ve kontrolcü değişmez.
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    public sealed class AnimatorSurucusu : IAnimasyonSurucusu
    {
        public const string YerTutucuOnek = "yer_";

        static int[] _durumHash;

        readonly Animator _animator;
        readonly bool[] _var = new bool[AnimasyonAdlari.Sayi];
        readonly float[] _klipHizi = new float[AnimasyonAdlari.Sayi];
        readonly float _gecis;
        float _hiz = 1f;
        AnimasyonAdi _simdiki;
        bool _herhangi, _oynuyor;

        /// <summary>Yükleme anında bir kez: override kontrolcüsünü kurar. temel null ya da set boşsa hiçbir ad "var" değildir.</summary>
        public AnimatorSurucusu(Animator animator, RuntimeAnimatorController temel, AnimasyonSeti set, float gecisSuresi)
        {
            _animator = animator;
            _gecis = gecisSuresi;
            if (_durumHash == null)
            {
                _durumHash = new int[AnimasyonAdlari.Sayi];
                for (int i = 0; i < _durumHash.Length; i++) _durumHash[i] = Animator.StringToHash(AnimasyonAdlari.Ad((AnimasyonAdi)i));
            }
            for (int i = 0; i < _klipHizi.Length; i++) _klipHizi[i] = 1f;
            if (animator == null || temel == null || set == null) return;

            var aoc = new AnimatorOverrideController(temel) { name = temel.name + "_" + set.name };
            var liste = new List<KeyValuePair<AnimationClip, AnimationClip>>(aoc.overridesCount);
            aoc.GetOverrides(liste);
            for (int i = 0; i < liste.Count; i++)
            {
                var asil = liste[i].Key;
                if (asil == null || !asil.name.StartsWith(YerTutucuOnek, System.StringComparison.Ordinal)) continue;
                if (!AnimasyonAdlari.Coz(asil.name.Substring(YerTutucuOnek.Length), out var ad)) continue;
                var kayit = set.Kayit(ad);
                var klip = kayit?.Klip;
                if (klip == null) continue;
                liste[i] = new KeyValuePair<AnimationClip, AnimationClip>(asil, klip);
                _var[(int)ad] = true;
                _klipHizi[(int)ad] = kayit.Hiz;
                _herhangi = true;
            }
            aoc.ApplyOverrides(liste);
            animator.runtimeAnimatorController = aoc;
            animator.applyRootMotion = false;
            animator.cullingMode = AnimatorCullingMode.CullUpdateTransforms;
        }

        public bool KemikleriYazar => _herhangi && _animator != null && _var[(int)_simdiki];

        public bool Var(AnimasyonAdi ad) => _var[(int)ad];

        public void Oynat(AnimasyonAdi ad, float hiz)
        {
            if (_animator == null || !_var[(int)ad]) return;
            bool surer = _oynuyor && ad == _simdiki && AnimasyonAdlari.Dongulu(ad); // döngülü klip zaten oynuyorsa baştan başlatma
            _simdiki = ad;
            _hiz = hiz;
            _oynuyor = true;
            if (surer) { _animator.speed = hiz * _klipHizi[(int)ad]; return; }
            _animator.speed = hiz * _klipHizi[(int)ad];
            _animator.CrossFadeInFixedTime(_durumHash[(int)ad], _gecis, 0, 0f);
        }

        public void HizAyarla(float hiz)
        {
            _hiz = hiz;
            if (_animator != null) _animator.speed = hiz * _klipHizi[(int)_simdiki];
        }

        public void Aninda(AnimasyonAdi ad)
        {
            if (_animator == null || !_var[(int)ad]) return;
            _simdiki = ad;
            _oynuyor = true;
            _animator.speed = _hiz * _klipHizi[(int)ad];
            // Ölüm gibi sonda kalan klipte son kareye, ötekilerde başa
            _animator.Play(_durumHash[(int)ad], 0, AnimasyonAdlari.SondaKalir(ad) ? 1f : 0f);
        }
    }
}
