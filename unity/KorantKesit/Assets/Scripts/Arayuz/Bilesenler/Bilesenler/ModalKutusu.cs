// Web showModal() + confirmBox(): #modal > .box > button.x.mx (closeModal) + h2 + .in > p + .mbtns (yes / closeModal).
// ModelliEkran<ModalAyari>: EkranYoneticisi.OnayIste/ModalAc ile açılır; Evet → "yes" (EkranYoneticisi.Onayla),
// Vazgeç ve kapat → "closeModal". Metnin stili TemaBagla (modal.icerik@normal.metin) ile. Düğmeler arası boşluk "modal.icerik.dugme_aralik" (vitrin ölçümünden türetilir).
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Arayuz.Bilesenler
{
    public sealed class ModalAyari
    {
        public string Baslik;
        public string Metin;
        public string EvetEtiketi;
        /// <summary>null → Vazgeç düğmesi gizlenir (tek düğmeli bilgi kutusu).</summary>
        public string VazgecEtiketi;
        public DugmeTuru EvetTuru = DugmeTuru.Birincil;
    }

    [AddComponentMenu("Korant/UI/Modal Kutusu")]
    public class ModalKutusu : ModelliEkran<ModalAyari>
    {
        [SerializeField] Panel _kutu;
        [SerializeField] Panel _baslik;
        [SerializeField] Panel _icerik;
        [SerializeField] TMP_Text _metin;
        [SerializeField] HorizontalLayoutGroup _dugmeSatiri;
        [SerializeField] Dugme _evet;
        [SerializeField] Dugme _vazgec;
        [SerializeField] Dugme _kapat;
        [SerializeField] TemaVarligi _sabitTema;

        public Dugme Evet => _evet;
        public Dugme Vazgec => _vazgec;

        public void Bagla(Panel kutu, Panel baslik, Panel icerik, TMP_Text metin, HorizontalLayoutGroup dugmeSatiri, Dugme evet, Dugme vazgec, Dugme kapat)
        {
            _kutu = kutu;
            _baslik = baslik;
            _icerik = icerik;
            _metin = metin;
            _dugmeSatiri = dugmeSatiri;
            _evet = evet;
            _vazgec = vazgec;
            _kapat = kapat;
        }

        protected override void Bagla(ModalAyari m)
        {
            if (m == null) return;
            if (_baslik != null) _baslik.Metni = m.Baslik;
            if (_metin != null) _metin.text = m.Metin;
            if (_evet != null)
            {
                _evet.Tur = m.EvetTuru;
                _evet.Etiket = m.EvetEtiketi;
                _evet.gameObject.SetActive(!string.IsNullOrEmpty(m.EvetEtiketi));
            }

            if (_vazgec != null)
            {
                _vazgec.Etiket = m.VazgecEtiketi;
                _vazgec.gameObject.SetActive(!string.IsNullOrEmpty(m.VazgecEtiketi));
            }

            AraligiUygula();
        }

        protected override void Awake()
        {
            base.Awake();
            AraligiUygula();
        }

        void AraligiUygula()
        {
            var tema = _sabitTema != null ? _sabitTema : TemaYoneticisi.Bul(this)?.Etkin;
            if (tema != null && _dugmeSatiri != null) _dugmeSatiri.spacing = tema.Olcu("modal.icerik.dugme_aralik");
        }
    }
}
