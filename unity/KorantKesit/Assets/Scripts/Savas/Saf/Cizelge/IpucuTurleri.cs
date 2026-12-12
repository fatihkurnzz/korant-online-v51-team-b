namespace Korant.Savas
{
    public static class IpucuTurleri
    {
        /// <summary>Görsel durumu (can, ölüm, durum, dalga, sıra) değiştirir: atlanırken de uygulanır.</summary>
        public static bool DurumDegistirir(IpucuTuru t) => t <= IpucuTuru.Bilinmeyen;
    }
}
