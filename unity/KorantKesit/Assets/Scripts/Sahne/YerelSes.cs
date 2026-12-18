using System;
using System.Collections.Generic;
using Korant.Arayuz;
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
        sealed class Dongu
        {
            public AudioSource kanal;
            public string istenen,calan;
            public void Durdur()
            {
                kanal.Stop();
                kanal.clip=null;
                calan=null;
            }
        }

        readonly Dictionary<string,Olay> olaylar=new Dictionary<string,Olay>();
        readonly AudioSource[] efektler=new AudioSource[8];
        readonly SesGrubu[] gruplar=new SesGrubu[8];
        readonly float[] katsayilar=new float[8];
        readonly Dongu muzik=new Dongu(), ortam=new Dongu();
        AudioSource sonuc,konusma;
        bool durdu,kirli;
        float konusmaPayi;
        public readonly SesAyarlari Ayar=new SesAyarlari();
        public readonly GorselSes Gorsel=new GorselSes();
        public ZiyaretSesi Ziyaret { get; private set; }
        public bool Acik=>!Ayar.Sessiz(SesGrubu.Genel);
        public static double An=>Time.realtimeSinceStartupAsDouble;

        AudioSource Kaynak()
        {
            var s=gameObject.AddComponent<AudioSource>();
            s.playOnAwake=false;
            s.spatialBlend=0;
            return s;
        }

        void Awake()
        {
            Ayar.Oku(PlayerPrefs.GetInt);
            Gorsel.Oku(PlayerPrefs.GetInt);
            Ziyaret=new ZiyaretSesi(Konus);
            muzik.kanal=Kaynak();
            ortam.kanal=Kaynak();
            muzik.kanal.loop=ortam.kanal.loop=true;
            sonuc=Kaynak();
            konusma=Kaynak();
            for(int i=0;i<efektler.Length;i++) efektler[i]=Kaynak();
            var veri=Resources.Load<TextAsset>("ses/olaylar");
            if(!veri) { Debug.LogWarning("Yerel sesler hazırlanmadı."); return; }
            foreach(var o in JsonUtility.FromJson<Liste>(veri.text).olaylar)
            {
                if(o.yol.StartsWith("ses/sfx/",StringComparison.Ordinal))
                    o.klip=Resources.Load<AudioClip>(o.yol);
                olaylar.Add(o.ad,o);
            }
            // Kısa kayıtlar Unity'ye özel. Ortak katalog yeniden üretildiğinde korunurlar.
            VurusEkle("swing.bow","yay");
            VurusEkle("hit.spear","mizrak");
            VurusEkle("hit.mace","gurz");
        }

        void VurusEkle(string ad,string dosya)
        {
            string yol="KorantVurus/"+dosya;
            var klip=Resources.Load<AudioClip>(yol);
            if(!klip) { Debug.LogError("Eksik vuruş sesi "+yol); return; }
            olaylar[ad]=new Olay{ad=ad,yol=yol,klip=klip,kazanc=1};
        }

        public void AyarDegisti()
        {
            kirli=true;
            if(Ayar.Kazanc(SesGrubu.Genel)==0) Durdur();
            else
            {
                if(Ayar.Kazanc(SesGrubu.Seslendirme)==0) konusma.Stop();
                if(Ayar.Kazanc(SesGrubu.Savas)==0) sonuc.Stop();
                for(int i=0;i<efektler.Length;i++)
                    if(Ayar.Kazanc(gruplar[i])==0) efektler[i].Stop();
            }
        }
        public void Kaydet()
        {
            if(!kirli) return;
            Ayar.Yaz(PlayerPrefs.SetInt);
            PlayerPrefs.Save();
            kirli=false;
        }

        public bool HanMuzigi => muzik.istenen=="m14_han";

        public void Muzik(string ad)
        {
            muzik.istenen=ad;
            if(sonuc.isPlaying) sonuc.Stop();
        }

        public void Ortam(string ad)=>ortam.istenen=ad;

        void Yurut(Dongu d,float hedef)
        {
            var s=d.kanal;
            if(hedef<=0)
            {
                if(d.calan!=null) d.Durdur();
                return;
            }
            if(d.calan!=d.istenen)
            {
                s.volume=Mathf.MoveTowards(s.volume,0,Time.unscaledDeltaTime);
                if(s.isPlaying && s.volume>0) return;
                d.Durdur();
                d.calan=d.istenen;
                if(d.calan==null || !olaylar.TryGetValue(d.calan,out var o)) return;
                s.clip=Resources.Load<AudioClip>(o.yol);
                s.volume=0;
                if(s.clip) s.Play();
            }
            if(d.calan!=null)
                s.volume=Mathf.MoveTowards(s.volume,hedef,Time.unscaledDeltaTime*(s.volume>hedef?3f:.65f));
        }

        void Update()
        {
            if(!Acik || durdu) return;
            bool replik=konusma.isPlaying;
            Yurut(muzik,Ayar.Kazanc(SesGrubu.Muzik,replik)*(sonuc.isPlaying ? .17f : .63f));
            Yurut(ortam,Ayar.Kazanc(SesGrubu.Ortam,replik)*.55f);
            if(replik) konusma.volume=konusmaPayi*Ayar.Kazanc(SesGrubu.Seslendirme);
            if(sonuc.isPlaying) sonuc.volume=.5f*Ayar.Kazanc(SesGrubu.Savas);
            for(int i=0;i<efektler.Length;i++)
                if(efektler[i].isPlaying) efektler[i].volume=Mathf.Clamp01(katsayilar[i]*Ayar.Kazanc(gruplar[i]));
        }

        bool Konus(string ad)
        {
            float ses=Ayar.Kazanc(SesGrubu.Seslendirme);
            if(durdu || (ses<=0 && !Gorsel.Altyazi) || !olaylar.TryGetValue(ad,out var o)) return false;
            if(!o.klip) o.klip=Resources.Load<AudioClip>(o.yol);
            bool yazildi=Gorsel.Konus(o.metin,o.klip?o.klip.length:0,An);
            if(ses<=0 || !o.klip || o.klip.loadState==AudioDataLoadState.Failed) return yazildi;
            konusma.Stop();
            konusma.clip=o.klip;
            konusmaPayi=.95f*o.kazanc;
            konusma.volume=ses*konusmaPayi;
            konusma.Play();
            return true;
        }

        public void Oynat(string ad)
        {
            if(durdu || ad==null) return;
            Gorsel.Bildir(ad,An);
            ad=GorselSes.Klip(ad);
            if(!olaylar.TryGetValue(ad,out var o) || o.bekle>Time.unscaledTime) return;
            var grup=SesAyarlari.Kanal(ad);
            float ses=Ayar.Kazanc(grup);
            if(ses<=0) return;
            bool bitis=ad=="bt.victory" || ad=="bt.defeat";
            AudioSource kanal=bitis?sonuc:null;
            float katsayi=bitis ? .5f : o.kazanc*(grup==SesGrubu.Arayuz ? .55f : .75f);
            if(!bitis) for(int i=0;i<efektler.Length;i++)
            {
                if(efektler[i].isPlaying) continue;
                kanal=efektler[i];
                gruplar[i]=grup;
                katsayilar[i]=katsayi;
                break;
            }
            if(!kanal) return;
            if(!o.klip) o.klip=Resources.Load<AudioClip>(o.yol);
            if(!o.klip) return;
            o.bekle=Time.unscaledTime+(bitis || ad=="id.siege" || ad=="ui.horn"?o.klip.length:.075f);
            kanal.clip=o.klip;
            kanal.volume=Mathf.Clamp01(katsayi*ses);
            kanal.Play();
        }

        // Geçişte muhafızın başlatma onayı bitirilebilir. Atlamada ise hiçbir ses sürmez.
        public void SavasaGec()
        {
            foreach(var s in efektler) s.Stop();
            sonuc.Stop();
            Ziyaret.Unut();
        }
        public void Kes()
        {
            SavasaGec();
            konusma.Stop();
            Gorsel.Temizle();
        }
        void Durdur()
        {
            // Ses düzeyi sıfıra indiğinde devam eden yazı ve ziyaret süresi korunur.
            foreach(var s in efektler) s.Stop();
            sonuc.Stop();
            konusma.Stop();
            muzik.Durdur();
            ortam.Durdur();
        }
        void OnApplicationPause(bool durakla)
        {
            durdu=durakla;
            if(durdu) { Kaydet(); Durdur(); Ziyaret.Unut(); Gorsel.Temizle(); }
        }
        void OnDestroy()=>Kaydet();
    }
}
