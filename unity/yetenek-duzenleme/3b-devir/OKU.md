# Korant Online: zırh ve silahların 3B modelleri

Oyunun savaşta gösterdiği modeller. 121 silah ve kalkan dosyası, 34 zırh takımı (40 dosya). Biçim GLB (glTF 2.0), ölçü metre, +Y yukarı, ön yüz +Z.
Hangi dosyanın hangi eşya olduğu aşağıdaki tablolarda ve `LISTE.csv` içinde. Eşya değerleri bu pakette yok, bu paket yalnız görünüş içindir.

## Paketler

| Dosya | İçinde |
|---|---|
| `KORANT_3B_SILAHLAR.zip` | `Silah/`: oyundaki dosyaların aynısı |
| `KORANT_3B_ZIRHLAR.zip` | `Zirh/`: oyundaki model. Yalnız parçaların duruş konumu eklendi ki takım ayakta açılsın. Şekil, renk ve doku aynı |
| `KORANT_3B_ORTAK_YUZEY.zip` | `OrtakYuzey/`: DonatiA ve DonatiB. Kendi dokusu olmayan modellerin metal, deri, kumaş yüzeyi |

## Açınca renkler neden soluk?

Modellerin çoğu ("ortak yüzey" yazanlar) dokuyu dosyada taşımaz. Yüzeyi oyun kaplar. Bu yüzden başka programda düz ve açık renkli görünürler, halk renginde olması gereken yerler beyaz çıkar. Dosya bozuk değildir.
"Kendi dokusu" yazan 17 silah ve 6 zırh takımı her programda renkli açılır.

Oyundaki yüzeyin kuralı, `KorantDonati` malzemesi için:

- `COLOR_0` rengi karekökle saklanır. Doğrusal renk = rgb × rgb.
- `COLOR_0` alfası saydamlık değildir. `alfa × 255 = katman × 8 + işaret`.
- İşaret 0: düz renk. İşaret 1: halk rengiyle çarpılır. Doğrusal değerler: Elentha (0.070, 0.19, 0.52), Kragmir (0.42, 0.045, 0.035). İşaret 2 ve üstü: ışıyan yer.
- UV 8 ile çarpılır ve katmanın karesinde tekrar eder. DonatiA ve DonatiB 4 × 4 karedir. 0 sol üsttedir, soldan sağa ve yukarıdan aşağı sayılır.
- DonatiA: rgb ayrıntı (o da karekökle), alfa parlaklık. DonatiB: r ve g yüzey eğimi, b oyuk, alfa metal.
- Yaklaşık renk = köşe rengi² × halk rengi (işaret 1 ise) × DonatiA² × 1.12.

| Katman | Yüzey | Katman | Yüzey |
|---|---|---|---|
| 0 | dövme metal | 8 | kumaş |
| 1 | cilalı çelik | 9 | kadife |
| 2 | kaba demir | 10 | ahşap |
| 3 | aşınmış çelik | 11 | kemik |
| 4 | zincir örgü | 12 | kitin |
| 5 | pul | 13 | kabuk |
| 6 | deri | 14 | kıvrım işlemeli metal |
| 7 | kapitone | 15 | sargı |

Katman 0–6, 10 ve 14'ün adı dokunun görünüşünden verildi. Ötekiler oyun kodunda böyle geçer.

## Değiştirilebilir

Şekil, süs, ayrıntı, köşe rengi, katman seçimi, kendi dokusu olan modellerin dokusu, üçgen sayısı (telefonda çalışır, bugünkü sayılara yakın kal; sayılar `LISTE.csv` içinde).

## Değişmemeli, yoksa parça oyunda görünmez ya da yanlış yerde durur

