# OPUS4 — Çapraz kanıt ve çelişki denetimi

13.12.2026 · Ön denetim; P8 kabulü değildir. Ürün kodu değiştirilmedi. Gizli holdout girdisine, tohuma, taahhüt içeriğine, özel loga ve resmi koşucuya erişilmedi. Grafik denetimi yapılmadı.

## 0. Sabitlenen başlar (başlangıçta `git fetch`)

| Dal | SHA |
|---|---|
| Ürün `team-b/batu-devam` | `bd6491aca9c1eabffa1282868ceeeb4df7bd1720` |
| Koordinasyon `team-b/integration` | `6652f099d761c8912e4c562fb84f09746db99c47` (görev belgesi 5243d9a, GPT TUR09–12 deltası dahil) |
| GPT ürün `team-b/gpt-urun-on-denetimi-2` | `75d463efb547700b261589e448c7b88058889800` |
| Neon-1 `team-b/neon-mekanik-on-denetim` | `3e051cc29f77717eaf3e0a08d7fc17dfcb10faf7` |
| Neon2 özgün ZIP (Drive) | 496.983 bayt, sha256 `2d0f677d…3579`, 16/16 manifest |
| Grok GK2 tamamlayıcı ZIP (Drive) | 17.044 bayt, sha256 `55ae3313…f2bc9` |
| Opus önceki teslim | `a7c47dbd` (OPUS3) |

Yüksek ayarlı Neon teslimi henüz yok; var sayılmadı.

## 1. Teslim dosyaları

| Dosya | İçerik |
|---|---|
| `CELISKI_SICILI.csv` | 33 kayıt (X01–X33): tür, kayıtlar, kaynak dosya/satır/SHA, ham kanıt, üstün hüküm, gerekçe, kalan kanıt, birincil sahip, F kümesi, durum |
| `OZ_GOREV_KAYNAK_DELTA.csv` | 106 takip kaydının özgün tanım araştırması, 12 satır |
| `KABUL_MATRISI_DELTA.csv` | P7–P10 ve korunan kurallar için 20 kapı satırı |
| `KATKI_MATRISI.csv` | 26 dosya: yaşayan satırlarda Opus payı ve Opus PASS'lerinin bağımsızlığı |
| `betik/` | `oz106_ara.sh`, `katki_opus.sh`, `blame_opus.sh`, `sicil_uret.py`, `katki_matrisi.py` (salt okunur) |
| `kanit/` | `oz106_ara.log`, `katki_opus.log`, `blame_opus.csv`, `blame_ek.csv`, `cap70_100_karar_izi.log`, `ucuz_dogrulama.log`, `gitignore_kurtarma.log` |

## 2. Öz-düzeltme: kanıt açığı (X16) — DÜZELTİLDİ

GPT TUR09/10 "Nöbet ham logları GitHub 404" dedi. **Doğru.**

- **Neden:** depo `.gitignore:4` `*.log` kuralı. Opus'un `*.log` ham kanıtları 12–13.12 boyunca sessizce commit dışında kaldı.
- **Etkilenen dizinler:** nobet, opus2, opus3, ek_kapsam, ekonomi, odul, kayit, klan_fren, meydan, istemci, pg_bellek, regresyon, uzun, opus_cekirdek.
- **Düzeltme:** `2f844583` ile 243 dosya (3,1 MB) `git add -f` ile eklendi.
- **Doğrulama:**
  - `KANIT_MANIFESTI_2026-12-13.txt` içinde olup Git'te olmayan 34 kaydın yerel karması **34/34 eşleşti**, fark 0. Loglar manifestten sonra değişmedi.
  - Sır/kişisel veri taraması temiz.
- Ayrıntı: `kanit/gitignore_kurtarma.log`.
- **Sonuç:** Önceki raporlardaki atıflar artık Git'te çözülüyor. GPT'nin TUR10 Opus eşlemesi (`02_OPUS_14_ESLEME.csv`) bu commit'ten sonra yeniden okunmalı.

