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

        internal void Gard(BirimGorunumu birim,float t,Transform kilic,Transform siper,Transform ikinci)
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
            float kes=(kilic || ikinci) && saldiri ? Mathf.SmoothStep(0f,1f,Mathf.InverseLerp(an-.15f,an+.16f,t)) : 0;
            float takip=(kilic || ikinci) && saldiri ? Yay(t,an+.14f,.16f) : 0;
            bool soldan=ikinci && (!kilic || ad==AnimasyonAdi.Saldiri2);
            Kol(sag,1,soldan?0:ileri,soldan?ileri:geri,hareket,yukseklik+(kilic ? .098f : 0),kilic,soldan?0:takip);
            Kol(sol,-1,soldan?ileri:0f,soldan?geri:ileri,-hareket,yukseklik,siper,soldan?takip:0);
            if(kilic)
            {
                Vector3 durus=new Vector3(.26f,.84f,.53f);
                Vector3 hazir=new Vector3(.58f,.79f,-.16f);
                Vector3 yay=new Vector3(.83f-1.48f*kes,-.095f,1f);
                var yon=soldan ? durus : Vector3.Slerp(Vector3.Slerp(durus,hazir,geri),yay,Mathf.Max(ileri,takip));
                sag.rotation=Quaternion.FromToRotation(kilic.up,govde.TransformDirection(yon))*sag.rotation;
            }
            if(ikinci)
            {
                var gard=new Vector3(-.42f,.68f,.57f);
                var yukle=Vector3.Slerp(gard,new Vector3(-.64f,.74f,-.10f),geri);
                var savur=new Vector3(-.83f+1.48f*kes,-.095f,1f);
                var yon=soldan?Vector3.Slerp(yukle,savur,Mathf.Max(ileri,takip)):gard;
                sol.rotation=Quaternion.FromToRotation(ikinci.up,govde.TransformDirection(yon))*sol.rotation;
            }
            if(siper)
            {
                var dis=govde.TransformDirection(new Vector3(-.49f-ileri*.37f,.04f,1));
                siper.rotation=Quaternion.LookRotation(dis,govde.up);
            }
        }

        // Hazır klipteki iki elli sap kavrayışını yalnız boş beklemede çöz.
        // Ölçü modeller arasında değiştiği için omuz ve bilekten hesaplanır.
        internal void BosElBekleme(Transform kok)
        {
            var yan=Vector3.ProjectOnPlane(sag.parent.parent.position-sol.parent.parent.position,kok.up).normalized;
            BosKol(sag,yan,kok,.46f,.185f);
            BosKol(sol,-yan,kok,.61f,.11f);
        }

        static void BosKol(Transform el,Vector3 dis,Transform kok,float uzanma,float inis)
        {
            var alt=el.parent;
            var omuz=alt.parent.position;
            float l1=Vector3.Distance(omuz,alt.position),l2=Vector3.Distance(alt.position,el.position);
            float boy=l1+l2;
            var hedef=omuz+boy*(kok.forward*uzanma-kok.up*inis+dis*.038f);
            Coz(el,hedef,dis*.5f-kok.up-kok.forward*.21f,l1,l2,boy*.006f);
        }

        void Kol(Transform el, int taraf,float ileri,float geri,float adim,float y,Transform parca,float takip)
        {
            var alt=el.parent;
            var ust=alt.parent;
            var omuz=ust.position;
            float metre=govde.lossyScale.y;
            float l1=Vector3.Distance(omuz,alt.position),l2=Vector3.Distance(alt.position,el.position);
            Vector3 yerel=govde.InverseTransformPoint(omuz);
            Vector3 normal=yerel+new Vector3(-.015f*taraf,-.088f+.046f*adim,.32f+.046f*adim+(taraf<0?.09f:0f));
            normal+=new Vector3(.057f*taraf,-.107f,-.13f)*geri;
            if(parca && taraf<0)
                normal=yerel+new Vector3(-.111f-.105f*geri,-.246f,.386f-.21f*geri);
            if(parca && taraf>0)
                normal+=new Vector3(.058f,-.145f+.19f*geri,-.04f);
            Vector3 son=Vector3.Lerp(normal,new Vector3(.023f,y,.812f),ileri);
            son=Vector3.Lerp(son,new Vector3(-.053f,y-.078f,.484f),takip*.46f);
            var hedef=govde.TransformPoint(son);
            Coz(el,hedef,govde.TransformDirection(new Vector3(.66f*taraf,-1f,-.24f)),l1,l2,.003f*metre);
        }

        static void Coz(Transform el,Vector3 hedef,Vector3 dis,float l1,float l2,float pay)
        {
            var alt=el.parent;
            var ust=alt.parent;
            var omuz=ust.position;
            Vector3 yon=(hedef-omuz).normalized;
            float d=Mathf.Clamp((hedef-omuz).magnitude,Mathf.Abs(l1-l2)+pay,l1+l2-pay);
            float x=(l1*l1+d*d-l2*l2)/(2f*d);
            Vector3 dirsek=omuz+yon*x+Vector3.ProjectOnPlane(dis,yon).normalized*Mathf.Sqrt(Mathf.Max(0f,l1*l1-x*x));
            ust.rotation=Quaternion.FromToRotation(alt.position-omuz,dirsek-omuz)*ust.rotation;
            alt.rotation=Quaternion.FromToRotation(el.position-alt.position,omuz+yon*d-alt.position)*alt.rotation;
            el.rotation=Quaternion.FromToRotation(el.up,el.position-alt.position)*el.rotation;
        }
    }
}
