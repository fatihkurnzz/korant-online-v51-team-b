using UnityEngine;

namespace Korant.Arayuz
{
    /// <summary>
    /// Prefab/şablondan bileşen havuzu. Alınca SetActive(true), bırakınca SetActive(false) ve ebeveyn altında bekler.
    /// (Liste satırı gibi küçük öğeler için; sık açılıp kapanan EKRANLAR havuzlanmaz, Canvas.enabled ile gizlenir.)
    /// </summary>
    public sealed class BilesenHavuzu<T> : Havuz<T> where T : Component
    {
        public BilesenHavuzu(T sablon, Transform ebeveyn, int baslangicKapasitesi = 16, int azami = 1000)
            : base(
                () =>
                {
                    var o = Object.Instantiate(sablon, ebeveyn, false);
                    o.gameObject.SetActive(false);
                    return o;
                },
                o => o.gameObject.SetActive(true),
                o => o.gameObject.SetActive(false),
                o =>
                {
                    if (o != null) Object.Destroy(o.gameObject);
                },
                baslangicKapasitesi,
                azami)
        {
            Sablon = sablon;
        }

        public T Sablon { get; }
    }
}
