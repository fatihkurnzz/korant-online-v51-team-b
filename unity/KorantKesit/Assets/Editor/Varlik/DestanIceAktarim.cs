using System;
using UnityEditor;
using UnityEngine;

namespace Korant.Varlik
{
    sealed class DestanIceAktarim : AssetPostprocessor
    {
        void OnPreprocessTexture()
        {
            if(!assetPath.StartsWith("Assets/_Korant/Destan/Resources/KorantDestan/",StringComparison.Ordinal)
                || !assetPath.EndsWith(".jpg",StringComparison.Ordinal)) return;
            var d=(TextureImporter)assetImporter;
            d.textureType=TextureImporterType.Default;
            d.npotScale=TextureImporterNPOTScale.None;
            d.mipmapEnabled=false;
            d.isReadable=false;
            d.maxTextureSize=2048;
            d.wrapMode=TextureWrapMode.Clamp;
            d.textureCompression=TextureImporterCompression.Compressed;
            var ayar=d.GetPlatformTextureSettings("Android");
            ayar.overridden=true;
            ayar.format=TextureImporterFormat.ASTC_6x6;
            d.SetPlatformTextureSettings(ayar);
        }
    }
}
