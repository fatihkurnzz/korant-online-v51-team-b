#ifndef KORANT_EK_ISIK
#define KORANT_EK_ISIK
// URP Forward, ortak nesne başına ışık sınırını kullanır.
// Düşükte verteks başına, Orta ve Yüksekte piksel başına.
half3 KorantEkIsik(float3 konum, half3 normal, half3 kose)
{
    #if defined(_ADDITIONAL_LIGHTS)
        half3 toplam = 0;
        uint adet = GetAdditionalLightsCount();
        LIGHT_LOOP_BEGIN(adet)
            Light l = GetAdditionalLight(lightIndex, konum);
            toplam += LightingLambert(l.color * l.distanceAttenuation, l.direction, normal);
        LIGHT_LOOP_END
        return toplam;
    #else
        return kose;
    #endif
}
#endif
