using System;
using UnityEngine;

namespace Korant.Savas.Efekt
{
    /// <summary>Katmanın oynadığı an: çağrı anı ya da mermi varışı.</summary>
    public enum EfektAni : byte { Baslangic = 0, Varis = 1 }

    /// <summary>Katmanın yeri: hedef birim, kaynak birim ya da savaş ortası (EfektOynatici.merkez).</summary>
    public enum EfektYeri : byte { Hedef = 0, Kaynak = 1, Merkez = 2 }

    /// <summary>Bağlantı noktası; Cagri: çekirdeğin Oynat'a verdiği nokta.</summary>
    public enum EfektNoktasi : byte { Cagri = 0, Ayak = 1, Gogus = 2, Bas = 3, SagEl = 4, SolEl = 5, Silah = 6 }

    /// <summary>Parçacık katmanının biçimi (EfektOynatici bunu parçacık sistemi modüllerine çevirir).</summary>
    public enum ParcacikBicimi : byte { Kivilcim = 0, Patlama = 1, Halka = 2, Yukselen = 3, Dusen = 4, Toz = 5, Aura = 6, IceCekim = 7, Yorunge = 8 }

    public enum MermiTuru : byte { Yok = 0, Top = 1, Ok = 2, Gokten = 3 }

    [Serializable]
    public class SeritKatmani
    {
        [Tooltip("EfektKatalogu.seritler içindeki şerit adı (ates, buz, darbe …).")]
        public string serit;
        [Tooltip("Dünya birimi; birim ölçeğiyle (boy / 1,8) çarpılır.")]
        public float boyut = 2f;
        public EfektAni an;
        public EfektYeri yer;
        public EfektNoktasi nokta;
        public float yOfset;
        public bool renkVar;
        public Color renk = Color.white;
        [Tooltip("Renk çarpanı (web gain).")]
        public float parlaklik = 1f;
        [Range(0f, 1f)] public float alfa = 1f;
        public bool dongu;
        [Tooltip("Döngülü şeridin toplam süresi (çizelge saniyesi).")]
        public float donguSuresi;
        public float gecikme;
        [Tooltip("Rastgele dönüş sınırı (radyan, ±).")]
        public float rastgeleDonus;
    }

    [Serializable]
    public class ParcacikKatmani
    {
        public ParcacikBicimi bicim;
        [Tooltip("En yüksek kademedeki parçacık sayısı (kademe çarpanıyla azalır; düşük 0,5).")]
        public int sayi = 8;
        public bool renkVar;
        public Color renk = Color.white;
        public float boyut = 0.08f;
        [Tooltip("Başlangıç hızı (m/s). Halka/iç çekimde eksi değer içe doğru.")]
        public float hiz = 2.5f;
        [Tooltip("Ömür (çizelge saniyesi).")]
        public float omur = 0.5f;
        [Tooltip("Web yerçekimi (m/s², artı aşağı).")]
        public float yercekimi;
        public float yayilma = 1f;
        public EfektAni an;
        public EfektYeri yer;
        public EfektNoktasi nokta;
        public float yOfset;
        public float gecikme;
    }

    [Serializable]
    public class MermiKatmani
    {
        public MermiTuru tur;
        [Tooltip(">0: sabit uçuş süresi (web: ok 0,26, büyük ok 0,18, büyü 0,34, gökten 0,4).")]
        public float sabitSure;
        [Tooltip("sabitSure 0 ise m/s.")]
        public float hiz = 14f;
        public float enAz = 0.1f;
        public float enCok = 1.2f;
        [Tooltip("Yay yüksekliği (m).")]
        public float yay;
        public float boyut = 0.4f;
        public bool renkVar;
        public Color renk = Color.white;
        [Tooltip("Baş için şerit (boşsa yumuşak nokta).")]
        public string serit;
        [Tooltip("İz yoğunluğu (metre başına parçacık; 0: iz yok).")]
        public float iz;
        [Tooltip("Gökten: hedefe göre başlangıç.")]
        public Vector3 ofset = new Vector3(1.5f, 9f, -2f);
    }

    [Serializable]
    public class IsikKatmani
    {
        public bool etkin;
        public Color renk = Color.white;
        public float yogunluk = 2f;
        public float menzil = 5f;
        public float sure = 0.35f;
        public EfektAni an;
    }

    /// <summary>
    /// Bir fx anahtarının görseli: şerit (flipbook) / parçacık / mermi / ışık katmanları ve kamera sarsıntısı.
    /// Editördeki "Korant/Savaş efekt katalogunu üret" menüsü efekt_eslemesi.json'dan üretir; elle de düzenlenebilir
    /// (yeniden üretim mevcut varlığı GUID'i koruyarak günceller).
    /// </summary>
    [CreateAssetMenu(menuName = "Korant/Savaş/Efekt Tanımı", fileName = "EfektTanimi")]
    public sealed class EfektTanimi : ScriptableObject
    {
        [TextArea] public string aciklama;
        [Tooltip("Toplam ömür (çizelge saniyesi; mermi varsa uçuş eklenir).")]
        public float sure = 0.6f;
        [Tooltip("Beklenen eşzamanlı örnek (havuz boyu; bütçeyle sınırlı).")]
        [Min(1)] public int eszamanli = 2;
        [Tooltip("Kamera sarsıntısı (0: yok). Mermi varsa varışta, yoksa başta.")]
        public float sarsinti;
        [Tooltip("Oynat'ın döndürdüğü süreye eklenen bekleme (ör. tepinme 0,15).")]
        public float ekBekleme;
        public SeritKatmani[] seritler = Array.Empty<SeritKatmani>();
        public ParcacikKatmani[] parcaciklar = Array.Empty<ParcacikKatmani>();
        public MermiKatmani mermi = new MermiKatmani();
        public IsikKatmani isik = new IsikKatmani();

        public bool MermiVar => mermi != null && mermi.tur != MermiTuru.Yok;
    }
}
