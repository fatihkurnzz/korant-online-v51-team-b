# Git bütünlük ve koordinasyon denetimi — 14.12.2026

> **Kapsam düzeltmesi — 14.12.2026:** Aşağıdaki sabit pinli kayıt yalnız tarihsel Git/kaynak inceleme gözlemidir. Görev atama, ek test, geliştirme veya kabul hükmü içeren eski ifadeler aktif talimat değildir. Kapsam dışı oyun denetimi geri çekilmiştir. Daha önce kullanıcıca onaylanmış yükümlülükler bu notla kaldırılmaz.

## Kapsam ve pinler
- 76/76 uzak dalın kök ağaç kayıtları karşılaştırıldı. Ürün ve koordinasyonun recursive ağaçları listelendi; ürün için ilk pin 3079c0410ae850bfc5e6983233f0344e39ce835b (9843 kayıt, 9147 blob), son pin c59d4d7748a6ed30a22f129accb7d31e4fbb3d52 (9849 kayıt, 9153 blob), truncated=false. Koordinasyon denetim başlangıcı bad1624cd9da5eec3fc17e0c274d0aa2f84dd435, 4122 kayıt/3855 blob, truncated=false. Bu sayımlar içeriklerin tamamının okunması veya çalıştırılması değildir.
- Son ürün commit 14.12.2026 17:45:20 TRT. Astra başlangıç bd6491aca9c1eabffa1282868ceeeb4df7bd1720 üzerine ilk 22 commit ve iki yeni commit; toplam 24. Son iki commit 05/R004 sınıf, yüz, renk ve poz düzenlemeleri; 24 değişen dosya. Son ürün ağacında sunucu 1cebf27794f9dd5abf52b0336d3c2e84ee955213 ve test 6b9c9eff03751bb0d21c2554e841f22f58526e3a değişmemiş. Sunucu, test ve çekirdek mekanik kabulü çıkarılamaz.
- Depo public, varsayılan main, açık issue/PR ve release sayıları sorguda 0. Bu durum eksiksiz ürün anlamına gelmez. GitHub Actions listelenen koşularda yalnız Unity workflow görülüyor; güncel Astra 2B ürün kabulünün geçtiğine dair CI kanıtı yok. Tags API erişim sınırı nedeniyle okunamadı.
- Ürün yayın filtresi ilk 496/511, son 499/511, 183983795 bayt (12 boş dosya hakkı). Üç paket grubu mevcut, 19/195/60 girdi referanslarının tamamı var; kaynak_yalniz listesinde kayıp yol yok. Gerçek paket tazeliği/çalışma zamanı koşulmadı.
- Son astra.bin: 267 benzersiz bölüm, 9663276 bayt; kit.bin: 62 benzersiz bölüm, 3656136 bayt. Her iki dizinde bitişik offset/uzunluk ve Git ağaç boyutu uyumu; 267/267 Astra manifest anahtarı mevcut. Yeni form.bin, poz_sancak.bin ve poz_ocak.bin mevcut. Ham bin içerikleri/hashes, görsel kalite ve ekran kapsamı bağımsız ölçülmedi. İlk iki paketin toplam boyutu 13319412 bayt: soğuk açılış/başlangıç yükleme riski, gerçek zaman ölçümü değil.

## Bulgular ve kapanış
| Kod | Bulgu | İşlem / sahip | Durum |
|---|---|---|---|
| GD-01 | main/integration tarihsel oyun ağaçları; ürün ve denetim dalları farklı | Giriş belgeleri güncellendi; bütün dal merge yok | KOORDİNASYON KAPALI |
| GD-02 | Eski kök README, CLAUDE, FABLE_BASLA, DURUM, PROTOKOL, AKTIF_DURUM ve P8 planı eski rol/dal ifadeleri içeriyordu | Yalnız integration belgelerine üst öncelikli giriş, tek güncel referans ve açık ayrım. Tarihsel gövdeler korunur. Canlı ürün ve main değiştirilmez. | KOORDİNASYON KAPALI |
| GD-03 | tools/astra/paket.py girdi sayısını <=511 ve kaynak hash uyumunu kontrol ediyor; eksik yayın alt kümesi de geçebilir. Önceki çıktı dizini tekrar kullanımında eski ZIP kalma ve bütün ZIP birleşiminin tamlık kontrolü riski | F07 mevcut yayın eşliği/paket kabulüne dahil. Teslimde beklenen tam yayın listesi ile temiz çıkarılmış parçaların birleşimini, mükerrer/fazla/eksik yolu ve SHA'yı eşle. Yeni pilot yok. | DOĞRULAMA AÇIK |
| GD-04 | Astra kaynak paketi ve kit başlangıç yükü; rev04.js SubtleCrypto bulunmazsa SHA kontrolü atlanabiliyor; eski sanat geri alma yolu mevcut | F06/F07 mevcut performans, kaynak doğrulaması ve gerçek oynanabilirlik kontrolü; geri alma güvenliği bozulmaz, normal görünüm başarı kanıtı sayılmaz. | DOĞRULAMA AÇIK |
| GD-05 | test/statik/referans.mjs EKSIK raporlaması RC0 döndürebilir; Neon3 önceki kanıtta eksik=1 | Önceki araç-güvenilirliği kaydı ile birleştir, F07 gerçek eksik referans sayısını değerlendir. | AÇIK |
| GD-06 | B1 özgün ham ZIP erişilemedi | Mevcut V50 ve Fable özgün belgeleri, H1 ölçüm politikası, tarihsel hash ve kayıtlar korundu; B0/B1 yeniden açılmaz. | TARİHSEL ARŞİV AÇIĞI |
| GD-07 | Bazı denetim dallarının kaynak kökleri birbirinden farklı. Denetim raporunu ürün kodu sanma | Yalnız rapor/kanıt aktarımı; gerçek üretim SHA'sında kaynak eşliği ve etkilenen test. | KURAL BELİRLENDİ |
| GD-08 | Nihai Astra kalite kanıtı ve son oynanabilir teslim henüz görülmedi; Fable ve bağımsız kabul başlamadı | Mevcut görev sırası korunur. | AÇIK |

Büyük dört tarihi kanıt blobu (H1 ham tar parçaları 47185920/33510009 bayt, iki Opus tar.gz 30190721/30438594 bayt) docs altında; yayın dosyası veya kullanıcı teslim ZIP'i değildir. 30 MB teslim sınırının aşıldığı sonucuna tek başına varılmaz.

## Dürüst sınır
GitHub erişimiyle yapısal ve seçili kaynak/manifest/karar denetimi yapıldı. Yerel Git klonu DNS çözümlemesi başarısız olduğundan bütün tarihsel Git nesneleri ve tüm 9153 blob içeriği satır satır okunmadı, hash'ler ham bin dosyaları üzerinden yeniden hesaplanmadı; Chromium/PG/denge/regresyon/H1/performans/SSIM koşuları bu denetimde çalıştırılmadı. Bu bir nihai kabul değil, koordinasyon ve kaynak bütünlük taramasıdır. Ürün dalına ve main'e yazılmadı. Geçmiş kararlar, kanıtlar ve kapılar korunur.
