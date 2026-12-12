// Sprite'sız CSS kutusu: box-shadow (dış/iç), background-color, linear/radial-gradient katmanları, düz kenarlık,
// clip-path polygon. Vertex renkli mesh KutuMeshHesabi'nda (saf, ArayuzTest'te sınanır). Doku yok: ortak UI malzemesi.
// Bulanık gölgeler yaklaşık (doğrusal alfa halkası); gradyanlar durak/ızgara noktalarında doğrusal ara değer.
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Arayuz.Bilesenler
{
    [AddComponentMenu("Korant/UI/Kutu Grafik")]
    [RequireComponent(typeof(CanvasRenderer))]
    public class KutuGrafik : MaskableGraphic
    {
        [SerializeField] KutuStili _stil = new KutuStili();
        [Tooltip("Eksene hizalı olmayan gradyanlar için ızgara bölmesi (kenar başına).")]
        [SerializeField, Range(4, 64)] int _izgara = 24;

        static readonly RenkliMesh Mesh = new RenkliMesh();

        public KutuStili Stil
        {
            get => _stil;
            set
            {
                if (ReferenceEquals(_stil, value)) return;
                _stil = value ?? new KutuStili();
                SetVerticesDirty();
            }
        }

        protected KutuGrafik()
        {
            useLegacyMeshGeneration = false;
        }

        protected override void OnPopulateMesh(VertexHelper vh)
        {
            vh.Clear();
            if (_stil == null || _stil.Bos) return;
            var r = GetPixelAdjustedRect();
            KutuMeshHesabi.Uret(_stil.Model(), r.width, r.height, Mesh, _izgara);
            var carpan = color;
            for (int i = 0; i < Mesh.Konum.Count; i++)
            {
                var n = Mesh.Konum[i];
                var c = Donustur.Renk(Mesh.Renk[i]) * carpan;
                vh.AddVert(new Vector3(r.xMin + (float)n.X, r.yMax - (float)n.Y), c, Vector4.zero);
            }

            // y ekseni çevrildiği için sarım yönü ters: uGUI çift yüzlü çizer (Cull Off), yine de tutarlı kalsın diye çevrilir
            for (int i = 0; i + 2 < Mesh.Ucgen.Count; i += 3) vh.AddTriangle(Mesh.Ucgen[i], Mesh.Ucgen[i + 2], Mesh.Ucgen[i + 1]);
        }

#if UNITY_EDITOR
        protected override void OnValidate()
        {
            base.OnValidate();
            _stil?.ModeliSifirla();
            SetVerticesDirty();
        }
#endif
    }
}
