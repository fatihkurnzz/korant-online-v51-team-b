using System.Collections.Generic;
using System.IO;
using System.Linq;
using NUnit.Framework;

namespace Korant.Savas.Arayuz.Testler
{
    public class UcanSayiTestleri
    {
        static UcanSayiAyari A => Veri.Jeton.ucanSayi;

        [Test]
        public void JetonDegerleri()
        {
            Assert.AreEqual(1.1f, A.omur, 1e-6);
            Assert.AreEqual(70f, A.yukselme);
            Assert.AreEqual(21f, A.satir);
            Assert.AreEqual(0.2f, A.ustOran, 1e-6);
            Assert.AreEqual(12f, A.ustPx);
            Assert.AreEqual(15f, A.yatayKayma);
            Assert.AreEqual(0.15f, A.olcekTepeK, 1e-6);
            Assert.AreEqual(0.6f, A.olcekBaslangic, 1e-6);
            Assert.AreEqual(4f, A.olcekEgim);
            Assert.AreEqual(1f, A.olcekSon);
            Assert.AreEqual(0.3f, A.solma, 1e-6);
            Assert.AreEqual(0.5f, A.yigmaUzaklikKare, 1e-6);
            Assert.AreEqual(0.3f, A.yigmaSn, 1e-6);
        }

        [Test]
        public void Egri()
        {
            Assert.AreEqual(0.6f, UcanSayiEgrisi.Olcek(0, A), 1e-6);
            Assert.AreEqual(1.2f, UcanSayiEgrisi.Olcek(0.14999f, A), 1e-3, "0,6 → 1,2");
            Assert.AreEqual(1f, UcanSayiEgrisi.Olcek(0.15f, A), 1e-6, "k=0,15'te 1'e sıçrar");
            Assert.AreEqual(0f, UcanSayiEgrisi.K(1.1f, A), 1e-6);
            Assert.AreEqual(1f, UcanSayiEgrisi.K(0f, A), 1e-6);
            Assert.AreEqual(1f, UcanSayiEgrisi.Alfa(0.8f, A), 1e-6);
            Assert.AreEqual(0.5f, UcanSayiEgrisi.Alfa(0.15f, A), 1e-6, "son 0,3 sn doğrusal solma");
            Assert.AreEqual(0f, UcanSayiEgrisi.Alfa(0f, A), 1e-6);
            // 70 px yükselme (ekran üst sınırına takılmıyorsa)
            UcanSayiEgrisi.Konum(400, 300, 10, 1f, 0, 406, A, out var x, out var y);
            Assert.AreEqual(410f, x, 1e-4);
            Assert.AreEqual(230f, y, 1e-4);
            // satır 1 → 21 px aşağı
            UcanSayiEgrisi.Konum(400, 300, 0, 0.5f, 1, 406, A, out _, out var y1);
            Assert.AreEqual(300f - 35f + 21f, y1, 1e-4);
            // üst sınır: yük·0,2 + 12
            UcanSayiEgrisi.Konum(400, 50, 0, 1f, 0, 406, A, out _, out var y2);
            Assert.AreEqual(406f * 0.2f + 12f, y2, 1e-4);
            Assert.AreEqual(-15f, UcanSayiEgrisi.Kayma(0f, A), 1e-6);
            Assert.AreEqual(0f, UcanSayiEgrisi.Kayma(0.5f, A), 1e-6);
        }

        sealed class Etkin : IEtkinSayilar
        {
            public readonly List<(float x, float y, float z, float yas, int satir)> L = new List<(float, float, float, float, int)>();
            public int Sayi => L.Count;

            public void Al(int i, out float x, out float y, out float z, out float yas, out int satir) =>
                (x, y, z, yas, satir) = L[i];
        }

        [Test]
        public void SatirYigma()
        {
            var e = new Etkin();
            Assert.AreEqual(0, UcanSayiEgrisi.Satir(0, 0, 0, e, A));
            e.L.Add((0, 0, 0, 0.1f, 0));
            Assert.AreEqual(1, UcanSayiEgrisi.Satir(0.2f, 0, 0, e, A), "yakın ve yeni → alt satır");
            e.L.Add((0, 0, 0, 0.2f, 1));
            Assert.AreEqual(2, UcanSayiEgrisi.Satir(0, 0, 0, e, A));
            Assert.AreEqual(0, UcanSayiEgrisi.Satir(5, 0, 0, e, A), "uzak");
            e.L.Clear();
            e.L.Add((0, 0, 0, 0.5f, 0));
            Assert.AreEqual(0, UcanSayiEgrisi.Satir(0, 0, 0, e, A), "0,3 sn'den eski");
        }
    }

