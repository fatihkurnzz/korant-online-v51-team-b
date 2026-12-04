# B3 BAĞIMSIZ ÇEKİRDEK KABUL DENETİMİ — YARIM KALAN OTURUM DEVİR RAPORU

- **Tarih:** 2026-12-04
- **Durum:** **DEVİR / YARIM KALAN** (Bağımsız kabul kararı VERİLMEDİ; yeni test başlatılmadı)
- **Aday Kaynak SHA:** `3092e1cbd12829c1bcfb8f3c4077fbc9c635b2ea`
- **Neon Kanıt SHA (`team-b/b3-dalga1`):** `bc7ed849da75c11cd44b7c2ebd238917b8d7a57b`
- **Codex Devir SHA (`team-b/codex-b3-test`):** `7a9b13a3ff81725f439935faf9e9c883f209a013`
- **GPT Kuyruk / Delta SHA (`team-b/gpt-b3-rapor`):** `a3807d6` / `918a80d`
- **Oyun Kaynağı Değişikliği:** YOK (aday çalışma alanı salt okunur detached HEAD, `git status` temiz)

---

## 1. Tamamlanan Kontroller

### 1.1. Depo, dal ve aday çalışma alanı hazırlığı
- Tüm uzak dallar (`origin/*`) çekildi ve `3092e1c`, `bc7ed84`, `7a9b13a`, `a3807d6`, `918a80d` commit nesnelerinin erişilebilirliği doğrulandı.
- `3092e1c` üzerinde salt okunur detached HEAD çalışma alanı kuruldu (`git status` temiz).
- GPT (`B3_3092E1C_BAGIMSIZ_DELTA_DENETIMI.md`, `B3_CEKIRDEK_BAGIMSIZ_KABUL_KUYRUGU.md`, `B3_CODEX_HAM_KANIT_DELTA_VE_NEON_DEVIR.md`) ve Neon (`B3_DALGA1_TESLIM.md`, `B3_RESUME_CHECKPOINT.md`) belgeleri okundu.

