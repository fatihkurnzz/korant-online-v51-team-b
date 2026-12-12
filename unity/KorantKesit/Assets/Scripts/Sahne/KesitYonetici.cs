// Kesit yöneticisi: yükleme, oturum (Canlı: Jint'te gerçek battle.js / İzle: ornek_kayit.json), oyuncu girdisi, dalgalar.
// Savaş MANTIĞI burada yok: her şey Korant.Motor.SavasMotoru'ndan gelir; burası yalnız gösterir.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Korant.Motor;
using UnityEngine;

namespace Korant.Sahne
{
    public sealed class KesitYonetici : MonoBehaviour
    {
        public static KesitYonetici Ornek { get; private set; }

        public ArayuzYonetici Arayuz { get; private set; }
        public KameraYonetici Kamera { get; private set; }
        public KesitVeri Veri { get; private set; } = new KesitVeri();

        enum Kip { Yok, Canli, Izle }

        ModelFabrikasi fabrika;
        OlayOynatici oynatici;
        Transform birimKoku;
        readonly Dictionary<int, BirimGorsel> birimler = new Dictionary<int, BirimGorsel>();

        // Yüklenen veriler
        readonly Dictionary<string, string> moduller = new Dictionary<string, string>();
        string kurulumJson;
        List<KayitAdimi> kayit;
        string motorYuklemeHatasi;

        // Oturum durumu
        Kip kip = Kip.Yok;
        bool oto;
        int hiz = 1;
        SavasMotoru motor;
        bool motorKullanilamaz;
        bool sonucGosterildi;
        bool hazir;

        // Oyuncu seçimi
        int secimBirimi;
        string bekleyenBeceri;
        readonly List<int> gecerliHedefler = new List<int>();
        string secilenBeceri;
        int secilenHedef;
        bool secimHazir;

        // ---------- Yaşam döngüsü ----------

        void Awake()
        {
            if (Ornek != null && Ornek != this) { Destroy(gameObject); return; }
            Ornek = this;
            if (!KaliteYonetici.Uygulandi) KaliteYonetici.Baslat(); // kare hızı 60 + kalite kademesi (normalde KesitBaslatici çağırır)
            Screen.sleepTimeout = SleepTimeout.NeverSleep;
            Screen.autorotateToPortrait = false;
            Screen.autorotateToPortraitUpsideDown = false;
            Screen.autorotateToLandscapeLeft = true;
            Screen.autorotateToLandscapeRight = true;
            if (Application.isMobilePlatform) Screen.orientation = ScreenOrientation.AutoRotation;
        }

        void OnDestroy()
        {
            if (Ornek == this) Ornek = null;
            if (BirimGorsel.Tiklandi == (Action<int>)BirimTiklandi) BirimGorsel.Tiklandi = null;
            Time.timeScale = 1f;
        }

        void Start()
        {
            // Sahnedeki başka ışıkları kapat (kesit kendi ışığını kurar)
            foreach (var l in FindObjectsByType<Light>(FindObjectsSortMode.None)) l.enabled = false;

            Kamera = KameraYonetici.Kur();
            Arena.Kur(transform);
            Arayuz = ArayuzYonetici.Kur(transform, Kamera.Kamera);
            Arayuz.OtoTik = OtoDegistir;
            Arayuz.HizTik = HizDegistir;
            Arayuz.IzleTik = IzleDegistir;
            Arayuz.DurumAdi = s => Veri.DurumAdi(s);
            Arayuz.DurumIyi = s => Veri.DurumIyi(s);
            birimKoku = new GameObject("Birimler").transform;
            birimKoku.SetParent(transform, false);
            fabrika = new ModelFabrikasi();
            oynatici = new OlayOynatici(this);
            BirimGorsel.Tiklandi = BirimTiklandi;
            StartCoroutine(Yukle());
        }

        // ---------- Yükleme ----------

