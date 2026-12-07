# B2 tur 2 — C: ekonomi/ilerleme hedefli doğrulamaları (07.12.2026, geliştirici; kabul DEĞİL)

Aday: `team-b/batu-devam @ b5c45d71bebe4aeaff382ff91bee2755c787d060` + bu turda eklenen tek test dosyası
`test/birim/b2_ekonomi_koruma.mjs` (ürün kodu değişmedi). Node v22.23.5, Python 3. Gizli tohum yok. XP 40/36/32/28 tekrar edilmedi
(`h1_n64/SONUC.md`: 39,28/36,79/31,63/27,61). S1 ürüne girmediği ve Opus etkin girdisi sabitlenmediği için bunlar nihai koşu değildir.

## 1. 65/180/365 defter — temsilî alt küme
| Alan | Değer |
|---|---|
| Amaç | Normal + Platin (kademe 0/3) × düşük/orta/yüksek katılım, 365 gün (65/180 ufukları dahil) + Normal rota (ortak baraj = 0, premium/grup ödülü yok) 4/16 tohum |
| Katkı havuzu | `python3 test/pve/b2_h1_ledger_run.py <çıktı> <havuz>/humans.json --prepare-humans` → rc 0, 2,6 sn, 128 satır, SHA-256 `0fe600593beadff0f948c78e95e1dd74fb320f3ebedc482ee7d6b906de24bd0f` (önceki dumanla aynı; **geliştirici havuzu, resmî değil**) |
| Komut | `python3 test/pve/b2_h1_ledger_run.py <çıktı> <havuz>/humans.json --jobs 3 --only low-0,low-3,middle-0,middle-3,high-0,high-3,route-1431000001,route-1433000001,route-1435000001,route-1437000001` → rc 0, 10/10 iş rc=0, 3 dk 31 sn |
| Tohumlar | profil `LEDGER_SEED=991300001`; rota `1431000001 + 2.000.000·i`, i=0..3 (koşucunun sabit açık tohumları) |
| Özet | `python3 b2_tur2/c_ekonomi/defter_altkume_ozet.py <çıktı> defter_altkume_ozet.json` (rc 0) — `b2_h1_ledger_ozet.analyze/route_attempts` AYNEN; kaynak-harcama-bakiye, kişisel birim/kesir, düşük katılımda baraj postası/Nöbet yokluğu, olay sırası assert'lerinin tamamı geçti |
| Ham | `defter_altkume_ham.tar.gz` (defter, makbuz, kanıt, yürütme kayıtları, havuz + makbuz) |

### Normal rota (ortak baraj = 0, Normal, düşük katılım; premium/grup/baraj ödülü yok)
| Tohum | Halk | Akın denemesi | Akın Közü | İlk tam Köz günü | İlk Köz öncesi harcama | Damla Köz | +7/+8/+9 ilk gün (65 g içinde) | 65 g harcama: Köz / taş / akçe / Muska / kademe kaybı / deneme |
|---|---|---|---|---|---|---|---|---|
| 1431000001 | sancak | 16 | 15 | 18 | 0 | 2 | 44 / 45 / 56 | 17 / 142 / 956.080 / 2 / 11 / 48 |
| 1433000001 | ocak | 16 | 16 | 18 | 0 | 1 | 41 / 47 / 52 | 17 / 142 / 861.912 / 2 / 11 / 44 |
| 1435000001 | sancak | 16 | 14 | 18 | 0 | 1 | 41 / 42 / 43 | 15 / 151 / 962.680 / 3 / 12 / 50 |
| 1437000001 | ocak | 16 | 15 | 18 | 0 | 1 | 41 / 45 / — | 16 / 131 / 820.692 / 2 / 12 / 46 |
**4/4 tohumda Normal oyuncu 65 günde Akın'dan, hiç Köz harcamadan ≥1 tam Köz aldı (ilk 18. gün).** +10'a 65 günde ulaşan yok.
Kişisel baskın Közü 65. günde 0 (tam Köz birikmedi). Resmî rota kapısı 16/16 tohum ister → **AÇIK (4/16 alt küme)**.

