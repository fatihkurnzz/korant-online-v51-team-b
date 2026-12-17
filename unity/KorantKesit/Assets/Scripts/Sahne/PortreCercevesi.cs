using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    // Portreye göre ölçeklenen pahlar ve dört taş. Doku veya ayrı malzeme üretmez.
    [RequireComponent(typeof(CanvasRenderer))]
    public sealed class PortreCercevesi : MaskableGraphic
    {
        string kod;
        public void Goster(string secim)
        {
            if(kod==secim) return;
            kod=secim;
            SetVerticesDirty();
        }

        protected override void OnPopulateMesh(VertexHelper vh)
        {
            vh.Clear();
            var palet=ProfilPortresi.Renk(kod);
            if(palet.isik==0) return;
            var r=GetPixelAdjustedRect();
            float yari=Mathf.Min(r.width,r.height)*.5f;
            if(yari<=0) return;
            void Kose(float x,float y,int renk)
            {
                var c=new Color32((byte)(renk>>16),(byte)(renk>>8),(byte)renk,255);
                vh.AddVert(new Vector3(r.center.x+x*yari,r.center.y+y*yari,0),c,Vector2.zero);
            }
            void Halka(float boy,int ust,int alt)
            {
                int i=vh.currentVertCount;
                Kose(-boy,boy,ust); Kose(boy,boy,ust);
                Kose(boy,-boy,alt); Kose(-boy,-boy,alt);
                if(i==0) return;
                for(int j=0;j<4;j++)
                {
                    int a=i+j,b=i+(j+1)%4;
                    vh.AddTriangle(a-4,b-4,a);
                    vh.AddTriangle(b-4,b,a);
                }
            }
            Halka(.96f,0x180f0b,0x0c0705);
            Halka(.93f,palet.isik,palet.metal);
            Halka(.89f,palet.metal,palet.golge);
            Halka(.84f,palet.golge,palet.metal);
            Halka(.82f,palet.isik,palet.isik);
            Halka(.80f,0x211713,0x211713);
            void Tas(float x,float y)
            {
                int i=vh.currentVertCount;
                Kose(x,y+.105f,palet.isik); Kose(x+.105f,y,palet.metal);
                Kose(x,y-.105f,palet.golge); Kose(x-.105f,y,palet.metal);
                Kose(x-.016f,y+.024f,palet.tas);
                for(int j=0;j<4;j++) vh.AddTriangle(i+j,i+(j+1)%4,i+4);
            }
            Tas(0,.89f); Tas(0,-.89f); Tas(.89f,0); Tas(-.89f,0);
        }
    }
}
