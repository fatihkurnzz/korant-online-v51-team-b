using System;

namespace Korant.Savas.Kamera
{
    /// <summary>
    /// Web savaş temposundan (oyun-son/js/savas-kamera.js DUR) geçiş süreleri, çizelge saniyesi. Gerçek süre = süre / hız
    /// (2x/3x'te kamera da hızlanır; web aynısını oyun saatiyle yapar).
    /// </summary>
    [Serializable]
    public struct KameraZamanlari
    {
        public float acilis;      // establish 1,6
        public float odak;        // attack 0,38 … skill 0,6 (Odakla hamlenin türünü bilmez: arası)
        public float bossOdak;    // boss 1,0 (biraz kısaltılmış)
        public float genel;       // recover 0,55
        public float zafer;       // recompose 0,8 + yaklaşma
        public float enAz;        // 3x'te bile kesme olmasın

        public static KameraZamanlari Varsayilan => new KameraZamanlari
        {
            acilis = 1.6f,
            odak = 0.45f,
            bossOdak = 0.7f,
            genel = 0.55f,
            zafer = 1.1f,
            enAz = 0.08f,
        };

        /// <summary>Hıza göre gerçek karışım süresi.</summary>
        public static float Olcekle(float sure, float hiz, float enAz)
        {
            if (!(hiz > 0f)) hiz = 1f;
            return Math.Max(enAz, sure / Math.Min(4f, Math.Max(0.1f, hiz)));
        }
    }

    /// <summary>Odak: genel kadrajdan saldırana hafif yaklaşma. Web focusAttack: k 0,35, zoomCap 0,1; focusSkill yaw 0,1·taraf.</summary>
    [Serializable]
    public struct OdakAyari
    {
        /// <summary>Bakış noktasının birime doğru kayma oranı (0..1).</summary>
        public float yaklasma;
        /// <summary>Kameranın bakış noktasına en çok yaklaşma oranı (0,1 = %10).</summary>
        public float zoom;
        /// <summary>Kameranın saldıran tarafına doğru dönüşü (derece).</summary>
        public float yaw;

        public static OdakAyari Varsayilan => new OdakAyari { yaklasma = 0.35f, zoom = 0.12f, yaw = 5.5f };
        public static OdakAyari Boss => new OdakAyari { yaklasma = 0.25f, zoom = 0.06f, yaw = 3f };
    }

    public static class OdakHesabi
    {
        // İki gövdeyi HUD güvenli alanında tut. Hareket sırasında FOV sabit kalır.
        public static KadrajSonucu Ikili(KadrajSonucu genel, float oran, KadrajAyari sinir,
            OdakAyari odak, int taraf, Vek3 kaynak, float boy, Vek3 hedef, float hedefBoy, Vek3[] tampon)
        {
            int n = KadrajNoktalari.BirimEkle(tampon, 0, kaynak, boy, Math.Max(0.45f, boy * 0.25f));
            n += KadrajNoktalari.BirimEkle(tampon, n, hedef, hedefBoy, Math.Max(0.45f, hedefBoy * 0.25f));
            var merkez = Vek3.Ara(kaynak, hedef, 0.5f) + new Vek3(0f, (boy + hedefBoy) * 0.25f, 0f);
            odak.yaklasma = 0.85f;
            Hesapla(genel.Konum, genel.Bakis, merkez, taraf, odak, out var konum, out var bakis);
            // Saldırı hattı kameraya paralelse küçük hedef kahramanın arkasında
            // kalır. Genel görünüşteki sağ/sol sırasını iki saldırı yönünde de
            // koru. Yalnız yatay açıyı gerektiği kadar aç, yüksekliği ve FOV'u koru.
            var hat = new Vek3(hedef.X-kaynak.X,0f,hedef.Z-kaynak.Z).Birim;
            var ileri = new Vek3(genel.Bakis.X-genel.Konum.X,0f,genel.Bakis.Z-genel.Konum.Z).Birim;
            if (odak.yaw > 0f && hat.Uzunluk > 0f && ileri.Uzunluk > 0f)
            {
                // Hattı görüş yönüyle aynı yarı düzleme getir. Saldıranın
                // yaklaşması veya hedefle yer değiştirmesi tarafı değiştirmesin.
                if (Vek3.Nokta(hat,ileri)<0f) hat=-hat;
                float yanal=Vek3.Nokta(hat,Vek3.Capraz(Vek3.Yukari,ileri));
                float aci=(float)(Math.Asin(Math.Min(1f,Math.Abs(yanal)))*180.0/Math.PI);
                int isaret=yanal>=0f?1:-1;
                float mevcut=-odak.yaw*Math.Sign(taraf);
                float gereken=24f-aci+isaret*mevcut;
                if (gereken>0f)
                    konum=bakis+(konum-bakis).YDondur(-isaret*gereken);
            }
            sinir.fovEnAz = sinir.fovEnCok = genel.Fov;
            sinir.yanOrtala = true;
            return KadrajHesabi.Hesapla(konum, bakis, oran, tampon, n, sinir);
        }

