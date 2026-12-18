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

        public string halk,sinif,cins;
        [Tooltip("Tüm silah ve zırhları kapsayan sabit kadraj, prefab köküne göre.")]
        public Bounds kadraj;
        public Secenek[] secenekler=Array.Empty<Secenek>();

        readonly HashSet<GameObject> gorunen=new HashSet<GameObject>();

        public bool Uygun(DonanimPlani plan)
        {
            if(string.IsNullOrEmpty(cins) || plan.halk!=halk || plan.sinif!=sinif || plan.cins!=cins ||
                !(kadraj.size.x>0 && kadraj.size.y>0 && kadraj.size.z>0) || secenekler==null) return false;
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
                    if(!Array.Exists(secenekler,s=>s.yuva==p.yuva && s.taban==p.taban)) return false;
                return true;
            }
            if(!Tam(plan.mevcut)) return false;
            foreach(var secim in plan.secimler) if(!Tam(secim.parcalar)) return false;
            return true;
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
