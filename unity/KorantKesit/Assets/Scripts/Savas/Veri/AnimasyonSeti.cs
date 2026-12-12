// Standart animasyon adlarına (AnimasyonAdi: bekleme, hazirlik, saldiri1, saldiri2, buyu, vurulma, olum, dirilme, zafer, giris)
// klip + vuruş anı + süre. Gerçek Humanoid klipler gelince yalnız bu varlık doldurulur; kod değişmez.
using UnityEngine;

namespace Korant.Savas
{
    [CreateAssetMenu(menuName = "Korant/Savaş/Animasyon Seti", fileName = "AnimasyonSeti")]
    public sealed class AnimasyonSeti : ScriptableObject
    {
        public const string VurusOlayAdi = "Vurus";

        [SerializeField] private AnimasyonKaydi[] kayitlar = Bos();

        AnimasyonZamani[] _zamanlar;

        public AnimasyonKaydi Kayit(AnimasyonAdi ad)
        {
            int i = (int)ad;
            return kayitlar != null && i >= 0 && i < kayitlar.Length ? kayitlar[i] : null;
        }

        public AnimationClip Klip(AnimasyonAdi ad) => Kayit(ad)?.Klip;

        public string GomuluKlip(AnimasyonAdi ad)
        {
            var k = Kayit(ad);
            return k != null && !string.IsNullOrEmpty(k.GomuluKlip) ? k.GomuluKlip : null;
        }

        /// <summary>Saf çizelgenin kullandığı süreler (10 standart ad sırasıyla). Bir kez hesaplanır.</summary>
        public AnimasyonZamani[] Zamanlar()
        {
            if (_zamanlar != null) return _zamanlar;
            var z = new AnimasyonZamani[AnimasyonAdlari.Sayi];
            for (int i = 0; i < z.Length; i++) z[i] = Zaman((AnimasyonAdi)i);
            _zamanlar = z;
            return z;
        }

        public AnimasyonZamani Zaman(AnimasyonAdi ad)
        {
            var varsayilan = YerTutucuSureleri.Al(ad);
            var k = Kayit(ad);
            if (k == null) return varsayilan;
            float sure = k.SureAyari;
            if (sure <= 0f) sure = k.Klip != null && k.Klip.length > 0.01f ? k.Klip.length / k.Hiz : varsayilan.Sure;
            float vurus = k.VurusAniAyari;
            if (vurus < 0f) vurus = KliptenVurus(k.Klip, varsayilan.VurusAni);
            return new AnimasyonZamani(sure, vurus);
        }

        /// <summary>Klipte "Vurus" adlı AnimationEvent varsa onun normalleştirilmiş zamanı.</summary>
        static float KliptenVurus(AnimationClip klip, float varsayilan)
        {
            if (klip == null || klip.length <= 0.01f) return varsayilan;
            var olaylar = klip.events;
            for (int i = 0; i < olaylar.Length; i++)
                if (olaylar[i].functionName == VurusOlayAdi) return Mathf.Clamp01(olaylar[i].time / klip.length);
            return varsayilan;
        }

        /// <summary>Editör üreticisi için.</summary>
        public void Ata(AnimasyonAdi ad, AnimationClip klip, string gomuluKlip, float vurusAni = -1f, float sure = 0f, float hiz = 1f)
        {
            Duzelt();
            kayitlar[(int)ad].Ayarla(klip, gomuluKlip, vurusAni, sure, hiz);
            _zamanlar = null;
        }

        void OnValidate()
        {
            Duzelt();
            _zamanlar = null;
        }

        void OnEnable() => _zamanlar = null;

        // Her standart ad tam bir kez ve kendi sırasında.
        void Duzelt()
        {
            if (kayitlar == null || kayitlar.Length != AnimasyonAdlari.Sayi)
            {
                var yeni = Bos();
                if (kayitlar != null)
                    for (int i = 0; i < kayitlar.Length; i++)
                        if (kayitlar[i] != null && (int)kayitlar[i].Ad < yeni.Length) yeni[(int)kayitlar[i].Ad] = kayitlar[i];
                kayitlar = yeni;
            }
            for (int i = 0; i < kayitlar.Length; i++)
            {
                if (kayitlar[i] == null) kayitlar[i] = new AnimasyonKaydi((AnimasyonAdi)i);
                kayitlar[i].AdAta((AnimasyonAdi)i);
            }
        }

        static AnimasyonKaydi[] Bos()
        {
            var k = new AnimasyonKaydi[AnimasyonAdlari.Sayi];
            for (int i = 0; i < k.Length; i++) k[i] = new AnimasyonKaydi((AnimasyonAdi)i);
            return k;
        }
    }
}
