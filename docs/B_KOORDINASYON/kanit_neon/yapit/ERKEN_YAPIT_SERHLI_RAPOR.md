# Erken Yapıt — Şerhli Rapor (K1, Madde 24–25 BLOCKED)

- **Tarih:** 08.12.2026 · **Kaynak:** `team-b/batu-devam` (Faz 2 kapanış commit'i) · **Yürüten:** Claude Opus 5.5
- **Durum:** Paket hazır ve doğrulandı; **canlı özel Artifact yayını BLOCKED.**

## Şerh (neden BLOCKED)
Bu oturumdaki Artifact yayın aracı, Claude'un yazmadığı her dosyayı yayından önce tek tek okumasını şart koşuyor. Yapıt 511 dosya ve 138,76 MiB (çoğu ikili görsel/ses/model); bu kural bu ölçekte karşılanamıyor. Yayın denenmedi, sahte yayın kanıtı üretilmedi. Kalan fazlar durdurulmadı.

## Doğrulama
| Kapı | Sonuç |
|---|---|
| `node tools/yapit/uret.mjs` | 511 dosya (≤511), yeniden üretim birebir |
| `node tools/yapit/partiler.mjs` | 3 parti (250/208/53) |
| `node tools/yapit/dogrula.mjs` (statik) | GEÇTİ — gizli 0, referans eksiği 0, SW kaydı yok, ortam betiği ilk betik |
| `dogrula.mjs --tarayici` | 7/7 GEÇTİ (sancak/ocak × 1280×800, 667×375, 390×844; ocak 667×375 katı) — konsol/JS/CSP/ağ hatası 0 |
| `manifest_sha256` | `da3040928480e16610c3c8532bccdf62f437899ee9943af226ccc15afa37789a` |

## Paket (VM'de; git'e konmaz)
`yapit_paket/KORANT_V51_YAPIT_0{1..6}of06.zip` (en büyüğü 27.098.505 B ≤ 30.000.000 B; `index.html` ve `MANIFEST_SHA256.json` ZIP 1'de). Özetler: [`SHA256SUMS.txt`](./SHA256SUMS.txt). VM geçici olduğundan paket her zaman aşağıdaki komutlarla aynı kaynaktan yeniden üretilebilir.

## Talimat (yetkili kişi için)
```bash
export NODE_PATH=/opt/korant-tools/node_modules:/opt/node22/lib/node_modules
node tools/yapit/uret.mjs && node tools/yapit/partiler.mjs && node tools/yapit/dogrula.mjs --tarayici
cd yapit_paket && sha256sum -c SHA256SUMS.txt   # ZIP bütünlüğü (paket varsa)
```
1. Özel (kamusal değil) bir Artifact'e `yapit_cikti/` içeriğini partiler sırasıyla yükle (`index.html` + `MANIFEST_SHA256.json` ilk gönderimde).
2. Yayından sonra `dogrula.mjs --tarayici` senaryolarını canlı adreste tekrarla; sonuçları bu klasöre ekle.
3. Kamuya açma yapılmaz (kullanıcı kuralı).

## Güncelleme — son yapıt (Faz 6, 08.12.2026)
**09.12 notu:** SHA256SUMS artık `72eb36e` birleşik adayının paketini gösterir (`manifest_sha256 deeae028…20e7`, 7/7). — Önceki: temiz `a5cd693` (ürün ağacı `5367f2c`) üzerinden yeniden üretildi: `kaynak_sha256` aynı, `manifest_sha256 750e5024faa0db14c2690d98de46655eb365dbeb11e018fa775894cfa60e9039`, tarayıcı 7/7 GEÇTİ. ZIP'ler `python3 -I tools/yapit/zipla.py` ile (6 ZIP, en büyüğü 27.998.618 B); [`SHA256SUMS.txt`](./SHA256SUMS.txt) bu son paketi gösterir. Yukarıdaki ilk özet tablosu erken (kirli ağaç) derlemeye aittir. Canlı yayın durumu değişmedi: **BLOCKED**.
