# B2 — tek karar kaydı (kullanıcı kararı gereken üç kapı)

05.12.2026 · Fable · Bu kayıt onay isteği değildir; kapılar karar gelene dek AÇIK/BLOCKED kalır, diğer izinli işler sürer.
Hiçbir ürün kuralı, eşik veya ölçüm tanımı değiştirilmemiştir.

## K1 — Köz Sv65 Nadir +7/+5 bandı `[1,15; 1,30]`
- Resmî ölçüm (dondurulmuş bütçe fikstürü): oran **1,106**; kapı karşılanmıyor. Kanıt: `kanit_fable/b2_koz_sv65/`.
- Koşullu üst sınır 1,145 şu varsayımlarda geçerlidir: sabit örneklem puanları, pozitif taban, içbükey ödeme (H1), mevcut fikstür. Bu sınır
  bütün olası yasal mekanik çözümlere genellenemez; yalnız "ödeme eğrisini değiştirerek" kapanamayacağını gösterir.
- Teşhis (resmî kabul DEĞİL): tekdüze gerçek +7/+5 kuşanımında Sv65 ≈ 1,216. Ekonomik bütçe eşitliği bu teşhiste ayrıca kanıtlanmadı.
- Seçenekler: (a) fikstür korunur → kapı açık kalır, kök mekanik (ekipman→savaş olayı katkı zinciri) çalışması sürer;
  (b) ölçüm tanımı gerçek +7/+5 kuşanımına çevrilir → sonuç görüldükten sonra yapılan değişiklik olarak kaydedilir, eski sonuç saklanır,
  bütçe eşitliği ve yeni bağımsız doğrulama planı önceden dondurulur; (c) bant ya da H1 koşulu değişir → ürün dengesi etkilenir, önerilmez.
- Fable önerisi: (a) sürerken (b)'nin bütçe eşitliği ölçülsün; karar kullanıcıda.

## K2 — R28/R29 özgün `0/0` kapısı
- Devralınan ölçüm: R28 `0/1/1`; R29 `650M 5/7/1`, `670M 30/17/2`. NT=10 turnuva seçimi kararsız (432 seçimin ~190'ı değişiyor).
- Bu oturumda yeni mekanik deneme ve NT=10/25 kararlılık karşılaştırması YAPILMADI (B3–B6 işlerine öncelik verildi). Kapı AÇIK.
- Fren tavanı `cap 0,2`, `ww=0`, zayıf kurulum güçlendirme yasağı, 45 aktör hamlesi değişmedi; değiştirme yetkisi yok ve istenmiyor.
- Sıradaki teknik adım (karar gerektirmez): aynı geliştirici tohumlarıyla NT=10↔25 seçim kararlılığı, Sv44/45 Otacı–Bozan eşleşmesinin
  güncel adayda doğrulanması, `arac/ayristir.mjs EV=1` ile Sv36/39/40/41 ayrıştırması.

## K3 — Bağımsız holdout (R28/R29, H1 16×64)
- Geçerli taahhüt: `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75`. Gizli girdi bu oturumda yok ve olmamalı.
- Gizli girdinin kimde olduğu ve erişilebilirliği Fable tarafından doğrulanamaz. Durum: **BLOCKED**.
- Gereken kullanıcı kararı: (i) mevcut gizli girdi ayrı salt okunur doğrulama ortamında kullanılacak mı; (ii) geri alınamıyorsa aday
  dondurulduktan sonra ayrı ortamda yeni gizli girdi + yeni taahhüt yetkilendirilecek mi. Fable kendi tohumlarını holdout olarak sunmaz.

## Teslim arşivi (öneri §1)
- Kullanıcının Drive'ında yalnız sahibine açık klasör açıldı: "KORANT_V51_B_ARA_TESLIM_f63687a (özel)" (paylaşım yapılmadı).
- Drive bağlayıcısı buradan en çok **10 MB** dosya yüklüyor; 25 ZIP (11–28 MB) ve bundle (619 MB) aktarılamadı ("over the 10 MB limit").
  **Engel kayıtlı.** Klasöre yalnız SHA-256 manifesti kondu. Dosyalar oturumun geçici dizininde; oturum kapanınca silinir, sabit SHA'lardan
  yeniden üretilir (`kanit_fable/b6/TESLIM.json`). Depo geçmişinin tamamı ayrıca GitHub'daki teslim dalındadır.

## Kullanıcı kararları (05.12.2026, "B2 TEKNİK KARARLARI" mesajı) — bağlayıcı
- **K1:** Resmî fikstür, H1 ve kabul aralığı KORUNUR. Yapılacak: sekiz uzmanlıkta resmî ↔ tekdüze +5/+7 kuşanımının gerçek ekonomik maliyet karşılaştırması
  (yasal kuşanım, akçe, malzeme, başarısızlık riski, kalan bütçe); aynı savaş rastlantısıyla eşlenmiş tek yuva değişimli nedensel teşhis
  (stat → savaş olayı → ham katkı → ödeme). Gerçek mekanik kusur bulunursa düzeltilir; ödeme eğrisi yeniden taranmaz. K-Fikstür v2 yalnız alternatif
  teşhistir; ekonomik adalet kanıtlanmadan resmî tanım değişmez.
- **K2:** Sıra: (1) NT=10/25/50 seçim kararlılığı, (2) Sv36–41 ilk hamle ve 45 hamle sınırı olay sırası, (3) Sv44/45 Otacı–Bozan kontrol/arındırma/şifa/kalkan/
  periyodik hasar muhasebesi, (4) otomatik savaşta etkisiz/hatalı eylem seçimi, (5) kanıt gerektirirse solo PvP etki katsayıları, (6) fren imza eşiği ve profil
  ayrıştırması. Önce mekanik doğruluk, sonra katsayı. `cap 0,2`, `ww=0`, eşit yasal bütçe, 45 hamle, güçlendirme yasağı korunur. Ürün kuralı değişikliği
  onaysız uygulanmaz.
- **K3:** Gizli tohum muhafazası kullanıcıda. Fable doğrulama altyapısını açık deneme girdileriyle çalışır hâle getirir (aday SHA, NT, koşucu, fikstür, ölçüt,
  tohum çakışma denetimi); R28, R29, H1 girdileri ayrı tutulur; gizli tohum geliştirme ortamına alınmaz.
