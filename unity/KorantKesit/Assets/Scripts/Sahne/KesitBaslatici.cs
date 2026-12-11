// Sahne yüklendikten sonra KesitYonetici yoksa kurar: kesit hangi sahneden (boş bile olsa) Play'e basılırsa çalışır.
using UnityEngine;

namespace Korant.Sahne
{
    public static class KesitBaslatici
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Kur()
        {
            if (Object.FindAnyObjectByType<KesitYonetici>() != null) return;
            new GameObject("KesitYonetici").AddComponent<KesitYonetici>();
        }
    }
}
