// Bir advance() adımının tipli olaylarından zaman çizelgesi (Ipucu listesi) kurar. Saf mantık: UnityEngine yok, test edilir.
// Kural: sıra motorun olay sırasıdır; her olay en az bir işaret, her fx tam bir EtkiUygulandi, her tık tam bir SureliEtki üretir;
// killed bayrağı taşıyan her kayıttan hemen sonra bir Olum işareti gelir. Süreler yalnız tempo belirler: hasar/efekt "vuruş anı"nda
// başlar (saldıranın animasyonunun VurusAni oranı), sabit gecikmeyle değil.
using System;
using System.Collections.Generic;

namespace Korant.Savas
{
    public sealed class CizelgeOlusturucu
    {
        readonly IZamanlamaSaglayici _zaman;
        readonly ITarafBilgisi _taraflar;
        readonly SavasZamanlamasi _ayar;
        readonly EfektAnahtarOnbellegi _anahtarlar = new EfektAnahtarOnbellegi();
        float _bekleme;

        public CizelgeOlusturucu(IZamanlamaSaglayici zaman, ITarafBilgisi taraflar, SavasZamanlamasi ayar)
        {
            _zaman = zaman ?? throw new ArgumentNullException(nameof(zaman));
            _taraflar = taraflar ?? throw new ArgumentNullException(nameof(taraflar));
            _ayar = ayar ?? new SavasZamanlamasi();
        }

        /// <summary>Olayları sırayla işaretlere çevirip `cikti`nın sonuna ekler.</summary>
        public void Olustur(IReadOnlyList<SavasOlayi> olaylar, List<Ipucu> cikti)
        {
            if (olaylar == null) throw new ArgumentNullException(nameof(olaylar));
            if (cikti == null) throw new ArgumentNullException(nameof(cikti));
            _bekleme = 0f;
            for (int i = 0; i < olaylar.Count; i++) Olay(olaylar[i], cikti);
        }

        void Olay(SavasOlayi o, List<Ipucu> c)
        {
            switch (o)
            {
                case DalgaOlayi d: Dalga(d, c); break;
                case TurOlayi t: Tur(t, c); break;
                case HamleOlayi h: Hamle(h, c); break;
                case IksirOlayi p:
                    Ekle(c, new Ipucu
                    {
                        Tur = IpucuTuru.IksirIcildi, Kaynak = p.Birim, Hedef = p.Birim, Olay = p, Animasyon = AnimasyonAdi.Hazirlik, Sure = _ayar.Iksir,
                        EfektAnahtari = _anahtarlar.Al(EfektAnahtarlari.OnekIksir, p.Cesit), Nokta = BaglantiNoktasi.Gogus, Siddet = 1f,
                    }, _ayar.Iksir);
                    break;
                case SonKarsilikOlayi s:
                    Ekle(c, new Ipucu { Tur = IpucuTuru.SonKarsilik, Kaynak = s.Birim, Hedef = s.Birim, Olay = s, EfektAnahtari = EfektAnahtarlari.SonKarsilik, Nokta = BaglantiNoktasi.Gogus, Siddet = 1f }, _ayar.SonKarsilik);
                    break;
                case AnitOlayi a: Anit(a, c); break;
                case SancakPuaniOlayi s:
                    Ekle(c, new Ipucu { Tur = IpucuTuru.SancakPuani, Olay = s, EfektAnahtari = EfektAnahtarlari.Sancak, Siddet = 1f }, _ayar.SancakPuani);
                    break;
                case BitisOlayi b:
                    Ekle(c, new Ipucu { Tur = IpucuTuru.SavasBitti, Olay = b, EfektAnahtari = EfektAnahtarlari.Zafer, Siddet = 1f }, _ayar.Bitis);
                    break;
                case AdimSonuOlayi a:
                    Ekle(c, new Ipucu { Tur = IpucuTuru.AdimSonu, Olay = a }, 0f);
                    break;
                default:
                    Ekle(c, new Ipucu { Tur = IpucuTuru.Bilinmeyen, Olay = o }, 0f);
                    break;
            }
        }

        void Dalga(DalgaOlayi d, List<Ipucu> c)
        {
            float giris = 0f;
            for (int i = 0; i < d.Kimlikler.Count; i++) giris = Math.Max(giris, _zaman.Animasyon(d.Kimlikler[i], AnimasyonAdi.Giris).Sure);
            Ekle(c, new Ipucu { Tur = IpucuTuru.DalgaGirisi, Olay = d, Animasyon = AnimasyonAdi.Giris, Sure = giris, EfektAnahtari = EfektAnahtarlari.Giris, Siddet = 1f }, giris);
        }

