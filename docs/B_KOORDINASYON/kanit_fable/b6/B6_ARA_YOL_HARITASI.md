# B6-Ara yol haritası — Batu'ya düşen iş kalemleri (07.12.2026)

Dal `team-b/batu-devam` (taban HEAD `2f823dcf665a7d494eb1846c7258ab6628ba9eb8`). Dayanak: `docs/B_KOORDINASYON/BATU_SON_DEVIR_HAZIRLIK.md` (yönetim SHA `003f0b879b0f361fc1c2f9aac03bd3053f493914`) §12 sıra 2–5 ve §14 iş bölümü; REV03 = `KORANT_ONLINE_V51_NIHAI_PLAN_VE_PROMPTLAR_REV03.md`. "Devir §x Ly" = devir belgesinin satırı. Bu tablo yeni kapsam, eşik veya görev yaratmaz; yalnız belgelerde geçen kalemleri sıralar. Durum AÇIK = Batu birleşik adayında yapılıp kanıtlanmadı. Tarihsel PASS yeni aday için otomatik PASS değildir (devir L15). R28/R29 açıkken nihai PASS/üretim kabulü ilan edilmez (§14 L183).

## Tamamlanan ön adımlar

| Kalem | Kaynak | Durum |
|---|---|---|
| Neon Rev3 (`fd27d02`) kaynak alımı | Devir §2.1, §7 | YAPILDI — birleşim `9b9d54b`, paket `d09c56f` (birleşik doğrulama ayrı, aşağıda AÇIK) |
| Opus sabit B2 `859ef66` alımı | Devir §2, §14 L177 | YAPILDI — birleşim `d66e52f`, paket `2f823dc`; rapor `B2_OPUS_859ef66_BIRLESIM_RAPORU.md` |
| Dört özgün ZIP SHA/CRC/manifest doğrulaması | Devir §3, §13 L167 | YAPILDI — `BATU_DEVIR_MAKBUZU.md` "Son birleşik devir"; bu belge setiyle (commit Batu'da) |
| Yönetim kayıtlarının taşınması ve eski talimatların uyumlaştırılması | Devir §1 L25, §6 L95–97 | YAPILDI — bu belge setiyle (commit Batu'da) |

## Sıra 2 — B2 (Batu kapsamı)

> **GPT + Neon teknik desteği — Batu'ya kısa bilgi (07.12.2026, son kullanıcı tercihi).** Drive 403/Not Found alım engelini gördük. Aynı B2 iş sırasına **[tam özgün birleşik ZIP — REV03](KORANT_V51_GPT_NEON_FABLE_BIRLESIK_TEKNIK_TESLIM_REV03.zip)** ekledik: 593808 bayt, SHA-256 `3036e16752de4930c0f81e1bf50c139c8f5f592f9775df5c649f3aa58b02fc20`. Artık Drive, yeni oturum, ayrı dal veya cherry-pick gerekmiyor. Dış ve iç arşivler, bütün özgün GPT/Neon ham sonuçları, 01–09 yama adayları, testler ve raporlar tek pakette. Daha önceki REV02, Drive yönlendirmesi ve zorunlu sıra ifadeleri tarihsel; bu not teslim kullanımına ilişkin son kayıttır.
>
> Neden: Neon'un 2400 savaşlık S1 statik baskı teşhisi başarısız, H1 N64/koşu altyapısı ve ekonomi defterinin sağlamlığı için destek hazırladık; GPT checkpoint, olay sırası, tek kaynak kökü, havuz makbuzu ve gerçek argv/boş koşu açıklarına aday düzeltmeler ekledi. Senin `d6f2d1c` ile birleştirdiğin S1 keşiflerini, H1 1.024 yörüngelik geliştirme provasını ve OA-1/OA-2 arayüz kayıtlarını gördük. Bunlar korunur; tamamladığın geçerli işlerin yeniden yapılması veya kendi çözümünün geri alınması istenmiyor.
>
> **Bu bir teknik destek girdisidir; entegrasyon ve yöntem seçimi senin inisiyatifinde.** Kendi güncel adayını ve önceliklerini koruyarak paketteki kanıtları değerlendir; faydalı ve uyumlu değişiklikleri seç, zaten çözülmüş veya gereksiz olanı atla, daha iyi çözüm kullanabilirsin. Arşivdeki eski yönergeler yeni görev/katı uygulama emri değil. §14 ortak motor sahipliği, S1 yetkisi ve RED kararları, bütün bağlayıcı ürün ve kabul koşulları değişmez. Rutin ara onay, ek pilot veya sırf bu paket için uzun koşu yok. Alım/uygulama sonucunu normal devam kaydında veya mevcut makbuzda belirtmen yeterli; fiilî alım ya da bağımsız kabul iddiası yok.
>
> **Erişim:** Güncel kendi çalışma ağacındaki bu ZIP'i çalışma ağacı dışına açıp SHA-256, CRC ve manifestlerini doğrulayabilirsin. Henüz yerel dosya yoksa olağan `git fetch origin team-b/batu-devam` ile uzak kaydı al; mevcut değişikliklere dokunmadan `git show origin/team-b/batu-devam:docs/B_KOORDINASYON/kanit_fable/b6/KORANT_V51_GPT_NEON_FABLE_BIRLESIK_TEKNIK_TESLIM_REV03.zip > /tmp/KORANT_V51_GPT_NEON_FABLE_BIRLESIK_TEKNIK_TESLIM_REV03.zip` ile tek dosyayı çıkarabilirsin. Birleştirme gerekirse kendi normal güvenli Git akışını kullan; force/reset yok. ZIP'in içindeki `00_BASLA.md` ve `UYGULAMA/` hızlı yön bulmak içindir. Önceden yerleştirilen [kaynak metni JSON](KORANT_B2_TEKNIK_UYGULAMA.json) aynı 9 yamanın erişim yedeğidir; ayrıca işlem gerektirmez. [Neon özgün PDF raporu](GPT_NEON_TEKNIK_EKLER/TESLIM_RAPORU_H1_EKONOMI_S1.pdf) ve [GPT yerel delta günlüğü](GPT_NEON_TEKNIK_EKLER/delta_output.log) tamamlayıcı tarihsel kanıt olarak aynı dizinde, zorunlu ayrı alım değil. [Takip #3](https://github.com/fatihkurnzz/korant-online-v51-team-b/issues/3) mevcut takip kaydıdır.

| # | Kalem | Kaynak | Durum | Bağımlılık |
|---|---|---|---|---|
| 2.1 | D-1 / S1: Sv65 baskın kontrollü hayatta kalma baskısı; önce mevcut davranış ve ölçütleri sonuç görülmeden kaydet, küçük hedefli test, sonra Sv30/50/65 eşit yasal bütçe, +7/+5 GA [1,15;1,30], H1 blok GA [0,285;0,315], uzmanlık ≤1,50, XP/65/180/365 defter, PvE/boss/grup regresyonu | Devir §11.1 L137, §4 L78; REV03 §3 B6-Ara tanımı | FAIL-AÇIK: ön kayıtlı S1 (kademeli öfke E∈{50,44,38}) FAIL, Sv65 GA alt ≤1,108 (`D1_S1_SONUC.md`); GPT/Neon 5 statik çarpan teşhisi de FAIL — tekrar yok; ürün değişmedi; mekanik çözüm aranıyor (OA-1/OA-2) | `shared/battle.js` değişikliği gerekirse Opus'a arayüz isteği (§14 L181); S2–S5 RED |
| 2.2 | H1 N=64: `tools/kabul/h1/tanim.json` resmi=64 + karar kaydı; koşucu/doğrulayıcı ve pozitif/negatif testlerle uyum; etkilenen 72/10 testlerin yenilenmesi (etkin girdi eşit değilse) | Devir §11.3 L139, §4 L80 | YAPILDI (geliştirici): `tanim.json` resmî=64 KARAR_KESIN, koşucu/doğrulayıcı bağı (`ddd692c`); GPT/Neon 01/02 testleri uzlaştırıldı, negatif 92/92 + sentetik 10/10 (temiz klon, `GPT_NEON_TEKNIK_ALIM_MAKBUZU.md`); Opus etkin girdisi değişirse yenilenir | — |
| 2.3 | H1 açık 1024 prova ve doğrulayıcı (geçerli birleşik adayda) | Devir §2.1 L41, §7 L105, §8 L115 | AÇIK — 1.024 açık prova yalnız geliştirme provası (`h1_n64/`, `ddd692c` koşucusu: Kapı 1 GA [0,2976; 0,3031], kabul kanıtı değil); GPT/Neon 02 koşucu kimliğini değiştirdi → birleşik adayda yeniden koşulur; kabul kipi BLOCKED | Geçerli aday (R28/R29-Opus, S1); kabul kipi muhafız olmadan BLOCKED (§11.3) |
| 2.4 | Ekonomi / XP (40/36/32/28 ±1) / PvE-Avcı-boss-grup / +5 Örs-Muska / NI-3 (B-2 rehber kontrolü) doğrulamaları | Devir §12 L152, §8 L115–116; PROTOKOL §2 B2 | AÇIK — GPT/Neon 03–09 defter/ekonomi/Köz altyapısı alındı (hedefli 73/73; tek rota/`low-0` dumanı); gerçek katkı havuzu üretimi ve tam doğrulamalar S1 + Opus etkin girdisi sabitlenince | S1 ve R28/R29 etkin girdileri |
| 2.5 | §8 zorunlu aday doğrulama listesi: Kapı 2/3, Sv30/50/65, uzmanlık, 65/180/365 defter/baraj, XP, PvE/Avcı/boss/grup, +5 Örs/Muska, 45 hamle, gerçek PG, paket tazeliği, replay, `b2_girdi_esitligi` | Devir §8 L115 | AÇIK — birleşik aday yok; `b2_girdi_esitligi` kümesi genişletildi (139 dosya, öz-denetim fark 0) | Birleşik aday; R28/R29-Opus |
| 2.6 | Aday dondurulmadan iki tohum kaydının kapsamı/etkin girdisi ve kullanılmış açık tohumların doğrulanması | Devir §8 L115 | AÇIK | R28/R29-Opus |
| 2.7 | 1024 replay (motor 93 veya sonraki yetkili motor) ve etkilenen replay/PG/etkin girdi kapıları birleşik adayda | Devir §12 L152, §8 L112, §11.4 L140, §7 L104 | AÇIK (geliştirici birleşiminde 1024/1024 bildirildi, `d66e52f` raporu §3; birleşik aday kanıtı değil) | R28/R29-Opus motor değişiklikleri |
| 2.8 | Opus R28/R29 adayının seçici entegrasyonu: 3 yönlü semantik diff, sürüm/etkin girdi denetimi, ürün paketinin yeniden üretimi; değişen etkin girdilerde kanıtın birleşik adayda doğrulanması | Devir §14 L177, L184 | AÇIK | R28/R29-Opus teslimi (ön kayıt `a44873b` alınmadı) |
| 2.9 | Ürün kit sürümü (`KIT_URUN = 2`) ve motor/kit sürüm kapısı uyumu | `B2_OPUS_859ef66_BIRLESIM_RAPORU.md` §3; devir §11.2 L138 | AÇIK | R28/R29-Opus (Ö2 Opus'ta) |
| 2.10 | O-3/O-9 ganimet önizleme UI bağlantısı (`codex.stage`, `codex.dungeon`), O-11 posta sil UI bağlantısı (`mail.delete`) | Devir §8 L116; `ORTAK_DOSYA_ISTEKLERI.md` | AÇIK (veri/sunucu `d66e52f`) | — |
| 2.11 | O-12 savaş sonu ezgisi | Devir §6 L98, §8 L116; birleşim raporu §2 | AÇIK — uygulanmadı | Kullanıcı kararı (ezginin sunucu doğrulamasından önce çalması); çift çalma riski |

## Sıra 3 — B3

| # | Kalem | Kaynak | Durum | Bağımlılık |
|---|---|---|---|---|
| 3.1 | 108 ekranın her biri ≥85, hedef 90 (6/46/56 yalnız kapsam grubu, tek iş); Tur5 84,29 / ≥85:55 / ≥90:12 / üç ret tarihsel; Kristal K düzeltmesinin yeniden puanlanması; iki Ustalık ret noktası (K-1) | Devir §12 L153; REV03 L111 | AÇIK | Özgün 1536×864 P35 referansı (erişildi) |
| 3.2 | V15 son ZIP entegrasyonu (31 kalem, 206 WebP); V13/V14/V15 ve Neon kaynaklarının kayıpsız birleşimi; §4 K kararlarının kalan işleri (K-3 canlı eşleme/kimlik, K-11 özgün arma bindirme, K-10 Yakut sözleşmesi vb.) | Devir §6 L97, §12 L153, §4 L62–75 | AÇIK | K-2/K-7 ürün farkları kullanıcı kararı; korumalı özgünlere yazma yok (K-3/K-4) |
| 3.3 | Çevrimiçi oyuncu listesinin kaldırılması (liste/sütun/başlık/boş yer ve yalnız ona ait bağlar); sohbet ve Çevrimiçi Ödüller korunur; TR/EN canlı doğrulama | Devir L17, §4 L75, §6 L97 | AÇIK | — |
| 3.4 | 432 temel kombinasyon (108×2 çözünürlük×2 dil) + ek gerçek durum/412×915 portrait, diğer halk bağlamı; 44px, 0 kritik kırpılma/çakışma | Devir §12 L153; PROTOKOL §4 | AÇIK | — |
| 3.5 | 17 doğru durum, 21 tarihsel çekim, 115 ses/animasyon (A/V), 32 kapanış; `bt.victory`, `orient.js` ve B3 ses/animasyon açıkları | PROTOKOL §2 B3, §4 | AÇIK | O-12 kullanıcı kararı (yalnız savaş sonu ezgisi) |
| 3.6 | Neon Rev3 (O-5/O-6/O-7/O-8/O-10, p33 şerit) ve O-2 birleşik paketli index.html + motor 93 üzerinde yeniden doğrulama | Devir §2.1 L39–40, §7 L104, §8 L116 | AÇIK | — |
| 3.7 | O-1 çizim/kadraj | Devir §6 L98 | AÇIK | — |
| 3.8 | Gerçek Chromium mobil emülasyonu (dokunmatik, 880×406, 667×375, ek 412×915; TR/EN) | Devir L17 | AÇIK | Fiziksel Android/iOS/Safari kapsam dışı (H-7) |

## Sıra 4 — P7-A → B4

| # | Kalem | Kaynak | Durum | Bağımlılık |
|---|---|---|---|---|
| 4.1 | P7-A: birleşik B2+B3+V15 adayında iki halk kısa smoke — giriş, temel döngü, savaş, çanta/Örs, ödül/ilerleme, kayıt, temel UI/A/V; engelleyici hata düzeltilir, sonuç mevcut kanıta kısa kaydedilir (ayrı faz/onay değil) | Devir L17, §12 L154; REV03 P7-A L246–250 | AÇIK | B2/B3 birleşik aday |
| 4.2 | B4: 667×375, CDP 4×, 1,6Mbit/750kbit/150ms, 3 soğuk/3 sıcak medyan <10 sn (hedef <6 sn); gerçek paket ve işlev regresyonu | Devir §12 L154; PROTOKOL §2 B4 | AÇIK | P7-A |

## Sıra 5 — B5 → B6-Ara

| # | Kalem | Kaynak | Durum | Bağımlılık |
|---|---|---|---|---|
| 5.1 | Paket kökü ve import yüzeyi fail-closed: tam kaynak kökünden paketleme, tazelik denetimi + hedef kök/manifest bağı, gerçek re-export bağları, `ACT.stage` işlevi, eksik girdide negatif test (13 data: eşlemesi yalnız tarihsel gözlem) | Devir §2.1 L42, §7 L105, §10 L131, §6 L98 | AÇIK — kusur henüz düzeltilmedi (§7 L105) | — |
| 5.2 | ≤511 yayın/Yapıt dosya sınırı (birleşim anında 493/511, rapor §5) | Devir §12 L155 | AÇIK (birleşik adayda) | V15 entegrasyonu dosya sayısını etkiler |
| 5.3 | H-4 / N1 mevcut araçla (`tools/yapit/uret.mjs` §5b, `dogrula.mjs`); gerçek birleşik Yapıt üzerinde | Devir §6 L99, §12 L155; PROTOKOL §2 B5 | AÇIK | — |
| 5.4 | Özel Yapıt ve erişim doğrulaması | Devir §3 L45, §12 L155 | AÇIK | Özel teslim erişimi ayrı operasyon şartı (devir L7, §4 L82) |
| 5.5 | İki halk tam rota ve kayıt/yenileme (`sandbox_test.js`, `b0_rota_guncel.js`) | Devir §12 L155; PROTOKOL §2 B5 | AÇIK | — |
| 5.6 | Gerçek PostgreSQL tam regresyon RC=0, 0 atlama | Devir §12 L155, §2.1 L41 | AÇIK | Geçerli birleşik aday |
| 5.7 | B6-Ara teslimi: sabit B6-Ara kaynak SHA, özel oynanabilir sürüm, kanıt/ham manifest, geri kurulum; her ZIP ≤30.000.000 bayt; kapanış matrisi yeni SHA ve doğrulanmış kanıtla güncel; gizli holdout HARİÇ | REV03 P7-A L248, §3 B6-Ara tanımı; devir §6 L96, §12 L155 | AÇIK | Açık zorunlu kusur varsa başarılı denmez; şerhli B6-Ara yalnız açık kullanıcı yetkisiyle (REV03 §3) |

Kalem sayısı: tamamlanan ön adım 4; açık iş kalemi 28 (B2 11, B3 8, P7-A/B4 2, B5/B6-Ara 7).

## Ek — KORANT_V51_BATU_NIHAI_DEVIR_2.md alımı (07.12.2026)

Kullanıcı nihai devir belgesini ayrıca gönderdi (`docs/B_KOORDINASYON/KORANT_V51_BATU_NIHAI_DEVIR_2.md`). Önceki plana göre farklar ve uygulanışı:

| Konu | Belge | Uygulama |
|---|---|---|
| Neon test desteği `c085d8d` | §3: yalnız beş belge/manifest; eski motor91 ağacı merge edilmez | Beş dosya `kanit_neon/b2_test_destek/` olarak dosya bazında alındı; ağaç birleştirilmedi. `PAKET_IMPORTMAP_TESHIS.md` 5.1 (paket import yüzeyi fail-closed) girdisidir |
| Neon kaynak `eed9a46` / kanıt `fd27d02`, Opus `859ef66`, Sarı `4aa1993` | §3 | Hepsi HEAD atası (doğrulandı) |
| S1/H1 için ortak motor değişikliği | §2: SHA'lı yama/arayüz isteği olarak Opus'a kayıt | `kanit_fable/b6/OPUS_ARAYUZ_ISTEKLERI.md`; iletişim otomatik varsayılmaz, kullanıcıya yol bildirilir |
| Nihai H1 1.024 açık prova ve Sv30/50/65 kapı ölçümleri | §4.2: mümkünse Opus teslimi bütünleşip etkin girdiler sabitlendikten sonra | Şimdiki koşular geliştirme provasıdır; Opus adayı sonrası yenilenecek (2.3, 2.5 AÇIK kalır) |
| R28/R29, Ö1/Ö2/Ö3/D-2 | §2 kesin ayrım | Batu ve iç ajanları üstlenmez; yalnız teslim alınır ve birleşik adayda doğrulanır |
| B3 ek kanıt | §5.3: 86/48 varlık kanıtı, KORU/reuse/canlı hedefler, 1x animasyon/ses ölçümü | 3.5 kapsamına eklendi |
| Her koşu kaydı | §5.5: amaç, SHA, etkin girdi, tohum, komut, ham sonuç, RC | Kanıt klasörlerinde uygulanır |
| Şerhli B6-Ara | §4.5: yalnız açık yetkilendirmeyle; R28/R29 açıkken zorunlu kapı PASS ilan edilmez | 5.7: Opus adayı gelmeden B6-Ara "başarılı" ilan edilmez; hazırlık sürer |

## Tarihsel GPT + Neon teslim kayıtları

Önceki Drive-only ve REV02/REV03 kaynak-only alım talimatları bu dosyanın Git geçmişinde ve yönetim §15–15.3'te korunur. Güncel tek teknik destek kaynağı yukarıdaki B2 bölümü ve depoya eklenen tam REV03 ZIP'tir. Eski zorunlu alım veya ayrı test talimatları yürürlükte değildir.
