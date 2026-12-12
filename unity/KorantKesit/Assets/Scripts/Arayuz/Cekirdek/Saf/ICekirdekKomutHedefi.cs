namespace Korant.Arayuz
{
    /// <summary>Arayüz çekirdeğinin kendi karşıladığı web komutlarının hedefi (EkranYoneticisi uygular).</summary>
    public interface ICekirdekKomutHedefi
    {
        /// <summary>web ACT.closeModal</summary>
        void ModalKapat();
        /// <summary>web ACT.closeWin</summary>
        void PencereKapat();
        /// <summary>web ACT.yes (confirmBox onayı)</summary>
        void Onayla();
        /// <summary>web ACT.tab (d.id)</summary>
        void SekmeSec(string sekmeId);
    }
}
