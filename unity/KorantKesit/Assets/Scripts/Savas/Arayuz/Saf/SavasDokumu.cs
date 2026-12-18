using System;

namespace Korant.Savas.Arayuz
{
    // Her sekme kendi yerini korur. Kapalı dökümde düğmeler sonuç paneline aittir.
    [Serializable]
    public sealed class SavasDokumu
    {
        public string[] birimler, turlar;
        const int Satir=8;
        int _birim, _tur;
        public bool Acik { get; private set; }
        public bool Tur { get; private set; }
        public bool Var => birimler!=null && birimler.Length>0;
        public bool TurVar => turlar!=null && turlar.Length>0;
        string[] Liste => Tur?turlar:birimler;
        int No => Tur?_tur:_birim;
        int Adet => (Liste.Length+Satir-1)/Satir;
        public string Baslik => "Savaş dökümü  ·  "+(Tur?"Tur kaydı":"Birimler")+"  ·  "+(No+1)+" / "+Adet;
        public string Metin => string.Join("\n",Liste,No*Satir,Math.Min(Satir,Liste.Length-No*Satir));

        public bool Etkin(int no) => no switch {
            0=>No>0, 1=>No+1<Adet, 2=>TurVar, 3 or -1=>true, _=>false
        };

        public bool Sec(int no)
        {
            if(!Acik)
            {
                if(no!=2 || !Var) return false;
                Acik=true;
            }
            else if(Etkin(no))
            {
                if(no==3 || no==-1) Acik=false;
                else if(no==2) Tur=!Tur;
                else if(Tur) _tur+=no==1?1:-1;
                else _birim+=no==1?1:-1;
            }
            return true;
        }
    }
}
