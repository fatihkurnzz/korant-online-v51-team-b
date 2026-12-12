namespace Korant.Arayuz
{
    /// <summary>Geri tuşunun (Android geri, masaüstünde Esc) ne yaptığı.</summary>
    public enum GeriSonucu
    {
        /// <summary>Üstteki modal ya da ekran geri isteğini kendisi karşıladı (GeriIstendi true döndü).</summary>
        Islendi,
        /// <summary>Açık modal kapandı.</summary>
        ModalKapandi,
        /// <summary>Yığının üstündeki ekran kapandı.</summary>
        EkranKapandi,
        /// <summary>Kapatılacak bir şey yok (kök ekrandayız): çağıran çıkış onayı gibi bir şey gösterebilir.</summary>
        Kokte,
    }
}
