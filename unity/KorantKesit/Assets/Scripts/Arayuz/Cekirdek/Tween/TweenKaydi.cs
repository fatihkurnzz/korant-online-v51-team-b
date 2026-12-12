using System;
using UnityEngine;

namespace Korant.Arayuz
{
    /// <summary>Tween çalıştırıcısının iç kaydı (struct: dizide yerinde tutulur, tahsis yok).</summary>
    internal struct TweenKaydi
    {
        public TweenTuru Tur;
        public UnityEngine.Object Hedef;
        public Vector4 Bas;
        public Vector4 Son;
        public KubikBezier Egri;
        public float Sure;
        public float Gecikme;
        public float Gecen;
        public bool Basladi;
        public bool BuKareEklendi;
        public Action Tamam;
        public Action<float> Guncelle;
    }
}
