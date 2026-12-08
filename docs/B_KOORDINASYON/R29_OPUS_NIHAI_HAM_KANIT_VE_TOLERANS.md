# R29 REV04 — Opus nihai teslimi, GPT ham kanıt yeniden hesaplama ve tolerans değerlendirmesi (08.12.2026)

Kullanıcı R29 işini ve önceki %1–2 toleransına göre sonucu değerlendirmeyi istedi. Mevcut REV04 eşikleri/ölçüm hakları değiştirilmedi. Yeni savaş simülasyonu yok; aşağıdaki hesaplar mevcut geliştirici ham kayıtları üzerinden bağımsız aritmetik yeniden hesaplamadır, P8/P9-D veya ürün kabulü değildir. Tek ürün entegratörü Neon, aktif ürün/Opus dallarına yazılmadı.

## Teslim kimliği ve bütünlük

- Opus dalı `claude/opus-55-developer-prep-5qkdws @ 5b59d750d5be7b4427a352b0321e1d6f0375febd` son commit GitHub'dan doğrulandı.
- Kullanıcı eki KORANT_V51_OPUS_R2829_REV04_TEKNIK_TESLIM.zip: 24.929.233 bayt, SHA-256 b4a5e22769d7cb1a8518a3b9f56e54856c77c134eb6d58274a0137aaaab8f6b4; CRC temiz; MANIFEST.json 86/86 boyut ve hash; SHA256SUMS.txt 86/86; toplam 88 dosya (manifestler dahil). İç ham JSON arşivi: HAM_JSON_SHA256SUMS ile 108/108 eşleşti, eksik/fark 0.
- Nihai son kontrol logu 10/10 RC0 raporlar; bunlar Opus'un testleri, GPT bunları gerçek repo ortamında yeniden çalıştırmadı.
- T1 sonuc.json ve 108 sıkıştırılmış ham savaş JSON dosyasındaki rows alanı üzerinden her protokol 54 seviye, 2.419.200 ölçüm savaşı, toplam 4.838.400 kayıt tekrar sayıldı. (Turnuva seçim savaşları bu toplama dahil değil.) Eşleşme hücresi w/d/n/skor ile uzmanlık skor/zafer/beraberlik yeniden hesaplandı; 6048 eşleşme + 864 uzmanlık hücresinin özetlerle farkı 0. Satır kimliği tekrar kontrolünde fark 0. Bu, oyun motorunu yeniden çalıştırmak değildir. Tohum/koşucu/bağımsızlık tüm kapıları yeniden doğrulanmış sayılmaz.

## Kabul — yürürlükteki REV04

Kaynak: integration B2_KARAR_REV04_KABUL.md §2; 2994/3024 ana eşleşme bandı [23,77]; tümü [20,80] mutlak. 424/432 uzmanlık ana koşul; tümü mutlak merkez ±9, win_min−4, draw_max+4. En fazla 30/3024 (%0,9921) ve 8/432 (%1,8519) ana bant dışı, mutlak sınır istisnası 0.

R28: ana eşleşme dışı 1, mutlak 0; uzmanlık ana dışı 1, mutlak 0; geliştirici PASS.
R29: ana eşleşme dışı 6/3024 (%0,1984), ana uzmanlık dışı 3/432 (%0,6944). Sayı toleransı geçer; mutlak eşleşme dışı 4 ve mutlak uzmanlık dışı 2 nedeniyle FAIL.

| Seviye/hücre | Skor | Mutlak sınırdan yüzde puan farkı |
|---|---:|---:|
| Sv17 otaci-alaz standard4 | 80,875 | 0,875 |
| Sv34 boran | 42,13392857 | 0,86607143 |
| Sv43 agu-nisanci standard4 | 80,75 | 0,75 |
| Sv64 sur-boran standard4 | 81,75 | 1,75 |
| Sv65 nisanci | 41,90178571 | 1,09821429 |
| Sv65 otaci-alaz standard4 | 0,5 | 19,5 |

Sadece tanısal varsayım: mutlak duvarlara ilave 1 yüzde puan verilse üç, 2 yüzde puan verilse bir ihlal kalır. Bu ek tolerans mevcut REV04 değildir ve kabulü değiştirmez; iki puan ile dahi sonuç FAIL.

## Sv65 kök neden ve çözüm sınırı

Sv65 standard4 otaci-alaz: ham 800 savaşta Otacı 4 zafer, Alaz 796, beraberlik 0; dört taraf/halk varyantında kayıt 200'er. NT40 seçim matrisi (tanısal, resmî N200 ölçümü değil) Otacı profili satır, Alaz default/alt/offense sütun:
- default: 65 / 61,875 / 25,625
- alt: 1,25 / 1,25 / 5
- offense: 65 / 61,875 / 25,625
Resmî minimax seçimi alt/alt; başka profili sonuç görüldükten sonra seçmek veya güçlü yasal profili dışlamak yasak. Ölü saldırı yuvası gerçek işlev kusuru; ancak H2 A/B Sv65 aynı tohumda v1 %1,25 ve v3 %1,25, dolayısıyla reddedilen yama kritik eşleşmeyi bile iyileştirmemiş; Sv54–60 yeni aşırı güç ve toplam ihlal 2→11. Statik kit kusuru kanıtlı, tek başına düzeltme yeterli değil. Sonuçlar yasal profil/kit ve mevcut fren tablosunun ortak davranışının incelenmesini gerektirir; kit saldırısı ekleme veya tabloyu tek başına ayarlama yeterli çözüm diye sunulamaz.

Öneri: v3 alınmaz, R29 kapısı açık. Mevcut hedefli hak 2/2, tam 1/2; T2 aynı adayla yok. Kullanıcı yeni, sınırlı bir ürün geliştirme kararı verirse kanıtlı kusurun kit/fren etkileşimini gerçek kaynak üzerinden gideren, diğer profiller ve R28 korunacak yeni aday; yeni hedefli çalışma hakkı gerekirse ayrıca açık karar. Eşikleri gevşetmek veya sırf PASS için yeniden kalibre etmek yok. Bu kayıt yeni yetki/hak vermez. Diğer Neon işlerine engel yok; temiz nihai kabul yok.

## Birleşim uyarısı

Neon son ürün 40a059d: kitsecici.js blob 9a0d723639ccdf8414d6a42c4cab42434c16d265, KIT_URUN=2. Opus son 5b59d75: blob e17f84d70f98a39c73885695d7aa6a34c011fb71, KIT_URUN=1. Doğrudan iki kaynak dosyasından teyit. T1 kanıtı KIT_URUN=1 için; Neon mevcut v2 kaynağına doğrudan PASS taşıyamaz. Yetkili entegratör son Ö2 kararı ve tüm etkin girdileri uzlaştırır; önceki GPT birleşik destek indeksi b537ccf geçerli. Opus nihai teknik teslimi tamamlanmış FAIL, B2 kabulü tamamlanmadı. Holdout BLOCKED.