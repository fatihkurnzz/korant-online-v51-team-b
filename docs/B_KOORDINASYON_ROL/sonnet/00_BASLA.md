# 00_BASLA — KORANT ONLINE V51 B3 BAĞIMSIZ ÇEKİRDEK KABUL DENETİMİ (DEVİR)

Bu belge, başka bir platformda **sıfır bağlamla** görevi devralacak bağımsız denetçi model için hazırlanmıştır. Antigravity yerel dosya yollarına hiçbir bağımlılık yoktur; gereken tüm referanslar, test betikleri, ham çıktılar ve hata kayıtları bu dalda (`team-b/sonnet-b3-audit`) yer alır.

> **Önemli sınırlar:**
> - **Oyun geliştiricisi değilsin.** Oyun kaynak kodunu (`oyun-son/`, `sunucu/`, `test/` vb.) değiştirme.
> - Neon, Codex ve Opus dallarına yazma. Yalnızca `team-b/sonnet-b3-audit` dalında `docs/B_KOORDINASYON_ROL/sonnet/` altına yaz.
> - Aday kaynağı her zaman ayrı **salt okunur detached HEAD worktree** içinde (`3092e1c`) çalıştır.
> - Nihai kabul kararı **GPT 6.2**'ye aittir. Sen ekran bazında `ACCEPT / REJECT / BLOCKED` önerisi ve genel çekirdek kabul önerisi üretirsin. Dalga 2 canlı uygulamasına izin verme.
> - B0 ve B1 kapalıdır (yeniden açma). B2'ye ve A ekibine müdahale etme. Fiziksel cihaz testi kapsam dışıdır.
> - Eski 96 akışı baştan çalıştırma; GPT'nin doğruladığı iki Neon koşucu SHA-256 işini tekrarlama.

---

## 1. Yetkili Depo ve Kaynak Commit Kimlikleri

- **Depo:** `https://github.com/fatihkurnzz/korant-online-v51-team-b`
- **Yetkili protokol:** `origin/team-b/integration:docs/B_KOORDINASYON/PROTOKOL.md` (V4.2; kullanıcı yalnızca B3 bağımsız denetiminin ayrı denetim oturumunda yürütülmesine izin vermiştir)
- **Kaynak aday (test edilecek sürüm):** `3092e1cbd12829c1bcfb8f3c4077fbc9c635b2ea`
- **Neon ham kanıt teslimi (`team-b/b3-dalga1`):** `bc7ed849da75c11cd44b7c2ebd238917b8d7a57b`
- **Codex teknik devir (`team-b/codex-b3-test`):** `7a9b13a3ff81725f439935faf9e9c883f209a013`
- **GPT kabul kuyruğu (`team-b/gpt-b3-rapor`):** `a3807d6`
- **GPT son bağımsız delta denetimi (`team-b/gpt-b3-rapor`):** `918a80d`
- **Ortak rubrik ve ekran takip:** `docs/B_KOORDINASYON/RUBRIK.md`, `docs/B_TAKIP/108_EKRAN_TAKIP.csv`

### Okunacak temel repo belgeleri
1. `origin/team-b/gpt-b3-rapor:docs/B_KOORDINASYON_ROL/gpt/B3_3092E1C_BAGIMSIZ_DELTA_DENETIMI.md` (`918a80d`)
2. `origin/team-b/gpt-b3-rapor:docs/B_KOORDINASYON_ROL/gpt/B3_CEKIRDEK_BAGIMSIZ_KABUL_KUYRUGU.md` (`a3807d6`)
3. `origin/team-b/gpt-b3-rapor:docs/B_KOORDINASYON_ROL/gpt/B3_CODEX_HAM_KANIT_DELTA_VE_NEON_DEVIR.md`
4. `origin/team-b/b3-dalga1:docs/B_KOORDINASYON_ROL/neon/B3_DALGA1_TESLIM.md`
5. `docs/B_KOORDINASYON_ROL/sonnet/B3_DEVIR_DURUM_RAPORU.md` (bu dalda — şimdiye kadar tamamlanan ve yarım kalan her şeyin ayrıntılı dökümü)

---

## 2. Değerlendirilecek 6 Ekran ve Kabul Kriterleri

