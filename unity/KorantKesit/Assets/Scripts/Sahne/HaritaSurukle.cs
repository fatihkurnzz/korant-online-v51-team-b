using System;
using UnityEngine;
using UnityEngine.EventSystems;

namespace Korant.Sahne
{
    // Üst nesne sürüklemeyi alınca EventSystem alt düğmenin tıklamasını iptal eder.
    public sealed class HaritaSurukle : MonoBehaviour, IDragHandler
    {
        public Action<Vector2> Kaydir;
        public void OnDrag(PointerEventData e)
        {
            e.eligibleForClick=false;
            Kaydir?.Invoke(e.delta);
        }
    }
}
