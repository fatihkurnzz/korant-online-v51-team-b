# Savaş O-2/5/6/7/8/10 ve 1-25 Kurtadam Kadraj Raporu

- **Durum:** Geliştirici doğrulaması tamamlandı (`independent_acceptance: false`)
- **Araçlar:**
  - `/home/antigravity/korant-kanit/b3/verify_savas_o.mjs` (`SAYFA=kaynak.html`, 3B sahne projeksiyonu, `hudAyir`, `#btgt`, `bopen`/`bosscard`, `p33-serit` ölçümleri)
  - `/home/antigravity/korant-kanit/b3/verify_savas_packaged.mjs` (`SAYFA=index.html` paketli derleme, `b2d-y1.js` HTTP 200 yüklemesi, Kurtadam boss/hedef portresi ve `≥44px` dokunma hedefleri)

## 1. Paketli Yayın (`index.html`) — Aşama `1-25` Kurtadam (`y1:kurtadam`) & `≥44px` Düğme Ölçümleri

- **Toplam koşu:** 3 | **Toplam konsol/HTTP hata:** 0 | **`b2d-y1.js` HTTP 200 hepsi ok:** True | **Tüm düğme & yetenekler `≥44px`:** True

| Viewport | `html.rot` | `b2d-y1.js` | Boss Adı | `#btgt` Portre | Min Yetenek Düğmesi | Hatalı `≥44px` Düğme | Ham Kanıt (`jpg`) | SHA-256 |
|---|---:|---:|---|---|---:|---|---|---|
| `880x406` | `False` | `True` | Kurtadam | `True` | `50×50` | `[]` | `/home/antigravity/korant-kanit/b3/savas_o/packaged/kurtadam_1_25_880x406.jpg` | `fc4c55e4b2e884dc…` |
| `667x375` | `False` | `True` | Kurtadam | `True` | `44×44` | `[]` | `/home/antigravity/korant-kanit/b3/savas_o/packaged/kurtadam_1_25_667x375.jpg` | `456f18a7be59e131…` |
| `412x915` | `True` | `True` | Kurtadam | `True` | `50×50` | `[]` | `/home/antigravity/korant-kanit/b3/savas_o/packaged/kurtadam_1_25_412x915.jpg` | `b8fbbd66a4b982d2…` |

- **`window.DD_SAVAS_GORUNUM` (paketli):** `{"birimOlcek": 1.62, "mobOlcek": 2.12, "bossOlcek": 1.15, "bossX": -1.4, "bossZ": 12, "formYay": 1.24}`

## 2. Savaş 3B Kadraj, Görünürlük, Çarpışma & Touch-Target Ölçümleri (`verify_savas_o.mjs`)

| Etiket | Aşama | Viewport | `rot` | Hero H% | Mob H% | Boss H% | Boss Pixel Diff | Boss-Escort Paint% | `bboss` Overlap | `minTouchBtnPx` | `hudOverlaps` | `err404` |
|---|---|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|
| `s1_25_880` | `1-25` | `880x406` | `False` | 28.1 | [34.2, 30.5] | 36.5 | 6684 | 0.46 | 0 | 44 | 0 | 0 |
| `s1_25_667` | `1-25` | `667x375` | `False` | 30.9 | [38.7, 33.9] | 40.8 | 7063 | 4 | 0 | 44 | 0 | 0 |
| `s1_25_412` | `1-25` | `412x915` | `True` | 28.4 | [34.2, 30.8] | 36.7 | 6806 | 2.26 | 0 | 44 | 1 | 0 |
| `s1_5_880` | `1-5` | `880x406` | `False` | 73.4 | [66.5, 53.9, 51.5] | - | - | - | - | 44 | 0 | 0 |

## 3. O-7 (`#btgt` Sürekliliği) & O-8 (Giriş Zamanlaması)

| Etiket | Aşama | Viewport | `#btgt` Gizli Sayısı (dalga arası dahil) | Timeline (`t`: `bopen`/`huds`/`foes`/`heroHPct`) | `err404` |
|---|---|---|---:|---|---:|
| `o7o8_880` | `1-3` | `880x406` | 0 | `[{"t": 0.3, "bopen": false, "huds": 4, "foes": 3, "heroHPct": 62.1, "uiOverlaps": []}, {"t": 0.9, "bopen": false, "huds": 4, "foes": 3, "heroHPct": 62.1, "uiOverlaps": []}, {"t": 1.5, "bopen": true, "huds": 4, "foes": 3, "heroHPct": 71.4, "uiOverlaps": []}, {"t": 2.2, "bopen": false, "huds": 4, "foes": 3, "heroHPct": 62.6, "uiOverlaps": []}, {"t": 3.5, "bopen": false, "huds": 4, "foes": 3, "heroHPct": 62.6, "uiOverlaps": []}]` | 0 |
| `o7o8_667` | `1-3` | `667x375` | 0 | `[{"t": 0.3, "bopen": false, "huds": 4, "foes": 3, "heroHPct": 61.6, "uiOverlaps": []}, {"t": 0.9, "bopen": false, "huds": 4, "foes": 3, "heroHPct": 61.6, "uiOverlaps": []}, {"t": 1.5, "bopen": true, "huds": 4, "foes": 3, "heroHPct": 72.8, "uiOverlaps": []}, {"t": 2.2, "bopen": false, "huds": 4, "foes": 3, "heroHPct": 68.3, "uiOverlaps": []}, {"t": 3.5, "bopen": false, "huds": 4, "foes": 3, "heroHPct": 68.3, "uiOverlaps": []}]` | 0 |

## 4. `bopen` — `bosscard` Sıralama Kontrolü (`1-25`, Hız `1x` / `2x` / `3x`)

| Etiket | Hız | `bopenRange` (ms) | `bosscardRange` (ms) | `bothVisibleCount` | `rectOverlapCount` | `maxRectOverlapPx2` | Hata |
|---|---:|---|---|---:|---:|---:|---:|
| `bopen_1x` | 1x | `[1.56, 3.52]` | `[None, None]` | 0 | 0 | 0 | 0 |
| `bopen_2x` | 2x | `[1.21, 2.04]` | `[11.1, 13.71]` | 0 | 0 | 0 | 0 |
| `bopen_3x` | 3x | `[1.09, 1.59]` | `[9.9, 12.73]` | 0 | 0 | 0 | 0 |

## 5. `p33-serit` Başarım Şeridi Çakışma Kontrolü (`1-25`, `880x406`)

- **Sınıf:** `p33-serit seviye savas-ici` | **Metin:** `Seviye 30Yeni güç kazandın` | **`interYstat`:** 0 | **`interBboss`:** 0 | **`interBtgt`:** 0 | **`interSkills`:** 0 | **`interBparty`:** 0 | **`err404`:** 0
