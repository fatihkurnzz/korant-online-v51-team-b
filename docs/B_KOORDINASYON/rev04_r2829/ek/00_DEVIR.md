# R28/R29 REV04 ek yetki — DEVİR NOTU (08.12.2026, Opus → sonraki geliştirici)

**Durum: T2 YARIM — sonuç YOK.** T2, kullanıcının "paketle, başkası devam edecek" talimatıyla **59/108 kayıt noktasında** durduruldu.
Bu bir teknik kesintidir. Aynı adayla, aynı tohumlarla, kaldığı yerden devam ettirilmelidir.
Kısmi T2 sonuçlarına **bakılmadı ve değerlendirilmedi**. Durdurma kararı sonuçlara göre verilmedi.

Dal: `claude/opus-55-developer-prep-5qkdws`. Neon'un ürün dalına, integration'a ve main'e yazılmadı.

## 1. Yapılanlar (hepsi commit'li ve gönderildi)

| Adım | Sonuç | Kanıt |
|---|---|---|
| Kök neden (yeni savaş koşulmadan, T1 ham turnuva matrisleriyle) | 6 ihlalin her biri kurulum hücresine ve kaldıraca bağlandı. Kit seçicisi ile tablo birlikte değerlendirildi: ürün kit değişikliği (v3) 6 ihlalin hiçbirine ulaşmıyor. `KIT_URUN=1` korundu. | `ON_KAYIT.md` §1 |
| Öngörücü | Motorun `duelMultSpec`'i, T1 hücrelerinde probit kaydırma ve NT40 seçicinin yeniden koşulması. Boş yamayla T1'i birebir üretiyor. | `araclar/predict.mjs` |
| Aday A2 + H3 (hedefli tur 1/2) | 15 seviye, R28+R29, N200, tohum 548004000/301004000. **R29: 0 ihlal**; T1 kalan seviyeleriyle birleşik görünüm PASS. **R28: 1 ihlal** (Sv17 otacı–alaz 19,5; x düzeltmesi bu hücrede çok dik). | `H3/` (30 ham, `HAM_SHA256SUMS`, `degerlendirme.json`) |
| Aday A3 + H4 (hedefli tur 2/2) | A2'ye göre 4 değer farklı (Sv17 x −0,06 → −0,025; Sv22 ağu–otacı −0,015; Sv63 alaz +0,015). Sv17/22/63'te R28+R29 **0 ihlal**; [25,75] dışında hücre yok. | `H4/` |
| A3 ürüne uygulandı | Yalnız `oyun-son/shared/meydan-denge.js`, 16 satır. Kit, motor, eşikler, cap/ww/lim/xlim değişmedi. | commit `78323f9`, `A3_oyun-son.patch`, `A3_yama.json` |
| Son kontroller (A3) | 9/9 RC=0: seçici, guard, holdout, fren, kit, ls93, replay 1024/1024, girdi, kabul_test (N200 sınır testleri dahil). | `son_kontrol_A3/` |
| T2 başladı | Defter adayı kabul etti. İlk koşu arka plan süre sınırında kesildi (58 nokta). Devam koşusu 59. noktada kullanıcı isteğiyle durduruldu. | `../OLCUM_DEFTERI.json` (`BLOCKED`, `resumable: true`), `T2_kismi/` |

Hak kullanımı (bu yetki): ek hedefli tur **2/2**, T2 **başladı, tamamlanmadı**. Başka tur hakkı yok; A3 değiştirilemez.

## 2. Devam etmek için (kalan iş: 49 kayıt noktası ≈ 2 saat, 4 çekirdek)

