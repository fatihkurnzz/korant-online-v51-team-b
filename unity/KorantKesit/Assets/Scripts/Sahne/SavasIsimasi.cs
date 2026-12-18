using Korant.Motor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace Korant.Sahne
{
    // Yerel savaşın URP profilinde yalnız ışıma var. Paylaşılan profili değiştirme.
    [DisallowMultipleComponent, RequireComponent(typeof(Camera))]
    public sealed class SavasIsimasi : MonoBehaviour
    {
        ErisimAyarlari ayar;

        void OnEnable()
        {
            ayar=new ErisimAyarlari(PlayerPrefs.GetInt);
            KaliteYonetici.Degisti+=Uygula;
            Uygula(KaliteYonetici.Kademe);
        }

        void OnDisable() => KaliteYonetici.Degisti-=Uygula;

        void Uygula(KaliteKademesi kademe)
        {
            if(!(GraphicsSettings.currentRenderPipeline is UniversalRenderPipelineAsset)) return;
            var veri=GetComponent<Camera>().GetUniversalAdditionalCameraData();
            veri.renderPostProcessing=ayar.IsimaEtkin(kademe!=KaliteKademesi.Dusuk);
        }
    }
}
