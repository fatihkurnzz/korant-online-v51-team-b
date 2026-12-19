using UnityEngine;

namespace Korant.Savas
{
    // Askı köprücükte durur. Kolun kendi ekseninde dönmesi zırhı çevirmez.
    // El IK sonrasında yalnız dirseğin kalkışı ve dışa açılması izlenir.
    [DefaultExecutionOrder(320)]
    public sealed class OmuzPlakasi : MonoBehaviour
    {
        Transform kol,dirsek;
        Quaternion bag;
        Vector3 ilkYon;

        internal static void Bagla(Transform model,Transform sag,Transform sol)
        {
            foreach(var r in model.GetComponentsInChildren<SkinnedMeshRenderer>(true))
            {
                string n=r.name;
                if(!n.StartsWith("Omuz"))continue;
                bool solMu=n.EndsWith("L") || n.EndsWith("L_0");
                var kol=solMu?sol:sag;
                var dirsek=ModelKurucu.SonekleBul(model,solMu?"LeftForeArm":"RightForeArm");
                if(!kol || !kol.parent || !dirsek || dirsek.parent!=kol)continue;
                var eklemler=r.bones;
                int i=System.Array.IndexOf(eklemler,kol);
                int g=System.Array.IndexOf(eklemler,kol.parent);
                if(i<0 || g<0)continue;
                var matrisler=r.sharedMesh.bindposes;
                var bag=matrisler[g]*matrisler[i].inverse;
                var askilik=new GameObject("Askı "+n).transform;
                askilik.SetParent(kol.parent,false);
                var b=askilik.gameObject.AddComponent<OmuzPlakasi>();
                b.kol=kol;b.dirsek=dirsek;
                b.bag=bag.rotation;
                b.ilkYon=(b.bag*dirsek.localPosition).normalized;
                b.LateUpdate();
                eklemler[i]=askilik;
                r.bones=eklemler;
            }
        }

        void LateUpdate()
        {
            Vector3 yon=transform.parent.InverseTransformDirection(dirsek.position-kol.position).normalized;
            var salinim=Quaternion.FromToRotation(ilkYon,yon);
            var yukari=Mathf.InverseLerp(-.32f,.71f,yon.y);
            var don=Quaternion.RotateTowards(Quaternion.identity,salinim,Mathf.Lerp(9f,43f,yukari));
            var p=kol.localPosition;
            p.x-=Mathf.Sign(p.x)*.012f;
            p.y+=yukari*.023f-.005f;
            transform.SetLocalPositionAndRotation(p,don*bag);
        }
    }
}
