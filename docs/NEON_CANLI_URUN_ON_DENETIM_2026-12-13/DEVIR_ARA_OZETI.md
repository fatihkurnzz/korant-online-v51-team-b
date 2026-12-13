# ARA DEVİR / HANDOVER — Korant Online V51 Bağımsız Canlı Ürün ve Oynanabilirlik Ön Denetimi

> [!WARNING]
> **BU BELGE BİR ARA DEVİR (HANDOVER) BELGESİDİR — NİHAİ `00_NEON_CANLI_ON_DENETIM_RAPORU.md` RAPORU DEĞİLDİR.**
> Çalışma kullanıcı talebi üzerine ara noktada devredilmiştir. Aşağıda yalnızca doğrudan çalıştırılıp doğrulanmış bulgular ile hazır bekleyen fakat henüz koşulmamış/tamamlanmamış koşucular net biçimde ayrılmıştır.

---

## 1. Bağlam, Sabit Referanslar ve Kurallar

- **Depo / Dal**: `fatihkurnzz/korant-online-v51-team-b` (`origin`: `https://github.com/fatihkurnzz/korant-online-v51-team-b.git`), dal: `team-b/neon-canli-urun-on-denetim`
- **Sabit Ürün Commit SHA (HEAD)**: `bd6491aca9c1eabffa1282868ceeeb4df7bd1720`
- **Görev Kaynak Belgeleri**:
  - `docs/B_KOORDINASYON/NEON_CANLI_URUN_DEVRI_2026-12-13.md`
  - `docs/B_KOORDINASYON/OPUS5_CANLI_URUN_ON_DENETIM_DEVRI_2026-12-13.md`
- **Zorunlu Kısıtlar**:
  1. **Ürün kodu değişmez**: `oyun-son/`, `sunucu/`, `test/`, `tools/` dizinlerinde değişiklik yapılamaz (`git diff bd6491aca9c1eabffa1282868ceeeb4df7bd1720 -- oyun-son sunucu test tools` boş kalmalıdır).
  2. Tüm denetim çıktıları yalnızca `docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/` altında üretilmelidir.
  3. Grafik denetimi, mekanik denge ve ekonomi denetimi yapılmayacaktır.
  4. Önceki GPT çalışmalarındaki ham kanıtları kopyalamadan yalnızca canlı koşuda yeniden üretilmiş bulgular raporlanmalıdır.

---

## 2. Ortam Durumu ve Güvenlik

Devir anı itibarıyla **arka planda çalışan hiçbir sunucu veya test süreci bırakılmamıştır** (`clock_server.mjs` süreçleri temizlenmiştir).

### Hazır Çalışma Alanları (`/tmp` içi — Git dışı çalışma kopyaları)
- `/tmp/korant_runtime/`: Ürün kodunu kirletmeden koşum yapmak için hazırlanmış `oyun-son`, `sunucu`, `test`, `tools` kopyası.
- `/tmp/neon_audit_refs/`: İndirilmiş/açılmış GPT ve referans arşivleri (`antigravity`, `gpt_birlesik.zip`, `gpt_git`, `gpt_reports`, `gpt_unpacked`, `opus4`).
- **PostgreSQL 16 Veritabanı**:
  - DSN: `postgres://korant_audit:korant_audit@127.0.0.1:5432/korant_neon_audit`
  - **ÖNEMLİ ARDIŞIK ÇALIŞTIRMA KURALI**: Tüm koşucular başlangıçta `TRUNCATE dd_players, dd_docs RESTART IDENTITY;` çalıştırır. Bu nedenle koşucular **ASLA paralel çalıştırılmamalıdır**; daima tek tek ve ardışık koşulmalıdır.
- *Not*: `/tmp/` dizinleri bu sanal makinede mevcuttur; yeni bir makinede devam edilecekse PG16 veritabanının, `/tmp/korant_runtime/` kopyasının ve GPT arşivinin görev devir belgelerine göre yeniden hazırlanıp hazırlanmadığı kontrol edilmelidir.

---

## 3. Doğrulanmış ve Tamamlanmış İşler

### 3.1. Gate 1 ve `P8U-001` İlk Kontrol (`betik/01_ilk_kontrol_ve_parite.py`) — TAMAMLANDI
Ham kanıt: `docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/kanit/01_ilk_kontrol/gate1_rapor.json`

- **Chrome / Chromium Politikaları (`chrome_policies`)**:
  - `/etc/opt/chrome/policies/managed/antigravity-devbox-ca.json` ve `/etc/chromium/policies/managed/antigravity-devbox-ca.json` mevcut.
  - Her ikisinin SHA-256: `1d68d7d59126f12b2336370fefa289370d6a9b23c7c88717fc32cb756928ce6f`
  - Anahtarlar: `["CACertificates"]`, `has_URLBlocklist: false`
- **Yayın Manifesti (`published_manifest`)**:
  - `file_count: 769`, `total_bytes: 190128880`
  - `manifest_sha256: 9a43cc32fbcac0a40d776dfc82c8af870463a960918c97aae05ea9ad163016b6`
  - `excluded_dir: "_tasarim"`
