# Codex · B2-02

**BLOCKED / REVIEW · B2-02 H1 düzeltmesi · `B2-H1-20261204`.**
Kaynak `33982bff01aad4227860c38392795d9cd4610d2a` · `team-b/codex-economy`.
Tam aralık sözleşmesi, Kapı 1 ve Kapı 3 geliştirici verisinde geçti. Kapı 2 Sv65 Nadir +7/+5 açık.
[Geçerli geliştirici raporu](koz-h1-duzeltme/README.md) · [Neon devri](koz-h1-duzeltme/NEON.md) · [Devam kaydı](koz-h1-duzeltme/CHECKPOINT.md).

## Önceki H1 kaydı (tarihsel)

**516f610 · REVISION_REQUIRED, GitHub Issue #2.**
`516f61017790711528f212aa52b144ef6d45434e` · `team-b/codex-economy`.
[H1 geliştirici raporu](KOZ_H1_RAPOR.md) ve [ham kanıt](koz-h1-kanit/).
Önceki rapor üç H1 kapısını geliştirici verisinde geçmiş olarak kaydetti. Neon'un sahipliğindeki iki test
uyarlaması ve paket üretimi için ayrı birleşim kaydı raporda. Sonnet doğrulamasının
yürütücüsü Opus. Ortak kayıt ve birleştirme Neon'a ait.

## Önceki denetimler

Neon `80d2632` sonrası [NI-1 ve NI-2(a) koşucu, kanıt ve devam kaydı](NI1_NI2.md).
Neon `d1a35e4` kaydında Dot koşucu `0c24d83` ve ham kanıt `6f23ca0` için kesin kabul verdi.
Dal üzerindeki beş koşucu karması dondurulmuş değerlerle eşleşiyor.
Savaş otoritesi testi `b6bd019` ve
kanıtı `354326f`, yeni Sv65 eşya ölçümü `6e4703b` dalda.
Kök mekanizma, yeni katmanlı savaşlar ve sabit nokta prototipi [Köz kök raporunda](KOZ_KOK_RAPOR.md). Aşağıdaki ilk geliştirici kohortu değerleri ölçüm tarihçesidir.

## Önceden kaydedilen geliştirici ölçüm kapsamı

- İlerleme ve ekonomi. V51 gerçek dispatch/replay ile sekiz uzmanlık,
  dört premium kademesi ve iki halk. Referans politika 70, üretim sınırı
  100. Yerel simülasyon sanal satın alma ve oyun içi cüzdan kullanır.
- Köz. Geliştirici kalibrasyon girdileri, gerçek günlük ekipman anlık
  görüntüleri ve aynı gerçek baskın üzerinden eski/yeni ödül çifti.
  Belirsizlik için oyuncu yörüngesi birimi. ±%5 ve Nadir +7/+5 eşikleri korunur.
- R29 koşucu desteği. Seçim turnuvasının tekil savaşlarını ve ara matrisini
  sakla, yaşanan her savaştan matrisi doğrula. Teknik pilot kabul sayılmaz.
- Gerçek PostgreSQL, Örs ve replay. Kayıt kalıcılığı, eşya tüketimi,
  premium oranları ve eski motor replay sözleşmesi. Savaş otoritesi test
  kaynağında değişiklik için Neon'un dosya ataması gerekir.
- Geliştirici tohumları bağımsız GPT/Dot holdout kapsamının dışındadır.
  B0 başlangıç koşusu tekrar edilmez.

B5 kilitli.

## Geliştirici doğrulaması

- **Sv65 ekonomisi**: `974600001` geliştirici kohortunda sekiz uzmanlık ×
  dört kademe × iki halk, 64/64 yörünge. Ortalama günler sırasıyla 39,50 /
  36,875 / 31,25 / 27,50. Dört gözlenen ortalama ±1 aralığında. Bu ölçüm
  bağımsız kabul değildir.
