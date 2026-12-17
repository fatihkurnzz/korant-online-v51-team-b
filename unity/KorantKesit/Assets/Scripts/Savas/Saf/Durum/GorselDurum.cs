// Oynatmanın gösterdiği savaş durumu: işaretler uygulandıkça can/mana/ölüm/durum/dalga değişir. Değerler motorun olaylarda
// yazdığı sonuçlardır (hp alanı: yeni can) — burada HESAP YOKTUR; yalnız kopyalanır. Motorun olaysız yaptığı değişiklikler
// (süresi biten durumlar, hpUp/hpDown, son karşılığın sonu) her adımın sonunda AdimSonu ile anlık görüntüden eşitlenir.
using System;
using System.Collections.Generic;

namespace Korant.Savas
{
    public sealed class GorselDurum
    {
        const double Tolerans = 1e-9;

        readonly IBirimSablonKaynagi _sablonlar;
        readonly Dictionary<int, BirimGorselDurumu> _birimler = new Dictionary<int, BirimGorselDurumu>();
        readonly List<BirimGorselDurumu> _sirali = new List<BirimGorselDurumu>(16);
        readonly List<int> _degisenler = new List<int>(16);
        readonly List<EsitlemeFarki> _farklar = new List<EsitlemeFarki>(16);

        public GorselDurum(IBirimSablonKaynagi sablonlar)
        {
            _sablonlar = sablonlar ?? throw new ArgumentNullException(nameof(sablonlar));
        }

        public IReadOnlyList<BirimGorselDurumu> Birimler => _sirali;
        public int Dalga { get; private set; } = -1;
        public int DalgaSayisi { get; private set; }
        public int Biz { get; private set; }
        public int Rakip { get; private set; }
        public int AktifBirim { get; private set; }
        public int Raunt { get; private set; }
        public int RauntSayisi { get; private set; }

        /// <summary>null: sürüyor; "A" | "B" | "D".</summary>
        public string Kazanan { get; private set; }

        /// <summary>Durum iyi mi (content.js STATUS.good)? Verilirse arındırma iyi olmayanları hemen siler; yoksa adım sonu eşitler.</summary>
        public Func<string, bool> DurumIyiMi { get; set; }

        /// <summary>Son Uygula'da birden çok birimi etkileyen değişikliklerde (dalga, silinme, eşitleme) etkilenen kimlikler.</summary>
        public IReadOnlyList<int> SonDegisenler => _degisenler;

        /// <summary>Son AdimSonu eşitlemesinde düzeltilen farklar.</summary>
        public IReadOnlyList<EsitlemeFarki> SonFarklar => _farklar;

        public bool Bul(int id, out BirimGorselDurumu b) => _birimler.TryGetValue(id, out b);

