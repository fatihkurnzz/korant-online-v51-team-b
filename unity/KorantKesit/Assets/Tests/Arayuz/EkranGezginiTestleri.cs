// EkranYoneticisi'nin yığın/modal/geri davranışı (saf EkranGezgini üzerinden). Unity'siz de koşar: unity/tools/ArayuzTest.
using System.Collections.Generic;
using NUnit.Framework;

namespace Korant.Arayuz.Testler
{
    public sealed class EkranGezginiTestleri
    {
        sealed class E
        {
            public readonly string Ad;
            public bool GeriyiKarsila;
            public E(string ad) => Ad = ad;
            public override string ToString() => Ad;
        }

        EkranGezgini<E> _g;
        List<string> _gunluk;

        [SetUp]
        public void Kur()
        {
            _g = new EkranGezgini<E> { GeriIsleyici = e => e.GeriyiKarsila };
            _gunluk = new List<string>();
            _g.Acildi += e => _gunluk.Add("ac:" + e.Ad);
            _g.Kapandi += e => _gunluk.Add("kapa:" + e.Ad);
            _g.GorunurlukDegisti += (e, g) => _gunluk.Add((g ? "goster:" : "gizle:") + e.Ad);
            _g.ModalAcildi += e => _gunluk.Add("mac:" + e.Ad);
            _g.ModalKapandi += e => _gunluk.Add("mkapa:" + e.Ad);
        }

        [Test]
        public void Ac_UsteKoyarVeOrtenAltiniGizler()
        {
            var a = new E("a");
            var b = new E("b");
            _g.Ac(a);
            _g.Ac(b);
            Assert.AreEqual(2, _g.Sayi);
            Assert.AreSame(b, _g.Ust);
            Assert.IsFalse(_g.GorunurMu(a));
            Assert.IsTrue(_g.GorunurMu(b));
            CollectionAssert.AreEqual(new[] { "ac:a", "goster:a", "ac:b", "gizle:a", "goster:b" }, _gunluk);
        }

        [Test]
        public void OrtmeyenPencere_AltindakiGorunurKalir()
        {
            var hub = new E("hub");
            var posta = new E("posta");
            _g.Ac(hub);
            _g.Ac(posta, ortuyor: false); // derli pencere
            Assert.IsTrue(_g.GorunurMu(hub));
            Assert.IsTrue(_g.GorunurMu(posta));
            var canta = new E("canta");
            _g.Ac(canta); // tam ekran: ikisi de gizlenir
            Assert.IsFalse(_g.GorunurMu(hub));
            Assert.IsFalse(_g.GorunurMu(posta));
            _g.Geri();
            Assert.IsTrue(_g.GorunurMu(hub));
            Assert.IsTrue(_g.GorunurMu(posta));
        }

        [Test]
        public void Geri_UsttekiniKapatirKokuKorur()
        {
            var a = new E("a");
            var b = new E("b");
            _g.Ac(a);
            _g.Ac(b);
            Assert.IsTrue(_g.Geri());
            Assert.AreSame(a, _g.Ust);
            Assert.IsTrue(_g.GorunurMu(a));
            Assert.IsFalse(_g.Geri(), "kök korunur");
            Assert.AreEqual(1, _g.Sayi);
            _g.KokKorunur = false;
            Assert.IsTrue(_g.Geri());
            Assert.AreEqual(0, _g.Sayi);
            Assert.IsNull(_g.Ust);
        }

        [Test]
        public void YigindakiniYenidenAcmak_UstundekileriKapatir()
        {
            var a = new E("a");
            var b = new E("b");
            var c = new E("c");
            _g.Ac(a);
            _g.Ac(b);
            _g.Ac(c);
            _gunluk.Clear();
            _g.Ac(b);
            Assert.AreEqual(2, _g.Sayi);
            Assert.AreSame(b, _g.Ust);
            Assert.IsFalse(_g.Iceriyor(c));
            CollectionAssert.AreEqual(new[] { "kapa:c", "goster:b" }, _gunluk);
        }

        [Test]
        public void Kapat_OrtadakiEkraniCikarir()
        {
            var a = new E("a");
            var b = new E("b");
            var c = new E("c");
            _g.Ac(a);
            _g.Ac(b);
            _g.Ac(c);
            Assert.IsTrue(_g.Kapat(b));
            Assert.AreEqual(2, _g.Sayi);
            Assert.AreSame(c, _g.Ust);
            Assert.AreSame(a, _g[0]);
            Assert.IsFalse(_g.Kapat(b));
        }

