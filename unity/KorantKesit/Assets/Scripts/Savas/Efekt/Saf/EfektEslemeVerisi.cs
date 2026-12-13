using System;
using System.Globalization;

namespace Korant.Savas.Efekt
{
    // unity/tools/EfektTest/efekt_eslemesi.mjs'in ürettiği Assets/_Korant/Savas/Efekt/efekt_eslemesi.json'un biçimi.
    // Editör JsonUtility ile, net8 testi System.Text.Json (IncludeFields) ile okur. Alan adları JSON ile birebir aynıdır.

    [Serializable]
    public class EfektEslemeVerisi
    {
        public int surum;
        public string uretici;
        public string kaynakOzeti;
        public SeritVerisi[] seritler;
        public TanimVerisi[] tanimlar;
        public AnahtarVerisi[] anahtarlar;
        public TurVerisi[] turVarsayilanlari;
        public string genelVarsayilan;
        public KameraVerisi kamera;
        public KapsamVerisi kapsam;
    }

    [Serializable]
    public class SeritVerisi
    {
        public string ad;
        /// <summary>fx-savas | fx-ui</summary>
        public string grup;
        /// <summary>Assets/_Korant/Savas/Efekt/Seritler/ altındaki dosya adı.</summary>
        public string dosya;
        public int kare;
        public int kareMs;
        public int genislik;
        public int yukseklik;
    }

    [Serializable]
    public class TanimVerisi
    {
        public string ad;
        public string aciklama;
        /// <summary>Toplam ömür (çizelge saniyesi).</summary>
        public float sure;
        /// <summary>Beklenen eşzamanlı örnek (havuz boyu).</summary>
        public int eszamanli;
        /// <summary>Kamera sarsıntısı (0: yok). Çekirdeğin kendi sarsıttığı anlarda (kritik/ölüm/evre) 0'dır.</summary>
        public float sarsinti;
        /// <summary>Oynat'ın mermi süresine eklenen bekleme (ör. tepinme 0,15).</summary>
        public float ekBekleme;
        public SeritKatmanVerisi[] seritler;
        public ParcacikKatmanVerisi[] parcaciklar;
        public MermiVerisi mermi;
        public IsikVerisi isik;
    }

    [Serializable]
    public class SeritKatmanVerisi
    {
        public string serit;
        /// <summary>Dünya birimi (web size; birim ölçeğiyle çarpılır).</summary>
        public float boyut;
        /// <summary>baslangic | varis (mermi varışı).</summary>
        public string an;
        /// <summary>hedef | kaynak | merkez</summary>
        public string yer;
        /// <summary>cagri | ayak | gogus | bas | sagel | solel | silah</summary>
        public string nokta;
        public float yOfset;
        public string renk;
        public float parlaklik;
        public float alfa;
        public bool dongu;
        public float donguSuresi;
        public float gecikme;
        public float rastgeleDonus;
    }

    [Serializable]
    public class ParcacikKatmanVerisi
    {
        /// <summary>kivilcim | halka | yukselen | dusen | toz | aura | icecekim | patlama</summary>
        public string bicim;
        /// <summary>En yüksek kademedeki sayı (kademe çarpanıyla azalır).</summary>
        public int sayi;
        public string renk;
        public float boyut;
        public float hiz;
        public float omur;
        public float yercekimi;
        public float yayilma;
        public string an;
        public string yer;
        public string nokta;
        public float yOfset;
        public float gecikme;
    }

    [Serializable]
    public class MermiVerisi
    {
        /// <summary>yok | top | ok | gokten</summary>
        public string tur;
        public float sabitSure;
        public float hiz;
        public float enAz;
        public float enCok;
        public float yay;
        public float boyut;
        public string renk;
        /// <summary>Başı çizen şerit (boşsa yumuşak nokta).</summary>
        public string serit;
        /// <summary>İz parçacığı yoğunluğu (metre başına; 0: iz yok).</summary>
        public float iz;
        /// <summary>gokten: hedefe göre başlangıç (web skyStrike 1,5 / 9 / -2).</summary>
        public float[] ofset;
    }

    [Serializable]
    public class IsikVerisi
    {
        public string renk;
        public float yogunluk;
        public float menzil;
        public float sure;
        public string an;
    }

    [Serializable]
    public class AnahtarVerisi
    {
        public string anahtar;
        /// <summary>Tanım adı; "bos": bilerek görselsiz (web'de de görsel yok).</summary>
        public string tanim;
        /// <summary>Boş değilse tanımın renklerini ezer (#rrggbb).</summary>
        public string renk;
        /// <summary>Web'deki kaynağı (denetim için).</summary>
        public string kaynak;
    }

    [Serializable]
    public class TurVerisi
    {
        public string tur;
        public string tanim;
        public string renk;
    }

    [Serializable]
    public class KameraVerisi
    {
        // oyun-son/js/savas-kamera.js DUR (saniye) ve VIEW
        public float acilis;
        public float saldiri;
        public float beceri;
        public float usta;
        public float boss;
        public float toparlanma;
        public float donus;
        public float yaw;
        public float pitch;
        public float odakYaklasma;
        public float odakZoom;
        public float beceriYaklasma;
        public float beceriZoom;
        public float sarsintiKritik;
        public float sarsintiKritikOzel;
    }

    [Serializable]
    public class KapsamVerisi
    {
        public int anahtar;
        public int tanim;
        public int bos;
        public int beceri;
        public int beceriHazirlikGorselli;
        public int beceriVurusGorselli;
        public int durum;
        public int webSeritKullanimi;
        public string[] turetilen;
        public string[] budanan;
    }

    /// <summary>"#rrggbb" ya da "#rrggbbaa" çözümü (0..1).</summary>
    public static class RenkKodu
    {
        public static bool Coz(string s, out float r, out float g, out float b, out float a)
        {
            r = g = b = a = 1f;
            if (string.IsNullOrEmpty(s)) return false;
            int i = s[0] == '#' ? 1 : 0;
            int n = s.Length - i;
            if (n != 6 && n != 8) return false;
            if (!uint.TryParse(s.Substring(i), NumberStyles.HexNumber, CultureInfo.InvariantCulture, out uint v)) return false;
            if (n == 6) v = (v << 8) | 0xffu;
            r = ((v >> 24) & 0xff) / 255f;
            g = ((v >> 16) & 0xff) / 255f;
            b = ((v >> 8) & 0xff) / 255f;
            a = (v & 0xff) / 255f;
            return true;
        }
    }
}
