# Korant V51 B ekibi · B0 R28/R29 başlangıç ölçümü

**Ölçüm tamamlandı.** R28 ve R29 için Sv12–65 kapsamının tamamı doğrulandı.
Her protokolde 54 seviyenin her biri 200 bağımsız tohum ve 44.800 ölçüm
savaşı içeriyor. Kaynak girdileri Motor 91 ve `3a070cd` ile eşleşiyor.

| Protokol | Seviyeler | Ölçüm savaşı | Kurulum turnuvası savaşı | Zorunlu ölçüt ihlali |
| --- | ---: | ---: | ---: | ---: |
| R28 | 54/54 | 2.419.200 | — | 1 |
| R29 | 54/54 | 2.419.200 | 1.088.640 | 319 |
| Toplam | 108/108 kayıt noktası | 4.838.400 | 1.088.640 | 320 |

Toplam 5.927.040 savaş yürütüldü. R29’da seviye başına bir kurulum
turnuvası, turnuva başına 10 tohum ve 20.160 savaş doğrulandı. Bu sayılar
kaydedilmiş savaş sayaçlarının ölçüm satırı sayısıyla karşılaştırılmasına
dayanır. R29 ham çıktısı turnuva seçimlerini ve profil baskınlık puanlarını
içeriyor. Bu sürümde turnuvanın her savaşına ait satırlar ve ara maç matrisi
kaydedilmemişti.

- **R28** kapsamında tek zorunlu ihlal Sv61 Boran uzmanlık skoru (%46,55, alt
  eşik %47). Tercih bandı dışında 266 eşleşme var.
- **R29** kapsamında 210 sert eşleşme, 108 uzmanlık ve bir ilk hamle ihlali
  var. Sv26 ilk hamle skoru %44,09, kabul aralığı %45–55. Korunan özgün
  koşu özeti ilk hamleyi ayrıca eşik ihlali olarak saymadığı için 318 ihlal
  gösterir. Tercih bandı dışında 712 eşleşme var.
- Genel beraberlik eşiği ihlali yok. 4.838.400 ölçüm satırında 45 aktör
  hamlesi sınırı korundu.

## Girdiler ve kanıt

R28 tohum tabanı `982000000`, R29 tohum tabanı `987000000`. R29 seçimleri
`OFF + Sv × 100000`, ölçümleri bu değerin 50.000.000 üzerindeki tabanla
hesaplandı. [Koşu manifesti](kosu.json).

Her seviye ve protokol için her tohum, farklı uzmanlık çifti, iki ekipman
katmanı ve dört taraf/halk sıralaması denetlendi. 108 dosyanın tümü özgün
kayıt noktalarından alındı. Sonraki doğrulama ve paketleme adımlarında
simülasyon yeniden çalıştırılmadı. B2 başlamadı.

- [Seviye başına kapsam ve sayaçlar](seviyeler.csv)
- [Zorunlu ölçüt ihlallerinin tam listesi](ihlaller.csv)
- [Özgün R28 özeti](r28_ozet.txt) ve [özgün R29 özeti](r29_ozet.txt)
- [Sıkıştırılmış ham kayıt noktaları](ham/), [koşu ilerlemesi](ilerleme.txt) ve [seviye günlükleri](seviye-gunlukleri.tar.gz)
- [Dosyaların SHA-256 manifesti](SHA256SUMS) ve [açılmış ham JSON karmaları](SHA256SUMS.ham)

Arşivleri ve rapor dosyalarını doğrulamak için bu dizinde
`sha256sum -c SHA256SUMS` çalıştırılabilir.
