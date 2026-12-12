# Erişim kurtarma — bağımsız yerel doğrulama (13.12.2026)
Durum: kaynak aktarımı ve Node/FileStore test ortamı doğrulandı; tarayıcı yönetim politikası nedeniyle canlı UI BLOCKED; nihai P7/P8 kabulü DEĞİL.
## Kimlik
Ürün aktarım SHA: 4d2cce98204c25ded3fdcb5cdccc9e112e58604f
Git tree: 9c16caf684672e4590d013e3513f33447935bbdc (recursive, truncated=false).
Koordinasyon: efbc9bd2b819a30a688281627ab2bf446307abc9
Drive: https://drive.google.com/drive/folders/18j8pEbPq_F6tzZ-Zw8fb0vehvjhVx7ng
Güncel ürün başı kontrol sonunda b6bcbe2f9f5af33084faf61f76dddf52083b800b; aktarım SHA'sından 3 commit ileri, 30 değişen dosya (kanıtlar dahil). Bu yeni SHA çalıştırılmadı.
## Bizzat ölçülen
- Drive'dan 11 ZIP ve SON_OKU.md, SON_* manifestler, çevrimdışı kurulum talimatı yerel /mnt/data/korant_4d2cce9/transfer dizinine aktarıldı. ZIP toplamı 252691011 bayt, her biri <30000000. sha256sum -c SON_ZIP_SHA256SUMS.txt 11/11 OK.
- Python ZipFile.testzip 11/11; temiz çıkarma, yol geçişi/symlink/tekrarlı üye kontrolleri. 1742 dosya, 252389453 bayt. SON_SHA256SUMS.txt 1742/1742 eşleşme, eksik=0, fazla=0.
- 1704 kaynak dosyasının gerçek baytları CSV boyut/SHA256/Git SHA1(blob + boyut + NUL + bytes) ile tek tek eşleşti. GitHub sabit ağacı: kapsam içi 1706, izin dışı iki holdout aracı düşülünce 1704; 220981685 bayt; yol, boyut, blob SHA dizisinin sıralı UTF-16 FNV64 parmak izi GitHub ve yerel CSV'de 1becc8af3b9a880a. FNV64 kriptografik ispat değildir; bağımsız envanter çapraz kontrolüdür, dosya bazlı SHA doğrulaması ayrıca yapıldı. Holdout içerikleri okunmadı.
- Node dağıtım parçaları birleştirilip çıkarıldı; node v22.24.0, npm 10.9.9. sunucu/ ve test/css/ altında npm ci --offline --ignore-scripts, paket önbelleğiyle RC=0; sırasıyla 13 ve 4 paket. PostgreSQL yürütülebilir psql yok. FFmpeg ve Python Playwright mevcut.
- Sunucu: izole geçici DD_FILE, PORT=18765, node sunucu.mjs. Log: [sunucu] Korant 76272263b625 · dosya deposu · http://localhost:18765. Python HTTP 200, 33705 bayt; ayrı localhost:18766 HTTP 200. Sunucu süreçleri kapatıldı. Üretim sistemi kullanılmadı.
- Chromium (Python Playwright, sistem chromium, mobil 880x406, touch): page.goto http://127.0.0.1:18765/ ve normal http://localhost:18766/ net::ERR_BLOCKED_BY_ADMINISTRATOR. Yönetilen Chromium politika dosyası mevcut; politika değiştirilmedi. Sayfa, karakter, HUD, gerçek savaş ve SSIM testleri yapılmadı. Bu ortam engeli, oyun kusuru sayılmaz.
## Yerel gerçek Node koşuları (mevcut geliştirici betiklerinin yeniden yürütümü)
4d2cce9; RC=0 üç betikte. Bu bağımsız çalıştırma kanıtıdır; kapsam/kendi katkısı açısından otomatik nihai bağımsız kabul değildir.
- node test/birim/kaldirilmis_sistemler.mjs: {"status":"PASS","checks":57}
- node test/birim/v51_gunluk_cark_koleksiyon.mjs: {"betik":"v51_gunluk_cark_koleksiyon","gecen":186,"kalan":0}
- node test/birim/b10_gorev_icerik.mjs: 10 denetim GEÇTİ (m15 bağımlılık yok; klansız 63 görev; negatif bağımlılık deneyi; m24 ters bağımlılık yok; m03 stat puanı; Nöbet ansiklopedi; 149 eşsiz kaynak; tavşan hariç; öğretici çubuk/iksir; metin tekrar).
Toplam 253 kontrol (betiklerin kendi sayımı; tekil işlev sayısı değildir). Canlı oyun testleri yerine geçmez.
## Kalan
108 referans bütünlüğü, gerçek yayın/Yapıt ve kaynak paket paritesi, PostgreSQL, Chromium canlı UI/DOM/SSIM ve gerçek performans, nihai kaynak delta doğrulaması, geçmiş tam konuşma arşivi. Ürün/koordinasyon dallarına yazılmadı. Fable'a görev verilmedi. Yeni aday gelince sadece doğrulanmış delta aktarımı; nihai P7 öncesi paket ve etkin girdi eşlemesi. Tarayıcı politikası izin veren katkısız yürütücüye kapsam aktarımı gerekebilir; yeni harcama yok.
