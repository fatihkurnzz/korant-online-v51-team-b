using System;
using UnityEditor;
using UnityEngine;

namespace Korant.SahneEditor
{
    public sealed class YerelSesAktarici : AssetPostprocessor
    {
        void OnPreprocessAudio()
        {
            const string kok="Assets/_Korant/Ses/Resources/ses/";
            if(!assetPath.StartsWith(kok,StringComparison.Ordinal)) return;
            var aktarici=(AudioImporter)assetImporter;
            var ayar=aktarici.defaultSampleSettings;
            bool efekt=assetPath.StartsWith(kok+"sfx/",StringComparison.Ordinal);
            bool replik=assetPath.StartsWith(kok+"npc/",StringComparison.Ordinal);
            ayar.loadType=efekt ? AudioClipLoadType.DecompressOnLoad :
                replik ? AudioClipLoadType.CompressedInMemory : AudioClipLoadType.Streaming;
            ayar.compressionFormat=efekt ? AudioCompressionFormat.ADPCM : AudioCompressionFormat.Vorbis;
            ayar.quality=.72f;
            ayar.preloadAudioData=efekt;
            aktarici.defaultSampleSettings=ayar;
        }
    }
}
