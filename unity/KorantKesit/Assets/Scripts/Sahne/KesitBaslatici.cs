// Açılış: kalite kademesi ve kare hızı ilk sahne yüklenmeden ayarlanır; sahne yüklendikten sonra KesitYonetici yoksa kurulur
// (kesit hangi sahneden — boş bile olsa — Play'e basılırsa çalışır).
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
            if (Object.FindAnyObjectByType<YerelGiris>() != null) return;
            if (Object.FindAnyObjectByType<KesitYonetici>() != null) return;
            new GameObject("KesitYonetici").AddComponent<KesitYonetici>();
        }
    }
}
