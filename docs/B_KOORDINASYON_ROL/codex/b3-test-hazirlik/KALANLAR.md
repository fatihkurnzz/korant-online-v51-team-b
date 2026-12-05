# Teslim durumu ve kalan doğrulamalar

**Teslim edilen çalışma:** 108 ekran rotası, 813 satırlık kapsam taslağı, 17 özgün özel durum fişi, 21 tarihsel çekim fişi, 115 A/V ve 32 kapanış maddesi için çalışma sırası, gerçek yerel oyun fikstürleri, döndürülmüş geometri, ekran ve A/V kaydı, hash doğrulaması ve checkpoint/resume altyapısı. 108 özgün JPG dosyasının SHA-256 karşılığı ayrıca doğrulandı. Bağımlılıklar, aday oyun kaynağı ve Drive arşivleri bu hazırlık ZIP’inin dışında tutuldu.

**Araç pilotu:** P35-029 Han portre EN, P35-066 yükleme portre EN, P35-076 ödüllü posta TR, P35-085 savaş HUD’ı TR ve P35-107 yetenek seçimi EN için ölçüm ve ekran görüntüsü üretildi. Beş sonuç da `REVIEW`. Han canlı A/V kaydında aynı playerId ile açılış load/play ve hash doğrulamalı resume görüldü. Savaş HUD pilotunda iki açılış katmanı ölçüldü ve kesişim 0 çıktı. Portre border/padding negatif kontrolü ham kayıt içinde. Pilot bulguları aday kabulünün yerine geçmez.

| Bekleyen iş | Dayanak ve sonraki aşama |
|---|---|
| Gerçek adayın tam kapsam koşusu | [813 satır](B3_KAPSAM.csv) bekliyor. Test başına dondurulmuş aday SHA, etkin girdi SHA, geçerli dokunma/DOM, görsel ve bağımsız karar gerekiyor. Pilot bağlamları dışında rotaların canlı uygulamadaki karşılığı henüz ölçülmedi. Çekirdek için yalnız değişen veya eksik kanıtlar seçilecek. |
| Özel ve tarihsel durumların eşdeğerliği | [Özgün fişler](inventory/) eşlendi. Ustalık kaldırıldığı için iki Karakter fişinde güncel durum karşılaştırma kararı açık. İlk başkent, tekrar giriş, kilitli aşama, Örs taş uyarısı ve zamanlı savaş kareleri gerçek adayda ayrıca kontrol edilecek. Tarihsel arşivdeki ham referanslar karşılaştırma için `--historical-zip` ile bağlanabilir. |
| A/V ve lisans | [115 satır](SES_ANIM_MATRISI.csv) bekliyor. Canlı 1× olay ve döngü kayıtları, tetiklenebilirlik, ses/görüntü incelemesi ve lisans zinciri gerekiyor. Han örneği kayıt altyapısı pilotudur. |
| Kapanış | [32 madde](KAPANIS_MATRISI.csv) için geçerli sürüme bağlı kanıt ve inceleme gerekiyor. Fiziksel telefon maddesi V4.2 kapsamı dışında. Tarihsel kanıt yolu bulunamayan maddeler açık. |
| Yetki ve teslim | GPT/Dot’un bağımsız kararı ve Neon’un ortak kayıt güncellemesi ayrı adımlar. Aday çalışma alanı, ürün kaynakları ve ortak belgeler bu teslimin diff’i dışında. |

Çalıştırma ve doğrulama adımları [BASLA.md](BASLA.md) içinde. Pilot bulgularının ayrıntısı [ham özet](pilot/ozet.json) ve kanıt dizinlerinde.