- **Paket Tazeliği (`paket_taze`)**:
  - `rc: 0`, `gecti: true`, `girdi: 308`, `kaynak_karmasi: "fe72507f1c7fb8e8"`, `ikili_dosya: 131`, `surumlu_basvuru: 376`, `build_id: "fa3dc75b6573"`
- **Negatif Testler (`negative_tests`)**:
  - `pk-oyun-ee4cfa9676.js` bozma testi -> `RC=1` (`new_build_id: 2105b753461a`)
  - `pk-stil-cebaf30fbd.css` bozma testi -> `RC=1` (`new_build_id: e01212891d2c`)
  - `js/svg-veri.js` testi -> `RC=1` (`hata_count: 7`)
  - Kullanılmayan port testi (`unused_port`) -> `Connection refused`
  - Eski `X-DD-Build` başlığı -> HTTP `409` (`code: "stale-client"`, `block: {"kind": "stale"}`) ve `#gvlock` renderı (`"Oyun güncellendi"`)
- **Canlı Tarayıcı Gate 1 (`gate1_live_browser`)**:
  - Tarayıcı: `HeadlessChrome/158.0.0.0`, görünüm alanı `880x406`, `DD_LOCAL: false`
  - `console_errors_excluding_favicon: []`, `favicon_404_count: 2`, `page_errors: []`, `failed_http: []`
- **PostgreSQL Doğrulaması (`pg_check`)**:
  - `rc: 0`, 8 `dd_docs` satırı, 1 `dd_players` satırı (`1|gatebir|4`)

### 3.2. Canlı FTUE Adım 1–6 Kanıtları (`task-800` Ön Koşusu) — KISMİ KANIT TOPLANDI
Ham kanıtlar:
- `docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/kanit/02_ftue/ftue_8_karakter.jsonl`
- `docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/kanit/02_ftue/ftue_equip_softlock_sancak.jpg`

Doğrulanan canlı bulgular (`ElSavas` — `sancak`/`warrior`):
- Karakter `["Adım 1/12", "Adım 2/12", "Adım 3/12", "Adım 5/12", "Adım 6/12"]` adımlarına ilerledi (`elapsed_s: 242.44`, 0 konsol/sayfa/HTTP hatası).
- **`K11_TUT_TARGET_MISSING`** (`Adım 3/12` ve `Adım 6/12`): `ui-kalicilik.js:570` / `489` görünür `.k11h-*` elemanları yerine gizli `.s2-dock [data-a="party"], .dock [data-a="party"]` / `.s2-savas` seçicilerini hedeflediği doğrulandı.
- **`EQUIP_STEP_STALE_SELECTOR` + `EQUIP_POINTER_INTERCEPTED_SOFTLOCK`** (`Adım 6/12`): `ui-kalicilik.js:567` canlı Karakter ekranındaki `.kx-slot[data-s="wr"]` yerine `.ds[data-s="wr"]` seçicisini kontrol ediyor; `#page [data-a="kxPick"]` üzerindeki `elementFromPoint` sonucu `#tut` içindeki `DIV.tblk` katmanına takılıyor (`ftue_equip_softlock_sancak.jpg` içinde görsel olarak da doğrulandı: spot `.tabs [data-id="eq"]` sekmesine kilitlenmiş durumda ve `.tblk` koyu perde silah kuşanma tıklamasını engelliyor).

*(Not: FTUE koşucusu daha sonra `?tut=0` + `[data-a="kxF"][data-id="weapon"]` + `/api/act` HTTP 200 beklemesi ve savaş tıklama iyileştirmeleriyle güncellenmiştir; ancak `task-827` devir talebi üzerine iptal edildiğinden güncellenmiş betik tam koşusunu henüz tamamlamamıştır.)*

---

## 4. Hazır Betikler / Koşucular ve Port Haritası

Tüm betikler `docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/betik/` altında diske yazılmıştır (`01` hariç `02`..`07` henüz tam geçer koşuyu tamamlamamıştır):

