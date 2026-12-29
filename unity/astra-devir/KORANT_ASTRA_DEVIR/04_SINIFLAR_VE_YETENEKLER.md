# 4. Sınıflar, uzmanlıklar ve yetenekler

## 4.1 Dosyalar
`veri/siniflar.json` (sınıf, uzmanlık, ağaç), `veri/nitelikler.json`, `veri/sinif_seviye.json` ve `tablolar/sinif_seviye.csv` (4 sınıfın 1-65 her seviyedeki çıplak değerleri), `veri/yetenekler.json` (155 oyuncu yeteneği), `veri/durumlar.json` (33 durum).

## 4.2 Sınıf temelleri
| | Savaşçı | Suikastçı | Şifacı / Şaman | Büyücü |
|---|---|---|---|---|
| Can (Sv1 + seviye başına) | 440 + 46 | 260 + 24 | 320 + 32 | 250 + 25 |
| Saldırı | 30 + 3,2 | 34 + 3,6 | 22 + 2,2 | 10 + 1 |
| Büyü | - | - | 28 + 3 | 38 + 4 |
| Savunma | 28 + 2,9 | 15 + 1,5 | 20 + 2 | 13 + 1,3 |
| Kritik şansı | %8 | %18 | %6 | %10 |
| Taban nitelik (Güç/Day./Çev./Zekâ/Büyü) | 65/65/60/50/50 | 60/60/70/50/50 | 60/60/55/65/55 | 50/55/60/60/70 |
| Taban mana, Zekâ başına mana, yenilenme | 50, 2, %10 | 55, 2, %10 | 85, 3, %13 | 95, 3, %12 |
| Zırh | Levha | Deri | Zincir | Kumaş |