    public class KareTestleri
    {
        [Test]
        public void OnYediKeyframeCozulur()
        {
            var j = Veri.Jeton;
            Assert.AreEqual(17, j.kareler.Count);
            CollectionAssert.IsEmpty(j.uyarilar, string.Join("\n", j.uyarilar));
            foreach (var ad in new[] { "bwPulse", "selGlow", "tgtB", "g2BantGir", "p33-nabiz", "bopen", "bline", "bend", "rays", "bossIn", "mvig", "otoTip", "lowHp", "lowBar", "tgtA", "p33-acil", "kpLoot" })
                Assert.IsNotNull(j.Kare(ad), ad);
        }

        [Test]
        public void Ornekleme()
        {
            var j = Veri.Jeton;
            var bopen = j.Kare("bopen");
            var lin = new Zamanlama { dogrusal = true };
            Assert.AreEqual(0f, bopen.Iz(KareOzelligi.Opaklik).Ornekle(0f, 1f, lin), 1e-6);
            Assert.AreEqual(1f, bopen.Iz(KareOzelligi.Opaklik).Ornekle(0.15f, 1f, lin), 1e-6);
            Assert.AreEqual(1f, bopen.Iz(KareOzelligi.Opaklik).Ornekle(0.5f, 1f, lin), 1e-6);
            Assert.AreEqual(0f, bopen.Iz(KareOzelligi.Opaklik).Ornekle(1f, 1f, lin), 1e-6);
            Assert.AreEqual(1.15f, bopen.Iz(KareOzelligi.Olcek).Ornekle(0f, 1f, lin), 1e-6);
            Assert.AreEqual(0.98f, bopen.Iz(KareOzelligi.Olcek).Ornekle(1f, 1f, lin), 1e-6);
            Assert.AreEqual(12f, bopen.Iz(KareOzelligi.HarfAraligi).Ornekle(0f, 0f, lin), 1e-6);
            Assert.AreEqual(12f * (1f - 0.075f), bopen.Iz(KareOzelligi.HarfAraligi).Ornekle(0.075f, 0f, lin), 1e-4, "özelliği olmayan 15% karesi anahtar değil: 0% → örtük 100% (temel)");
            var bossIn = j.Kare("bossIn");
            Assert.AreEqual(40f, bossIn.Iz(KareOzelligi.OtelemeY).Ornekle(0f, 0f, lin), 1e-6);
            Assert.AreEqual(0.9f, bossIn.Iz(KareOzelligi.Olcek).Ornekle(0f, 1f, lin), 1e-6);
            var bline = j.Kare("bline");
            Assert.AreEqual(220f, bline.Iz(KareOzelligi.GenislikPx).Ornekle(0.5f, 0f, lin), 1e-6);
            Assert.AreEqual(18f, bline.Iz(KareOzelligi.GenislikVw).Ornekle(0.5f, 0f, lin), 1e-6);
            Assert.AreEqual(360f, j.Kare("rays").Iz(KareOzelligi.Donme).Ornekle(1f, 0f, lin), 1e-6);
            Assert.AreEqual(1.18f, j.Kare("selGlow").Iz(KareOzelligi.Parlaklik).Ornekle(0.5f, 1f, lin), 1e-6);
            Assert.AreEqual(1f, j.Kare("selGlow").Iz(KareOzelligi.Parlaklik).Ornekle(0f, 1f, lin), 1e-6);
            Assert.AreEqual(1f, j.Kare("tgtA").Iz(KareOzelligi.Parilti).Ornekle(0.5f, 0f, lin), 1e-6);
            Assert.AreEqual(-6f, j.Kare("otoTip").Iz(KareOzelligi.OtelemeY).Ornekle(0f, 0f, lin), 1e-6);
            Assert.AreEqual(0f, j.Kare("otoTip").Iz(KareOzelligi.OtelemeY).Ornekle(0.5f, 0f, lin), 1e-6);
        }

