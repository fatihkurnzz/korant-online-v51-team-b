namespace Korant.Savas
{
    /// <summary>
    /// Özel sunum verisi olmayan becerinin varsayılan sunumu (GECIS_REHBERI "Beceri sunumu verisi": türüne göre varsayılan).
    /// Temel saldırı → saldiri1; yakın dövüşte tek düşmana atılır; destek (karşı tarafa zararsız) → buyu.
    /// </summary>
    public static class VarsayilanBeceriSunumu
    {
        public static BeceriSunumu Sec(SaldiriTarzi tarz, bool temelSaldiri, in HamleNiteligi n)
        {
            if (!n.DusmanaZarar) return new BeceriSunumu(AnimasyonAdi.Buyu, false);
            switch (tarz)
            {
                case SaldiriTarzi.YakinDovus:
                    return new BeceriSunumu(temelSaldiri ? AnimasyonAdi.Saldiri1 : AnimasyonAdi.Saldiri2, n.TekDusmanHedef);
                case SaldiriTarzi.Uzaktan:
                    return new BeceriSunumu(temelSaldiri ? AnimasyonAdi.Saldiri1 : AnimasyonAdi.Saldiri2, false);
                default:
                    return new BeceriSunumu(temelSaldiri ? AnimasyonAdi.Saldiri1 : AnimasyonAdi.Buyu, false);
            }
        }
    }
}
