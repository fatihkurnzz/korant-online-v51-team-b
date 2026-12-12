# Korant Online V51 — Neon ve Opus genel ön denetim / danışmanlık

> **13.12.2026 — Rol güncellemesi:** Bu ön denetim kapsamı tarihsel başlangıçtır. [Güncel görev sırası](AKTIF_DURUM_VE_GOREV_SIRASI_2026-12-13.md) ve [P7–P10](P8_NIHAI_DENETIM_PLANI_2026-12-09.md) aktör/öncelik ve zamanlama bakımından üstün. Neon mekanik/ekonomi, Opus ağır teknik + ayrı AV/oynanış, Astra bütün görsel, genel GPT ürün+koordinasyon. Yarım REV04 grafiklerine nihai kabul yok; başarılı kanıt kör tekrar edilmez.

10.12.2026 | Kullanıcı kararı

Neon ve Opus ayrı ayrı mevcut oyunun bütününü inceleyecek. Bu çalışma P8 değildir, bağımsız nihai kabul veya holdout değildir; son geliştirme öncesi gerçek eksikleri bulmak ve Fable görevini iyileştirmek içindir. Kullanıcı kota kısıtı olmadığını belirtti: örneklem, önem derecesi veya ana odak nedeniyle gerçek bulguları dışarıda bırakmayın. Gerekçesiz geçmiş koşu tekrarı yapmayın.

Depo: fatihkurnzz/korant-online-v51-team-b. Ürün dalı team-b/batu-devam; 10.12 kontrolünde adff46ee501f973bac0f11e0085a8c3faa9f3908. Başlamadan güncel SHA ve paket durumunu doğrulayın, raporda sabitleyin. Bu başta HUD sohbet ve alt menü ≥90 geliştirici ölçümü var; gerçek portreli oyuncu paneli hedef altında. Son kaynak commit'i paket yeniden üretimi beklediğini söylüyor. Yapıt: https://claude.ai/artifact/6FezVukRKdV2ibPHT8ZNXj — kaynakla/sürümle eşleşmesini varsaymayın. Erişilemiyorsa yerel izole kaynak koşusu/kanıt ve sınırı belirtin.

Bağlayıcı çalışma kaynakları (integration): [Fable son geliştirme görevi](V51_FABLE_SON_GELISTIRME_GOREVI_2026-12-10.md), [temizlik raporu](V51_KALDIRILMIS_SISTEMLER_VE_TEMIZLIK_2026-12-10.md), [nihai denetim planı](P8_NIHAI_DENETIM_PLANI_2026-12-09.md), ilgili gerçek kaynak ve geliştirici kanıtları. Önceki P/B kayıtlarını ve güncel kararları birlikte değerlendirin; eski teslimde kapatılmış sorunları açık sanmayın.

## Ortak görev
- Son ekleme/kaldırma kararlarını, görevler/ödüller/ekonomi/oyuncu motivasyonu ve yeni yan etkiler açısından eleştirel değerlendirin. Fable'ın tasarım serbestisini koruyun.
- Tüm oyun sistemleri, bütün P/B aşamaları, gerçek oynanış, ekranlar ve içerikler; teknik güvenlik/işlev, savaş/XP/Köz/ekonomi, kullanıcı deneyimi, grafik/ses, mobil/TR/EN, kayıt/ödül ve teslim bütünlüğü. Unutulmuş aktif veya kaldırılmış sistemleri, eksikleri, yanlış varsayımları, kullanım zorluklarını araştırın. Sadece rapor okumakla sınırlı kalmayın; erişiminiz ve güvenli izole koşucular uygunsa gerçek oyun ve testlerle destekleyin.
- Neon: mekanik, denge, ekonomi ve teknik tutarlılık ağırlıklı; Opus: grafik, ses, UX, oynanış hissi ve profesyonel kalite ağırlıklı. Her ikisi için ana odak kapsam sınırı değildir; her ikisi de bütün ürünü inceler.
- Sonnet'e toplu ekran çekimi görevi verilmez; önce/sonra iki ayrı çekim turu zorunlu değildir. Denetçiler gerekli canlı görüntü ve kanıtı kendileri alabilir; mevcut güvenilir ekranları kullanabilir. Görsel 90/100 ve HUD SSIM %90 hedefi dahil mevcut teknik kabul kuralları korunur.
- R28 geliştirme kapısı kullanıcı istisnasıyla kapalı; ham sonuç korunur. Gizli holdout açılmaz. Gerçek para, kamusal yayın, harcama, oyun kodu veya aktif ürün dalına yazma yok. Ön denetim raporları birbirlerinden bağımsız hazırlanır; kendi önceki katkıları açıkça belirtilir ve kendi katkısına nihai bağımsız kabul verilmez.

## Teslim
Tek rapor: incelenen kaynak/aday, kapsam ve erişim, yeni ürün kararlarına ilişkin öneri (kabul/revizyon/ret ve gerekçe), bütün gerçek bulgular (önem, beklenen/gerçek, kanıt, kullanıcı etkisi, çözüm önerisi), şüphe/engeller, korunacak başarılı işler. Öncelik sınıflandırması bulgu eleme kriteri değildir. Kanıtsız PASS veya çalıştırılmayan test iddiası yok. Sonuçları kullanıcı/GPT koordinasyonuna iletin; Fable'ın uygulanabilir son görevine birleştirilecektir. Nihai P8 aynı son aday üzerinde ayrı olarak yapılır.