        [Test]
        public void Zamanlamalar()
        {
            var e = Zamanlama.Coz("ease-out");
            Assert.AreEqual(0f, e.Uygula(0f), 1e-6);
            Assert.AreEqual(1f, e.Uygula(1f), 1e-6);
            Assert.Greater(e.Uygula(0.5f), 0.5f);
            float onceki = 0;
            for (int i = 1; i <= 20; i++)
            {
                var v = e.Uygula(i / 20f);
                Assert.GreaterOrEqual(v, onceki);
                onceki = v;
            }

            var b = Zamanlama.Coz("cubic-bezier(0.2, 1.4, 0.4, 1)");
            Assert.Greater(b.Uygula(0.6f), 1f, "bossIn eğrisi 1'i aşar");
            Assert.AreEqual(0.5f, Zamanlama.Coz("linear").Uygula(0.5f), 1e-6);
        }

        [Test]
        public void ParcaAnimasyonlari()
        {
            var j = Veri.Jeton;
            var sel = j.AnimasyonAdi("selGlow");
            Assert.IsNotNull(sel);
            Assert.AreEqual(1.3f, sel.sure, 1e-6);
            Assert.IsTrue(sel.sonsuz);
            var bant = j.AnimasyonAdi("g2BantGir");
            Assert.AreEqual(1.5f, bant.sure, 1e-6);
            Assert.IsFalse(bant.sonsuz);
            Assert.AreEqual(j.zaman.duyuruSn, bant.sure, 1e-6, "duyuru süresi = bant animasyonu");
            var bopen = j.AnimasyonAdi("bopen");
            Assert.AreEqual(2.1f, bopen.sure, 1e-6);
            Assert.AreEqual(0.35f, bopen.Ilerleme(0.245f, 3f), 1e-4, "3x hızda süre 0,7 sn");
            Assert.IsTrue(bopen.Bitti(0.71f, 3f));
            var boss = j.AnimasyonAdi("bossIn");
            Assert.AreEqual(0.5f, boss.sure, 1e-6);
            Assert.AreEqual(1.4f, boss.zamanlama.y1, 1e-6);
            Assert.AreEqual(0.25f, sel.Ilerleme(1.3f * 10.25f), 1e-3, "sonsuz döngü");
        }
    }

    public class JetonTestleri
    {
        [Test]
        public void Zamanlar()
        {
            var z = Veri.Jeton.zaman;
            Assert.AreEqual(2.1f, z.acilisSn, 1e-6);
            Assert.AreEqual(1.5f, z.duyuruSn, 1e-6);
            Assert.AreEqual(2.6f, z.bitisSn, 1e-6);
            Assert.AreEqual(1.6f, z.sonucGecikmeSn, 1e-6);
            Assert.AreEqual(2.3f, z.bossCikisSn, 1e-6);
            Assert.AreEqual(2.9f, z.bossSilinmeSn, 1e-6);
            Assert.AreEqual(1.4f, z.ustaVinyetSn, 1e-6);
            Assert.AreEqual(0.45f, z.parlamaSn, 1e-6);
            Assert.AreEqual(3f, z.otoIpucuSn, 1e-6);
            Assert.AreEqual(4f, z.basUstuKenar);
            Assert.AreEqual(7f, z.basUstuBosluk);
            Assert.AreEqual(0.3f, z.dusukCanOrani, 1e-6);
        }

        [Test]
        public void BilesenVeDurumKapsami()
        {
            var j = Veri.Jeton;
            Assert.AreEqual(23, j.bilesenler.Count);
            Assert.AreEqual(65, j.bilesenler.Sum(b => b.durumlar.Count));
            CollectionAssert.AreEquivalent(new[] { "temel", "secili", "kilitli", "bos", "mana_yetersiz", "devre_disi", "bekleme" }, j.Bilesen("beceri").durumlar);
            CollectionAssert.AreEquivalent(new[] { "can", "mana", "devre_disi" }, j.Bilesen("iksir").durumlar);
            Assert.AreEqual(19, j.Bilesen("sayi").durumlar.Count);
        }

        [Test]
        public void MetinKaliplari()
        {
            var j = Veri.Jeton;
            Assert.AreEqual("{0} / {1}", j.Kalip("oyuncu_karti", "normal", "can_yazi")?.kalip);
            Assert.AreEqual("Sv.{0}", j.Kalip("oyuncu_karti", "normal", "sv")?.kalip);
            Assert.AreEqual("Dalga {0} / {1}", j.Kalip("dalga", "normal", "buyuk")?.kalip);
            Assert.AreEqual("Sv. {0}", j.Kalip("hedef_karti", "normal", "alt")?.kalip);
            Assert.AreEqual("KRİTİK {0}", j.Kalip("sayi", "kritik", "yazi")?.kalip);
            Assert.AreEqual("+{0}", j.Kalip("sayi", "sifa", "yazi")?.kalip);
            Assert.AreEqual("ÖFKE ×{0}", j.Kalip("sayi", "ofke", "yazi")?.kalip);
            Assert.AreEqual("Direndi", j.Kalip("sayi", "iska", "yazi")?.Sabit);
            var y = new KarakterYazici();
            j.Kalip("oyuncu_karti", "normal", "can_yazi").Yaz(y, 1234, 5044);
            Assert.AreEqual("1.234 / 5.044", y.ToString(), "tr-TR binlik nokta");
        }
    }

