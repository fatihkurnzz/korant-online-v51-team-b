using System.Collections.Generic;

namespace Korant.Savas
{
    /// <summary>Etki (fx[]) listesi taşıyan hamle olayları: 'skill' ve 'pet'.</summary>
    public abstract class HamleOlayi : SavasOlayi
    {
        internal readonly List<SavasEtkisi> _etkiler = new List<SavasEtkisi>();

        protected HamleOlayi(OlayTuru tur) : base(tur) { }

        /// <summary>Hamleyi yapan birim (yoldaşta sahibi).</summary>
        public int Birim { get; internal set; }

        /// <summary>fx[] sırasıyla.</summary>
        public IReadOnlyList<SavasEtkisi> Etkiler => _etkiler;
    }
}