## 3. Görev 1 — çapraz sicil (özet; tamamı CSV'de)

**Çözülen çelişkiler**

- **X06 — NEON:ETK-02, iade kısmı yanlış FAIL.** "100.000 Akçe iadesiz" oyuncuya gösterilen sözleşmeye uygun: `ui-nobet.js:64` "Kaydı bırakırsan ücret geri verilmez". Yeniden giriş kilidi kısmı = OPUS:NBT-05, aynı kök. İade kuralını değiştirmek kullanıcı kararıdır.
- **X09 — Köz Sv65: fark defterdeki eski değerden kaynaklanıyor.** Ayrıntı §6.
- **X04 — N2-TEST-01 bağımsız olarak teyit edildi.** `referans.mjs` bd6491ac kopyasında `EKSIK shared/minidizi.js video/bolum-*.mp4` basıyor ama RC=0 dönüyor. Çıkış satırları kök içe aktarımdan geliyor, Opus katkısı değil.
- **X07 — Çelişki yok.** NEON:ETK-07 güvenlik 29/30 (PG yok), Opus 30/30 (PG16). Ancak test dosyası %97,2 Opus yazımı (bkz. X17).
- **X12, X29 — Grok 07'de plana aykırı ölçütler:**
  - B4 için "brotli": plan resmi profili istiyor, sıkıştırılmış prova yetmez.
  - P9-D başarısı "holdout_sayilir true": bu alan tek başına başarı değildir (KSU-06).

**Biçim ve beyan hataları (Grok)**

- **X10:** Grok/DeepSeek kendini "bağımsız" yazmış; plan bunları danışman sayıyor, ek bağımsız imza vermiyor.
- **X11:** P9-R satırında 9 alan var; satır kaymış.
- **X15:** SHA256SUMS kendi satırı FAILED, RC=1. Teyit edildi.

**Aynı kök / alias (iş sayısı artmaz)**

- X02 — ETK-01 = P8U-007 (+CANCEL)
- X03 — REG-02 = SAV-10 = N2-TEST-02; KSU-08 aynı aile
- X05 — P8U-001 = DS-20 = GK2 index-only = KSU-02 (+KSU-03)
- X23 — DS-23 = OPUS:EKO-01

**Farklı senaryo, ortak desen (tek düzeltme deseni, ayrı kabul)**

- **X19 — İlk-N kesim:** MYD-04, HSR-01, GPT2-005, GPT2-007.
- **X20 — İşlem/teklif kimliği:** KRT-01/T02, GPT2-006, P8U-007/ETK-01.
- **X21 — Yaptırım:** UZN-03, PST-01, UZN-04.
- **X22 — Nöbet:** NBT-02, SRI-01, NBT-04, NBT-05/ETK-02.
- **X24 — Hisar:** N2-PVE-02 mekanik çarpan; Opus HSR ise pencere/yarış. Ayrı alanlar.
- **X25 — F01 sırası:** anvil.craft kaldırılınca KRT-01'in o ölçümü düşer. Tek p.toz tüketicisi de gider; toz göçü N2-EKO-01 ile çözülmeli.

**Karar gerektirenler (Opus hakem değil)**

- **X08 — POLICY_CAP 70/100:** ayrıntı §6.
- **X13 — P8 aktör tablosu:** plan hâlâ "dört bağımsız aktör (Astra dahil), beş rapor" diyor. Son kullanıcı kararı ise bağımsız grafik kapısını kaldırdı ve Astra'yı geliştirici yaptı. Astra P8'de bağımsız görsel aktör olamaz.
- **X32 — P8 ürün alanının katkısız yürütücüsü adlandırılmamış.** Ayrı GPT oturumu, "aynı model bağımsız kabul vermez" kaydıyla açıldı.

## 4. Görev 2 — 106 kayıt, 71–105 özgün tanım: **BLOCKED**