1. **Dosya adı.** Oyun modeli adıyla bulur.
2. **Zırhta parça (düğüm) adları:** `yuva__eklem`. Örnek: `helm__head`, `gloves__elbowL`. L, modelin −X yanıdır.
3. **Etek ve pelerin kemiklerinin adları:** `etekO`, `etekL`, `etekR`, `etekLK`, `etekRK`, `pelerinU`, `pelerinA`. Aynı dosyada aynı adlı ikinci bir takım bulunabilir. Blender bunlara `.001` ekler, kaydetmeden önce bu ek silinmeli. Kemik ağırlıkları ve bağ matrisleri de kalmalı.
4. **Malzeme adı `KorantDonati`** ve `COLOR_0` alfası, UV. Biri eksilirse yüzey yanlış kaplanır.
5. **Her parçanın sıfır noktası.** Silahta avuç, kalkanda arkadaki tutamak, zırhta o eklem. Dönüşümü geometriye işleme (Apply Transform yapma). Zırhta parçayı nesne olarak taşımak, döndürmek ya da büyütmek oyunda işe yaramaz: oyun üçünü de kendi tablosundan yazar. Değişikliği köşelerde yap.
6. **Yön:** silahın ucu +Y, geniş yüzü XY düzleminde. Kalkanın önü +Z. Yayın kirişi +X yanında. Arbaletin ucu +Z, kundağı geriye uzanır.
7. **Yayların şekil hedefi** (kiriş gerilmesi, tek hedef, kirişin ortası +X yönünde .37 m kayar): `bow_0`, `bow_1`, `bow_2`, `bow_3`, `bow_4`, `bow_5`, `bow_7`, `boynuz_yay`, `kabuk_yayi`, `tolunyayi`. Köşe sayısı değişirse hedef de aynı sırayla yenilenmeli.
8. **Arbaletin `Kol` düğümü:** dosyada tek kol vardır, eksik değildir. Oyun aynı kolu iki yana takar. `helenid`, `xbow_1`, `xbow_3`, `xbow_5`, `xbow_7` için kol ayrı düğüm olarak kalmalı, sıfır noktası (mafsal) yerinde durmalı ve ikinci kol eklenmemeli.
9. **`helm__head__sakal`** (Kor Bilgesi) ayrı kalmalı, yalnız erkekte görünür.
10. **Parça sayısı:** silah tek ağ ve tek malzemedir. Yeni süs, var olan parçanın ağına katılmalı. Zırhta adı `yuva__eklem` düzenine uymayan yeni düğüm oyunda görünmez.
11. **Miğferin iç boşluğu.** Oyun başı her takımda bu boşluğa göre küçültür. İçi daralırsa yüz miğferden taşar.

`KHR_mesh_quantization` ortak yüzeyli dosyalarda zorunlu uzantıdır. Açmayan program olursa dosya düz sayıya çevrilebilir, görünüş değişmez. Geri verilen dosyada bu uzantı şart değildir.

## Zırhın ayakta duruşu

Oyundaki zırh dosyalarında bütün parçalar aynı noktadadır, çünkü oyun onları karakterin kemiklerine kendisi takar. Bu pakette parçalar ayakta görünsün diye düğümlere yalnız `translation` eklendi (metre):

| Eklem | Konum | Eklem | Konum |
|---|---|---|---|
| hips, torso, etekO, pelerinU | 0, 1, 0 | elbowL / elbowR | ∓0.44, 1.38, 0 |
| head | 0, 1.95, 0 | legL / legR | ∓0.15, 1, 0 |
| armL / armR | ∓0.44, 1.78, 0 | kneeL, footL / kneeR, footR | ∓0.15, 0.51, 0 |

Bu duruş yaklaşıktır. Bazı takımlarda kolla gövde arasında, miğferle boyun arasında boşluk görünür. Oyunda parçalar karakterin ölçüsüne göre yerleşir, bu boşluğu kapatmak için parçayı büyütme.
Oyunun dosyadaki konumu kullanmadığı kodundan okundu (`OzgunZirh.Otur`), bu dosyalar oyuna takılıp denenmedi.

Dosyalar bir glTF görüntüleyicide (three.js) açılarak denendi, hepsi açıldı. Astra'da denenmedi.
Oyun klasöründe olup hiçbir eşyanın kullanmadığı beş eski dosya pakete alınmadı: `chitin_shield`, `cleaver_dagger`, `dread_shield`, `giga_hammer`, `hell_breaker`.

## Zırhta hangi parça hangi eşya

| Eşya | Ortak yüzeyli takımlar | Kendi dokusu olan altı takım |
|---|---|---|
| Miğfer | `helm__*` | `helm__*` |
| Gövdelik | `chest__*`, `cape__*` (etek ve bacak dahil) | `chest__torso`, `legs__*`, `cape__*`, ayrıca `_kol.glb` (omuzluk giyilmemişken görünen kol) |
| Omuzluk | `omuz__*` | `chest__armL`, `chest__armR` |
| Eldiven | `gloves__*` | `gloves__*` |
| Çizme | `boots__*` | `boots__*` |

El ve parmaklar karakterin gövdesindedir, bu dosyalarda yoktur.

