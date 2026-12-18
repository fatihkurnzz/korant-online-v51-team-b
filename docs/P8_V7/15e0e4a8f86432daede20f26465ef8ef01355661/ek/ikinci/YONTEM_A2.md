# İkinci tur · iş 2 · A2-06…A2-09 yöntem ve metrik kaydı (ölçümden ÖNCE)

Aday: web `15e0e4a8f86432daede20f26465ef8ef01355661` (değişmez). Bu dosya ölçüm sonuçları okunmadan yazıldı ve rapor dalına gönderildi.
Ortak sınırlar: resmî koşucu, eşikler, ekonomi, oyuncu hakları ve denge aynı kalır. Gizli girdiye erişilmez; yeni tohum veya taahhüt oluşturulmaz;
P9-D başlatılmaz. Deney kolları yalnız geçici kopyalarda (`$S/a2/…`) kurulur; ürün dalına yazılmaz. Sonuçlar **açık geliştirici teşhisi**dir, kabul değildir.

## A2-06 — yalnız fark kaydı
Yeni ölçüm yok. `../ANALIZ_A2_06_09.md` §A2-06 ve `../r29_fark.txt` geçerli kayıttır; hüküm verilmez.

## A2-07 — seçenek 1 (öneri kaydı, ölçüm yok)
- Girdi: mevcut açık ölçüm `docs/fable/kanit/v7/f04/han/ozet.json` (1.024 koşu, mühürlü; yeniden koşulmaz).
- Yazılacak: "40/36/32/28 ±1 hedefi Keşifsiz etkin oyuncu (H1 politikası) için yorumlanır" **önerisi**. Keşifsiz satırları hedefe karşı,
  Keşif+Han (k4x4, hak 2) sapması **ayrı tabloda** gösterilir.
- Geriye dönük kabul verilmez; öneri ürün kararı değildir; 0b6a0457 kararının (0,05 gün) genişletilmesi kullanıcı kararıdır.

## A2-08 — yalnız seçenek 3 (katkı ayrıştırma)
- Soru: düşük profilde (`H1_SERVER=low`, nüfus 40, başka katılımcı 0) oyuncunun haftalık Dünya Baskını hasarındaki artışa V7 F03 değişikliklerinin
  her biri ne kadar katkı verir? **Yeni eşik konmaz**; hiçbir sonuç PASS/FAIL diye okunmaz.
- Kollar (geçici kopya, yalnız `oyun-son/shared` içinde, `1d2f54d3^` → `1d2f54d3` farkının ilgili parçası tersine çevrilerek):
  - `A0` güncel aday (değişiklik yok);
  - `A1` −K-01: `hero.js` sol el payı eski hâline (yalnız Savaşçı `atk` ×0,5);
  - `A2` −K-02: `items.js` asa/ölü stat/mpRec katalog değişiklikleri eski hâline;
  - `A3` −GK3-03: `battle.js` salt Hız hamlesi elemesi yalnız soloPvp'ye (v93 davranışı) ve `hero.js`/`items.js` Hız kısımları eski hâline;
  - `A4` üçü birlikte geri.
  Ters çevirme uygulanamazsa (sonraki commit'lerle çakışma) o kol "ayrıştırılamadı" diye yazılır; elle yeniden tasarlanmaz.
- Koşu: kayıtlı araç `test/pve/b2_h1_ledger_run.py --profiles-only`, yalnız `low-0…low-3` işleri, **mevcut** tohum `LEDGER_SEED=991300001`,
  365 gün, `POLICY_CAP=70`; araç ve özet betiği değiştirilmez.
- Metrikler (profil × kol): haftalık oyuncu hasarı (`events[source=raid_week].human_damage`, düşük profilde yalnız odak oyuncu) ortalama/en yüksek;
  ilk barajı (`barrier>0`) geçen hafta sayısı; 365. gün `source.raid_mail` Köz. Katkı = `A0 − Ai` (tek tek) ve `A0 − A4` (toplam); kalan = etkileşim.

## A2-09 — seçenek 1 + 2
- Seçenek 1 (kapsam kaydı): Gümüş/Platin yerel üründe edinilemez (`daily.js premium.buy` real-money-only, `api.js` pay-off). Tablolarda bu satırlar
  "yerel üründe erişilemez, bilgi amaçlı" diye ayrı gösterilir; yerel erişilebilir Normal/Bronz ayrı özetlenir.
- Seçenek 2 (Sat ↔ Parçala kolu): aynı kayıtlı defter (`b2_h1_ledger_run.py --profiles-only`, 12 profil: low/middle/high × kademe 0–3,
  `LEDGER_SEED=991300001`, 365 gün). Kollar:
  - `SAT` güncel politika (EKONOMI_65 `develop()` ve defter atölyesi `item.sell`);
  - `PARCALA` geçici kopyada yalnız bu iki çağrı `item.dismantle` olur (aynı `ids`); başka hiçbir politika değişmez.
- Kesitler: gün 65 / 180 / 365. Metrikler: akçe, bileği taşı [Kaba, İnce, Usta], Köz bakiyesi, seviye, kuşanılı silah artısı, +7 ve +10 ilk günü
  (`reached`), Örs deneme sayısı. Fark = `PARCALA − SAT` profil başına; eşik yok, yargı yok.
- Not: ölçüm, Parçala'nın akçe kaybını ve taş kazancını gösterir; "Parçala kullanan oyuncu adil mi" sorusuna eşik konmadığı için hüküm üretmez.

## Kanıt düzeni
`a2/` alt dizininde: kol yamaları (`*.diff`), kol başına özet JSON, karşılaştırma tablosu, komutlar ve süreler. Ham JSONL günlükleri yüklenmez (toplu ham günlük
yasağı); yalnız özetler ve SHA-256 listesi.