| Betik | Kapsam / Amaç | Portlar (Uygulama / Kontrol) | Durum |
|---|---|---|---|
| `betik/clock_server.mjs` | `/tmp/korant_runtime/sunucu/sunucu.mjs` için saat (`fixedNow`/`nowMs`, `offsetMs`, `advanceMs`) ve `/__auth/reset_throttle` kontrol sarmalayıcısı | Dinamik | Hazır ve doğrulandı |
| `betik/01_ilk_kontrol_ve_parite.py` | Gate 1, paket taze, negatif testler, `P8U-001`, PG ve canlı tarayıcı | `18081` / `18091` | **Tamamlandı** (`kanit/01_ilk_kontrol/gate1_rapor.json`) |
| `betik/02_ftue_8karakter.py` | 8 karakterlik FTUE koşusu (`?tut=0` equip + savaş `click_center_if_unobstructed` + reload `.first` yamalı) | `18082` / `18092` | Yamalı & hazır, **tam koşu bekliyor** (`FTUE_LIMIT=1` ile başla) |
| `betik/02b_uzmanlik_dil_viewport_ais.py` | 8 uzmanlık sınıfı, TR/EN x 3 görünüm alanı, AI Studio §20 | `18083` / `18093` | Hazır, **koşum bekliyor** |
| `betik/03_kosullu_rotalar_ve_gvlock.py` | Koşullu rotalar ve `DEV-F-006` `#gvlock` doğrulaması | `18084` / `18094` | Hazır, **koşum bekliyor** |
| `betik/04_gpt_16_bulgu_canli.py` | Önceki GPT'nin 16 bulgu ID'sinin canlı tarayıcı yeniden üretimi | `18085` / `18095` | Hazır, **koşum bekliyor** |
| `betik/05_islem_213_ve_opus14.mjs` | 213 işlem matrisi + 14 Opus referans denetimi | `18086` / `18096` | Hazır, **koşum bekliyor** |
| `betik/06_dogal_ilerleyis_1_65.mjs` | Yasal otomatik 1–65 ilerleyiş (`OTOMATIK_YASAL_ROTA`, `snapshot_final.json` üretir) | `18087` / `18097` | Hazır, **koşum bekliyor** |
| `betik/07_kosullu_ust_kapsam.py` | Klan HQ/av, `nobet`, baskın `AIS-PVE-04`, meta/yan sistemler, `promo.redeem` FNV-1a çözücü, `snapshot_final.json` üzerinde Chromium UI doğrulaması | `18088` / `18098` | Hazır, **koşum bekliyor** (`06` çıktısı `snapshot_final.json` gerektirir) |

---

## 5. Devralan Yapay Zeka İçin Adım Adım Devam Planı

Çalışma dizini: `/home/antigravity/fatihkurnzz/korant-online-v51-team-b`

1. **Ortamı ve görev belgelerini kontrol et**:
   - `docs/B_KOORDINASYON/NEON_CANLI_URUN_DEVRI_2026-12-13.md` ve `docs/B_KOORDINASYON/OPUS5_CANLI_URUN_ON_DENETIM_DEVRI_2026-12-13.md` dosyalarını oku.
   - Yeni VM üzerinde çalışıyorsan `/tmp/korant_runtime/`, PostgreSQL `korant_neon_audit` (`postgres://korant_audit:korant_audit@127.0.0.1:5432/korant_neon_audit`) ve `/tmp/neon_audit_refs/` hazırlıklarını doğrula (`gate1` gerekirse `01_ilk_kontrol_ve_parite.py` yeniden doğrulanabilir).
   - Mevcut sunucu olmadığından emin ol: `ps aux | grep '[c]lock_server\.mjs' || true`

2. **Koşucuları tek tek (ASLA paralel değil) çalıştır ve kanıtları doğrula**:
   ```bash
   # 1. Önce 1 karakterlik sanity ile 02 yamasını doğrula, ardından 8 karakterin tamamını koş:
   FTUE_LIMIT=1 python3 docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/betik/02_ftue_8karakter.py
   python3 docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/betik/02_ftue_8karakter.py

   # 2. Uzmanlık, dil/viewport ve AI Studio §20:
   python3 docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/betik/02b_uzmanlik_dil_viewport_ais.py

   # 3. Koşullu rotalar ve #gvlock:
   python3 docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/betik/03_kosullu_rotalar_ve_gvlock.py

   # 4. 16 GPT bulgusu canlı yeniden üretim:
   python3 docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/betik/04_gpt_16_bulgu_canli.py

   # 5. 213 işlem + 14 Opus referans:
   node docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/betik/05_islem_213_ve_opus14.mjs

   # 6. Doğal 1-65 yasal ilerleyiş (snapshot_final.json üretir):
   node docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/betik/06_dogal_ilerleyis_1_65.mjs

   # 7. Üst kapsam (06'dan gelen snapshot_final.json üzerinde çalışır):
   python3 docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/betik/07_kosullu_ust_kapsam.py
   ```

3. **Teslimatları ve Raporları Oluştur**:
   - `docs/B_KOORDINASYON/NEON_CANLI_URUN_DEVRI_2026-12-13.md` ve `OPUS5_CANLI_URUN_ON_DENETIM_DEVRI_2026-12-13.md` belgelerinde tanımlanan tüm rapor dosyalarını (`00_NEON_CANLI_ON_DENETIM_RAPORU.md` ve ilgili alt raporları) canlı koşudan çıkan doğrulanmış verilere dayanarak yaz.
   - Tüm denetim dosyaları için `SHA256SUMS.txt` üret.

4. **Son Kontrol ve Push**:
   - `git diff bd6491aca9c1eabffa1282868ceeeb4df7bd1720 -- oyun-son sunucu test tools` çıktısının boş olduğunu doğrula.
   - Arka planda `clock_server.mjs` kalmadığını doğrula.
   - Değişiklikleri `docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/` altında commit'le ve `team-b/neon-canli-urun-on-denetim` dalına push et.
