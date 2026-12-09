# V51 birleşik aday — B2 ölçüm zinciri ön kaydı (09.12.2026; hiçbir B2 ölçümü koşulmadan yazıldı)

Dayanak: nihai uygulama paketi kapanış eki (H1 16×64, 12 ekonomi profili, 16 Normal rota, XP 40/36/32/28 ±1, PvE/NI-3, K1/K2;
Sv65 GA [1,08; 1,30], Sv30/50 [1,15; 1,30]) ve `BATU_SON_DEVIR_HAZIRLIK.md` §11.3.
Neden yeniden: Keşif/Hızlı Av birleşmesi ve R29 A4 tablosu `oyun-son/shared/**` girdilerini değiştirdi; eski H1/defter/K1/K2/XP
kanıtları girdi karmasına bağlı olduğu için bu aday için geçersizdir.

## Kural
- Kip **açık geliştirici provası**dır; kabul kanıtı değildir. Gizli holdout istenmez/üretilmez/kullanılmaz; bağımsız kabul BLOCKED kalır.
- Aday: R29 T3 hükmü kesinleştikten sonraki `oyun-son/shared/**` (T3 sürerken B2 ölçümü başlatılmaz).
- Sıra: `tools/kabul/b2_girdi_esitligi.py` → küçük set → tam koşu. Küçük set başarısızsa tam koşu başlatılmaz.
- Eşikler, N, blok sayısı, tohumlar ve profil/rota listeleri sonuca göre değiştirilmez; bant dışı sonuç olduğu gibi raporlanır.
- Aynı aday aynı tohumla ikinci kez ölçülmez.

## Sabit parametreler (tanım dosyalarından; değiştirilmedi)
- H1: 16 blok × 64 yörünge = 1.024; gün başına 64 savaş, günlük hak 3; Kapı 1 Student-t (15 sd) %95 GA tamamı [0,285; 0,315]; XP 40/36/32/28 ±1.
- Ekonomi defteri: 12 profil + 16 Normal rota (`test/pve/b2_h1_ledger_run.py` tanımı).
- K1: `tools/kabul/d1/s1_olc.mjs KIP=gear N=64`; K2: `test/pve/b2_h1_equal.mjs`; XP: `test/pve/XP_POLICY.mjs`.

## Açık geliştirici tohumları (bu belgeyle yanmış sayılır)
- H1 ekonomi blokları: `610000001 + 2000000·i`, i = 0..15 (610.000.001 … 640.000.001); baskın tohumu `645000001`.
- Küçük set: aynı koşucu, ilk 2 blok (i = 0, 1) × 8 yörünge; yalnız altyapı/geçerlilik ve kaba yön denetimi, hüküm vermez.
- Defter/K1/K2/XP araçları kendi tanımlı sabit tohumlarını kullanır (araç içi; değiştirilmez).

## Keşif ödül payı
`shared/kesif.js` ödül payı (0,25) ekonomi benzetimine dahil değildir (`EKONOMI_65.mjs` keşfi çağırmaz). Bu değer bu zincirde
**ölçülmemiş** olarak raporlanır; canlı kabul sayılmaz. Hızlı Av yalnız zaman kısaltır (aynı enerji/ödül), ekonomi girdisini değiştirmez.
