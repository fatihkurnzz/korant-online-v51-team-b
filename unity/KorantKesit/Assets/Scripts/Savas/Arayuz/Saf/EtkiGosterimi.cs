using System;
using System.Collections.Generic;
using System.Text;

namespace Korant.Savas.Arayuz
{
    // Jetondaki 88×22 çubuğun altında bir satır. Durumlar motor sırasını korur.
    public sealed class EtkiSeridi
    {
        public const int Kapasite=5, Kenar=16, Aralik=2, CubukBoyu=22;
        readonly string[] _kodlar=new string[Kapasite];
        public int Adet { get; private set; }
        public int Simge => Adet>Kapasite ? Kapasite-1 : Adet;
        public int Fazla => Adet-Simge;
        public int Boy => CubukBoyu+(Adet>0 ? Kenar+Aralik : 0);
        public string Kod(int i) => _kodlar[i];
        public float Sol(int i) => (88-(Math.Min(Adet,Kapasite)*(Kenar+Aralik)-Aralik))*.5f+i*(Kenar+Aralik);

        public bool Guncelle(IReadOnlyList<string> kodlar)
        {
            int adet=kodlar?.Count??0;
            bool degisti=adet!=Adet;
            Adet=adet;
            for(int i=0;i<Kapasite;i++)
            {
                string kod=i<Simge ? kodlar[i] : null;
                if(_kodlar[i]==kod) continue;
                _kodlar[i]=kod;
                degisti=true;
            }
            return degisti;
        }
    }

    // Yalnız açıklama açıkken okunur. Motorun ilerideki durumuna veya gizli birime bakmaz.
    public sealed class EtkiSayfalari
    {
        const int Satir=4;
        readonly List<(HudBirimi birim,int ilk)> _sayfalar=new List<(HudBirimi,int)>();
        public int Adet => _sayfalar.Count;
        public int No { get; private set; }
        public string Tus => No==0 ? "Etkiler" : No==Adet ? "Beceri" : "Sonraki";
        public void Temizle() { _sayfalar.Clear(); No=0; }
        public void Ilerle() => No=No>=Adet ? 0 : No+1;

        void Ekle(HudBirimi b)
        {
            if(b==null || b.Olu) return;
            for(int i=0;i<b.Durumlar.Count;i+=Satir) _sayfalar.Add((b,i));
        }

        public void Yenile(SavasHudModeli model,int hedef)
        {
            var onceki=No>0 ? _sayfalar[No-1] : default;
            Temizle();
            Ekle(model.Oyuncu);
            if(hedef!=model.OyuncuId) Ekle(model.Birim(hedef));
            foreach(var b in model.Birimler)
                if(b.Id!=model.OyuncuId && b.Id!=hedef) Ekle(b);
            // Eski sayfanın birimi veya etki grubu kaybolduysa beceriye dön.
            if(onceki.birim!=null) No=_sayfalar.IndexOf(onceki)+1;
        }

        public (string baslik,string metin) Oku(KurulumMetaIcerigi meta)
        {
            var (b,ilk)=_sayfalar[No-1];
            var satirlar=new StringBuilder();
            for(int i=ilk;i<Math.Min(ilk+Satir,b.Durumlar.Count);i++)
            {
                if(i>ilk) satirlar.Append('\n');
                string kod=b.Durumlar[i];
                if(meta!=null && meta.Durum(kod,out var ad,out bool iyi))
                    satirlar.Append(iyi ? "Yararlı · " : "Zararlı · ").Append(ad);
                else satirlar.Append(string.IsNullOrWhiteSpace(kod) ? "Bilinmeyen etki" : kod);
            }
            string taraf=b.Dost ? "Dost" : "Rakip";
            return ($"{No}/{Adet} · {taraf} · {b.Ad}",satirlar.ToString());
        }
    }
}