        IEnumerator Yukle()
        {
            Arayuz.Yukleniyor("Veriler yükleniyor…");
            var meta = new IndirmeSonucu();
            yield return Yukleyici.Indir("kesit/kurulum_meta.json", meta, true);
            if (meta.Tamam)
            {
                try { Veri = KesitVeri.Coz(meta.Metin); }
                catch (Exception e) { Debug.LogException(e); Arayuz.Hata("kurulum_meta.json okunamadı: " + e.Message); }
            }
            else Arayuz.Hata(meta.Hata);

            var kur = new IndirmeSonucu();
            yield return Yukleyici.Indir("kesit/kurulum.json", kur, true);
            if (kur.Tamam) kurulumJson = kur.Metin;
            else motorYuklemeHatasi = kur.Hata;

            var kay = new IndirmeSonucu();
            yield return Yukleyici.Indir("kesit/ornek_kayit.json", kay, true);
            if (kay.Tamam)
            {
                try { kayit = KesitVeri.KayitCoz(kay.Metin); }
                catch (Exception e) { Debug.LogException(e); }
            }

            // JS motor dosyaları
            Arayuz.Yukleniyor("Savaş motoru dosyaları yükleniyor…");
            var liste = new IndirmeSonucu();
            yield return Yukleyici.Indir("js/liste.json", liste, true);
            List<string> adlar = null;
            if (liste.Tamam)
            {
                try { adlar = ListeCoz(liste.Metin); }
                catch (Exception e) { motorYuklemeHatasi = "js/liste.json: " + e.Message; }
            }
            else motorYuklemeHatasi = liste.Hata;
            if (adlar != null)
            {
                foreach (var ad in adlar)
                {
                    string yol = ad.StartsWith("shared/") ? "js/" + ad : "js/shared/" + ad;
                    string anahtar = ad.Contains("/") ? ad.Substring(ad.LastIndexOf('/') + 1) : ad;
                    var d = new IndirmeSonucu();
                    yield return Yukleyici.Indir(yol, d, true);
                    if (d.Tamam) moduller[anahtar] = d.Metin;
                    else { motorYuklemeHatasi = d.Hata; break; }
                }
                if (motorYuklemeHatasi == null && !moduller.ContainsKey("battle.js")) motorYuklemeHatasi = "battle.js listede yok";
            }

            // Modeller (her dosya bir kez)
            Arayuz.Yukleniyor("Modeller yükleniyor…");
            foreach (var m in ModelAyarlari.TumModeller(Veri.Birimler.Values)) yield return fabrika.Yukle(m);
            foreach (var m in ModelAyarlari.TumModeller(Veri.Birimler.Values))
                if (fabrika.Hata(m) != null) Arayuz.Hata("Model yüklenemedi (" + fabrika.Hata(m) + ") — yedek gövde kullanılıyor.");

            Arayuz.YuklemeBitti();
            hazir = true;
            if (motorYuklemeHatasi != null || kurulumJson == null)
            {
                motorKullanilamaz = true;
                Arayuz.Hata("Savaş motoru yüklenemedi: " + (motorYuklemeHatasi ?? "kurulum.json yok") + " — kayıttan izleme kipi.");
                OturumBaslat(Kip.Izle);
            }
            else OturumBaslat(Kip.Canli);
        }

        static List<string> ListeCoz(string json)
        {
            var kok = Json.Coz(json);
            var l = V.Liste(kok);
            if (l == null)
            {
                var d = V.Sozluk(kok);
                if (d != null) foreach (var kv in d) { l = V.Liste(kv.Value); if (l != null) break; }
            }
            if (l == null) throw new FormatException("dosya listesi bulunamadı");
            var r = new List<string>();
            foreach (var x in l) if (x is string s && s.Length > 0) r.Add(s);
            return r;
        }

        // ---------- Oturum ----------

        void OturumBaslat(Kip yeni)
        {
            StopAllCoroutines();
            Temizle();
            kip = yeni;
            sonucGosterildi = false;
            Time.timeScale = hiz;
            UstDugmeleriGuncelle();
            StartCoroutine(yeni == Kip.Canli ? CanliOturum() : IzleOturum());
        }

        void Temizle()
        {
            foreach (var b in birimler.Values) if (b != null) Destroy(b.gameObject);
            birimler.Clear();
            Arayuz.Temizle();
            Kamera.Sifirla();
            motor = null;
            bekleyenBeceri = null;
            gecerliHedefler.Clear();
            secimHazir = false;
        }

        void UstDugmeleriGuncelle() => Arayuz.UstDugmeler(oto, hiz, kip == Kip.Izle, !motorKullanilamaz);

