using System;
using System.Globalization;

namespace Korant.Motor
{
    [Serializable]
    public sealed class EtkinlikTakvimi
    {
        public long baskin,hisar,sezon;

        public EtkinlikHatirlatma Sec(long an,Func<string,string> oku) =>
            Olustur("baskin","Dünya Baskını","baskin",baskin,an,oku) ??
            Olustur("hisar","Hisar Kuşatması","hisar",hisar,an,oku) ??
            Olustur("sezon","Meydan sezonu","arena",sezon,an,oku);

        static EtkinlikHatirlatma Olustur(string tur,string ad,string hedef,long zaman,long an,Func<string,string> oku)
        {
            if(an<0 || zaman<=an) return null;
            const long dk=60000;
            long kalan=zaman-an;
            int esik=kalan>50*dk && kalan<=60*dk?60:kalan>3*dk && kalan<=5*dk?5:0;
            if(esik==0) return null;
            // Son tarih her etkinlik ve eşik için aynı cihaz anahtarını kullanır.
            string anahtar="korant.hatirlat."+tur+"."+esik;
            if(long.TryParse(oku(anahtar),NumberStyles.None,CultureInfo.InvariantCulture,out long son) && son>=zaman)
                return null;
            long dakika=(kalan+dk-1)/dk;
            string aciklama=tur=="sezon"?"Bitime "+dakika+" dk":dakika+" dk sonra";
            return new EtkinlikHatirlatma(hedef,ad+"\n"+aciklama,anahtar,zaman);
        }
    }

    public sealed class EtkinlikHatirlatma
    {
        public readonly string Hedef,Metin;
        readonly string anahtar,deger;
        internal EtkinlikHatirlatma(string hedef,string metin,string anahtar,long zaman)
        {
            Hedef=hedef;
            Metin=metin;
            this.anahtar=anahtar;
            deger=zaman.ToString(CultureInfo.InvariantCulture);
        }

        public void Gosterildi(Action<string,string> yaz)=>yaz(anahtar,deger);
    }
}
