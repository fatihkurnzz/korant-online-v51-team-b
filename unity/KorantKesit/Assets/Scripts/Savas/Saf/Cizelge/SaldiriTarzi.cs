namespace Korant.Savas
{
    /// <summary>Karakterin varsayılan beceri sunumu (KarakterTanimi'nde veri; beceri başına özel sunum gelene kadar).</summary>
    public enum SaldiriTarzi
    {
        /// <summary>Tek hedefe saldırıda hedefe atılır (savaşçı, suikastçı, yakın dövüş yaratıkları).</summary>
        YakinDovus = 0,
        /// <summary>Yerinden atış (yay, mızrak atma).</summary>
        Uzaktan = 1,
        /// <summary>Yerinden büyü (büyücü, şifacı, asa taşıyan yaratıklar).</summary>
        Buyu = 2,
    }
}