        void Tur(TurOlayi t, List<Ipucu> c)
        {
            Ekle(c, new Ipucu { Tur = IpucuTuru.SiraBasladi, Kaynak = t.Birim, Hedef = t.Birim, Olay = t, EfektAnahtari = EfektAnahtarlari.Sira, Nokta = BaglantiNoktasi.Ayak, Siddet = 1f }, _ayar.TurBaslangici);
            if (t.Ofke.HasValue)
                Ekle(c, new Ipucu { Tur = IpucuTuru.Ofke, Kaynak = t.Birim, Hedef = t.Birim, Olay = t, EfektAnahtari = EfektAnahtarlari.Ofke, Nokta = BaglantiNoktasi.Gogus, Siddet = 1f }, _ayar.Ofke);
            for (int i = 0; i < t.Tikler.Count; i++)
            {
                var k = t.Tikler[i];
                var tepki = k.Iyilestirme ? AnimasyonAdi.Bekleme : AnimasyonAdi.Vurulma;
                Ekle(c, new Ipucu
                {
                    Tur = IpucuTuru.SureliEtki, Kaynak = t.Birim, Hedef = t.Birim, Olay = t, Tik = k, Animasyon = tepki, Sure = _zaman.Animasyon(t.Birim, tepki).Sure,
                    EfektAnahtari = _anahtarlar.Al(EfektAnahtarlari.OnekTik, k.Durum), Nokta = BaglantiNoktasi.Gogus, Siddet = 0.6f,
                }, 0f);
                _bekleme = k.Oldu ? Math.Max(_ayar.TikAraligi, Olum(c, t.Birim, t.Birim, t, null, k)) : _ayar.TikAraligi;
            }
            if (t.Atlama != null)
                Ekle(c, new Ipucu
                {
                    Tur = IpucuTuru.SiraAtlandi, Kaynak = t.Birim, Hedef = t.Birim, Olay = t, EfektAnahtari = _anahtarlar.Al(EfektAnahtarlari.OnekAtlama, t.Atlama),
                    Nokta = BaglantiNoktasi.Bas, Siddet = 1f,
                }, _ayar.SiraAtlama);
        }

        void Hamle(HamleOlayi h, List<Ipucu> c)
        {
            var b = h as BeceriOlayi;
            var y = h as YoldasOlayi;
            int kaynak = h.Birim;
            var nitelik = Nitelik(h, b != null ? b.Hedef : 0);
            var sunum = b != null ? _zaman.Sunum(kaynak, b.Beceri, nitelik) : new BeceriSunumu(AnimasyonAdi.Hazirlik, false);
            bool yaklas = sunum.Yaklas && nitelik.OdakHedef != 0 && nitelik.OdakHedef != kaynak;
            var anim = _zaman.Animasyon(kaynak, sunum.Animasyon);
            string hazirlik = b != null ? _anahtarlar.Al(EfektAnahtarlari.OnekHazirlik, b.Beceri) : _anahtarlar.Al(EfektAnahtarlari.OnekYoldas, y != null ? y.Cesit : "");
            string vurus = b != null ? _anahtarlar.Al(EfektAnahtarlari.OnekVurus, b.Beceri) : null;

            Ekle(c, new Ipucu { Tur = IpucuTuru.HamleBasladi, Kaynak = kaynak, Hedef = nitelik.OdakHedef, Olay = h, Animasyon = sunum.Animasyon, EfektAnahtari = hazirlik, Nokta = BaglantiNoktasi.SagEl, Siddet = 1f }, 0f);
            if (yaklas)
                Ekle(c, new Ipucu { Tur = IpucuTuru.Yaklasma, Kaynak = kaynak, Hedef = nitelik.OdakHedef, Olay = h, Sure = _ayar.YaklasmaSuresi }, _ayar.YaklasmaSuresi);
            Ekle(c, new Ipucu { Tur = IpucuTuru.AnimasyonBasladi, Kaynak = kaynak, Hedef = nitelik.OdakHedef, Olay = h, Animasyon = sunum.Animasyon, UcusAnahtari = vurus, Sure = anim.Sure }, anim.VurusSaniyesi);
            Ekle(c, new Ipucu { Tur = IpucuTuru.VurusAni, Kaynak = kaynak, Hedef = nitelik.OdakHedef, Olay = h, EfektAnahtari = vurus, Nokta = BaglantiNoktasi.Silah, Siddet = yaklas ? 1f : 0.5f }, 0f);

            float tepki = 0f;
            int onceki = 0;
            for (int i = 0; i < h.Etkiler.Count; i++)
            {
                var e = h.Etkiler[i];
                float gecikme = i == 0 || e.Birim == onceki ? 0f : _ayar.EtkiAraligi;
                onceki = e.Birim;
                tepki = Math.Max(0f, tepki - gecikme);
                _bekleme = gecikme;
                var tepkiAnim = Tepki(e, kaynak);
                float tepkiSure = tepkiAnim == AnimasyonAdi.Bekleme ? 0f : _zaman.Animasyon(e.Birim, tepkiAnim).Sure;
                Ekle(c, new Ipucu
                {
                    Tur = IpucuTuru.EtkiUygulandi, Kaynak = kaynak, Hedef = e.Birim, Olay = h, Etki = e, Animasyon = tepkiAnim, Sure = tepkiSure,
                    EfektAnahtari = Anahtar(e), Nokta = Nokta(e), Siddet = Siddet(e),
                }, 0f);
                if (e is ICanDegistiren cd && cd.Oldu) tepkiSure = Math.Max(tepkiSure, Olum(c, kaynak, e.Birim, h, e, null));
                tepki = Math.Max(tepki, tepkiSure);
            }

            _bekleme = Math.Max(anim.VurustanSonra, Math.Min(tepki, _ayar.EnUzunTepki));
            if (yaklas)
                Ekle(c, new Ipucu { Tur = IpucuTuru.Donus, Kaynak = kaynak, Hedef = nitelik.OdakHedef, Olay = h, Sure = _ayar.DonusSuresi }, _ayar.DonusSuresi);
            Ekle(c, new Ipucu { Tur = IpucuTuru.HamleBitti, Kaynak = kaynak, Olay = h }, _ayar.HamleSonu);
        }

