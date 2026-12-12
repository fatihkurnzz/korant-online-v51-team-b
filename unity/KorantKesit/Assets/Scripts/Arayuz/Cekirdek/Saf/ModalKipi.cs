namespace Korant.Arayuz
{
    /// <summary>Bir modal açılmak istendiğinde ekranda başka bir modal varsa ne yapılacağı.</summary>
    public enum ModalKipi
    {
        /// <summary>Sıraya girer; açık olan kapanınca gösterilir.</summary>
        Kuyruk,
        /// <summary>Açık olanı kapatıp yerine geçer (web showModal davranışı: kutu içeriği değişir).</summary>
        Degistir,
    }
}
