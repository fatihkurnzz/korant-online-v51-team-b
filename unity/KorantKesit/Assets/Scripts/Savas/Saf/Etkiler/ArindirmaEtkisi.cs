namespace Korant.Savas
{
    /// <summary>{ k:'cleanse', u } — zararlılar temizlendi (hangileri olduğu olayda yok; adım sonu anlık görüntüsü eşitler).</summary>
    public sealed class ArindirmaEtkisi : SavasEtkisi
    {
        public ArindirmaEtkisi() : base(EtkiTuru.Arindirma) { }
    }
}