        public GorselDegisim Uygula(in Ipucu ip)
        {
            _degisenler.Clear();
            switch (ip.Tur)
            {
                case IpucuTuru.DalgaGirisi: return DalgaGirisi((DalgaOlayi)ip.Olay);
                case IpucuTuru.SiraBasladi:
                {
                    var t = (TurOlayi)ip.Olay;
                    AktifBirim = t.Birim;
                    if (t.Mp.HasValue && _birimler.TryGetValue(t.Birim, out var b)) { b.Mp = t.Mp.Value; return GorselDegisim.Sira | GorselDegisim.Mp; }
                    return GorselDegisim.Sira;
                }
                case IpucuTuru.Ofke:
                {
                    var t = (TurOlayi)ip.Olay;
                    if (t.Ofke.HasValue && _birimler.TryGetValue(t.Birim, out var b)) { b.Ofke = t.Ofke.Value; return GorselDegisim.Ofke; }
                    return GorselDegisim.Yok;
                }
                case IpucuTuru.SureliEtki:
                    return CanAta(ip.Tik.Birim, ip.Tik.Can);
                case IpucuTuru.HamleBasladi:
                    if (ip.Olay is BeceriOlayi bo && bo.Mp.HasValue && _birimler.TryGetValue(bo.Birim, out var kaynak)) { kaynak.Mp = bo.Mp.Value; return GorselDegisim.Mp; }
                    return GorselDegisim.Yok;
                case IpucuTuru.EtkiUygulandi:
                    return Etki(ip.Etki);
                case IpucuTuru.Olum:
                {
                    if (!_birimler.TryGetValue(ip.Hedef, out var b)) return GorselDegisim.Yok;
                    b.Canli = false;
                    b.Can = 0;
                    b._durumlar.Clear();
                    return GorselDegisim.Oldu | GorselDegisim.Can | GorselDegisim.Durumlar;
                }
                case IpucuTuru.IksirIcildi:
                {
                    var p = (IksirOlayi)ip.Olay;
                    if (!_birimler.TryGetValue(p.Birim, out var b)) return GorselDegisim.Yok;
                    b.Can = p.Can;
                    if (p.Mp.HasValue) b.Mp = p.Mp.Value;
                    return GorselDegisim.Can | GorselDegisim.Mp;
                }
                case IpucuTuru.SonKarsilik:
                {
                    var s = (SonKarsilikOlayi)ip.Olay;
                    if (!_birimler.TryGetValue(s.Birim, out var b)) return GorselDegisim.Yok;
                    b.Canli = true;
                    b.Can = 1;
                    return GorselDegisim.Can;
                }
                case IpucuTuru.AnitOlayi: return Anit((AnitOlayi)ip.Olay);
                case IpucuTuru.SancakPuani: return Sancak((SancakPuaniOlayi)ip.Olay);
                case IpucuTuru.SavasBitti:
                    Kazanan = ((BitisOlayi)ip.Olay).Kazanan;
                    return GorselDegisim.Bitti;
                case IpucuTuru.AdimSonu:
                    return Esitle(((AdimSonuOlayi)ip.Olay).Birimler);
                default:
                    return GorselDegisim.Yok;
            }
        }

        GorselDegisim DalgaGirisi(DalgaOlayi d)
        {
            if (d.No==0) Biz = Rakip = 0;
            Dalga = d.No;
            DalgaSayisi = d.Toplam;
            if (d.No == 0)
            {
                // Parti ve anıt kurucuda doğar (olaysız): ilk dalgayla birlikte sahneye girer.
                var tum = _sablonlar.Tum;
                for (int i = 0; i < tum.Count; i++)
                    if (tum[i].Dalga < 0 || tum[i].Taraf == 'N') Dogur(tum[i].Id, tum[i], tum[i].Dalga);
            }
            if (d.Yenilendi)
            {
                for (int i = 0; i < _sirali.Count; i++)
                {
                    var b = _sirali[i];
                    if (b.Taraf != 'A') continue;
                    b.Canli = true;
                    b.Sahnede = true;
                    b.Can = b.CanMax;
                    b.Mp = b.MpMax;
                    b._durumlar.Clear();
                    _degisenler.Add(b.Id);
                }
            }
            for (int i = 0; i < d.Kimlikler.Count; i++)
            {
                int id = d.Kimlikler[i];
                _sablonlar.Bul(id, out var s);
                Dogur(id, s, d.No);
            }
            return GorselDegisim.Dalga | GorselDegisim.Can;
        }

        void Dogur(int id, BirimSablonu s, int dalga)
        {
            if (!_birimler.TryGetValue(id, out var b))
            {
                b = new BirimGorselDurumu { Id = id };
                _birimler.Add(id, b);
                _sirali.Add(b);
            }
            else if (b.Sahnede) return;
            b.Taraf = s != null ? s.Taraf : 'B';
            b.Dalga = dalga;
            b.CanMax = s != null ? s.CanMax : 1;
            b.Can = b.CanMax;
            b.MpMax = s != null ? s.MpMax : 0;
            b.Mp = b.MpMax;
            b.Canli = true;
            b.Sahnede = true;
            b.Ofke = 0;
            b._durumlar.Clear();
            _degisenler.Add(id);
        }

