using UnityEngine;
using Korant.Savas;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        // Efektler fonun kendi UV alanında. Kaydırma, kırpma veya ekran
        // oranı değiştiğinde ayrıca levha ve hedef hesabı yapılmaz.
        Material kentMalzeme;
        bool kentArandi;
        float kentAn, kentSonraki;
        static readonly int KentAyarId=Shader.PropertyToID("_Kent");

        internal static float GeceOrani(long ms)
        {
            // Şehir ambiyansıyla aynı yerel saat. Akşam ve şafak kademeli.
            float saat=(ms/1000L+10800L)%86400L/3600f;
            if(saat<4.5f || saat>=18.5f)return 1f;
            return Mathf.SmoothStep(0,1,Mathf.Max(5.5f-saat,saat-17.5f));
        }

        void KentIsigi()
        {
            if(!fon)return;
            if(!harita || !harita.activeInHierarchy || rota==null || rota.Yer!=0 ||
               halk<0 || halk>1 || ortam==null || fon.texture!=sehir[halk])
            {
                if(kentMalzeme && fon.material==kentMalzeme)fon.material=null;
                return;
            }
            if(!kentArandi)
            {
                kentArandi=true;
                var shader=Resources.Load<Shader>("KorantKent");
                if(shader && shader.isSupported)
                    kentMalzeme=new Material(shader){hideFlags=HideFlags.HideAndDontSave};
            }
            if(!kentMalzeme)return;
            bool yeni=fon.material!=kentMalzeme;
            if(yeni)fon.material=kentMalzeme;
            bool az=erisim!=null && erisim.HareketAz;
            bool dusuk=KaliteYonetici.Kademe==KaliteKademesi.Dusuk;
            if(!az)kentAn+=Mathf.Min(Time.unscaledDeltaTime,.1f);
            if(!yeni && Time.unscaledTime<kentSonraki)return;
            kentSonraki=Time.unscaledTime+(dusuk?1f/12f:1f/30f);
            float parlak=erisim==null?1f:erisim.Parlaklik(1f);
            if(erisim!=null && !erisim.IsimaAcik)parlak=0f;
            kentMalzeme.SetVector(KentAyarId,new Vector4(halk,kentAn,GeceOrani(Simdi),parlak));
        }
    }
}
