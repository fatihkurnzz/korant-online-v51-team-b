// Üç ölçek kuralı: savas_duzeni.json'daki web ölçümleriyle (5 an × 2 halk × 880×406 / 667×375) karşılaştırma.
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using Korant.Arayuz.Bilesenler;
using NUnit.Framework;

namespace Korant.Savas.Arayuz.Testler
{
    public class OlcekTestleri
    {
        const float Tolerans = 1.0f; // CSS px

        [Test]
        public void KuralJetondanOkunur()
        {
            var d = Veri.Duzen;
            Assert.AreEqual(1.25f, d.gKatsayi, 1e-6);
            Assert.AreEqual(1080f, d.gYukseklik);
            Assert.AreEqual(2340f, d.gGenislik);
            Assert.AreEqual(760f, d.darEsik);
            Assert.AreEqual(880f, d.referansGen);
            Assert.AreEqual(406f, d.referansYuk);
            Assert.AreEqual(667f, d.darReferansGen);
            Assert.AreEqual(375f, d.darReferansYuk);
        }

        [Test]
        public void GDegerleriWebOlcumuyle()
        {
            var d = Veri.Duzen;
            // jeton olcum: "880×406: --g = 0,470; 667×375: --g = 0,356"
            Assert.AreEqual(0.470, d.G(880, 406), 0.0005);
            Assert.AreEqual(0.356, d.G(667, 375), 0.0005);
            Assert.AreEqual(1.0, d.GDuzeltme(880, 406), 1e-6, "880×406 referans: G düzeltmesi 1");
            Assert.AreEqual(0.821, d.GDuzeltme(667, 375), 0.001, "jeton: 667×375'te 0,821");
            Assert.AreEqual(Math.Min(1.0, (667.0 / 375.0) / (2340.0 / 1080.0)), d.GDuzeltme(667, 375), 0.002, "min(1, oran/2,1667)");
            Assert.AreEqual(1.0827, d.SabitDuzeltme(375), 0.0001);
            Assert.IsTrue(d.Dar(667));
            Assert.IsFalse(d.Dar(880));
            Assert.IsFalse(d.Dar(760));
        }

        static IEnumerable<(string an, string halk, string boyut, Dictionary<string, (Dikdortgen r, string sinif)> olc)> Olcumler()
        {
            var kok = (Dictionary<string, object>)JsonCozucu.Coz(Veri.DuzenMetni);
            foreach (var an in JsonCozucu.Nesne(kok, "anlar"))
            foreach (var halk in (Dictionary<string, object>)an.Value)
            foreach (var boyut in (Dictionary<string, object>)halk.Value)
                yield return (an.Key, halk.Key, boyut.Key, HudDuzenVerisi.Rects((Dictionary<string, object>)boyut.Value));
        }

        [Test]
        public void TumAnlardaUstDuzeyOgelerWebIleAyni()
        {
            var d = Veri.Duzen;
            var hatalar = new List<string>();
            var rapor = new StringBuilder();
            int sayi = 0;
            foreach (var (an, halk, boyut, olc) in Olcumler())
            {
                HudDuzenVerisi.Boyut(boyut, out var gen, out var yuk);
                foreach (var o in d.ogeler)
                {
                    if (!olc.TryGetValue(o.id, out var w)) continue;
                    var h = d.Hesapla(o, gen, yuk);
                    var dx = HudDuzenVerisi.IcerikGenisligi(o.id) ? Math.Abs(h.OrtaX - w.r.OrtaX) : Math.Max(Math.Abs(h.x - w.r.x), Math.Abs(h.g - w.r.g));
                    var dy = HudDuzenVerisi.IcerikYuksekligi(o.id) ? Math.Abs(h.OrtaY - w.r.OrtaY) : Math.Max(Math.Abs(h.y - w.r.y), Math.Abs(h.yuk - w.r.yuk));
                    if (HudDuzenVerisi.IcerikGenisligi(o.id) && o.enCokGenislik > 0) dx = Math.Max(dx, Math.Max(0, w.r.g - h.g)); // ölçülen içerik sınırı aşmamalı
                    sayi++;
                    if (dx > Tolerans || dy > Tolerans) hatalar.Add($"{an}/{halk}/{boyut} {o.id}: unity {h} web {w.r}");
                }
            }

            foreach (var o in d.ogeler) rapor.AppendLine($"{o.id,-20} {o.rejim,-5} {o.yatay}/{o.dikey} dar_farkli={o.darFarkli}");
            TestContext.WriteLine($"{sayi} karşılaştırma, {hatalar.Count} hata\n" + rapor);
            Assert.Greater(sayi, 100);
            Assert.IsEmpty(hatalar, string.Join("\n", hatalar));
        }

        [Test]
        public void SabitCubukIksirleriSonIkiYuvadaTutar()
        {
            foreach(var s in new[]{Veri.Duzen.beceriDar,Veri.Duzen.beceriGenis})
            {
                float once=-s.yuva;
                for(int i=0;i<8;i++)
                {
                    float x=HudDuzenVerisi.SabitYuvaX(i,s.dolguX,s.yuva,s.aralik);
                    Assert.GreaterOrEqual(x-once,s.yuva);
                    Assert.LessOrEqual(x,s.dolguX+i*(s.yuva+s.aralik));
                    once=x;
                }
            }
        }

