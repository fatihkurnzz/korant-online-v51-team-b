namespace Korant.Savas
{
    /// <summary>Bir birimin canını motorun hesapladığı yeni değere taşıyan kayıt (dmg, guard, heal, revive, det, tık, bdw).</summary>
    public interface ICanDegistiren
    {
        int Birim { get; }

        /// <summary>Motorun yazdığı yeni can (hp).</summary>
        double Can { get; }

        /// <summary>killed bayrağı.</summary>
        bool Oldu { get; }
    }
}
