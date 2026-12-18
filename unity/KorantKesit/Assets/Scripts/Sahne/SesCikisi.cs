using Korant.Motor;
using UnityEngine;

namespace Korant.Sahne
{
    // Mevcut dinleyicide, müzik ve efektler birleştirildikten sonra uygula.
    [DisallowMultipleComponent, RequireComponent(typeof(AudioListener))]
    public sealed class SesCikisi : MonoBehaviour
    {
        volatile bool tekKanal;
        void OnEnable() => tekKanal=new ErisimAyarlari(PlayerPrefs.GetInt).TekKanal;
        public void Uygula(bool mono) => tekKanal=mono;

        void OnAudioFilterRead(float[] data,int channels)
        {
            if(tekKanal) TekKanal.Karistir(data,channels);
        }
    }
}
