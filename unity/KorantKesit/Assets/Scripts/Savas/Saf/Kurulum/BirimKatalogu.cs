// Kurulumdaki (kurulum.json / sunucunun setup'ı) bütün birimler, motorun vereceği kimliklerle. Kimlik sırası battle.js'teki
// addUnit sırasıdır: parti 1..n → dalga 0 → (bdw varsa) anıt → dalga 1 → … (dalga, önceki bitince doğar; nextId sürer).
// Dalga olayı geldiğinde gerçek kimlikler DalgaKimlikleriniUygula ile doğrulanır (uymazsa şablonlar yuva sırasıyla yeniden eşlenir).
using System;
using System.Collections.Generic;

namespace Korant.Savas
{
    public sealed class BirimKatalogu : IBirimSablonKaynagi, ITarafBilgisi
    {
        readonly List<BirimSablonu> _tum = new List<BirimSablonu>();
        readonly Dictionary<int, BirimSablonu> _kimlik = new Dictionary<int, BirimSablonu>();

        public IReadOnlyList<BirimSablonu> Tum => _tum;
        public int DalgaSayisi { get; private set; }
        public int PartiSayisi { get; private set; }

        public bool Bul(int birimId, out BirimSablonu sablon) => _kimlik.TryGetValue(birimId, out sablon);

        public char Taraf(int birimId) => _kimlik.TryGetValue(birimId, out var s) ? s.Taraf : '\0';

        /// <summary>battle.js kurulum JSON'undan (party, waves, bdw).</summary>
        public static BirimKatalogu KurulumdanOlustur(string kurulumJson, bool kulKurdu = false)
        {
            var k = SavasJson.Nesne(kurulumJson);
            var kat = new BirimKatalogu();
            int id = 1;
            var parti = SavasJson.Liste(k, "party") ?? throw new FormatException("kurulum: 'party' yok");
            var dalgalar = SavasJson.Liste(k, "waves") ?? throw new FormatException("kurulum: 'waves' yok");
            var anit = SavasJson.Sozluk(k, "bdw");
            for (int i = 0; i < parti.Count; i++) kat.Ekle(Sablon(parti[i], 'A', -1, i, id++));
            kat.PartiSayisi = parti.Count;
            kat.DalgaSayisi = dalgalar.Count;
            for (int w = 0; w < dalgalar.Count; w++)
            {
                var dalga = dalgalar[w] as List<object> ?? throw new FormatException("kurulum: waves[" + w + "] dizi değil");
                for (int i = 0; i < dalga.Count; i++)
                {
                    var s = Sablon(dalga[i], 'B', w, i, id++);
                    // Yalnız sunum katmanı. Hamle ve ödül hesabında kullanılan kimliği koru.
                    if (kulKurdu && dalgalar.Count == 1 && dalga.Count == 1 && !s.Kahraman && s.Mob == "small_bandicoot")
                    {
                        s.KulKurdu = true;
                        s.Ad = "Kül Kurdu";
                    }
                    kat.Ekle(s);
                }
                if (w == 0 && anit != null)
                {
                    var mon = SavasJson.Sozluk(anit, "mon") ?? throw new FormatException("kurulum: bdw.mon yok");
                    var s = Sablon(mon, 'N', 0, 0, id++);
                    if (s.Anahtar == null) s.Anahtar = "anit";
                    kat.Ekle(s);
                }
            }
            // setupOf bölüm numarasını taşımaz. Destan VII'nin ikinci dalgası ve
            // konuk yuvası birlikte ayırt edicidir. Oyuncu adına göre seçim yapma.
            if (kat.PartiSayisi == 2 && kat.DalgaSayisi == 2 && anit == null &&
                kat._tum.Exists(b => b.Taraf == 'B' && b.Dalga == 1 && b.Mob == "erlik" && b.Ad == "Mareşal Marven"))
            {
                var konuk = kat._tum[1];
                if (konuk.YapayZeka && konuk.Hizip == "ocak" && konuk.Sinif == "priest" &&
                    konuk.Ad == "Şaman Yashka" && string.IsNullOrEmpty(konuk.Cinsiyet))
                {
                    konuk.Cinsiyet = "f";
                    konuk.Yashka = true;
                }
            }
            return kat;
        }

