// Örnek yöneticisi yalnız Kesit sahnesine aittir. Diğer sahneler kendi akışlarını yönetir.
using UnityEngine;

namespace Korant.Sahne
{
    public static class KesitBaslatici
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
        static void KaliteyiAyarla()
        {
            KaliteYonetici.Baslat();
        }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Kur()
        {
            if (UnityEngine.SceneManagement.SceneManager.GetActiveScene().path != "Assets/Scenes/Kesit.unity") return;
            if (Object.FindAnyObjectByType<YerelGiris>() != null) return;
            if (Object.FindAnyObjectByType<KesitYonetici>() != null) return;
            new GameObject("KesitYonetici").AddComponent<KesitYonetici>();
        }
    }
}
