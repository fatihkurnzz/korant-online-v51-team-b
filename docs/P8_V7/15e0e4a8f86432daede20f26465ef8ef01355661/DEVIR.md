# P8 V7 · Astra'ya devir: aday `15e0e4a8f86432daede20f26465ef8ef01355661` (önceki `e28ff7a3`)

Bu belge yalnız `e28ff7a3` adayına göre **değişen** ya da **açık kalan** P9-R adımlarını içerir.
`e28ff7a3` için yazılmış adımlar ([`../e28ff7a34637dd27bcb8da4672e15560d99c424b/DEVIR.md`](../e28ff7a34637dd27bcb8da4672e15560d99c424b/DEVIR.md) §1) bu adayda da geçerlidir. Bu adayda `oyun-son/shared` ve `test/denge` değişmedi.
`15e0e4a8`, `00ccf9f6`'dan yalnız `test/birim/han_arsiv.mjs` ve `test/calistir.sh` dosyalarında ayrılır; `oyun-son`, `tools` ve `unity` ağaçları aynıdır.

Ek görev teslimi: [`ek/TESLIM.md`](ek/TESLIM.md). Gizli girdiler (P9-D) bu belgede ve depoda yoktur.

Sunucu: depo kökünde `python3 -m http.server 8765 -d oyun-son` (ya da `PORT=<kapı>`). Tarayıcı testleri için Playwright gerekir.

## 1. P9-R: değişen ya da yeni adımlar

| Bulgu | Değişiklik | Yeniden üretme adımı | Beklenen | Doğrulama komutu | Olumsuz kontrol |
|---|---|---|---|---|---|
| NEON-V3-03 | `f452a423`: VS öğretici balonu Oto/Sv. düğmelerine binmez; Otomatik yazısı 11 px | 667×375, yeni karakter (iki halk), öğretici açık; doğal akışla 1-1 → VS hazırlığı (3/13 balonu) → 1-2 Otomatik → Sefer 4/13 ✕ | Balon Oto/Sv. ile kesişmez; Otomatik ≥ 11 px ve kırpılmaz; isimlik çakışması ve yatay taşma yok; ✕ dokunuşla kapanır; `/api` isteği yok | `node test/tarayici/neon_v3_03.js 8765 sancak 667 375 out` ve `ocak` → çıkış 0. Ek boyutlar `390 844` ve `1280 800`. Kademe değişimi: `GECIS=1` | Aynı komut `e28ff7a3` kopyasında çıkış 1: "Otomatik 9.5px", "VS balonu Oto=2816 Sv=1248 px²" (`ek/web/neon_v3_03_once_sonra.jsonl`) |
| A2-03 | `b4455957`: önerilen düzende etkin ağaç önceliği | — | 12 test geçer | `node test/birim/a2_03_agac.mjs` → 0 | `shared/bots.js:138` yol kiti önceliği kaldırılırsa (`const W = B.w;`) çıkış 1, "yaran sağ el w:sword:4" (`ek/web/a2_03_olumsuz.txt`) |
| A2-07 (arşiv) | `22178fe2`: Han arşivleyicisi depoda; `kesif` alanı korunur; eksik alan 0 sayılmaz | — | Birim testleri geçer; `kosular_tam.jsonl.gz` özeti `SHA256SUMS.ek` ile aynı | `node test/birim/han_arsiv.mjs` → 0; `sha256sum -c docs/fable/kanit/v7/f04/han/SHA256SUMS.ek` (o dizinde) | Testte eksik `kesif` alanı ile sıfır ayrımı |
| A2-07 (temiz klon) | `03a47411`, `bba78bb9`: mühürlü listedeki `han_zaman.log` `.gitignore` (`*.log`) yüzünden depoda yok; yalnız depoda izlenmeyen eksik `*.log` atlanır ve yazılır. Git'siz kaynak kopyasında da çalışır | Temiz `git clone` ve `git archive` kopyası | İkisinde de 6 test geçer; çıktıda `han_zaman.log` notu | `node test/birim/han_arsiv.mjs` → 0 | `ozet.json` +1 bayt, `kosular.jsonl.gz`, `SONUC.md` ya da `durum.json` yokluğu → 1 (`ek/web/temiz_bba78bb9.txt`) |
| EN taraması | `00ccf9f6`: kayıtlı bekleyenler (`test/dil/EN_BEKLEYEN.json`, 562) ile yeni parçalar ayrılır | — | Yeni parça yoksa "AÇIK" (geçti sayılmaz); yeni parça çıkarsa KALDI | `node test/dil/en_kaynak.mjs oyun-son --bekleyen test/dil/EN_BEKLEYEN.json` → 3 (AÇIK) | Bekleyen listesinden ilk kayıt çıkarılınca çıkış 1, "yeni: 1" (`ek/web/en_olumsuz.txt`) |
| Sunucu kipi | `00ccf9f6`: tur ERTELENDİ (14.12 kararı: `LOCAL=true`). Yerine yerel kip koruması | — | `LOCAL === true`, giriş formu yok, `/api` ve dış istek yok, JS hatası yok | `PORT=8765 node test/tarayici/yerel_koruma.js out.json` → 0 | `/api/deneme` isteği eklenince KALDI (`ek/web/yerel_koruma_olumsuz.json`). `LOCAL` denetiminin olumsuz kontrolü yok |
| NEON-V3-01 koşucu | `15e0e4a8`: `calistir.sh` P8 efekt ışığı adımı kaynak ağacını sunan kapıda | Temiz klon, `PORT=<kapı> bash test/calistir.sh tarayici` | "Tarayıcı P8 efekt ışığı kademe geçişi GECTI" | Ayrı: `oyun-son` sunulurken `PORT=<kaynak kapı> node test/tarayici/p8_isik.js out.json` → 0 | `oyun-son/js/fx.js` içinde `lcur = 0` ve `if (lcur >= lights.length) lcur = 0;` birlikte kaldırılınca → 1 (`ek/web/p8_isik_kosucu.txt`) |
| A2-01 (paket) | Yeni paket `pk-oyun-b8dfb5b2bf.js`, `pk-stil-9aa06d4f69.css` | Temiz klon | Paket kaynakla aynı; Ek A 50 dosya aynı; Yapıt doğrulaması ve regresyon | `node tools/paket/paketle.mjs` sonrası `git status` temiz; `node tools/v7/ek_a_denetim.mjs` → 0; `PORT=<kapı> bash test/calistir.sh tarayici` (çıkış 1 yalnız EN "AÇIK" ve tarayıcı sunucu kipi "ERTELENDİ" satırlarından). Klon tüm dalları getirmeli (`--single-branch` yok): `Replay uyumu` v11/v19 eski kayıtları yalnız `origin/f3/*` dallarında, yoksa ATLANDI | — |

