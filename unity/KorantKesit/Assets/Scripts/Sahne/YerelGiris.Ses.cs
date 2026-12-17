using Korant.Arayuz;
using Korant.Motor;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        GameObject sesPaneli,sesOdak,sesIcerik,erisimIcerik;
        ErisimAyarlari erisim;
        readonly Text[] erisimDegerleri=new Text[ErisimAyarlari.Adet];
        RawImage sesZemin;
        CanvasGroup sesArkasi;
        readonly Text[] sesDurumu=new Text[SesAyarlari.Adet],yuzde=new Text[SesAyarlari.Adet];
        readonly Slider[] sesSeviye=new Slider[SesAyarlari.Adet];
        Text sesBaslik,ilkSes,secimSes;
        Button sesKapat;

        void SesKur()
        {
            erisim=new ErisimAyarlari(PlayerPrefs.GetInt);
            YatayYonuUygula();
            secimSes=Tus(yuvalar.transform,"Ayarlar",.025f,.84f,.19f,.15f,SesAc).GetComponentInChildren<Text>(true);
            ilkSes=Tus(form.transform,"Ayarlar",.62f,.848f,.155f,.15f,SesAc).GetComponentInChildren<Text>(true);
            sesPaneli=Alan(tuslar.transform,"Ayarlar",0,0,1,1).gameObject;
            BosTus(sesPaneli.transform,SesKapat);
            var p=Alan(sesPaneli.transform,"Ses",.035f,.024f,.93f,.952f);
            sesZemin=p.gameObject.AddComponent<RawImage>();
            sesZemin.texture=panel;
            sesIcerik=Alan(p,"Ses düzeyleri",0,0,1,1).gameObject;
            erisimIcerik=Alan(p,"Erişilebilirlik seçenekleri",0,0,1,1).gameObject;
            OkumaKur(p);
            BildirimKur(p);
            YerlesimKur(p);
            sesBaslik=Tus(p,"Ses",.051f,.82f,.118f,.16f,()=>AyarSekmesi(sesIcerik),()=>sesIcerik.activeSelf)
                .GetComponentInChildren<Text>(true);
            Tus(p,"Erişilebilirlik",.181f,.82f,.204f,.16f,()=>AyarSekmesi(erisimIcerik),()=>erisimIcerik.activeSelf);
            Tus(p,"Okuma",.397f,.82f,.113f,.16f,()=>AyarSekmesi(okumaIcerik),()=>okumaIcerik.activeSelf);
            Tus(p,"Bildirim",.522f,.82f,.143f,.16f,()=>AyarSekmesi(bildirimIcerik),()=>bildirimIcerik.activeSelf);
            Tus(p,"Yerleşim",.677f,.82f,.153f,.16f,()=>AyarSekmesi(yerlesimIcerik),()=>yerlesimIcerik.activeSelf);
            sesKapat=Tus(p,"×",.842f,.82f,.103f,.16f,SesKapat).GetComponent<Button>();
            Tus(p,"Tamam",.713f,.023f,.232f,.16f,SesKapat);
            ErisimKur();
            p=(RectTransform)sesIcerik.transform;
            var ayar=ses.Ayar;
            for(int i=0;i<SesAyarlari.Adet;i++)
            {
                int no=i;
                var grup=(SesGrubu)i;
                var sat=Alan(p,SesAyarlari.Ad(grup),.051f+.465f*(i%2),.608f-.208f*(i/2),.429f,.2f);
                Yazi(sat,SesAyarlari.Ad(grup),0,.555f,.46f,.42f,24,true).alignment=TextAnchor.MiddleLeft;
                yuzde[i]=Yazi(sat,"",.46f,.555f,.20f,.42f,23);
                sesDurumu[i]=Tus(sat,"Açık",.69f,.09f,.31f,.80f,()=>
                {
                    ayar.Sustur(grup);
                    SesYenile();
                },()=>!ayar.Sessiz(grup)).GetComponentInChildren<Text>(true);

                var alanSes=Alan(sat,"Düzey",0,0,.66f,.78f);
                alanSes.gameObject.AddComponent<Image>().color=Color.clear;
                var ray=Alan(alanSes,"Ray",.049f,.35f,.902f,.17f);
                ray.gameObject.AddComponent<Image>().color=new Color(.055f,.039f,.03f);
                var dolgu=Alan(ray,"Dolgu",0,0,1,1);
                dolgu.gameObject.AddComponent<Image>().color=Altin;
                var yol=Alan(alanSes,"Aralık",.049f,0,.902f,1);
                var tut=Alan(yol,"Tutamak",0,.13f,0,.77f);
                tut.sizeDelta=new Vector2(22,0);
                var im=tut.gameObject.AddComponent<Image>();
                im.color=Altin;
                tut.gameObject.AddComponent<Outline>().effectColor=new Color(.20f,.11f,.03f);
                var kaydir=sesSeviye[i]=alanSes.gameObject.AddComponent<Slider>();
                kaydir.minValue=0;
                kaydir.maxValue=100;
                kaydir.wholeNumbers=true;
                kaydir.fillRect=dolgu;
                kaydir.handleRect=tut;
                kaydir.targetGraphic=im;
                kaydir.onValueChanged.AddListener(v=>
                {
                    ayar.Ayarla(grup,Mathf.RoundToInt(v));
                    ses.AyarDegisti();
                    SesSatiri(no);
                    SesBasligi();
                });
            }
            Tus(p,"Varsayılanlar",.051f,.023f,.295f,.16f,()=>{ ayar.Sifirla(); SesYenile(); });
            Tus(p,"Dene",.46f,.023f,.227f,.16f,()=>ses.Oynat("ui.open"));
            SesBasligi();
            sesPaneli.SetActive(false);
        }

        void SesBasligi()
        {
            bool sessiz=ses.Ayar.Kazanc(SesGrubu.Genel)==0;
            sesBaslik.text=sessiz?"Ses · Kapalı":"Ses";
            ilkSes.text=secimSes.text=sessiz?"Ayarlar · Sessiz":"Ayarlar";
        }
        void SesSatiri(int no)
        {
            var g=(SesGrubu)no;
            var a=ses.Ayar;
            sesSeviye[no].SetValueWithoutNotify(a.Duzey(g));
            yuzde[no].text="%"+a.Duzey(g);
            sesDurumu[no].text=a.Sessiz(g)?"Kapalı":"Açık";
        }
        void SesYenile()
        {
            ses.AyarDegisti();
            PanelYaz();
        }
        void PanelYaz()
        {
            SesBasligi();
            for(int i=0;i<SesAyarlari.Adet;i++) SesSatiri(i);
            foreach(var f in yenile) f();
        }
        void SesAc()
        {
            sesOdak=EventSystem.current?.currentSelectedGameObject;
            var kaynak=diyar.activeSelf?diyar:form.activeSelf?form:yuvalar;
            if(!kaynak.TryGetComponent<CanvasGroup>(out sesArkasi))
                sesArkasi=kaynak.AddComponent<CanvasGroup>();
            sesArkasi.interactable=false;
            sesZemin.color=halk==0?new Color(.55f,.69f,.94f):new Color(.79f,.56f,.63f);
            sesPaneli.transform.SetAsLastSibling();
            sesPaneli.SetActive(true);
            erisim=new ErisimAyarlari(PlayerPrefs.GetInt);
            AyarSekmesi(sesIcerik);
            sesKapat.Select();
        }
        void AyarSekmesi(GameObject secilen)
        {
            sesIcerik.SetActive(secilen==sesIcerik);
            erisimIcerik.SetActive(secilen==erisimIcerik);
            okumaIcerik.SetActive(secilen==okumaIcerik);
            bildirimIcerik.SetActive(secilen==bildirimIcerik);
            yerlesimIcerik.SetActive(secilen==yerlesimIcerik);
            if(secilen==yerlesimIcerik) YerlesimYaz();
            BildirimYaz();
            OkumaYaz();
            PanelYaz();
            ErisimYaz();
        }

        void ErisimKur()
        {
            var p=erisimIcerik.transform;
            for(int i=0;i<ErisimAyarlari.Adet;i++)
            {
                var secim=(ErisimSecimi)i;
                var sat=Alan(p,ErisimAyarlari.Ad(secim),.051f+.465f*(i%2),.61f-.204f*(i/2),.429f,.19f);
                Yazi(sat,ErisimAyarlari.Ad(secim),0,0,.595f,1,23).alignment=TextAnchor.MiddleLeft;
                erisimDegerleri[i]=Tus(sat,"Değiştir",.61f,.06f,.39f,.88f,()=>
                {
                    erisim.Degistir(secim);
                    ErisimKaydet(secim==ErisimSecimi.Yon);
                }).GetComponentInChildren<Text>(true);
            }
            Tus(p,"Varsayılanlar",.051f,.023f,.295f,.16f,()=>
            {
                erisim=new ErisimAyarlari((_,varsayilan)=>varsayilan);
                ErisimKaydet(true);
            });
            Yazi(p,"Bu cihazda saklanır.",.36f,.023f,.335f,.16f,20);
            erisimIcerik.SetActive(false);
        }

        void ErisimYaz()
        {
            for(int i=0;i<erisimDegerleri.Length;i++)
                erisimDegerleri[i].text=erisim.Deger((ErisimSecimi)i);
        }

        void ErisimKaydet(bool yon)
        {
            erisim.Yaz(PlayerPrefs.SetInt);
            PlayerPrefs.Save();
            if(yon) YatayYonuUygula();
            ErisimYaz();
        }

        void YatayYonuUygula()
        {
            if(!Application.isMobilePlatform) return;
            Screen.autorotateToLandscapeLeft=true;
            Screen.autorotateToLandscapeRight=true;
            Screen.autorotateToPortrait=false;
            Screen.autorotateToPortraitUpsideDown=false;
            Screen.orientation=erisim.YatayYon==1?ScreenOrientation.LandscapeLeft:
                erisim.YatayYon==2?ScreenOrientation.LandscapeRight:ScreenOrientation.AutoRotation;
        }

        void SesKapat()
        {
            ses.Kaydet();
            if(sesArkasi) sesArkasi.interactable=true;
            sesPaneli.SetActive(false);
            if(sesOdak && sesOdak.activeInHierarchy) EventSystem.current?.SetSelectedGameObject(sesOdak);
        }

        void KentSesi(string bolumAdi=null)
        {
            if(rota==null) return;
            string ortamAdi=bolumAdi switch {
                "anvil"=>"amb_ors", "mine" or "madenTakas"=>"amb_maden", "han"=>"amb_han",
                "ahir"=>"amb_ahir", "karaborsa"=>"amb_karaborsa", "balik" or "balikDefteri"=>"amb_balikcilik",
                string yol when yol.StartsWith("ahir:",System.StringComparison.Ordinal)=>"amb_ahir",
                "king" or "otag" or "otagSecim" or "hazine" or "ulufe"=>"amb_taht_salonu",
                string yol when yol.StartsWith("ulufe:",System.StringComparison.Ordinal)=>"amb_taht_salonu", "pazar" or "ilan" or "benim" or "sat"=>"amb_yemin_pazari",
                _=>SesAyarlari.SehirOrtami(halk==1,rota.Yer,Simdi)
            };
            ses.Ortam(ortamAdi);
        }
    }
}
