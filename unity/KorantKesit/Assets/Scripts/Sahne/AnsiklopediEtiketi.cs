using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    [RequireComponent(typeof(Text))]
    public sealed class AnsiklopediEtiketi : MonoBehaviour
    {
        Text etiket;

        void OnEnable()
        {
            etiket=GetComponent<Text>();
            OnRectTransformDimensionsChange();
        }

        void OnRectTransformDimensionsChange()
        {
            if(!etiket) return;
            // Roboto Medium 15 punto ile tam ad 79 birim. Yuvarlamaya da yer bırak.
            etiket.text=etiket.rectTransform.rect.width>=84f?"Ansiklopedi":"Kitap";
        }
    }
}
