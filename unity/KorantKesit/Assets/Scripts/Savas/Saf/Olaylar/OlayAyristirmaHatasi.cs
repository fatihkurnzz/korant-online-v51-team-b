using System;

namespace Korant.Savas
{
    /// <summary>Katı ayrıştırmada bilinmeyen olay/etki türü, bilinmeyen alan, eksik ya da yanlış tipte alan.</summary>
    public sealed class OlayAyristirmaHatasi : Exception
    {
        public OlayAyristirmaHatasi(string mesaj) : base(mesaj) { }
    }
}
