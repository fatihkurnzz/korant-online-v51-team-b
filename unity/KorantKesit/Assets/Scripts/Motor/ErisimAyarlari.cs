using System;

namespace Korant.Motor
{
    public enum ErisimSecimi { Hiz, Sure, Cubuk, Sarsinti, Takip, Yon }

    // Yalnız bu cihazdaki sunum tercihleri. Karakter değişince veya kayıt aktarılınca korunur.
    public sealed class ErisimAyarlari
    {
        public const int Adet=6;
        public const string HizAnahtari="dd_speed";
        const string Yavas="korant.erisim.yavas", Yon="korant.erisim.yon";
        const string Cubuk="korant.erisim.cubuk", Sarsinti="korant.erisim.sarsinti", Takip="korant.erisim.takip";
        public int YatayYon { get; private set; }
        public bool UzunSure { get; private set; }
        public bool BuyukCubuk { get; private set; }
        public bool Sarsilsin { get; private set; }
        public bool TakipEt { get; private set; }
        public bool YavasBasla { get; private set; }
        public float Hiz { get; private set; }
        public float CubukOrani => BuyukCubuk ? 1.35f : 1f;

        public ErisimAyarlari(Func<string,int,int> oku)
        {
            int yon=oku(Yon,0);
            YatayYon=yon==1 || yon==2 ? yon : 0;
            UzunSure=oku(YerelSavas.UzunSureAnahtari,0)==1;
            BuyukCubuk=oku(Cubuk,0)==1;
            Sarsilsin=oku(Sarsinti,1)!=0;
            TakipEt=oku(Takip,1)!=0;
            YavasBasla=oku(Yavas,0)==1;
            int hiz=oku(HizAnahtari,1);
            Hiz=hiz==2 || hiz==3 ? hiz : YavasBasla ? .7f : 1f;
        }

        public static string Ad(ErisimSecimi secim) => secim switch {
            ErisimSecimi.Hiz=>"Savaş hızı",
            ErisimSecimi.Sure=>"Canlı Meydan süresi",
            ErisimSecimi.Cubuk=>"Can ve sıra çubukları",
            ErisimSecimi.Sarsinti=>"Kamera sarsıntısı",
            ErisimSecimi.Takip=>"Kamera takibi",
            ErisimSecimi.Yon=>"Yatay yön",
            _=>throw new ArgumentOutOfRangeException(nameof(secim))
        };

        public string Deger(ErisimSecimi secim) => secim switch {
            ErisimSecimi.Hiz=>Hiz==.7f?"0,7×":((int)Hiz)+"×",
            ErisimSecimi.Sure=>UzunSure?"İki kat":"Normal",
            ErisimSecimi.Cubuk=>BuyukCubuk?"Büyük":"Normal",
            ErisimSecimi.Sarsinti=>Sarsilsin?"Açık":"Kapalı",
            ErisimSecimi.Takip=>TakipEt?"Açık":"Sabit",
            ErisimSecimi.Yon=>YatayYon==1?"Sol":YatayYon==2?"Sağ":"Otomatik",
            _=>throw new ArgumentOutOfRangeException(nameof(secim))
        };

        // Savaş içindeki eski 1 → 2 → 3 döngüsü yavaş açılış seçilmedikçe değişmez.
        public static float SonrakiHiz(float hiz,bool yavas) =>
            hiz==1f?2f:hiz==2f?3f:hiz==3f && yavas ? .7f : 1f;

        public void Degistir(ErisimSecimi secim)
        {
            switch(secim)
            {
                case ErisimSecimi.Hiz: Hiz=SonrakiHiz(Hiz,true); YavasBasla=Hiz==.7f; break;
                case ErisimSecimi.Sure: UzunSure=!UzunSure; break;
                case ErisimSecimi.Cubuk: BuyukCubuk=!BuyukCubuk; break;
                case ErisimSecimi.Sarsinti: Sarsilsin=!Sarsilsin; break;
                case ErisimSecimi.Takip: TakipEt=!TakipEt; break;
                case ErisimSecimi.Yon: YatayYon=(YatayYon+1)%3; break;
                default: throw new ArgumentOutOfRangeException(nameof(secim));
            }
        }

        public void Yaz(Action<string,int> yaz)
        {
            yaz(HizAnahtari,Hiz<1f?1:(int)Hiz);
            yaz(Yavas,YavasBasla?1:0);
            yaz(YerelSavas.UzunSureAnahtari,UzunSure?1:0);
            yaz(Cubuk,BuyukCubuk?1:0);
            yaz(Sarsinti,Sarsilsin?1:0);
            yaz(Takip,TakipEt?1:0);
            yaz(Yon,YatayYon);
        }
    }
}