        GorselDegisim CanAta(int id, double can)
        {
            if (!_birimler.TryGetValue(id, out var b)) return GorselDegisim.Yok;
            b.Can = can;
            return GorselDegisim.Can;
        }

        GorselDegisim Etki(SavasEtkisi e)
        {
            if (!_birimler.TryGetValue(e.Birim, out var b)) return GorselDegisim.Yok;
            switch (e)
            {
                case DirilisEtkisi r:
                    b.Canli = true;
                    b.Sahnede = true;
                    b.Can = r.Can;
                    b._durumlar.Clear();
                    return GorselDegisim.Dirildi | GorselDegisim.Can | GorselDegisim.Durumlar;
                case PatlatmaEtkisi p:
                    b.Can = p.Can;
                    for (int i = 0; i < p.Durumlar.Count; i++) b._durumlar.Remove(p.Durumlar[i]);
                    return GorselDegisim.Can | GorselDegisim.Durumlar;
                case ICanDegistiren c:
                    b.Can = c.Can;
                    return GorselDegisim.Can;
                case DurumEtkisi d:
                    if (!b._durumlar.Contains(d.Durum)) b._durumlar.Add(d.Durum);
                    return GorselDegisim.Durumlar;
                case SakinmaEtkisi _:
                    b._durumlar.Remove("ward");
                    return GorselDegisim.Durumlar;
                case SokmeEtkisi s:
                    for (int i = 0; i < s.Durumlar.Count; i++) b._durumlar.Remove(s.Durumlar[i]);
                    return GorselDegisim.Durumlar;
                case ArindirmaEtkisi _:
                    if (DurumIyiMi == null) return GorselDegisim.Yok;
                    for (int i = b._durumlar.Count - 1; i >= 0; i--)
                        if (!DurumIyiMi(b._durumlar[i])) b._durumlar.RemoveAt(i);
                    return GorselDegisim.Durumlar;
                case ManaYakmaEtkisi m:
                    b.Mp = Math.Max(0, b.Mp - m.Miktar);
                    return GorselDegisim.Mp;
                default:
                    return GorselDegisim.Yok;
            }
        }

        GorselDegisim Anit(AnitOlayi a)
        {
            switch (a.Cesit)
            {
                case AnitOlayTuru.Dirilis:
                {
                    if (!_birimler.TryGetValue(a.Birim, out var b)) return GorselDegisim.Yok;
                    b.Canli = true;
                    b.Sahnede = true;
                    b.Can = a.Can;
                    b.Mp = b.MpMax;
                    b._durumlar.Clear();
                    return GorselDegisim.Dirildi | GorselDegisim.Can | GorselDegisim.Mp | GorselDegisim.Durumlar;
                }
                case AnitOlayTuru.Onarim:
                    return CanAta(a.Birim, a.Can);
                default:
                    Raunt = a.Raunt;
                    RauntSayisi = a.Toplam;
                    return GorselDegisim.Dalga;
            }
        }

        // Sancak kipi: tur bitince (son tur değilse) sahadaki rakipler ölüm sayılmadan kaldırılır, sonra yeni dalga doğar.
        GorselDegisim Sancak(SancakPuaniOlayi s)
        {
            if (s.Kazanan=="A") Biz++;
            if (s.Kazanan=="B") Rakip++;
            if (Dalga + 1 >= DalgaSayisi) return GorselDegisim.Yok;
            for (int i = 0; i < _sirali.Count; i++)
            {
                var b = _sirali[i];
                if (b.Taraf != 'B' || !b.Canli) continue;
                b.Canli = false;
                b.Can = 0;
                b.Sahnede = false;
                b._durumlar.Clear();
                _degisenler.Add(b.Id);
            }
            return _degisenler.Count > 0 ? GorselDegisim.Silindi : GorselDegisim.Yok;
        }

