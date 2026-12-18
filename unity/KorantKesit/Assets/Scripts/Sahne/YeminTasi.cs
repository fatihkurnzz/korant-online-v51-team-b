using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    // İki halkın el izleri ve ortak mühür. Yeni doku ve malzeme gerektirmez.
    [RequireComponent(typeof(CanvasRenderer))]
    public sealed class YeminTasi : MaskableGraphic
    {
        bool ocak;
        float sure=-1;

        public void Goster(bool kragmir,float an)
        {
            if(ocak==kragmir && sure==an) return;
            ocak=kragmir;
            sure=an;
            SetVerticesDirty();
        }

        protected override void OnPopulateMesh(VertexHelper vh)
        {
            vh.Clear();
            var r=GetPixelAdjustedRect();
            float u=Mathf.Min(r.width,r.height)*.005f;
            if(u<=0 || sure<0) return;
            void Nokta(float x,float y,int renk,float a=1)
            {
                var c=new Color32((byte)(renk>>16),(byte)(renk>>8),(byte)renk,(byte)(255*a));
                vh.AddVert(new Vector3(r.center.x+x*u,r.center.y+y*u,0),c,Vector2.zero);
            }
            void Dort(bool ters=false)
            {
                int i=vh.currentVertCount-4;
                int a=ters?i+3:i+1,b=ters?i+1:i+3;
                vh.AddTriangle(i,a,i+2);
                vh.AddTriangle(i,i+2,b);
            }
            float muhur=Mathf.Clamp01(sure-1.1f);
            void Yuz(int yon,bool kirmizi)
            {
                int koyu=kirmizi?0x411b19:0x102442,acik=kirmizi?0xc2321e:0x3d6fb6;
                void Dilim(int x,int y,int k,int ust,int alt)
                {
                    Nokta(yon, y,ust); Nokta(x*yon,y-k,ust);
                    Nokta(x*yon,-y+k,alt); Nokta(yon,-y,alt);
                    Dort(yon<0);
                }
                Dilim(96,96,18,0xffdfa3,0x774423);
                Dilim(93,93,18,0x4b392c,0x171317);
                Dilim(88,88,18,acik,koyu);
                Dilim(84,84,18,koyu,0x120f18);
                // İkinci el 350 ms sonra belirir.
                float t=Mathf.Clamp01((sure-(yon<0?0:.35f))/.9f);
                if(t<=0) return;
                t=t*(2-t);
                float h=18*(1-t);
                int isik=kirmizi?0xff9065:0x82cfff;
                void Iz(float x,float y,int renk) => Nokta(yon*x,y-h,renk,t);
                void Parmak(int x,int y,int taban)
                {
                    Iz(x-5,y,isik); Iz(x+5,y,isik);
                    Iz(x+4,taban,acik); Iz(x-4,taban,acik);
                    Dort(yon<0);
                }
                Parmak(27,29,-7);
                Parmak(40,38,-6);
                Parmak(53,32,-8);
                Parmak(66,19,-12);
                Iz(10,-6,isik); Iz(19,-12,isik); Iz(36,-36,acik); Iz(27,-40,acik); Dort(yon<0);
                Iz(22,-10,isik); Iz(71,-14,isik); Iz(59,-46,acik); Iz(31,-46,acik); Dort(yon<0);
                Iz(31,-48,acik); Iz(59,-48,acik); Iz(55,-61,koyu); Iz(36,-61,koyu); Dort(yon<0);
            }
            Yuz(-1,ocak);
            Yuz(1,!ocak);
            void Baklava(float yaricap,float y,int ust,int alt)
            {
                Nokta(0,y+yaricap,ust,muhur); Nokta(yaricap,y,ust,muhur);
                Nokta(0,y-yaricap,alt,muhur); Nokta(-yaricap,y,alt,muhur); Dort();
            }
            Baklava(24,55,0xfff0bc,0xb7782e);
            Baklava(18,55,0x50321d,0x17121c);
            Baklava(11,55,0xfff9e1,0xffb543);
            Baklava(6,-71,0xffefbd,0xbb7836);
        }
    }
}