        IEnumerator CanliOturum()
        {
            Arayuz.Kip("Canlı savaş · battle.js (Jint)");
            Arayuz.Dalga(0, Veri.DalgaSayisi);
            Arayuz.Ipucu("Savaş motoru hazırlanıyor…");

            var tOlustur = Task.Run(() => SavasMotoru.Olustur(moduller, kurulumJson));
            while (!tOlustur.IsCompleted) yield return null;
            if (tOlustur.IsFaulted || tOlustur.IsCanceled) { MotorHatasi(tOlustur.Exception); yield break; }
            motor = tOlustur.Result;
            var m = motor;

            // Kahramanlar (motorun listesi + meta görüntü bilgisi)
            List<BirimBilgi> kahramanlar;
            try { kahramanlar = m.Birimler().Where(d => d.Taraf == "A").Select(BilgiBirlestir).OrderBy(b => b.Yuva).ToList(); }
            catch (Exception e) { MotorHatasi(e); yield break; }
            Arayuz.Ipucu("");
            yield return KahramanlariGetir(kahramanlar);

            var tBas = Task.Run(() => m.Baslat());
            while (!tBas.IsCompleted) yield return null;
            if (tBas.IsFaulted) { MotorHatasi(tBas.Exception); yield break; }
            AdimSonucu s = tBas.Result;

            while (true)
            {
                yield return oynatici.Oynat(Olaylar(s));
                try { Senkronla(m.Birimler().Select(Anlik)); }
                catch (Exception e) { Debug.LogException(e); }

                if (!string.IsNullOrEmpty(s.Bitti))
                {
                    if (!sonucGosterildi) SonucGoster(s.Bitti);
                    yield break;
                }
                if (s.Bekleyen == null)
                {
                    Arayuz.Hata("Motor bekleyen birim döndürmedi.");
                    yield break;
                }
                int bid = s.Bekleyen.Value;
                AdimSonucu yeni = null;
                while (yeni == null)
                {
                    string bec;
                    int hed;
                    if (oto)
                    {
                        AktifBirim(bid);
                        var tOto = Task.Run(() => m.OtoSecim());
                        while (!tOto.IsCompleted) yield return null;
                        if (tOto.IsFaulted) { MotorHatasi(tOto.Exception); yield break; }
                        bec = tOto.Result.BeceriId;
                        hed = tOto.Result.HedefId;
                        yield return new WaitForSeconds(0.2f);
                    }
                    else
                    {
                        yield return OyuncuSecimi(bid);
                        if (!secimHazir) continue; // bu arada Oto açıldı
                        bec = secilenBeceri;
                        hed = secilenHedef;
                    }
                    var tIl = Task.Run(() => m.Ilerle(bec, hed));
                    while (!tIl.IsCompleted) yield return null;
                    if (tIl.IsFaulted)
                    {
                        var e = tIl.Exception != null ? tIl.Exception.GetBaseException() : null;
                        var sh = e as SavasHatasi;
                        if (sh != null)
                        {
                            Arayuz.Hata("Geçersiz hamle: " + sh.Kod);
                            continue; // durum değişmedi, yeniden seç
                        }
                        MotorHatasi(e);
                        yield break;
                    }
                    yeni = tIl.Result;
                    Arayuz.Hata("");
                }
                s = yeni;
            }
        }

        void MotorHatasi(Exception e)
        {
            var asil = e is AggregateException ae ? ae.GetBaseException() : e;
            Debug.LogException(asil ?? new Exception("bilinmeyen motor hatası"));
            motorKullanilamaz = true;
            motor = null;
            string msj = asil != null ? asil.Message : "?";
            if (msj.Length > 220) msj = msj.Substring(0, 220) + "…";
            OturumBaslat(Kip.Izle);
            Arayuz.Hata("Motor hatası: " + msj + " — kayıttan izleme kipine geçildi.");
        }

