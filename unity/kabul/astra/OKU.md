# Korant V51 · Unity ara doğrulamaları

Bu dizinde aynı özel dalın farklı sürümlerindeki geliştirici kontrolleri var. Her koşunun kapsamı kendi ürün ve ağaç kimliğiyle sınırlı. Anahtar teslim ve görsel kabul açık.

## Kaydı doğrulama

Geçmişi içeren temiz bir kopyada bu dizinden `python3 Dogrula.py` çalıştır. Araç sürüm bağlarını ve kayıtlı ölçümlerin tutarlılığını denetler. Ürün sahnesini başlatmaz. Kosular.csv dosyasındaki iki SHA-256 değeri Astra'nın yerel adım günlüğünü ve kare listesini tanımlar. Ham günlükler ve tüm kareler bu dizine taşınmadı. Erişilemeyen kanıtı doğrulanmış sayma.

## Sahnede tekrar

Unity 6000.0.47f1, Linux Editor, 800 × 480, Orta kalite, yeni Input System. Ayrı sentetik profil kullan. Yerel sahne kurulumu için üst dizindeki YEREL_PLAY_MODE.md belgesine bak. Eski ürüne geçişi ayrı temiz kopyada yap. Mevcut oyuncu kaydını denemeye açma.

1. PM302 ve PM304. Anıt savaşında dört birime karşı dört birim oynat. Açılış kartı okunurken göstergeler ve dokunma alanları gizlenmeli. Kart kalkınca canlı birimlerin göstergeleri geri gelmeli. Hazırlanmış 48 turluk prova ile normal kart açılışını ayrı değerlendir.
2. PM303, PM305 ve PM312. Aynı kimliği harita ve savaş modelinde eşleştir. Önden, baş yakınından, arkadan, ilk saldırı temas anından ve ölümden kare al. Boss evresinde olağan ve sessiz oynatımda olay birer kez uygulanmalı. Elde görünen silah seçiminden hasar veya ödül üretme.
3. PM308. Takim.csv satırlarını karaktere ve eşya takımına göre ayır. Beş yuva için kuşanmış görünümde etkin ve görünür geometri ara. Başlığı ayrı ağ olarak da kontrol et. Her takımda başka sınıf parçası ve yinelenen yuva dene. Önizleme iptalinde asıl oyuncu ve kayıt verisi aynı kalmalı. Kayıt, her parçanın menüden tek tek tıklandığını veya hareket sırasında bütün parçaların çarpışmasız olduğunu göstermez.
4. PM309. Hazır profille 1-2 seferinde hedefi elle değiştir, HP ve MP kısayollarını kullan, Oto'ya dön. Vuruş ve sonuçtan sonra düşen parçanın ikonunu, çantada aynı kimliğin seçildiğini ve önceki güçlendirmeyi denetle. Rastgele ganimeti örnekteki kolyeye zorlama. PANEL309 satırları yalnız sonuç görünümünde yapay girdilerdir.
5. PM310. Öğreticiyi atla. Aynı eşya için Dene, döndür, sıfırla, mevcut görünüme dön, kapat işlemlerini 20 kez tekrarla. Dört döngüde bir Resources.FindObjectsOfTypeAll ve Profiler.GetRuntimeMemorySizeLong ile sayı ve baytları izle. 21 numarası bellek temizliği sonrasıdır. Android sonucu çıkarma.
6. PM314. Çift baltalı trol ve çift hançerli goblinde ön kol ve bilek birlikte açılır. Bekleme anında gözlerin önünde silah olmamalı. Saldırıya geçince bekleme düzeltmesinin etkisi sıfırlanmalı.
7. PM313. Ürün sırası Git geçmişinden izlenir. 1-2 sonrasında ödül verilerini silmeden paneli eksik deneyim, akçe veya başlık içeren altı örnekle aç. Deneyim ve akçe eksikse çizgi, başlık eksikse boş satır bekle. Bu seferin kaydında seçilebilir ganimet yoktu. Doğal simge örneği PM309'dadır.
