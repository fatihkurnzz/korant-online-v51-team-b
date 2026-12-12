using System.Collections.Generic;

namespace Korant.Savas
{
    /// <summary>{ t:'wave', n, of, ids[], restore }</summary>
    public sealed class DalgaOlayi : SavasOlayi
    {
        internal readonly List<int> _kimlikler = new List<int>();

        public DalgaOlayi() : base(OlayTuru.Dalga) { }

        /// <summary>Dalga sırası (0'dan).</summary>
        public int No { get; internal set; }

        /// <summary>Toplam dalga sayısı.</summary>
        public int Toplam { get; internal set; }

        /// <summary>Bu dalgada doğan B birimlerinin kimlikleri (yuva sırasıyla).</summary>
        public IReadOnlyList<int> Kimlikler => _kimlikler;

        /// <summary>restore: A tarafı tam canla yenilendi (Sancak kipi).</summary>
        public bool Yenilendi { get; internal set; }
    }
}