        /// <summary>Elle kurulum (testler / sunucudan gelen hazır liste).</summary>
        public void Ekle(BirimSablonu s)
        {
            if (s == null) throw new ArgumentNullException(nameof(s));
            if (_kimlik.ContainsKey(s.Id)) throw new ArgumentException("aynı kimlik iki kez: " + s.Id);
            _tum.Add(s);
            _kimlik.Add(s.Id, s);
        }

        /// <summary>Bu dalganın şablonları (yuva sırasıyla).</summary>
        public void Dalga(int dalga, List<BirimSablonu> cikti)
        {
            for (int i = 0; i < _tum.Count; i++)
                if (_tum[i].Taraf == 'B' && _tum[i].Dalga == dalga) cikti.Add(_tum[i]);
        }

        /// <summary>
        /// Dalga olayındaki gerçek kimlikleri doğrular. Tahminle uyuşmazsa (ör. kurulum dışı birim eklendiyse) o dalganın şablonları
        /// olay sırasıyla yeniden kimliklendirilir. Dönüş: tahmin doğru muydu.
        /// </summary>
        public bool DalgaKimlikleriniUygula(DalgaOlayi d)
        {
            var sablonlar = new List<BirimSablonu>();
            Dalga(d.No, sablonlar);
            bool ayni = sablonlar.Count == d.Kimlikler.Count;
            for (int i = 0; ayni && i < sablonlar.Count; i++) ayni = sablonlar[i].Id == d.Kimlikler[i];
            if (ayni) return true;
            for (int i = 0; i < sablonlar.Count; i++) _kimlik.Remove(sablonlar[i].Id);
            for (int i = 0; i < sablonlar.Count && i < d.Kimlikler.Count; i++)
            {
                if (_kimlik.TryGetValue(d.Kimlikler[i], out var cakisan)) _kimlik.Remove(cakisan.Id);
                sablonlar[i].Id = d.Kimlikler[i];
                _kimlik[sablonlar[i].Id] = sablonlar[i];
            }
            return false;
        }

        static BirimSablonu Sablon(object o, char taraf, int dalga, int yuva, int id)
        {
            var d = o as Dictionary<string, object> ?? throw new FormatException("kurulum: birim şablonu nesne değil (" + taraf + " " + yuva + ")");
            var beceriler = SavasJson.Liste(d, "skills");
            var silah = SavasJson.Sozluk(d, "wm");
            var yoldas = SavasJson.Sozluk(d, "pet");
            return new BirimSablonu
            {
                Id = id, Taraf = taraf, Dalga = dalga, Yuva = yuva,
                Ad = SavasJson.Metin(d, "name"), Sinif = SavasJson.Metin(d, "cls"), Mob = SavasJson.Metin(d, "mob"), Anahtar = SavasJson.Metin(d, "key"),
                Cinsiyet = SavasJson.Metin(d, "gender") ?? SavasJson.Metin(SavasJson.Sozluk(d,"look"), "gender"),
                SilahTipi = SavasJson.Metin(d, "wty"), SilahModeli = SavasJson.Metin(silah, "weapon"),
                SolSilahModeli = SavasJson.Metin(silah, "off"), Kalkan = SavasJson.Mantik(silah, "shield"),
                Yol = SavasJson.Metin(d, "specPath"), SilahTuru = SavasJson.Metin(d, "wt"), Hizip = SavasJson.Metin(d, "faction"), Seviye = SavasJson.Tam(d, "lvl"),
                Boss = SavasJson.Mantik(d, "boss"), Kaptan = SavasJson.Mantik(d, "captain"),
                CanMax = SavasJson.Sayi(d, "maxHp", 1), MpMax = SavasJson.Sayi(d, "maxMp"),
                IlkBeceri = beceriler != null && beceriler.Count > 0 ? beceriler[0] as string : null,
                YapayZeka = SavasJson.Mantik(d, "ai"), YoldasId = yoldas != null ? SavasJson.Metin(yoldas, "id") : null,
            };
        }
    }
}
