using System;
using UnityEngine;

namespace Korant.Savas
{
    /// <summary>
    /// Bir standart animasyonun kaydı. Klip önceliği: klip (Humanoid/Generic AnimationClip, AnimatorOverrideController ile) →
    /// gomuluKlip (glTF içindeki Legacy klip adı, çalışma anında yüklenen .glb için) → YerTutucuAnimasyon (kodla).
    /// </summary>
    [Serializable]
    public sealed class AnimasyonKaydi
    {
        [SerializeField] private AnimasyonAdi ad;
        [SerializeField] private AnimationClip klip;
        [Tooltip("Çalışma anında yüklenen glTF modelindeki Legacy klibin adı (ör. Xbot: idle, walk, agree).")]
        [SerializeField] private string gomuluKlip;
        [Tooltip("Vuruş anı (0–1). <0: klipteki \"Vurus\" AnimationEvent'i, o da yoksa yer tutucu varsayılanı.")]
        [Range(-1f, 1f)] [SerializeField] private float vurusAni = -1f;
        [Tooltip("Süre (sn, 1x). ≤0: klip uzunluğu / hız; klip yoksa yer tutucu varsayılanı.")]
        [SerializeField] private float sure;
        [Tooltip("Klip oynatma hızı (1: klibin kendi hızı).")]
        [SerializeField] private float hiz = 1f;

        public AnimasyonKaydi() { }

        public AnimasyonKaydi(AnimasyonAdi ad) { this.ad = ad; }

        public AnimasyonAdi Ad => ad;
        public AnimationClip Klip => klip;
        public string GomuluKlip => gomuluKlip;
        public float VurusAniAyari => vurusAni;
        public float SureAyari => sure;
        public float Hiz => hiz > 0.01f ? hiz : 1f;

        internal void AdAta(AnimasyonAdi a) => ad = a;

        internal void Ayarla(AnimationClip k, string gomulu, float vurus, float s, float h)
        {
            klip = k;
            gomuluKlip = gomulu;
            vurusAni = vurus;
            sure = s;
            hiz = h;
        }
    }
}
