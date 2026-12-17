namespace Korant.Motor
{
    // Yalnız bildirim zamanını tutar. Süre ve teslim yetkisi online.tick / online.claim içindedir.
    public sealed class OyunSuresi
    {
        public const string Komut = "{\"type\":\"online.tick\"}";
        int karakter;
        long son;
        bool durdu,donus;
        public bool Durdu => durdu;

        public void Duraklat(bool duraklat)
        {
            if(durdu && !duraklat) donus=true;
            durdu=duraklat;
        }

        public void Ayril()
        {
            karakter=0;
            son=0;
            donus=false;
        }

        public bool Gerekli(int oyuncu,long an,bool esik)
        {
            if(durdu || oyuncu<=0) return false;
            if(karakter!=oyuncu || an<son) return true;
            return an-son>=60000 || ((donus||esik) && an-son>=3000);
        }

        public void Bildirildi(int oyuncu,long an)
        {
            karakter=oyuncu;
            son=an;
            donus=false;
        }
    }
}
