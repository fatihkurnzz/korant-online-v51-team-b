namespace Korant.Savas
{
    /// <summary>Gerçek klip oynatıcısı (Animator + override ya da glTF Legacy Animation). Klip yoksa Var false döner, yer tutucu devreye girer.</summary>
    public interface IAnimasyonSurucusu
    {
        /// <summary>Bu standart ad için gerçek klip var mı.</summary>
        bool Var(AnimasyonAdi ad);

        /// <summary>Klibi geçişle oynatır. hiz: oyun hızı (1/2/3x) × kaydın kendi hızı.</summary>
        void Oynat(AnimasyonAdi ad, float hiz);

        /// <summary>Oynamakta olan klibin hızını değiştirir.</summary>
        void HizAyarla(float hiz);

        /// <summary>Atlama/havuz: geçişsiz, anında bu ada (son kare: ölümde yatık).</summary>
        void Aninda(AnimasyonAdi ad);

        /// <summary>Herhangi bir klip kemikleri her kare yazıyor mu (yer tutucu kemik katmanı buna göre toplanır/üzerine yazar).</summary>
        bool KemikleriYazar { get; }
    }
}