    public class ModelTestleri
    {
        static HudBirimi B(int id, bool dost, bool boss = false, double can = 100, bool yz = false) =>
            new HudBirimi { Id = id, Dost = dost, Boss = boss, Can = can, CanMax = 100, YapayZeka = yz };

        [Test]
        public void OyuncuVeHedefKurali()
        {
            var m = new SavasHudModeli();
            m.Ekle(B(1, true, yz: true));
            m.Ekle(B(2, true));
            Assert.AreEqual(2, m.OyuncuId, "ilk yapay zekâsız dost");
            m.Ekle(B(10, false));
            m.Ekle(B(11, false));
            Assert.AreEqual(10, m.HedefId, "ilk canlı düşman");
            m.Vuruldu(11);
            Assert.AreEqual(11, m.HedefId, "son vurulan");
            m.Ekle(B(12, false, boss: true));
            Assert.AreEqual(12, m.HedefId, "boss öncelikli");
            m.HedefSecildi(10);
            Assert.AreEqual(10, m.HedefId, "seçili hedef en öncelikli");
            var d = m.CanDegisti(10, 0, 100, 0, 0);
            Assert.IsTrue((d & HudDegisiklik.Hedef) != 0);
            Assert.AreEqual(12, m.HedefId, "seçili öldü → boss");
            m.Kaldir(12);
            Assert.AreEqual(11, m.HedefId);
            m.OyuncuBelirle(1);
            Assert.AreEqual(1, m.OyuncuId);
        }

        [Test]
        public void DegisiklikBayraklariVeDusukCan()
        {
            var m = new SavasHudModeli { DusukCanOrani = Veri.Jeton.zaman.dusukCanOrani };
            m.Ekle(B(1, true));
            Assert.AreEqual(HudDegisiklik.Yok, m.CanDegisti(1, 100, 100, 0, 0));
            Assert.AreEqual(HudDegisiklik.Can, m.CanDegisti(1, 29, 100, 0, 0));
            Assert.IsTrue(m.DusukCan(m.Birim(1)));
            Assert.AreEqual(HudDegisiklik.Mana, m.CanDegisti(1, 29, 100, 5, 10));
            Assert.AreEqual(HudDegisiklik.Durum, m.DurumlarDegisti(1, new[] { "stun" }));
            Assert.AreEqual(HudDegisiklik.Yok, m.DurumlarDegisti(1, new[] { "stun" }));
            Assert.AreEqual(HudDegisiklik.Dalga | HudDegisiklik.Hedef, m.DalgaDegisti(0, 3) & (HudDegisiklik.Dalga | HudDegisiklik.Hedef) | HudDegisiklik.Hedef);
            Assert.AreEqual(0.5f, SavasHudModeli.Oran(1, 2));
            Assert.AreEqual(0.333f, SavasHudModeli.Oran(1, 3), 1e-6, "0,1 yüzde hassasiyeti");
            Assert.AreEqual(1f, SavasHudModeli.Oran(5, 2));
            Assert.AreEqual(3, SavasHudModeli.Tam(2.5));
        }

        [Test]
        public void BeceriDurumOnceligi()
        {
            Assert.AreEqual("bos", BeceriDurumlari.Hesapla(true, true, 3, 10, 0, false, true));
            Assert.AreEqual("kilitli", BeceriDurumlari.Hesapla(false, true, 3, 10, 0, false, true));
            Assert.AreEqual("bekleme", BeceriDurumlari.Hesapla(false, false, 2, 10, 0, false, true));
            Assert.AreEqual("mana_yetersiz", BeceriDurumlari.Hesapla(false, false, 0, 13, 12, true, true));
            Assert.AreEqual("devre_disi", BeceriDurumlari.Hesapla(false, false, 0, 13, 55, false, true));
            Assert.AreEqual("secili", BeceriDurumlari.Hesapla(false, false, 0, 13, 55, true, true));
            Assert.AreEqual("temel", BeceriDurumlari.Hesapla(false, false, 0, 0, 0, true, false));
            Assert.IsTrue(BeceriDurumlari.Tiklanir("secili"));
            Assert.IsFalse(BeceriDurumlari.Tiklanir("bekleme"));
            Assert.AreEqual("devre_disi", BeceriDurumlari.Iksir(false, 0, true));
            Assert.AreEqual("mana", BeceriDurumlari.Iksir(true, 2, true));
            // tüm sonuçlar jetonda var olan durumlar
            var durumlar = Veri.Jeton.Bilesen("beceri").durumlar;
            foreach (var d in new[] { BeceriDurumlari.Temel, BeceriDurumlari.Secili, BeceriDurumlari.Kilitli, BeceriDurumlari.Bos, BeceriDurumlari.ManaYetersiz, BeceriDurumlari.DevreDisi, BeceriDurumlari.Bekleme })
                CollectionAssert.Contains(durumlar, d);
        }

