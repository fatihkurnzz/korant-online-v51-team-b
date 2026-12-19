using System;

namespace Korant.Savas
{
    /// <summary>Saha dizilimi ölçüleri (metre). A tarafı -X'te, B tarafı +X'te; kamera -Z'den bakar.</summary>
    [Serializable]
    public sealed class DizilimAyarlari
    {
        // Sadece sunum kopyası. Paylaşılan sahne varlığı ve hamleler değişmez.
        public DizilimAyarlari SavasKopyasi()
        {
            var kopya=(DizilimAyarlari)MemberwiseClone();
            kopya.CepheMesafesi=Math.Min(2.05f,CepheMesafesi);
            return kopya;
        }

        /// <summary>Ön sıranın merkezden uzaklığı.</summary>
        public float CepheMesafesi = 3.2f;
        /// <summary>Aynı sıradaki iki birim arası (Z).</summary>
        public float YanAralik = 2.0f;
        /// <summary>Arka sıranın ön sıradan geriliği (X).</summary>
        public float ArkaSiraGeriligi = 1.6f;
        /// <summary>Ön sıradaki en çok birim (gerisi arka sıraya, araya kayık).</summary>
        public int OnSiraKapasitesi = 3;
        /// <summary>Boss'un ön sıradan geriliği (merkezde).</summary>
        public float BossGeriligi = 2.4f;
        /// <summary>Dalga girişinde birimlerin yuvaya geldiği mesafe.</summary>
        public float GirisMesafesi = 7f;
        /// <summary>Anıtın (N) konumu: sahanın arkası, ortada.</summary>
        public float AnitZ = 4f;
        /// <summary>Yakın dövüşte hedefin önünde durulan mesafe.</summary>
        public float YaklasmaPayi = 1.1f;
    }
}
