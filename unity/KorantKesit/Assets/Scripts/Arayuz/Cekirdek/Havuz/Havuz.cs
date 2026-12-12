// Genel nesne havuzu: UnityEngine.Pool.ObjectPool<T> sarmalayıcısı (GECIS_REHBERI "Nesne havuzu": standart araç ObjectPool).
// Fark: OnceDoldur ile yükleme sırasında önceden doldurulur; çift bırakma denetimi yalnız editör/geliştirme derlemesinde açıktır.
using System;
using System.Collections.Generic;
using UnityEngine.Pool;

namespace Korant.Arayuz
{
    public class Havuz<T> : IDisposable where T : class
    {
#if UNITY_EDITOR || DEVELOPMENT_BUILD
        const bool CiftBirakmaDenetimi = true;
#else
        const bool CiftBirakmaDenetimi = false;
#endif

        readonly ObjectPool<T> _havuz;

        public Havuz(Func<T> olustur, Action<T> alininca = null, Action<T> birakilinca = null, Action<T> yokEdilince = null,
            int baslangicKapasitesi = 16, int azami = 1000)
        {
            if (olustur == null) throw new ArgumentNullException(nameof(olustur));
            _havuz = new ObjectPool<T>(olustur, alininca, birakilinca, yokEdilince, CiftBirakmaDenetimi, baslangicKapasitesi, azami);
        }

        /// <summary>Dışarıda (alınmış) olan nesne sayısı.</summary>
        public int EtkinSayisi => _havuz.CountActive;

        /// <summary>Havuzda bekleyen nesne sayısı.</summary>
        public int BosSayisi => _havuz.CountInactive;

        public T Al() => _havuz.Get();

        public void Birak(T nesne)
        {
            if (nesne != null) _havuz.Release(nesne);
        }

        /// <summary>Havuzda en az <paramref name="adet"/> boş nesne olacak kadar üretir (yükleme ekranında çağrılır; bir kez geçici liste ayırır).</summary>
        public void OnceDoldur(int adet)
        {
            int eksik = adet - _havuz.CountInactive;
            if (eksik <= 0) return;
            var gecici = new List<T>(eksik);
            for (int i = 0; i < eksik; i++) gecici.Add(_havuz.Get());
            for (int i = 0; i < gecici.Count; i++) _havuz.Release(gecici[i]);
        }

        /// <summary>Havuzdaki boş nesneleri yok eder (dışarıdakilere dokunmaz).</summary>
        public void Temizle() => _havuz.Clear();

        public void Dispose() => _havuz.Dispose();
    }
}
