using System;
using System.Numerics;
using Korant.Savas;

// T13 matematik kontrolü. Xbot başlangıç eklemlerinin yaklaşık ölçüleri, üç boy ve örnek avuç ofsetleri.
// Gerçek karakter, silah modeli, parmak, zemin çarpışması ve cihaz kabulü ayrıca yapılır.
static class CiftElTest
{
    public static void Sina()
    {
        var tek=SavasParcasi.Bul("u:lugias");
        var cift=SavasParcasi.Bul("w:spear:0");
        Gerek(tek.Tur=="spear" && tek.El==1 && tek.Eslesir("priest","wl") &&
            tek.Eslesir("warrior","wr") && !tek.Eslesir("rogue","wr"), "tek el Lugias");
        Gerek(cift.El==2 && cift.Eslesir("warrior","wr") && !cift.Eslesir("warrior","wl") &&
            !cift.Eslesir("priest","wr"),"çift el mızrak");
        var siper=SavasParcasi.Bul("u:ayazsiperi");
        foreach(string sinif in new[]{"warrior","priest","mage","rogue"})
            Gerek(siper.Dosya=="dread_shield" && siper.Eslesir(sinif,"wl") &&
                !siper.Eslesir(sinif,"wr"),"özel kalkan "+sinif);
        Gerek(SavasParcasi.Bul("u:seraptigi").Dosya=="mirage_sword" &&
            SavasParcasi.Bul("w:mace2:7:1").Dosya=="hell_breaker" &&
            SavasParcasi.Bul("w:mace2:7").Dosya=="iron_impact","aynı türde farklı silahlar");
        Gerek(!SavasParcasi.Bul(null).Eslesir("warrior","wr") &&
            !SavasParcasi.Bul("w:sword:0:gecersiz").Eslesir("warrior","wr") &&
            !siper.Eslesir(null,"wl") && !tek.Eslesir("warrior","helm"),"geçersiz eşleme");
        int ornek = 0;
        foreach (float boy in new[] { 1.60f, 1.775f, 2.05f })
        foreach (var tur in new[] { CiftElTuru.Kilic, CiftElTuru.Balta })
        {
            float oran = boy / 1.775f;
            float aralik = tur == CiftElTuru.Kilic ? 0.125f : 0.32f;
            float uc = tur == CiftElTuru.Kilic ? 1.02f : 0.53f;
            var bekle = Al(AnimasyonAdi.Bekleme, 0f);
            Gerek(bekle.Sag.Y > bekle.Sol.Y && bekle.Sag.X > bekle.Sol.X, "el sırası");
            Gerek(bekle.Uc(uc).X > 0.1516f * oran && bekle.Uc(uc).Y > 0, "dış omuz");
            Gerek(bekle.Sag.Z > 0.2f && bekle.Sol.Z > 0.2f, "gövde önü");
            if (tur == CiftElTuru.Balta)
            {
                float vur = YerTutucuSureleri.Al(AnimasyonAdi.Saldiri2).VurusAni;
                var yuksek = Al(AnimasyonAdi.Saldiri2, vur * 0.45f);
                Gerek(Math.Abs(yuksek.Sag.Y - (0.223f * oran + 0.035f)) < 1e-5f &&
                    yuksek.Sag.X > 0 && yuksek.Sol.X < 0, "balta hazırlığı göz hizası ve el sırası");
                Gerek(Math.Abs(Vector3.Distance(yuksek.Sag, yuksek.Sol) - aralik) < 1e-5f,
                    "yüksek duruşta sap uzadı");
            }
            if (tur == CiftElTuru.Kilic)
            {
                // Ön görünüşte göz hizasındaki bıçak yüz merkezinden dışarıda kalmalı.
                float goze = (0.223f * oran - bekle.Sag.Y) / bekle.Eksen.Y;
                Gerek(goze > 0 && goze < uc && bekle.Uc(goze).X > 0.31f * oran, "yüz");
            }
            foreach (var ad in new[] { AnimasyonAdi.Giris, AnimasyonAdi.Hazirlik, AnimasyonAdi.Saldiri1, AnimasyonAdi.Saldiri2 })
            {
                Gerek(Yakin(Al(ad, 0).Sag, bekle.Sag) && Yakin(Al(ad, 1).Sol, bekle.Sol)
                    && Yakin(Al(ad, 1).Uc(uc), bekle.Uc(uc)), "hazır duruşa dönüş");
                if (ad == AnimasyonAdi.Saldiri1 || ad == AnimasyonAdi.Saldiri2)
                    Gerek(Al(ad, YerTutucuSureleri.Al(ad).VurusAni).Eksen.Z > 0.8f, "ileri temas");
                for (int kare = 0; kare <= 120; kare++)
                {
                    float t = kare / 120f;
                    var p = Al(ad, t);
                    Gerek(p.Sol.Z > 0.17f && p.Sag.Z > 0.17f, "avuç gövde önünde");
                    Gerek(Yakin(p.Sag - p.Sol, p.Eksen * aralik) && Math.Abs(p.Eksen.Length() - 1f) < 1e-5f, "sabit sap");
                    if (tur == CiftElTuru.Balta)
                    {
                        // Karakterin sağı +X. Önden bakıldığında kısa bileklik solda görünür.
                        Gerek(p.Sag.X > 0 && p.Sol.X < 0, "balta kavramaları taraf değiştirdi");
                        Gerek(p.Uc(uc).X > p.Sag.X && p.Uc(-aralik - 0.08f).X < p.Sol.X,
                            "balta başı sağdan sola geçti");
                    }
                    Gerek(p.Uc(uc).Y + 1.4378f * oran > 0f && p.Uc(-aralik - 0.08f).Y + 1.4378f * oran > 0f, "zemin");
                    Vector3 eksen = Vector3.Cross(Vector3.UnitY, p.Eksen);
                    var q = Quaternion.CreateFromAxisAngle(Vector3.Normalize(eksen), (float)Math.Acos(p.Eksen.Y));
                    Kol(+1, p.Sag);
                    Kol(-1, p.Sol);
                    ornek++;

                    void Kol(int taraf, Vector3 kavrama)
                    {
                        var omuz = new Vector3(0.1516f * taraf, 0, 0) * oran;
                        var ofset = new Vector3(-0.025f * taraf, 0, 0.075f) * oran;
                        var bilek = kavrama - Vector3.Transform(ofset, q);
                        var dis = new Vector3(0.75f * taraf, -1f, -0.35f);
                        float a = 0.2784f * oran, b = 0.2833f * oran;
                        if (!CiftElPozu.Dirsek(omuz, bilek, a, b, dis, out var dirsek))
                            throw new Exception($"T13 erişim {tur} {ad} boy={boy} kare={kare} el={taraf} mesafe={Vector3.Distance(omuz,bilek)} sınır={a+b}");
                        Gerek(Math.Abs(Vector3.Distance(omuz, dirsek) - a) < 1e-5f
                            && Math.Abs(Vector3.Distance(bilek, dirsek) - b) < 1e-5f, "kol boyu");
                    }
                }
            }

            CiftElPozu Al(AnimasyonAdi ad, float t)
            {
                Gerek(CiftElPozu.Ornekle(tur, boy, aralik, ad, t, YerTutucuSureleri.Al(ad).VurusAni, out var p), "örnek");
                return p;
            }
        }

        Gerek(!CiftElPozu.Ornekle(CiftElTuru.Yok, 1.8f, 0.1f, AnimasyonAdi.Bekleme, 0, 0, out _), "tek el");
        Gerek(!CiftElPozu.Ornekle(CiftElTuru.Kilic, 1.8f, 0f, AnimasyonAdi.Bekleme, 0, 0, out _), "çakışan avuç");
        foreach (float x in new[] { 0f, 0.05f, 1f, float.NaN, float.PositiveInfinity })
            Gerek(!CiftElPozu.Dirsek(Vector3.Zero, new Vector3(x, 0, 0), 0.3f, 0.2f, Vector3.UnitY, out _), "geçersiz erişim");
        Gerek(!CiftElPozu.Dirsek(Vector3.Zero, Vector3.UnitX * 0.3f, 0.3f, 0.3f, Vector3.UnitX, out _), "paralel dirsek yönü");
        Console.WriteLine($"T13 · {ornek} örnek, üç boy, iki elli kılıç ve balta, kol uzunlukları, temas ve dönüş geçti");
    }

    static bool Yakin(Vector3 a, Vector3 b) => Vector3.DistanceSquared(a, b) < 1e-10f;
    static void Gerek(bool kosul, string ad)
    {
        if (!kosul) throw new Exception("T13 " + ad);
    }
}
