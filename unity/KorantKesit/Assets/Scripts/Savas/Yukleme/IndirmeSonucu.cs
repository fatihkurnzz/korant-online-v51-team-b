namespace Korant.Savas
{
    public sealed class IndirmeSonucu
    {
        public byte[] Bayt;
        public string Metin;
        public string Hata;
        public bool Tamam => Hata == null;
    }
}