        /// <summary>Motorun anlık görüntüsüyle eşitler; düzeltilen farklar SonFarklar'da.</summary>
        public GorselDegisim Esitle(IReadOnlyList<BirimAnlikDurumu> anlik)
        {
            _farklar.Clear();
            _degisenler.Clear();
            if (anlik == null) return GorselDegisim.Yok;
            var sonuc = GorselDegisim.Yok;
            for (int i = 0; i < anlik.Count; i++)
            {
                var s = anlik[i];
                bool degisti = false;
                if (!_birimler.TryGetValue(s.Id, out var b))
                {
                    _sablonlar.Bul(s.Id, out var sab);
                    b = new BirimGorselDurumu { Id = s.Id, Taraf = s.Taraf, Dalga = sab != null ? sab.Dalga : Dalga, Sahnede = true };
                    _birimler.Add(s.Id, b);
                    _sirali.Add(b);
                    _farklar.Add(new EsitlemeFarki(s.Id, EsitlemeAlani.YeniBirim, 0, 1));
                    degisti = true;
                }
                if (Math.Abs(b.CanMax - s.CanMax) > Tolerans) { _farklar.Add(new EsitlemeFarki(s.Id, EsitlemeAlani.CanMax, b.CanMax, s.CanMax)); b.CanMax = s.CanMax; degisti = true; sonuc |= GorselDegisim.Can; }
                if (Math.Abs(b.Can - s.Can) > Tolerans) { _farklar.Add(new EsitlemeFarki(s.Id, EsitlemeAlani.Can, b.Can, s.Can)); b.Can = s.Can; degisti = true; sonuc |= GorselDegisim.Can; }
                if (Math.Abs(b.MpMax - s.MpMax) > Tolerans) { _farklar.Add(new EsitlemeFarki(s.Id, EsitlemeAlani.MpMax, b.MpMax, s.MpMax)); b.MpMax = s.MpMax; degisti = true; sonuc |= GorselDegisim.Mp; }
                if (Math.Abs(b.Mp - s.Mp) > Tolerans) { _farklar.Add(new EsitlemeFarki(s.Id, EsitlemeAlani.Mp, b.Mp, s.Mp)); b.Mp = s.Mp; degisti = true; sonuc |= GorselDegisim.Mp; }
                if (b.Canli != s.Canli)
                {
                    _farklar.Add(new EsitlemeFarki(s.Id, EsitlemeAlani.Canli, b.Canli ? 1 : 0, s.Canli ? 1 : 0));
                    b.Canli = s.Canli;
                    sonuc |= s.Canli ? GorselDegisim.Dirildi : GorselDegisim.Oldu;
                    degisti = true;
                }
                if (s.Canli) b.Sahnede = true;
                if (!AyniDurumlar(b._durumlar, s.Durumlar))
                {
                    _farklar.Add(new EsitlemeFarki(s.Id, EsitlemeAlani.Durumlar, b._durumlar.Count, s.Durumlar.Count));
                    b._durumlar.Clear();
                    for (int j = 0; j < s.Durumlar.Count; j++) if (!b._durumlar.Contains(s.Durumlar[j])) b._durumlar.Add(s.Durumlar[j]);
                    sonuc |= GorselDegisim.Durumlar;
                    degisti = true;
                }
                if (degisti) _degisenler.Add(s.Id);
            }
            return sonuc;
        }

        // Motor aynı durumu iki kez taşımaz (setStatus yeniler); görselde ad kümesi karşılaştırılır.
        static bool AyniDurumlar(List<string> a, IReadOnlyList<string> b)
        {
            for (int i = 0; i < b.Count; i++) if (!a.Contains(b[i])) return false;
            for (int i = 0; i < a.Count; i++)
            {
                bool var = false;
                for (int j = 0; j < b.Count; j++) if (b[j] == a[i]) { var = true; break; }
                if (!var) return false;
            }
            return true;
        }
    }
}
