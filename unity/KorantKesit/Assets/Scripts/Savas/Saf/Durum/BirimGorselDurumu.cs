using System.Collections.Generic;

namespace Korant.Savas
{
    /// <summary>Oynatma anında ekranda gösterilen birim durumu (motorun değil, oynatmanın o anki hali).</summary>
    public sealed class BirimGorselDurumu
    {
        internal readonly List<string> _durumlar = new List<string>(8);

        public int Id { get; internal set; }
        public char Taraf { get; internal set; }
        /// <summary>-1: parti; 0..: dalga.</summary>
        public int Dalga { get; internal set; }
        public double Can { get; internal set; }
        public double CanMax { get; internal set; }
        public double Mp { get; internal set; }
        public double MpMax { get; internal set; }
        public bool Canli { get; internal set; }
        /// <summary>Sahnede görünür (doğdu ve silinmedi).</summary>
        public bool Sahnede { get; internal set; }
        public int Ofke { get; internal set; }
        public IReadOnlyList<string> Durumlar => _durumlar;
    }
}