        void Anit(AnitOlayi a, List<Ipucu> c)
        {
            switch (a.Cesit)
            {
                case AnitOlayTuru.Dirilis:
                {
                    float s = _zaman.Animasyon(a.Birim, AnimasyonAdi.Dirilme).Sure;
                    Ekle(c, new Ipucu { Tur = IpucuTuru.AnitOlayi, Kaynak = a.Birim, Hedef = a.Birim, Olay = a, Animasyon = AnimasyonAdi.Dirilme, Sure = s, EfektAnahtari = EfektAnahtarlari.AnitDirilis, Nokta = BaglantiNoktasi.Ayak, Siddet = 1f }, Math.Max(s, _ayar.AnitOlayi));
                    break;
                }
                case AnitOlayTuru.Onarim:
                    Ekle(c, new Ipucu { Tur = IpucuTuru.AnitOlayi, Kaynak = a.Birim, Hedef = a.Birim, Olay = a, EfektAnahtari = EfektAnahtarlari.AnitOnarim, Nokta = BaglantiNoktasi.Gogus, Siddet = 0.6f }, _ayar.AnitOlayi);
                    break;
                default:
                    Ekle(c, new Ipucu { Tur = IpucuTuru.AnitOlayi, Olay = a, EfektAnahtari = EfektAnahtarlari.AnitRaunt, Siddet = 1f }, _ayar.AnitOlayi);
                    break;
            }
        }

        /// <summary>Ölüm işareti; ölüm animasyonu süresini döndürür (beklemeye en çok EnUzunTepki kadar yansır).</summary>
        float Olum(List<Ipucu> c, int kaynak, int olen, SavasOlayi o, SavasEtkisi e, TikEtkisi t)
        {
            float s = _zaman.Animasyon(olen, AnimasyonAdi.Olum).Sure;
            Ekle(c, new Ipucu { Tur = IpucuTuru.Olum, Kaynak = kaynak, Hedef = olen, Olay = o, Etki = e, Tik = t, Animasyon = AnimasyonAdi.Olum, Sure = s, EfektAnahtari = EfektAnahtarlari.Olum, Nokta = BaglantiNoktasi.Gogus, Siddet = 1f }, _bekleme);
            _bekleme = 0f;
            return Math.Min(s, _ayar.EnUzunTepki);
        }

        /// <summary>İşareti ekler: gecikmesi birikmiş bekleme, ardından bekleme = sonra.</summary>
        void Ekle(List<Ipucu> c, Ipucu ip, float sonra)
        {
            ip.Gecikme = _bekleme;
            c.Add(ip);
            _bekleme = sonra;
        }