        IEnumerator IzleOturum()
        {
            Arayuz.Kip("İzle · kayıtlı savaş (ornek_kayit.json)");
            Arayuz.Dalga(0, Veri.DalgaSayisi);
            if (kayit == null || kayit.Count == 0)
            {
                Arayuz.Hata("Kayıt dosyası (ornek_kayit.json) okunamadı.");
                yield break;
            }
            var kahramanlar = Veri.Birimler.Values.Where(b => b.Taraf == "A").OrderBy(b => b.Yuva).ToList();
            yield return KahramanlariGetir(kahramanlar);

            int? bekleyen = null;
            foreach (var adim in kayit)
            {
                if (adim.SecimBeceri != null && bekleyen.HasValue)
                {
                    // Kayıttaki oyuncu seçimini kısaca göster
                    var b = Birim(bekleyen.Value);
                    AktifBirim(bekleyen.Value);
                    if (b != null && b.Bilgi != null)
                        Arayuz.Sira("Sıra: " + b.Bilgi.Ad + " → " + Veri.YetenekAdi(bekleyen.Value, adim.SecimBeceri));
                    yield return new WaitForSeconds(0.5f);
                    Arayuz.Sira("");
                }
                yield return oynatici.Oynat(adim.Olaylar);
                Senkronla(adim.Birimler);
                if (!string.IsNullOrEmpty(adim.Bitti))
                {
                    if (!sonucGosterildi) SonucGoster(adim.Bitti);
                    yield break;
                }
                bekleyen = adim.Bekleyen;
            }
        }

        static List<Dictionary<string, object>> Olaylar(AdimSonucu s)
        {
            if (s == null) return new List<Dictionary<string, object>>();
            if (s.Olaylar != null) return s.Olaylar;
            var r = new List<Dictionary<string, object>>();
            var l = V.Liste(Json.Coz(s.OlaylarJson));
            if (l != null) foreach (var x in l) { var d = V.Sozluk(x); if (d != null) r.Add(d); }
            return r;
        }

        // ---------- Birimler ----------

        public BirimGorsel Birim(int id)
        {
            BirimGorsel b;
            return birimler.TryGetValue(id, out b) && b != null ? b : null;
        }

        BirimBilgi BilgiBirlestir(BirimDurumu d)
        {
            BirimBilgi b;
            if (!Veri.Birimler.TryGetValue(d.Id, out b))
            {
                b = new BirimBilgi
                {
                    Id = d.Id, Taraf = d.Taraf, Ad = d.Ad, Sinif = d.Sinif, SinifAd = d.Sinif, Canavar = d.Canavar,
                    Dalga = d.Dalga, Yuva = d.Yuva, Seviye = 1, CanMax = d.CanMax, MpMax = d.MpMax,
                };
                Veri.Birimler[d.Id] = b;
            }
            else
            {
                if (d.CanMax > 0) b.CanMax = d.CanMax;
                b.MpMax = d.MpMax;
            }
            return b;
        }

        BirimBilgi BilgiBul(int id)
        {
            BirimBilgi b;
            if (Veri.Birimler.TryGetValue(id, out b)) return b;
            if (motor != null)
            {
                try
                {
                    var d = motor.Birimler().FirstOrDefault(x => x.Id == id);
                    if (d != null) return BilgiBirlestir(d);
                }
                catch (Exception e) { Debug.LogException(e); }
            }
            return new BirimBilgi { Id = id, Taraf = "B", Ad = "#" + id, Sinif = "canavar", Canavar = true, Seviye = 1, CanMax = 1 };
        }

        static BirimAnlik Anlik(BirimDurumu d)
        {
            var a = new BirimAnlik { Id = d.Id, Can = d.Can, CanMax = d.CanMax, Mp = d.Mp, MpMax = d.MpMax, Canli = d.Canli };
            if (d.Durumlar != null) a.Durumlar.AddRange(d.Durumlar);
            return a;
        }

        void Senkronla(IEnumerable<BirimAnlik> liste)
        {
            foreach (var d in liste)
            {
                var b = Birim(d.Id);
                if (b == null) continue;
                b.Can = d.Can;
                if (d.CanMax > 0) b.CanMax = d.CanMax;
                b.Mp = d.Mp;
                if (d.MpMax > 0) b.MpMax = d.MpMax;
                b.Durumlar.Clear();
                b.Durumlar.AddRange(d.Durumlar);
                if (!d.Canli && b.Canli) StartCoroutine(b.Olum());
                else if (d.Canli && !b.Canli) StartCoroutine(b.Dirilis());
            }
        }

        public static Vector3 YuvaKonumu(string taraf, int yuva, int adet)
        {
            float ofs = yuva - (Mathf.Max(1, adet) - 1) * 0.5f;
            bool a = taraf == "A";
            float x = (a ? -3.5f : 3.5f) + (a ? -1f : 1f) * (ofs * 0.55f + (yuva % 2 == 1 ? 0.5f : 0f));
            return new Vector3(x, 0f, ofs * 2.1f);
        }

