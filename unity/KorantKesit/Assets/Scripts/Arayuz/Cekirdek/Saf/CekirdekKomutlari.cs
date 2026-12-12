using System;

namespace Korant.Arayuz
{
    /// <summary>Çekirdeğin kaydettiği komutlar; adlar web ACT adlarıyla birebir aynıdır (oyun-son/js/ui-core.js).</summary>
    public static class CekirdekKomutlari
    {
        public const string ModalKapat = "closeModal";
        public const string PencereKapat = "closeWin";
        public const string Onayla = "yes";
        public const string Sekme = "tab";

        public static void Kaydet(KomutTablosu tablo, ICekirdekKomutHedefi hedef)
        {
            if (tablo == null) throw new ArgumentNullException(nameof(tablo));
            if (hedef == null) throw new ArgumentNullException(nameof(hedef));
            tablo.Kaydet(ModalKapat, _ => hedef.ModalKapat());
            tablo.Kaydet(PencereKapat, _ => hedef.PencereKapat());
            tablo.Kaydet(Onayla, _ => hedef.Onayla());
            tablo.Kaydet(Sekme, v => hedef.SekmeSec(v.Arg));
        }
    }
}