### Profiller (yalnız `sur`, `--only`; ufuk 65 / 180 / 365)
| Profil | Kaynak 365 g (kişisel/posta/aylık/Akın/Derinlik/Nöbet/damla) | Bakiye 65/180/365 | İlk harcanabilir gün | +7/+8/+9/+10 ilk gün | 365 g harcama Köz/taş/akçe/Muska/kayıp/deneme |
|---|---|---|---|---|---|
| low-0 (Normal, düşük) | 2/0/0/116/0/0/7 | 0 / 0 / 18 | 14 | 40 / 79 / 113 / 314 | 107 / 1.098 / 8.345.600 / 2 / 121 / 292 |
| low-3 (Platin, düşük) | 2/0/0/118/0/0/3 | 1 / 0 / 16 | 2 | 29 / 30 / 31 / 315 | 107 / 1.228 / 9.012.400 / 2 / 127 / 313 |
| middle-0 | 3/129/20/112/4/69/18 | 13 / 127 / 326 | 7 | 40 / 41 / 43 / 68 | 29 / 1.190 / 2.474.880 / 11 / 11 / 1.042 |
| middle-3 | 2/114/22/118/8/75/16 | 17 / 99 / 289 | 2 | 30 / 36 / 43 / 106 | 66 / 1.386 / 3.971.200 / 27 / 28 / 1.101 |
| high-0 | 3/364/20/112/4/69/18 | 58 / 242 / 561 | 7 | 40 / 41 / 43 / 68 | 29 / 1.190 / 2.474.880 / 11 / 11 / 1.042 |
| high-3 | 2/364/22/118/8/75/16 | 62 / 219 / 539 | 2 | 30 / 36 / 43 / 106 | 66 / 1.386 / 3.971.200 / 27 / 28 / 1.101 |
Not (bulgu, kusur iddiası değil): orta ve yüksek katılımda harcama/yükseltme satırları aynı; yalnız baraj postası ve bakiye farklı →
harcama politikası Köz bolluğuyla değişmiyor, yüksek katılımda 365. gün bakiyesi 539–561 Köz (birikim). Bu, Köz tasarımının ürün
kararıdır; değerlendirmesi P8'e bırakılır. Orta/yüksek profiller geliştirici havuzuna dayanır.

## 2. Hedefli korumalar
| Test | Sonuç | Kapsam |
|---|---|---|
| **YENİ** `node test/birim/b2_ekonomi_koruma.mjs` | **4/4 GEÇTİ** (rc 0) | baskın aynı savaşın 2. kapanışı `no-battle`, Köz birikimi 1 kez; 4. günlük baskın `daily-limit`, birikim değişmez; hamlesiz kapanış `battle-rejected`, Köz yok; Örs: Közsüz başarı +6 (Köz harcanmaz), +5 başarısızlık zararsız, ≤+5 Muska `charm-useless` (harcanmaz), +6 Muskalı başarısızlık düşmez (1 Muska), +8 Muskasız başarısızlık → +7 (tek kademe), +6 → +5 (taban altına inmez) |
| `test/birim/katki.mjs` | 36/0 | AFK (etkin hamle oranı/az hamle/katkısız → taban ve bonus 0), istemci katkı alanları yok sayılır, birikim |
| `test/birim/arti_tavani.mjs` | 5 GEÇTİ | yasa dışı kuşanım (`over-plus`) güvenli ret; yasal ve eski kayıt eşyaları korunur |
| `node --test test/pve/b2_h1_defter_kaynak,b2_h1_contract,b2_h1_sources,b2_koz_sabit` | 20/20 | 7 yasal Köz kaynağı, Örs ember=false/true, +5/+10 sınırları, canlı 65 g rota |
| `test/pve/b2_h1_dogrulayici_test.py` | OK | kapı/özet/eşlik |
| `cd sunucu && node --test --test-concurrency=1 ../test/sunucu/guvenlik.test.mjs` | 29 geçti / 0 kaldı / **1 ATLANDI** (PostgreSQL, `DATABASE_URL` yok — geçti sayılmaz) | gerçek HTTP: paralel çift gönderim tek başarı, Örs/Muska (k), katkı sunucu tekrarından |
| `xp_goc` / `cekilme_yenilgi` / `posta_sil` / `ls93_olay` / `kitsecici` / `d1_s1_olcum` | PASS 1541 / 7/0 / 19 / 11 / 6 / 4 | regresyon |
| `test/pve/ekonomi_istismar.mjs oyun-son` | rc 0; 8.376 eşya; döngü kârı en çok −3 (1a) … −616 (3) | kapalı döngü akçe istismarı yok |

## 3. Durum
- GEÇTİ (geliştirici, alt küme): Normal rota 4/4, ilk tam Köz günü 18; defter assert'leri 6 profil + 4 rota; korumalar.
- AÇIK: 16/16 rota ve 12 profil tam koşusu, resmî (birleşik aday) katkı havuzu, gerçek PostgreSQL, PvE/Avcı/boss/grup tam regresyonu,
  bağımsız kabul. Opus etkin girdisi ve D-1 sabitlenince yenilenir.
