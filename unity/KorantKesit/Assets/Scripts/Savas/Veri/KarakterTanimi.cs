// Bir birim görünümünün bütün verisi. Gerçek 3B varlık gelince YALNIZ bu varlık değişir (prefab / modelAdresi / animasyonSeti):
// kod ve sahne aynı kalır. Model önceliği: prefab → modelAdresi (.glb, StreamingAssets; glTFast) → yerTutucuSekli (ilkel gövde).
using UnityEngine;

namespace Korant.Savas
{
    [CreateAssetMenu(menuName = "Korant/Savaş/Karakter Tanımı", fileName = "KarakterTanimi")]
    public sealed class KarakterTanimi : ScriptableObject
    {
        [Header("Model")]
        [Tooltip("Hazır prefab (Humanoid rig'li FBX vb.). Doluysa modelAdresi kullanılmaz.")]
        [SerializeField] private GameObject prefab;
        [Tooltip("StreamingAssets'e göre .glb yolu (ör. modeller/Xbot.glb). Boşsa ilkel gövde.")]
        [SerializeField] private string modelAdresi;
        [SerializeField] private YerTutucuSekli yerTutucuSekli = YerTutucuSekli.Insansi;

        [Header("Ölçü")]
        [Tooltip("Model boyu bu yüksekliğe (m) ölçeklenir; sonra olcek çarpılır. ≤0: modelin kendi boyu.")]
        [SerializeField] private float yukseklik = 1.8f;
        [SerializeField] private float olcek = 1f;
        [Tooltip("Modelin ileri yönü +Z değilse düzeltme (derece, Y ekseni).")]
        [SerializeField] private float yonDuzeltme;
        [Tooltip("Seçim halkasının yarıçapı (m, ölçekten önce).")]
        [SerializeField] private float halkaYaricapi = 0.6f;

        [Header("Renk (yer tutucu boyama)")]
        [SerializeField] private Color renk = Color.white;
        [SerializeField] private Color ikincilRenk = Color.gray;
        [Tooltip("0: modelin kendi malzemesi; 1: tam boya. Gerçek dokulu modelde 0 yapın.")]
        [Range(0f, 1f)] [SerializeField] private float renkOrani = 0.85f;

        [Header("Animasyon")]
        [SerializeField] private AnimasyonSeti animasyonSeti;
        [Tooltip("Boşsa SavasAyarlari.temelAnimator. Durum adları AnimasyonAdi ile aynı olmalı (bkz. SAVAS_CEKIRDEK.md).")]
        [SerializeField] private RuntimeAnimatorController animatorKontrolcusu;
        [SerializeField] private SaldiriTarzi saldiriTarzi = SaldiriTarzi.YakinDovus;

        [Header("Efekt bağlantı noktaları")]
        [SerializeField] private BaglantiNoktasiTanimi[] baglantiNoktalari = BaglantiNoktasiTanimi.Varsayilan();

        public GameObject Prefab => prefab;
        public string ModelAdresi => modelAdresi;
        public YerTutucuSekli YerTutucuSekli => yerTutucuSekli;
        public float Yukseklik => yukseklik;
        public float Olcek => olcek > 0f ? olcek : 1f;
        public float YonDuzeltme => yonDuzeltme;
        public float HalkaYaricapi => halkaYaricapi;
        public Color Renk => renk;
        public Color IkincilRenk => ikincilRenk;
        public float RenkOrani => renkOrani;
        public AnimasyonSeti AnimasyonSeti => animasyonSeti;
        public RuntimeAnimatorController AnimatorKontrolcusu => animatorKontrolcusu;
        public SaldiriTarzi SaldiriTarzi => saldiriTarzi;
        public BaglantiNoktasiTanimi[] BaglantiNoktalari => baglantiNoktalari;

        /// <summary>Havuz anahtarı: aynı modeli paylaşan tanımlar ayrı havuzlanır (boya farklı olabilir).</summary>
        public string HavuzAnahtari => name;

        /// <summary>Editör üreticisi için (SavasVarlikUretici).</summary>
        public void Ayarla(GameObject prefab, string modelAdresi, YerTutucuSekli sekil, float yukseklik, float olcek, Color renk, Color ikincilRenk,
            float renkOrani, AnimasyonSeti set, SaldiriTarzi tarz, float halkaYaricapi)
        {
            this.prefab = prefab;
            this.modelAdresi = modelAdresi;
            yerTutucuSekli = sekil;
            this.yukseklik = yukseklik;
            this.olcek = olcek;
            this.renk = renk;
            this.ikincilRenk = ikincilRenk;
            this.renkOrani = renkOrani;
            animasyonSeti = set;
            saldiriTarzi = tarz;
            this.halkaYaricapi = halkaYaricapi;
            if (baglantiNoktalari == null || baglantiNoktalari.Length == 0) baglantiNoktalari = BaglantiNoktasiTanimi.Varsayilan();
        }
    }
}
