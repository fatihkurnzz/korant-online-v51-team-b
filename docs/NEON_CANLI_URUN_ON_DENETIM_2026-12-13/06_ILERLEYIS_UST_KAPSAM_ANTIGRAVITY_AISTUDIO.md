# 06 — İlerleyiş, üst kapsam, Antigravity G ek ve AI Studio canlı maddeleri

Ürün SHA: `bd6491aca9c1eabffa1282868ceeeb4df7bd1720`. Koşucular sırayla, izole PG (`korant_neon_audit`) ve değiştirilmemiş `sunucu.mjs` ile koşuldu; her koşu `TRUNCATE` ile başlar.

## A. 213 işlem / Opus 14 (koşucu `05`)

- Çıktı: `04_ISLEM_213_VE_OPUS_14_GUNCEL.csv`, ham: `kanit/05_islem_213/ek_islem_kanit.jsonl`, özet `islem_213_ozet.json`.
- GPT matrisindeki dağılım: 103 `KOSUCU_VE_SENARYO_GUNLUGU`, 84 `ISLEM_ADI_HAM_GUNLUKTE`, 11 `OPUS_RAPOR_VE_KANIT_REFERANSI` (Opus dış), 12 `GELISTIRICI_KAPSAM_DISI` (`dev.*`), 3 `F01_KALDIRMA_GOC_BEKLIYOR` (+9 satır `KALDIRILMIS_RET` notlu; toplam 12 emekli işlem).
- Güncel durum: 166 `GPT_ARSIV_KANITI_KORUNDU` (GPT arşivi kanıtı; bu denetimde canlı yeniden koşulmadı), 9 `NEON_CANLI_HTTP_PG`, 8 `OPUS4_COZULDU_VE_NEON_HTTP_PG_OK`, 5 `OPUS4_COZULDU` (yalnız Opus4 kurtarılmış günlük + SHA), 1 `OPUS4_COZULDU_NEON_HTTP(200:no-room)` (`coop.view`), 6 `KALDIRILMIS_RET_DOGRULANDI`, 6 `F01_KALDIRILMIS`, 12 `KAPSAM_DISI_DEV`. `ACIK` 0.
- Opus 14: 14/14 Opus4 kurtarılmış günlüğe SHA ile bağlandı. Canlı HTTP/PG OK: `battle.act`, `battle.abandon`, `hisar.view`, `mail.nation`, `nobet.view/join/sync/leave`. Canlı ölçülmeyen: `coop.act/done/join/leave`, `nobet.claim` (iki istemcili nöbet oturumu gerektirir) → yalnız Opus4 kanıtı, katkı şerhiyle.
- Fikstür notu: `mail.nation` için Başbuğ, ürünün `realm` şemasıyla (güncel `weekKey`) PG'de kuruldu; nöbet için hesap Sv50 yapıldı (Kristal Nöbeti Sv46'da açılır). Bunlar FİKSTÜR'dür.
- **05 tüm işlemler için canlı tarayıcı kanıtı değildir.**

## B. Yasal ilerleyiş Sv1→65 (koşucu `06`)

- Etiket: **OTOMATIK_YASAL_ROTA** (HTTP/PG). Ham: `kanit/06_ilerleyis/ilerleyis_ozet.json`, `snapshot_lv{5..65}.json`, `snapshot_final.json`, `kanit/06_kosu.log`.
- Sonuç: **Sv65'e ulaşıldı**; 57 simüle gün, 9.102 yasal işlem, 97 aşama, duvar saati 48 sn. `dev.*` çağrısı ve PG yazımı yok; `guard` açık, bot yok.
- Sınırlar: öğretici `tut.skip` API'siyle atlandı (doğal FTUE değil); savaşlar istemci `Battle.autoChoice` ile sunucuya oynandı (kör kip, sunucu doğrulamalı); 30 günlük oturum simüle saatte dolduğu için 1 yasal yeniden giriş yapıldı. Bu bir denge/ekonomi ölçümü değildir; yalnız ulaşılabilirlik kanıtıdır.
- Koşucu düzeltmesi: oturum süresi dolunca yasal `/api/auth/login` ile yeniden giriş (önceden sonsuz gün ilerletme riski).

## C. Üst kapsam (koşucu `07`)

Ham: `kanit/07_ust_kapsam/ust_kapsam.json`, `progressed_hud_ui.jpg`, `kanit/07_kosu.log`. Tüm modüller FİKSTÜR_CANLI (hesap seviyesi/saat PG ya da izole saat ile; işlemler gerçek HTTP).

