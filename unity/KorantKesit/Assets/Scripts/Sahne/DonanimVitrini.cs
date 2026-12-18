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
        DonanimTakimi takim;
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
            MonoBehaviour sahip,Action hazir)
        {
            Kapat();
            int katman=LayerMask.NameToLayer("Preview");
            var ana=Camera.main;
            if(!harita || katman<0 || !ana || (ana.cullingMask & (1<<katman))!=0) return;
            if(!harita.DonanimBul(plan,out var kayit)) return;


            erisim=ayar;
            portre=yedek;
            alan=GetComponent<RawImage>();
            if(kayit.Tanim.Prefab)
            {
                var kopya=Instantiate(kayit.Tanim.Prefab.GetComponent<DonanimTakimi>());
                Kur(kayit,plan,kopya,katman);
            }
            else sahip.StartCoroutine(Yukle(istek,kayit,plan,katman,hazir));
        }

        IEnumerator Yukle(int no,SinifGorselHaritasi.Kayit kayit,DonanimPlani plan,int katman,Action hazir)
        {
            var model=new GameObject("Ekipman askısı");
            model.SetActive(false);
            var glb=new GlbOnbellegi();
            try
            {
                string adres=ElDonanimi.Adres(plan,kayit.Tanim.ModelAdresi);
                yield return glb.Yukle(adres);
                if(!this || istek!=no || !glb.Yuklu(adres))yield break;
                var sonuc=new bool[1];
                yield return glb.Ornekle(adres,model.transform,sonuc);
                if(!this || istek!=no || !sonuc[0])yield break;
                var anim=model.GetComponentInChildren<Animation>(true);
                if(anim && anim.GetClip("idle"))anim.GetClip("idle").SampleAnimation(anim.gameObject,0);
                var kopya=ElDonanimi.Kur(model.transform,plan);
                if(!kopya)yield break;
                yuklu=glb;
                model=null;
                Kur(kayit,plan,kopya,katman);
                if(takim && beklenen!=null)
                {
                    Goster(beklenen);
                    hazir();
                }
            }
            finally
            {
                if(model)Destroy(model);
                if(yuklu!=glb)glb.Dispose();
            }
        }

        void Kur(SinifGorselHaritasi.Kayit kayit,DonanimPlani plan,DonanimTakimi kopya,int katman)
        {
            sahne=new GameObject("Çanta önizlemesi");
            sahne.SetActive(false);
            sahne.transform.position=Vector3.down*500;
            eksen=Alt("Dönüş");
            var yon=Alt("Yön");
            yon.SetParent(eksen,false);
            yon.localRotation=Quaternion.Euler(0,kayit.Tanim.YonDuzeltme,0);
            takim=kopya;
            takim.transform.SetParent(yon,false);
            takim.GorunusAta(plan.gorunus);
            foreach(var t in takim.GetComponentsInChildren<Transform>(true)) t.gameObject.layer=katman;
            foreach(var a in takim.GetComponentsInChildren<Animator>(true)) a.enabled=false;
            foreach(var a in takim.GetComponentsInChildren<Animation>(true)) a.enabled=false;
            foreach(var c in takim.GetComponentsInChildren<Collider>(true)) c.enabled=false;
            foreach(var r in takim.GetComponentsInChildren<Rigidbody>(true)) r.isKinematic=true;
            takim.gameObject.SetActive(true);

            // Tüm seçenekler için tek sabit kadraj. Silah değişirken yakınlık değişmez.
            var kutu=takim.kadraj;
            var merkez=eksen.InverseTransformPoint(takim.transform.TransformPoint(kutu.center));
            yon.localPosition=-merkez;
            var e=Vector3.Scale(kutu.extents,takim.transform.lossyScale);
            yariEn=Mathf.Sqrt(e.x*e.x+e.z*e.z);
            yariBoy=Mathf.Abs(e.y);
            float olcek=Mathf.Max(yariEn,yariBoy);
            if(!(olcek>.001f && olcek<1000)) { Kapat(); return; }
            eksen.localScale=Vector3.one/olcek;
            yariEn/=olcek;
            yariBoy/=olcek;
            kamera=Alt("Önizleme kamerası").gameObject.AddComponent<Camera>();
            kamera.enabled=false;
            kamera.transform.localPosition=Vector3.forward*4;
            kamera.transform.localRotation=Quaternion.Euler(0,180,0);
            kamera.orthographic=true;
            kamera.farClipPlane=7;
            kamera.backgroundColor=new Color(.045f,.061f,.09f,1f);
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
            beklenen=parcalar;
            if(!takim) return false;
            takim.Goster(parcalar);
            kirli=true;
            return true;
        }

        void LateUpdate()
        {
            if(!kamera) return;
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
                kamera.orthographicSize=1.06f*Mathf.Max(yariBoy,yariEn/kamera.aspect);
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
            yuklu?.Dispose();
            yuklu=null;
            sahne=null;
            kamera=null;
            takim=null;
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