        [Test]
        public void SayiTurleriJetondaVar()
        {
            var sayi = Veri.Jeton.Bilesen("sayi").durumlar;
            foreach (var tur in new[] { "Hasar", "Kritik", "Zayiflik", "SilahEtkisi", "Emilen", "Sureli", "Sifa", "Iksir", "ManaYakma", "Onarim" })
            {
                var d = SayiTurleri.Durum(tur);
                CollectionAssert.Contains(sayi, d, tur);
                Assert.IsNotNull(Veri.Jeton.Kalip("sayi", SayiTurleri.KalipDurumu(d), "yazi"), tur + " kalıbı");
            }

            Assert.IsTrue(SayiTurleri.EzilenRenk("efsun"));
            Assert.IsTrue(SayiTurleri.EzilenRenk("sureli_yanik"));
            Assert.IsTrue(SayiTurleri.EzilenRenk("durum_kotu"));
            Assert.IsFalse(SayiTurleri.EzilenRenk("kritik"));
        }

        [Test]
        public void KurulumMeta()
        {
            Assume.That(File.Exists(Veri.MetaYolu), "kurulum_meta.json yok");
            var k = KurulumMetaIcerigi.Coz(File.ReadAllText(Veri.MetaYolu));
            var b = k.Birim(1);
            Assert.IsNotNull(b);
            Assert.AreEqual(2, b.IksirCan);
            Assert.AreEqual(2, b.IksirMana);
            Assert.AreEqual("Kılıç Darbesi", k.BeceriAdi(1, "w_basic", null));
            Assert.IsTrue(k.Durum("atkUp", out var ad, out var iyi));
            Assert.AreEqual("Güçlenme", ad);
            Assert.IsTrue(iyi);
            Assert.AreEqual("Can İksiri", k.IksirCanAdi);
            Assert.AreEqual("Mana İksiri", k.IksirManaAdi);
        }

        [Test]
        public void DurumIsaretiSadeceBilinenEtkide()
        {
            var m=KurulumMetaIcerigi.Coz(File.ReadAllText(Veri.MetaYolu));
            Assert.AreEqual(("+ ","Güçlenme",true),SayiTurleri.DurumMetni(m,"atkUp",true));
            Assert.AreEqual(("- ","Zayıflık",false),SayiTurleri.DurumMetni(m,"atkDown",true));
            Assert.AreEqual(("","Güçlenme",true),SayiTurleri.DurumMetni(m,"atkUp",false));
            Assert.AreEqual(("","bilinmeyen",false),SayiTurleri.DurumMetni(m,"bilinmeyen",true));
            Assert.AreEqual(("","sis",false),SayiTurleri.DurumMetni(null,"sis",true));
        }

        [Test]
        public void KarakterYaziciAyirmasiz()
        {
            var y = new KarakterYazici(16);
            Assert.AreEqual("0", y.Sifirla().Sayi(0).ToString());
            Assert.AreEqual("692", y.Sifirla().Sayi(692).ToString());
            Assert.AreEqual("1.000.000", y.Sifirla().Sayi(1000000).ToString());
            Assert.AreEqual("-14", y.Sifirla().Sayi(-14).ToString());
            Assert.AreEqual("0123456789abcdef", y.Sifirla().Ekle("0123456789abcdefTASMA").ToString(), "kapasite taşmaz");
            var k = MetinKalibi.OrnektenTuret("Sv. 1");
            Assert.AreEqual("Sv. {0}", k.kalip);
            k.Yaz(y.Sifirla(), 10);
            Assert.AreEqual("Sv. 10", y.ToString());
        }
    }
}
