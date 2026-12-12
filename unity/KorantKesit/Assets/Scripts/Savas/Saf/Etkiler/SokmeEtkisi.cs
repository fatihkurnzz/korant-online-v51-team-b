using System.Collections.Generic;

namespace Korant.Savas
{
    /// <summary>{ k:'strip', u, s[] } — güçlendirmeler söküldü.</summary>
    public sealed class SokmeEtkisi : SavasEtkisi
    {
        internal readonly List<string> _durumlar = new List<string>();

        public SokmeEtkisi() : base(EtkiTuru.Sokme) { }

        public IReadOnlyList<string> Durumlar => _durumlar;
    }
}
