namespace Korant.Motor
{
    // Sınırı web motoru belirler. Son saniyede gösterge erken sıfırlanmaz.
    public static class DonemSaati
    {
        public static bool Doldu(long son,long an) => son>0 && an>=son;
        public static long Saniye(long son,long an) => son<=an?0:(son-an+999)/1000;

        // realm.clockOf ile aynı UTC+3 dakika, cihazın yerel saat diliminden bağımsız.
        public static string OyunSaati(long an)
        {
            long dakika=an/60000+180;
            return $"{dakika/60%24:00}:{dakika%60:00}";
        }

        public static string Kalan(long sn)
        {
            long gun=sn/86400;
            string saat=$"{sn/3600%24:00}:{sn/60%60:00}:{sn%60:00}";
            return gun>0?gun+" gün "+saat:saat;
        }
    }
}
