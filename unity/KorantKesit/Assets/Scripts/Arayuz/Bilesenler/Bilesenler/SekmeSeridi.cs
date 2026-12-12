// Web nav.tabs: PencereAyari.Sekmeler'den havuzlu Sekme listesi (BilesenHavuzu; yeniden çizimde Instantiate yok).
// Sekmeler arası boşluk jetonda yok (ham ölçüm gap 0): vitrin_duzeni.json'dan türetilen "sekme.serit.aralik".
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Arayuz.Bilesenler
{
    [ExecuteAlways]
    [AddComponentMenu("Korant/UI/Sekme Şeridi")]
    [RequireComponent(typeof(VerticalLayoutGroup))]
    public sealed class SekmeSeridi : TemaliBilesen
    {
        [Tooltip("Havuz şablonu (pasif çocuk).")]
        [SerializeField] Sekme _sablon;
        [SerializeField] LayoutElement _yerlesim;

        readonly List<Sekme> _etkin = new List<Sekme>();
        BilesenHavuzu<Sekme> _havuz;

        public IReadOnlyList<Sekme> Sekmeler => _etkin;

        public void Bagla(Sekme sablon, LayoutElement yerlesim)
        {
            _sablon = sablon;
            _yerlesim = yerlesim;
        }

        BilesenHavuzu<Sekme> Havuz
        {
            get
            {
                if (_havuz == null && _sablon != null)
                {
                    _sablon.gameObject.SetActive(false);
                    _havuz = new BilesenHavuzu<Sekme>(_sablon, transform);
                }

                return _havuz;
            }
        }

        /// <summary>Sekmeleri kurar; secili = PencereAyari.Sekme.</summary>
        public void Kur(IReadOnlyList<SekmeAyari> sekmeler, string secili)
        {
            var havuz = Havuz;
            if (havuz == null) return;
            foreach (var s in _etkin) havuz.Birak(s);
            _etkin.Clear();
            if (sekmeler == null) return;
            foreach (var a in sekmeler)
            {
                var s = havuz.Al();
                s.transform.SetAsLastSibling();
                s.Ayarla(a, a.Id == secili);
                _etkin.Add(s);
            }
        }

        protected override void TemaUygula(TemaVarligi tema)
        {
            var grup = GetComponent<VerticalLayoutGroup>();
            grup.spacing = tema.Olcu("sekme.serit.aralik");
            grup.childControlWidth = grup.childControlHeight = true;
            grup.childForceExpandWidth = true;
            grup.childForceExpandHeight = false;
            grup.childAlignment = TextAnchor.UpperLeft;
            var s = tema.Bul("sekme.serit", "normal", "serit");
            if (_yerlesim != null && s != null)
            {
                _yerlesim.minWidth = ParcaStili.Ya(s.enAz.x, -1f);
                _yerlesim.preferredWidth = ParcaStili.Ya(s.sabit.x, s.boyut.x);
            }
        }
    }
}
