# R28 sınır hücreleri: istatistiksel gürültü mü, mekanik sapma mı?

Kapsam: yalnız ölçüm ve rapor. Oyun kodu ve verisi (oyun-son/, sunucu/, tools/) değiştirilmedi. oyun-son, özgün kabulün kaynak kaydıyla (4a304b2) birebir aynıdır (`git diff 4a304b2 HEAD -- oyun-son` boş).

**Bu genişletilmiş ölçümler özgün R28 kabul testinin yerine geçmez.** Özgün kabul (54 seviye x 200 tohum, OFF=981000000) olduğu gibi durur ve 4 ihlalini kaydeder. Burada yalnız o 4 hücre, yeni bağımsız tohumlarla yeniden ölçüldü; amaç ihlallerin yorumudur. Bu sonuçlar kabul sonucunu "geçti" yapmaz.

Görevde "L27, L44, L45, L54, L57 civarı" denmişti. Özet dosyasından kesinleşen seviyeler: **L27, L45, L54, L57** (L44 değil; nisanci ihlali L45'te).

## Yöntem (önceden tanımlı, sonuca göre değiştirilmedi)

- Ölçüm: `LEVEL=<L> N=1000 OFF=991000000` (faz 1). Belirsiz çıkan seviyeye ek `OFF=992000000` ile 1000 tohum (faz 2), birleştirilip N=2000. Özgün kabulün tohumları (OFF=981000000, n<200) ile çakışma yok.
- Sayım tanımı `test/denge/r28_ozet.py` ile aynı: skor = 100*(zafer+0.5*beraberlik)/savaş. Eşleme hücresi = (a, b, katman) için a tarafının skoru (tohum başına 4 savaş: taraf değişimi x halk). Uzmanlık = o yolun a!=b tüm savaşlarındaki skoru (tohum başına 56 savaş).
- Bağımlılık: kümeleme birimi tohum. Tohum başına skor ortalaması üzerinden **küme bootstrap**, 4000 yineleme (rng tohumu 20261201), yüzdelik %95 GA. Analitik küme-dayanıklı SE ile çapraz kontrol edildi (aşağıda). Aynı tohumun savaşları ciddi ölçüde bağımlı: bir eşleme hücresinde tasarım etkisi (küme varyansı / bağımsız-savaş binom varyansı) ölçülen 224 hücrede medyan 1.82 (aralık 0.59–2.48; sınıra yakın üç hücrede 2.2); uzmanlıkta medyan 2.56 (1.67–8.46; L45 nisanci 6.3). Yani savaşları bağımsız sayan Wilson GA'ları (r28_ozet.py'deki) dar kalırdı.
- Karar kuralı: GA tamamen bandın içinde ise "gürültü (gerçek değer bantta)", tamamen dışında ise "gerçek mekanik sapma", sınırı kesiyorsa "belirsiz" (N=2000'e genişlet, kural bir kez daha; hâlâ kesiyorsa "belirsiz (N=2000)"). Bant: eşleme sert kapı [25, 75]; nisanci uzmanlık skoru [47, 57].

## Sonuçlar

| Hücre | Özgün (N=200) | Ölçüm | N (tohum / savaş) | Nokta | %95 GA (küme bootstrap) | SE | Karar |
|---|---|---|---|---|---|---|---|
| L27 agu-boran / standard4 (agu skoru) | 76.0 | faz 1 | 1000 / 4000 | 74.20 | [72.15, 76.20] | 1.03 | belirsiz |
| | | faz 2 (birleşik) | 2000 / 8000 | 74.86 | [73.42, 76.24] | 0.71 | **belirsiz (N=2000)** |
| L45 nisanci uzmanlık skoru | 46.0 | faz 1 | 1000 / 56000 | 48.52 | [47.50, 49.54] | 0.52 | **gürültü (gerçek değer bantta)** |
| L54 otaci-boran / rare7 (otaci skoru) | 23.8 | faz 1 | 1000 / 4000 | 29.38 | [27.25, 31.57] | 1.10 | **gürültü (gerçek değer bantta)** |
| L57 bozan-boran / rare7 (bozan skoru) | 24.6 | faz 1 | 1000 / 4000 | 23.35 | [21.45, 25.30] | 0.99 | belirsiz |
| | | faz 2 (birleşik) | 2000 / 8000 | 23.88 | [22.56, 25.29] | 0.71 | **belirsiz (N=2000)** |

Ham sayımlar `r28_sinir_ham.json` içinde (`sayimlar`): L27 faz 1 agu 2968 / boran 1032 (beraberlik 0), faz 2 agu 3018 / boran 976 / beraberlik 6; L54 faz 1 otaci 1174 / boran 2824 / beraberlik 2; L57 faz 1 bozan 932 / boran 3064 / beraberlik 4, faz 2 bozan 976 / boran 3024; L45 nisanci 27146 zafer / 28804 yenilgi / 50 beraberlik. Uzmanlıkta zafer ve beraberlik kapıları da sağlanıyor (zafer %48.5, beraberlik %0.09; alt sınırlar 40 ve 15).

Yorum (kural dışı, bilgi amaçlı):

- **L45 nisanci** ve **L54 otaci-boran**: özgün ihlaller gürültüydü. Yeni ölçümde GA tamamen bantta. Özgün değerler (46.0 ve 23.8) sırasıyla yaklaşık 2.2 ve 2.3 SE (N=200 SE'si ile) aşağıda kalmış; 3456 kapı arasından en uç hücrelerin seçilmesi (kazananın laneti) ile uyumlu. L45 nisanci GA alt ucu (47.50) sınırın yalnız 0.5 puan üstünde: bant içinde ama kenarda.
- **L27 agu-boran** ve **L57 bozan-boran**: gerçek değer sınırın hemen yanında. N=2000 GA'ları sınırı kesiyor, kural gereği "belirsiz (N=2000)" kalıyor. Kural dışı, kaba bir normal yaklaşımla gerçek değerin bant dışında olma olasılığı: L27 için yaklaşık 0.42 (nokta 74.86, sınıra 0.14 puan), L57 için yaklaşık 0.94 (nokta 23.88, sınırın 1.12 puan altında). Yani L27 sınırda bir yazı-tura; L57 büyük olasılıkla bantın yaklaşık 1 puan altında ama bu protokolde "gerçek mekanik sapma" ilan edilemez. Bu olasılıklar önceden tanımlı kuralın parçası değildir. L57 etkisi büyüklük olarak küçüktür (yaklaşık 1 puan).
- Analitik küme-dayanıklı SE ile bootstrap SE örtüşüyor (ör. L27 N=2000: 0.72 ve 0.71).

## Çoklu karşılaştırma bağlamı

Özgün kabulde 54 seviye x (56 eşleme sert kapısı + 8 uzmanlık skor bandı) = **3456 kapı** vardı (3024 eşleme + 432 uzmanlık; zafer/beraberlik alt kapıları ayrıca). Gözlenen ihlal: 4 (3 eşleme, 1 uzmanlık).

Kaba hesap (kaynak: `NIHAI_R28_HAM_OZET.json` dağılımı; N=200 için hücre başına 800 savaş ve uzmanlıkta 11200 savaş; SE, ölçülen tasarım etkisi medyanıyla büyütülmüş binom SE'si: eşleme sınır yakınında yaklaşık 2.2–2.4 puan, uzmanlık medyanı yaklaşık 0.75 puan; normal yaklaşım):

Bir hücrenin **gerçek** değeri sınırdan d puan içeride ise N=200'de ihlal gözleme olasılığı:

| d (puan) | 0 | 0.5 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|---|
| Eşleme (SE yaklaşık 2.15) | %50 | %41 | %32 | %18 | %8 | %3 | %1 |

| d (puan) | 0 | 0.25 | 0.5 | 1 | 1.5 | 2 |
|---|---|---|---|---|---|---|
| Uzmanlık (SE yaklaşık 0.75) | %50 | %37 | %25 | %9 | %2.3 | %0.4 |

Özgün özette, gözlenen değeri sınırdan d puandan az içeride olan hücre sayısı (gözlenen değer gerçek değerin yerine konarak; kaba):

| | d<1 | d<2 | d<3 | d<5 |
|---|---|---|---|---|
| Eşleme (3024 kapı) | 3 | 8 | 17 | 59 |
| Uzmanlık (432 kapı) | 8 | 32 | 85 | 430 |

Bu dağılımla, hücreleri gözlenen değerlerinde "gerçek" kabul edip N=200 gürültüsüyle yeniden örneklersek, bandın içinde görünen hücrelerden yaklaşık **5.8** eşleme ve **2.3** uzmanlık hücresinin (toplam yaklaşık 8) yalnız gürültüyle sınırı aşması beklenir. Gözlenen 4 ihlal bu beklentinin altında; yani gerçek mekanik sapma olmasa bile bu kadar ihlal şaşırtıcı değil. Hesap hangi hücrenin gürültü olduğunu söylemez; yalnız "3456 kapıda 0 ihlal beklemek gerçekçi değildi, tek tek N=1000 yeniden ölçüm gerekiyordu" sonucunu verir. Uyarı: yaklaşım kaba (gözlenen değer = gerçek değer varsayımı, normal yaklaşım, tek medyan tasarım etkisi; uzmanlık hücreleri arasında tasarım etkisi 1.7–8.5 değişiyor; gözlenen yayılım gürültü içerir). Ayrıca 4 hücre, yeniden ölçüm için ihlal olduğu için seçildi; yeniden ölçümler bu seçimden bağımsız tohumlardır, dolayısıyla kazananın laneti yeniden ölçümlere bulaşmaz, ama özgün N=200 değerlerinden daha az uç olmaları beklenir (gözlendi).

## Komutlar ve tohumlar

Not: görevdeki komut depo kökünden çalışmaz (araç `evidence/` dizinini çalışma dizinine göre okuyor). Aynı araç `test/denge` içinden çalıştırıldı:

```
cd test/denge
LEVEL=<L> N=1000 OFF=991000000 nice -n 10 node r28_actual.mjs ../../oyun-son > L<L>_off991000000_n1000.json   # L = 27 45 54 57
LEVEL=<L> N=1000 OFF=992000000 nice -n 10 node r28_actual.mjs ../../oyun-son > L<L>_off992000000_n1000.json   # yalnız belirsiz çıkan 27 ve 57
```

Tek komutla yeniden üretim (devam ettirilebilir, en çok 2 paralel; ham satırlar depo dışında `/home/claude/wt3/a_r28_ham`, yaklaşık 27 MB x 6 dosya, commit edilmedi):

```
test/denge/istatistik/r28_sinir_tumu.sh
```

Betikler: `test/denge/istatistik/r28_sinir_calistir.sh` (koşu), `r28_sinir_analiz.py` (küme bootstrap, karar kuralı, çoklu karşılaştırma), `r28_sinir_tumu.sh` (ikisini zincirler). Çıktı: `docs/fable/istatistik/r28_sinir_ham.json`.

Tohumlar: faz 1 OFF=991000000, faz 2 OFF=992000000, tohum başına bot tohumları `OFF+2n` ve `OFF+2n+1` (n = 0..999), bootstrap rng tohumu 20261201. Özgün kabul OFF=981000000, n<200.

Çalışma notları: koşular başka işlerle çakışan yükte (yük ortalaması 7–11) yaklaşık 20–70 dk sürdü; faz 2 sırasında ortam yeniden başladığında üst süreç öldü ama iki ölçüm kendi kendine tamamlandı (çıktılar eksiksiz; analiz her hücrede 1000 tohum x 4 savaş sayısını doğruladı).
