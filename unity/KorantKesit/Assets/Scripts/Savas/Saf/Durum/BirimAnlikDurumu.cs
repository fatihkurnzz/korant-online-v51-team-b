using System.Collections.Generic;

namespace Korant.Savas
{
    /// <summary>Motorun advance() sonrası birim görüntüsü (SavasMotoru.Birimler() / Node snap ile aynı alanlar).</summary>
    public sealed class BirimAnlikDurumu
    {
        public BirimAnlikDurumu(int id, char taraf, double can, double canMax, double mp, double mpMax, bool canli, IReadOnlyList<string> durumlar)
        {
            Id = id;
            Taraf = taraf;
            Can = can;
            CanMax = canMax;
            Mp = mp;
            MpMax = mpMax;
            Canli = canli;
            Durumlar = durumlar ?? System.Array.Empty<string>();
        }

        public int Id { get; }
        public char Taraf { get; }
        public double Can { get; }
        public double CanMax { get; }
        public double Mp { get; }
        public double MpMax { get; }
        public bool Canli { get; }
        public IReadOnlyList<string> Durumlar { get; }
    }
}
