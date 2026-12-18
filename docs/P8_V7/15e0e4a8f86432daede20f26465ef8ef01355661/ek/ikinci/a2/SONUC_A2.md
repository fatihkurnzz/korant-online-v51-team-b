# İkinci tur · İş 2 · A2-06…09 sonuçları (açık geliştirici teşhisi, kabul değildir)

Yöntem ve metrikler ölçümden önce `../YONTEM_A2.md` (b1686834) ile kaydedildi; burada yalnız o kayda göre hesaplanan değerler var.
Web adayı `15e0e4a8` değişmedi. Resmî koşucu, eşikler, ekonomi, haklar ve denge aynı. Gizli girdi kullanılmadı; yeni tohum/taahhüt yok
(defter mevcut `LEDGER_SEED=991300001`); P9-D başlatılmadı. Kollar yalnız geçici kopyalarda (`git archive 15e0e4a8 oyun-son/shared test/pve`).

## A2-06 — fark kaydı
Yeni ölçüm yok; `../ANALIZ_A2_06_09.md` §A2-06 ve `../r29_fark.txt` geçerli kayıttır. Hüküm yok.

## A2-07 — seçenek 1 (öneri)
`A2-07_ONERI.md`. Özet: hak 2 Keşifsiz satırında Normal 39,13 / Bronz 35,70 / Platin 27,35 bant içinde, **Gümüş 30,94 (−1,06) bant dışında
kalır**; öneri bunu kapatmaz. Keşif+Han sapması ayrı tabloda (hak 2: Normal −1,43, Gümüş −1,62, Platin −1,27; hepsi erken). Geriye dönük kabul yok.

## A2-08 — seçenek 3 (katkı ayrıştırma), düşük profil, 365 gün
Ayrıntı: `a2_tablolar.md`, `a2_ozet.json`. Kollar `kol/*.diff`; "ayrıştırılamadı" kolu yok.
**Yöntem sapması (açık kayıt):** `1d2f54d3` farkı güncel ağaca mekanik ters yama olarak uygulanamadı (sonraki commit'ler bağlamı değiştirmiş; commit
başka değişiklikleri de içeriyor). Bu yüzden kollar, o farkın ilgili satırlarının güncel koddaki **elle eşdeğeri** olarak kuruldu (`kol/kol.py`):
- A1: `OFF_KEYS` → `{ warrior: ['atk'] }` (eski: yalnız Savaşçı `atk` ×0,5).
- A2: asa `atk→mag` dönüşümü kaldırıldı; Lobo/Eagle's Eye/Lugias/Erenion statları ve `mpRec` 20→30 eski değerlerine.
- A3: soloPvp dışı iki `dropSpdOnly` dalı kapatıldı (soloPvp dalı korunur = v93 davranışı); `power` yine `u.spd` kullanır; `subsOf` Hız elemesi kapalı.
  `ENGINE_V` 94 bırakıldı; `SPEED_OFF`/`SPD_FLAT` (Hız askıda) değişmedi, çünkü bunlar `1d2f54d3` öncesinden beri vardır.
Bu nedenle sonuçlar "o commit'in tam tersi" değil, "bu üç kural parçasının kaldırılması"dır.

| Profil | A0 hasar ort. | −K-01 katkı | −K-02 katkı | −GK3-03 katkı | Üçü (A0−A4) | Baraj haftası A0 / A4 | raid_mail Köz A0 / A4 |
|---|---:|---:|---:|---:|---:|---|---|
| low-0 | 820.205 | 0 | 0 | 90.687 | 90.687 | 0 / 0 | 0 / 0 |
| low-1 | 894.163 | 0 | 0 | 112.311 | 112.311 | 2 / 0 | 4 / 0 |
| low-2 | 793.434 | 0 | 0 | −22.358 | −22.358 | 0 / 0 | 0 / 0 |
| low-3 | 957.302 | 0 | 0 | 215.831 | 215.831 | 9 / 0 | 18 / 0 |

- K-01 ve K-02 katkısı **tam 0**: A1/A2 çıktıları A0 ile bayt bayt aynı (low-1 SHA-256 `a2c14157…` üçünde de). Yamalar uygulandı (kopya `hero.js`/`items.js` blob'ları farklı);
  düşük profilin odak oyuncusu Elentha Savaşçı (`path: sur`); bu profilin kuşanımında sol el payı ve asa kataloğu değişikliği hesaba hiç girmiyor (aynı çıktı bunu gösterir, kuşanımın ayrıntısı ayrıca incelenmedi).
  Bu sonuç K-01/K-02'nin başka sınıflardaki etkisi hakkında bilgi vermez.
- Artışın tamamı GK3-03 (salt Hız hamlesi elemesi ve Hız kısımları) kolundan; etkileşim 0. low-2'de işaret ters (−22.358).
- Kademe 1 ve 3'te ilk barajı geçen haftalar ve raid_mail Köz yalnız A0'da var; GK3-03 geri alınınca kayboluyor. Eşik konmadı, yargı yok.

## A2-09 — seçenek 1 + 2
- Seçenek 1: Gümüş/Platin (kademe 2, 3) yerel üründe edinilemez (`premium.buy` gerçek para, yerelde kapalı); bu satırlar bilgi amaçlıdır.
  Yerel erişilebilir satırlar kademe 0 (Normal) ve 1 (Bronz, oyun içi Yakut ile).
- Seçenek 2: `a2_tablolar.md` §A2-09a (yerelde erişilebilir kademe 0–1) ve §A2-09b (kademe 2–3, bilgi amaçlı); 12 profil × gün 65/180/365; fark = PARCALA − SAT.
  - Parçala her profilde her kesitte **taş** kazandırıyor (365. gün Kaba +1.250…+5.400, İnce +1.354…+3.920); akçe çoğunlukla düşüyor
    (365. gün −236.820…−6.709.576), ama bazı profillerde Örs yolu değiştiği için artıyor (low-1 +6,1 M, middle-0 +4,0 M).
  - Seviye farkı her kesitte 0. Silah artısı ve +10 ilk günü yol bağımlı: low-1 PARCALA +10'a 110. günde (SAT 314.), middle-1 tersine 295. günde
    (SAT 113.). Örs sonuçları tohumla oynatıldığı için bu fark tek tohumda bir **yol** farkıdır, dağılım değil.
  - middle-k ve high-k satırları kademe 0–2'de ve kademe 3'ün 65./180. gün kesitlerinde aynı; kademe 3'ün 365. günü farklı (akçe farkı 1.230.544 / 1.214.544,
    Köz 55 / 45, Usta taşı 28 / 26). Nedeni incelenmedi; yalnız kayıt.
- Eşik yok; "Parçala adil mi" sorusuna hüküm üretilmez.

## Yeniden üretim
```
# her kol: git archive 15e0e4a8 oyun-son/shared test/pve | tar -x -C <kol>; python3 kol/kol.py <kol> <A1|A2|A3|A4|PARCALA>; (cd <kol> && git init && git add -A && git commit -m kol)
bash kol/kos.sh          # SAT, PARCALA (12 profil), A1–A4 (low-0..3); süreler kol/zaman.log
python3 -I kol/ozet.py <out> <hedef>   # a2_ozet.json (girdi JSONL SHA-256 listesi dahil) + a2_tablolar.md
```
Kol commit SHA'ları `kol/kol_sha.txt` (yerel geçici depolar; ürün dalı değil). Ham JSONL günlükleri yüklenmedi; SHA-256'ları `a2_ozet.json → girdiSha256`.
