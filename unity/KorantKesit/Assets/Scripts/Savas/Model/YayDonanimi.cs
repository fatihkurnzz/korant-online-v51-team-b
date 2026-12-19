using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    // +Z okun doğrultusu. wr eşyanın kayıt yuvası, yayı tutan el soldaki avuç.
    // Kiriş iki uca ve çeken ele bağlı. Olay, hedef ve hasar yalnız motordan gelir.
    [DefaultExecutionOrder(250)]
    public sealed class YayDonanimi : MonoBehaviour
    {
        Transform avuc,ceken,ok,bas;
        readonly Transform[] kanat=new Transform[2], kiris=new Transform[2];
        readonly List<Mesh> aglar=new List<Mesh>();
        BirimGorunumu birim,hedef;
        AnimationState atis;
        bool arbalet,firladi,tutuldu,bitti;
        bool temasBekliyor,ucusta,isabetli;
        internal bool KiristeTut { get; set; }
        Vector3 okUcu,okYonu;
        float OkBoyu => arbalet?.662f:1.002f;
        CiftElTutus.Kol sagKol,solKol;
        Transform tetik,solTutus;
        static readonly Vector3 TetikYeri=new Vector3(0,-.102f,-.383f);
        Vector3 cikis;
        float once=-1;

        // Çeşitli yarıçapları olan ahşap, dövme metal, tüy ve kiriş kesitleri.
        sealed class Ag
        {
            readonly List<Vector3> v=new List<Vector3>();
            readonly List<int>[] t={new List<int>(),new List<int>(),new List<int>(),new List<int>()};
            public void Kesit(int boya,Vector3 en, params (Vector3 p,float r)[] yol)
            {
                const int n=10;
                int bas=0;
                for(int i=0;i<yol.Length;i++)
                {
                    int ilk=v.Count;
                    var a=yol[i];
                    var eksen=(yol[Mathf.Min(i+1,yol.Length-1)].p-yol[Mathf.Max(0,i-1)].p).normalized;
                    var e=Vector3.ProjectOnPlane(en,eksen).normalized;
                    var b=Vector3.Cross(eksen,e);
                    for(int j=0;j<n;j++)
                    {
                        float f=2*Mathf.PI*j/n;
                        v.Add(a.p+a.r*(e*Mathf.Cos(f)+b*Mathf.Sin(f)));
                    }
                    var l=t[boya];
                    if(i>0)for(int j=0;j<n;j++)
                    {
                        int k=(j+1)%n;
                        l.Add(bas+j); l.Add(bas+k); l.Add(ilk+j);
                        l.Add(ilk+j); l.Add(bas+k); l.Add(ilk+k);
                    }
                    if(i==0 || i==yol.Length-1)for(int j=1;j<n-1;j++)
                    {
                        l.Add(ilk);l.Add(ilk+(i==0?j+1:j));l.Add(ilk+(i==0?j:j+1));
                    }
                    bas=ilk;
                }
            }
            public Mesh Yap(string ad)
            {
                var m=new Mesh{name=ad};
                m.SetVertices(v);
                m.subMeshCount=4;
                for(int i=0;i<t.Length;i++)m.SetTriangles(t[i],i,false);
                m.RecalculateNormals();
                m.RecalculateBounds();
                return m;
            }
        }

        public void Kur(Transform sag,Transform sol,BirimGorunumu bg,Animation anim,bool yatay,List<Material> mal,string adres)
        {
            birim=bg; arbalet=yatay; atis=anim["Korant_Yay"];
            avuc=transform;
            avuc.SetParent(sol,false);
            avuc.localPosition=ElDonanimi.SolMerkez(adres);
            ceken=new GameObject("Kiriş parmakları").transform;
            ceken.SetParent(sag,false);
            sagKol=new CiftElTutus.Kol(sag.parent.parent,sag.parent,sag,ceken);
            if(!yatay)
            {
                solKol=new CiftElTutus.Kol(sol.parent.parent,sol.parent,sol,avuc);
                foreach(var kemik in anim.GetComponentsInChildren<Transform>(true))
                    if(kemik.name.EndsWith("Head",System.StringComparison.OrdinalIgnoreCase))
                    { bas=kemik; break; }
            }
            var p=avuc.localPosition;
            ceken.localPosition=new Vector3(-p.x,p.y,p.z);
            var x=Vector3.right;var y=Vector3.up;var z=Vector3.forward;
            Transform Parca(string ad,Mesh ag)
            {
                var go=new GameObject(ad);
                go.transform.SetParent(avuc,false);
                go.AddComponent<MeshFilter>().sharedMesh=ag;
                go.AddComponent<MeshRenderer>().sharedMaterials=mal.ToArray();
                return go.transform;
            }
            Mesh Yap(string ad,Ag ag)
            {
                var m=ag.Yap(ad);
                aglar.Add(m);return m;
            }
            // Kadın iskeletinde özgün sadak var. Diğer iki avcıda okları sırt
            // kemiğinde taşı, yaya bağlama. Arbalet oklarının gövdesi daha kısa.
            if(adres=="modeller/ElenthaSifaci.glb" || adres=="modeller/KragmirAvci.glb")
            {
                var sirt=ModelKurucu.SonekleBul(bg.transform,"Spine2");
                if(sirt)
                {
                    bool ocak=adres.Contains("Kragmir");
                    var kutu=new Ag();
                    float h=yatay?.32f:.49f;
                    kutu.Kesit(3,x,(-h*y,.04f),((.024f-h)*y,.057f),(-h*.60f*y,.063f),
                        (-.047f*y,.072f),(-.004f*y,.073f));
                    kutu.Kesit(1,x,(-h*y,.051f),((.013f-h)*y,.062f),((.057f-h)*y,.061f));
                    kutu.Kesit(2,x,(-.071f*y,.073f),(-.063f*y,.078f),(-.055f*y,.073f));
                    kutu.Kesit(2,x,(-.026f*y,.073f),(-.014f*y,.079f),(Vector3.zero,.077f));
                    kutu.Kesit(1,x,(.001f*y,.069f),(.004f*y,.069f));
                    for(int i=0;i<5;i++)
                    {
                        float d=2*Mathf.PI*i/5;
                        var yan=x*Mathf.Cos(d)+z*Mathf.Sin(d);
                        var sap=.04f*yan;
                        var uc=sap+(yatay?.14f:.215f)*(y+.21f*yan)+y*(.014f*(i%3));
                        kutu.Kesit(3,x,(sap,.006f),(uc,.006f));
                        for(int j=0;j<3;j++)
                        {
                            var kanat92=Quaternion.AngleAxis(j*120f,y)*yan;
                            var en92=Vector3.Cross(y,kanat92);
                            kutu.Kesit(ocak?2:0,en92,(uc-y*.089f-yan*.018f,.004f),
                                (uc-y*.04f-yan*.008f+kanat92*.009f,.010f),(uc-y*.011f+kanat92*.009f,.006f));
                        }
                    }
                    var o=Parca("Sadak",Yap("Sadak",kutu));
                    o.SetParent(sirt,false);
                    o.localPosition=ocak?new Vector3(.159f,.172f,-.303f):new Vector3(.145f,.206f,-.217f);
                    o.localRotation=Quaternion.Euler(-4f,0,-33f);
                }
            }
            var orta=new Ag();
            orta.Kesit(3,x,(-.136f*y,.027f),(-.085f*y,.021f),(.085f*y,.021f),(.136f*y,.027f));
            foreach(float s in new[]{-1f,1f})
                orta.Kesit(2,x,(s*.073f*y,.023f),(s*.087f*y,.034f),(s*.106f*y,.027f));
            if(yatay)
            {
                // Kundak iki elin arasından geriye, sağ omuz yönüne gider.
                // Tetik eli serbest bırakma klibini izlemez.
                tetik=new GameObject("Tetik").transform;
                tetik.SetParent(avuc,false);
                tetik.localPosition=TetikYeri;
                solTutus=new GameObject("Ön kavrama").transform;
                solTutus.SetParent(sol,false);
                solTutus.localPosition=avuc.localPosition;
                solTutus.localRotation=Quaternion.LookRotation(z,new Vector3(1,.04f,0));
                ceken.localRotation=Quaternion.LookRotation(z,new Vector3(-1,.04f,0));
                solKol=new CiftElTutus.Kol(sol.parent.parent,sol.parent,sol,solTutus);
                orta.Kesit(3,x,(TetikYeri-y*.066f,.025f),(TetikYeri,.022f),(TetikYeri+y*.088f,.031f));
                orta.Kesit(2,x,(TetikYeri-y*.072f,.026f),(TetikYeri-y*.058f,.026f));
                orta.Kesit(3,x,(-.70f*z,.064f),(-.53f*z,.039f),(-.38f*z,.048f),(.09f*z,.033f));
                orta.Kesit(1,x,(-.57f*z+.032f*y,.018f),(.12f*z+.032f*y,.017f));
                orta.Kesit(2,x,(-.046f*z,.05f),(.041f*z,.051f),(.07f*z,.035f));
            }
            Parca("Kabza",Yap("Kabza",orta));
            var yay=new Ag();
            Vector3 P(float h,float d)=>y*h-z*d;
            yay.Kesit(3,x,(P(.095f,0),.028f),(P(.203f,-.039f),.04f),(P(.393f,-.052f),.028f),
                    (P(.612f,.006f),.023f),(P(.742f,.132f),.017f),(P(.82f,.115f),.013f));
            yay.Kesit(1,x,(P(.103f,0),.03f),(P(.212f,-.04f),.046f),(P(.295f,-.052f),.037f));
            yay.Kesit(2,x,(P(.185f,-.033f),.046f),(P(.205f,-.039f),.053f),(P(.225f,-.043f),.045f));
            yay.Kesit(2,x,(P(.737f,.127f),.019f),(P(.781f,.124f),.025f),(P(.841f,.1f),.003f));
            yay.Kesit(0,x,(P(.228f,-.08f),.019f),(P(.273f,-.119f),.013f),(P(.351f,-.14f),.002f));
            var ip=new Ag();
            ip.Kesit(0,x,(Vector3.zero,.003f),(z,.003f));
            Mesh k=Yap("Yay kolu",yay),tel=Yap("Kiriş",ip);
            for(int i=0;i<2;i++)
            {
                kanat[i]=Parca("Kol "+i,k);
                kiris[i]=Parca("Kiriş "+i,tel);
            }
            var a=new Ag();
            float boy=yatay?.56f:.90f;
            a.Kesit(3,x,(Vector3.zero,.009f),(z*boy,.009f));
            a.Kesit(0,x,(z*(boy-.01f),.012f),(z*(boy+.006f),.033f),(z*(boy+.102f),.001f));
            for(int j=0;j<3;j++)
            {
                var dis=Quaternion.AngleAxis(j*120,z)*y;
                a.Kesit(2,Vector3.Cross(dis,z),(.018f*z+.023f*dis,.012f),(.081f*z+.017f*dis,.01f),(.17f*z,.004f));
            }
            ok=Parca("Ok",Yap("Ok",a));
        }

        internal void Nisan(BirimGorunumu u)
        {
            hedef=u;cikis=Vector3.zero;
            KiristeTut=ucusta=isabetli=false;
            okYonu=Vector3.zero;
            once=-1;
            firladi=false;bitti=false;temasBekliyor=false;
            if(ok)ok.gameObject.SetActive(false);
        }

        // Vuruşu yalnız savaş çizelgesi bildirir. Hızlı oynatımda vuruş
        // iki örnek arasına düşse de okun ucu o karede hedefe ulaşır.
        internal void Vurus(BirimGorunumu vurulan,bool isabet)
        {
            if(!hedef || hedef!=vurulan || bitti || !birim ||
                birim.SimdikiAnimasyon is not (AnimasyonAdi.Saldiri1 or AnimasyonAdi.Saldiri2))return;
            bitti=true;
            isabetli=isabet;
            ucusta=KiristeTut;
            temasBekliyor=isabet && !ucusta;
        }

        // Parçacık izi ve gerçek ok aynı yörüngeyi paylaşır. Efektin saati
        // hız ve kalite değişikliklerini yönetir, hasar işareti teması sonlandırır.
        public bool UcusuBaslat(BirimGorunumu h,out Vector3 bas)
        {
            bas=Vector3.zero;
            if(!ucusta || !h || h!=hedef || !ok || !avuc)return false;
            bas=ok.gameObject.activeSelf ? ok.TransformPoint(Vector3.forward*OkBoyu) : avuc.position;
            return true;
        }

        public Vector3 UcusHedefi => NisanNoktasi()+(!bitti || isabetli?Vector3.zero:birim.transform.right*.72f);

        public void Izle(Vector3 uc,Vector3 yon,float u)
        {
            if(!ucusta)return;
            okUcu=uc;
            okYonu=yon.normalized;
            if(u>=1 && !isabetli)ucusta=false;
        }

        internal void Varis(BirimGorunumu h)
        {
            if(!ucusta || h!=hedef)return;
            ucusta=false;
            temasBekliyor=isabetli;
        }

        Vector3 NisanNoktasi()
        {
            if(hedef.TemasGovdesi)return hedef.TemasGovdesi.TransformPoint(hedef.YerelTemas);
            return hedef.transform.position+Vector3.up*(.59f*hedef.Boy);
        }

        void Update() => Birak();

        void Birak()
        {
            if(!tutuldu)return;
            sagKol.GeriAl();
            solKol.GeriAl();
            tutuldu=false;
        }

        // Çekişin sabit noktası çene yanı. Alçak hedefte yay kolu alçalır,
        // kiriş eli başın üstüne çıkmaz. Ön elin erişimi çekişi sınırlar.
        void KirisiCek(Vector3 hedefNoktasi,float olcek,float t,float birak)
        {
            float cekim=Mathf.SmoothStep(0,1,Mathf.InverseLerp(.015f,.153f,t));
            float takip=cekim*(1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(birak,birak+.105f,t)));
            if(takip<=0)return;
            Vector3 sag=birim.transform.right, ileri=birim.transform.forward;
            var omuz=(solKol.Baslangic+sagKol.Baslangic)*.5f;
            var cene=bas ? bas.position : omuz+Vector3.up*(.117f*birim.Boy);
            var arka=cene+olcek*(sag*.094f+ileri*.114f+Vector3.up*.016f);
            var yon=(hedefNoktasi-arka).normalized;
            if(yon.sqrMagnitude<.1f || Mathf.Abs(yon.y)>.98f)return;
            var yan=Vector3.Cross(Vector3.up,yon).normalized;
            var sr=ceken.rotation;
            var sl=avuc.rotation;
            var a=sagKol.AvucMerkezi(sr);
            var b=solKol.AvucMerkezi(sl);
            arka=a+Vector3.ClampMagnitude(arka-a,sagKol.Erisim);
            var cikisYeri=arka-yan*(.033f*olcek);
            var fark=b-cikisYeri;
            float mesafe=Vector3.Dot(fark,yon);
            float kalan=solKol.Erisim*solKol.Erisim-fark.sqrMagnitude+mesafe*mesafe;
            float cekis=Mathf.Clamp(mesafe+Mathf.Sqrt(Mathf.Max(0,kalan)),.37f*olcek,.78f*olcek);
            var on=cikisYeri+yon*cekis;
            on=b+Vector3.ClampMagnitude(on-b,solKol.Erisim);
            if(!sagKol.Hesapla(Vector3.Lerp(ceken.position,arka,takip),sr,sag-yon*.81f+Vector3.up*.16f)
                || !solKol.Hesapla(Vector3.Lerp(avuc.position,on,takip),sl,-sag+Vector3.down*.55f))return;
            sagKol.Uygula();
            solKol.Uygula();
            tutuldu=true;
        }

        void Kundak(Vector3 yon,Vector3 son,float olcek,float t,bool aktif)
        {
            Vector3 sag=birim.transform.right;
            Vector3 alt=Vector3.down;
            var omuz=(sagKol.Baslangic+solKol.Baslangic)*.5f;
            float hazir=aktif ? Mathf.SmoothStep(0,1,Mathf.InverseLerp(0,.162f,t))*
                Mathf.SmoothStep(0,1,Mathf.InverseLerp(.87f,.48f,t)):0;
            var bekleme=(birim.transform.forward+alt*.44f).normalized;
            float geri=.036f*Mathf.Clamp01(1-Mathf.Abs(t-.29f)/.051f);
            Quaternion don=default,sr=default,sl=default;
            Vector3 on=default,fark=default;
            // Klipteki avuç, kundak iki ele oturduğunda yer değiştirir. Son
            // nişan hattı tetik ve ön kavramanın ortak erişiminden geçsin.
            int tur=hedef && hazir>0f ? 4 : 1;
            for(int adim=0;adim<tur;adim++)
            {
                var dogrultu=Vector3.Slerp(bekleme,yon,hazir);
                don=Quaternion.LookRotation(dogrultu,Vector3.up);
                sr=don*Quaternion.Euler(0,-76,0);
                sl=don*Quaternion.Euler(0,70,0);
                fark=don*(TetikYeri*olcek);
                var a=sagKol.AvucMerkezi(sr)-fark;
                var b=solKol.AvucMerkezi(sl);
                float r=sagKol.Erisim,l=solKol.Erisim;
                on=omuz+olcek*(sag*.065f+alt*Mathf.Lerp(.225f,.006f,hazir)+dogrultu*(.56f-geri));
                for(int i=0;i<8;i++)
                {
                    on=a+Vector3.ClampMagnitude(on-a,r);
                    on=b+Vector3.ClampMagnitude(on-b,l);
                    if((on-a).sqrMagnitude<=r*r+.000001f)break;
                }
                if(adim+1==tur)break;
                var ray=on+don*Vector3.up*(.068f*olcek);
                var yeni=(son-ray).normalized;
                if(yeni.sqrMagnitude<.1f || Mathf.Abs(yeni.y)>.98f || Vector3.Dot(yeni,yon)>.999999f)break;
                yon=yeni;
            }
            if(!sagKol.Hesapla(on+fark,sr,alt+sag*.84f) || !solKol.Hesapla(on,sl,alt-sag*.46f))return;
            sagKol.Uygula();
            solKol.Uygula();
            tutuldu=true;
            avuc.rotation=don;
        }

        void LateUpdate()
        {
            if(!birim || !avuc || !ceken)return;
            var ad=birim.SimdikiAnimasyon;
            bool aktif=(ad==AnimasyonAdi.Saldiri1 || ad==AnimasyonAdi.Saldiri2) && atis.enabled;
            float t=aktif?Mathf.Clamp01(atis.normalizedTime):0;
            if(!aktif || t<once)firladi=false;
            once=t;
            if(hedef)
            {
                float bak=aktif ? Mathf.SmoothStep(0,1,Mathf.InverseLerp(0,.19f,t))*
                    Mathf.SmoothStep(0,1,Mathf.InverseLerp(.99f,.64f,t)) : 0;
                birim.NisanYonu(hedef,ucusta || temasBekliyor ? 1f : bak);
            }
            Vector3 merkez=avuc.position;
            float olcek=avuc.lossyScale.y;
            Vector3 up=Vector3.up;
            Vector3 ileri=birim.transform.forward;
            Vector3 son=hedef && aktif?NisanNoktasi():merkez+ileri*4;
            float vur=aktif?birim.Zaman(ad).VurusAni:.45f;
            const float birak=.25f;
            if(KiristeTut && !bitti)t=Mathf.Min(t,birak-.001f);
            if(aktif && !arbalet)
            {
                KirisiCek(son,olcek,t,birak);
                merkez=avuc.position;
            }
            Vector3 eksen=aktif?(son-merkez).normalized:ileri;
            if(eksen.sqrMagnitude<.1f || Mathf.Abs(eksen.y)>.98f)eksen=ileri;
            if(arbalet && ad!=AnimasyonAdi.Olum && ad!=AnimasyonAdi.Dirilme)
            {
                Kundak(eksen,son,olcek,t,aktif);
                merkez=avuc.position;
                eksen=avuc.forward;
            }
            else avuc.rotation=Quaternion.LookRotation(eksen,up);
            var y=avuc.up;
            var x=avuc.right;
            // Nişan alırken sağ el kiriş üzerindedir. Bırakıldıktan sonra kiriş
            // gevşer, okun çıkış noktasını takip animasyonuyla sürükleme.
            var bas=arbalet?merkez+y*(.068f*olcek):merkez+x*(.033f*olcek);
            var bos=bas-eksen*((arbalet?.132f:.198f)*olcek);
            Vector3 cek=arbalet?bas-eksen*(.531f*olcek):ceken.position;
            float gergin=aktif?Mathf.SmoothStep(0,1,Mathf.InverseLerp(0,.114f,t))*
                (1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(birak,birak+.069f,t))):0;
            // Ok kabzaya bağlıyken çentiği parmakla aynı noktada tut.
            Vector3 bag=aktif && !arbalet && t>.055f && t<=birak ? cek : Vector3.Lerp(bos,cek,gergin);
            for(int i=0;i<2;i++)
            {
                float c=arbalet?.518f:1f;
                float aci=(i==0?0:180)+(arbalet?90:0);
                var kol=kanat[i];
                kol.localScale=new Vector3(1,c,c);
                kol.localRotation=Quaternion.Euler(-gergin*(arbalet?24:18),0,0);
                kol.localRotation=Quaternion.AngleAxis(aci,Vector3.forward)*kol.localRotation;
                var uc=kol.TransformPoint(new Vector3(0,.79f,-.125f));
                var v=bag-uc;
                var ip=kiris[i];
                ip.SetPositionAndRotation(uc,Quaternion.LookRotation(v,avuc.right));
                ip.localScale=new Vector3(1,1,v.magnitude/olcek);
            }
            if(hedef && ucusta && okYonu.sqrMagnitude>.5f)
            {
                ok.SetPositionAndRotation(okUcu-okYonu*OkBoyu*olcek,Quaternion.LookRotation(okYonu,up));
                ok.gameObject.SetActive(true);
                return;
            }
            if(hedef && temasBekliyor)
            {
                temasBekliyor=false;
                var nokta=NisanNoktasi();
                var yon=(nokta-(firladi?cikis:bag)).normalized;
                if(yon.sqrMagnitude<.01f || Mathf.Abs(yon.y)>.999f)yon=ileri;
                ok.SetPositionAndRotation(nokta-yon*OkBoyu*olcek,Quaternion.LookRotation(yon,up));
                ok.gameObject.SetActive(true);
                return;
            }
            bool gorunur=aktif && !bitti && (hedef || t<vur) && (arbalet || t>.055f);
            if(ok.gameObject.activeSelf!=gorunur)ok.gameObject.SetActive(gorunur);
            if(!gorunur)return;
            if(t<birak)
            {
                cikis=bag;
                ok.SetPositionAndRotation(bag,Quaternion.LookRotation(bas-bag,up));
                return;
            }
            if(!firladi)
            {
                if(cikis==Vector3.zero)cikis=cek;
                firladi=true;
            }
            var dir=(son-cikis).normalized;
            var bitis=son-dir*OkBoyu*olcek;
            float f=Mathf.InverseLerp(birak,vur,t);
            // Çizelgenin vuruşundan önce hedefi delme.
            if(hedef)f=Mathf.Min(f,.966f);
            var konum=Vector3.Lerp(cikis,bitis,f)+up*(.22f*f*(1-f));
            ok.SetPositionAndRotation(konum,Quaternion.LookRotation(bitis-cikis+up*(.22f*(1-2*f)),up));
        }

        void OnDisable()
        {
            Birak();
            Nisan(null);
        }

        void OnDestroy()
        {
            foreach(var m in aglar)if(m)Destroy(m);
        }
    }
}
