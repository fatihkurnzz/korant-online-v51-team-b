# H1 N=64 — açık prova ön kaydı (koşudan ÖNCE yazıldı, 07.12.2026)

Dayanak: `BATU_SON_DEVIR_HAZIRLIK.md` §11.3 (resmî `snapshot_savas = 64`, günlük hak 3), B6-Ara yol haritası 2.2/2.3.
Bu bir **açık prova**dır (kip `acik_prova`): kabul kanıtı DEĞİL; gizli holdout kullanılmaz, istenmez, üretilmez.
Bağımsız kabul kipi muhafız (taahhüt kaydı, ortak örneklem bildirimi, salt okunur kaynak, git dışı çıktı) olmadan BLOCKED kalır.

## Aday
- Taban HEAD `d91d79e98c518761ddbce17715061489df54967f` + bu oturumun H1 N=64 değişikliği (`tools/kabul/h1/{tanim.json,h1_kos.py,h1_dogrula.py,negatif_test.py}`).
- Koşucu temiz ağaç ve `aday = HEAD` ister; ana çalışma ağacında commit atılmadığı (ve başka ajanların açık değişiklikleri olduğu) için
  prova, ana deponun `--shared` yerel klonunda tek yerel commit ile koşulur (yayımlanmaz). Bağ, commit SHA'sı yerine
  etkin girdi + koşucu SHA'larıyla kurulur (`kosu.json`); git ağaç (tree) karması sonuç belgesinde verilir.
  Ürün kaynağı (`oyun-son/shared/**`) `d91d79e` ile birebir aynıdır (S1 değişikliği YOK).

## Sabit parametreler (tanım; değiştirilmez)
16 blok × 64 yörünge = 1.024; 70 gün ekonomi, politika tavanı 70; 65 günlük ufukta 18 baskın günü; gün başına **64** savaş
(resmî), ödeme günlük hak **3** ile ağırlıklanır; Kapı 1: 16 blok ortalaması, Student-t (15 sd) %95 GA tamamı [0,285; 0,315];
XP 40/36/32/28 ±1.

## Açık geliştirici tohumları (geliştirici aralığı 300M–899M; depo taramasında 500M–550M kullanılmamış)
- Ekonomi blok tohumları: `510000001 + 2000000·i`, i = 0..15 (510.000.001 … 540.000.001).
- Baskın tohumu: `545000001`.
- Bu tohumlar bu belgeyle **açık/yanmış** sayılır; holdout olarak kullanılamaz.

## Komutlar
```
python3 tools/kabul/h1/manifest_yap.py --kip acik_prova --snapshot-savas 64 > <dış>/aday_manifest.json
python3 tools/kabul/h1/girdi_yap.py --manifest <dış>/aday_manifest.json --tohumlar <dış>/tohum.json --not "..." > <dış>/paket.json
python3 tools/kabul/h1/h1_kos.py <dış>/kosu --kip acik_prova --manifest <dış>/aday_manifest.json --girdi <dış>/paket.json --jobs 3
python3 tools/kabul/h1/h1_dogrula.py <dış>/kosu --kaynak <aday ağacı> --iddia acik_prova --cikti <dış>/kosu/analiz.json
```

## Raporlama kuralı
Sonuç (altyapı geçerliliği, Kapı 1 GA, XP) olduğu gibi raporlanır. Bant dışı sonuç düzeltilmeye çalışılmaz; N ya da başka
parametre sonuca göre seçilmez. Sonuç R28/R29 (Opus) ve D-1/S1 etkin girdileri değişince geçersizleşir ve yenilenir.
