namespace Korant.Savas
{
    /// <summary>battle.js advance() olayının tipli karşılığı. Oynatıcı bunları yalnız okur; motor sonucunu değiştirmez.</summary>
    public abstract class SavasOlayi
    {
        protected SavasOlayi(OlayTuru tur) { Tur = tur; }

        public OlayTuru Tur { get; }

        /// <summary>Olayın geldiği advance() çağrısının sırası (0 = ilk, seçimsiz çağrı).</summary>
        public int AdimNo { get; internal set; }

        /// <summary>Adım içindeki sırası (0'dan).</summary>
        public int Sira { get; internal set; }
    }
}