## Zırh takımları

Her takım miğfer, gövdelik, omuzluk, eldiven ve çizmeden oluşur.

| Sınıf | Seviye | Takım | Halk | Dosya | Yüzey |
|---|---|---|---|---|---|
| Büyücü | 1 | Pamuk Kâhin | iki halk | `m1.glb` | ortak yüzey |
| Büyücü | 10 | İpek Kâhin | iki halk | `m2.glb` | ortak yüzey |
| Büyücü | 20 | Kadife Kâhin | iki halk | `m3.glb` | ortak yüzey |
| Büyücü | 30 | Rünlü Kâhin | iki halk | `m4.glb` | ortak yüzey |
| Büyücü | 40 | Gümüş Kâhin | iki halk | `m5.glb` | ortak yüzey |
| Büyücü | 50 | Kristal Kâhin | iki halk | `m6.glb` | ortak yüzey |
| Büyücü | 55 | Kitin Kâhin | iki halk | `kor_bilgesi.glb` + `kor_bilgesi_kol.glb` | kendi dokusu |
| Büyücü | 65 | Kabuk Kâhin | iki halk | `m8.glb` | ortak yüzey |
| Savaşçı | 1 | Keten Savaşçı | iki halk | `w1.glb` | ortak yüzey |
| Savaşçı | 10 | Deri Savaşçı | iki halk | `w2.glb` | ortak yüzey |
| Savaşçı | 20 | Zincir Savaşçı | iki halk | `w3.glb` | ortak yüzey |
| Savaşçı | 30 | Yarım Levha | iki halk | `w4.glb` | ortak yüzey |
| Savaşçı | 40 | Tam Levha | iki halk | `w5.glb` | ortak yüzey |
| Savaşçı | 50 | Ağır Levha | iki halk | `w6.glb` | ortak yüzey |
| Savaşçı | 55 | Kitin Savaşçı | iki halk | `kizil_ejder.glb` + `kizil_ejder_kol.glb` | kendi dokusu |
| Savaşçı | 65 | Kabuk Savaşçı | iki halk | `w8.glb` | ortak yüzey |
| Suikastçı | 1 | Bez Gölge | iki halk | `r1.glb` | ortak yüzey |
| Suikastçı | 10 | Deri Gölge | iki halk | `r2.glb` | ortak yüzey |
| Suikastçı | 20 | Zımbalı Gölge | iki halk | `r3.glb` | ortak yüzey |
| Suikastçı | 30 | Halka Gölge | iki halk | `r4.glb` | ortak yüzey |
| Suikastçı | 40 | Pul Gölge | iki halk | `r5.glb` | ortak yüzey |
| Suikastçı | 50 | Levha Gölge | iki halk | `r6.glb` | ortak yüzey |
| Suikastçı | 55 | Kitin Gölge | Elentha | `r7.glb` | ortak yüzey |
| Suikastçı | 55 | Kitin Gölge | Kragmir | `aslan_yelesi.glb` + `aslan_yelesi_kol.glb` | kendi dokusu |
| Suikastçı | 65 | Kabuk Gölge | Elentha | `gece_muhafizi.glb` + `gece_muhafizi_kol.glb` | kendi dokusu |
| Suikastçı | 65 | Kabuk Gölge | Kragmir | `altin_pence.glb` + `altin_pence_kol.glb` | kendi dokusu |
| Şifacı | 1 | Bez Otacı | iki halk | `p1.glb` | ortak yüzey |
| Şifacı | 10 | Kapitone Otacı | iki halk | `p2.glb` | ortak yüzey |
| Şifacı | 20 | Pul Otacı | iki halk | `p3.glb` | ortak yüzey |
| Şifacı | 30 | Lamel Otacı | iki halk | `p4.glb` | ortak yüzey |
| Şifacı | 40 | Levha Otacı | iki halk | `p5.glb` | ortak yüzey |
| Şifacı | 50 | Ağır Otacı | iki halk | `p6.glb` | ortak yüzey |
| Şifacı | 55 | Kitin Otacı | iki halk | `ay_isigi.glb` + `ay_isigi_kol.glb` | kendi dokusu |
| Şifacı | 65 | Kabuk Otacı | iki halk | `p8.glb` | ortak yüzey |

## Silahlar ve kalkanlar

