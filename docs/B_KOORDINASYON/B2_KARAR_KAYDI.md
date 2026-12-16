> **16.12.2026** — Bu belgede ana oyun için geçen dosya sayısı kısıtları kaldırıldı. Önceki sayımlar tarihsel kayıttır. Yalnız özel Yapıt çıktısında platform koşullarını uygula. [Güncel karar](GUNCEL_REFERANS.md)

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

## 05.12.2026 — K1/K2/K3 çalışma sonuçları (Fable; teşhis, resmî ölçüm değil)
Kanıt: `kanit_fable/b2_k2/BULGULAR.md`, `kanit_fable/b2_koz_sv65/MALIYET_KARSILASTIRMA.md`, `kanit_fable/b2_k3/`.
Motor, tablo, dondurulmuş koşucu, fikstür, eşik ve ürün kuralı DEĞİŞTİRİLMEDİ. Kapılar: R28/R29 AÇIK, Köz Sv65 AÇIK, holdout BLOCKED.

### K1
- Tekdüze +7/+5 kuşanımı resmî fikstürle ekonomik olarak eşit değil; altı uzmanlıkta takı Örs tavanları (+5/+2) nedeniyle yasal da
  değil. Yasal tavana kırpılmış tekdüze +7: Yaran/Nişancı 1,00×, Sur/Ağu/Otacı/Bozan 1,13×, Alaz/Boran 1,61× resmî bütçe.
  **Resmî tanım değişmez**; teşhisteki ≈1,216 oranı eşit yasal bütçe koşulunu sağlamaz.
- Yan bulgu: `item.equip` artı tavanını denetlemiyor, `itemStats` tavan üstünde stat veriyor (Örs tavan üstünü reddettiği için
  oyuncu üretemez). Eşlenmiş tek yuva değişimli nedensel teşhis henüz yapılmadı.

