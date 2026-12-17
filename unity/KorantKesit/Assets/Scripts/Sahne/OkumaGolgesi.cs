using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    // Normal görünümde eski gölge. Yüksek kontrastta karakterin dört yanını siyah çiz.
    public sealed class OkumaGolgesi : Shadow
    {
        Text etiket;
        int temel;
        bool kontrast;

        public void Kur(Text t,int punto,OkumaAyarlari ayar)
        {
            etiket=t;
            temel=punto;
            effectDistance=new Vector2(1,-2);
            Uygula(ayar);
        }

        public void Uygula(OkumaAyarlari ayar)
        {
            if(!etiket) return;
            kontrast=ayar.YuksekKontrast;
            int punto=ayar.Punto(temel);
            etiket.fontSize=punto;
            etiket.resizeTextMaxSize=punto;
            etiket.SetVerticesDirty();
        }

        public override void ModifyMesh(VertexHelper vh)
        {
            if(!IsActive() || vh.currentVertCount==0) return;
            if(!kontrast) { base.ModifyMesh(vh); return; }

            // Renk kaynağını değiştirme. Tercih kapanınca tema ve durum renkleri geri gelir.
            using(var havuz=UnityEngine.Pool.ListPool<UIVertex>.Get(out var noktalar))
            {
                vh.GetUIVertexStream(noktalar);
                int adet=noktalar.Count;
                for(int i=0;i<adet;i++)
                {
                    var v=noktalar[i];
                    var c=v.color;
                    c.r=OkumaAyarlari.Parlat(c.r);
                    c.g=OkumaAyarlari.Parlat(c.g);
                    c.b=OkumaAyarlari.Parlat(c.b);
                    v.color=c;
                    noktalar[i]=v;
                }
                // Uzun metinlerde Unity UI tepe noktası sınırını aşma.
                int kopya=OkumaAyarlari.GolgeSayisi(adet);
                for(int i=0;i<kopya;i++)
                    ApplyShadowZeroAlloc(noktalar,new Color32(0,0,0,255),i*adet,(i+1)*adet,
                        (i&1)==0?2:-2,(i&2)==0?-2:2);
                vh.Clear();
                vh.AddUIVertexTriangleStream(noktalar);
            }
        }
    }
}