## 4.3 Nitelikler
- Her seviye **3 nitelik puanı** verir (seviye 65'te 192). Dağıtımı sıfırlamak 200 x seviye akçedir.
- **Taban nitelik yalnız kuşanma şartında sayılır**, değer vermez. Aşağıdaki kazançlar dağıtılan puan ve eşyadan gelen puan içindir.

| Nitelik | Etkisi |
|---|---|
| Güç | **Savaşçı:** her puan, silah saldırısının %3,156'sı kadar saldırı. **Şifacı:** her puan 3 saldırı. Öbürlerine etkisiz |
| Dayanıklılık | Dağıtılan her puan **15 can**. Eşyadan gelen her puan sınıf ve seviyeye göre değişen can (aşağıda). İkisi de 0,3 savunma |
| Çeviklik | **Suikastçı:** her puan 3 saldırı ve %0,05 kritik. Öbürlerine etkisiz |
| Zekâ | Mana (2 ya da 3). **Şifacı:** ayrıca 2 büyü |
| Büyü Gücü | **Büyücü:** her puan 3 büyü. Öbürlerine etkisiz |

**Silah saldırısı (Güç hesabı için)** = sağ el silahının üstünde yazan saldırı + sol eldeki silahın yarısı; yalnız kuşanma şartı tutan silahlar. Tek el x1,5 çarpanı buraya girmez.
Örnek: 200 saldırılı silahla 100 Güç = 200 x 0,03156 x 100 = 631,2 saldırı.

**Eşyadaki 1 Dayanıklılığın canı** (aralığın başı → sonu, arası doğrusal; aralık geçişinde düşmez):
| Seviye | Savaşçı | Suikastçı, Şifacı | Büyücü |
|---|---|---|---|
| 1-20 | 3 → 7 | 2 → 5 | 1,5 → 4 |
| 21-35 | 7 → 12 | 5 → 9 | 4 → 7 |
| 36-50 | 12 → 17 | 9 → 13 | 7 → 10 |
| 51-58 | 16 → 19 (17'nin altına inmez) | 12 → 15 (13'ün altına inmez) | 9 → 11 (10'un altına inmez) |
| 59-65 | 18 → 22 (19'un altına inmez) | 14 → 18 (15'in altına inmez) | 10 → 13 (11'in altına inmez) |

## 4.4 Karakter değerleri
L = seviye − 1. "Nitelik" = dağıtılan + eşya.
```
can     = ((taban + artış x L + dağıtılan Day. x 15 + eşya Day. x eşya canı + eşya can) x (1 + can %)) x hesap bonusu + yoldaş canı
saldırı = ((taban + artış x L + Güç payı + Çeviklik payı + eşya saldırı) x (1 + saldırı %)) x hesap bonusu x yoldaş
büyü    = ((taban + artış x L + Büyü Gücü payı + Zekâ payı + eşya büyü) x (1 + büyü %)) x hesap bonusu x yoldaş
savunma = ((taban + artış x L + Day. x 0,3 + eşya savunma) x (1 + savunma %)) x hesap bonusu x yoldaş
kritik  = taban + Çeviklik x 0,0005 (yalnız Suikastçı) + eşya + pasif + yoldaş kritiği
kritik hasarı = 1,50 + eşya
```
Yüzdeler: eşya yan statları + takım bonusu + pasifler toplanır. Hesap bonusu = (1 + Şan Divanı seviyesi x 0,02) x (1 + başarım bonusu); yoksa 1. Yuvarlama sırası `dogrulama/korant_hesap.py` içindedir.

**Mana:**
```
kendi manası = yuvarla(taban x (1 + 0,045 x L)) + (dağıtılan ve eşyadan Zekâ) x katsayı
azami mana   = max( yukarı yuvarla(kendi manası x 0,5), kendi manası + eşya manası )
tur başına   = max( 1, yuvarla(azami mana x yenilenme) )
```
**Güç puanı** (gösterge): yuvarla(can x 0,1 + (saldırı + büyü) x 2 + savunma x 1,5 + 100).

## 4.5 Uzmanlık ve yetenek puanı
- **1-9. seviye:** temel saldırı ve sınıf yetenekleri (karakter seviyesiyle kendiliğinden açılır: 3, 5, 8; Suikastçının Kurt Gücü 10).
- **10. seviye:** uzmanlık seçilir. İlk değişim ücretsiz, sonrakiler 500 x seviye x basamak (1-4) akçe.
- 10. seviyeden başlayarak her seviye **2 yetenek puanı** verir. Seviye 65'te toplam 112.
- Puanlar iki ağaca dağıtılır: uzmanlık ağacı ve ortak ağaç. Bir ağaca en çok 60 puan. İkisi birden 60 olamaz: 60 + 52.
- Yetenek, ağacındaki puan "açılma" sayısına ulaşınca **kendiliğinden açılır**. Tek tek yetenek satın alınmaz, yeteneğin kendi seviyesi yoktur.
- Örnek: Hücum ağacına 45 puan veren Savaşçı, açılması 45 ve altındaki bütün Hücum yeteneklerini kullanabilir.
- Bütün puanlar tek ağaca verilirse yetenek, karakterin (9 + açılma puanı / 2). seviyesinde açılır (tek sayıda yukarı yuvarlanır, en az 10): 20 puan Sv19, 40 puan Sv29, 60 puan Sv39.
- Savaşa temel saldırı + seçilen **5 etkin yetenek** girer. Açık pasiflerin hepsi işler. Aynı birikmeyen gruptaki pasiflerden (Engelleme, Mıhlama, Kalkan Duvarı) yalnız en yükseği sayılır.

## 4.6 Temel sayılar nasıl okunur
"saldırı x 1,5 hasar" = fiziksel güç x 1,5, sonra `02_SAVAS_KURALLARI.md` 2.6. "Bekleme 3 tur" = kullandıktan sonraki üçüncü kendi turunda yeniden kullanılabilir. "Rastgele 2 düşman" iki ayrı düşman. "3 kez" vuran yeteneğin her vuruşunun kritiği, kaçınması ve rastgele payı ayrıdır; canı düşüren her vuruş silahın ek hasarını kesin verir. Zararlı durum ise vuruş başına değil, vurulan her hedef için bir kez denenir.

Birden çok etkili bir yeteneğin tam sırası ve bütün alanları `veri/yetenekler.json` → `etkiler` içindedir. Alan adları `veri/sozluk.json` → `etkiAlanlari` içinde açıklanır. **Açıklama metni ile `etkiler` çelişirse `etkiler` doğrudur.**

## 4.7 Bütün oyuncu yetenekleri

Mana sütunu seviye 1 / 20 / 40 / 65 bedelidir; bütün seviyeler CSV dosyasında ve `veri/yetenekler.json` içindedir. "Ağaç puanı", o ağaca verilmesi gereken puandır.
### Savaşçı: sınıf yetenekleri

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Kılıç Darbesi | `w_basic` | baştan | 0 | 0/0/0/0 | Tek düşman: saldırı × 1 hasar. |
| Vuruş | `w_k1` | karakter seviyesi 3 | 2 | 12/22/33/47 | Tek düşman: saldırı × 1,1 hasar; %20 şansla 1 tur Sersemleme. Bekleme 2 tur. |
| Güçlenme | `w_k4` | karakter seviyesi 5 | 4 | 18/33/50/70 | Kendisi: 2 tur Zırh +50 savunma (yalnız fiziksel hasara; birikmez; Kırık Zırh gelince silinir) (kendine). Bekleme 4 tur. |
| Biçme | `w_k3` | karakter seviyesi 8 | 2 | 12/22/33/47 | Tek düşman: saldırı × 1,2 hasar. Bekleme 2 tur. |


### Savaşçı: Hücum ağacı (Zırh Yaran uzmanlığı)

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Yarma | `hucum1` | ağaç puanı 0 | 1 | 9/17/25/35 | Tek düşman: saldırı × 1 hasar, savunmanın %15 kadarını yok sayar; saldırı × 0,1 hasar, savunmanın %100 kadarını yok sayar. Bekleme 1 tur. |
| Şaşırtma | `hucum2` | ağaç puanı 5 | 3 | 15/28/41/58 | Tek düşman: saldırı × 1,5 hasar. Bekleme 3 tur. |
| Kırpma | `hucum3` | ağaç puanı 10 | 2 | 12/22/33/47 | Tek düşman: saldırı × 1,5 hasar, savunmanın %15 kadarını yok sayar. Bekleme 2 tur. |
| Zırh Del | `hucum4` | ağaç puanı 15 | 2 | 12/22/33/47 | Tek düşman: saldırı × 1 hasar, savunmanın %50 kadarını yok sayar. Bekleme 2 tur. |
| Bacak Biçme | `hucum5` | ağaç puanı 20 | 3 | 15/28/41/58 | Tek düşman: saldırı × 1 hasar; %50 şansla 2 tur Sersemleme. Bekleme 3 tur. |
| Derin Kesik | `hucum6` | ağaç puanı 25 | 4 | 18/33/50/70 | Tek düşman: saldırı × 2 hasar. Bekleme 4 tur. |
| Koparma | `hucum7` | ağaç puanı 30 | 3 | 15/28/41/58 | Tek düşman: saldırı × 1,2 hasar, savunmanın %40 kadarını yok sayar. Bekleme 3 tur. |
| Saplama | `hucum8` | ağaç puanı 35 | 3 | 15/28/41/58 | Tek düşman: saldırı × 1,5 hasar, savunmanın %30 kadarını yok sayar. Bekleme 3 tur. |
| Çoklu Sarsıntı | `hucum9` | ağaç puanı 40 | 3 | 15/28/41/58 | Tek düşman: saldırı × 1,6 hasar. Bekleme 3 tur. |
| Geniş Yarma | `hucum10` | ağaç puanı 45 | 4 | 21/39/58/81 | Tek düşman: saldırı × 2 hasar. Bekleme 4 tur. |
| Parçalama | `hucum11` | ağaç puanı 50 | 4 | 18/33/50/70 | Tek düşman: saldırı × 1,4 hasar, savunmanın %50 kadarını yok sayar. Bekleme 4 tur. |
| İleri Saplama | `hucum12` | ağaç puanı 55 | 4 | 18/33/50/70 | Tek düşman: saldırı × 2,5 hasar, savunmanın %30 kadarını yok sayar. Bekleme 4 tur. |
| Kılıç Halesi | `hucum13` | ağaç puanı 57 | 4 | 21/39/58/81 | Tek düşman: saldırı × 2,7 hasar, savunmanın %30 kadarını yok sayar. Bekleme 4 tur. |
| Kılıç Dansı | `hucum14` | ağaç puanı 60 | 4 | 21/39/58/81 | Tek düşman: saldırı × 2,52 hasar, +%20 kritik şansı, savunmanın %30 kadarını yok sayar. Bekleme 4 tur. |


### Savaşçı: Siper ağacı (Sur Bekçisi uzmanlığı)

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Engelleme | `siper1` | ağaç puanı 5 | pasif | - | Savunma +%10 (üst üste binmez: aynı türden yalnız en güçlüsü işler). |
| Direnç | `siper2` | ağaç puanı 10 | pasif | - | Ateş, buz ve yıldırım direnci +%6. |
| Mıhlama | `siper3` | ağaç puanı 15 | pasif | - | Savunma +%15 (üst üste binmez: aynı türden yalnız en güçlüsü işler). |
| Dayanım | `siper4` | ağaç puanı 20 | pasif | - | Ateş, buz ve yıldırım direnci +%12. |
| Taş Duruş | `yeni_tasdurus` | ağaç puanı 25 | 5 | 21/39/58/81 | Kendisi: 3 tur Zırh +100 savunma (yalnız fiziksel hasara; birikmez; Kırık Zırh gelince silinir) (kendine). Bekleme 5 tur. |
| Bağlama | `siper5` | ağaç puanı 30 | 3 | 15/28/41/58 | Tek düşman: saldırı × 0,5 hasar; 2 tur Meydan Okuma (kendine) (yalnız grup savaşında işe yarar; tek başına savaşta düşman zaten sana saldırır). Bekleme 3 tur. |
| Omuz Darbesi | `yeni_omuzdarbesi` | ağaç puanı 30 | 3 | 15/28/41/58 | Tek düşman (yalnız yaratıklar): saldırı × 1,8 hasar. Bekleme 3 tur. |
| Kalkan Duvarı | `siper6` | ağaç puanı 35 | pasif | - | Savunma +%20 (üst üste binmez: aynı türden yalnız en güçlüsü işler). |
| Kışkırtma | `siper7` | ağaç puanı 45 | 4 | 23/43/63/89 | Rastgele 2 düşman: 1 tur Kışkırtılmış (yalnız grup savaşında işe yarar; tek başına savaşta düşman zaten sana saldırır); 2 tur Sağlamlık +%20 (yalnız fiziksel hasara) (kendine). Bekleme 4 tur. |
| Feda | `siper8` | ağaç puanı 60 | 6 | 24/45/66/93 | Tek müttefik: azami canın %35'i kadar şifa. Bekleme 6 tur. |


### Savaşçı: Öfke ağacı (ortak ağaç)

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Güç Toplama | `ofke1` | ağaç puanı 5 | 5 | 21/39/58/81 | Kendisi: 3 tur Güç Artışı +15 Güç (kendine). Bekleme 5 tur. |
| Göz Kırpma | `ofke2` | ağaç puanı 8 | 3 | 15/28/41/58 | Tek düşman: saldırı × 1,5 hasar. Bekleme 3 tur. |
| Şahlanış | `ofke3` | ağaç puanı 10 | pasif | - | Can +%3. |
| Acı Kesici | `ofke4` | ağaç puanı 15 | 2 | 12/22/33/47 | Tek düşman: saldırı × 1 hasar. Bekleme 2 tur. |
| Taşkın Öfke | `ofke5` | ağaç puanı 20 | 5 | azami mananın %50 | Kendisi: azami canın %25'i kadar şifa (kendine). Bedeli azami mananın %50'i. Bekleme 5 tur. |
| Şok Dalgası | `ofke6` | ağaç puanı 28 | 3 | 15/28/41/58 | Tek düşman: saldırı × 1,3 hasar, savunmanın %50 kadarını yok sayar. Bekleme 3 tur. |


### Suikastçı: sınıf yetenekleri

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Hançer Darbesi | `r_basic` | baştan | 0 | 0/0/0/0 | Tek düşman: saldırı × 1 hasar. |
| Ani Saplama | `r_k1` | karakter seviyesi 3 | 1 | 9/17/25/35 | Tek düşman: saldırı × 1,1 hasar. Bekleme 1 tur. |
| Derin Saplama | `r_k3` | karakter seviyesi 8 | 2 | 12/22/33/47 | Tek düşman: saldırı × 1,2 hasar. Bekleme 2 tur. |
| Kurt Gücü | `r_k2` | karakter seviyesi 10 | 4 | 23/43/63/89 | Tüm parti: 2 tur Saldırı Artışı (fiziksel saldırı +%20). Bekleme 4 tur. |


### Suikastçı: Hançer ağacı (Ağu Ustası uzmanlığı)

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Hızlı Saplama | `hancer1` | ağaç puanı 0 | 1 | 9/17/25/35 | Tek düşman: saldırı × 1,5 hasar. Bekleme 1 tur. |
| Çift Saplama | `hancer2` | ağaç puanı 5 | 2 | 12/22/33/47 | Tek düşman: saldırı × 1,5 hasar, savunmanın %25 kadarını yok sayar. Bekleme 2 tur. |
| Seri Dürtme | `hancer3` | ağaç puanı 10 | 2 | 12/22/33/47 | Tek düşman: saldırı × 1,5 hasar. Bekleme 2 tur. |
| Kan Emme | `hancer4` | ağaç puanı 15 | 3 | 15/28/41/58 | Tek düşman: saldırı × 1,2 hasar; azami canın %4'i kadar şifa (kendine). Bekleme 3 tur. |
| Delip Geçme | `hancer5` | ağaç puanı 20 | 2 | 12/22/33/47 | Tek düşman: saldırı × 1,5 hasar, savunmanın %30 kadarını yok sayar. Bekleme 2 tur. |
| Sersemletme | `hancer6` | ağaç puanı 25 | 4 | 18/33/50/70 | Tek düşman: saldırı × 1 hasar; %50 şansla 1 tur Sersemleme. Bekleme 4 tur. |
| Keskin Hamle | `hancer7` | ağaç puanı 30 | 3 | 15/28/41/58 | Tek düşman: saldırı × 2 hasar. Bekleme 3 tur. |
| Kesik Atma | `hancer8` | ağaç puanı 35 | 3 | 15/28/41/58 | Tek düşman: saldırı × 1,2 hasar; 2 tur Kanama. Bekleme 3 tur. |
| Can Sökme | `hancer9` | ağaç puanı 40 | 4 | 18/33/50/70 | Tek düşman: saldırı × 1,5 hasar; azami canın %6'i kadar şifa (kendine). Bekleme 4 tur. |
| Kanlı Pençe | `hancer10` | ağaç puanı 45 | 4 | 18/33/50/70 | Tek düşman: saldırı × 2,5 hasar. Bekleme 4 tur. |
| Gölge Pusu | `hancer12` | ağaç puanı 50 | 5 | 21/39/58/81 | Kendisi: 2 tur Keskinlik (kendine). Bekleme 5 tur. |
| Ölümcül Saplama | `hancer13` | ağaç puanı 55 | 4 | 21/39/58/81 | Tek düşman: saldırı × 3 hasar, +%30 kritik şansı. Bekleme 4 tur. |
| Kör Etme | `hancer11` | ağaç puanı 60 | 3 | 15/28/41/58 | Tek düşman: saldırı × 0,8 hasar; %80 şansla 2 tur Zayıflık; %80 şansla 1 yetenek boyunca Körlük. Bekleme 3 tur. |


### Suikastçı: Yay ağacı (Keskin Nişancı uzmanlığı)

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Ok Atışı | `yay1` | ağaç puanı 0 | 1 | 9/17/25/35 | Tek düşman: saldırı × 1 hasar. Bekleme 1 tur. |
| Ok Yağmuru | `yay2` | ağaç puanı 5 | 3 | 20/37/55/78 | Tüm düşmanlar: saldırı × 0,7 hasar. Bekleme 3 tur. |
| Ateş Oku | `yay3` | ağaç puanı 10 | 3 | 15/28/41/58 | Tek düşman: saldırı × 1,2 ateş hasarı; 2 tur Yanık. Bekleme 3 tur. |
| Zehirli Ok | `yay4` | ağaç puanı 15 | 3 | 15/28/41/58 | Tek düşman: saldırı × 1,2 hasar; 2 tur Zehir. Bekleme 3 tur. |
| Çoklu Atış | `yay5` | ağaç puanı 20 | 3 | 20/37/55/78 | Rastgele düşmanlar: 3 kez saldırı × 0,8 hasar. Bekleme 3 tur. |
| Güdümlü Ok | `yay6` | ağaç puanı 25 | 3 | 15/28/41/58 | Tek düşman: saldırı × 1,4 hasar, savunmanın %30 kadarını yok sayar. Bekleme 3 tur. |
| Tam İsabet | `yay7` | ağaç puanı 30 | 3 | 15/28/41/58 | Tek düşman: saldırı × 2 hasar. Bekleme 3 tur. |
| Yıldırım Oku | `yay8` | ağaç puanı 35 | 3 | 15/28/41/58 | Tek düşman: saldırı × 1,4 yıldırım hasarı; %30 şansla 1 tur Sersemleme. Bekleme 3 tur. |
| Kavisli Atış | `yay9` | ağaç puanı 40 | 4 | 23/43/63/89 | Tüm düşmanlar: saldırı × 1,2 hasar. Bekleme 4 tur. |
| Patlayıcı Ok | `yay10` | ağaç puanı 45 | 4 | 27/50/74/105 | Tüm düşmanlar: saldırı × 1,4 hasar, canı %30 altındaki hedefe +%0 hasar; saldırı × 0,05 ateş hasarı; 2 tur Yanık. Bekleme 4 tur. |
| Engerek Oku | `yay11` | ağaç puanı 50 | 4 | 23/43/63/89 | Rastgele düşmanlar: 3 kez saldırı × 1,4 hasar; %90 şansla 2 tur Zehir. Bekleme 4 tur. |
| Karşı Atış | `yay12` | ağaç puanı 55 | 5 | 21/39/58/81 | Tek düşman: saldırı × 2 hasar, +%50 kritik şansı. Bekleme 5 tur. |
| Gölge Oku | `yay13` | ağaç puanı 60 | 4 | 21/39/58/81 | Tek düşman: saldırı × 3 hasar, savunmanın %30 kadarını yok sayar. Bekleme 4 tur. |


### Suikastçı: İz ağacı (ortak ağaç)

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Saklanma | `iz1` | ağaç puanı 5 | 4 | 18/33/50/70 | Kendisi: 1 tur Sakınma (kendine); 1 tur Görünmezlik (kendine). Bekleme 4 tur. |
| korunma 1 | `iz2` | ağaç puanı 10 | 5 | 21/39/58/81 | Kendisi: 2 tur Zırh +200 savunma (yalnız fiziksel hasara; birikmez; Kırık Zırh gelince silinir) (kendine). Bekleme 5 tur. |
| Sıyrılma | `iz3` | ağaç puanı 15 | pasif | - | Fiziksel vuruşlardan %5 kaçınma şansı. |
| Korunma 2 | `iz4` | ağaç puanı 20 | 6 | 24/45/66/93 | Kendisi: 1 tur Zırh +400 savunma (yalnız fiziksel hasara; birikmez; Kırık Zırh gelince silinir) (kendine). Bekleme 6 tur. |
| Arınma | `iz5` | ağaç puanı 30 | 3 | 15/28/41/58 | Kendisi: zararlı etkileri temizler. Bekleme 3 tur. |
| Hafif Merhem | `iz6` | ağaç puanı 30 | 4 | 18/33/50/70 | Kendisi: azami canın %20'i kadar şifa (kendine). Bekleme 4 tur. |
| Kurt Gözü | `iz7` | ağaç puanı 35 | 5 | 21/39/58/81 | Kendisi: 2 tur Keskinlik (kendine); 2 tur Görüş (görünmez düşmanları görür) (partiye). Bekleme 5 tur. |


### Şifacı / Şaman: sınıf yetenekleri

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Topuz Darbesi | `p_basic` | baştan | 0 | 0/0/0/0 | Tek düşman: saldırı × 1 hasar. |
| Rün Vuruşu | `p_k1` | karakter seviyesi 3 | 1 | 9/17/25/35 | Tek düşman: büyü gücü × 0,7 hasar. Bekleme 1 tur. |
| Minor healing | `p_k2` | karakter seviyesi 5 | 4 | 18/33/50/70 | Kendisi: 100 can kadar şifa. Bekleme 4 tur. |
| Çarpışma | `p_k3` | karakter seviyesi 8 | 2 | 12/22/33/47 | Tek düşman: büyü gücü × 1,2 hasar. Bekleme 2 tur. |


### Şifacı / Şaman: Rün Mührü ağacı (Otacı uzmanlığı)

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Güç Mührü | `kutsama1` | ağaç puanı 0 | 5 | 27/50/74/105 | Tüm parti: 3 tur Güç Artışı +15 Güç. Bekleme 5 tur. |
| Topuz Vuruşu | `kutsama14` | ağaç puanı 2 | 2 | 12/22/33/47 | Tek düşman (yalnız yaratıklar): büyü gücü × 1,4 hasar. Bekleme 2 tur. |
| Zırh Mührü | `kutsama2` | ağaç puanı 5 | 5 | 27/50/74/105 | Tüm parti: 3 tur Zırh +50 savunma (yalnız fiziksel hasara; birikmez; Kırık Zırh gelince silinir). Bekleme 5 tur. |
| Dirilik Mührü | `kutsama3` | ağaç puanı 10 | 5 | 27/50/74/105 | Tüm parti: 3 tur Can Artışı (azami can +250). Bekleme 5 tur. |
| Direnç Mührü | `kutsama4` | ağaç puanı 15 | 5 | 27/50/74/105 | Tüm parti: 3 tur Büyü Direnci (ateş/yıldırım hasarı −%20, yıldırım kilidi −%25). Bekleme 5 tur. |
| Ezici Vuruş | `kutsama15` | ağaç puanı 17 | 3 | 15/28/41/58 | Tek düşman (yalnız yaratıklar): büyü gücü × 2 hasar; %50 şansla 1 tur Zayıflık. Bekleme 3 tur. |
| Demir Kalkan | `kutsama17` | ağaç puanı 21 | 5 | 27/50/74/105 | Tüm parti: 3 tur Zırh +100 savunma (yalnız fiziksel hasara; birikmez; Kırık Zırh gelince silinir). Bekleme 5 tur. |
| Can Artışı | `kutsama7` | ağaç puanı 30 | 6 | 31/58/85/120 | Tüm parti: 3 tur Can Artışı (azami can +750). Bekleme 6 tur. |
| Sarsıntı Dalgası | `kutsama16` | ağaç puanı 37 | 4 | 23/43/63/89 | Tüm düşmanlar (yalnız yaratıklar): büyü gücü × 1,2 hasar. Bekleme 4 tur. |
| Üstün Zırh | `kutsama9` | ağaç puanı 40 | 5 | 27/50/74/105 | Tüm parti: 3 tur Zırh +150 savunma (yalnız fiziksel hasara; birikmez; Kırık Zırh gelince silinir). Bekleme 5 tur. |
| Ulu Can Mührü | `kutsama11` | ağaç puanı 41 | 6 | 31/58/85/120 | Tüm parti: 3 tur Can Artışı (azami can +1000). Bekleme 6 tur. |
| Çelik Zırh | `kutsama18` | ağaç puanı 50 | 5 | 27/50/74/105 | Tüm parti: 3 tur Zırh +200 savunma (yalnız fiziksel hasara; birikmez; Kırık Zırh gelince silinir). Bekleme 5 tur. |
| Ölümsüz Mühür | `kutsama12` | ağaç puanı 54 | 7 | 35/65/96/136 | Tüm parti: 3 tur Can Artışı (azami can +%60). Bekleme 7 tur. |
| Dev Can Mührü | `kutsama13` | ağaç puanı 57 | 7 | 35/65/96/136 | Tüm parti: 3 tur Can Artışı (azami can +1500). Bekleme 7 tur. |
| Kutlu Siper | `kutsama19` | ağaç puanı 59 | 5 | 27/50/74/105 | Tüm parti: 3 tur Zırh +300 savunma (yalnız fiziksel hasara; birikmez; Kırık Zırh gelince silinir). Bekleme 5 tur. |
| Party Buff | `yeni_my3plfjh5h8` | ağaç puanı 60 | 3 | 20/37/55/78 | Tüm parti: 2 tur Can Artışı (azami can +1200). Bekleme 3 tur. |


### Şifacı / Şaman: Kara Rün ağacı (Büyübozan uzmanlığı)

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Işık Darbesi | `lanet1` | ağaç puanı 0 | 1 | 9/17/25/35 | Tek düşman: büyü gücü × 1 yıldırım hasarı. Bekleme 1 tur. |
| Kara Darbe | `lanet14` | ağaç puanı 2 | 2 | 12/22/33/47 | Tek düşman (yalnız yaratıklar): büyü gücü × 1,4 yıldırım hasarı. Bekleme 2 tur. |
| Yavaşlatma | `lanet2` | ağaç puanı 5 | 3 | 15/28/41/58 | Tek düşman: %90 şansla 2 tur Yavaşlık (hız askıda: şu an sırayı etkilemez). Bekleme 3 tur. |
| Zırh Kırma | `lanet3` | ağaç puanı 5 | 3 | 15/28/41/58 | Tek düşman: %90 şansla 3 tur Kırık Zırh. Bekleme 3 tur. |
| Zihin Bulandırma | `lanet4` | ağaç puanı 15 | 3 | 15/28/41/58 | Tek düşman: %80 şansla 2 tur Büyü Kırığı −30 Büyü Gücü. Bekleme 3 tur. |
| Gölge Patlaması | `lanet15` | ağaç puanı 17 | 3 | 15/28/41/58 | Tek düşman (yalnız yaratıklar): büyü gücü × 2 yıldırım hasarı. Bekleme 3 tur. |
| Mana Sökme | `lanet6` | ağaç puanı 25 | 4 | 18/33/50/70 | Tek düşman: hedefin 720 manasını siler. Bekleme 4 tur. |
| Büyü Bozma | `lanet7` | ağaç puanı 30 | 4 | 18/33/50/70 | Tek düşman: hedefin 2 güçlendirmesini söker. Bekleme 4 tur. |
| Uyutma | `lanet8` | ağaç puanı 35 | 5 | 21/39/58/81 | Tek düşman: %70 şansla (PvP'de %20) 1 tur Sersemleme. Bekleme 5 tur. |
| Lanet Dalgası | `lanet16` | ağaç puanı 37 | 4 | 23/43/63/89 | Tüm düşmanlar (yalnız yaratıklar): büyü gücü × 1,2 yıldırım hasarı. Bekleme 4 tur. |
| Can Sömürüsü | `lanet5` | ağaç puanı 45 | 4 | 18/33/50/70 | Tek düşman: Can Artışı etkilerini siler (geri gelmez); 2 tur Can Kaybı (azami can −%20; bitince kaybedilen can geri gelmez). Bekleme 4 tur. |
| Kara Işın | `lanet10` | ağaç puanı 45 | 4 | 18/33/50/70 | Tek düşman: büyü gücü × 2 yıldırım hasarı. Bekleme 4 tur. |
| Toplu Zırh Kır | `lanet11` | ağaç puanı 50 | 5 | 27/50/74/105 | Düşmanların %50’ı (rastgele): %90 şansla 3 tur Kırık Zırh. Bekleme 5 tur. |
| Resurrection | `yeni_resurrection` | ağaç puanı 55 | 8 | 30/56/83/116 | Ölü müttefik: %60 can ve %60 mana ile diriltir (bekleme süreleri kaldığı yerden sürer, bir sonraki tur oynar). Bekleme 8 tur. |
| Atak Kır | `lanet13` | ağaç puanı 60 | 5 | 21/39/58/81 | Tek düşman: Güçlenme / Güç Artışı etkilerini siler (geri gelmez); 2 tur Atak Kırığı (fiziksel saldırı −%20). Bekleme 5 tur. |


### Şifacı / Şaman: Şifa ağacı (ortak ağaç)

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Küçük Şifa | `sifa1` | ağaç puanı 0 | 2 | 12/22/33/47 | Tek müttefik: 180 can kadar şifa. Bekleme 2 tur. |
| Şifa | `sifa2` | ağaç puanı 5 | 2 | 12/22/33/47 | Tek müttefik: 240 can kadar şifa. Bekleme 2 tur. |
| Lanet Arındır | `sifa3` | ağaç puanı 10 | 3 | 15/28/41/58 | Tek müttefik: zararlı etkileri temizler. Bekleme 3 tur. |
| Büyük Şifa | `sifa4` | ağaç puanı 15 | 3 | 15/28/41/58 | Tek müttefik: 720 can kadar şifa. Bekleme 3 tur. |
| Yenileme | `sifa5` | ağaç puanı 20 | 1 | 9/17/25/35 | Tek müttefik: 4 tur Yenilenme (her tur +100 can). Bekleme 1 tur. |
| Toplu Şifa | `sifa6` | ağaç puanı 25 | 4 | 23/43/63/89 | Tüm parti: 960 can kadar şifa. Bekleme 4 tur. |
| Tam Şifa | `sifa7` | ağaç puanı 30 | 4 | 18/33/50/70 | Tek müttefik: 1920 can kadar şifa. Bekleme 4 tur. |
| Toplu Tam Şifa | `sifa8` | ağaç puanı 35 | 5 | 27/50/74/105 | Tüm parti: 1920 can kadar şifa. Bekleme 5 tur. |


### Büyücü: sınıf yetenekleri

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Kıvılcım | `m_basic` | baştan | 0 | 0/0/0/0 | Tek düşman: büyü gücü × 1 hasar. |
| Asa Vuruşu | `m_k1` | karakter seviyesi 3 | 1 | 9/17/25/35 | Tek düşman: büyü gücü × 0,7 buz hasarı; fiziksel saldırı × 1,4 hasar. Bekleme 1 tur. |
| Atik Adım | `m_k2` | karakter seviyesi 5 | 4 | 18/33/50/70 | Tek düşman: büyü gücü × 1,1 hasar. Bekleme 4 tur. |


### Büyücü: Ateş ağacı (Alazcı uzmanlığı)

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Alev Darbesi | `ates1` | ağaç puanı 0 | 1 | 9/17/25/35 | Tek düşman: büyü gücü × 1 ateş hasarı. Bekleme 1 tur. |
| Ateş Topu | `ates2` | ağaç puanı 5 | 2 | 12/22/33/47 | Tek düşman: büyü gücü × 1,3 ateş hasarı. Bekleme 2 tur. |
| Ateş Direnci I | `yeni_atesdirenc1` | ağaç puanı 6 | 5 | 21/39/58/81 | Tek müttefik: 3 tur Ateş Direnci +20 (ateş hasarı −%7). Bekleme 5 tur. |
| Yakma | `ates3` | ağaç puanı 10 | 1 | 9/17/25/35 | Tek düşman: büyü gücü × 0,6 ateş hasarı; 3 tur Yanık. Bekleme 1 tur. |
| Ateş Mızrağı | `ates4` | ağaç puanı 15 | 2 | 12/22/33/47 | Tek düşman: büyü gücü × 1,5 ateş hasarı. Bekleme 2 tur. |
| Alev Patlaması | `ates5` | ağaç puanı 20 | 3 | 15/28/41/58 | Tek düşman: büyü gücü × 1,8 ateş hasarı. Bekleme 3 tur. |
| Ateş Direnci II | `yeni_atesdirenc2` | ağaç puanı 24 | 5 | 21/39/58/81 | Tek müttefik: 3 tur Ateş Direnci +50 (ateş hasarı −%17,5). Bekleme 5 tur. |
| Kor Yağmuru | `ates6` | ağaç puanı 25 | 4 | 23/43/63/89 | Tüm düşmanlar: büyü gücü × 1 ateş hasarı. Bekleme 4 tur. |
| Ateş Sütunu | `ates7` | ağaç puanı 30 | 4 | 18/33/50/70 | Tek düşman: büyü gücü × 2,2 ateş hasarı. Bekleme 4 tur. |
| Alev Dikeni | `ates8` | ağaç puanı 35 | 4 | 18/33/50/70 | Tek düşman: büyü gücü × 1,6 ateş hasarı; 2 tur Yanık. Bekleme 4 tur. |
| Kor Çarpması | `ates9` | ağaç puanı 40 | 4 | 18/33/50/70 | Tek düşman: büyü gücü × 2,5 ateş hasarı. Bekleme 4 tur. |
| Alev Halkası | `ates10` | ağaç puanı 45 | 4 | 27/50/74/105 | Tüm düşmanlar: büyü gücü × 1,5 ateş hasarı. Bekleme 4 tur. |
| Ateş Direnci III | `yeni_atesdirenc3` | ağaç puanı 48 | 5 | 21/39/58/81 | Tek müttefik: 3 tur Ateş Direnci +80 (ateş hasarı −%28). Bekleme 5 tur. |
| Ateş Asası | `ates11` | ağaç puanı 50 | pasif | - | Element hasarı +%15. |
| Ateş Duvarı | `ates12` | ağaç puanı 55 | 5 | 21/39/58/81 | Tek düşman: 3 tur Yanık; büyü gücü × 3 ateş hasarı. Bekleme 5 tur. |
| Göktaşı Düşüşü | `ates13` | ağaç puanı 60 | 4 | 27/50/74/105 | Tüm düşmanlar: büyü gücü × 2,5 ateş hasarı. Bekleme 4 tur. |


### Büyücü: Yıldırım ağacı (Boran Bilgesi uzmanlığı)

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Yıldırım | `yildirim1` | ağaç puanı 0 | 1 | 9/17/25/35 | Tek düşman: büyü gücü × 1 yıldırım hasarı; %5 şansla 1 tur Sersemleme. Bekleme 1 tur. |
| Elektrik Şoku | `yildirim2` | ağaç puanı 5 | 3 | 15/28/41/58 | Tek düşman: büyü gücü × 0,8 yıldırım hasarı; %40 şansla 1 tur Sersemleme. Bekleme 3 tur. |
| Yıldırım Direnci I | `yeni_yildirimdirenc1` | ağaç puanı 6 | 5 | 21/39/58/81 | Tek müttefik: 3 tur Yıldırım Direnci +20 (yıldırım hasarı ve kilitlenme şansı −%7). Bekleme 5 tur. |
| Şimşek Oku | `yildirim4` | ağaç puanı 15 | 2 | 12/22/33/47 | Tek düşman: büyü gücü × 1,5 yıldırım hasarı; %5 şansla 1 tur Sersemleme. Bekleme 2 tur. |
| Karşı Büyü | `yildirim5` | ağaç puanı 20 | 3 | 15/28/41/58 | Tek düşman: büyü gücü × 0,6 yıldırım hasarı; hedefin 1 güçlendirmesini söker; %5 şansla 1 tur Sersemleme. Bekleme 3 tur. |
| Yıldırım Direnci II | `yeni_yildirimdirenc2` | ağaç puanı 24 | 5 | 21/39/58/81 | Tek müttefik: 3 tur Yıldırım Direnci +50 (yıldırım hasarı ve kilitlenme şansı −%17,5). Bekleme 5 tur. |
| Felç Etme | `yildirim7` | ağaç puanı 30 | 5 | 21/39/58/81 | Tek düşman: %80 şansla 1 tur Sersemleme; büyü gücü × 1 yıldırım hasarı. Bekleme 5 tur. |
| Gök Gürültüsü | `yildirim8` | ağaç puanı 35 | 3 | 15/28/41/58 | Tek düşman: büyü gücü × 1,6 yıldırım hasarı; %5 şansla 1 tur Sersemleme. Bekleme 3 tur. |
| Şimşek Dikeni | `yildirim9` | ağaç puanı 40 | 4 | 18/33/50/70 | Tek düşman: büyü gücü × 1,8 yıldırım hasarı; %30 şansla 1 tur Sersemleme. Bekleme 4 tur. |
| Yıldırım Halkası | `yildirim10` | ağaç puanı 45 | 4 | 27/50/74/105 | Tüm düşmanlar: 4 kez büyü gücü × 0,425 yıldırım hasarı; %5 şansla 1 tur Sersemleme. Bekleme 4 tur. |
| Yıldırım Direnci III | `yeni_yildirimdirenc3` | ağaç puanı 48 | 5 | 21/39/58/81 | Tek müttefik: 3 tur Yıldırım Direnci +80 (yıldırım hasarı ve kilitlenme şansı −%28). Bekleme 5 tur. |
| Gök Patlaması | `yildirim12` | ağaç puanı 51 | 4 | 18/33/50/70 | Tek düşman: büyü gücü × 2 yıldırım hasarı; %5 şansla 1 tur Sersemleme. Bekleme 4 tur. |
| Yıldırım Çarpması | `yildirim13` | ağaç puanı 57 | 5 | 24/45/66/93 | Tek düşman: büyü gücü × 2,5 yıldırım hasarı; %40 şansla 1 tur Sersemleme. Bekleme 5 tur. |
| Zincir Yıldırım | `yildirim11` | ağaç puanı 60 | 4 | 23/43/63/89 | Tüm düşmanlar: 4 kez büyü gücü × 0,5 yıldırım hasarı; %5 şansla 1 tur Sersemleme. Bekleme 4 tur. |


### Büyücü: Buz ağacı (ortak ağaç)

| Yetenek | Kimlik | Açılma | Bekleme | Mana 1/20/40/65 | Ne yapar |
|---|---|---|---|---|---|
| Dondurma | `buz1` | ağaç puanı 0 | 1 | 9/17/25/35 | Tek düşman: büyü gücü × 1 buz hasarı. Bekleme 1 tur. |
| Üşütme | `buz2` | ağaç puanı 5 | 2 | 12/22/33/47 | Tek düşman: büyü gücü × 0,9 buz hasarı; %60 şansla 2 tur Yavaşlık (hız askıda: şu an sırayı etkilemez). Bekleme 2 tur. |
| Buz Kesme | `buz3` | ağaç puanı 10 | 5 | 21/39/58/81 | Kendisi: 3 tur Sağlamlık (kendine). Bekleme 5 tur. |
| Ayaz Mızrağı | `buz4` | ağaç puanı 15 | 2 | 12/22/33/47 | Tek düşman: büyü gücü × 1,5 buz hasarı. Bekleme 2 tur. |
| Buzul Işını | `buz5` | ağaç puanı 20 | 3 | 15/28/41/58 | Tek düşman: büyü gücü × 1,2 buz hasarı; %40 şansla 1 tur Donma. Bekleme 3 tur. |
| Don Isırığı | `buz6` | ağaç puanı 25 | 3 | 15/28/41/58 | Tek düşman: büyü gücü × 1,3 buz hasarı; %80 şansla 2 tur Yavaşlık (hız askıda: şu an sırayı etkilemez). Bekleme 3 tur. |
| Buz Kuyruklusu | `buz7` | ağaç puanı 30 | 4 | 18/33/50/70 | Tek düşman: büyü gücü × 2 buz hasarı. Bekleme 4 tur. |
| Buzul Halkası | `buz8` | ağaç puanı 35 | 4 | 27/50/74/105 | Tüm düşmanlar: büyü gücü × 1,1 buz hasarı; %35 şansla 1 tur Donma. Bekleme 4 tur. |


## 4.8 Durumu hangi yetenek verir

| Durum | Kural | Veren oyuncu yetenekleri |
|---|---|---|
| Güçlenme | saldırı ve büyü x1,30 | - |
| Zırh | v kadar düz savunma (yalnız fizikselde) | Güçlenme, korunma 1, Korunma 2, Zırh Mührü, Üstün Zırh, Demir Kalkan, Çelik Zırh, Kutlu Siper, Taş Duruş |
| Sağlamlık | savunma x(1+v), v yoksa 0,40 (yalnız fizikselde) | Kışkırtma, Buz Kesme |
| Çabukluk | etkisiz (hız askıda) | - |
| Keskinlik | kritik şansına +0,25 | Gölge Pusu, Kurt Gözü |
| Yenilenme | tur başında v can | Yenileme |
| Kalkan | v kadar hasar emer | - |
| Meydan Okuma | rakip tek hedef yeteneklerini buna atmak zorunda | Bağlama |
| Kışkırtılmış | yalnız kışkırtana saldırabilir | Kışkırtma |
| Zayıflık | saldırı ve büyü x0,70 | Kör Etme, Ezici Vuruş |
| Kırık Zırh | savunma x0,70; gelince armorUp silinir | Zırh Kırma, Toplu Zırh Kır |
| Yavaşlık | etkisiz (hız askıda) | Yavaşlatma, Üşütme, Don Isırığı |
| Nişan | aldığı hasar x1,20 | - |
| Çürüme | aldığı şifa, yenilenme, can çalma ve can iksiri x0,50 | - |
| Yanık | tur başında v can kaybı | Ateş Oku, Patlayıcı Ok, Yakma, Alev Dikeni, Ateş Duvarı |
| Zehir | tur başında v can kaybı | Zehirli Ok, Engerek Oku |
| Sersemleme | turunu kaybeder (kilit) | Vuruş, Bacak Biçme, Sersemletme, Yıldırım Oku, Uyutma, Yıldırım, Elektrik Şoku, Şimşek Oku, Karşı Büyü, Felç Etme, Gök Gürültüsü, Şimşek Dikeni, Yıldırım Halkası, Zincir Yıldırım, Gök Patlaması, Yıldırım Çarpması |
| Donma | turunu kaybeder (kilit) | Buzul Işını, Buzul Halkası |
| Kanama | tur başında v can kaybı | Kesik Atma |
| Himaye | aldığı hasarın v oranını koruyan üstlenir | - |
| Can Artışı | azami can +v (v 1 ve üstüyse düz, altıysa oran); can da aynı kadar artar | Dirilik Mührü, Can Artışı, Ulu Can Mührü, Ölümsüz Mühür, Dev Can Mührü, Party Buff |
| Saldırı Artışı | fiziksel hasar x(1+v), v yoksa 0,20 | Kurt Gücü |
| Güç Artışı | saldırıya +v (v işlenirken Güç payına çevrilir) | Güç Toplama, Güç Mührü |
| Büyü Direnci | ateş ve yıldırım hasarı x(1-v), v yoksa 0,20; yıldırım elementli sersemletme şansı x0,75 | Direnç Mührü |
| Görünmezlik | göremeyen rakip tek hedef seçemez | Saklanma |
| Ateş Direnci | v puan ateş direnci | Ateş Direnci I, Ateş Direnci II, Ateş Direnci III |
| Yıldırım Direnci | v puan yıldırım direnci | Yıldırım Direnci I, Yıldırım Direnci II, Yıldırım Direnci III |
| Görüş | görünmezleri görür | Kurt Gözü |
| Körlük | sıradaki tek hedefli yetenek rastgele hedefe gider | Kör Etme |
| Büyü Kırığı | büyü gücü niteliği -v (yoksa 30) | Zihin Bulandırma |
| Atak Kırığı | fiziksel hasar x(1-v), v yoksa 0,20 | Atak Kır |
| Can Kaybı | azami can -v (oran); bitince azami can döner, can dönmez | Can Sömürüsü |
| Sakınma | sıradaki bir zararlı etkiyi savuşturur ve biter | Saklanma |
