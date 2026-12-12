// Tween'in saf kısımları: CSS cubic-bezier çözümü ve sürümlü yuva havuzu (tween kayıtlarının yeniden kullanımı).
using NUnit.Framework;

namespace Korant.Arayuz.Testler
{
    public sealed class TweenEgrisiTestleri
    {
        [Test]
        public void Bezier_UclarVeDogrusal()
        {
            foreach (Yumusatma y in System.Enum.GetValues(typeof(Yumusatma)))
            {
                var b = KubikBezier.Al(y);
                Assert.AreEqual(0f, b.Degerlendir(0f), 1e-6f, y.ToString());
                Assert.AreEqual(1f, b.Degerlendir(1f), 1e-6f, y.ToString());
            }

            Assert.AreEqual(0.37f, KubikBezier.Dogrusal.Degerlendir(0.37f), 1e-6f);
        }

        [Test]
        public void Bezier_EgriUzerindekiNoktalariVerir()
        {
            // parametre s için (x(s), y(s)) eğri üzerindedir: Degerlendir(x(s)) ≈ y(s)
            foreach (Yumusatma y in System.Enum.GetValues(typeof(Yumusatma)))
            {
                var b = KubikBezier.Al(y);
                for (int i = 1; i < 50; i++)
                {
                    float s = i / 50f;
                    Assert.AreEqual(b.OrnekY(s), b.Degerlendir(b.OrnekX(s)), 2e-4f, y + " s=" + s);
                }
            }
        }

        [Test]
        public void Bezier_BilinenDegerler()
        {
            // CSS ease-in-out simetriktir; ease-out ortada 0.5'in üstünde, ease-in altında
            var io = KubikBezier.Al(Yumusatma.EaseInOut);
            Assert.AreEqual(0.5f, io.Degerlendir(0.5f), 1e-4f);
            Assert.AreEqual(1f - io.Degerlendir(0.3f), io.Degerlendir(0.7f), 1e-4f);
            Assert.Greater(KubikBezier.Al(Yumusatma.EaseOut).Degerlendir(0.5f), 0.5f);
            Assert.Less(KubikBezier.Al(Yumusatma.EaseIn).Degerlendir(0.5f), 0.5f);
            // web'in sık eğrisi (.2,.8,.2,1): yarı zamanda yolun büyük kısmı alınmış olur
            Assert.Greater(KubikBezier.Al(Yumusatma.HizliCikis).Degerlendir(0.5f), 0.85f);
        }

        [Test]
        public void Bezier_TasmaEgrisi1iAsar()
        {
            var b = KubikBezier.Al(Yumusatma.GucluFirlama);
            float azami = 0f;
            for (int i = 0; i <= 100; i++) azami = System.Math.Max(azami, b.Degerlendir(i / 100f));
            Assert.Greater(azami, 1f);
        }

        [Test]
        public void Bezier_ZamanArtarkenTekduze()
        {
            var b = KubikBezier.Al(Yumusatma.Ease);
            float onceki = 0f;
            for (int i = 1; i <= 200; i++)
            {
                float v = b.Degerlendir(i / 200f);
                Assert.GreaterOrEqual(v + 1e-6f, onceki);
                onceki = v;
            }
        }

        [Test]
        public void YuvaHavuzu_YenidenKullanimVeSurum()
        {
            var h = new SurumluYuvaHavuzu(2);
            int a = h.Al(out int sa);
            int b = h.Al(out int sb);
            Assert.AreEqual(2, h.DoluSayisi);
            Assert.IsTrue(h.Birak(a, sa));
            Assert.IsFalse(h.Birak(a, sa), "ikinci bırakma etkisiz");
            int c = h.Al(out int sc);
            Assert.AreEqual(a, c, "boş yuva yeniden verilir");
            Assert.AreNotEqual(sa, sc, "sürüm artar");
            Assert.IsFalse(h.Gecerli(a, sa), "eski kimlik geçersiz");
            Assert.IsTrue(h.Gecerli(b, sb));
        }

        [Test]
        public void YuvaHavuzu_DoluncaBuyur()
        {
            var h = new SurumluYuvaHavuzu(2);
            for (int i = 0; i < 5; i++) h.Al(out _);
            Assert.GreaterOrEqual(h.Kapasite, 5);
            Assert.AreEqual(5, h.UstSinir);
            h.HepsiniBirak();
            Assert.AreEqual(0, h.DoluSayisi);
            h.Al(out _);
            Assert.AreEqual(5, h.UstSinir, "boş yuva varken üst sınır büyümez");
        }
    }
}
