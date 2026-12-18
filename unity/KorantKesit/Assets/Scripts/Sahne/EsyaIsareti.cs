using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    // Tek ağ üzerinde derece çizgileri ve seçili hücre köşeleri. Dokunmayı hücre alır.
    [RequireComponent(typeof(CanvasRenderer))]
    public sealed class EsyaIsareti : MaskableGraphic
    {
        int adet,yan;
        bool secili,bagli,set;

        public void Goster(int cizgi,bool sec,bool kilit=false,bool setParcasi=false,int yanAdet=0)
        {
            yanAdet=Mathf.Clamp(yanAdet,0,3);
            if(adet==cizgi && secili==sec && kilit==bagli && setParcasi==set && yanAdet==yan) return;
            bagli=kilit;
            set=setParcasi;
            yan=yanAdet;
            adet=cizgi;
            secili=sec;
            SetVerticesDirty();
        }

        protected override void OnPopulateMesh(VertexHelper vh)
        {
            vh.Clear();
            if(adet==0 && !secili && !bagli && !set && yan==0) return;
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
            // Derece ve seçim köşelerine girmeden aynı ağda çiz. Alt şerit yazıya ayrılır.
            if(bagli)
            {
                Ciz(16,1,10,11,Color.black);
                Ciz(18,2,6,5,Color.white);
                Ciz(20,4,2,2,Color.black);
                Ciz(17,6,8,5,Color.white);
                Ciz(20,7,2,3,Color.black);
            }
            if(set)
            {
                Ciz(1,13,9,13,Color.black);
                Ciz(2,14,7,2,Color.white);
                Ciz(2,16,2,3,Color.white);
                Ciz(2,19,7,2,Color.white);
                Ciz(7,21,2,2,Color.white);
                Ciz(2,23,7,2,Color.white);
            }
            if(yan>0)
            {
                Ciz(34,14,5,yan*4+1,Color.black);
                for(int i=0;i<yan;i++) Ciz(35,15+i*4,3,3,Color.white);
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