        static Quaternion YuvaYonu(string taraf) => Quaternion.LookRotation(taraf == "A" ? Vector3.right : Vector3.left);

        BirimGorsel BirimOlustur(BirimBilgi bi, int adet, Vector3 girisOfseti)
        {
            var yuva = YuvaKonumu(bi.Taraf, bi.Yuva, adet);
            var yon = YuvaYonu(bi.Taraf);
            var g = BirimGorsel.Olustur(bi, birimKoku, yuva + girisOfseti, yon);
            g.YuvaKonumu = yuva;
            g.YuvaYonu = yon;
            var eski = Birim(bi.Id);
            if (eski != null) { Arayuz.CubukKaldir(bi.Id); Destroy(eski.gameObject); }
            birimler[bi.Id] = g;
            Arayuz.CubukEkle(g);
            return g;
        }

        IEnumerator KahramanlariGetir(List<BirimBilgi> liste)
        {
            var yeni = new List<BirimGorsel>();
            foreach (var bi in liste) yeni.Add(BirimOlustur(bi, liste.Count, new Vector3(-6f, 0f, 0f)));
            foreach (var g in yeni) yield return g.ModelKur(fabrika);
            yield return HepsiYurusun(yeni);
        }

        public IEnumerator DalgaGetir(int n, int toplam, List<int> idler)
        {
            Arayuz.Dalga(n, toplam > 0 ? toplam : Veri.DalgaSayisi);
            Arayuz.Duyuru(toplam > 1 ? "Dalga " + (n + 1) + " / " + toplam : "Savaş başlıyor!", 1.8f);
            // Önceki dalganın ölülerini kaldır
            foreach (var kv in birimler.ToList())
            {
                var b = kv.Value;
                if (b != null && b.Bilgi != null && !b.Bilgi.Kahraman && !b.Canli)
                {
                    Arayuz.CubukKaldir(kv.Key);
                    Destroy(b.gameObject);
                    birimler.Remove(kv.Key);
                }
            }
            var yeni = new List<BirimGorsel>();
            foreach (var id in idler)
            {
                var bi = BilgiBul(id);
                yeni.Add(BirimOlustur(bi, idler.Count, new Vector3(7f, 0f, 0f)));
            }
            foreach (var g in yeni) yield return g.ModelKur(fabrika);
            yield return HepsiYurusun(yeni);
        }

        IEnumerator HepsiYurusun(List<BirimGorsel> liste)
        {
            int kalan = 0;
            foreach (var g in liste)
            {
                if (g == null) continue;
                kalan++;
                StartCoroutine(YuruVeBekle(g, () => kalan--));
            }
            while (kalan > 0) yield return null;
        }

        IEnumerator YuruVeBekle(BirimGorsel g, Action bitti)
        {
            yield return g.Git(g.YuvaKonumu, 3.4f, false);
            if (g != null)
            {
                yield return g.Don(g.YuvaYonu, 0.15f);
                if (g != null) g.Bekle();
            }
            bitti();
        }

        public void AktifBirim(int id)
        {
            foreach (var kv in birimler) if (kv.Value != null) kv.Value.AktifYap(kv.Key == id);
        }

        // ---------- Oyuncu girdisi ----------

        IEnumerator OyuncuSecimi(int bid)
        {
            secimHazir = false;
            bekleyenBeceri = null;
            secimBirimi = bid;
            gecerliHedefler.Clear();
            AktifBirim(bid);
            var b = Birim(bid);
            var m = motor;
            if (m == null) yield break;

            var veriler = new List<BeceriDugmeVerisi>();
            bool hp = false, mp = false;
            try
            {
                foreach (var s in m.Beceriler(bid))
                    veriler.Add(new BeceriDugmeVerisi
                    {
                        Id = s.Id,
                        Ad = Veri.YetenekAdi(bid, s.Id, s.Ad),
                        Mp = (int)Math.Round(s.MpBedeli),
                        Bekleme = s.Bekleme,
                        Kullanilabilir = s.Kullanilabilir,
                        HedefTuru = s.HedefTuru,
                    });
                hp = IksirSor(m, bid, "hp");
                mp = IksirSor(m, bid, "mp");
            }
            catch (Exception e) { Debug.LogException(e); Arayuz.Hata("Yetenekler okunamadı: " + e.Message); }

            string ad = b != null && b.Bilgi != null ? b.Bilgi.Ad : ("#" + bid);
            Arayuz.BeceriCubugunuGoster("Sıra: " + ad + " — bir yetenek seç", veriler, Veri.IksirHpAd, hp, Veri.IksirMpAd, mp, BeceriSecildi);
            while (!secimHazir && !oto && kip == Kip.Canli) yield return null;
            HedefleriTemizle();
            Arayuz.BeceriCubugunuGizle();
        }

