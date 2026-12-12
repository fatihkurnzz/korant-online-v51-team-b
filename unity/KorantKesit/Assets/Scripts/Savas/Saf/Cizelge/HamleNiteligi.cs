namespace Korant.Savas
{
    /// <summary>Hamlenin olaydan çıkarılan nitelikleri (sunum seçimi için; kural değil, yalnız görünüş).</summary>
    public readonly struct HamleNiteligi
    {
        public HamleNiteligi(bool dusmanaZarar, bool tekDusmanHedef, int odakHedef)
        {
            DusmanaZarar = dusmanaZarar;
            TekDusmanHedef = tekDusmanHedef;
            OdakHedef = odakHedef;
        }

        /// <summary>Etkilerden en az biri karşı tarafa hasar/zararlı durum uyguluyor.</summary>
        public bool DusmanaZarar { get; }

        /// <summary>Seçilen hedef (target) karşı taraftan tek birim.</summary>
        public bool TekDusmanHedef { get; }

        /// <summary>Saldıranın döneceği/atılacağı birim (0: yok).</summary>
        public int OdakHedef { get; }
    }
}
