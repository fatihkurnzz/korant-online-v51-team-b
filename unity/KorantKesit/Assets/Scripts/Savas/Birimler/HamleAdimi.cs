using UnityEngine;

namespace Korant.Savas
{
    // Yaklaşma ve geri çekilme boyunca bekleme klibine eklenir.
    // Konum, süre ve hasar çizelgesini değiştirmeden öndeki ayağa yük aktarır.
    internal sealed class HamleAdimi
    {
        sealed class Bacak
        {
            readonly Transform ust,diz,ayak;
            internal Transform Ayak => ayak;
            Quaternion ilkUst,ilkDiz,ilkAyak;
            internal Bacak(Transform u,Transform d,Transform a){ust=u;diz=d;ayak=a;}

            internal static Bacak Bul(Transform[] kemik,string taraf)
            {
                string ad=taraf+"Foot";
                foreach(var a in kemik)
                {
                    if(!a.name.EndsWith(ad,System.StringComparison.Ordinal))continue;
                    var d=a.parent;
                    var u=d?d.parent:null;
                    if(u && d.name.EndsWith(taraf+"Leg",System.StringComparison.Ordinal)
                         && u.name.EndsWith(taraf+"UpLeg",System.StringComparison.Ordinal))
                        return new Bacak(u,d,a);
                }
                return null;
            }

            internal void Coz(Vector3 ofset,Vector3 on,float egim)
            {
                ilkUst=ust.localRotation;
                ilkDiz=diz.localRotation;
                ilkAyak=ayak.localRotation;
                var taban=ayak.rotation;
                var a=ust.position;
                var b=diz.position;
                var c=ayak.position;
                var hedef=c+ofset;
                float l=(b-a).magnitude, r=(c-b).magnitude;
                if(l<.001f || r<.001f)return;
                var eksen=(hedef-a).normalized;
                float mesafe=Mathf.Clamp((hedef-a).magnitude,Mathf.Abs(l-r)+.0001f,l+r-.0001f);
                float x=(l*l-r*r+mesafe*mesafe)/(2*mesafe);
                float y=Mathf.Sqrt(Mathf.Max(0,l*l-x*x));
                var kutup=Vector3.ProjectOnPlane(b-a,(c-a).normalized);
                if(kutup.sqrMagnitude<l*l*.0025f || Vector3.Dot(kutup,on)<0)kutup=on;
                var dir=Vector3.ProjectOnPlane(kutup,eksen).normalized;
                ust.rotation=Quaternion.FromToRotation(b-a,eksen*x+dir*y)*ust.rotation;
                diz.rotation=Quaternion.FromToRotation(ayak.position-diz.position,a+eksen*mesafe-diz.position)*diz.rotation;
                ayak.rotation=Quaternion.AngleAxis(egim,Vector3.Cross(Vector3.up,on))*taban;
            }

            internal void GeriAl()
            {
                ust.localRotation=ilkUst;
                diz.localRotation=ilkDiz;
                ayak.localRotation=ilkAyak;
            }
        }

        readonly Transform model,bel;
        Quaternion ilkBel;
        readonly Bacak sol,sag;
        internal Transform SolAyak => sol.Ayak;
        internal Transform SagAyak => sag.Ayak;
        Vector3 ilk;
        bool uygulandi;
        HamleAdimi(Transform kok,Bacak l,Bacak r,Transform omurga){model=kok;sol=l;sag=r;bel=omurga;}

        internal static HamleAdimi Kur(Transform model)
        {
            var kemik=model.GetComponentsInChildren<Transform>(true);
            var l=Bacak.Bul(kemik,"Left");
            var r=Bacak.Bul(kemik,"Right");
            Transform omurga=null;
            foreach(var k in kemik)
                if(k.name=="Spine" || k.name.EndsWith(":Spine",System.StringComparison.Ordinal))
                {
                    omurga=k;
                    break;
                }
            // Özel iki elli balta iskeletinde kalçadan sonraki eklem Chest.
            if(!omurga)omurga=ModelKurucu.SonekleBul(model,"Chest");
            return l!=null && r!=null ? new HamleAdimi(model,l,r,omurga) : null;
        }

        internal void GeriAl()
        {
            if(!uygulandi)return;
            model.localPosition=ilk;
            if(bel)bel.localRotation=ilkBel;
            sol.GeriAl();
            sag.GeriAl();
            uygulandi=false;
        }

        internal void Uygula(Vector3 yol,Vector3 on,float boy,float t,bool geri)
        {
            yol.y=0;
            if(boy<=0 || yol.sqrMagnitude<.01f || t<=0 || t>=1)return;
            float olcek=Mathf.Min(1,yol.magnitude/boy)*boy;
            // İtiş, kısa uçuş ve yere basma. Dönüşte diğer ayak önde.
            float yay=Mathf.Sin(Mathf.PI*t);
            float adim=yay*yay*olcek;
            float itis=adim*Mathf.SmoothStep(0,1,(t-.11f)*2.9f);
            ilk=model.localPosition;
            model.position+=Vector3.up*(adim*.037f);
            var ileri=yol.normalized;
            // İki ayağın bekleme açıklığını koru. Arkadaki topuk havada yükselir.
            float agirlik=adim/boy;
            if(bel)
            {
                ilkBel=bel.localRotation;
                // Eğimi klibin bu karedeki yerel göğüs pozuna ekle. Bütün
                // iskeletin dünya dönüşünü tekrar kemiğe yazmak gerekmez.
                var eksen=Vector3.Cross(Vector3.up,ileri);
                if(bel.parent)eksen=bel.parent.InverseTransformDirection(eksen);
                bel.localRotation=(Quaternion.AngleAxis((geri?5f:12f)*agirlik,eksen)*ilkBel).normalized;
            }
            (geri?sag:sol).Coz(ileri*(adim*.075f)+Vector3.up*(adim*.127f-itis*.071f),on,(geri?16f:-5f)*agirlik);
            (geri?sol:sag).Coz(-ileri*(adim*.061f)+Vector3.up*(adim*.035f+itis*.086f),on,(geri?-6f:22f)*agirlik);
            uygulandi=true;
        }
    }
}