        static bool IksirSor(SavasMotoru m, int bid, string k)
        {
            try { return m.IksirIcilebilir(bid, k); }
            catch
            {
                try { return m.IksirIcilebilir(bid, "@" + k); }
                catch { return false; }
            }
        }

        void BeceriSecildi(string id)
        {
            if (secimHazir || motor == null) return;
            if (id.StartsWith("@"))
            {
                Sec(id, 0);
                return;
            }
            List<int> hedefler;
            try { hedefler = motor.Hedefler(secimBirimi, id).Where(x => x > 0).ToList(); }
            catch (Exception e) { Arayuz.Hata("Hedefler alınamadı: " + e.Message); return; }
            HedefleriTemizle();
            if (hedefler.Count == 0)
            {
                Sec(id, 0);
                return;
            }
            bekleyenBeceri = id;
            gecerliHedefler.AddRange(hedefler);
            Arayuz.SeciliBeceri(id);
            var ben = Birim(secimBirimi);
            foreach (var h in hedefler)
            {
                var t = Birim(h);
                if (t == null) continue;
                bool dost = ben != null && t.Bilgi != null && ben.Bilgi != null && t.Bilgi.Taraf == ben.Bilgi.Taraf;
                t.HedefYap(true, dost ? new Color(0.35f, 1f, 0.45f) : new Color(1f, 0.25f, 0.2f));
            }
            Arayuz.Ipucu("Hedef seç: " + Veri.YetenekAdi(secimBirimi, id));
        }

        void BirimTiklandi(int id)
        {
            if (kip != Kip.Canli || secimHazir || bekleyenBeceri == null) return;
            if (!gecerliHedefler.Contains(id)) return;
            Sec(bekleyenBeceri, id);
        }

        void Sec(string beceri, int hedef)
        {
            secilenBeceri = beceri;
            secilenHedef = hedef;
            secimHazir = true;
            bekleyenBeceri = null;
        }

        void HedefleriTemizle()
        {
            foreach (var b in birimler.Values) if (b != null) b.HedefYap(false, Color.white);
            gecerliHedefler.Clear();
        }

        // ---------- Üst düğmeler ----------

        void OtoDegistir()
        {
            if (kip != Kip.Canli) return;
            oto = !oto;
            UstDugmeleriGuncelle();
        }

        void HizDegistir()
        {
            hiz = hiz % 3 + 1;
            Time.timeScale = hiz;
            UstDugmeleriGuncelle();
        }

        void IzleDegistir()
        {
            if (!hazir) return;
            if (kip == Kip.Canli) OturumBaslat(Kip.Izle);
            else if (!motorKullanilamaz) OturumBaslat(Kip.Canli);
        }

        // ---------- Sonuç ----------

        public void SonucGoster(string kazanan)
        {
            if (sonucGosterildi) return;
            sonucGosterildi = true;
            AktifBirim(-1);
            bool zafer = kazanan == "A";
            string alt = kazanan == "D" ? "Tur sınırı doldu — berabere." : (zafer ? "Kristal Nöbeti tutuldu!" : "Kahramanlar düştü.");
            try
            {
                if (motor != null && kip == Kip.Canli)
                {
                    var oz = V.Sozluk(motor.Ozet());
                    if (oz != null) alt += "\nTur: " + V.Int(oz, "turns") + " · Öldürülen: " + (V.Liste(oz, "kills")?.Count ?? 0) + " · Kayıp: " + V.Int(oz, "deaths");
                }
            }
            catch (Exception e) { Debug.LogException(e); }
            foreach (var b in birimler.Values)
                if (b != null && b.Canli && b.Bilgi != null && b.Bilgi.Kahraman == zafer)
                    b.Oynat(b.Gorunum.Klipler.Onay, true, 0.2f);
            Kamera.Varsayilan(0.8f);
            Arayuz.Sonuc(zafer, alt, () => OturumBaslat(kip == Kip.Yok ? Kip.Izle : kip));
        }
    }
}
