// HUD'un motor arayüzünde (ISavasArayuzu / BeceriSecimIstegi) gelmeyen içerik bilgisi: Türkçe beceri adları,
// iksir sayıları/adları, durum adları ve iyi/kötü sınıfı. Kaynak StreamingAssets/kesit/kurulum_meta.json
// (savaş çekirdeğinin sahne meta dosyası; HUD yalnız okur). Yoksa HUD kimlikleri gösterir.
using System;
using System.Collections.Generic;
using Korant.Arayuz.Bilesenler;

namespace Korant.Savas.Arayuz
{
    public sealed class YetenekMeta
    {
        public string Id, Ad, Tur, Hedef;
        public int Mp, Bekleme;
    }

    public sealed class BirimMeta
    {
        public int Id;
        public string Ad, SinifAd;
        public int Seviye;
        public int IksirCan, IksirMana;
        public readonly List<YetenekMeta> Yetenekler = new List<YetenekMeta>();
    }

    public sealed class KurulumMetaIcerigi
    {
        readonly Dictionary<int, BirimMeta> _birimler = new Dictionary<int, BirimMeta>();
        readonly Dictionary<string, (string ad, bool iyi)> _durumlar = new Dictionary<string, (string, bool)>(StringComparer.Ordinal);
        public string IksirCanAdi, IksirManaAdi;
        public int IksirBekleme;

        public static KurulumMetaIcerigi Coz(string json)
        {
            var k = new KurulumMetaIcerigi();
            var kok = JsonCozucu.Coz(json) as Dictionary<string, object> ?? throw new FormatException("kurulum_meta kökü nesne değil");
            foreach (var o in JsonCozucu.Dizi(kok, "birimler") ?? new List<object>())
            {
                var b = new BirimMeta
                {
                    Id = (int)JsonCozucu.Sayi(o, "id", -1),
                    Ad = JsonCozucu.Metin(o, "ad"),
                    SinifAd = JsonCozucu.Metin(o, "sinifAd") ?? JsonCozucu.Metin(o, "turAd"),
                    Seviye = (int)JsonCozucu.Sayi(o, "lvl", 0),
                };
                var iksir = JsonCozucu.Nesne(o, "iksir");
                b.IksirCan = (int)JsonCozucu.Sayi(iksir, "hp", 0);
                b.IksirMana = (int)JsonCozucu.Sayi(iksir, "mp", 0);
                foreach (var y in JsonCozucu.Dizi(o, "yetenekler") ?? new List<object>())
                    b.Yetenekler.Add(new YetenekMeta
                    {
                        Id = JsonCozucu.Metin(y, "id"),
                        Ad = JsonCozucu.Metin(y, "ad"),
                        Tur = JsonCozucu.Metin(y, "tur"),
                        Hedef = JsonCozucu.Metin(y, "hedef"),
                        Mp = (int)JsonCozucu.Sayi(y, "mp", 0),
                        Bekleme = (int)JsonCozucu.Sayi(y, "cd", 0),
                    });
                if (b.Id >= 0) k._birimler[b.Id] = b;
            }

            foreach (var d in JsonCozucu.Nesne(kok, "durumlar") ?? new Dictionary<string, object>())
                k._durumlar[d.Key] = (JsonCozucu.Metin(d.Value, "ad") ?? d.Key,
                    d.Value is Dictionary<string, object> dd && dd.TryGetValue("iyi", out var iv) && iv is bool iyi && iyi);
            var ik = JsonCozucu.Nesne(kok, "iksir");
            k.IksirCanAdi = JsonCozucu.Metin(JsonCozucu.Nesne(ik, "hp"), "ad");
            k.IksirManaAdi = JsonCozucu.Metin(JsonCozucu.Nesne(ik, "mp"), "ad");
            k.IksirBekleme = (int)JsonCozucu.Sayi(ik, "cd", 0);
            return k;
        }

        public BirimMeta Birim(int id) => _birimler.TryGetValue(id, out var b) ? b : null;

        public YetenekMeta Yetenek(int birimId, string yetenekId)
        {
            var b = Birim(birimId);
            if (b == null) return null;
            foreach (var y in b.Yetenekler)
                if (y.Id == yetenekId) return y;
            return null;
        }

        public string BeceriAdi(int birimId, string yetenekId, string yedek) => Yetenek(birimId, yetenekId)?.Ad ?? yedek ?? yetenekId;

        public bool Durum(string kod, out string ad, out bool iyi)
        {
            if (kod != null && _durumlar.TryGetValue(kod, out var d))
            {
                ad = d.ad;
                iyi = d.iyi;
                return true;
            }

            ad = kod;
            iyi = false;
            return false;
        }
    }
}