| Modül | Sonuç |
|---|---|
| Klan karargâhı | Bağış 2×OK, 40k üstü `daily-limit`; klan görevi, dükkân, Talim yükseltme OK; ikinci yükseltme `hq-busy`; 11 dk sonra Talim 1. |
| Klan avı | Kademe değişimi av başladıktan sonra `hunt-started` (ürün kuralı); Tepegöz savaşı bitti, hasar 5683; tekrar `locked`. |
| Dünya Baskını (AIS-PVE-04) | Hafta içi `closed`; cumartesi savaş bitti (Karadun, yalnız hasar), havuz arttı; Ansiklopedi Karadun `k=0` (yalnız hasar öldürme sayılmıyor). |
| Başbuğ / ulufe / ferman | Aday + oy + hafta dönümü → Başbuğ; `self-grant`, `bad-amount`, `grant-cap`, geçerli ulufe, `grant-wait`, `recipient-wait`, 25 sa sonra `recipient-cap`; alıcı postasında 3 sunucu üretimli ulufe postası (+ hoş geldin postası); ferman OK, ikinci `decree-wait`. **Tarayıcı UI (rVote/rGrant formları) ölçülmedi → AÇIK.** |
| Kristal Nöbeti | Kayıt evresi, `weekMax=1`, katılım ücreti 100.000 akçe düştü, katılımda aşama `nobet` ile kilitli, çıkışta ücret iade edilmedi, çıkıştan sonra aşama savaşı açıldı ve bitti. |
| Yan sistemler | Çark (bedava OK, tekrar `free-used`, reklam `ads-off`), koleksiyon, maden yükseltme/topla/takas, çevrimiçi ödül, takvim 7/28 gün ve tekrar retleri, boss takası, Ahır, Han, balık (at/çek/sat/olta) OK. Başarım bildirimleri 2. `title.set` başarı yolu ölçülmedi (fikstürde kazanılmış unvan yok → AÇIK). |
| Promosyon kodu | Yalnız red yolu: geçersiz ve kısa kod `bad-code`. Başarı/tekrar/ikinci karakter **BLOCKED** (yetkili izole test kodu yok; gerçek kod çözülmedi/kullanılmadı). |
| Sv65 UI | 06'nın Sv65 durumu yeni bir hesaba PG ile kopyalandı (FİKSTÜR); Chromium'da HUD Sv65, Karakter/Kapı/Görevler açıldı; konsol/sayfa/HTTP hatası 0. |

Koşucu düzeltmesi: izole saat sabitken savaş bitişinden önce saat savaş süresi kadar ilerletiliyor (ilk koşuda `battle-too-fast` retleri koşucu kaynaklıydı); ham yanıt alanları eklendi.

## D. Antigravity G ek (koşucu `09`)

Ham: `kanit/09_antigravity_g_ek/antigravity_g_ek.json` ve ekranlar.

| G | Sonuç | Etiket |
|---|---|---|
| B01-klMember | İki üyeli klanda Üyeler → Yönet modalı: Yardımcı yap, Kıdemli yap, Klandan çıkar, Reisliği devret. İşlem uygulanmadı (yalnız açılış). | FİKSTÜR_CANLI (klan HTTP ile kuruldu) |
| B01-havKos | Kapı → 1-4 VS ekranında "Hızlı Av 6 Uygun ✓"; gerçek tıklama → sonuç modalı (Zafer, +%2,5 XP, +367 akçe, eşya); PG xp 0→299, akçe +367, enerji 120→114. | FİKSTÜR_CANLI |
| G-Y01_02 | `localStorage` kota hatası enjekte edilince "Kayıt yazılamadı: cihazda yer kalmadı…" uyarısı görünüyor; sayfa hatası 0. | ENJEKSİYON (yerel kip) |
| DEV-F-006 sunucu | Eski oturumun isteği 409; PG `tut` değişmedi; ekran ortası orman katmanında (görsel kusur sürüyor). | DOĞAL_CANLI iki istemci + HTTP/PG |

## E. AI Studio canlı maddeleri (koşucu `10`)

Ham: `kanit/10_ai_studio_canli/ai_studio_canli.json` ve ekranlar.

| Madde | Sonuç | Etiket |
|---|---|---|
| AIS-ESY-10 pazar postası | Hesap yaşı kapısı `too-new` (ilk deneme); +4 gün sonra satış (fiyat bandı alt sınırı 120) ve alış OK; satıcıya sunucu üretimli "Satıldı" postası (115 akçe) geldi; TR/EN arayüzde okundu. **TR'de eşya adı İngilizce → NEON-CANLI-F05.** | FİKSTÜR_CANLI + HTTP/PG + MEŞRU TEST SAATİ |
| AIS-PVE-01/02 + AIS-DIL-06 | Ansiklopedi → Canavarlar TR/EN DOM: 4 bölge, 144 yaratık, bosslar listede. **Karadun "Klan avı yaratığı" → NEON-CANLI-F07.** Boss ayrıntı kartı açılmadı (AÇIK). | DOĞAL_CANLI (hesap fikstür) |
| AIS-ETK-01 | Rehber → Zindanlar ve Etkinlikler: "Gök Yarığı 35 · Yalnızca cumartesi ve pazar; günde 3 hak" (EN "3 entries a day"); `shared/rules.js:9` `rift.daily: 3` ile tutarlı. | DOĞAL_CANLI + KAYNAK |
| AIS-ESY-01 | Ansiklopedi → Eşyalar TR/EN: 1.247 kayıt; **EN "Topuz" → "Bun" → NEON-CANLI-F06.** | DOĞAL_CANLI |
| AIS-PVE-04 Tepegöz | 07'de HTTP ile kapsandı (klan avı Tepegöz savaşı); burada tekrarlanmadı. | — |

Koşucu düzeltmeleri: ürünün fiyat bandına uygun satış fiyatı; posta listesi alan adı (`mail`); Kısayollar modalının kaydedilip kapatılması (F04); Canavarlar sekmesine geçiş.