        /// <param name="taraf">-1: A (sol), +1: B (sağ), 0: orta.</param>
        public static void Hesapla(Vek3 genelKonum, Vek3 genelBakis, Vek3 birim, int taraf, OdakAyari a, out Vek3 konum, out Vek3 bakis)
        {
            float k = Math.Min(1f, Math.Max(0f, a.yaklasma));
            float z = Math.Min(0.5f, Math.Max(0f, a.zoom));
            // Yalnız yatay kayma ve hafif yükseklik: birim göğsüne doğru, ama yer düzlemini terk etmeden
            bakis = Vek3.Ara(genelBakis, new Vek3(birim.X, genelBakis.Y + (birim.Y - genelBakis.Y) * 0.5f, birim.Z), k);
            // Kamera saldıranın tarafına doğru döner (A solda: kamera sola kayar ve omzunun üstünden karşı tarafa bakar)
            Vek3 ofset = (genelKonum - genelBakis).YDondur(-a.yaw * Math.Sign(taraf)) * (1f - z);
            konum = bakis + ofset;
        }
    }

    /// <summary>Zafer: kazananların ortası çevresinde yavaş, sınırlı yörünge ve yaklaşma.</summary>
    [Serializable]
    public struct ZaferAyari
    {
        /// <summary>Yörüngenin en büyük açısı (derece; ileri-geri salınır, birimlerin arkası görünmez).</summary>
        public float aci;
        /// <summary>Bir tam salınımın süresi (s).</summary>
        public float periyot;
        /// <summary>Son uzaklık / ilk uzaklık.</summary>
        public float yaklasma;
        /// <summary>Yaklaşmanın süresi (s).</summary>
        public float yaklasmaSuresi;
        /// <summary>Bakış yüksekliği (m, kazananların ayak düzleminden).</summary>
        public float bakisYuksekligi;

        public static ZaferAyari Varsayilan => new ZaferAyari { aci = 22f, periyot = 14f, yaklasma = 0.72f, yaklasmaSuresi = 2.6f, bakisYuksekligi = 1.1f };
    }

    public static class ZaferYorungesi
    {
        /// <param name="merkez">Kazananların ayak ortası.</param>
        /// <param name="baslangicOfseti">Başlangıçta kameranın bakış noktasına göre konumu (genel kadrajdan).</param>
        /// <param name="t">Zaferden beri geçen gerçek süre (s).</param>
        public static void Hesapla(Vek3 merkez, Vek3 baslangicOfseti, float t, ZaferAyari a, out Vek3 konum, out Vek3 bakis)
        {
            t = Math.Max(0f, t);
            float u = a.yaklasmaSuresi > 0f ? Math.Min(1f, t / a.yaklasmaSuresi) : 1f;
            float e = u * u * (3f - 2f * u);
            float olcek = 1f + (a.yaklasma - 1f) * e;
            float aci = a.periyot > 0f ? a.aci * (float)Math.Sin(2.0 * Math.PI * t / a.periyot) * e : 0f;
            bakis = new Vek3(merkez.X, merkez.Y + a.bakisYuksekligi, merkez.Z);
            konum = bakis + baslangicOfseti.YDondur(aci) * olcek;
        }
    }

    /// <summary>
    /// Sarsıntıları birleştirir: aynı pencerede (ör. alan vuruşunda 5 ölüm) gelenlerden yalnız daha güçlüsü yeni itki üretir,
    /// fark kadar. Web: camRig.shake = max(mevcut, yeni). Kuvvet en çok <see cref="EnCok"/>.
    /// </summary>
    public sealed class SarsintiBirlestirici
    {
        public float Pencere = 0.12f;
        public float EnCok = 1.2f;
        float _sonZaman = float.NegativeInfinity;
        float _sonGuc;

        /// <summary>Üretilecek itki gücü; 0 ise atla.</summary>
        public float Ekle(float siddet, float zaman)
        {
            if (!(siddet > 0f)) return 0f;
            siddet = Math.Min(EnCok, siddet);
            if (zaman - _sonZaman <= Pencere)
            {
                if (siddet <= _sonGuc) return 0f;
                float fark = siddet - _sonGuc;
                _sonGuc = siddet;
                _sonZaman = zaman;
                return fark;
            }
            _sonGuc = siddet;
            _sonZaman = zaman;
            return siddet;
        }

        public void Sifirla()
        {
            _sonZaman = float.NegativeInfinity;
            _sonGuc = 0f;
        }
    }

    /// <summary>Genel kadraj noktaları: birimler yuvalarına yürüyerek girer; kadraj yuva + boy ile kurulur.</summary>
    public static class KadrajNoktalari
    {
        /// <summary>Bir birim için iki nokta (ayak ve baş) ve yanlara yarım genişlik payı ekler; yazılan nokta sayısını döndürür.</summary>
        public static int BirimEkle(Vek3[] hedef, int i, Vek3 yuva, float boy, float yaricap)
        {
            if (hedef == null || i + 4 > hedef.Length) return 0;
            float b = boy > 0f ? boy : 1.8f;
            float r = yaricap > 0f ? yaricap : 0.45f;
            hedef[i] = new Vek3(yuva.X - r, yuva.Y, yuva.Z);
            hedef[i + 1] = new Vek3(yuva.X + r, yuva.Y, yuva.Z);
            hedef[i + 2] = new Vek3(yuva.X - r, yuva.Y + b * 1.1f, yuva.Z);
            hedef[i + 3] = new Vek3(yuva.X + r, yuva.Y + b * 1.1f, yuva.Z);
            return 4;
        }
    }
}
