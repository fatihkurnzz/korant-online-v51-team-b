using System;
using System.Collections;
using Korant.Motor;
using Korant.Savas;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.Rendering.Universal;
using UnityEngine.UI;

namespace Korant.Sahne
{
    [RequireComponent(typeof(RawImage))]
    public sealed class DonanimVitrini : MonoBehaviour, IPointerDownHandler, IPointerUpHandler,
        IBeginDragHandler, IDragHandler, IEndDragHandler, IPointerClickHandler
    {
        readonly DonanimDonusu donus=new DonanimDonusu();
        ErisimAyarlari erisim;
        Action portre;
        RawImage alan;
        GameObject sahne;
        Transform eksen;
        SinifGorselHaritasi harita;
        MonoBehaviour sahip;
        DonanimPlani plan;
        Action hazir;
        int katman;
        bool yukleniyor;
        // Bir pencere en fazla üç durumu gösterir. Dönüşte dosyayı tekrar çözme.
        readonly System.Collections.Generic.Dictionary<DonanimParcasi[],BirimGorunumu> ornekler=
            new System.Collections.Generic.Dictionary<DonanimParcasi[],BirimGorunumu>(3);
        Camera kamera;
        RenderTexture hedef;
        float yariEn,yariBoy;
        bool kirli;
        int? parmak;
        float sonAn;

        GlbOnbellegi yuklu;
        int istek;
        DonanimParcasi[] beklenen;

        public void Ac(SinifGorselHaritasi harita,DonanimPlani plan,ErisimAyarlari ayar,Action yedek,
            MonoBehaviour sahip,Action hazir,bool saydam=false)
        {
            Kapat();
            katman=LayerMask.NameToLayer("Preview");
            var ana=Camera.main;
            if(!harita || plan==null || katman<0 || !ana || (ana.cullingMask & (1<<katman))!=0) return;
            this.harita=harita;
            this.plan=plan;
            this.hazir=hazir;
            this.sahip=sahip;
            erisim=ayar;
            portre=yedek;
            alan=GetComponent<RawImage>();
            alan.enabled=false;
            yuklu=new GlbOnbellegi();
            sahne=new GameObject("Kahraman önizlemesi");
            sahne.SetActive(false);
            sahne.transform.position=Vector3.down*500;
            eksen=Alt("Dönüş");
            yariEn=yariBoy=0;
            kamera=Alt("Önizleme kamerası").gameObject.AddComponent<Camera>();
            kamera.enabled=false;
            kamera.transform.localPosition=Vector3.forward*4;
            kamera.transform.localRotation=Quaternion.Euler(0,180,0);
            kamera.orthographic=true;
            kamera.farClipPlane=7;
            kamera.backgroundColor=saydam?Color.clear:new Color(.045f,.061f,.09f,1f);
            kamera.clearFlags=CameraClearFlags.SolidColor;
            kamera.allowMSAA=false;
            kamera.allowHDR=false;
            kamera.useOcclusionCulling=false;
            kamera.cullingMask=1<<katman;
            kamera.GetUniversalAdditionalCameraData().renderPostProcessing=false;
            Isik("Ana ışık",new Vector3(2,3,3),new Color(1,.88f,.72f),2);
            Isik("Kenar ışığı",new Vector3(-2,2,-2),new Color(.65f,.8f,1),1.6f);
            sahne.SetActive(true);
        }

        Transform Alt(string ad)
        {
            var t=new GameObject(ad).transform;
            t.SetParent(sahne.transform,false);
            return t;
        }

        void Isik(string ad,Vector3 konum,Color renk,float guc)
        {
            var l=Alt(ad).gameObject.AddComponent<Light>();
            l.type=LightType.Spot;
            l.transform.localPosition=konum;
            l.transform.localRotation=Quaternion.LookRotation(-konum);
            l.cullingMask=kamera.cullingMask;
            l.color=renk;
            l.range=9;
            l.spotAngle=70;
            l.innerSpotAngle=50;
            l.intensity=guc*konum.sqrMagnitude;
            l.shadows=LightShadows.None;
        }

        public bool Goster(DonanimParcasi[] parcalar)
        {
            if(!sahne || parcalar==null) return false;
            if(parcalar!=plan.mevcut && (plan.secimler==null ||
                !Array.Exists(plan.secimler,s=>s!=null && s.parcalar==parcalar)))return false;
            beklenen=parcalar;
            if(ornekler.TryGetValue(parcalar,out var g))
            {
                Sec(g);
                return true;
            }
            alan.enabled=false;
            kamera.enabled=false;
            if(!yukleniyor && ornekler.Count<3)
            {
                yukleniyor=true;
                sahip.StartCoroutine(Yukle(istek,yuklu));
            }
            return false;
        }

        void Sec(BirimGorunumu g)
        {
            foreach(var b in ornekler.Values) b.Goster(b==g);
            alan.enabled=hedef!=null;
            kirli=true;
        }

        IEnumerator Yukle(int no,GlbOnbellegi glb)
        {
            // Dış sahip canlı kalırken pencere kapanabilir. Yükleme bitene kadar
            // glTF kaynaklarını koru. Eski sonuç yeni kameraya bağlanamaz.
            GameObject aski=null;
            try
            {
                while(this && no==istek && ornekler.Count<3 && !ornekler.ContainsKey(beklenen))
                {
                    var parcalar=beklenen;
                    if(!harita.Vitrin(plan,parcalar,out var c))yield break;
                    aski=new GameObject("Deneme");
                    aski.SetActive(false);
                    var sonuc=new BirimGorunumu[1];
                    yield return ModelKurucu.Kur(c,aski.transform,null,glb,sonuc);
                    if(!this || no!=istek) yield break;
                    var b=sonuc[0];
                    if(!b || (!c.Tanim.Prefab && !b.GetComponentInChildren<ElDonanimi>(true)))yield break;
                    foreach(var t in b.GetComponentsInChildren<Transform>(true)) t.gameObject.layer=katman;
                    foreach(var r in b.GetComponentsInChildren<Renderer>(true))
                    {
                        r.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
                        r.receiveShadows=false;
                    }
                    foreach(var col in b.GetComponentsInChildren<Collider>(true)) col.enabled=false;
                    foreach(var govde in b.GetComponentsInChildren<Rigidbody>(true)) govde.isKinematic=true;
                    b.transform.SetParent(eksen,false);
                    Destroy(aski);
                    aski=null;
                    b.transform.localPosition=Vector3.zero;
                    b.transform.localRotation=Quaternion.identity;
                    b.Goster(true);
                    b.Aninda(AnimasyonAdi.Bekleme);
                    b.HalkaGoster(false,Color.clear);
                    foreach(var a in b.GetComponentsInChildren<Animation>(true)) a.enabled=false;
                    foreach(var a in b.GetComponentsInChildren<Animator>(true)) a.enabled=false;
                    b.enabled=false;
                    // Silah ve avuç düzeltmeleri LateUpdate sırasında son konuma
                    // gelir. Kadrajı, tutuş uygulanmış çizimden sonra ölç.
                    yield return null;
                    yield return new WaitForEndOfFrame();
                    if(!this || no!=istek) yield break;
                    if(!Kadraj(b))
                    {
                        Destroy(b.gameObject);
                        yield break;
                    }
                    ornekler.Add(parcalar,b);
                    if(parcalar!=beklenen)b.Goster(false);
                    if(parcalar==beklenen)
                    {
                        Sec(b);
                        hazir?.Invoke();
                    }
                }
            }
            finally
            {
                if(aski)Destroy(aski);
                if(!this || no!=istek)glb.Dispose();
                else yukleniyor=false;
            }
        }

        bool Kadraj(BirimGorunumu b)
        {
            // Kemiklerin tüm animasyon zarfı yerine bu pozdaki görünür yüzey.
            var gecici=new Mesh();
            var kutu=new Bounds();
            var noktalar=new System.Collections.Generic.List<Vector3>(4096);
            bool dolu=false;
            try
            {
                foreach(var r in b.GetComponentsInChildren<Renderer>())
                {
                    if(!r.enabled)continue;
                    Mesh yuzey;
                    if(r is SkinnedMeshRenderer ten && ten.sharedMesh)
                    {
                        ten.BakeMesh(gecici);
                        yuzey=gecici;
                    }
                    else if(r is MeshRenderer && r.TryGetComponent<MeshFilter>(out var ag) && ag.sharedMesh)
                        yuzey=ag.sharedMesh;
                    else continue;
                    var mat=eksen.worldToLocalMatrix*r.transform.localToWorldMatrix;
                    if(yuzey.isReadable)yuzey.GetVertices(noktalar);
                    else
                    {
                        var yerel=yuzey.bounds;
                        noktalar.Clear();
                        for(int i=0;i<8;i++)
                            noktalar.Add(yerel.center+Vector3.Scale(yerel.extents,
                                new Vector3((i&1)==0?-1:1,(i&2)==0?-1:1,(i&4)==0?-1:1)));
                    }
                    foreach(var nokta in noktalar)
                    {
                        var k=mat.MultiplyPoint3x4(nokta);
                        if(!dolu)kutu=new Bounds(k,Vector3.zero);
                        else kutu.Encapsulate(k);
                        dolu=true;
                    }
                }
            }
            finally { Destroy(gecici); }
            // Örgü ve başlıkların üstünde, farklı pozlarda da nefes payı bırak.
            kutu.Encapsulate(kutu.max+Vector3.up*(kutu.size.y*.04f));
            var e=kutu.extents;
            float en=Mathf.Sqrt(e.x*e.x+e.z*e.z);
            if(!dolu || !(e.y>.01f && e.y<10 && en>0 && en<10)) return false;
            b.transform.localPosition=-kutu.center;
            yariEn=Mathf.Max(yariEn,en);
            yariBoy=Mathf.Max(yariBoy,e.y);
            if(hedef) Boyutla();
            return true;
        }

        void Boyutla()
        {
            kamera.orthographicSize=1.11f*Mathf.Max(yariBoy,yariEn/kamera.aspect);
        }

        void LateUpdate()
        {
            if(!kamera || beklenen==null || !ornekler.ContainsKey(beklenen)) return;
            kamera.enabled=false;
            var rect=alan.rectTransform.rect;
            float oran=alan.canvas.scaleFactor;
            bool dusuk=KaliteYonetici.Kademe==KaliteKademesi.Dusuk;
            var (en,boy)=DonanimKamerasi.Boyut(Mathf.RoundToInt(rect.width*oran),Mathf.RoundToInt(rect.height*oran),dusuk);
            if(en==0 || boy==0) return;
            // Yalnız kadraj değiştiğinde çizilen küçük kartta metal kenarları örnekle.
            if(!dusuk && Mathf.Max(en,boy)<=256) { en*=2;boy*=2; }
            if(!hedef || hedef.width!=en || hedef.height!=boy || !hedef.IsCreated())
            {
                Birak();
                hedef=new RenderTexture(en,boy,24,RenderTextureFormat.ARGB32,RenderTextureReadWrite.Linear)
                    {name="Çanta",useMipMap=false,autoGenerateMips=false,antiAliasing=1};
                if(!hedef.Create())
                {
                    portre?.Invoke();
                    Kapat();
                    return;
                }
                kamera.targetTexture=hedef;
                kamera.aspect=(float)en/boy;
                Boyutla();
                alan.texture=hedef;
                alan.enabled=true;
                kirli=true;
            }
            if(!parmak.HasValue && donus.Ilerle(Time.unscaledDeltaTime,erisim.HareketAz)) kirli=true;
            if(!kirli) return;
            eksen.localRotation=Quaternion.Euler(0,donus.Aci,0);
            kamera.enabled=true;
            kirli=false;
        }

        void Birak()
        {
            if(kamera) kamera.targetTexture=null;
            if(alan) { alan.texture=null; alan.enabled=false; }
            if(hedef) { hedef.Release(); Destroy(hedef); hedef=null; }
        }

        void OnDisable() => Kapat();

        void Kapat()
        {
            Birak();
            if(sahne) { sahne.SetActive(false); Destroy(sahne); }
            istek++;
            beklenen=null;
            if(!yukleniyor)yuklu?.Dispose();
            yukleniyor=false;
            yuklu=null;
            sahne=null;
            kamera=null;
            ornekler.Clear();
            plan=null;
            sahip=null;
            hazir=null;
            harita=null;
            eksen=null;
            portre=null;
            parmak=null;
            kirli=false;
            donus.Sifirla();
        }

        bool Icinde(PointerEventData e) => RectTransformUtility.RectangleContainsScreenPoint(
            alan.rectTransform,e.position,e.pressEventCamera);

        public void OnPointerDown(PointerEventData e)
        {
            if(parmak.HasValue || !Icinde(e)) return;
            parmak=e.pointerId;
            donus.Durdur();
        }

        public void OnBeginDrag(PointerEventData e)
        {
            if(e.pointerId!=parmak) return;
            e.eligibleForClick=false;
            sonAn=Time.unscaledTime-Time.unscaledDeltaTime;
        }

        public void OnDrag(PointerEventData e)
        {
            if(e.pointerId!=parmak) return;
            if(Icinde(e) && RectTransformUtility.RectangleContainsScreenPoint(
                alan.rectTransform,e.position-e.delta,e.pressEventCamera))
            {
                donus.Surukle(e.delta.x,Screen.dpi,Time.unscaledTime-sonAn);
                kirli=true;
            }
            else donus.Durdur();
            sonAn=Time.unscaledTime;
        }

        public void OnPointerUp(PointerEventData e)
        {
            if(e.pointerId!=parmak) return;
            if(!Icinde(e) || Time.unscaledTime-sonAn>.1f) donus.Durdur();
            parmak=null;
        }
        public void OnEndDrag(PointerEventData e) => OnPointerUp(e);

        public void OnPointerClick(PointerEventData e)
        {
            if(e.clickCount!=2 || parmak.HasValue || !Icinde(e)) return;
            donus.Sifirla();
            kirli=true;
        }
    }
}
