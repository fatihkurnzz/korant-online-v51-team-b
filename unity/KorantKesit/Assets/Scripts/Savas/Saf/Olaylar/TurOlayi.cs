using System.Collections.Generic;

namespace Korant.Savas
{
    /// <summary>{ t:'turn', u, ticks[], mp?, enrage?, skip? }</summary>
    public sealed class TurOlayi : SavasOlayi
    {
        internal readonly List<TikEtkisi> _tikler = new List<TikEtkisi>();

        public TurOlayi() : base(OlayTuru.Tur) { }

        public int Birim { get; internal set; }

        /// <summary>Tur başındaki süren hasar / yenilenme tıkları (sırayla).</summary>
        public IReadOnlyList<TikEtkisi> Tikler => _tikler;

        /// <summary>Tur başı yenilenmiş mana (manası olmayan birimde yok).</summary>
        public double? Mp { get; internal set; }

        /// <summary>Boss öfke yığını (enrageTurn aşıldıysa).</summary>
        public int? Ofke { get; internal set; }

        /// <summary>Sersemletici etkinin adı: bu tur hamle yok. Yoksa null.</summary>
        public string Atlama { get; internal set; }
    }
}
