using System.Collections.Generic;

namespace Korant.Savas
{
    /// <summary>Kurulumdaki birim şablonları (kimlik → şablon). BirimKatalogu uygular.</summary>
    public interface IBirimSablonKaynagi
    {
        bool Bul(int birimId, out BirimSablonu sablon);

        IReadOnlyList<BirimSablonu> Tum { get; }
    }
}