| ID | Halk | Ekran | Bu Daldaki Özgün P35 1536×864 Referansı |
|---|---|---|---|
| `P35-009` | Elentha (`sancak`) | Çanta | `docs/B_KOORDINASYON_ROL/sonnet/b3_devir_kanit/referans_p35_orijinal/Bagimsiz_Canta_Elentha.jpg` |
| `P35-010` | Kragmir (`ocak`) | Çanta | `docs/B_KOORDINASYON_ROL/sonnet/b3_devir_kanit/referans_p35_orijinal/Bagimsiz_Canta_Kragmir.jpg` |
| `P35-019` | Elentha (`sancak`) | Büyük Örs | `docs/B_KOORDINASYON_ROL/sonnet/b3_devir_kanit/referans_p35_orijinal/Buyuk_Ors_Elentha.jpg` |
| `P35-020` | Kragmir (`ocak`) | Büyük Örs | `docs/B_KOORDINASYON_ROL/sonnet/b3_devir_kanit/referans_p35_orijinal/Buyuk_Ors_Kragmir.jpg` |
| `P35-089` | Elentha (`sancak`) | Savaş Sonucu | `docs/B_KOORDINASYON_ROL/sonnet/b3_devir_kanit/referans_p35_orijinal/Savas_Sonucu_Zafer_Elentha.jpg` |
| `P35-090` | Kragmir (`ocak`) | Savaş Sonucu | `docs/B_KOORDINASYON_ROL/sonnet/b3_devir_kanit/referans_p35_orijinal/Savas_Sonucu_Zafer_Kragmir.jpg` |

> **Referans hash notu:** `108_EKRAN_TAKIP.csv` içindeki SHA-256 değerleri eski `.png` dosyalarına aittir ve GitHub deposunda bulunmamaktadır. Yukarıdaki 6 dosya Google Drive klasöründeki `KORANT_P35_108_ORIJINAL_1536x864_GEMINI...zip` arşivinden çıkarılmış özgün 1536×864 P35 görselleridir ve doğrudan bu dala eklenmiştir (SHA-256 değerleri `SHA256SUMS` içindedir).

### Rubrik (100 puan üzerinden)
| Kategori | Azami Puan |
|---|---|
| Yerleşim | 35 |
| Sahne ve kompozisyon | 20 |
| Malzeme ve grafik kalitesi | 20 |
| Tipografi ve okunabilirlik | 15 |
| Halk kimliği | 10 |
| **Toplam** | **100** |

- **Asgari kabul puanı:** Her ekran ayrı ayrı **≥ 90**, hedef **95**. Ortalama ile başarısız ekran gizlenmez.
- **Doğrudan ret nedenleri (puandan bağımsız):** 44×44 px dokunma hedefi ihlali (kapsam içi eylem), kritik çakışma, kırpılma, yanlış oyun durumu, özgün ad / korunan kimlik ihlali.
- **Kapsam:** `880×406`, `667×375`, zorunlu `412×915` mobil bağlamları; `TR` ve `EN`; gerçek zafer, yenilgi ve canlı başarım bildirimi durumları. Mockup görüntüleri canlı kanıt sayılmaz.

---

## 3. Şimdiye Kadar Tamamlananlar (TEKRARLAMA)

Ayrıntılar `B3_DEVIR_DURUM_RAPORU.md` içindedir; özetle:
1. **Neon 213 dosyalık `b3_dalga1_kanit/SHA256SUMS` doğrulaması:** `0` hata ile doğrulandı (`neon_devir_29_ham_kanit.tar.gz` SHA-256 `4e1627f7...` dahil).
2. **29 yeni bağlamın ham `measurement.json` taraması:** 29/29 bağlamda `failedChecks: []`, `candidate: 3092e1c`, `publication: 2a2dc4c4...` doğrulandı.
3. **11 Notice + 9 Win/Loss ses zaman çizelgesi analizi (bc7ed84 ham kanıtı):**
   - 11/11 Notice bağlamında `bt.victory` çıkarken hâlâ aktifti (`exit-with-cue-active`) ve çıkış sonrası durdu.
   - **Kritik bulgu (9 Win/Loss):** `loss-ocak-667x375-en` ve `loss-sancak-667x375-en` dışındaki **7/9** bağlamda (3/3 `win`, 4/6 `loss`) `bt.victory`/`bt.defeat` çıkıştan ÖNCE zaten doğal olarak bitmişti (`cue_active_at_exit: False`) — çünkü test önce `repLog`/`repBack` (Savaş Dökümü) turunu yaptığı için sonuç ekranında ~3–4 sn beklenmişti.