Manifest başlangıç commit'ini (`78323f9`) sabitler. Kayıt noktasından devam ancak **HEAD = 78323f9** olan bir ağaçta mümkündür;
dal başında (sonraki commit'lerde) çalıştırılırsa `Girdiler veya protokol değişti` hatası verir. Girdiler (92 dosya) birebir aynıdır;
fark yalnız defter/belge commit'leridir.

```sh
R=<depo yolu>; W=<çalışma dizini>
git clone -q --no-checkout "$R" "$W/kok" && (cd "$W/kok" && git checkout -q --detach 78323f9)
sh "$R/docs/B_KOORDINASYON/rev04_r2829/ek/T2_kismi/geri_yukle.sh" "$W/T2"   # "59 kayıt noktası" doğrulanmalı
cd "$W/kok" && setsid nohup python3 test/denge/kabul.py "$W/T2" --jobs 4 --protocol both \
  --r28-seed 301001000 --r29-seed 548001000 --dev-open-seeds \
  --ledger "$R/docs/B_KOORDINASYON/rev04_r2829/OLCUM_DEFTERI.json" \
  --candidate-id rev04-T2-A3-78323f9 > "$W/T2/kosu4.log" 2>&1 &
```

- İlk satırlarda 59 adet `kayıt noktasından` görülmelidir.
- Koşu ~2 saat sürer. Süre sınırı olan bir arka plan görevine bağlamayın (`setsid nohup` kullanın).
- Bittiğinde: `$W/T2/sonuc.json` (durum, ihlaller) oluşur ve defter girdisi `PASS` ya da `FAIL` olur.
- Ardından şunları yapın:
  1. Ham dosyaları sıkıştırıp `kanit/T2/ham/` altına koyun (T1 düzeni: `*.json.gz`, `*.proof.json`, `HAM_SHA256SUMS`, `stderr_loglari.tar.xz`, `manifest.json`, `sonuc.json`, `kosu.log`).
  2. `python3 ../analiz.py <T2 dizini> > kanit/T2/analiz.json` komutunu çalıştırın.
  3. Defteri ve `00_SONUC.md`'ye T2 bölümünü commit'leyin.
- Kural: aynı aday yeniden ölçülmez. T2 FAIL ise şartlı kabul yoktur.

## 3. Beklenti ve risk (öngörü, sonuç değil)

- H3/H4 ölçümleri ve T1'in dokunulmayan 39 seviyesiyle birleşik tanı görünümü R28 ve R29'da 0 mutlak ihlal veriyor.
- Yeni tohumla kalan başlıca risk: Sv17 otacı–alaz std hücresi. H4'te R28 26,0, R29 27,4 ölçüldü; duvar 20.
- Gürültü: hücre σ≈2,7, uzmanlık σ≈1,0–1,35.
- PASS garanti değildir.

## 4. Dosyalar (`docs/B_KOORDINASYON/rev04_r2829/ek/`)

- Kayıtlar: `ON_KAYIT.md` (ön kayıt + H3 sonucu + H4 ön kaydı, koşulardan önce commit'li), `00_DEVIR.md` (bu dosya)
- Aday: `A2_yama.json`, `A3_yama.json`, `A3_oyun-son.patch`
- Ham kanıt: `H3/`, `H4/`, `son_kontrol_A3/`, `T2_kismi/` (`ham/*.json.gz` 59, `kayit_noktalari.tar.xz`, `HAM_GZ_SHA256SUMS`, `geri_yukle.sh`)
- Araçlar: `tools/denge/rev04_yerel_yama.py` (yama uygulayıcı) ve `araclar/` (`predict.mjs`, `coz.py`, `risk.py`, `gurultu.py`, `degerlendir.py`, `tur.py`, `r28.py`, `yakin.py`, `son_kontrol.sh`)

## 5. Entegrasyon (Batu/Neon — yalnız bilgi)

- Ürün değişikliği tek dosyadır: `oyun-son/shared/meydan-denge.js` (`A3_oyun-son.patch`, taban `8587ca9b` oyun-son).
- `KIT_URUN=1` olan bir ağaca uygulanmalıdır. Batu dalı `KIT_URUN=2` kullanıyor; A3 kanıtları yalnız `KIT_URUN=1` için geçerlidir.
- Araç değişiklikleri:
  - `tools/denge/rev04_yerel_yama.py`: yeni dosya, ürün davranışına etkisi yok.
  - `test/denge/TOHUM_KAYDI.json`: H3/H4 alt aralıkları, açıklama metni.
- 1.024 eski kayıt (v11/v19/v82/v90) A3 ile birebir aynı oynatılıyor.
- **Kabul durumu:** T2 tamamlanıp PASS olmadan kabul iddiası yoktur. Bu bir geliştirici ölçümüdür; bağımsız holdout değildir.
