// CSS border-image karşılığı: yatay ve dikey kenarlar için AYRI piksel çarpanlı dokuz dilim.
// uGUI Image.Sliced tek pixelsPerUnitMultiplier kullanır; web'de kenar kalınlığı dilimden bağımsızdır:
//   düğme dilim 34/88 px, kalınlık 14 CSS px (28 birim) → dikey çarpan 34/28 = 1,214, yatay 88/28 = 3,143;
//   sekme dilim 22/64, kalınlık 16 birim → 1,375 / 4.
// Çizim kalınlığı = sprite.border / (pixelsPerUnit × çarpan). Ayrıca border-image-outset (taşma), CSS çakışma kuralı ve
// "round" tekrar (pencere çerçevesi). Mesh hesabı saf sınıfta: DilimMeshHesabi (ArayuzTest'te sınanır).
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Sprites;
using UnityEngine.UI;

namespace Korant.Arayuz.Bilesenler
{
    [AddComponentMenu("Korant/UI/Çift Ölçekli Dilim")]
    public class CiftOlcekliDilim : Image
    {
        [Tooltip("Kenar başına piksel çarpanı (sol, alt, sağ, üst): çizim = border / (pixelsPerUnit × çarpan).")]
        [SerializeField] Vector4 _carpanLBRT = Vector4.one;
        [Tooltip("border-image-outset, birim (sol, alt, sağ, üst).")]
        [SerializeField] Vector4 _tasmaLBRT;
        [SerializeField] bool _dolgu = true;
        [SerializeField] DilimTekrari _yatayTekrar = DilimTekrari.Esnet;
        [SerializeField] DilimTekrari _dikeyTekrar = DilimTekrari.Esnet;

        static readonly List<DilimDortgeni> Hucreler = new List<DilimDortgeni>(64);

        /// <summary>Sol/sağ kenar çarpanı.</summary>
        public float YatayCarpan
        {
            get => _carpanLBRT.x;
            set
            {
                _carpanLBRT.x = _carpanLBRT.z = value;
                SetVerticesDirty();
            }
        }

        /// <summary>Alt/üst kenar çarpanı.</summary>
        public float DikeyCarpan
        {
            get => _carpanLBRT.y;
            set
            {
                _carpanLBRT.y = _carpanLBRT.w = value;
                SetVerticesDirty();
            }
        }

        public Vector4 CarpanLBRT
        {
            get => _carpanLBRT;
            set
            {
                _carpanLBRT = value;
                SetVerticesDirty();
            }
        }

        public Vector4 TasmaLBRT
        {
            get => _tasmaLBRT;
            set
            {
                _tasmaLBRT = value;
                SetVerticesDirty();
            }
        }

        public bool Dolgu
        {
            get => _dolgu;
            set
            {
                _dolgu = value;
                SetVerticesDirty();
            }
        }

        /// <summary>Tema stilini uygular: çarpanlar jetondaki çizim kalınlığından (dilim / kalınlık) hesaplanır.</summary>
        public void StilUygula(DilimStili s)
        {
            sprite = s.sprite;
            type = Type.Simple; // mesh tamamen OnPopulateMesh'te; Image'ın kendi dilimlemesi kullanılmaz
            float ppu = pixelsPerUnit;
            _carpanLBRT = new Vector4(
                Carpan(s.dilimLBRT.x, s.cizimLBRT.x, ppu), Carpan(s.dilimLBRT.y, s.cizimLBRT.y, ppu),
                Carpan(s.dilimLBRT.z, s.cizimLBRT.z, ppu), Carpan(s.dilimLBRT.w, s.cizimLBRT.w, ppu));
            _tasmaLBRT = s.tasmaLBRT;
            _dolgu = s.dolgu;
            _yatayTekrar = s.yatay;
            _dikeyTekrar = s.dikey;
            SetAllDirty();
        }

        static float Carpan(float dilimPx, float cizimBirim, float ppu) =>
            cizimBirim <= 0 || ppu <= 0 ? 1f : (float)DilimMeshHesabi.Carpan(dilimPx, cizimBirim, ppu);

        protected override void OnPopulateMesh(VertexHelper vh)
        {
            var sp = overrideSprite;
            if (sp == null)
            {
                base.OnPopulateMesh(vh);
                return;
            }

            vh.Clear();
            var r = GetPixelAdjustedRect();
            var dis = DataUtility.GetOuterUV(sp);
            var ic = DataUtility.GetInnerUV(sp);
            var b = sp.border; // sol, alt, sağ, üst (doku px)
            float ppu = pixelsPerUnit;
            var d = new DilimGirdisi
            {
                X = r.x, Y = r.y, G = r.width, Yuk = r.height,
                CizimSol = DilimMeshHesabi.CizimKalinligi(b.x, ppu, _carpanLBRT.x),
                CizimAlt = DilimMeshHesabi.CizimKalinligi(b.y, ppu, _carpanLBRT.y),
                CizimSag = DilimMeshHesabi.CizimKalinligi(b.z, ppu, _carpanLBRT.z),
                CizimUst = DilimMeshHesabi.CizimKalinligi(b.w, ppu, _carpanLBRT.w),
                TasmaSol = _tasmaLBRT.x, TasmaAlt = _tasmaLBRT.y, TasmaSag = _tasmaLBRT.z, TasmaUst = _tasmaLBRT.w,
                U0 = dis.x, V0 = dis.y, U1 = dis.z, V1 = dis.w,
                IcU0 = ic.x, IcV0 = ic.y, IcU1 = ic.z, IcV1 = ic.w,
                DilimSol = b.x, DilimAlt = b.y, DilimSag = b.z, DilimUst = b.w,
                DokuG = sp.rect.width, DokuYuk = sp.rect.height,
                Dolgu = _dolgu, YatayTekrar = _yatayTekrar, DikeyTekrar = _dikeyTekrar,
            };
            DilimMeshHesabi.Hesapla(d, Hucreler);
            Color32 c = color;
            foreach (var h in Hucreler)
            {
                int i = vh.currentVertCount;
                vh.AddVert(new Vector3((float)h.X0, (float)h.Y0), c, new Vector4((float)h.U0, (float)h.V0));
                vh.AddVert(new Vector3((float)h.X0, (float)h.Y1), c, new Vector4((float)h.U0, (float)h.V1));
                vh.AddVert(new Vector3((float)h.X1, (float)h.Y1), c, new Vector4((float)h.U1, (float)h.V1));
                vh.AddVert(new Vector3((float)h.X1, (float)h.Y0), c, new Vector4((float)h.U1, (float)h.V0));
                vh.AddTriangle(i, i + 1, i + 2);
                vh.AddTriangle(i + 2, i + 3, i);
            }
        }

#if UNITY_EDITOR
        protected override void OnValidate()
        {
            base.OnValidate();
            SetVerticesDirty();
        }
#endif
    }
}
