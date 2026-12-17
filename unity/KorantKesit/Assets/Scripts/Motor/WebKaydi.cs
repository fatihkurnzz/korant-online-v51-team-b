using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using System.Threading.Tasks;

namespace Korant.Motor
{
    public enum AktarimSonucu { Aktarildi, AyniKayit, Dolu }

    /// <summary>Oyuncunun seçtiği tek yerel web dışa aktarımının doğrulanmış kopyası.</summary>
    public sealed class WebKaydi
    {
        public const int BoyutSiniri=YerelDepo.Sinir;
        static readonly UTF8Encoding Utf8=new UTF8Encoding(false,true);
        public int Surum { get; }
        public int KarakterSayisi { get; }
        internal string Json { get; }

        internal WebKaydi(int surum,int adet,string json)
        {
            if(Utf8.GetByteCount(json)>YerelDepo.Sinir)
                throw new InvalidDataException("Dünya yerel kayıt sınırını aşıyor.");
            Surum=surum;
            KarakterSayisi=adet;
            Json=json;
        }

        // Akışın sahibi çağırandır. Doğrulama boyunca açık tutar. Canlı dünya ve disk değişmez.
        public static Task<WebKaydi> Hazirla(Stream kaynak,IReadOnlyDictionary<string,string> moduller,long zaman)
        {
            if(kaynak==null) throw new ArgumentNullException(nameof(kaynak));
            return Task.Run(()=>
            {
                using var bellek=new MemoryStream();
                var parca=new byte[16384];
                int n;
                while((n=kaynak.Read(parca,0,parca.Length))>0)
                {
                    if(bellek.Length+n>YerelDepo.Sinir) throw new InvalidDataException("Oyun kaydı çok büyük.");
                    bellek.Write(parca,0,n);
                }
                var veri=bellek.GetBuffer();
                int atla=bellek.Length>=3 && veri[0]==0xef && veri[1]==0xbb && veri[2]==0xbf ? 3 : 0;
                string metin;
                try { metin=Utf8.GetString(veri,atla,(int)bellek.Length-atla); }
                catch(DecoderFallbackException) { throw new InvalidDataException("UTF-8 oyun kaydı gerekli."); }
                if(string.IsNullOrWhiteSpace(metin)) throw new InvalidDataException("Kayıt boş.");
                var deneme=DunyaMotoru.Olustur(moduller);
                var aday=deneme.WebDogrula(metin,zaman);
                deneme.DepoYukle(aday.Json);
                if(deneme.DepoJson()!=aday.Json) throw new InvalidDataException("Dünya yeniden açılamadı.");
                return aday;
            });
        }
    }
}
