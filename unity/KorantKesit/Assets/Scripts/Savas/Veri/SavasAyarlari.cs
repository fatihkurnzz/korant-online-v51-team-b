using UnityEngine;

namespace Korant.Savas
{
    /// <summary>Savaş sahnesinin ortak ayarları (tek varlık: Assets/_Korant/Savas/Veri/SavasAyarlari.asset).</summary>
    [CreateAssetMenu(menuName = "Korant/Savaş/Savaş Ayarları", fileName = "SavasAyarlari")]
    public sealed class SavasAyarlari : ScriptableObject
    {
        [Header("Animasyon")]
        [Tooltip("Durum adları AnimasyonAdi olan temel Animator; her durumda yer_<ad> klibi (override ile gerçek klip konur).")]
        [SerializeField] private RuntimeAnimatorController temelAnimator;
        [SerializeField] private float gecisSuresi = 0.12f;

        [Header("Malzeme")]
        [Tooltip("Boyanan yer tutucu gövde malzemesi (URP/Lit). Boşsa çalışma anında URP/Lit bulunur.")]
        [SerializeField] private Material govdeMalzemesi;
        [Tooltip("Seçim halkası malzemesi (saydam/unlit). Boşsa çalışma anında üretilir.")]
        [SerializeField] private Material halkaMalzemesi;
        [SerializeField] private Color dostHalkaRengi = new Color(0.35f, 0.75f, 1f, 0.55f);
        [SerializeField] private Color dusmanHalkaRengi = new Color(1f, 0.35f, 0.3f, 0.55f);
        [SerializeField] private Color aktifHalkaRengi = new Color(1f, 0.85f, 0.3f, 0.9f);

        [Header("Zaman ve dizilim")]
        [SerializeField] private SavasZamanlamasi zamanlama = new SavasZamanlamasi();
        [SerializeField] private DizilimAyarlari dizilim = new DizilimAyarlari();

        [Header("Veri")]
        [Tooltip("StreamingAssets'e göre kurulum (battle.js setup) yolu.")]
        [SerializeField] private string kurulumYolu = "kesit/kurulum.json";
        [Tooltip("StreamingAssets'e göre JS modül listesi.")]
        [SerializeField] private string modulListesi = "js/liste.json";
        [Tooltip("Açıksa bilinmeyen olay türü savaşı durdurur (geliştirme). Kapalıysa uyarı + Bilinmeyen işareti (yayın).")]
        [SerializeField] private bool katiAyristirma;

        public RuntimeAnimatorController TemelAnimator => temelAnimator;
        public float GecisSuresi => gecisSuresi;
        public Material GovdeMalzemesi => govdeMalzemesi;
        public Material HalkaMalzemesi => halkaMalzemesi;
        public Color DostHalkaRengi => dostHalkaRengi;
        public Color DusmanHalkaRengi => dusmanHalkaRengi;
        public Color AktifHalkaRengi => aktifHalkaRengi;
        public SavasZamanlamasi Zamanlama => zamanlama ?? (zamanlama = new SavasZamanlamasi());
        public DizilimAyarlari Dizilim => dizilim ?? (dizilim = new DizilimAyarlari());
        public string KurulumYolu => kurulumYolu;
        public string ModulListesi => modulListesi;
        public bool KatiAyristirma => katiAyristirma;

        /// <summary>Editör üreticisi için.</summary>
        public void Ayarla(RuntimeAnimatorController animator, Material govde, Material halka)
        {
            temelAnimator = animator;
            govdeMalzemesi = govde;
            halkaMalzemesi = halka;
        }
    }
}
