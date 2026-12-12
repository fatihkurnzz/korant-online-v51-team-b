// Tek bir Image / TMP alanını tema anahtarına bağlar (ör. özel ekranlarda bir metnin rengi "liste@normal.baslik").
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Arayuz.Bilesenler
{
    public enum TemaAlani
    {
        YaziStili,
        YaziRengi,
        GorselSprite,
        GorselRengi,
        DokuzDilim,
    }

    [ExecuteAlways]
    [DisallowMultipleComponent]
    public sealed class TemaBagla : TemaliBilesen
    {
        [Tooltip("bilesen@durum.parca, ör. liste@normal.baslik")]
        [SerializeField] string _anahtar;
        [SerializeField] TemaAlani _alan = TemaAlani.YaziStili;
        [Tooltip("GorselRengi: kutu zemin rengi; GorselSprite: kaçıncı background sprite'ı (alttan).")]
        [SerializeField] int _katman;

        public string Anahtar
        {
            get => _anahtar;
            set
            {
                _anahtar = value;
                Yenile();
            }
        }

        public TemaAlani Alan
        {
            get => _alan;
            set => _alan = value;
        }

        protected override void TemaUygula(TemaVarligi tema)
        {
            var s = tema.Bul(_anahtar);
            if (s == null) return;
            switch (_alan)
            {
                case TemaAlani.YaziStili:
                    if (TryGetComponent<TMP_Text>(out var t)) TemaUygulayici.Yazi(t, s.yazi, 0, 1);
                    break;
                case TemaAlani.YaziRengi:
                    if (TryGetComponent<TMP_Text>(out var r)) r.color = s.yazi.renk;
                    break;
                case TemaAlani.GorselSprite:
                    if (TryGetComponent<Image>(out var i) && _katman < s.spritelar.Count) i.sprite = s.spritelar[_katman].sprite;
                    break;
                case TemaAlani.GorselRengi:
                    if (TryGetComponent<Graphic>(out var g) && s.kutu.arkaVar) g.color = s.kutu.arka;
                    break;
                case TemaAlani.DokuzDilim:
                    if (TryGetComponent<CiftOlcekliDilim>(out var d) && s.dilimVar) d.StilUygula(s.dilim);
                    break;
            }
        }
    }
}
