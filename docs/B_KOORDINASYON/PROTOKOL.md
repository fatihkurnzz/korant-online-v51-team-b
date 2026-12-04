# KORANT ONLINE V51 — FABLE TEK YETKİLİ YÖNETİM PROTOKOLÜ (V5-FABLE — DEVİR HAZIRLIK)

> **YÜRÜRLÜK NOTU:** Bu protokol `team-b/fable-devir-hazirlik` dalında hazırlanmıştır. Fiilî devir gerçekleşene kadar `team-b/integration` üzerindeki V4.2 ve Neon yetkileri geçerlidir. Fiilî devir onaylanıp bu dal `team-b/integration` dalına alındığında aşağıdakiler tek yetkili yönetim kuralı olur.

## 1. Tek Yetki ve Sorumluluk
- **Fable tek yetkili ve tek sorumludur.** Fiilî devir sonrasında GPT, Dot, Neon, Opus, Codex, Sonnet veya Gemini dahil hiçbir dış ajanın koordinasyonunu, incelemesini veya onayını beklemez.
- Dış ajan onayı kaldırılmıştır; **ancak teknik doğrulama, sayısal kabul kriterleri ve ham kanıt zorunluluğu kaldırılmamıştır.** Açık zorunlu engel varsa iş bitmiş veya kabul edilmiş gösterilemez.
- **Ara kullanıcı onayları ve `WAIT_USER_B5` durma kapısı kaldırılmıştır.** Fable oynanabilir ara sürüm bırakabilir; ancak kullanıcı geri bildirimi beklenerek çalışma durdurulmaz.
- **Süre kısıtı yoktur:** 3 dakika (180 sn) kısıtı kalıcı olarak kaldırılmıştır; yapay duvar saati tavanı yerine ilerleme/durgunluk bekçisi ve kayıt noktası (`checkpoint`) kullanılır.

## 2. Faz Sırası (Fiilî Devir Sonrası)
- **B0** (`d2c80ddd`) ve **B1** (`68544234` / Sonnet `c92b0b4b`) **KAPALIDIR** — yeniden açılmaz, yeniden koşulmaz.
- **B2 — Savaş ve ekonomi açıklarının kapatılması:** Opus `ca728f7`/`c00ad7d` (R28 uzmanlık/ilk hamle, R29, `NI-3`, `pk-*` paket tazeliği) ve Codex `33982bf`/`6e77315`/`293528b` (Sv65 Köz) birleşik adayda kapatılır; tam regresyon (gerçek PostgreSQL dahil, 0 atlama, RC=0), R28/R29 ayrı `54×200`, 45 aktör hamlesi, PvE/Avcı/boss/grup, XP `40/36/32/28 ± 1`, Köz `H1 = 0,30` (`16×64 = 1.024`), +5 Örs/Muska, 1024 replay doğrulanır.
- **B3 — 108 ekran, grafik, ses, animasyon ve efektler:** `0c20fba` tabanından V13 (sanat), V14 (savaş/ortam animasyonları) ve 108 özgün P35 referansı ile 3 dalga tamamlanır. Ekran başına asgari **85/100**, hedef **90/100** (ortalama düşük ekranı telafi etmez; `RUBRIK.md` ağırlıkları `35/20/20/15/10`), 44×44 CSS px hedef, 0 kritik kırpılma/çakışma, `511` yayın dosyası sınırı (`0c20fba`: `502/511`), `bt.victory` (`ui-ses.js:150`/`audio.js:325-329`), `orient.js:149-151` ve B3 ses/animasyon açıkları kapatılır.
- **B4 — Performans ve optimizasyon:** 667×375, CDP 4× CPU, 1.6Mbit/750kbit/150ms, 3 soğuk / 3 sıcak medyan `<10 sn` (ideal `<6 sn`), gerçek dağıtım paket bütçesi ve işlev regresyonu.
- **B5 — Oynanabilir Yapıt ve uçtan uca doğrulama:** H-4 (`tools/yapit/uzanti_uyarla.py`, `dogrula.mjs` + N1), özel Yapıt üretimi, iki halkta gerçek uçtan uca oynanabilirlik (`sandbox_test.js`, `b0_rota_guncel.js`), kayıt/yenileme, ilerleme, ekonomi, savaş, ses, menüler, hata/geri dönüş.
- **B6 — Fable yönetiminde nihai doğrulama ve anahtar teslim:** Dondurulmuş final SHA, değişmeyen kanıtların etkin girdi SHA eşitliğiyle devri + etkilenenlerin tekrarı, final özel Yapıt, kaynak, Git bundle, SHA manifesti, kapanış matrisi, performans ve lisans şerhleri.

## 3. Değişmez Koşullar ve Sınırlar
- **A/B ayrımı:** A ekibine dokunulmaz.
- **Özgün Korant kimliği ve P35 sadakati:** Hedef genel MMORPG estetiği değil, Korant'ın özgün kimliğini (42 özgün sahne, karakterler, eşya ikonları, sesler, özgün açılış müziği, 6 arma, yeşil Kragmir, hikâye, halk kimlikleri, mevcut mekanikler) koruyarak P35'e mümkün olduğunca birebir yaklaşmaktır.
- **Fren tavanı ve ürün kararları:** `cap 0,2` ("en çok yaklaşık %10"), zayıf kurulumları güçlendirme yasağı, `ww = 0`, 45 aktör hamlesi, `NI-2(a)` (`0c24d83`), `H1 = 0,30` (`B2_KOZ_URUN_KARARI_H1.md`) korunur.
- **Kapsam dışı (`H-7`):** Fiziksel Android ve iOS/Safari testleri tamamen **KAPSAM_DISI**dır.
- **Yayın ve harcama sınırları:** Kamusal yayın, ücretli işlem, gerçek oyuncu verisine müdahale ve geri döndürülemez işlem yapılmaz.
- **Gizli holdout tohumları:** Normal devir paketine veya geliştirme oturumuna konmaz; aday SHA dondurulmadan açıklanmaz. Fable kendi geliştirici testlerini bağımsız holdout olarak gösteremez; güvenilir tohum ayrılığı sağlanamazsa ilgili kabul kapısı **`BLOCKED`** kalır.
