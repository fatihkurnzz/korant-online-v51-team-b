using UnityEngine;

namespace Korant.Savas
{
    // İki elli kliplerin ayak ve gövde hareketini korur. Silah yokken kollar
    // hayali bir sapı izlemez. Dirsek düzlemi bedene göre dışarı ve aşağıdadır.
    internal sealed class KragmirKollari
    {
        readonly Transform govde,sag,sol;
        internal KragmirKollari(Transform model,Transform sagEl,Transform solEl)
        {
            govde=model;
            sag=sagEl;
            sol=solEl;
        }

        static float Yay(float t,float orta,float yari)
        {
            float x=Mathf.Clamp01(1f-Mathf.Abs(t-orta)/yari);
            return x*x*(3f-2f*x);
        }

        internal void Gard(BirimGorunumu birim, float t)
        {
            var ad=birim.SimdikiAnimasyon;
            if(ad==AnimasyonAdi.Olum || ad==AnimasyonAdi.Dirilme)return;
            bool saldiri=ad==AnimasyonAdi.Saldiri1 || ad==AnimasyonAdi.Saldiri2;
            float an=birim.Zaman(ad).VurusAni;
            float ileri=saldiri?Yay(t,an,.245f):0f;
            float geri=saldiri?Yay(t,an-.235f,.19f):0f;
            float hareket=ad==AnimasyonAdi.Giris?Mathf.Sin(t*2f*Mathf.PI):0f;
            float yukseklik=birim.YakinHedef?
                Mathf.Clamp(birim.YakinHedef.Boy*.71f/govde.lossyScale.y,.85f,1.52f):1.25f;
            Kol(sag,1,ileri,geri,hareket,yukseklik);
            Kol(sol,-1,0f,ileri,-hareket,yukseklik);
        }

        void Kol(Transform el, int taraf,float ileri,float geri,float adim,float y)
        {
            var alt=el.parent;
            var ust=alt.parent;
            var omuz=ust.position;
            float metre=govde.lossyScale.y;
            float l1=Vector3.Distance(omuz,alt.position),l2=Vector3.Distance(alt.position,el.position);
            Vector3 yerel=govde.InverseTransformPoint(omuz);
            Vector3 normal=yerel+new Vector3(-.015f*taraf,-.088f+.046f*adim,.32f+.046f*adim+(taraf<0?.09f:0f));
            normal+=new Vector3(.057f*taraf,-.107f,-.13f)*geri;
            var hedef=govde.TransformPoint(Vector3.Lerp(normal,new Vector3(.02f,y,.812f),ileri));
            Vector3 yon=(hedef-omuz).normalized;
            float d=Mathf.Clamp((hedef-omuz).magnitude,Mathf.Abs(l1-l2)+.003f*metre,l1+l2-.003f*metre);
            float x=(l1*l1+d*d-l2*l2)/(2f*d);
            Vector3 dis=govde.TransformDirection(new Vector3(.66f*taraf,-1f,-.24f));
            Vector3 dirsek=omuz+yon*x+Vector3.ProjectOnPlane(dis,yon).normalized*Mathf.Sqrt(Mathf.Max(0f,l1*l1-x*x));
            ust.rotation=Quaternion.FromToRotation(alt.position-omuz,dirsek-omuz)*ust.rotation;
            alt.rotation=Quaternion.FromToRotation(el.position-alt.position,omuz+yon*d-alt.position)*alt.rotation;
            el.rotation=Quaternion.FromToRotation(el.up,el.position-alt.position)*el.rotation;
        }
    }
}