        HamleNiteligi Nitelik(HamleOlayi h, int secilenHedef)
        {
            char benim = _taraflar.Taraf(h.Birim);
            bool zarar = false;
            int ilkDusman = 0;
            for (int i = 0; i < h.Etkiler.Count; i++)
            {
                var e = h.Etkiler[i];
                if (!Karsi(benim, _taraflar.Taraf(e.Birim))) continue;
                if (ilkDusman == 0) ilkDusman = e.Birim;
                if (e.Tur == EtkiTuru.Hasar || e.Tur == EtkiTuru.Patlatma || e.Tur == EtkiTuru.Himaye || e.Tur == EtkiTuru.Durum || e.Tur == EtkiTuru.Direnc
                    || e.Tur == EtkiTuru.Sakinma || e.Tur == EtkiTuru.Sokme || e.Tur == EtkiTuru.ManaYakma || e.Tur == EtkiTuru.Yoldas)
                    zarar = true;
            }
            bool tek = secilenHedef != 0 && Karsi(benim, _taraflar.Taraf(secilenHedef));
            int odak = secilenHedef != 0 ? secilenHedef : ilkDusman;
            return new HamleNiteligi(zarar, tek, odak);
        }

        static bool Karsi(char a, char b) => a != '\0' && b != '\0' && a != b;

        static AnimasyonAdi Tepki(SavasEtkisi e, int kaynak)
        {
            switch (e.Tur)
            {
                case EtkiTuru.Hasar:
                case EtkiTuru.Himaye:
                case EtkiTuru.Patlatma:
                    return e.Birim == kaynak ? AnimasyonAdi.Bekleme : AnimasyonAdi.Vurulma;
                case EtkiTuru.Dirilis:
                    return AnimasyonAdi.Dirilme;
                default:
                    return AnimasyonAdi.Bekleme;
            }
        }

        string Anahtar(SavasEtkisi e)
        {
            switch (e)
            {
                case HasarEtkisi h:
                    if (h.SilahEtkisi) return _anahtarlar.Al(EfektAnahtarlari.OnekSilahEtkisi, h.Unsur);
                    return h.Kritik ? EfektAnahtarlari.HasarKritik : h.Zayiflik ? EfektAnahtarlari.HasarZayiflik : EfektAnahtarlari.Hasar;
                case HimayeEtkisi _: return EfektAnahtarlari.Himaye;
                case SifaEtkisi _: return EfektAnahtarlari.Sifa;
                case DirilisEtkisi _: return EfektAnahtarlari.Dirilis;
                case DurumEtkisi d: return _anahtarlar.Al(EfektAnahtarlari.OnekDurum, d.Durum);
                case DirencEtkisi d: return _anahtarlar.Al(EfektAnahtarlari.OnekDirenc, d.Durum);
                case SakinmaEtkisi d: return _anahtarlar.Al(EfektAnahtarlari.OnekSakinma, d.Durum);
                case SokmeEtkisi _: return EfektAnahtarlari.Sokme;
                case ArindirmaEtkisi _: return EfektAnahtarlari.Arindirma;
                case PatlatmaEtkisi _: return EfektAnahtarlari.Patlatma;
                case ManaYakmaEtkisi _: return EfektAnahtarlari.ManaYakma;
                case SiraItmeEtkisi _: return EfektAnahtarlari.SiraItme;
                case EvreEtkisi _: return EfektAnahtarlari.Evre;
                case YoldasEtkisi d: return _anahtarlar.Al(EfektAnahtarlari.OnekYoldasEtkisi, d.Durum);
                default: return null;
            }
        }

        static BaglantiNoktasi Nokta(SavasEtkisi e)
        {
            switch (e.Tur)
            {
                case EtkiTuru.Durum:
                case EtkiTuru.Direnc:
                case EtkiTuru.Sakinma:
                case EtkiTuru.Evre:
                    return BaglantiNoktasi.Bas;
                case EtkiTuru.Dirilis:
                case EtkiTuru.Arindirma:
                    return BaglantiNoktasi.Ayak;
                default:
                    return BaglantiNoktasi.Gogus;
            }
        }

        static float Siddet(SavasEtkisi e)
        {
            switch (e)
            {
                case HasarEtkisi h: return (h.Kritik ? 1.5f : 1f) * (h.Oldu ? 1.25f : 1f);
                case HimayeEtkisi g: return g.Oldu ? 1.25f : 1f;
                case PatlatmaEtkisi p: return p.Oldu ? 1.5f : 1.2f;
                default: return 1f;
            }
        }
    }
}