- **Premium ve Örs**: İki halkta 48 gerçek dispatch/replay/ödül senaryosu.
  Maden tahsili, XP/akçe/drop, aktif/süresi dolmuş üyelik, Bronz alımı,
  uzatma ve hak sınırı denetlendi. PostgreSQL/HTTP 8/8, ayrıca PG içeren
  hedefli sözleşme seçimi 5/5, yapay alıcı ve bakiye 3/3. Örs V22 ve V36
  ekonomi kontrolleri geçti. 1.024 replay eşleşti.
- **R29 koşucu**: Yeni ham kayıtta seçim turnuvasının satırları ve ara
  matrisi birlikte tutuluyor. Sv12 teknik örneğinde 10 seçim tohumu ve
  20.160 tekil turnuva savaşı doğrulandı, değiştirilmiş tohum ve matris
  negatif kontrolleri reddedildi. Tam birleşik kabul koşusu yapılmadı.
- **Köz eşya kalibrasyonu**: `975600001` ve `975600002` ile 9.216 gerçek
  savaş. Nadir +7/+5 %95 GA Sv30 1,257–1,280, Sv50 1,221–1,243,
  Sv65 1,141–1,159. Sv65 hedefin alt sınırını kesiyor.
- **Toplam Köz**: `977600001` girdisiyle 64 oyuncu yörüngesi, 1.152 anlık
  görüntü ve 73.728 gerçek baskın. 185 eski ödül olayı. Eski toplam 8,671875,
  yeni toplam 21,706265625. Yeni/eski 2,5031, %95 GA 1,3216–9,9810.
  Kabul bandı 0,95–1,05. Ölçüm aralık dışında.
- **Köz katsayı taraması**: Mevcut 82.944 ham ödeme bire bir yeniden
  hesaplandı. 825 toplam nokta adayı, 44 birleşik eşya ve toplam nokta adayı.
  En yüksek eşya marjlı örnek `bonusCap=32, lo=0.27, kap=2.5`. Toplam
  nokta tahmini 0,9941, %95 GA 0,5178–3,6528. Sv30 ekipman %95 GA
  1,2720–1,3012. Katsayı için yeterli güven yok. `katki.js` değişmedi.
- **Opus CX-1**: `1f5c20d` aracı, `976600001` tohumuyla Sv12/15/19,
  iki rakip ve 6.144 gerçek savaş. Jamadar ve hançer karşılaştırmasında
  stat/kit sabit. Silah ek özellik tohumları eşlenmeden Jamadar farkı
  5,47–17,97 yüzde puan. Eşlendiğinde altı eşleşmenin beşinde %95
  aralık sıfırı kesiyor. Sv15 Boran farkı +4,69 yp (%95 GA 0,78–9,38).
  Üretim silah tablosu korunuyor. Neon/Opus için kanıt, R29
  fikstürlerindeki varsayılan ek özellik eşlemesini ayrı incelemeye açar.
- **B3 hazırlığı**: Ayrı yerel `team-b/b3-test` dalında ekran kimliği,
  aday SHA, çözünürlük, dil, durum ve kanıt karmasıyla checkpoint prototipi.
  N1 dış süre tavanları yerine durgunluk izleme. B3 kapsam kaydı ve
  teknik kapı olmadan üretim veya entegrasyon yapılmaz.

[Ham kanıt, komut ve SHA-256 manifesti](kanit/). B0/B1 sonuçları yeniden
üretilmedi. B2 birleşik kabulü için Opus'un mühürlü aday SHA'sı ve
Neon'un birleşik aday kaydı bekleniyor. Birleşik koşuyu Opus'un Sonnet alt
ajanı, bağımsız holdout'u GPT/Dot yürütür. Savaş otoritesi testinin
yeni kanıtı NI-1 kaydında.

## Tarihsel devam bağlantıları

Önceki H1 kayıt noktaları, geliştirici tohumları, komutlar ve karmalar
[H1 kanıt dizininde](koz-h1-kanit/README.md). Güncel devam bilgisi yukarıdaki düzeltme kaydındadır.
NI-1 ve NI-2(a) devam kaydı [ayrı dosyada](NI1_NI2.md).
