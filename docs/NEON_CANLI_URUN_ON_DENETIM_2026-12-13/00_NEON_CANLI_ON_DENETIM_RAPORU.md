# 00 — NEON-CANLI ürün/oynanabilirlik ön denetimi: nihai rapor

- **Tarih:** 13.12.2026
- **Ürün SHA (sabit):** `bd6491aca9c1eabffa1282868ceeeb4df7bd1720`
- **Denetim dalı:** `team-b/neon-canli-urun-on-denetim` (Neon ara SHA `3fbb1f8` üstünden devam)
- **Talimat:** `docs/B_KOORDINASYON/NEON_CANLI_ARA_DEVIR_DEVAM_2026-12-13.md` @ `641b5a3`
- **Nitelik:** Ön denetimdir. **P8 bağımsız nihai kabul değildir; PASS vermez.**

## 1. Hüküm özeti

Ürün sunucu tarafında sağlam: yasal HTTP rotasıyla Sv1→65 ulaşılabiliyor, üst sistemlerin (klan, baskın, Başbuğ, nöbet, yan sistemler) kural/ret kodları tutarlı, eski oturum istekleri 409 ile reddediliyor. Buna karşılık **yeni oyuncu doğal yoldan öğreticiyi bitiremiyor** (P1), ve GPT'nin 16 kimliğinden 11'i canlıda doğrulandı ya da kısmen doğrulandı.

