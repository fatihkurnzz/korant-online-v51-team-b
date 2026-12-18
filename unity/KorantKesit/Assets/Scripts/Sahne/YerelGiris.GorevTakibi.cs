using System;
using System.Threading.Tasks;
using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        [Serializable] class TakipHedefi
        {
            public string ad,etiket,hedef,gorev;
            public float ilerleme;
            public bool hazir;
        }

        [Serializable] class TakipBilgisi
        {
            public TakipHedefi ana;
            public TakipHedefi[] gunluk;
            public int hazir;
            public long son;
        }

        const string TakipAnahtari="dd_qtrk";
        bool takipAcik;
        long takipDene;
        TakipBilgisi izlenen;
        readonly RectTransform[] takipTus=new RectTransform[7], takipDolum=new RectTransform[7];
        readonly Text[] takipMetni=new Text[7];
        TakipHedefi IzlenenHedef(int i)=>i==0?izlenen.ana:izlenen.gunluk[i-3];

        void TakipKur(Transform kok)
        {
            takipAcik=PlayerPrefs.GetInt(TakipAnahtari,0)==1;
            for(int i=0;i<takipTus.Length;i++)
            {
                int n=i;
                var go=Tus(kok,i==0?"Ana görev":i==1?"Görevleri aç":i==2?"Tümü":"Günlük görev",
                    0,0,1,1,()=>TakipSec(n),()=>n<3,punto:i==1?27:21);
                var r=takipTus[i]=(RectTransform)go.transform;
                takipMetni[i]=go.GetComponentInChildren<Text>();
                go.SetActive(false);
                if(i==1 || i==2) continue;
                var iz=Alan(r,"Görev ilerlemesi",.055f,.055f,.89f,.038f);
                var zemin=iz.gameObject.AddComponent<Image>();
                zemin.color=new Color(.06f,.045f,.03f);
                zemin.raycastTarget=false;
                takipDolum[i]=Alan(iz,"İlerleme",0,0,1,1);
                var dolu=takipDolum[i].gameObject.AddComponent<Image>();
                dolu.color=Altin;
                dolu.raycastTarget=false;
                takipMetni[i].rectTransform.anchorMin=new Vector2(.035f,.11f);
            }
        }

        void TakipSec(int i)
        {
            if(izlenen==null) return;
            if(i==1)
            {
                takipAcik=!takipAcik;
                PlayerPrefs.SetInt(TakipAnahtari,takipAcik?1:0);
                PlayerPrefs.Save();
                TakipYaz(izlenen);
                return;
            }
            if(i==2 || Simdi>=izlenen.son) { Ac("gorevOzet"); return; }
            var kart=IzlenenHedef(i);
            Calistir(async ()=>{
                gecmis.Clear();
                await Getir(kart.hedef,gorev:kart.hedef=="quests"?kart.gorev:null);
            });
        }

        async Task TakipYenile()
        {
            // Gün değişiminde açık menüleri elleme. Hata durumunda her karede ping gönderme.
            takipDene=Simdi+30000;
            var r=await dunya.Gonder(ekran,oyuncu,"{\"type\":\"ping\"}",Simdi,Tohum);
            if(!Basarili(r)) return;
            kayitDurumu=r.DurumJson;
            await SehirOku();
        }

        void TakipYaz(TakipBilgisi b)
        {
            if(b?.ana==null || b.gunluk==null || b.son<=0) b=null;
            takipDene=b?.son??0;
            izlenen=b;
            if(b!=null)
            {
                takipMetni[1].text=takipAcik?"−":b.hazir==0?"+":"+  "+(b.hazir>9?"9+":b.hazir.ToString());
                void Yaz(int i)
                {
                    var kart=IzlenenHedef(i);
                    takipMetni[i].text=(i==0?"Ana görev · ":"")+kart.ad+
                        (string.IsNullOrEmpty(kart.etiket)?"":"  ·  "+kart.etiket);
                    takipDolum[i].anchorMax=new Vector2(Mathf.Clamp01(kart.ilerleme),1);
                }
                Yaz(0);
                for(int i=0;i<Math.Min(4,b.gunluk.Length);i++) Yaz(i+3);
            }
            if(ortam) HaritaCiz();
        }

        SehirHaritasi.Serit TakipBoyutu()
        {
            bool goster=izlenen!=null && rota.Yer==0;
            int adet=goster && takipAcik?izlenen.gunluk.Length:-1;
            var s=new SehirHaritasi.Serit(guvenli.width,guvenli.height,yerlesim.Yon,yerlesim.SohbetGizli,goster,adet);
            for(int i=0;i<takipTus.Length;i++)
            {
                var r=takipTus[i];
                bool ac=i<s.TakipAdet;
                if(r.gameObject.activeSelf!=ac) r.gameObject.SetActive(ac);
                if(!ac) continue;
                var a=s.TakipAlani(i);
                r.anchorMin=new Vector2(a.x,a.y);
                r.anchorMax=new Vector2(a.x+a.w,a.y+a.h);
            }
            return s;
        }
    }
}