**Ne arandı (`betik/oz106_ara.sh`, RC 0, `kanit/oz106_ara.log`)**

- GOREV_TAKIP.json'un 21 sürümü (tüm dallar)
- KALDIGIM_YER, CLAUDE_FABLE_DEVIR_PROMPTU, FAZ4–7 raporları
- B6_ARA_DEVIR_SERHLI, BATU_NIHAI_DEVIR_2, REV03/REV04 planları, B_GOREV_MATRISI
- Tüm geçmişte dosya adı taraması ve "Madde 71/81/91/101/105" pickaxe aramaları

**Bulgular**

- Takip `40a059d4`'te 106 **boş** kayıtla açıldı (`ACIK`, kanıt yok). Tanım alanı hiçbir sürümde yok.
- Tanımların kaynağı Git dışındaki `/home/antigravity/KORANT_V51_NEON_ANTIGRAVITY_NIHAI_DEVIR.zip` (12 dosya). Kaynak: `ORTAM_KANIT_00.md` §1.
- Git'te yalnız faz aralıkları var:
  - 1–20 Faz 1
  - 21–38 Faz 2 (yalnız 24–25 bireysel)
  - 41–70 Faz 3
  - 71–80 Faz 4 (`FAZ4_P7A_RAPOR.md:1`, doğrudan teyit)
  - 71–105 toplu olarak "Faz 4–7". 81–90 / 91–100 / 101–105 sınırları hiçbir belgede yazılı değil; Grok'un eşlemesi tahmindi.
- "Madde 81/91/101/105" pickaxe aramaları **0 commit** döndü. Numaralı liste adaylarında en büyük numara 7.
- **Yeni (X31):** 39–40 hiçbir faz aralığında geçmiyor. Kayıtları DEVELOPER_PASS: ses kaldırma ve ACE-Step lisansı. Bu bir eşleme açığıdır, kusur değil.
- **Katkı (X18):** 21–38 ve 41–105 geliştirici kanıtını not alanları "Claude Opus 5.5" yürütücüsüne bağlıyor. Opus bu maddelere bağımsız kabul veremez.

**Sonuç:** Bireysel tanım uydurulmadı. Bağlayıcı kapsam P8 planı §4 ve F01–F07 ile korunur. Çözüm, devir ZIP'inin kullanıcıdan alınmasıdır.

## 5. Görev 3 — P7–P10 ve F01–F07 (`KABUL_MATRISI_DELTA.csv`)

**Durum dağılımı:** 5 UYUMLU, 11 DELTA, 1 KARAR_KAYDI_GEREKLI, 1 BLOCKED_KARAR, 1 BLOCKED, 1 DUZELTILDI.

**Grok 07'de eksik kalanlar**

- P7: gerçek özel Yapıt, temiz checkout = yayın eşleşmesi
- P10: kapanış matrisi, temiz geri kurulum
- R29/KS1: NT40/katman, `independent_holdout_required=true`

**KSU-06 korunur:** açık holdout aracının ürettiği `holdout_sayilir=true` resmi PASS değildir.

**Değişmeyen kurallar:** R28 tek istisnası, +120 eklemeli enerji, Örs göçü, XP 40/36/32/28 ±1 hedef sayıları, ≤511 dosya / ≤30.000.000 bayt, Astra geliştirici QC ve bağımsız grafik kapısının kaldırılması. Hiçbiri değiştirilmedi.

## 6. Görev 4 — Köz/KS1 ve POLICY_CAP (yalnız karar izi; koşu yok)

**Köz Sv65 (X09)**

Karar izi:

| Tarih | Kaynak | Hüküm |
|---|---|---|
| 03.12 | `B2_KOZ_URUN_KARARI_H1.md:35` | Sv30/50/65 GA [1,15;1,30] |
| 08.12, kullanıcı onaylı REV04 | `KORANT_ONLINE_V51_NIHAI_PLAN_VE_KABUL_REV04_SON.md:70`, `B2_KARAR_REV04_KABUL.md:21` | Sv30/50 [1,15;1,30] aynen; Sv65 GA [1,08;1,30] ve nominal ≥1,10 |
| Ürün pini | `test/denge/KS1_KABUL_TANIMI.json` | `gear_ratio_ci95_inclusive.65=[1.08,1.3]`, `sv65_nominal_product_min=1.1` |

- H1 dosyasının başlığı REV04'ün kendisinin yerine geçtiğini yazıyor.
- 13.12 defter F04 satır 46'daki "Köz Sv65 1,15–1,30", 03.12'nin eski değeri. Sonrasında bunu değiştiren bir kullanıcı kararı Git'te yok. Üstün hüküm REV04; N2-KOZ-01'in tespiti doğru.
- **Etkisi:** T2/T3 Sv65 = 1,1007, GA [1,0921;1,1089]. REV04'e göre içeride, eski 1,15'e göre FAIL. Defter satırı düzeltilmeli (koordinatör).

**POLICY_CAP 70/100 (X08) — BLOCKED_KARAR**

İki taraf:

- **Neon:** EKO-01, N2-KOZ-02, N2-TEST-03 (KRITIK) ve N2-XP-01, ürün tavanı `dailyBattleCap=100`'ü XP/H1 politikası olarak bağlayıcı sayıyor. Koordinasyon N2-05 de "POLICY_CAP=100" diyor.
- **Git'teki iz:** `docs/fable/XP_VE_EKONOMI.md:10-30` B1 paketinden "100 farm üst sınırı, 70 farm referans davranışı" ifadesini korunan sabit olarak alıntılıyor. V50 K-07 hedefini "yoğun aktif 70 giriş" referansına bağlıyor ve 100'ü duyarlılık senaryosu sayıyor. `tools/kabul/h1/tanim.json:35` de `politika_tavani=70`.

**Opus neden hakem olamaz:** bu ikincil izin yazarı Opus (XP_VE_EKONOMI.md 5 commit'in 4'ü; tanim.json `14b179dc`). Birincil V50 ve B1 ZIP'leri Git'te yok.

**Öneri:** birincil metin kullanıcıdan alınsın, karar koordinatör/kullanıcıda olsun. CAP=100 sonuçları o zamana kadar "üst sınır senaryosu" olarak ayrı raporlansın. N2-TEST-03'ün KRITIK önemi bu tanım teyidine bağlıdır.

**R29 (X28):** T2 FAIL (Opus, `72eb36e`) ve T3 0 ihlal (Fable, `0705a07`) tarihsel olarak ayrı. İkisi de geliştirici kanıtı, bağımsız değil.

**Ayırt edici koşu:** Gerekmedi; çelişkiler tanımsal. Neon2'nin ham veri uzlaştırması ve yüksek ayarlı mekanik denetimi üstlenilmedi.

## 7. Görev 5 — katkı matrisi (`KATKI_MATRISI.csv`, X17)

**Yöntem (`betik/blame_opus.sh`, `betik/katki_opus.sh`, RC 0)**

- bd6491ac'de yaşayan satırların son değiştiricisi `git blame` ile ölçüldü.
- `Co-Authored-By: Claude Opus` römorklu commit'ler Opus katkısı sayıldı.
- Ürün yollarında römork dağılımı: Opus 159, Fable 144, Sonnet 2 commit.
- Kök içe aktarım commit'leri (`c40cdecb` ve 3 kök daha; ilki 1.271 dosya/203.943 satır) ayrı tutuldu. İlk ölçüm bu kökü katkı saydığı için `nobet.js` %96, `battle.js` %99 gibi yanlış çıkmıştı; düzeltildi.

**Opus PASS'leri bağımsız kabul DEĞİL** (Opus payı ≥%20):

