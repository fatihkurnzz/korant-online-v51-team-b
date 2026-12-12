// Web .row: dokuz dilim satır + madalyon (sekizgen, ::before/::after) + metin sütunu (başlık, açıklama, liste çipi) +
// sağda küçük düğme (liste.dugme / liste.dugme_onay). Durumlar: normal, kilitli, normal2 (tek satırlık, onaylı düğme).
// Madalyon ile metin arası boşluk jetonda yok → "liste.satir.aralik" (vitrin ölçümünden türetilir).
// Not: satır çerçevesinin clip-path çentikleri (--kp-cut-r*) dokuz dilimde uygulanmaz (dilim sprite'ı zaten kesik köşeli).
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Arayuz.Bilesenler
{
    [ExecuteAlways]
    [AddComponentMenu("Korant/UI/Liste Satırı")]
    public sealed class ListeSatiri : IcerikliBilesen
    {
        public const string BilesenAdi = "liste";

        [SerializeField] GorselDurum _durum = GorselDurum.Normal;
        [SerializeField] ParcaGorseli _madalyon;
        [SerializeField] TMP_Text _madalyonMetni;
        [SerializeField] TMP_Text _baslik;
        [SerializeField] TMP_Text _aciklama;
        [SerializeField] Rozet _cip;
        [SerializeField] Dugme _dugme;

        public GorselDurum Durum
        {
            get => _durum;
            set
            {
                _durum = value;
                Yenile();
            }
        }

        public Dugme Dugme => _dugme;

        public void Bagla(ParcaGorseli madalyon, TMP_Text madalyonMetni, TMP_Text baslik, TMP_Text aciklama, Rozet cip, Dugme dugme)
        {
            _madalyon = madalyon;
            _madalyonMetni = madalyonMetni;
            _baslik = baslik;
            _aciklama = aciklama;
            _cip = cip;
            _dugme = dugme;
        }

        /// <summary>Satırı doldurur. komut: web data-a (ACT adı), arg: data-id. Kilitli satırda düğme devre dışı.</summary>
        public void Ayarla(GorselDurum durum, string baslik, string aciklama, string cip, string dugmeEtiketi, string komut, string arg,
            string madalyonMetni = null)
        {
            _durum = durum;
            Metin(_baslik, baslik);
            Metin(_aciklama, aciklama);
            Metin(_madalyonMetni, madalyonMetni);
            if (_cip != null)
            {
                _cip.gameObject.SetActive(!string.IsNullOrEmpty(cip));
                _cip.Ayarla(RozetTuru.Cip, durum == GorselDurum.Kilitli ? GorselDurum.Kilitli : GorselDurum.Normal, cip, "liste.cip");
            }

            if (_dugme != null)
            {
                _dugme.gameObject.SetActive(!string.IsNullOrEmpty(dugmeEtiketi));
                _dugme.BilesenOzel = durum == GorselDurum.Normal2 ? "liste.dugme_onay" : "liste.dugme";
                _dugme.Etiket = dugmeEtiketi;
                _dugme.interactable = durum != GorselDurum.Kilitli;
                if (_dugme.TryGetComponent<DugmeKomutu>(out var k))
                {
                    k.Komut = komut;
                    k.Arg = arg;
                }
            }

            Yenile();
        }

        protected override void TemaUygula(TemaVarligi tema)
        {
            string d = GorselDurumAdlari.JetonAdi(_durum);
            var s = KokCiz(tema, BilesenAdi, d, "satir");
            if (s == null) return;
            if (_icerik != null && _icerik.TryGetComponent<HorizontalLayoutGroup>(out var grup))
            {
                grup.spacing = tema.Olcu("liste.satir.aralik");
                grup.childAlignment = TextAnchor.MiddleLeft;
            }

            var madalyon = tema.Bul(BilesenAdi, d, "madalyon");
            if (_madalyon != null)
            {
                _madalyon.Uygula(tema, madalyon);
                if (madalyon != null && _madalyon.TryGetComponent<LayoutElement>(out var le))
                {
                    le.minWidth = le.preferredWidth = ParcaStili.Ya(madalyon.sabit.x, madalyon.boyut.x);
                    le.minHeight = le.preferredHeight = ParcaStili.Ya(madalyon.sabit.y, madalyon.boyut.y);
                }

                if (madalyon != null) TemaUygulayici.Yazi(_madalyonMetni, madalyon.yazi, 0f, 1f);
                _madalyon.SonrayiEnUsteAl();
            }

            TemaUygulayici.Yazi(_baslik, tema.Bul(BilesenAdi, d, "baslik")?.yazi ?? s.yazi, 0f, 1f);
            TemaUygulayici.Yazi(_aciklama, tema.Bul(BilesenAdi, d, "aciklama")?.yazi ?? s.yazi, 0f, 1f);
            SonDuzen();
        }

        public override float preferredHeight => KokStili != null && float.IsNaN(KokStili.sabit.y) ? Mathf.Max(base.preferredHeight, KokStili.boyut.y) : base.preferredHeight;
    }
}
