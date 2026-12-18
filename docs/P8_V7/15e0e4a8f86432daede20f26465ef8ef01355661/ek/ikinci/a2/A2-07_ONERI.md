# A2-07 · Seçenek 1 — öneri kaydı (ölçüm yok, geriye dönük kabul yok)

Girdi: mevcut açık ölçüm `docs/fable/kanit/v7/f04/han/ozet.json` (web adayı ağacında; SHA-256 `5b375cec493651b7c985c6f40ae8f7d3798e9fcc605bc4236ee6e76a2e1d95ee`,
1.024 koşu, hata 0, hak 0 + Keşifsiz satırı tam H1 ile 128/128 aynı). Yeniden koşulmadı; resmî koşucu, eşik, XP eğrisi, Han hakkı (`DRINKS.exp.perDay = 2`) değişmedi.

**Öneri (ürün kararı değildir):** 40/36/32/28 ±1 gün Sv65 hedefi, Keşif kullanmayan etkin oyuncu (H1 politikası) için yorumlansın; Keşif+Han
tam kullanımı ayrı, bilgi amaçlı sapma olarak izlensin. Bu yorumun kabulü ve `0b6a0457` kararının (0,05 gün) genişletilmesi kullanıcı kararıdır.
Bu belge hiçbir hücre için geriye dönük PASS vermez.

## Tablo 1 — Keşifsiz etkin oyuncu, ürün değeri hak 2 (önerinin uygulanacağı satır)

| Kademe | Hedef | E (gün) | Fark | ±1 içinde |
|---|---:|---:|---:|---|
| Normal | 40 | 39,13 | -0,87 | evet |
| Bronz | 36 | 35,70 | -0,30 | evet |
| Gümüş | 32 | 30,94 | -1,06 | **hayır** |
| Platin | 28 | 27,35 | -0,65 | evet |

Önerilen yorumla bile **Gümüş 30,94 (−1,06)** bant dışında kalır; öneri bunu kapatmaz. Gümüş/Platin yerel üründe edinilemez (`premium.buy` yalnız gerçek para, yerelde kapalı);
bu iki satır yerel oyuncu için bilgi amaçlıdır.

## Tablo 2 — Keşif + Han sapması (ayrı gösterim, günde dört 4 saatlik Keşif)

| Günlük Han hakkı | Kademe | Hedef | E (gün) | Fark | ±1 içinde |
|---|---|---:|---:|---:|---|
| 0 | Normal | 40 | 38,88 | -1,12 | **hayır** |
| 0 | Bronz | 36 | 35,26 | -0,74 | evet |
| 0 | Gümüş | 32 | 30,94 | -1,06 | **hayır** |
| 0 | Platin | 28 | 27,23 | -0,77 | evet |
| 2 | Normal | 40 | 38,57 | -1,43 | **hayır** |
| 2 | Bronz | 36 | 35,01 | -0,99 | evet |
| 2 | Gümüş | 32 | 30,38 | -1,62 | **hayır** |
| 2 | Platin | 28 | 26,73 | -1,27 | **hayır** |

Sapma yönü hep **erken** (oyuncu hedeften 0,4–1,6 gün önce Sv65 olur); geç kalan hücre yok. Han'sız (hak 0) Keşif bile Normal/Gümüş'te bandı aşar:
kaynak Keşif XP payıdır (`xpShare` 0,02, ön kayıtlı alt sınır), yalnız Han değildir.

## Tablo 3 — Bilgi: Keşifsiz satırın hak değerine göre değişimi (ürün hak 2'dir; diğerleri ölçülmüş alternatifler)

| Hak | Normal | Bronz | Gümüş | Platin |
|---|---:|---:|---:|---:|
| 0 | 39,45 | 36,26 | 31,62 | 27,66 |
| 2 | 39,13 | 35,70 | 30,94 | 27,35 |
| 3 | 38,70 | 35,38 | 30,62 | 26,73 |
| 4 | 37,95 | 34,76 | 30,56 | 26,48 |
