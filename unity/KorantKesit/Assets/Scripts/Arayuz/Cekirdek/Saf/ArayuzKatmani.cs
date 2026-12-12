namespace Korant.Arayuz
{
    /// <summary>Kök tuvalin katmanları; her biri ayrı (iç) Canvas'tır ve bu sırayla üst üste çizilir.</summary>
    public enum ArayuzKatmani
    {
        /// <summary>Tam ekran arka plan görselleri (tıklama almaz).</summary>
        Arka = 0,
        /// <summary>Ana ekranlar (hub, savaş arayüzü).</summary>
        Ekran = 1,
        /// <summary>Pencereler (web #win).</summary>
        Pencere = 2,
        /// <summary>Modallar (web #modal).</summary>
        Modal = 3,
        /// <summary>Bildirim / tost şeritleri.</summary>
        Bildirim = 4,
        /// <summary>En üst: yükleme perdesi, sürükleme hayaleti, hata.</summary>
        Ust = 5,
    }
}