### 1.2. Neon ham arşiv bütünlüğü (`bc7ed84`)
- `docs/B_KOORDINASYON_ROL/neon/b3_dalga1_kanit/SHA256SUMS` içindeki **213/213** dosya `sha256sum --quiet -c` ile `exit=0` doğrulandı.
- `v5_devir_delta/neon_devir_29_ham_kanit.tar.gz` (`16,539,160` bayt) SHA-256: `4e1627f71fdc0ddbac234f065effd87a466ecf3dc92a8a029aef92ab4385d573` — teslim belgesiyle birebir eşleşti.
- `v5_devir_delta/neon_devir_36_ozet.json` SHA-256: `5d1656032a5c2addda3577cf826ed70bee038915f507bf94f408eaee2f1d08f5` — eşleşti.
- `v5_devir_delta/son-hedefli.mjs` SHA-256: `7f81e625cd7fd321bba59e6a68aacccbc7d89be373e8790965609e340db198de` — eşleşti (GPT'nin 2 koşucu SHA doğrulaması tekrarlanmadı).

### 1.3. 29 yeni bağlamın ham `measurement.json` taraması
- Arşiv içindeki 29 bağlamın tamamı (toplam 91 dosya: 29 `measurement.json` + 62 ekran görüntüsü) açılıp tarandı.
- 29/29 bağlamda `failedChecks: []`, `candidate: 3092e1c`, `publication: 2a2dc4c4b54a304d325c39d4000fa3d5686d037d7d8d2e12ca0217c84d236f88`.
- Koşucu dağılımı: 10 bağlam `7f81e625`, 19 bağlam `84b72a5b` (GPT `918a80d` raporuyla tutarlı).
- Örnek 412×915 (`anvil-sancak-412x915-en`, `notice-ocak-412x915-tr`), 880×406 (`anvil-sancak-880x406-en`) ve 667×375 (`bag-sancak-667x375-en`, `win-ocak-667x375-tr`, `loss-ocak-667x375-en`) ham JSON içerikleri incelendi.

### 1.4. Neon 20 savaş/bildirim bağlamının ses zaman çizelgesi analizi
- **11/11 Notice bağlamı (`bt.victory`):** Tümü `exit-with-cue-active` durumunda çıktı; aktif süre 1879–2477 ms, çıkış sonrası aktif listeden düştü (`victory-cue-after-hub: ok=True`).
- **9/9 Win/Loss bağlamı (`bt.victory` / `bt.defeat`) — Önemli bulgu:**
  - `loss-ocak-667x375-en` (`cue@23557`, `exit@26628`, `cueEnd@26966`) ve `loss-sancak-667x375-en` (`cue@25313`, `exit@28445`, `cueEnd@28702`) bağlamlarında `cue_active_at_exit: True`.
  - Kalan **7/9** bağlamda (`loss-ocak-412x915-en`, `loss-ocak-880x406-en`, `loss-sancak-412x915-en`, `loss-sancak-880x406-en`, `win-ocak-667x375-en`, `win-ocak-667x375-tr`, `win-sancak-667x375-en`) **`cue_active_at_exit: False`** — yani sonuç müziği çıkış düğmesine basılmadan önce doğal olarak bitmişti (neden: test akışı çıkıştan önce `repLog` → `repBack` Savaş Dökümü turunu yürüttüğü için sonuç ekranında ~3–4 sn harcanmış). Bu nedenle bu 7 bağlam tek başına erken çıkış durdurma kanıtı sayılmaz.

### 1.5. Bağımsız canlı Zafer (`1-1`) ses erken çıkış probu (3 koşu — TAMAMLANDI)
`ses.cjs` ile `3092e1c` adayı üzerinde Sancak `880×406 TR` gerçek `1-1` zaferinde 3 bağımsız koşu tamamlandı (ham dosyalar: `b3_devir_kanit/ses_probu/`):

| Koşu | Çıkış Beklemesi | `cueFirstMs` (sonuç modalına göre) | `exitBtnMs` | `cueLastActiveMsFromResult` | Toplam Aktif Süre (yaklaşık) | Gözlem |
|---|---|---|---|---|---|---|
| `win_sancak_880x406_tr_exit-1` (doğal bitiş kontrolü) | Çıkış yok (`-1`) | `-573 ms` | `1049 ms` (tap yok) | `2040 ms` | **~2613 ms** | `t=97759` başladı, `t=99885` son aktif, `t=100541` doğal bitiş (`res: True`). |
| `win_sancak_880x406_tr_exit0` (erken çıkış) | `0 ms` | `-586 ms` | `175 ms` | `1831 ms` | **~2417 ms** | `t=110260` anında `res: False` + başkent sahnesi (`mus.v51.m01_elentha_baskent`) ve `bt.victory` hâlâ aktif; `t=110455` (+195 ms) `a: []` — `ui-ses.js:150` `stop('bt.victory', 0.35)` fade-out'u ile uyumlu. |
| `win_sancak_880x406_tr_exit600` | `600 ms` + screenshot | `-565 ms` | `1542 ms` | `1709 ms` | **~2274 ms** | `cueActiveAtExitTap: true`; `cueStoppedMsAfterExitTap: 167 ms`. |

### 1.6. `a739719..3092e1c` kaynak farkı incelemesi
- `git diff a739719 3092e1c -- oyun-son` yalnızca 7 dosya değiştirdi:
  1. `oyun-son/js/i18n.js:218`: `RE_AFFIX` lider simge kümesine `▲▼` eklendi (tek satır).
  2. `oyun-son/img/p35/b3/` altında 6 kayıpsız WebP eklendi (`Elentha_kompakt_baslik_9slice.webp`, `Elentha_liste_satir_9slice.webp`, `Kragmir_kompakt_baslik_9slice.webp`, `Kragmir_liste_satir_9slice.webp`, `Ortak_ilerleme_dolgu_altin_9slice.webp`, `Ortak_ilerleme_ray_9slice.webp`).

### 1.7. 6 özgün P35 referansı ve karşılaştırma levhaları
- `108_EKRAN_TAKIP.csv` içindeki 6 PNG SHA-256 değeri (`ed9c078f...`, `29f9ba01...`, `4c855de3...`, `24df3111...`, `9a4f5417...`, `ba3e88e2...`) GitHub deposundaki 904 görsel dosyada bulunmadı.
- Google Drive proje klasöründeki `KORANT_P35_108_ORIJINAL_1536x864_GEMINI...zip` arşivinden 6 özgün 1536×864 JPG referans çıkarıldı ve `b3_devir_kanit/referans_p35_orijinal/` altına eklendi (`refs_sheet.jpg` temas levhasıyla birlikte).
- Neon `bc7ed84` ham arşivinden 4×2 canlı özet levha (`b3_devir_kanit/neon_canli_levha/neon_live_sheet.jpg`) oluşturuldu ve görsel olarak incelendi.

---

## 2. Başarısız Olan Kontroller (Kök Neden ve Korunan Loglar)

### 2.1. Yenilgi (`1-25`) ses erken çıkış probu (2/2 BAŞARISIZ)
- **Dosyalar:** `b3_devir_kanit/ses_probu/ses.2_loss_exit0.log`, `ses.4_loss_ctrl.log`
- **Hata:** `HATA locator.getAttribute: Timeout 30000ms exceeded. waiting for locator('[data-a="vsAuto"]:visible').first()`
- **Kök neden:** `lib.cjs` içindeki `boot()` sıfırdan yeni karakter oluşturuyor; yeni karakterde `1-25` aşaması kilitli olduğu için `stage 1-25` dokunuşu savaş öncesi paneli (`vsAuto`) açmadı. Ürün hatası değil, test fikstürü eksikliğidir (`1-25` kilidini açan kayıt/fikstür gerekir).

### 2.2. Paralel 4'lü ilk ses probu denemesi (BAŞARISIZ — ardışık koşuyla yer değiştirildi)
- 2 çekirdekli VM'de 4 Chromium örneği eşzamanlı açılınca `locator.tap` 8 sn zaman aşımına düştü (`b3_devir_kanit/ses_probu/fail.png` korundu). Ardından `runses.sh` ile ardışık koşuya geçildi ve Zafer 2/2 geçti, Yenilgi 2/2 yukarıdaki fikstür sebebiyle kaldı.

---

## 3. Yarım Kalan Kontroller

### 3.1. `vis.cjs` 12 bağlam Çanta + Büyük Örs canlı probu (`880×406`, `667×375`, `412×915` × `sancak/ocak` × `tr/en`)
- **Tamamlanan kısmı:** **12/12 Çanta canlı ekran görüntüsü** üretildi ve korundu (`b3_devir_kanit/vis_probu/canta_*.png`).
- **Yarım kalan kısmı:** `vis.cjs` içinde `measure('#win')` fonksiyonundaki `p.evaluate(({ sel, TR }) => ...)` çağrısında `lang` değişkeni parametre olarak geçilmediği için 12/12 koşu Çanta ekran görüntüsünden hemen sonra `ReferenceError: lang is not defined` hatasıyla durdu (`b3_devir_kanit/vis_probu/vis_summary.log`).
- **Eksik kalan çıktılar:**
  - 12 bağlam Çanta DOM JSON (`smallTargets`, `clippedOutOfViewport`, `textClipped`, `leak`, `cantaScroll`)
  - 12 bağlam Büyük Örs canlı ekran görüntüsü (`ors_*.png`) ve DOM JSON

---

## 4. Hiç Başlanmamış Kontroller

1. **7 Codex devir bağlamının `3092e1c` geçerlilik denetimi:**
   - Özellikle `anvil/sancak/667x375/en` ve `anvil/ocak/667x375/en` için `RE_AFFIX` (`▲▼`) değişikliğinin etkisinin ayrıştırılması ve gerekirse 2 hedefli canlı delta doğrulaması.
   - 5 TR devir bağlamında (`notice/bag/win` Sancak, `query` Sancak/Ocak) 6 yeni WebP'nin etki/bağımlılık kontrolü.
2. **GPT `918a80d` açık teknik maddelerinin kapatılması:**
   - `412×915` 90° döndürülmüş `#game` kabında `overflowX`/`overflowY` eksen eşlemesi ve border/padding kırpılma negatif örneği.
   - Terminal savaş kaydı (`battle == null`), gerçek `lastStage` ve gerçek ödül (altın/XP/eşya) delta doğrulaması.
   - Açılış müziğinin (`audio/intro.ogg`) 29 ham `measurement.json` içinde aynı `playerId` ile `kLoad`+`kPlay` yaptığının toplu doğrulanması.
   - Canlı başarım bildirimi, Çanta kaydırması, bağlı (4 düğme) / bağsız (5 düğme) eşya işlemleri ve Örs işlemlerinin nihai teknik kabul matrisinde kapatılması.
3. **6 ekranın bağımsız görsel kabul değerlendirmesi ve rubrik puanlaması:**
   - `P35-009` (Elentha Çanta), `P35-010` (Kragmir Çanta), `P35-019` (Elentha Büyük Örs), `P35-020` (Kragmir Büyük Örs), `P35-089` (Elentha Savaş Sonucu), `P35-090` (Kragmir Savaş Sonucu).
   - Her ekran için 35/20/20/15/10 rubrik cetveli, referans karşılaştırmalı ekran görüntüleri, tespit edilen kusurlar (öncelik + kök neden), ekran bazında `ACCEPT / REJECT / BLOCKED` önerisi ve genel çekirdek kabul önerisi.
