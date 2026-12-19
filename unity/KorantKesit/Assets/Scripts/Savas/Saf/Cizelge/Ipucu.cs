namespace Korant.Savas
{
    /// <summary>
    /// Zaman çizelgesinde tek işaret. Gecikme: bir önceki işaretten sonra beklenecek süre (1x saniye; hız çarpanı böler).
    /// Olay/Etki/Tik motor kaydına başvurudur (kopya değil). Struct: kuyrukta ayırma yapmaz.
    /// </summary>
    public struct Ipucu
    {
        public IpucuTuru Tur;
        public float Gecikme;
        /// <summary>Eylemin görsel süresi (1x): animasyon, yaklaşma, giriş.</summary>
        public float Sure;
        /// <summary>Eylemi yapan birim (0: yok).</summary>
        public int Kaynak;
        /// <summary>Etkilenen/odaklanılan birim (0: yok).</summary>
        public int Hedef;
        public AnimasyonAdi Animasyon;
        public SavasOlayi Olay;
        public SavasEtkisi Etki;
        public TikEtkisi Tik;
        /// <summary>IEfektOynatici'ya giden fx türü (bkz. EfektAnahtarlari; SAVAS_CEKIRDEK.md); yoksa null.</summary>
        public string EfektAnahtari;
        // Animasyon başında, sonraki vuruşun ayrı bir uçuş süresi olup olmadığını bildirir.
        public string UcusAnahtari;
        public BaglantiNoktasi Nokta;
        public float Siddet;

        public bool DurumDegistirir => IpucuTurleri.DurumDegistirir(Tur);
    }
}
