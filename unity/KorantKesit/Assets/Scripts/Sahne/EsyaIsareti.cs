using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    // Tek ağ üzerinde derece çizgileri ve seçili hücre köşeleri. Dokunmayı hücre alır.
    [RequireComponent(typeof(CanvasRenderer))]
    public sealed class EsyaIsareti : MaskableGraphic
    {
        int adet;
        bool secili;

        public void Goster(int cizgi,bool sec)
        {
            if(adet==cizgi && secili==sec) return;
            adet=cizgi;
            secili=sec;
            SetVerticesDirty();
        }

        protected override void OnPopulateMesh(VertexHelper vh)
        {
            vh.Clear();
            if(adet==0 && !secili) return;
            var r=rectTransform.rect;
            float u=Mathf.Min(r.width,r.height)/40f;
            void Ciz(float x,float y,float w,float h,Color32 renk)
            {
                int n=vh.currentVertCount;
                float a=r.xMin+x*u,b=r.yMax-y*u;
                vh.AddVert(new Vector3(a,b),renk,Vector2.zero);
                vh.AddVert(new Vector3(a+w*u,b),renk,Vector2.zero);
                vh.AddVert(new Vector3(a+w*u,b-h*u),renk,Vector2.zero);
                vh.AddVert(new Vector3(a,b-h*u),renk,Vector2.zero);
                vh.AddTriangle(n,n+1,n+2);
                vh.AddTriangle(n,n+2,n+3);
            }
            if(adet>0)
            {
                Ciz(2,2,2+4*adet,9,Color.black);
                for(int i=0;i<adet;i++) Ciz(4+i*4,4,2,5,Color.white);
            }
            if(secili)
            {
                Ciz(27,0,13,5,Color.black);
                Ciz(35,0,5,13,Color.black);
                Ciz(28,1,11,3,Color.white);
                Ciz(36,1,3,11,Color.white);
                Ciz(0,27,5,13,Color.black);
                Ciz(0,35,13,5,Color.black);
                Ciz(1,28,3,11,Color.white);
                Ciz(1,36,11,3,Color.white);
            }
        }
    }
}
