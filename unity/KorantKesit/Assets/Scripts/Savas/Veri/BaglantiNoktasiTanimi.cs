using System;
using UnityEngine;

namespace Korant.Savas
{
    /// <summary>
    /// Efekt bağlantı noktası (el/silah/göğüs/baş/ayak). Kemik önceliği: Humanoid Animator'da insansiKemik → kemikAdi (ad SONEKİ;
    /// ör. "RightHand" hem "mixamorig:RightHand" hem "RightHand" ile eşleşir) → model kökünde yukseklikOrani × boy.
    /// </summary>
    [Serializable]
    public sealed class BaglantiNoktasiTanimi
    {
        [SerializeField] private BaglantiNoktasi nokta;
        [SerializeField] private HumanBodyBones insansiKemik = HumanBodyBones.LastBone;
        [SerializeField] private string kemikAdi;
        [SerializeField] private Vector3 ofset;
        [Range(0f, 1.5f)] [SerializeField] private float yukseklikOrani = 0.5f;

        public BaglantiNoktasiTanimi() { }

        public BaglantiNoktasiTanimi(BaglantiNoktasi nokta, HumanBodyBones insansiKemik, string kemikAdi, float yukseklikOrani, Vector3 ofset)
        {
            this.nokta = nokta;
            this.insansiKemik = insansiKemik;
            this.kemikAdi = kemikAdi;
            this.yukseklikOrani = yukseklikOrani;
            this.ofset = ofset;
        }

        public BaglantiNoktasi Nokta => nokta;
        public HumanBodyBones InsansiKemik => insansiKemik;
        public string KemikAdi => kemikAdi;
        public Vector3 Ofset => ofset;
        public float YukseklikOrani => yukseklikOrani;

        /// <summary>Varsayılan insansı (Mixamo/Humanoid) tanımları; ilkel gövdede yükseklik oranları kullanılır.</summary>
        public static BaglantiNoktasiTanimi[] Varsayilan() => new[]
        {
            new BaglantiNoktasiTanimi(BaglantiNoktasi.Ayak, HumanBodyBones.LastBone, null, 0f, Vector3.zero),
            new BaglantiNoktasiTanimi(BaglantiNoktasi.Gogus, HumanBodyBones.Chest, "Spine2", 0.62f, Vector3.zero),
            new BaglantiNoktasiTanimi(BaglantiNoktasi.Bas, HumanBodyBones.Head, "Head", 0.92f, Vector3.zero),
            new BaglantiNoktasiTanimi(BaglantiNoktasi.SagEl, HumanBodyBones.RightHand, "RightHand", 0.5f, new Vector3(0.35f, 0f, 0.1f)),
            new BaglantiNoktasiTanimi(BaglantiNoktasi.SolEl, HumanBodyBones.LeftHand, "LeftHand", 0.5f, new Vector3(-0.35f, 0f, 0.1f)),
            new BaglantiNoktasiTanimi(BaglantiNoktasi.Silah, HumanBodyBones.RightHand, "RightHand", 0.55f, new Vector3(0.35f, 0f, 0.35f)),
        };
    }
}
