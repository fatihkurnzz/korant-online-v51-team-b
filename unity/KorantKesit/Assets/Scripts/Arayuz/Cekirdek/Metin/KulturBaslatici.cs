// Açılışta iş parçacığı kültürünü InvariantCulture yapar: cihaz dili Türkçe olduğunda float.Parse("1.5"), ToString() ve
// ToUpper() gibi kültüre bağlı çağrılar sessizce farklı sonuç vermesin. Oyuncuya görünen sayı ve büyük harf MetinYardimci'dedir.
using System.Globalization;
using UnityEngine;

namespace Korant.Arayuz
{
    public static class KulturBaslatici
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]
        static void Baslat()
        {
            Uygula();
        }

        /// <summary>Kültürü InvariantCulture yapar (açılışta kendiliğinden çağrılır; testler ve araçlar elle çağırabilir).</summary>
        public static void Uygula()
        {
            var k = CultureInfo.InvariantCulture;
            CultureInfo.DefaultThreadCurrentCulture = k;
            CultureInfo.DefaultThreadCurrentUICulture = k;
            CultureInfo.CurrentCulture = k;
            CultureInfo.CurrentUICulture = k;
        }
    }
}