| Dosya | Opus payı | Etkilenen PASS |
|---|---|---|
| `guvenlik.test.mjs` | %97,2 | PG 30/30 |
| `paket_taze.mjs` | %100 | S3 241 modül / REG-01 paket |
| `bekci.mjs` | %83,3 | S1 |
| `kitsecici.js` | %100 | — |
| `katki.js` | %76,1 | — |
| `grup.js` | %54 | — |
| `kule.js` | %40,7 | DS-12 çürütmesi |
| `solo.js` | %40,5 | — |
| `meydan-denge.js` | %36,4 | — |
| `sunucu.mjs` | %23,9 | — |
| `kesif.js` | %23,3 | — |
| `calistir.sh` | %20,3 | — |

- **Kısmi şerh:** `battle.js` %7,0 (JSC/SM/V8 determinizmi), `nobet.js` %4,7 ve `coop.js` %3,3 (NBT oda/ödül PASS'leri).
- Opus'un FAIL bulguları geçerlidir; kendi katkı alanında kusur bulmak bağımsızlık sorunu değildir.
- **Kök sonrası Opus katkısı olmayan dosyalar:** `store-pg.mjs`, `store-file.mjs`, `hisar.js`. Kök öncesi yazarlık bu depoda izlenemiyor (CLAUDE.md eski depoda Opus'u ana geliştirici sayıyor), bu yüzden bunlarda da katkısız teyit öneriliyor.

**F01–F07 kabul senaryosu önerisi**

- **F02/F07:** Yukarıdaki PASS'ler P8/P9-R'de GPT veya Neon tarafından yeniden koşulsun. Güvenlik testine katkısız yeni negatifler eklensin.
- **F03/F04:** Savaş/denge, Köz ve Keşif kabulü Neon'da; R28/R29 muhafızda.
- **F07:** Koşucu ve paket araçlarının doğruluğu GPT tarafından KSU senaryolarıyla doğrulansın.

## 8. Komutlar ve dönüş kodları

| Komut | RC | Kanıt |
|---|---|---|
| `bash opus4/betik/oz106_ara.sh` | 0 | `kanit/oz106_ara.log` |
| `bash opus4/betik/katki_opus.sh` | 0 | `kanit/katki_opus.log` |
| `bash opus4/betik/blame_opus.sh <25 dosya>` | 0 | `kanit/blame_opus.csv` |
| `cd <bd6491ac kopyası> && node test/statik/referans.mjs` | **0** (EKSIK 1 satır var → N2-TEST-01 teyidi) | `kanit/ucuz_dogrulama.log` |
| `sha256sum -c SHA256SUMS.txt` (Grok) | 1 (12 OK, kendi satırı FAILED) | `kanit/ucuz_dogrulama.log` |
| manifest ↔ yerel karma (34 kayıt) | — | 34/34 eşleşti, `kanit/gitignore_kurtarma.log` |
| `python3 -I betik/sicil_uret.py .` | 0 | 3 CSV |
| `python3 -I betik/katki_matrisi.py kanit/blame_opus.csv kanit/blame_ek.csv` | 0 | `KATKI_MATRISI.csv` |

## 9. Çözülemeyen açıklar

1. **71–105 bireysel tanım (BLOCKED):** Git dışı devir ZIP'i gerekli.
2. **POLICY_CAP 70/100 (BLOCKED_KARAR):** birincil V50/B1 metni ve kullanıcı/koordinatör kararı gerekli.
3. **P8 aktör tablosu ve ürün alanının katkısız yürütücüsü (KARAR):** koordinatör kaydı gerekli.
4. **Katkı şerhli PASS'ler:** katkısız yeniden koşu bekliyor.
5. **Kök öncesi yazarlık:** bu depoda ölçülemez.

**Kapsam dışı bırakılanlar:** Ağır denge/ekonomi, canlı ürün, grafik ve yüksek ayarlı Neon mekanik denetimi yapılmadı. Önceki OPUS1–3 koşuları tekrarlanmadı.
