using System;
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Sahne
{
    // Yerel giriş nesnesi savaş boyunca açıktır. Ek bir dinleyici oluşturmaz.
    public sealed class YerelSes : MonoBehaviour
    {
        [Serializable] sealed class Olay
        {
            public string ad,yol,metin;
            public float kazanc;
            [NonSerialized] public AudioClip klip;
            [NonSerialized] public float bekle;
        }
        [Serializable] sealed class Liste { public Olay[] olaylar; }
        const string Anahtar="korant.ses.acik";
        readonly Dictionary<string,Olay> olaylar=new Dictionary<string,Olay>();
        readonly AudioSource[] efektler=new AudioSource[8];
        AudioSource muzik,sonuc;
        string istenen,calan;
        bool durdu;
        public bool Acik { get; private set; }

        AudioSource Kaynak()
        {
            var s=gameObject.AddComponent<AudioSource>();
            s.playOnAwake=false;
            s.spatialBlend=0;
            return s;
        }

        void Awake()
        {
            Acik=PlayerPrefs.GetInt(Anahtar,1)!=0;
            muzik=Kaynak();
            muzik.loop=true;
            sonuc=Kaynak();
            for(int i=0;i<efektler.Length;i++) efektler[i]=Kaynak();
            var veri=Resources.Load<TextAsset>("ses/olaylar");
            if(!veri) { Debug.LogWarning("Yerel sesler hazırlanmadı."); return; }
            foreach(var o in JsonUtility.FromJson<Liste>(veri.text).olaylar)
            {
                if(o.yol.StartsWith("ses/sfx/",StringComparison.Ordinal))
                    o.klip=Resources.Load<AudioClip>(o.yol);
                olaylar.Add(o.ad,o);
            }
        }

        public void Degistir()
        {
            Acik=!Acik;
            PlayerPrefs.SetInt(Anahtar,Acik?1:0);
            PlayerPrefs.Save();
            if(!Acik) Durdur();
        }

        public void Muzik(string ad)
        {
            istenen=ad;
            if(sonuc.isPlaying) sonuc.Stop();
        }

        void Update()
        {
            if(!Acik || durdu) return;
            if(calan!=istenen)
            {
                muzik.volume=Mathf.MoveTowards(muzik.volume,0,Time.unscaledDeltaTime);
                if(muzik.isPlaying && muzik.volume>0) return;
                muzik.Stop();
                calan=istenen;
                if(calan==null || !olaylar.TryGetValue(calan,out var o)) return;
                muzik.clip=Resources.Load<AudioClip>(o.yol);
                muzik.volume=0;
                if(muzik.clip) muzik.Play();
            }
            float hedef=sonuc.isPlaying ? .06f : .22f;
            muzik.volume=Mathf.MoveTowards(muzik.volume,hedef,Time.unscaledDeltaTime*.5f);
        }

        public void Oynat(string ad)
        {
            if(!Acik || durdu || ad==null || !olaylar.TryGetValue(ad,out var o) || o.bekle>Time.unscaledTime) return;
            bool bitis=ad=="bt.victory" || ad=="bt.defeat";
            AudioSource kanal=bitis?sonuc:null;
            if(!bitis) foreach(var s in efektler) if(!s.isPlaying) { kanal=s; break; }
            if(!kanal) return;
            if(!o.klip) o.klip=Resources.Load<AudioClip>(o.yol);
            if(!o.klip) return;
            o.bekle=Time.unscaledTime+(bitis?o.klip.length:.075f);
            kanal.clip=o.klip;
            kanal.volume=Mathf.Clamp01(o.kazanc*(bitis ? .35f : ad.StartsWith("ui.",StringComparison.Ordinal) ? .31f : .42f));
            kanal.Play();
        }

        public void Kes()
        {
            foreach(var s in efektler) s.Stop();
            sonuc.Stop();
        }

        void Durdur()
        {
            Kes();
            muzik.Stop();
            calan=null;
        }

        void OnApplicationPause(bool durakla)
        {
            durdu=durakla;
            if(durdu) Durdur();
        }
    }
}
