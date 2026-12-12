namespace Korant.Savas
{
    /// <summary>Zemin düzleminde konum ve Y ekseni yönü (derece; 0 = +Z, 90 = +X).</summary>
    public readonly struct DizilimKonumu
    {
        public DizilimKonumu(float x, float z, float yon)
        {
            X = x;
            Z = z;
            Yon = yon;
        }

        public float X { get; }
        public float Z { get; }
        public float Yon { get; }
    }
}
