using System;

namespace Korant.Motor
{
    // char.create ile char.list aynı alanları kullanır. Düzenlemeler yalnız yeni
    // karakter taslağına uygulanır. Bir kartı görüntülemek kaydını normalleştirmez.
    [Serializable]
    public sealed class KarakterGorunusu
    {
        public string name, race, cls, gender, hairColor, eyeColor, skin;
        public int face, hair, beard, body;
        public float height;
        public KarakterGorunusu Kopya() => (KarakterGorunusu)MemberwiseClone();
        public int GorunenSac => cls=="rogue" && gender=="m" ? 0 : hair;
        public int GorunenSakal => gender=="m" ? beard : 0;
    }

    [Serializable]
    public sealed class GorunusSecenekleri
    {
        public KarakterGorunusu ilk;
        public DonanimParcasi[] baslangic;
        public int[] hair, beard;
        public string[] hairColor, eyeColor, skin;
        public string[] sacAdi, sakalAdi, sacRengi, gozRengi, tenRengi;

        public KarakterGorunusu Taslak(KarakterGorunusu onceki=null)
        {
            var yeni=ilk.Kopya();
            if(onceki==null) return yeni;
            if(onceki.race==ilk.race && onceki.gender==ilk.gender &&
                Array.IndexOf(hair,onceki.hair)>=0) yeni.hair=onceki.hair;
            if(ilk.gender=="f") yeni.beard=0;
            else if(Array.IndexOf(beard,onceki.beard)>=0) yeni.beard=onceki.beard;
            if(Array.IndexOf(hairColor,onceki.hairColor)>=0) yeni.hairColor=onceki.hairColor;
            if(Array.IndexOf(eyeColor,onceki.eyeColor)>=0) yeni.eyeColor=onceki.eyeColor;
            if(Array.IndexOf(skin,onceki.skin)>=0) yeni.skin=onceki.skin;
            return yeni;
        }

        // Eski kartta eksik alanlar ve büyük harfli renk kodları olabilir.
        // Yalnız çizime giden kopyayı tamamla, kayıtlı yüz ve beden alanlarına dokunma.
        public KarakterGorunusu KartResmi(KarakterGorunusu kayit)
        {
            if(kayit==null) return ilk.Kopya();
            var g=kayit.Kopya();
            g.race=ilk.race;
            g.gender=ilk.gender;
            g.cls=ilk.cls;
            g.skin=g.skin?.ToLowerInvariant();
            g.hairColor=g.hairColor?.ToLowerInvariant();
            g.eyeColor=g.eyeColor?.ToLowerInvariant();
            return Taslak(g);
        }

        public static T Cevir<T>(T[] liste,T deger,int yon)
        {
            int i=Array.IndexOf(liste,deger);
            if(i<0) throw new InvalidOperationException("Görünüş seçeneği bulunamadı.");
            return liste[(i+yon+liste.Length)%liste.Length];
        }
    }

    [Serializable]
    public sealed class GorunusKatalogu
    {
        public GorunusSecenekleri[] secimler;
        public GorunusSecenekleri Bul(string halk,string sinif,string cins)
        {
            foreach(var s in secimler)
                if(s.ilk.race==halk && s.ilk.cls==sinif && s.ilk.gender==cins) return s;
            throw new InvalidOperationException("Karakter görünüşü tanımsız.");
        }
    }
}