4. **Zafer (`1-1`, Sancak, 880×406 TR) bağımsız canlı ses probu:** 3 koşu tamamlandı (`exit600`, `exit0`, `exit-1` doğal bitiş kontrolü). `exit-1` doğal süresi ~2613 ms; `exit0`'da başkent sahnesine geçişten ~195 ms sonra `bt.victory` aktif listeden düştü (`ui-ses.js:150` `stop('bt.victory', 0.35)` ile uyumlu).
5. **`a739719..3092e1c` i18n ve WebP diff incelemesi:** Yalnız `oyun-son/js/i18n.js:218` (`RE_AFFIX`'e `▲▼` eklenmesi) + 6 yeni WebP (`oyun-son/img/p35/b3/*.webp`).
6. **6 özgün P35 referansının çıkarılması ve `refs_sheet.jpg` + `neon_live_sheet.jpg` levhalarının oluşturulması.**
7. **Çanta 12/12 canlı ekran görüntüsü** (`b3_devir_kanit/vis_probu/canta_*.png`, `880×406` / `667×375` / `412×915` × `sancak/ocak` × `tr/en`).

---

## 4. Kalan İşler (Öncelik Sırasıyla)

1. **[Yüksek — Teknik] Yenilgi (`1-25`) erken çıkış ses probu (`bt.defeat`):**
   - Önceki `ses.cjs` koşusunda `loss` 2/2 başarısız oldu çünkü yeni karakterde `1-25` aşaması kilitliydi (`[data-a="vsAuto"]:visible` açılmadı).
   - **Çözüm:** Karakter oluşturduktan sonra `localStorage` kaydında (veya `dev` eylemiyle) `1-25` aşamasını açarak `loss` erken çıkış (`exit0`) ve doğal bitiş kontrolünü (`exit-1`) çalıştır; `bt.defeat` aktifken çıkış yapıldığını ve doğal bitişten önce durduğunu ham zaman çizelgesiyle kanıtla.
2. **[Yüksek — Teknik] `vis.cjs` tek satırlık hatasını düzeltip Büyük Örs (12 bağlam) + Çanta DOM ölçümlerini tamamla:**
   - Önceki `vis.cjs` koşusu 12/12 Çanta ekran görüntüsünü aldıktan sonra `p.evaluate(({ sel, TR }) => ...)` içinde `lang` parametresi geçilmediği için `ReferenceError: lang is not defined` ile çöktü.
   - **Çözüm:** `p.evaluate(({ sel, TR, lang }) => ..., { sel, TR: TR_LEAK.source, lang })` olarak düzeltip çalıştır; böylece 12 bağlam için (a) Çanta + Büyük Örs **44×44 px dokunma hedefleri**, (b) viewport dışı kırpılma ve metin kırpılması, (c) EN dil sızıntısı ve (d) 12 adet canlı Büyük Örs ekran görüntüsü üretilir.
3. **[Yüksek — Teknik] 7 Codex devir bağlamının `3092e1c` geçerlilik kontrolü (GPT `918a80d` açık maddesi):**
   - Özellikle `anvil/sancak/667x375/en` ve `anvil/ocak/667x375/en` bağlamlarında yeni `RE_AFFIX` (`▲▼`) değişikliğinin Örs ekranında metin/DOM/ödeme akışına etkisini canlı doğrula (gerekirse yalnız bu 2 hedefli delta).
   - 5 TR devir bağlamında (`notice/bag/win` Sancak, `query` Sancak/Ocak) 6 yeni WebP'nin kullanılıp kullanılmadığını kontrol et.
4. **[Orta — Teknik] GPT `918a80d` kalan açık maddeleri:**
   - `412×915` 90° döndürülmüş `#game` kabında `overflowX`/`overflowY` eksen eşlemesi ve gerçek border/padding kırpılma alanı (negatif kontrol dahil).
   - Terminal savaş kaydında (`battle == null`) gerçek `lastStage` ve ödül (altın/XP/eşya) artışının doğrulanması.
   - Açılış müziği (`audio/intro.ogg`) `kLoad`/`kPlay` aynı `playerId` doğrulaması (29 ham `measurement.json` üzerinden toplu tarama + gerekirse 1 canlı doğrulama).
   - Canlı başarım bildirimi, Çanta bağlı (4 düğme) / bağsız (5 düğme) işlemleri ve Çanta kaydırması kontrollerinin 29 ham arşiv + yeni DOM ölçümüyle birleştirilmesi.
5. **[Kritik — Görsel Kabul] 6 ekranın bağımsız görsel puanlaması:**
   - `P35-009`, `P35-010`, `P35-019`, `P35-020`, `P35-089`, `P35-090` ekranlarının her birini `referans_p35_orijinal/` ile karşılaştırarak `880×406`, `667×375`, `412×915`, `TR`/`EN`, Zafer/Yenilgi/Başarım durumlarında ayrı ayrı puanla (35/20/20/15/10).
   - Referans karşılaştırmalı ekran görüntülerini ekle.
6. **[Teslim] Nihai rapor ve SHA-256 manifesti:**
   - `docs/B_KOORDINASYON_ROL/sonnet/` altında nihai raporu, teknik kabul matrisini, 6 ekranlık puan cetvelini, tespit edilen kusurları (öncelik + kök neden), ekran bazlı `ACCEPT / REJECT / BLOCKED` önerisini, genel çekirdek kabul önerisini ve güncel `SHA256SUMS` dosyasını commit + push et.

---

## 5. Çalıştırılabilir Başlangıç Komutları

### 5.1. Salt okunur aday çalışma alanı (`3092e1c`) kurulumu
```bash
git clone https://github.com/fatihkurnzz/korant-online-v51-team-b.git korant-repo
cd korant-repo
git fetch origin +refs/heads/*:refs/remotes/origin/*
git checkout team-b/sonnet-b3-audit
git worktree add --detach ../korant-b3-aday 3092e1cbd12829c1bcfb8f3c4077fbc9c635b2ea
```

### 5.2. Bağımlılıklar (Playwright Chromium)
```bash
mkdir -p ../npm-tools && cd ../npm-tools
npm init -y && npm i --no-audit --no-fund playwright
npx playwright install chromium
export NODE_PATH="$(pwd)/node_modules"
```

### 5.3. Neon ham kanıt arşivini inceleme (gerektiğinde)
```bash
mkdir -p /tmp/b3_neon
git -C korant-repo archive bc7ed849da75c11cd44b7c2ebd238917b8d7a57b \
  docs/B_KOORDINASYON_ROL/neon/b3_dalga1_kanit/v5_devir_delta | tar -x -C /tmp/b3_neon
mkdir -p /tmp/b3_neon/raw
tar -xzf /tmp/b3_neon/docs/B_KOORDINASYON_ROL/neon/b3_dalga1_kanit/v5_devir_delta/neon_devir_29_ham_kanit.tar.gz -C /tmp/b3_neon/raw
```

### 5.4. Devralınan probe betiklerini düzeltip çalıştırma
Betikler `docs/B_KOORDINASYON_ROL/sonnet/b3_devir_kanit/probe_betikler/` altındadır (çalıştırmadan önce `/tmp/b3_probe` içine kopyalayıp orada düzenle; repo içindeki orijinal devir kopyasını bozma):
```bash
cp -r korant-repo/docs/B_KOORDINASYON_ROL/sonnet/b3_devir_kanit/probe_betikler /tmp/b3_probe
# 1) vis.cjs: measure() içindeki evaluate çağrısına `lang` parametresini ekle:
sed -i 's/({ sel, TR })/({ sel, TR, lang })/; s/{ sel, TR: TR_LEAK.source }/{ sel, TR: TR_LEAK.source, lang }/' /tmp/b3_probe/vis.cjs
# Tekil test örneği (Örs + Çanta DOM):
NODE_PATH="$NODE_PATH" node /tmp/b3_probe/vis.cjs \
  "$(pwd)/korant-b3-aday/oyun-son" /tmp/b3_out/vis sancak 667 375 en

# 2) ses.cjs: loss (1-25) için aşama kilidini açacak fikstür/state hazırlığı ekledikten sonra:
NODE_PATH="$NODE_PATH" node /tmp/b3_probe/ses.cjs \
  "$(pwd)/korant-b3-aday/oyun-son" /tmp/b3_out/ses loss ocak 667 375 0 en
NODE_PATH="$NODE_PATH" node /tmp/b3_probe/ses.cjs \
  "$(pwd)/korant-b3-aday/oyun-son" /tmp/b3_out/ses loss ocak 667 375 -1 en
```