### K2 (kullanıcının sırasıyla)
1. Seçim kararlılığı: kararsızlık yapısal (54 seviyenin 26–32'sinde en iyi yanıt yakınsamıyor; seçimlerin yarısı < 2,5 puan marj).
   NT=25 iki taban arası farkı 195 → 173/432 yapıyor. NT=50 koşulmadı (gerekçe bulgularda).
2. Sv34–41 ilk hamle: 45 hamle sınırı etken değil. "Son karşılık" kıyasında ilk oynayan lehine iki muhasebe bakışımsızlığı var
   (çok vuruşlu yeteneğin kalan vuruşları; bir fazla periyodik hasar turu).
3–4. Otacı/Bozan: oto eylem seçimi doğru; kusur kit seçicisinde (şifa büyüklüğüne kör). R29 sert ihlallerinin 4/5 ve 28/30'u bu iki
   uzmanlıkta.

### Karar bekleyen öneriler (uygulanmadı; "onaysız uygulanmaz" gereği)
- **Ö1 — Son karşılık simetrisi (motor v93, sürüm kapılı):** `aday_son_karsilik_simetri.diff`. Etki: ilk hamle skoru seviye genelinde
  1–2 puan iner (Sv36 54,96 → 53,47; Sv39 56,87 → 54,76; Sv41 56,56 → 55,25; 710M, N=50). Bedel: Boran eşleşme skorları kayar
  (Sv36 Bozan–Boran 39,5 → 28,5) → ilgili tablo satırları yeniden kalibre edilir, R28/R29 yeniden ölçülür. Oyuncuya görünen kural
  ("eşit raunt, aşırı hasar kıyası") değişmez; yalnız sayımı iki taraf için aynı olur.
- **Ö2 — Rahip kit kuralı:** kit puanlayıcısında şifanın büyüklüğe göre puanlanması tek başına yetmez (hücreler yön değiştirir).
  En küçük tutarlı değişiklik: (a) `bots.js botDuelBuild` ve koşucudaki eş puanlayıcıda şifa puanı büyüklüğe orantılanır,
  (b) rahip uzmanlıkları için solo şifa çarpanları ve tablo yeniden kalibre edilir. Bu, Meydan rakiplerinin kuşandığı yetenekleri ve
  dondurulmuş koşucu SHA'sını değiştirir → yeni ölçüm tanımı sürümü ve holdout taahhüdünün yenilenmesi gerekir.
- **Ö3 — R29 seçim kuralı:** döngüde kalan seviyelerde 8. adım evresi yerine döngünün tüm üyelerinin (ya da karışık stratejinin)
  ölçülmesi. Ölçüm tanımı değişikliğidir; sonuç görüldükten sonra önerildiği açıkça kaydedilir.
- Fren imza eşiği / profil ayrıştırması (adım 6) ve solo PvP etki katsayıları (adım 5), Ö1–Ö2 kararı olmadan anlamlı ölçülemez
  (tablo bozuk kitlere ve bakışımsız kurala göre ayarlı); bu yüzden başlatılmadı.

### K3
- `tools/kabul/holdout_on_kontrol.py` + `test/denge/TOHUM_KAYDI.json`: aday SHA/temiz ağaç, dondurulmuş SHA tablosu, N/NT sabitleri,
  kabul aralığı, R28/R29/H1/Köz tohum aralıklarının ayrıklığı ve kullanılmış tohumlarla çakışma denetimi; R28, R29, H1 komutları ayrı.
  Açık deneme tohumlarıyla denetimler ve Sv44 pilotu çalıştı (kanıt `kanit_fable/b2_k3/on_kontrol_deneme.json`).
- Açık: taahhüt özetinin (`ba30599b…`) hangi bayt dizisinden hesaplandığı ve H1/Köz tohumlarını kapsayıp kapsamadığı depoda yazmıyor;
  H1/Köz koşucuları manifestine sabit "developer calibration only" yazıyor (holdout kipi yok); Köz kabulünde
  `--battles-per-snapshot` değeri belgelenmemiş. Gizli tohumlar kullanıcıdadır; kapı BLOCKED.

## 05.12.2026 — Kullanıcı kararı REV02 (bağlayıcı; tam metin `B2_KARAR_REV02.md`, inceleme tabanı `e05d5f8` = dal başı, fark yok)
- **Sıra:** önce B3 (altı çekirdek ekranın canlı doğrulaması, 108/108 rubrik puanı ≥85, kanıt ve dondurulmuş B3 SHA). B2'ye B3
  tesliminden sonra, ara onay beklemeden dönülür: H1 altyapısı + tam açık 1.024 prova → Sv65 nedensel teşhis ve artı tavanı →
  Ö1 (A/B/C ayrı, tek öldürücü olay adayı, motor v93, replay/fork testleri) → Ö2 (`shared/` altında sürümlü tek kaynak kit seçici,
  v1 korunur, `smart` dokunulmaz, solo şifa katsayıları ilk aşamada sabit) → birleşik aday ve kalibrasyon → R29 seçime dayanıklı
  kalibrasyon → geliştirici kabul koşuları → dondurma → ayrı ortamda bağımsız doğrulama.
- **Ö1:** mevcut A+B diff'i olduğu gibi birleştirilmez. **Ö2:** kontrollü ürün geliştirme izni var; dondurulmuş resmî koşucu ve
  resmî ölçüm tanımı yetkili karar olmadan değişmez. **Ö3:** döngü ortalaması/karma strateji resmî kabul için reddedildi; sekizinci
  adım kuralı, NT=10 ve NI-2(a) korunur.
- **Sv65:** tekdüze +7/+5 resmî kabulde reddedildi; fikstür, H1, bant, tavanlar korunur. Holdout BLOCKED; mevcut taahhüt silinmez.

## 05.12.2026 — Kullanıcı talimatı: B3 çalışma yöntemi ve sanat desteği (REV02 ile birlikte bağlayıcı; çelişkide REV02 esas)
- Eksik özel grafik Fable tarafından ÜRETİLMEZ; mevcut V13/V14 ve onaylı varlıklar kullanılır. 108 ekran mevcut kaynaklarla uygulanır
  ve puanlanır; grafik dışı tasarım/yerleşim/işlev kusurları şimdi giderilir.
- Grafik eksikliği yüzünden hedefe ulaşamayan ekranlar AÇIK bırakılır, erken kabul verilmez. Eksik grafikler tek listede bildirilir
  (ekran + P35 referansı, istenen grafik ve amacı, boyut/oran/şeffaflık, Elentha/Kragmir ayrımı, mevcut görüntü, hedef referans,
  öncelik ve yetersizlik gerekçesi; ortak grafik bir kez). Kullanıcı tek **V15** tamamlayıcı sanat paketi hazırlayacak.
- Yalnız yeni grafiğe bağımlı işler kaldığında B3 ara teslim SHA'sı dondurulur ve REV02 sırasıyla B2'ye geçilir. V15 beklenerek
  durulmaz; V15, B2 tamamlandıktan sonra uygulanır, eksik ekranlar yeniden puanlanır, B2'den etkilenen B3 alanları birlikte doğrulanır.
- 85 asgari, 90+ hedef, P35 benzerliği, gerçek oyun verisi, 511 dosya sınırı korunur.
