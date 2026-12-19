// Zaman çizelgesi işaretlerini sahneye uygular: önce saf görsel durum (GorselDurum: can/mana/ölüm/durumlar), sonra görüntü
// (birim animasyonu, hareket, efekt/kamera/arayüz kancaları). Motor sonucunu DEĞİŞTİRMEZ: yalnız okunan olayları gösterir.
// "Atla"da (atlandi = true) yalnız durum değiştiren işaretler gelir; animasyon/efekt/sayı yok, AtlamaBitti son pozu oturtur.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    public sealed class IpucuUygulayici : IIpucuAlici
    {
        readonly GorselDurum _durum;
        readonly BirimKatalogu _katalog;
        readonly BirimHavuzu _havuz;
        readonly Dizilim _dizilim;
        readonly SavasAyarlari _ayar;
        readonly Func<int, GorunumCozumu> _cozum;
        readonly Dictionary<int, BirimGorunumu> _gorunum = new Dictionary<int, BirimGorunumu>();
        readonly List<BirimGorunumu> _sirali = new List<BirimGorunumu>();
        readonly Dictionary<int, DizilimKonumu> _yuvalar = new Dictionary<int, DizilimKonumu>();
        readonly List<BirimSablonu> _grup = new List<BirimSablonu>();
        readonly List<BirimGorunumu> _birakilacak = new List<BirimGorunumu>();
        readonly List<string> _bosDurum = new List<string>();

        IEfektOynatici _efekt = BosEfektOynatici.Ornek;
        IKameraYonetmeni _kamera = BosKameraYonetmeni.Ornek;
        ISavasArayuzu _arayuz = BosSavasArayuzu.Ornek;
        BirimGorunumu _aktif;
        float _hiz = 1f;
        public Action<string> Ses;
        public Action SesKes;
        public Action<bool> DalgaMuzigi;

        public IpucuUygulayici(GorselDurum durum, BirimKatalogu katalog, BirimHavuzu havuz, Dizilim dizilim, SavasAyarlari ayar, Func<int, GorunumCozumu> cozum)
        {
            _durum = durum;
            _katalog = katalog;
            _havuz = havuz;
            _dizilim = dizilim;
            _ayar = ayar;
            _cozum = cozum;
        }

        public IReadOnlyList<BirimGorunumu> Birimler => _sirali;

        public bool Bul(int id, out BirimGorunumu b) => _gorunum.TryGetValue(id, out b);

        public void KancalariAta(IEfektOynatici efekt, IKameraYonetmeni kamera, ISavasArayuzu arayuz)
        {
            _efekt = efekt ?? BosEfektOynatici.Ornek;
            _kamera = kamera ?? BosKameraYonetmeni.Ornek;
            _arayuz = arayuz ?? BosSavasArayuzu.Ornek;
        }

        public void HizAyarla(float hiz)
        {
            _hiz = hiz;
            for (int i = 0; i < _sirali.Count; i++) _sirali[i].Hiz = hiz;
            _efekt.HizDegisti(hiz);
        }

        // ------------------------------------------------------------------ IIpucuAlici

        public float Uygula(in Ipucu ip, bool atlandi)
        {
            if (ip.Tur == IpucuTuru.DalgaGirisi)
            {
                var dalga=(DalgaOlayi)ip.Olay;
                OncekiDalgayiKaldir(dalga.No);
                // Kayıt dönüşünde dalganın müziğini kur, geçmiş uyarıları çalma.
                DalgaMuzigi?.Invoke(SavasSesi.BossDalgasi(dalga,_katalog));
            }
            var degisim = _durum.Uygula(ip);
            float ek = 0f;
            if(Ses!=null && !atlandi)
            {
                var ad=ip.Tur==IpucuTuru.DalgaGirisi?SavasSesi.Dalga((DalgaOlayi)ip.Olay,_katalog,atlandi):
                    SavasSesi.Sec(ip,G(ip.Kaynak)?.Sablon,G(ip.Hedef)?.Sablon,atlandi);
                if(ad!=null) Ses(ad);
            }
            switch (ip.Tur)
            {
                case IpucuTuru.DalgaGirisi: DalgaGirisi(ip, atlandi); break;
                case IpucuTuru.SiraBasladi:
                {
                    var b = G(ip.Kaynak);
                    AktifAta(b);
                    if (b != null) { _arayuz.SiraDegisti(b); if ((degisim & GorselDegisim.Mp) != 0) Can(b); }
                    if (!atlandi) Efekt(ip, b, b);
                    break;
                }
                case IpucuTuru.Ofke:
                    if (!atlandi) { var b = G(ip.Kaynak); Efekt(ip, b, b); _arayuz.Bildir(new SavasBildirimi(SavasBildirimTuru.Ofke, b, null, ((TurOlayi)ip.Olay).Ofke ?? 0)); }
                    break;
                case IpucuTuru.SureliEtki:
                {
                    var b = G(ip.Hedef);
                    if (b == null) break;
                    Can(b);
                    if (atlandi) break;
                    if (ip.Animasyon != AnimasyonAdi.Bekleme && !ip.Tik.Oldu) b.Animasyon(ip.Animasyon);
                    _arayuz.HasarSayisi(b, Tam(ip.Tik.Miktar), ip.Tik.Iyilestirme ? HasarSayisiTuru.Sifa : HasarSayisiTuru.Sureli);
                    Efekt(ip, b, b);
                    break;
                }
                case IpucuTuru.SiraAtlandi:
                    if (!atlandi)
                    {
                        var b = G(ip.Kaynak);
                        Efekt(ip, b, b);
                        _arayuz.Bildir(new SavasBildirimi(SavasBildirimTuru.SiraAtlandi, b, ((TurOlayi)ip.Olay).Atlama));
                    }
                    break;
                case IpucuTuru.HamleBasladi:
                {
                    var k = G(ip.Kaynak);
                    if (k != null && (degisim & GorselDegisim.Mp) != 0) Can(k);
                    if (atlandi) break;
                    var hedef = G(ip.Hedef);
                    if (k != null)
                    {
                        if (_kamera is IIkiliOdak ikili && hedef != null && hedef != k)
                            ikili.Odakla(k, hedef);
                        else _kamera.Odakla(k);
                    }
                    Efekt(ip, k, hedef);
                    if (ip.Olay is YoldasOlayi y) _arayuz.Bildir(new SavasBildirimi(SavasBildirimTuru.Yoldas, k, y.Ad));
                    break;
                }
                case IpucuTuru.Yaklasma:
                {
                    var k = G(ip.Kaynak);
                    var h = G(ip.Hedef);
                    if (k != null && h != null) k.Git(k.Onune(h, _dizilim.Ayarlar.YaklasmaPayi * Mathf.Max(1f, h.Boy / 1.8f)), ip.Sure, h);
                    break;
                }
                case IpucuTuru.AnimasyonBasladi:
                {
                    var atici=G(ip.Kaynak);
                    if(atici && atici.Yay)
                    {
                        atici.Yay.Nisan(G(ip.Hedef));
                        if(ip.Animasyon is AnimasyonAdi.Saldiri1 or AnimasyonAdi.Saldiri2)
                            atici.Yay.KiristeTut = _efekt is IOkUcusBilgisi ok && ok.OkUcar(ip.UcusAnahtari);
                    }
                    atici?.Animasyon(ip.Animasyon);
                }
                    break;
                case IpucuTuru.VurusAni:
                    if(!atlandi && G(ip.Kaynak) is BirimGorunumu atis && atis.Yay && ip.Olay is HamleOlayi hamle)
                    {
                        bool isabet=false;
                        foreach(var etki in hamle.Etkiler)
                            if(etki is HasarEtkisi && etki.Birim==ip.Hedef) { isabet=true;break; }
                        atis.Yay.Vurus(G(ip.Hedef),isabet);
                    }
                    if (ip.EfektAnahtari != null)
                    {
                        float d = Efekt(ip, G(ip.Kaynak), G(ip.Hedef));
                        ek = Mathf.Clamp(d, 0f, _ayar != null ? _ayar.Zamanlama.EnUzunMermi : 1.2f);
                    }
                    break;
                case IpucuTuru.EtkiUygulandi:
                    if(!atlandi && ip.Etki is HasarEtkisi && G(ip.Kaynak) is BirimGorunumu atan && atan.Yay)
                        atan.Yay.Varis(G(ip.Hedef));
                    Etki(ip, degisim, atlandi);
                    break;
                case IpucuTuru.Olum:
                {
                    var b = G(ip.Hedef);
                    if (b == null) break;
                    b.HalkaGoster(false, Color.clear);
                    if (b == _aktif) _aktif = null;
                    Can(b);
                    _arayuz.DurumlarDegisti(b, _bosDurum);
                    if (atlandi) break;
                    b.Animasyon(AnimasyonAdi.Olum);
                    Efekt(ip, G(ip.Kaynak), b);
                    _kamera.Sarsinti(0.6f);
                    break;
                }
                case IpucuTuru.Donus:
                    G(ip.Kaynak)?.YuvayaDon(ip.Sure);
                    break;
                case IpucuTuru.HamleBitti:
                    _kamera.Genel();
                    break;
                case IpucuTuru.IksirIcildi:
                {
                    var b = G(ip.Kaynak);
                    if (b == null) break;
                    Can(b);
                    if (atlandi) break;
                    b.Animasyon(AnimasyonAdi.Hazirlik);
                    _arayuz.HasarSayisi(b, Tam(((IksirOlayi)ip.Olay).Miktar), HasarSayisiTuru.Iksir);
                    Efekt(ip, b, b);
                    break;
                }
                case IpucuTuru.SonKarsilik:
                {
                    var b = G(ip.Hedef);
                    if (b == null) break;
                    Can(b);
                    if (atlandi) break;
                    b.Animasyon(AnimasyonAdi.Dirilme);
                    Efekt(ip, b, b);
                    _arayuz.Bildir(new SavasBildirimi(SavasBildirimTuru.SonKarsilik, b, null, ((SonKarsilikOlayi)ip.Olay).AsiriHasar));
                    break;
                }
                case IpucuTuru.AnitOlayi: Anit(ip, atlandi); break;
                case IpucuTuru.SancakPuani:
                {
                    var s = (SancakPuaniOlayi)ip.Olay;
                    SahnedenKalkanlariBirak();
                    if (!atlandi) Efekt(ip, null, null);
                    // Kayıt oynatılırken skoru kur, eski duyuruları gösterme.
                    _arayuz.Bildir(new SavasBildirimi(SavasBildirimTuru.SancakPuani, null, atlandi ? null : s.Duyuru, _durum.Biz, _durum.Rakip));
                    break;
                }
                case IpucuTuru.SavasBitti:
                    if (!atlandi) Zafer(ip);
                    break;
                case IpucuTuru.AdimSonu: Esitlendi(atlandi); break;
                case IpucuTuru.Bilinmeyen:
                {
                    var bo = ip.Olay as BilinmeyenOlay;
                    _arayuz.Bildir(new SavasBildirimi(SavasBildirimTuru.Bilinmeyen, null, bo != null ? bo.HamTur : null));
                    break;
                }
            }
            return ek;
        }

        public void AtlamaBitti()
        {
            SesKes?.Invoke();
            _efekt.HepsiniDurdur();
            SahnedenKalkanlariBirak();
            for (int i = 0; i < _sirali.Count; i++)
            {
                var b = _sirali[i];
                bool canli = _durum.Bul(b.Id, out var d) && d.Canli;
                if(b.Yay)b.Yay.Nisan(null);
                b.YuvayaIsinla();
                b.Aninda(canli ? AnimasyonAdi.Bekleme : AnimasyonAdi.Olum);
                if (!canli) b.HalkaGoster(false, Color.clear);
                Can(b);
                if (d != null) _arayuz.DurumlarDegisti(b, d.Durumlar);
            }
            _kamera.Genel();
            if (_durum.Kazanan != null) Zafer(default);
        }

        /// <summary>Savaş kapanışı: bütün görünümler havuza.</summary>
        public void HepsiniBirak()
        {
            for (int i = _sirali.Count - 1; i >= 0; i--)
            {
                _arayuz.BirimKaldirildi(_sirali[i]);
                _havuz.Birak(_sirali[i]);
            }
            _sirali.Clear();
            _gorunum.Clear();
            _aktif = null;
        }

        // ------------------------------------------------------------------ işaretler

        void DalgaGirisi(in Ipucu ip, bool atlandi)
        {
            var d = (DalgaOlayi)ip.Olay;
            if (d.No == 0)
            {
                // parti ve anıt ilk dalgayla girer
                _grup.Clear();
                var tum = _katalog.Tum;
                for (int i = 0; i < tum.Count; i++) if (tum[i].Taraf == 'A' || tum[i].Taraf == 'N') _grup.Add(tum[i]);
                _dizilim.Grup(_grup, _yuvalar);
            }
            _grup.Clear();
            _katalog.Dalga(d.No, _grup);
            _dizilim.Grup(_grup, _yuvalar);

            var degisen = _durum.SonDegisenler;
            for (int i = 0; i < degisen.Count; i++)
            {
                int id = degisen[i];
                if (_gorunum.TryGetValue(id, out var mevcut))
                {
                    // yenilenen (restore) parti birimi
                    mevcut.Goster(true);
                    if (!atlandi && mevcut.SimdikiAnimasyon == AnimasyonAdi.Olum) mevcut.Animasyon(AnimasyonAdi.Dirilme);
                    Can(mevcut);
                    if (_durum.Bul(id, out var dr)) _arayuz.DurumlarDegisti(mevcut, dr.Durumlar);
                    continue;
                }
                var b = Dogur(id, atlandi, ip.Sure);
                if (b != null && !atlandi) _efekt.Oynat(EfektAnahtarlari.Giris, null, b, BaglantiNoktasi.Ayak, 1f);
            }
            _arayuz.DalgaDegisti(d.No, d.Toplam);
            if (!atlandi) _kamera.Genel();
        }

        BirimGorunumu Dogur(int id, bool atlandi, float sure)
        {
            _katalog.Bul(id, out var s);
            var b = _havuz.Al(_cozum(id));
            if (b == null) return null;
            b.Ata(id, s);
            if (!_yuvalar.TryGetValue(id, out var yuva)) yuva = DizilimHesabi.Yuva(s != null ? s.Taraf : 'B', 0, 1, _dizilim.Ayarlar);
            b.YuvaAta(_dizilim.Dunya(yuva), _dizilim.DunyaYonu(yuva));
            b.Hiz = _hiz;
            b.Goster(true);
            if (atlandi || sure <= 0f)
            {
                b.YuvayaIsinla();
                b.Aninda(AnimasyonAdi.Bekleme);
            }
            else
            {
                b.Isinla(_dizilim.Dunya(_dizilim.Giris(b.Taraf, yuva)));
                b.Git(b.YuvaKonumu, sure);
                b.Animasyon(AnimasyonAdi.Giris);
            }
            _gorunum[id] = b;
            _sirali.Add(b);
            _arayuz.BirimEklendi(b);
            Can(b);
            return b;
        }

        void Etki(in Ipucu ip, GorselDegisim degisim, bool atlandi)
        {
            var e = ip.Etki;
            var h = G(ip.Hedef);
            if (h == null) return;
            if ((degisim & (GorselDegisim.Can | GorselDegisim.Mp)) != 0) Can(h);
            if ((degisim & GorselDegisim.Durumlar) != 0 && _durum.Bul(h.Id, out var d)) _arayuz.DurumlarDegisti(h, d.Durumlar);
            if ((degisim & GorselDegisim.Dirildi) != 0) h.Goster(true);
            // Marven'in kılıcı evre olayından sonra kalır. Sessiz tekrar
            // aynı görünümü kurar, can yüzdesini burada yeniden hesaplama.
            if (e is EvreEtkisi) h.EvreGoster();
            if (atlandi) return;

            var k = G(ip.Kaynak);
            switch (e)
            {
                case HasarEtkisi x:
                    _arayuz.HasarSayisi(h, Tam(x.Miktar), x.Kritik ? HasarSayisiTuru.Kritik : x.SilahEtkisi ? HasarSayisiTuru.SilahEtkisi : x.Zayiflik ? HasarSayisiTuru.Zayiflik : HasarSayisiTuru.Hasar);
                    if (x.Emilen > 0) _arayuz.HasarSayisi(h, Tam(x.Emilen), HasarSayisiTuru.Emilen);
                    if (x.Kritik) _kamera.Sarsinti(0.5f);
                    break;
                case HimayeEtkisi g:
                    _arayuz.HasarSayisi(h, Tam(g.Miktar), HasarSayisiTuru.Hasar);
                    break;
                case PatlatmaEtkisi p:
                    _arayuz.HasarSayisi(h, Tam(p.Miktar), HasarSayisiTuru.Sureli);
                    break;
                case SifaEtkisi s:
                    _arayuz.HasarSayisi(h, Tam(s.Miktar), HasarSayisiTuru.Sifa);
                    break;
                case ManaYakmaEtkisi m:
                    _arayuz.HasarSayisi(h, Tam(m.Miktar), HasarSayisiTuru.ManaYakma);
                    break;
                case DirencEtkisi r:
                    _arayuz.Bildir(new SavasBildirimi(SavasBildirimTuru.Direnc, h, r.Durum));
                    break;
                case SakinmaEtkisi w:
                    _arayuz.Bildir(new SavasBildirimi(SavasBildirimTuru.Sakinma, h, w.Durum));
                    break;
                case EvreEtkisi ev:
                    _arayuz.Bildir(new SavasBildirimi(SavasBildirimTuru.Evre, h, ev.Metin));
                    _kamera.Sarsinti(1f);
                    break;
                case SiraItmeEtkisi tm:
                    _arayuz.Bildir(new SavasBildirimi(SavasBildirimTuru.SiraItme, h, null, tm.Deger));
                    break;
            }
            if (ip.Animasyon != AnimasyonAdi.Bekleme && !(e is ICanDegistiren c && c.Oldu)) h.Animasyon(ip.Animasyon);
            Efekt(ip, k, h);
        }

        void Anit(in Ipucu ip, bool atlandi)
        {
            var a = (AnitOlayi)ip.Olay;
            var b = G(a.Birim);
            switch (a.Cesit)
            {
                case AnitOlayTuru.Dirilis:
                    if (b == null) break;
                    b.Goster(true);
                    Can(b);
                    if (!atlandi) { b.Animasyon(AnimasyonAdi.Dirilme); Efekt(ip, b, b); }
                    break;
                case AnitOlayTuru.Onarim:
                    if (b == null) break;
                    Can(b);
                    if (!atlandi) { _arayuz.HasarSayisi(b, Tam(a.Miktar), HasarSayisiTuru.Onarim); Efekt(ip, b, b); }
                    break;
                default:
                    if (!atlandi) { Efekt(ip, null, null); _arayuz.Bildir(new SavasBildirimi(SavasBildirimTuru.AnitRaunt, null, null, a.Raunt, a.Toplam)); }
                    break;
            }
        }

        void Zafer(in Ipucu ip)
        {
            string k = _durum.Kazanan;
            char taraf = string.IsNullOrEmpty(k) ? '\0' : k[0];
            AktifAta(null);
            for (int i = 0; i < _sirali.Count; i++)
            {
                var b = _sirali[i];
                if (b.Taraf == taraf && _durum.Bul(b.Id, out var d) && d.Canli) b.Animasyon(AnimasyonAdi.Zafer);
            }
            if (ip.EfektAnahtari != null) _efekt.Oynat(ip.EfektAnahtari, null, null, BaglantiNoktasi.Ayak, 1f);
            _kamera.Zafer();
        }

        /// <summary>Adım sonu: motorun anlık görüntüsüyle düzeltilen birimler (olaysız değişimler: süre dolumu, can tavanı, son karşılık sonu).</summary>
        void Esitlendi(bool atlandi)
        {
            var degisen = _durum.SonDegisenler;
            for (int i = 0; i < degisen.Count; i++)
            {
                if (!_durum.Bul(degisen[i], out var d)) continue;
                if (!_gorunum.TryGetValue(d.Id, out var b))
                {
                    if (!d.Sahnede) continue;
                    b = Dogur(d.Id, true, 0f); // kurulum dışı birim (normalde olmaz): yuvasında belirir
                    if (b == null) continue;
                }
                Can(b);
                _arayuz.DurumlarDegisti(b, d.Durumlar);
                bool gorselOlu = b.SimdikiAnimasyon == AnimasyonAdi.Olum;
                if (!d.Canli && !gorselOlu) { if (atlandi) b.Aninda(AnimasyonAdi.Olum); else b.Animasyon(AnimasyonAdi.Olum); b.HalkaGoster(false, Color.clear); }
                else if (d.Canli && gorselOlu) { b.Goster(true); if (atlandi) b.Aninda(AnimasyonAdi.Bekleme); else b.Animasyon(AnimasyonAdi.Dirilme); }
            }
            SahnedenKalkanlariBirak();
        }

        // ------------------------------------------------------------------ yardımcılar

        BirimGorunumu G(int id) => id != 0 && _gorunum.TryGetValue(id, out var b) ? b : null;

        void Can(BirimGorunumu b)
        {
            if (b != null && _durum.Bul(b.Id, out var d)) _arayuz.CanDegisti(b, d.Can, d.CanMax, d.Mp, d.MpMax);
        }

        float Efekt(in Ipucu ip, BirimGorunumu kaynak, BirimGorunumu hedef) =>
            ip.EfektAnahtari == null ? 0f : _efekt.Oynat(ip.EfektAnahtari, kaynak, hedef, ip.Nokta, ip.Siddet);

        void AktifAta(BirimGorunumu b)
        {
            if (_aktif != null && _aktif != b) _aktif.HalkaGoster(false, Color.clear);
            _aktif = b;
            if (b != null && _ayar != null) b.HalkaGoster(true, _ayar.AktifHalkaRengi);
        }

        // Yeni dalga girmeden önceki dalgaların (ölü) B birimlerini havuza bırakır.
        void OncekiDalgayiKaldir(int yeniDalga)
        {
            _birakilacak.Clear();
            for (int i = 0; i < _sirali.Count; i++)
            {
                var b = _sirali[i];
                if (b.Taraf != 'B' || b.Sablon == null || b.Sablon.Dalga >= yeniDalga) continue;
                if (_durum.Bul(b.Id, out var d) && d.Canli && d.Sahnede) continue;
                _birakilacak.Add(b);
            }
            Birak(_birakilacak);
        }

        void SahnedenKalkanlariBirak()
        {
            _birakilacak.Clear();
            for (int i = 0; i < _sirali.Count; i++)
                if (_durum.Bul(_sirali[i].Id, out var d) && !d.Sahnede) _birakilacak.Add(_sirali[i]);
            Birak(_birakilacak);
        }

        void Birak(List<BirimGorunumu> l)
        {
            for (int i = 0; i < l.Count; i++)
            {
                var b = l[i];
                if (b == _aktif) _aktif = null;
                _arayuz.BirimKaldirildi(b);
                _gorunum.Remove(b.Id);
                _sirali.Remove(b);
                _havuz.Birak(b);
            }
            l.Clear();
        }

        static int Tam(double x) => (int)Math.Round(x);
    }
}
