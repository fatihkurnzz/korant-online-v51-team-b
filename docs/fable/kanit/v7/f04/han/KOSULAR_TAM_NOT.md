# Han koşu arşivi ek notu (P8 A2-07, 18.12.2026)

`kosular.jsonl.gz` ve `SHA256SUMS` mühürlüdür. İkisi de değiştirilmedi.

Eski satır içi arşivleyici, alanları serileşmiş boyuta göre süzüyordu (`len(json.dumps(v)) < 300`). Bu yüzden:
- 512 `k4x4` satırının 58'inde `kesif` alanı düştü. Bu satırlarda Keşif 127–167 tahsil ve 0 ret içerir.
- Her satırda `begin`, `ledger` ve `days` alanları yok.

Arşivden `.get('kesif', 0)` ile okuyan bir analiz bu 58 koşuyu "Keşif yok" diye sayar. `SONUC.md` sonundaki "tam kayıt" ifadesi bu nedenle yanlıştır. `SONUC.md` mühürlü olduğu için bu düzeltme burada yapılıyor.

## Ek arşiv: `kosular_tam.jsonl.gz`

- **Üretici:** `tools/kabul/han/han_arsivle.py`, depoda. Test: `test/birim/han_arsiv.mjs`.
- **Alan seçimi:** Alanlar adıyla seçilir, boyut süzgeci yoktur. Zorunlu alan eksikse araç durur; eksik alan sıfır sayılmaz.
- **Keşif rotaları:** Keşif başlamamışsa araç durur.
- **Dışarıda bırakılanlar:** Yalnız gün gün ham diziler olan `days` ve `ledger`, adıyla dışarıda bırakılır. Toplu ham günlük taşınmaz.
- **Kaynak:** Mühürlü arşivi üreten 1.024 ham koşu (`h_*.json`, aynı koşu dizini).
- **Sonuç:** 1.024 satır, eksik `kesif` 0.
- **Eski arşivle karşılaştırma:** Eski arşivdeki 12.230 ortak alan değerinin hepsi aynı (fark 0). Fark yalnız 58 satırda düşmüş olan `kesif` alanındadır.
- **Belirlenimcilik:** Aynı girdiyle iki üretim bayt bayt aynı (gzip `mtime=0`).
- **Bütünlük:** `SHA256SUMS.ek`.

Sınıf: açık geliştirici ölçümü, kabul kanıtı değil. Resmî eşik, hak ve ekonomi değişmedi.
