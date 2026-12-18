using System;
using System.Collections.Generic;
using Korant.Motor;
using UnityEngine;

namespace Korant.Savas
{
    // Aynı savaş prefabının iskeletine önceden bağlanmış parçalar. Bağ eksikse portre korunur.
    [DisallowMultipleComponent]
    public sealed class DonanimTakimi : MonoBehaviour
    {
        [Serializable]
        public sealed class Secenek
        {
            public string yuva,taban;
            [Tooltip("Kemik soketindeki nesne veya aynı iskeleti kullanan zırh.")]
            public GameObject parca;
            [Tooltip("Modelde görünmeyen takılar için açıkça işaretle.")]
            public bool gorunmez;
        }

        public enum Bolge { Yuz, Sac, Sakal, Beden }
        [Serializable]
        public sealed class Bicim
        {
            public Bolge bolge;
            public int kimlik;
            public GameObject parca;

            public int Secim(KarakterGorunusu g) => bolge switch {
                Bolge.Yuz => g.face, Bolge.Sac => g.GorunenSac,
                Bolge.Sakal => g.GorunenSakal, _ => g.body
            };
        }

        public Bicim[] bicimler=Array.Empty<Bicim>();
        [Tooltip("Yalnız bu renge ayrılmış tek malzemeli yüzeyler.")]
        public Renderer[] ten=Array.Empty<Renderer>(), sac=Array.Empty<Renderer>(), goz=Array.Empty<Renderer>();
        public string halk,sinif,cins;
        [Tooltip("Tüm silah ve zırhları kapsayan sabit kadraj, prefab köküne göre.")]
        public Bounds kadraj;
        public Secenek[] secenekler=Array.Empty<Secenek>();

        readonly HashSet<GameObject> gorunen=new HashSet<GameObject>();

        public bool Uygun(DonanimPlani plan)
        {
            if(plan==null || plan.secimler==null || string.IsNullOrEmpty(cins) || plan.halk!=halk || plan.sinif!=sinif || plan.cins!=cins ||
                !(kadraj.size.x>0 && kadraj.size.y>0 && kadraj.size.z>0) || secenekler==null) return false;
            var g=plan.gorunus;
            if(g!=null && (g.race!=halk || g.cls!=sinif || g.gender!=cins)) return false;
            if(bicimler==null) return false;
            foreach(var b in bicimler)
            {
                if(g==null || b==null || !b.parca || b.parca==gameObject ||
                    !b.parca.transform.IsChildOf(transform)) return false;
                int secim=b.Secim(g);
                if(secim==0 && (b.bolge==Bolge.Sac || b.bolge==Bolge.Sakal)) continue;
                if(!Array.Exists(bicimler,x=>x!=null && x.bolge==b.bolge && x.kimlik==secim)) return false;
            }
            foreach(var s in secenekler)
            {
                if(s==null || string.IsNullOrEmpty(s.yuva) || string.IsNullOrEmpty(s.taban)) return false;
                if(s.gorunmez) { if(s.parca) return false; continue; }
                if(!s.parca || s.parca==gameObject || !s.parca.transform.IsChildOf(transform)) return false;
            }
            // Görünüm değişirken yarım bir takım göstermemek için tüm seçenekleri baştan doğrula.
            bool Tam(DonanimParcasi[] takim)
            {
                if(takim==null) return false;
                foreach(var p in takim)
                    if(p==null || !Array.Exists(secenekler,s=>s.yuva==p.yuva && s.taban==p.taban)) return false;
                return true;
            }
            if(!Tam(plan.mevcut)) return false;
            foreach(var secim in plan.secimler) if(secim==null || !Tam(secim.parcalar)) return false;
            return true;
        }

        public void GorunusAta(KarakterGorunusu g)
        {
            if(g==null) return;
            foreach(var b in bicimler) b.parca.SetActive(b.kimlik==b.Secim(g));
            // Ortak malzemeyi değiştirmeden her örneğe kendi rengini uygula.
            void Boya(Renderer[] yuzeyler,string kod)
            {
                if(yuzeyler==null || yuzeyler.Length==0 || string.IsNullOrEmpty(kod) ||
                    !ColorUtility.TryParseHtmlString(kod,out var renk)) return;
                var blok=new MaterialPropertyBlock();
                foreach(var r in yuzeyler)
                {
                    if(!r || !r.transform.IsChildOf(transform) || !r.sharedMaterial) continue;
                    r.GetPropertyBlock(blok);
                    blok.SetColor(r.sharedMaterial.HasProperty("_BaseColor")?"_BaseColor":"_Color",renk);
                    r.SetPropertyBlock(blok);
                }
            }
            Boya(ten,g.skin);
            Boya(sac,g.hairColor);
            Boya(goz,g.eyeColor);
        }

        public void Goster(DonanimParcasi[] takim)
        {
            // Birden çok taban aynı parçayı kullanabilir.
            gorunen.Clear();
            foreach(var s in secenekler)
            {
                if(s.gorunmez) continue;
                foreach(var p in takim)
                    if(p.yuva==s.yuva && p.taban==s.taban) { gorunen.Add(s.parca); break; }
            }
            foreach(var s in secenekler)
            {
                if(s.gorunmez) continue;
                bool acik=gorunen.Contains(s.parca);
                if(s.parca.activeSelf!=acik) s.parca.SetActive(acik);
            }
        }
    }
}
