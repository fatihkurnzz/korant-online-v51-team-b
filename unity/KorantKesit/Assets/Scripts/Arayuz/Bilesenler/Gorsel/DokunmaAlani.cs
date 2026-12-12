// Görünmez, genişletilmiş ışın hedefi: görsel küçük olsa da dokunma alanı en az tema.DokunmaEnAz (jeton 88 birim = 44 CSS px).
// Mesh üretmez (çizim maliyeti yok); Selectable'ın targetGraphic'i olarak tıklamayı alır. Ebeveynini doldurur ve
// eksik kalan kadar her yöne taşar (web: .btn::after { top/bottom: -12.5px } görünmez genişletme).
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Arayuz.Bilesenler
{
    [AddComponentMenu("Korant/UI/Dokunma Alanı")]
    [RequireComponent(typeof(CanvasRenderer))]
    public sealed class DokunmaAlani : Graphic
    {
        [SerializeField] float _enAz = 88f;

        public float EnAz
        {
            get => _enAz;
            set
            {
                _enAz = value;
                Ayarla();
            }
        }

        protected override void OnEnable()
        {
            base.OnEnable();
            raycastTarget = true;
            Ayarla();
        }

        public override void SetMaterialDirty() { }

        public override void SetVerticesDirty() { }

        protected override void OnPopulateMesh(VertexHelper vh) => vh.Clear();

        protected override void OnTransformParentChanged()
        {
            base.OnTransformParentChanged();
            Ayarla();
        }

        /// <summary>Ebeveyn boyutu değişince çağrılır (bileşenler OnRectTransformDimensionsChange'te çağırır).</summary>
        public void Ayarla()
        {
            var rt = rectTransform;
            if (!(rt.parent is RectTransform ebeveyn)) return;
            var boyut = ebeveyn.rect.size;
            var (yatay, dikey) = DokunmaAlaniHesabi.Pay(boyut.x, boyut.y, _enAz);
            rt.anchorMin = Vector2.zero;
            rt.anchorMax = Vector2.one;
            rt.pivot = new Vector2(0.5f, 0.5f);
            rt.offsetMin = new Vector2(-(float)yatay, -(float)dikey);
            rt.offsetMax = new Vector2((float)yatay, (float)dikey);
        }
    }
}