| Sınıf | Tür | Seviye | Oyundaki adı | Dosya |
|---|---|---|---|---|
| Büyücü | Asa | 1 | Meşe Asa | `wood_staff.glb` |
| Büyücü | Asa | 4 | Kâhin Asası | `staff_1.glb` |
| Büyücü | Asa | 5 | Kahraman Asası | `kahraman_asa.glb` |
| Büyücü | Asa | 8 | Kemik Asa | `staff_2.glb` |
| Büyücü | Asa | 11 | Büyücü Asası / Ardıç Asa | `staff_3.glb` |
| Büyücü | Asa | 15 | Fırtına Asası | `garp.glb` |
| Büyücü | Asa | 18 | Simya Asası / Rün Asası | `staff_4.glb` |
| Büyücü | Asa | 21 | Öz Asası | `staff_5.glb` |
| Büyücü | Asa | 25 | Yalvaç Kurt Asası | `lycaonstaff.glb` |
| Büyücü | Asa | 29 | Kızıl Ocak Asası | `kanatli_asa.glb` |
| Büyücü | Asa | 32 | Buzul Taç Asası | `erenion.glb` |
| Büyücü | Asa | 35 | Kor Kertenkele | `staff_6.glb` |
| Büyücü | Asa | 39 | Kor Asası | `kor_asasi.glb` |
| Büyücü | Asa | 43 | Vaha Asası | `oasis_staff.glb` |
| Büyücü | Asa | 47 | İksir Rün Asası | `elixir_staff.glb` |
| Savaşçı | Tek el balta | 5 | Taş Balta | `axe1_0.glb` |
| Savaşçı | Tek el balta | 9 | El Baltası | `axe1_1.glb` |
| Savaşçı | Tek el balta | 20 | Derin Yara Balta | `axe1_7.glb` |
| Savaşçı | Tek el balta | 20 | Satır Balta | `axe1_5.glb` |
| Savaşçı | Tek el balta | 27 | Çift Yüz Balta | `axe1_3.glb` |
| Savaşçı | Tek el gürz | 3 | Meşe Sopa | `club1_0.glb` |
| Savaşçı | Tek el gürz | 16 | Kabaralı Sopa | `club1_2.glb` |
| Savaşçı | Tek el gürz | 35 | Başbuğ Topuzu | `club1_7.glb` |
| Savaşçı | Tek el gürz | 37 | Dilimli Topuz | `club1_4.glb` |
| Savaşçı | Tek el gürz | 47 | Kurukafa Topuz | `club1_6.glb` |
| Savaşçı | Tek el kılıç | 1 | Kısa Kılıç | `sword_0.glb` |
| Savaşçı | Tek el kılıç | 10 | Sancak Palası | `hanguk.glb` |
| Savaşçı | Tek el kılıç | 20 | Eğri Pala | `egri_pala.glb` |
| Savaşçı | Tek el kılıç | 21 | Süvari Kılıcı / Hilal Kılıç | `sword_5.glb` |
| Savaşçı | Tek el kılıç | 24 | Kül Dilimi Kılıç | `kul_dilimi.glb` |
| Savaşçı | Tek el kılıç | 47 | Gökyaran Kılıç | `gokyaran.glb` |
| Savaşçı | Tek el mızrak | 7 | Kısa Mızrak | `spear1_0.glb` |
| Savaşçı | Tek el mızrak | 13 | Av Mızrağı | `spear1_2.glb` |
| Savaşçı | Tek el mızrak | 31 | Kanatlı Mızrak | `spear1_4.glb` |
| Savaşçı | Tek el mızrak | 39 | Vahran Mızrağı | `lugias.glb` |
| Savaşçı | Tek el mızrak | 47 | Partizan Mızrak | `spear1_6.glb` |
| Savaşçı | Uzun mızrak | 6 | Demirdiş Kargı | `lance.glb` |
| Savaşçı | Uzun mızrak | 54 | Karanlık Tırpan | `karanlik_tirpan.glb` |
| Savaşçı | Çift el balta (teber) | 2 | Savaş Baltası | `axe2_0.glb` |
| Savaşçı | Çift el balta (teber) | 8 | Kütük Baltası | `axe2_1.glb` |
| Savaşçı | Çift el balta (teber) | 14 | Çamuryaran Balta | `camuryaran.glb` |
| Savaşçı | Çift el balta (teber) | 15 | İkiz Balta | `axe2_2.glb` |
| Savaşçı | Çift el balta (teber) | 19 | Büyük Balta | `axe2_3.glb` |
| Savaşçı | Çift el balta (teber) | 24 | Yassı Balta | `axe2_4.glb` |
| Savaşçı | Çift el balta (teber) | 27 | Yalman Balta | `axe2_7.glb` |
| Savaşçı | Çift el balta (teber) | 33 | Kemik Balta | `axe2_5.glb` |
| Savaşçı | Çift el balta (teber) | 42 | Kemik Satırı | `axe2_6.glb` |
| Savaşçı | Çift el balta (teber) | 49 | Çığ Baltası | `cig.glb` |
| Savaşçı | Çift el gürz | 3 | Büyük Tokmak | `mace2_0.glb` |
| Savaşçı | Çift el gürz | 9 | Savaş Tokmağı | `mace2_1.glb` |
| Savaşçı | Çift el gürz | 17 | Harp Gürzü | `mace2_2.glb` |
| Savaşçı | Çift el gürz | 22 | Büyük Gürz | `mace2_3.glb` |
| Savaşçı | Çift el gürz | 26 | Ağır Çekiç | `mace2_4.glb` |
| Savaşçı | Çift el gürz | 30 | Ocak Yaran Gürz | `ocak_yaran.glb` |
| Savaşçı | Çift el gürz | 35 | Örs Darbesi | `iron_impact.glb` |
| Savaşçı | Çift el gürz | 37 | Ağır Kırıcı | `mace2_5.glb` |
| Savaşçı | Çift el gürz | 44 | Ağır Yaran Gürz | `mace2_6.glb` |
| Savaşçı | Çift el gürz | 46 | Dev Örs Çekici | `dev_ors.glb` |
| Savaşçı | Çift el kılıç | 1 | İki Elli Kılıç | `sword2_0.glb` |
| Savaşçı | Çift el kılıç | 11 | Cenk Kılıcı | `sword2_2.glb` |
| Savaşçı | Çift el kılıç | 21 | Kuzey Büyük Kılıç | `sword2_4.glb` |
| Savaşçı | Çift el kılıç | 30 | Serap Tığı | `mirage_sword.glb` |
| Savaşçı | Çift el kılıç | 40 | Çift Ağız Kılıç | `sword2_6.glb` |
| Savaşçı | Çift el mızrak | 4 | Piyade Mızrağı | `spear_0.glb` |
| Savaşçı | Çift el mızrak | 12 | Uzun Mızrak | `uzun_mizrak.glb` |
| Savaşçı | Çift el mızrak | 32 | Üç Dişli Mızrak | `spear_5.glb` |
| Savaşçı, Şifacı | Kalkan | 1 | Ahşap Kalkan | `shield_0.glb` |
| Savaşçı, Şifacı | Kalkan | 3 | Kabuk Siper | `kabuk_siper.glb` |
| Savaşçı, Şifacı | Kalkan | 5 | Yüzbaşı Muhafız Kalkanı | `kahraman_kalkan.glb` |
| Savaşçı, Şifacı | Kalkan | 8 | Küçük Kalkan | `shield_1.glb` |
| Savaşçı, Şifacı | Kalkan | 10 | Yuvarlak Kalkan | `shield_2.glb` |
| Savaşçı, Şifacı | Kalkan | 12 | Tunga Kalkanı | `tungakalkani.glb` |
| Savaşçı, Şifacı | Kalkan | 16 | Büyük Kalkan | `shield_3.glb` |
| Savaşçı, Şifacı | Kalkan | 21 | Beyler Siperi | `beyler.glb` |
| Savaşçı, Şifacı | Kalkan | 25 | Badem Kalkan | `shield_4.glb` |
| Savaşçı, Şifacı | Kalkan | 30 | Sekizgen Kalkan | `shield_5.glb` |
| Savaşçı, Şifacı | Kalkan | 35 | Büyük Badem Kalkan | `shield_6.glb` |
| Savaşçı, Şifacı | Kalkan | 41 | Sancak Muhafızı | `sancak.glb` |
| Savaşçı, Şifacı | Kalkan | 46 | Levha Kalkan | `shield_7.glb` |
| Savaşçı, Şifacı | Kalkan | 50 | Gizli Ak Kalkan | `shield_7_1.glb` |
| Suikastçı | Arbalet | 8 | Hafif Arbalet / Nişancı Arbaleti | `xbow_1.glb` |
| Suikastçı | Arbalet | 15 | Boynuz Arbalet | `xbow_5.glb` |
| Suikastçı | Arbalet | 21 | Arbalet | `xbow_3.glb` |
| Suikastçı | Arbalet | 25 | Çelik Arbalet | `xbow_7.glb` |
| Suikastçı | Arbalet | 52 | Kartal Arbaleti | `helenid.glb` |
| Suikastçı | Hançer | 1 | Kısa Hançer | `dagger_0.glb` |
| Suikastçı | Hançer | 5 | Kahraman Bıçağı | `kahraman_hancer.glb` |
| Suikastçı | Hançer | 10 | İnce Hançer / Kemik Saplı Hançer | `dagger_2.glb` |
| Suikastçı | Hançer | 18 | Gölge Hançeri / Sürgün Hançeri | `dagger_3.glb` |
| Suikastçı | Hançer | 24 | Karakanat Hançer | `dark_vane.glb` |
| Suikastçı | Hançer | 29 | Av Bıçağı | `dagger_1.glb` |
| Suikastçı | Hançer | 31 | Ayaz Siperi | `ayaz_siperi.glb` |
| Suikastçı | Hançer | 34 | Kıymık Hançer | `kiymik.glb` |
| Suikastçı | Hançer | 41 | Serap Hançeri | `mirage_dagger.glb` |
| Suikastçı | Hançer | 45 | Eğri Hançer | `egri_hancer.glb` |
| Suikastçı | Hançer | 55 | Çapulcu Dişi | `capulcu.glb` |
| Suikastçı | Yay | 1 | Talim Yayı | `bow_0.glb` |
| Suikastçı | Yay | 5 | Av Yayı | `bow_1.glb` |
| Suikastçı | Yay | 10 | Bileşik Yay | `bow_5.glb` |
| Suikastçı | Yay | 15 | Boynuz Yay | `boynuz_yay.glb` |
| Suikastçı | Yay | 18 | Kısa Yay | `bow_2.glb` |
| Suikastçı | Yay | 29 | Kamış Yay | `bow_3.glb` |
| Suikastçı | Yay | 33 | Tolun Yayı | `tolunyayi.glb` |
| Suikastçı | Yay | 35 | Kabuk Yayı | `kabuk_yayi.glb` |
| Suikastçı | Yay | 40 | Çelik Yay | `bow_7.glb` |
| Suikastçı | Yay | 44 | Avcı Yayı | `bow_4.glb` |
| Şifacı | Topuz | 1 | Ağaç Tokmak | `mace_0.glb` |
| Şifacı | Topuz | 5 | Sert Tırpan | `kahraman_tirpan.glb` |
| Şifacı | Topuz | 12 | Dikenli Gürz / Yolcu Topuzu / Tapınak Tokmağı | `dikenli_topuz.glb` |
| Şifacı | Topuz | 35 | Kam Tokmağı | `kamtokmagi.glb` |
| Şifacı | Topuz | 36 | Gök Kurt Çekici | `lobo_hammer.glb` |
| Şifacı | Şifacı asası | 3 | Çırak Asası | `pstaff_0.glb` |
| Şifacı | Şifacı asası | 15 | Ak Yemin Asası | `kutsalasa.glb` |
| Şifacı | Şifacı asası | 17 | Mabet Asası | `pstaff_4.glb` |
| Şifacı | Şifacı asası | 20 | Güneş Asası | `pstaff_6.glb` |
| Şifacı | Şifacı asası | 24 | Hacı Asası | `pstaff_2.glb` |
| Şifacı | Şifacı gürzü | 8 | Dikenli Topuz | `pclub_1.glb` |
| Şifacı | Şifacı gürzü | 29 | Demir Yıldız | `pclub_3.glb` |
| Şifacı | Şifacı gürzü | 40 | Bozkurt Çekici | `kurtcekici.glb` |
| Şifacı | Şifacı gürzü | 45 | Kemik Ezen Topuz | `pclub_5.glb` |
| Şifacı | Şifacı gürzü | 55 | Sarsan Topuz | `pclub_7.glb` |

## Geri verirken

Değişen dosyaları aynı adla, GLB olarak ver. Silahın boyu, ucu ya da asanın taşı yer değiştirdiyse bunu yaz: oyunda ışık ve vuruş izi bu noktalara göre ayarlıdır, ayrıca düzeltilir. Çanta simgeleri modelden çizilmiş hazır resimlerdir, model değişince yeniden çizilmeleri gerekir.
