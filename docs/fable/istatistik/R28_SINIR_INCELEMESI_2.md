# R28 sınır hücreleri 2: L14, L31, L32, L53

Kapsam: yalnız ölçüm ve rapor; oyun kodu ve verisi değiştirilmedi (oyun-son, dal f4/s_ist, HEAD 909d7cb). **Bu genişletilmiş ölçüm özgün R28 kabul testinin yerine geçmez**; özgün koşunun (OFF=997000000, N=200) ihlalleri olduğu gibi durur. Burada yalnız ihlalli hücreler yeni bağımsız tohumlarla yeniden ölçüldü.

## Protokol (R28_SINIR_INCELEMESI.md ile aynı, değiştirilmedi)
N=1000 yeni tohum (faz 1, OFF=995000000); tohum kümelemeli bootstrap %95 GA (4000 yineleme, rng 20261201). GA tamamen bantta: gürültü; tamamen dışında: gerçek mekanik sapma; sınırı kesiyorsa +1000 tohum (faz 2, OFF=996000000, N=2000) ve bir kez daha; hâlâ kesiyorsa "belirsiz (N=2000)". Bantlar (R28_HEDEFLERI.json): boran uzmanlık skoru [47, 57]; eşleme sert kapı [25, 75]. Tohum başına 4 savaş (eşleme) veya 56 savaş (uzmanlık).

## Sonuçlar

| Hücre | Özgün N=200 | Ölçüm | N tohum / savaş | Nokta | %95 GA | Karar |
|---|---|---|---|---|---|---|
| L14 boran uzmanlık (üst 57) | 57.9 | faz 1 | 1000 / 56000 | 58.27 | [57.10, 59.47] | **gerçek mekanik sapma** |
| L31 boran uzmanlık (alt 47) | 46.7 | faz 1 | 1000 / 56000 | 47.72 | [46.57, 48.89] | belirsiz |
| | | faz 2 | 2000 / 112000 | 48.34 | [47.54, 49.12] | **gürültü** |
| L31 agu-boran / standard4 (agu skoru, üst 75) | 77.6 | faz 1 | 1000 / 4000 | 71.97 | [69.88, 74.00] | **gürültü** |
| L32 boran uzmanlık | 46.9 | faz 1 | 1000 / 56000 | 47.89 | [46.77, 49.05] | belirsiz |
| | | faz 2 | 2000 / 112000 | 48.37 | [47.59, 49.20] | **gürültü** |
| L53 boran uzmanlık | 46.0 | faz 1 | 1000 / 56000 | 47.37 | [46.14, 48.58] | belirsiz |
| | | faz 2 | 2000 / 112000 | 46.79 | [45.95, 47.60] | **belirsiz (N=2000)** |
| L53 sur-yaran / standard4 (sur skoru, üst 75) | 79.4 | faz 1 | 1000 / 4000 | 80.15 | [78.60, 81.65] | **gerçek mekanik sapma** |

Notlar:
- L14 boran: SE 0.60; GA alt ucu sınırın 0.10 puan üstünde (sapma 1.27, GA [0.10, 2.47]); küçük ama GA'sı tamamen bant dışı. Zafer %58.2, beraberlik %0.12.
- L53 boran uzmanlık: N=2000 noktası sınırın 0.21 puan altında, GA sınırı kesiyor (SE 0.42); kural dışı kaba normal yaklaşımla bant dışı olasılığı yaklaşık 0.69. Protokolde "gerçek sapma" ilan edilemez.
- L31 ve L32 boran N=2000'de bantta (alt uçlar 47.54 ve 47.59, sınıra 0.5 puan); özgün 46.7 ve 46.9 gürültüydü (kazananın laneti ile uyumlu).

## Ek: ihlal eden eşlemelerin büyüklüğü ve rare7 karşılığı

| Eşleme | Katman | Nokta | %95 GA | Sınır | Nokta − sınır (GA) | Karar |
|---|---|---|---|---|---|---|
| L31 agu-boran | standard4 | 71.97 | [69.88, 74.00] | 75 | −3.03 ([−5.12, −1.00]) | gürültü (özgün ihlal gürültüydü) |
| L31 agu-boran | rare7 | 66.58 | [64.40, 68.78] | 75 | −8.42 | bantta |
| L53 sur-yaran | standard4 | 80.15 | [78.60, 81.65] | 75 | **+5.15 ([+3.60, +6.65])** | gerçek mekanik sapma |
| L53 sur-yaran | rare7 | 38.95 | [36.88, 41.10] | 25 / 75 | bantta (alt sınırdan +13.95) | bantta; tercih bandı [35, 65] içinde |

L53 sur-yaran: standard4 ile rare7 arasında yaklaşık 41 puanlık fark var (80.2 vs 39.0); yani sapma ekipman kademesine bağlı (standard4 +4 donanımda sur'un yaran karşısındaki üstünlüğü aşırı, rare7'de dengeli). Düzeltme hedefi: L53 standard4 sur-yaran, yaklaşık 5 puanlık (GA 3.6–6.7) azaltma; rare7 değerine dokunmamak gerekir (38.95, rare7 tarafında zaten sınırdan uzak; aşırı düzeltme rare7'yi 25'e yaklaştırabilir). Ayrıca L14 boran uzmanlık için küçük (~1.3 puan) bir aşım var.

Ham sayımlar (zafer/yenilgi/beraberlik) `r28_sinir2_ham.json` `sayimlar` altında. Tüm kararlar tohum başına dayanıklı SE ile uyumlu (analitik ve bootstrap SE `r28_sinir2_ham.json` içinde).

## Komutlar ve tohumlar
```
test/denge/istatistik/r28_sinir2_calistir.sh 1            # L14 L31 L32 L53, OFF=995000000
LEVELS="31 32 53" test/denge/istatistik/r28_sinir2_calistir.sh 2   # OFF=996000000
python3 -I test/denge/istatistik/r28_sinir2_analiz.py /home/claude/wt4/s_ist_ham docs/fable/istatistik/r28_sinir2_ham.json
```
Altta yatan koşu: `cd test/denge; LEVEL=<L> N=1000 OFF=<off> nice -n 10 node r28_actual.mjs ../../oyun-son`. Ham satır dosyaları depo dışında `/home/claude/wt4/s_ist_ham/` (commit edilmedi). Tohum başına bot tohumları OFF+2n, OFF+2n+1. Faz 2 yalnız faz 1'de belirsiz çıkan hücreler (L31, L32, L53 boran uzmanlık) için koşuldu; L14 ve iki eşleme hücresi faz 1'de karara bağlandı.
