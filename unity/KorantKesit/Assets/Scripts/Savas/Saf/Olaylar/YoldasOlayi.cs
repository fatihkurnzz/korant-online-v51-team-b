namespace Korant.Savas
{
    /// <summary>{ t:'pet', u, pet, name, tag, kind, fx[] } — fx biçimi 'skill' ile aynı.</summary>
    public sealed class YoldasOlayi : HamleOlayi
    {
        public YoldasOlayi() : base(OlayTuru.Yoldas) { }

        /// <summary>ahir.js COMPANIONS kimliği.</summary>
        public string YoldasId { get; internal set; }

        public string Ad { get; internal set; }
        public string Etiket { get; internal set; }

        /// <summary>shield | strike | rally | bleed | shake</summary>
        public string Cesit { get; internal set; }
    }
}
