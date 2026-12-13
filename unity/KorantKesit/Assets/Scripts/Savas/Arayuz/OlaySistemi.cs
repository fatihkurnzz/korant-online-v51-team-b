// Sahnede EventSystem yoksa kurar (SavasDemo.unity'de yok — SavasSahnesiKurulum EventSystem eklemiyor).
// ArayuzKoku.OlaySisteminiKur ile aynı seçim: Input System paketi kurulu ve etkinse InputSystemUIInputModule, değilse
// StandaloneInputModule. Sahne kurulumu (editör) ve SavasArayuzu.Awake çağırır; ikisi de varsa dokunmaz.
using UnityEngine;
using UnityEngine.EventSystems;

namespace Korant.Savas.Arayuz
{
    public static class OlaySistemi
    {
        /// <summary>Var olanı ya da yeni kurulanı döndürür. ebeveyn null ise sahne kökünde kurulur.</summary>
        public static EventSystem Garanti(Transform ebeveyn)
        {
            if (EventSystem.current != null) return EventSystem.current;
            var mevcut = Object.FindAnyObjectByType<EventSystem>(FindObjectsInactive.Include);
            if (mevcut != null) return mevcut;
            var go = new GameObject("EventSystem", typeof(EventSystem));
            if (ebeveyn != null) go.transform.SetParent(ebeveyn, false);
#if KORANT_INPUT_SYSTEM && ENABLE_INPUT_SYSTEM
            var modul = go.AddComponent<UnityEngine.InputSystem.UI.InputSystemUIInputModule>();
            modul.AssignDefaultActions();
#else
            go.AddComponent<StandaloneInputModule>();
#endif
            return go.GetComponent<EventSystem>();
        }
    }
}
