namespace Korant.Savas
{
    /// <summary>{ t:'end', winner } — 'A' | 'B' | 'D'.</summary>
    public sealed class BitisOlayi : SavasOlayi
    {
        public BitisOlayi() : base(OlayTuru.Bitis) { }

        public string Kazanan { get; internal set; }
    }
}
