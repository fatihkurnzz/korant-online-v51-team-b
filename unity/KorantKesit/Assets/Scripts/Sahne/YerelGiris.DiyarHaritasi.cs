using Korant.Motor;
using System;
using System.Threading.Tasks;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        [Serializable] class DiyarBolgesi { public int id; public string ad,sahip,durum,bonus,hedef; }
        [Serializable] class DiyarSorgu { public int kademe; public string harita; }
        public Texture2D diyarHaritasi;
        RectTransform diyarPano,diyarResim,diyarSerit,diyarGeri,diyarKapat,diyarBilgi,diyarDenge;
        Text diyarBaslik,diyarSure;
        readonly Button[] diyarPin=new Button[4],diyarSatir=new Button[4];
        readonly Text[] diyarAd=new Text[4],diyarAlt=new Text[4],diyarNo=new Text[4],diyarPinNo=new Text[4];
        readonly Image[] diyarLevha=new Image[4],diyarBoya=new Image[4],diyarKenar=new Image[4];

        void DiyarHaritasiKur()
        {
            diyarPano=Alan(defter.transform,"Vahran Diyarı",0,0,1,1);
            diyarPano.gameObject.AddComponent<Image>().color=new Color(.042f,.052f,.069f);
            diyarResim=Alan(diyarPano,"Diyar Haritası",0,0,1,1);
            var resim=diyarResim.gameObject.AddComponent<RawImage>();
            resim.texture=diyarHaritasi;
            resim.raycastTarget=false;
            diyarSerit=Alan(diyarPano,"Başlık",0,0,1,1);
            var bant=diyarSerit.gameObject.AddComponent<RawImage>();
            bant.texture=panel;
            bant.color=new Color(.56f,.49f,.41f);
            diyarBaslik=Yazi(diyarSerit,"",.14f,0,.42f,1,31,true);
            diyarSure=Yazi(diyarSerit,"",.56f,0,.31f,1,23);
            diyarGeri=(RectTransform)Tus(diyarPano,"‹",0,0,1,1,DefterGeri).transform;
            diyarKapat=(RectTransform)Tus(diyarPano,"×",0,0,1,1,KapatDefter).transform;
            diyarBilgi=(RectTransform)Tus(diyarPano,"Hâkimiyet",0,0,1,1,()=>Calistir(()=>DiyarGit("diyarDurum"))).transform;
            diyarDenge=(RectTransform)Tus(diyarPano,"Nüfus ve Bereket",0,0,1,1,()=>Calistir(()=>DiyarGit("diyarNufus"))).transform;
            for(int i=0;i<4;i++)
            {
                int n=i;
                var pin=Alan(diyarPano,"Bölge işareti",0,0,1,1);
                pin.gameObject.AddComponent<Image>().color=Color.clear;
                var cerceve=Alan(pin,"Mühür",.245f,.245f,.51f,.51f);
                cerceve.localRotation=Quaternion.Euler(0,0,45);
                var halka=cerceve.gameObject.AddComponent<Image>();
                halka.raycastTarget=false;
                halka.color=Altin;
                var ic=Alan(cerceve,"Hâkim halk",.08f,.08f,.84f,.84f);
                diyarBoya[i]=ic.gameObject.AddComponent<Image>();
                diyarBoya[i].raycastTarget=false;
                diyarPinNo[i]=Yazi(pin,"",.27f,.27f,.46f,.46f,28,true);
                diyarPin[i]=pin.gameObject.AddComponent<Button>();
                diyarPin[i].targetGraphic=halka;

                var sat=Alan(diyarPano,"Bölge",0,0,1,1);
                diyarLevha[i]=sat.gameObject.AddComponent<Image>();
                diyarKenar[i]=Alan(sat,"Kenar",0,0,1,1).gameObject.AddComponent<Image>();
                diyarKenar[i].type=Image.Type.Sliced;
                diyarKenar[i].pixelsPerUnitMultiplier=6;
                diyarKenar[i].fillCenter=false;
                diyarKenar[i].raycastTarget=false;
                diyarNo[i]=Yazi(sat,"",.025f,.1f,.11f,.8f,32,true);
                diyarAd[i]=Yazi(sat,"",.15f,.48f,.79f,.44f,27,true);
                diyarAlt[i]=Yazi(sat,"",.15f,.09f,.79f,.39f,22);
                diyarAd[i].alignment=diyarAlt[i].alignment=TextAnchor.MiddleLeft;
                diyarSatir[i]=sat.gameObject.AddComponent<Button>();
                diyarSatir[i].targetGraphic=diyarLevha[i];
                void Gir()
                {
                    if(!mesgul && !kapandi && bolum=="diyarHarita" && diyarPano.gameObject.activeSelf)
                        Calistir(()=>DiyarGit(icerik.bolgeler[n].hedef));
                }
                diyarPin[i].onClick.AddListener(Gir);
                diyarSatir[i].onClick.AddListener(Gir);
            }
            diyarPano.gameObject.SetActive(false);
        }

        async Task DiyarGit(string yol)
        {
            if(string.IsNullOrEmpty(yol) || bolum!="diyarHarita") return;
            if(DonemBitti(Simdi)) { await DonemYenile(); return; }
            await HedefAc(yol);
        }

        bool DiyarHaritasiGoster()
        {
            if(bolum!="diyarHarita" || !diyarHaritasi || icerik.bolgeler?.Length!=4) return false;
            var d=new DiyarDuzeni(guvenli.width,guvenli.height);
            if(!d.Sigiyor) return false;
            void Koy(RectTransform r,float x,float y,float w,float h)
            {
                r.anchorMin=new Vector2(x/d.Genislik,y/d.Yukseklik);
                r.anchorMax=new Vector2((x+w)/d.Genislik,(y+h)/d.Yukseklik);
            }
            float ustY=d.Yukseklik-d.Baslik,tusEn=Math.Max(44,d.Genislik*.095f);
            Koy(diyarSerit,0,ustY,d.Genislik,d.Baslik);
            Koy(diyarGeri,0,ustY,tusEn,d.Baslik);
            Koy(diyarKapat,d.Genislik-tusEn,ustY,tusEn,d.Baslik);
            Koy(diyarResim,d.Sol,d.Alt,d.HaritaEn,d.HaritaBoy);
            float yarim=(d.SutunEn-d.Pay)/2;
            Koy(diyarBilgi,d.Sutun,d.Pay,yarim,d.Satir);
            Koy(diyarDenge,d.Sutun+yarim+d.Pay,d.Pay,yarim,d.Satir);
            diyarBaslik.text=icerik.baslik;
            for(int i=0;i<4;i++)
            {
                var b=icerik.bolgeler[i];
                if(b==null || b.id!=i+1) return false;
                var (x,y)=d.Merkez(b.id);
                Koy((RectTransform)diyarPin[i].transform,x-d.Hedef/2,y-d.Hedef/2,d.Hedef,d.Hedef);
                Koy((RectTransform)diyarSatir[i].transform,d.Sutun,d.SatirAlt(i),d.SutunEn,d.Satir);
                bool acik=!string.IsNullOrEmpty(b.hedef);
                var renk=b.sahip switch {
                    "sancak"=>new Color(.12f,.30f,.53f),
                    "ocak"=>new Color(.53f,.12f,.12f),
                    _=>new Color(.27f,.23f,.18f)
                };
                diyarPin[i].interactable=diyarSatir[i].interactable=acik;
                diyarBoya[i].color=renk;
                diyarLevha[i].color=Color.Lerp(new Color(.035f,.04f,.055f),renk,.38f);
                diyarKenar[i].sprite=kabuk[halk];
                diyarNo[i].text=diyarPinNo[i].text=b.id.ToString();
                diyarAd[i].text=b.ad+(acik?"":" · Kilitli");
                diyarAlt[i].text=b.durum+" · "+b.bonus;
            }
            diyarPano.gameObject.SetActive(true);
            return true;
        }
    }
}