        [Test]
        public void KokeDon_SadeceKokKalir()
        {
            var a = new E("a");
            _g.Ac(a);
            _g.Ac(new E("b"));
            _g.Ac(new E("c"));
            _g.KokeDon();
            Assert.AreEqual(1, _g.Sayi);
            Assert.IsTrue(_g.GorunurMu(a));
        }

        [Test]
        public void ModalKuyrugu_SirayalaAcilir()
        {
            var m1 = new E("m1");
            var m2 = new E("m2");
            var m3 = new E("m3");
            _g.ModalAc(m1);
            _g.ModalAc(m2);
            _g.ModalAc(m3);
            _g.ModalAc(m2); // kuyrukta zaten var: yinelenmez
            Assert.AreSame(m1, _g.Modal);
            Assert.AreEqual(2, _g.BekleyenModalSayisi);
            _g.ModalKapat();
            Assert.AreSame(m2, _g.Modal);
            _g.ModalKapat();
            Assert.AreSame(m3, _g.Modal);
            _g.ModalKapat();
            Assert.IsNull(_g.Modal);
            Assert.IsFalse(_g.ModalKapat());
            CollectionAssert.AreEqual(new[] { "mac:m1", "mkapa:m1", "mac:m2", "mkapa:m2", "mac:m3", "mkapa:m3" }, _gunluk);
        }

        [Test]
        public void ModalDegistir_AcikOlaninYerineGecer()
        {
            var m1 = new E("m1");
            var m2 = new E("m2");
            _g.ModalAc(m1);
            _g.ModalAc(m2, ModalKipi.Degistir);
            Assert.AreSame(m2, _g.Modal);
            Assert.AreEqual(0, _g.BekleyenModalSayisi);
            CollectionAssert.AreEqual(new[] { "mac:m1", "mkapa:m1", "mac:m2" }, _gunluk);
        }

        [Test]
        public void KuyruktakiModal_SessizceCikarilir()
        {
            var m1 = new E("m1");
            var m2 = new E("m2");
            _g.ModalAc(m1);
            _g.ModalAc(m2);
            Assert.IsTrue(_g.ModalKapat(m2));
            Assert.AreEqual(0, _g.BekleyenModalSayisi);
            _g.ModalKapat();
            Assert.IsNull(_g.Modal);
        }

        [Test]
        public void GeriTusu_OnceModalSonraEkranSonraKok()
        {
            var a = new E("a");
            var b = new E("b");
            var m = new E("m");
            _g.Ac(a);
            _g.Ac(b);
            _g.ModalAc(m);
            Assert.AreEqual(GeriSonucu.ModalKapandi, _g.GeriTusu());
            Assert.AreEqual(GeriSonucu.EkranKapandi, _g.GeriTusu());
            Assert.AreEqual(GeriSonucu.Kokte, _g.GeriTusu());
            Assert.AreSame(a, _g.Ust);
        }

        [Test]
        public void GeriTusu_EkranKarsilarsaKapanmaz()
        {
            var a = new E("a");
            var b = new E("b") { GeriyiKarsila = true };
            var m = new E("m") { GeriyiKarsila = true };
            _g.Ac(a);
            _g.Ac(b);
            _g.ModalAc(m);
            Assert.AreEqual(GeriSonucu.Islendi, _g.GeriTusu());
            Assert.AreSame(m, _g.Modal);
            m.GeriyiKarsila = false;
            Assert.AreEqual(GeriSonucu.ModalKapandi, _g.GeriTusu());
            Assert.AreEqual(GeriSonucu.Islendi, _g.GeriTusu());
            Assert.AreSame(b, _g.Ust);
        }

        [Test]
        public void OlayIcindeAcma_TutarliKalir()
        {
            var a = new E("a");
            var b = new E("b");
            var c = new E("c");
            bool bir = false;
            _g.GorunurlukDegisti += (e, g) =>
            {
                if (e == b && g && !bir)
                {
                    bir = true;
                    _g.Ac(c); // işleyici içinden yeni ekran
                }
            };
            _g.Ac(a);
            _g.Ac(b);
            Assert.AreSame(c, _g.Ust);
            Assert.IsTrue(_g.GorunurMu(c));
            Assert.IsFalse(_g.GorunurMu(b));
            Assert.IsFalse(_g.GorunurMu(a));
        }

        [Test]
        public void HepsiniKapat_ModalVeYiginiBosaltir()
        {
            _g.Ac(new E("a"));
            _g.Ac(new E("b"));
            _g.ModalAc(new E("m1"));
            _g.ModalAc(new E("m2"));
            _g.HepsiniKapat();
            Assert.AreEqual(0, _g.Sayi);
            Assert.IsNull(_g.Modal);
            Assert.AreEqual(0, _g.BekleyenModalSayisi);
        }
    }
}
