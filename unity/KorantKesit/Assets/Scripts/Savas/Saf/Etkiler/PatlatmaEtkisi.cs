using System.Collections.Generic;

namespace Korant.Savas
{
    /// <summary>{ k:'det', u, s[], amt, killed, hp } — süren hasar patlatıldı (durumlar silindi).</summary>
    public sealed class PatlatmaEtkisi : SavasEtkisi, ICanDegistiren
    {
        internal readonly List<string> _durumlar = new List<string>();

        public PatlatmaEtkisi() : base(EtkiTuru.Patlatma) { }

        public IReadOnlyList<string> Durumlar => _durumlar;
        public double Miktar { get; internal set; }
        public bool Oldu { get; internal set; }
        public double Can { get; internal set; }
    }
}
