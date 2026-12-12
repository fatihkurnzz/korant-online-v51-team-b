namespace Korant.Arayuz
{
    /// <summary>Ekran açılış/kapanış geçişi.</summary>
    public enum GecisTuru
    {
        /// <summary>Anında (web pencere/modal kapanışı böyledir).</summary>
        Yok,
        /// <summary>Saydamlık.</summary>
        Solma,
        /// <summary>Saydamlık + ölçek (web modal açılışı p33-acil: opacity 0→1, scale .97→1, 200 ms, cubic-bezier(.2,.8,.2,1)).</summary>
        SolmaOlcek,
        /// <summary>Saydamlık + alttan kayma.</summary>
        SolmaKayma,
    }
}