        [Test]
        public void BeceriVeIksirYuvalariWebIleAyni()
        {
            var d = Veri.Duzen;
            var hatalar = new List<string>();
            int sayi = 0;
            foreach (var (an, halk, boyut, olc) in Olcumler())
            {
                HudDuzenVerisi.Boyut(boyut, out var gen, out var yuk);
                for (int i = 0; i < 7; i++)
                {
                    var id = i < 5 ? "beceri." + i : "iksir." + (i - 5);
                    if (!olc.TryGetValue(id, out var w)) continue;
                    bool secili = (" " + w.sinif + " ").Contains(" sel ");
                    var h = d.Yuva(i, gen, yuk, secili);
                    sayi++;
                    if (Math.Abs(h.x - w.r.x) > Tolerans || Math.Abs(h.y - w.r.y) > Tolerans || Math.Abs(h.g - w.r.g) > Tolerans)
                        hatalar.Add($"{an}/{halk}/{boyut} {id}: unity {h} web {w.r}");
                }
            }

            Assert.Greater(sayi, 40);
            Assert.IsEmpty(hatalar, string.Join("\n", hatalar));
            Assert.AreEqual(50f, d.beceriGenis.yuva);
            Assert.AreEqual(44f, d.beceriDar.yuva);
            Assert.AreEqual(7f, d.beceriGenis.aralik, 0.01, "geniş aralık 7");
            Assert.AreEqual(5f, d.beceriDar.aralik, 0.01, "dar aralık ölçümde 5 (jeton düzyazısı 4 diyor)");
            Assert.AreEqual(5f, d.seciliOteleme, 0.01);
        }

        [Test]
        public void GOgeleriDarEkranaOngoruluyor()
        {
            // oyuncu/hedef kartı dar ölçümden türetilmez: 880×406 ölçümü × g oranı 667×375'i tutturmalı
            var d = Veri.Duzen;
            foreach (var id in new[] { "oyuncu_karti", "hedef_karti" })
            {
                var o = d.Bul(id);
                Assert.IsNotNull(o, id);
                Assert.AreEqual(OlcekRejimi.G, o.rejim);
                Assert.IsFalse(o.darFarkli, id + " dar düzen almamalı (öngörü tutmalı)");
            }

            var k = d.Hesapla(d.Bul("oyuncu_karti"), 667, 375);
            Assert.AreEqual(181.7f, k.g, 0.1);
            Assert.AreEqual(44.9f, k.yuk, 0.1);
            Assert.AreEqual(4.3f, k.x, 0.1);
            Assert.AreEqual(12.5f, k.y, 0.1);
        }

        [Test]
        public void SabitPxOgelerTuvaldeDuzeltilir()
        {
            // baş üstü 88×22 px: Match=1 ile 667×375'te tuval birimi 812/375 → web'le aynı px için 2×(406/375) birim/px
            var d = Veri.Duzen;
            float birimPx375 = 812f / 375f;
            Assert.AreEqual(2f * d.SabitDuzeltme(375), birimPx375, 1e-4);
            // düzeltmesiz (yalnız Match=1, 2 birim/px yazılmış) öğe 667×375'te web'den KÜÇÜK kalır: 2 / 2,165 = 0,924
            Assert.Less(2f / birimPx375, 1f);
        }

        [Test]
        public void UcuncuBoyutTutarli()
        {
            // 2340×1080 dpr 3 → 780×360 CSS (geniş basamak, en-boy 2,1667): kart = 510×126 maket × g
            var d = Veri.Duzen;
            float g = d.G(780, 360);
            var k = d.Hesapla(d.Bul("oyuncu_karti"), 780, 360);
            Assert.AreEqual(239.64f / 0.46991f * g, k.g, 0.2);
            Assert.AreEqual(1.0, d.GDuzeltme(780, 360), 0.002);
            // çok geniş ekran (21:9) G düzeltmesi 1'de kalır
            Assert.AreEqual(1.0, d.GDuzeltme(1000, 420), 1e-5);
        }

        [Test]
        public void DarFarkliOgelerJetonDuzyazisiylaUyumlu()
        {
            var d = Veri.Duzen;
            var dar = d.ogeler.Where(o => o.darFarkli).Select(o => o.id).ToList();
            TestContext.WriteLine("dar düzen alan öğeler: " + string.Join(", ", dar));
            // jeton dar_ekran_basamagi: beceri yuvası, kontrol düğmeleri (#bctl2), beceri_cubugu konumu
            foreach (var id in new[] { "kontrol.sag", "hiz", "beceri_cubugu" })
                CollectionAssert.Contains(dar, id);
            CollectionAssert.DoesNotContain(dar, "oyuncu_karti");
            CollectionAssert.DoesNotContain(dar, "hedef_karti");
        }
    }
}