| Önem | Bulgu | Durum |
|---|---|---|
| **P1** | NEON-CANLI-F01 — Öğretici Adım 6 (Kuşan) doğal kilitlenme, 8/8 karakter | YENİ KÖK, korunur |
| P2 | NEON-CANLI-F02 — K11'de öğretici hedefi yok (Adım 3/6/10/11) | YENİ |
| P2 | NEON-CANLI-F04 — Menü/Kısayollar öğesi pencere açıp modalı üstte bırakıyor | YENİ |
| P2 | GPT doğrulananlar: P8U-002, P8U-005, P8U-007, GPT2-002/003/004/005/006/007/008; kısmi P8U-006 | GPT kökleri, alias eşlemesi `02` |
| P3 | NEON-CANLI-F03 — Bran diyaloğunda yanıltıcı balon | YENİ |
| P3 | NEON-CANLI-F05 — TR pazar postasında eşya adı İngilizce | YENİ |
| P3 | NEON-CANLI-F06 — EN "Topuz" → "Bun" | YENİ |
| P3 | NEON-CANLI-F07 — Ansiklopedi'de Karadun "Klan avı yaratığı" | YENİ |
| alias | DEV-F-006 (#gvlock orman altında) — yeniden üretildi; sunucu tarafı güvenli | Antigravity |
| alias | NEON-CANLI-G01 = DEV-F-004 (`onlineOpen` kalıntısı) | Antigravity |

Önem ölçeği, kökler ve kaynak satırları: `02_BULGULAR_VE_ALIAS.md`.

## 2. Kanıt türleri

Her sonuç tek bir türle etiketlidir; türler birbirinin yerine geçmez:
**DOĞAL_CANLI** (gerçek Chromium + gerçek HTTP/PG, kurtarma yok) · **KURTARMALI** (`?tut=0` vb.; doğal FTUE PASS değil) · **FİKSTÜR_CANLI** (ön durum PG/izole saatle, sonra gerçek işlem) · **ENJEKSİYON** (tarayıcı içi gecikme/hata) · **HTTP/PG** · **OTOMATIK_YASAL_ROTA** · **KAYNAK** · **BLOCKED**.

## 3. Ortam ve disiplin

- İzole PostgreSQL 16 `korant_neon_audit`, kullanıcı `korant_audit`; gerçek veritabanına dokunulmadı.
- `/tmp/korant_runtime` = `git archive bd6491a -- oyun-son sunucu test tools`; `sunucu.mjs` değiştirilmeden `betik/clock_server.mjs` sarmalayıcısıyla (izole saat, kayıt frenini sıfırlama) çalıştırıldı.
- Koşucular **sırayla** koşuldu (her biri `TRUNCATE` ile başlar); paralel koşu yok. Kontrol portları loopback.
- `git diff bd6491a -- oyun-son sunucu test tools` boş; yalnız bu klasöre yazıldı.
- Gizli holdout, gerçek ödeme, kamu yayını, gerçek promosyon kodu yok. Grafik/estetik/SSIM, denge/ekonomi tekrarlanmadı.
- Gate 1 (`kanit/01_ilk_kontrol/gate1_rapor.json`) geçerli kaldı, tekrarlanmadı. 334 eski Antigravity görüntüsü yeniden alınmadı.

## 4. Alt raporlar ve ham kanıt

| Belge | İçerik | Ham kanıt |
|---|---|---|
| `DEVIR_ARA_OZETI.md` | Neon'un ara devri (özgün) | `kanit/01_ilk_kontrol`, `kanit/02_ftue` |
| `02_BULGULAR_VE_ALIAS.md` | Tüm bulgular, kökler, alias eşlemesi | — |
| `03_UZMANLIK_DIL_VIEWPORT.md` | 8 uzmanlık, TR/EN × 2 halk × 3 profil | `kanit/02b2_uzmanlik_dil` |
| `04_GPT_16_BULGU_CANLI.md` | GPT 16 kimlik canlı | `kanit/04_gpt16` |
| `04_ISLEM_213_VE_OPUS_14_GUNCEL.csv` | 213 işlem / Opus 14 | `kanit/05_islem_213` |
| `05_KOSULLU_ROTALAR_VE_GVLOCK.md` | Koşullu rotalar, #gvlock | `kanit/03_kosullu` |
| `05_OGRETICI_114_ESLEME.csv` | 114 öğretici durumu | `kanit/02_ftue_devam` |
| `06_ILERLEYIS_UST_KAPSAM_ANTIGRAVITY_AISTUDIO.md` | 213/Opus özeti, Sv1→65, üst kapsam, Antigravity G ek, AI Studio | `kanit/06_ilerleyis`, `kanit/07_ust_kapsam`, `kanit/09_antigravity_g_ek`, `kanit/10_ai_studio_canli` |
| `08_FABLE_KABUL_SENARYOLARI.md` | FK-01..22, katkı sınırı | — |
| `09_KAPSAM_MATRISI.csv` | Tüm kapsam satırları ve durumları | — |
| `10_ACIK_VE_BLOCKED.md` | Açık/BLOCKED | — |
| `betik/` | Koşucular (01–10, `clock_server.mjs`) | — |
| `SHA256SUMS.txt` | Klasördeki tüm dosyaların özeti | — |

Koşucu hatalı ara koşular sonuç olarak kullanılmadı, `kanit/*_kosucu_hatali/` altında saklıdır. Neon'un özgün `kanit/02_ftue/` kaydı (`3fbb1f8`) değiştirilmedi.

## 5. Kapsam sonucu (özet; ayrıntı `09_KAPSAM_MATRISI.csv`)

- **FTUE:** 2 halk × 4 sınıf = 8/8 doğal yolda Adım 6'da kilit. Kurtarma sonrası Adım 7–12, Dev Solucan, Nessa, öğretici sonu 8/8 (KURTARMALI). 114 öğretici durumu: 64 DOĞAL_CANLI, 40 DOĞAL_CANLI_FAIL, 10 KURTARMALI.
- **8 uzmanlık:** 8/8 seçim + değişim; ilk değişim bedelsiz ve metinle tutarlı.
- **TR/EN × 2 halk × 880×406 / 667×375 / 412×915:** 12/12 satır, 7/7 ekran, hata 0.
- **GPT 16:** 10 DOĞRULANDI, 1 KISMEN, 3 canlıda üretilemedi, 1 Gate 1 teknik kanıtlı/parite açık, 1 yönetişim; P8U-007-CANCEL alias.
- **213 işlem:** `ACIK` 0; 166 GPT arşivi korundu (canlı yeniden koşulmadı), 9 Neon canlı HTTP/PG, Opus 14'ün 8'i canlı OK + 14/14 Opus4 günlüğüne bağlı, 12 emekli (6 canlı ret), 12 `dev.*` kapsam dışı.
- **Antigravity 21 G:** 12 doğrulandı, 4 kısmi/AÇIK (rGrant ve rVote yalnız HTTP/PG — UI açık; R067 ağ kartı; Hisar savaşı), 2 yalnız kurtarmalı (Dev Solucan, Nessa — doğal yol F01'le bloklu), 1 kapsam dışı (Mini Dizi kapalı), 2 BLOCKED (ödeme, PvP).
- **AI Studio:** ESY-10, PVE-01/02, DIL-06, ETK-01, ESY-01, PVE-04 canlı ölçüldü; 3 yeni P3 dil/etiket bulgusu.
- **İlerleyiş:** OTOMATIK_YASAL_ROTA ile Sv65 (57 simüle gün, 9.102 işlem, `dev.*` ve PG yazımı yok). Tarayıcıda doğal oynanış değildir.

## 6. Katkı sınırı

Bu denetimi yürüten oturum, daha önce REV04 entegrasyonunu (`838032c`, `bd6491a`'nın atası) yazdı. REV04'ün dokunduğu alanlarda (simge/paket katmanı, yaratık/kahraman 2B, VFX, `icons.js`, `sahne.js`, `savas-birim2d.js`, `combat.js` çizim katmanı vb.) bu rapor **bağımsız hüküm vermez**. FTUE dosyaları (`ui-kalicilik.js`, `ui-kahraman.js`, `ui-party.js`) bu oturumca değiştirilmedi; F01/F02 hükmü bağımsızdır. Düzeltmelerin kabulü katkısız denetçiye aittir (`08`).

## 7. Sonraki adım

Fable/Batu düzeltmeleri yeni aday SHA'da `08_FABLE_KABUL_SENARYOLARI.md` FK-01..22 ile, katkısız denetçi tarafından yeniden koşulur. F01 düzeltilmeden doğal FTUE PASS verilemez.