## 2. Unity (Astra alanı): değişen

Unity dalı değişmedi (`6456a881`). Birleşme provası ve dört yama `ek/TESLIM.md` §4'te.
Unity yamaları Fable'ın geliştirici katkısıdır. Bağımsız doğrulama Astra'dadır.

| İş | Doğrulama | Beklenen |
|---|---|---|
| Birleşmeyi yeniden kur | `bash ek/unity/birlesim_kur.sh <klon> <hedef>` | Çakışma kümesi tam 4 üretilmiş dosya; altı `--denetle` 0; ağaç `5c45c88fb9267d3229dc2f4fb38bfd0ad9de3f6d` |
| UC-03 → UC-02 → UC-01 → UC-04 | `bash ek/unity/uygula_ek.sh <klon> ek ../unity_yamalar <hedef>` | Dört özet doğru, `--check` geçer, `--koru`, `--web-guncel` ve `yerel_dogrula.sh` 0 |
| UC-01 olumsuz kontrol | Birleşik kopyada `StreamingAssets/js/shared/items.js` içinde "askıda" yazısını değiştir; `MotorTest -- --web-guncel` | "Yan stat 1/3" ile kırmızı |
| UC-04 olumsuz kontrol | `KorantDosya.java` içinde `n > sinir - out.size()` sınırını bir bayt gevşet; `unity/tools/AndroidTest/jvm_sina.sh` | `BelgeTest.buyukBelge` kırmızı, çıkış 1 |

## 3. Açık kalan (bu adayda değişmedi)

- Unity Editor, Android APK ve cihaz, Türkçe Windows, gerçek telefon: doğrulanmadı.
- Android'de kurtarma ham dışa aktarımı (`ACTION_CREATE_DOCUMENT`): bağlanmadı.
- B4 soğuk başkent 30 sn: karşılanmıyor. Karar gerekiyor (`ek/B4.md`).
- A2-06 R29 resmî ölçüm: AÇIK/BLOCKED. A2-07, A2-08, A2-09: karar gerekiyor (`ek/ANALIZ_A2_06_09.md`).
- P9-D: BLOCKED.
- Özel Yapıt: güncellenmedi.
