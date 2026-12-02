# Eşya dengesi turu (dal `f4/k_esya`, motor v91 — yayımlanmadı)

Ham kanıtlar: `docs/fable/kanit/esya/` (`OZET_KOK.txt` bütün KOK sonuçları; günlükler `kok_gunluk.tar.gz`, `dogrulama/`, `sur/`, tarama satırları, parmak izleri, koşu
araçları/listeleri; JSON çıktıları `kok_json.tar.gz` içinde). Araçlar: `tools/denge/esya_tarama.mjs` (tarama),
`tools/denge/esya_parmakizi.mjs` (fikstür eşyalarının seviye başına parmak izi), `tools/denge/meydan_kalibre.mjs` KOK kipi
(yeni: `WA`/`WB` tam taban kimliği alabilir, ör. `w:mace2:7:1`, `w:lance:0`). Fikstürler değiştirilmedi. Uzmanlık katsayısı ve
kurulum dengesi tablosu (`meydan-denge.js`) değiştirilmedi. Tohumlar: ön ölçüm/kanıt/doğrulama **989 500 000**, değer
denemeleri **365 000 000**; kabul tohumları kullanılmadı.

## 1. Özet

| eşya (kimlik) | önce | sonra | kanıt (Meydan, en iyi aynı el sayılı alternatife fark, önce → sonra) |
|---|---|---|---|
| Iron Impact (`w:mace2:7`) | saldırı 130,136,142,148,154,160,168,180; yıldırım 10+10/artı | saldırı **113,118,124,129,134,139,146,157** (×0,87); yıldırım aynı | Zırh Yaran Sv63/64/65: +10,9/+12,0/+9,2 → **+4,2/+5,1/+5,7**; Sur Sv63/64/65: +5,1/+5,5/+3,2 → **−0,9/−0,7/−0,4** |
| Hell Breaker (`w:mace2:7:1`) | saldırı 131…181; alev **50**+10/artı | saldırı **114,119,124,130,135,140,147,157** (×0,87); alev **10**+10/artı | Sur Sv64: +12,9 (365M) → **−0,2**; Yaran Sv64: **+6,2** (ara değer alev 20+10: +9,0) |
| Mirage Dagger (`w:dagger:6`) | saldırı 61,65,69,73,77,81,87,95; zehir 10+10/artı | saldırı **43,46,49,52,54,57,61,67** (×0,706); zehir **3+3/artı** | Ağu Ustası Sv61: +24,0 → **−1,4**; Sv60 **−2,2**; Sv62 **−1,6** (Sv57 sıradan hançer↔jamadar −4,5) |
| Raptor (`w:lance:0`, vt 6) | saldırı 124,132,140,148,156,164,175,186; zehir 10+10/artı | saldırı **93,99,105,111,117,123,131,139** (×0,748); zehir **5+5/artı** | Sur Sv61 (çift el kılıca): +20,5 → çift el baltaya **+2,8**; Yaran Sv61 baltaya **+3,0** |

Kimlikler, adlar, görseller, şartlar (rq), sınıflar, değer kademesi (vt → fiyat) ve element türleri değişmedi. Başka eşyaya
dokunulmadı. **Etkilenen Meydan seviyeleri: R28 [60, 61, 62]; R29 [60, 61, 62, 63, 64, 65].** PvE/XP: §7.

**Kök neden (tarama):** KO özel eşyaları (SPECIAL) nadirlikten **bağımsızdır** (Standart Iron Impact = Nadir Iron Impact, fiyatı
Standart). Kademe tabanına oturan KO silahları bu yüzden Standart +4 katmanında en iyi sıradan silahın %37–66 üstünde, Nadir +7'de
−4…+21 aralığındaydı; Meydan'ın standard4 katmanında baskın (Iron Impact +9…+25 puan, Raptor +38, Mirage +31). Bu kural bir
mekaniktir; bu turun yetkisi sayılarla sınırlı olduğu için kural değiştirilmedi, sayılar iki nadirliğin ortasına çekildi
(§3). Kural ana oturuma/kullanıcıya açık bir karar olarak bırakılıyor (§9).

## 2. Tarama (görev 1)

Yöntem (`esya_tarama.mjs`): 698 taban (sıradan, varyant, eşsiz, KO; zırh, kalkan, takı dahil) iki noktada — Standart +4 ve Nadir +7
(eşsiz/KO kendi tablosu) — `mainStats` ile; silahta birincil değer = saldırı(+büyü) × (tek el 1,5: iki elle kavrama ya da sol el
bütçesi), asada büyü + element. Grup: yuva + el sayısı + sınıf + kademe (vt) + nokta; sapma = grup ortancasından (sıradan tabanlar).
Ham: `kanit/esya/tarama_satirlar.json.gz`.

| sınıf | bulgu | karar |
|---|---|---|
| Sıradan taban + varyant (513 satır) | %20'yi aşan tek sapma Sv0 Pole Axe (+%23; yuvarlama: 16↔13). Çift el topuz −%14 (savunma artısının karşılığı, v91), Mızrak −%13 (hız), Uzun Mızrak = Çift El Balta saldırısı + can (delme 1,0↔1,4) | tasarım içi; savaş kanıtı aranmadı |
| Eşsiz (formül, `uniqueStats`) | formülle birebir (±%1). El yazımı Sv15 eşsizleri (Sharp Fang, War Axe, Iron Star) formülün %37–64 üstü | fikstür/PvE planında yok; erken oyun düşmesi; kanıtlanmadı → değişmedi |
| KO eşsiz silahlar (Mirage Sword, Hanguk, Lugias, Helenid, Chitin Bow, Eagle's Eye, KO topuzlar/asalar) | eşsiz formülünün −%17…−%100 altı (KO asalarında büyü yok); fiyatları eşsiz (×10) | baskın değil; zayıflık kullanıcı kararı (KO asalarında büyü yok) → değişmedi |
| KO zırh setleri (Chitin/Full Plate/Crimson/Crystal), Dread Shield | sıradan zırhın +%90–150, Dread Shield savunma 261 (+4) ↔ kalkan 45 | KO ölçeği (kullanıcı tablosu), eşsiz fiyatı (×10), fikstürde/PvE planında yok; eşit bütçeli savaş kanıtı koşulmadı → değişmedi (§9) |
| KO takılar (kademe tabanında: j:ear:1/5/7, j:neck:6/7, j:ring:7 …) | sınıfa göre değeri değişen nitelik (dex/str/mp) + savunma; her uzmanlık aynı takıyı taşıdığı için kademe içinde seçim yok | kanıt aranmadı → değişmedi |
| **KO kademe tabanı silahları** | aşağıdaki tablo | Meydan'da kanıtlandı (§4) |

KO kademe tabanı silahları — birincil değer Standart+4 / Nadir+7, aynı kademe ve el sayısındaki en iyi sıradan silah, kendi
türünün formülü (topuzda savunma saldırı karşılığı sayıldı):

| eşya | kademe | önce S+4 / N+7 | en iyi sıradan | önce prim | sonra S+4 / N+7 | sonra prim |
|---|---|---|---|---|---|---|
| Raptor | 6 (vt) | 148 / 175 | Bone Cleaver 94 / 154 | +%57 / +%14 | 111 / 131 | +%18 / −%15 |
| Mirage Dagger (×1,5) | 6 | 109,5 / 130,5 | Blood finger 66 / 108 | +%66 / +%21 | 78 / 91,5 | +%18 / −%15 |
| Iron Impact | 7 | 148 / 168 | Blade Axe 108 / 175 | +%37 / −%4 | 129 / 146 | +%19 / −%17 |
| Hell Breaker | 7 | 149 / 169 | Blade Axe 108 / 175 | +%38 / −%3 | 130 / 147 | +%20 / −%16 |
| Iron Bow | 7 | 95 / 107 | (kendi formülü 77 / 127) | +%23 / −%16 | değişmedi | |
| Iron Crossbow | 7 | 86 / 99 | (kendi formülü 77 / 127) | +%12 / −%22 | değişmedi | |
| Elixir / Oasis Staff | 7 | element 80 / 104 (büyü yok) | staff:6 büyü+element 132 / 215 | — | değişmedi | |
| Wood / Wizard Staff | 0 / 1 | element 32 / 56 | (Sv0 varyantları 17 / 28) | | değişmedi | |

## 3. Değerin belirlenmesi (görev 2 — Iron Impact ve aynı türden sapmalar)

1. **Saldırı: geometrik orta kuralı.** KO değeri tek dizidir, nadirliği bilmez. Aynı kademe/el sayısındaki en iyi sıradan
   silahın Standart+4 ve Nadir+7 değerlerinin geometrik ortasına eşitlenir: `f = √(sıradan₄·sıradan₇ / (KO₄·KO₇))`, bütün
   dizi ×f (KO artı eğrisinin biçimi korunur). Iron Impact f = √(108·175/(148·168)) = **0,872 → 0,87**; Hell Breaker 0,869 → 0,87;
   Raptor 0,748; Mirage Dagger 0,706. Sonuç: KO silahı Standart'ta ~%18–20 üstün, Nadir+7'de ~%15–17 altında; ortalamada eşit,
   **KO kimliği sabit element hasarı (ed)**.
   * "80'e düşür" (Çift El Kılıç tabanı) karşılaştırması: 80, KO dizisinin +1'i değil, sıradan Standart tabanıdır; KO eşyası nadirlik
     ve artı çarpanı almadığı için +4'te 80 → Standart Çift El Kılıç'tan (101) bile zayıf olurdu (Nadir+7'de 164'e karşı ~100).
   * KO primi karşılaştırması (diğer KO silahları kendi türlerinin S+4 / N+7'sine göre, önce): Raptor +%57/+%14, Mirage +%92/+%40,
     Iron Bow +%23/−%16, Iron Crossbow +%12/−%22; ortanca (Mirage hariç) ≈ +%40 / −%1. Iron Impact (savunma karşılığıyla) +%40/−%3:
     KO ortalamasındaydı; sapan Mirage Dagger ve Raptor'du. Kural hepsini aynı noktaya getirir.
   * Savunma/yan stat: KO dizisi tabanın bütün statını değiştirir; Iron Impact Çift El Topuz'un savunma artısını (2+2t) ve silah
     delmesini (pen) **taşımaz**. KOK ayrıştırması (Sv65 Sur, aynı yan stat tohumu, `kok_gunluk.tar.gz: kok_once/sur_off_L65_sword2_mace2_fac_ws.log`):
     saldırı +14,2, sabit hasar +6,5, kritik −2,6, delme −10,4 → net +4,9 (çift el kılıca).
2. **Meydan doğrulaması** (KOK, N=40, 7 rakip × 2 katman × 4 bileşim = 560 savaş/değişken, aynı savaş tohumları, iki silaha aynı
   yan stat tohumu `WSEED=424242`, fren açık): hedef en iyi aynı el sayılı alternatifle fark ≤ ~5.
   * Iron Impact deneme (365M): ×1 / ×0,92 / ×0,86 → Yaran Sv63 +10,8 / +7,8 / +4,4, Sv65 +9,0 / +6,8 / +4,7; Sur Sv63 +2,5 / −0,9 / −4,1.
     Kural değeri 0,87 doğrulamada (989,5M) Yaran +4,2/+5,1/+5,7, Sur −0,9/−0,7/−0,4. Eşya Zırh Yaran için hâlâ en iyi çift el
     seçimi (çekici), Sur için baltayla eşit.
   * Mirage Dagger: saldırı ×0,8 / ×0,7 → Sv61 +15,0 / +10,1. Ayrıştırma (×0,7, `kok_gunluk.tar.gz: deneme/f86/a61_dec.log`): saldırı payı −0,5, **sabit
     zehir payı +15,7** — hızlı ve sık vuran Ağu'da düz zehir (her isabette, savunma yok sayılır) Iron Impact'teki karşılığının
     (~6,5) 2,4 katı. Bu yüzden zehir 10+10 → 3+3/artı (≈ ×0,3). Doğrulama: −2,2 / −1,4 / −1,6 (Sv60/61/62; gürültü ±2–3).
   * Raptor: saldırı ×0,85 / ×0,75 / ×0,66 → çift el kılıca +16,0 / +11,2 (365M); doğrulamada çift el baltaya ×0,748 +9,4/+10,9,
     ×0,66 +7,0/+8,7 (Sur/Yaran): Standart katmanda fark saldırı düştükçe kapanmıyor (Sv60–62'de can düşük, düz zehir görece büyük).
     Mirage'la aynı yol: saldırı kural değerinde (×0,748), zehir 5+5/artı → **+2,8 / +3,0**.
   * Hell Breaker: saldırı ×0,87 ve alev 20+10 → Sur +3,0, Yaran +9,0; alev Iron Impact düzeyine (10+10) → **−0,2 / +6,2**
     (Iron Impact'in aynı yoldaki +5,1'inin üstünde: alev, INT ve buz direnci kimliğini taşır).
3. **Kanıtlanmayan ya da eşiğin altındaki adaylar (değişmedi):** Iron Crossbow ↔ Iron Bow Sv64 nişancı +3,2 (Sv61 sıradan −1,8);
   Elixir Staff Sv64 alaz'da önceki kademe asasından (staff:6, eşit bütçe) **−6,5** zayıf (standart katman −15,9, nadir +3,1) —
   kanıtlı zayıflık, ancak düzeltmesi "KO asalarında büyü yok" kullanıcı kararını değiştirmeyi gerektirir (§9).
4. **Yapay ceza yok:** bütün değişiklik `items.js` SPECIAL değerlerinde; Meydan'a özgü kural eklenmedi.

Alternatiflerin tamamı (önce, 989,5M, Iron Impact = B; A alternatif):

| | Sv63 | Sv64 | Sv65 |
|---|---|---|---|
| Sur (saldırı düzeni): balta / çift el kılıç / tek el kılıç (kavrama) / kılıç+kalkan | +5,1 / +6,2 / +13,2 / −4,1 | +5,5 / — / — / — | +3,2 / +4,9 / +11,0 / −8,3 |
| Zırh Yaran (olağan düzen): balta / çift el kılıç / kılıç+kalkan | +10,9 / — / +2,6 | +12,0 / — / — | +9,2 / +11,8 / −6,7 |
| sonra: Yaran balta / kılıç+kalkan; Sur balta | +4,2 / — ; −0,9 | +5,1 / −9,0 ; −0,7 | +5,7 / — ; −0,4 |

Eşit bütçeli kılıç+kalkan her iki uzmanlıkta en güçlü kurulum olmaya devam ediyor (Sur kimliği).

## 4. Sur Bekçisi doğrulaması (görev 3)

Sur olağan düzen, tek el kılıç (kavrama) → çift el topuz, aynı yan stat tohumu, 989,5M, N=40 (`kanit/esya/sur/`):

| Sv | fren açık önce → sonra | FREN=0 önce → sonra |
|---|---|---|
| 30 | +1,5 → +1,5 (eşya değişmedi) | +1,5 → +1,5 |
| 50 | +0,3 → +0,3 | +0,3 → +0,3 |
| 65 | +17,0 → **+13,5** | +17,4 → **+13,8** |

Sv30/50'de topuz üstünlüğü yok (kök mekanik sonucu korunuyor; bu turda o kademelerin eşyası değişmedi, parmak izi aynı).
**Sv65'teki fark Iron Impact'e özgü değil:** Sur'un saldırı düzeninde (§3 tablosu) sıradan Çift El Balta da kavramalı kılıcı
+7,8 (Sv65) / +8,1 (Sv63) geçiyor; Iron Impact'in kendi payı +3,2…+5,5 → −0,4…−0,9. Kalan, 63–65'te tek el kılıcın (kavrama)
çift el silahların gerisinde kalması: ana oturumun kalibrasyon/kök mekanik konusu (eşya değeri değil).

## 5. Uzmanlık katsayısı

`meydan-denge.js` değiştirilmedi. Not: Sv60–62'de Ağu katsayısı Mirage Dagger'ın eski değeriyle kalibre edilmişti (jamadarlı Ağu
%35–40); yeni değerle Ağu'nun olağan kurulumu bu seviyelerde zayıflar → **yeniden kalibrasyon gerekir** (§6 listesi).

## 6. Etkilenen Meydan seviyeleri (görev 5)

Yöntem: `git archive HEAD(31d04f8) oyun-son/shared` → `/tmp/k_once`; her seviye 12–65 için iki kökte
`LEVEL=L N=4 OFF=989500000 node r28_actual.mjs` ve `OLCUM=1 LEVEL=L N=4 NT=2 OFF=989500000 node meydan_kalibre.mjs`, çıktılar
bayt bayt karşılaştırıldı. Ek: fikstür eşyalarının parmak izi (`esya_parmakizi.mjs`) farklı seviyeler: 60–65.

* **R28 etkilenen seviyeler: [60, 61, 62]** (R28 yalnız olağan profili kullanır: Ağu'nun hançeri = Mirage Dagger; Iron Impact
  yalnız can/saldırı profillerinde → 63–65 R28'de aynı).
* **R29 etkilenen seviyeler: [60, 61, 62, 63, 64, 65]** (Ağu olağan + Sur/Yaran/rahip can-saldırı profilleri). 12–59'un hepsinde
  iki tür çıktı bayt bayt aynı (54/54 seviye karşılaştırıldı; `kanit/esya/kapsam/KAPSAM.txt`, `sha256.txt`).
* Raptor ve Hell Breaker hiçbir fikstürde yok (Meydan ölçümlerini etkilemez; gerçek oyuncu kurulumunu etkiler).

## 7. PvE ve XP yan etkisi

`test/pve/dogrula.sh` (önce `/tmp/k_once`, sonra son değerler; OFF 7 900 000; sistemler stage, tier, depth, kule, seal, rift,
well, baskin, clanboss + Kül Kulesi merdiveni) ve `yan_karsilastir.py` (`kanit/esya/pve/`):

* tier 480, depth 288, kule 192, seal 72, rift 48, well 144, baskin 48, clanboss 144, merdiven 16 satır: **hepsi birebir aynı**
  (eşit bütçe planlarında değişen eşya yok; Sv65 planlarında Sur kılıç, Ağu dagger:7).
* stage 840 satırın 15'i farklı, **hepsi Ağu Ustası Sv60–62** (bot ekipmanı `w:dagger:6` = Mirage Dagger çekiyor). Kazanma oranı
  değişen 5 hücre: Sv60 q0.2 3-25 (bölge kapısı) %37,5 → %6,3; Sv60 q0.45 3-25 %100 → %93,8; Sv61 q0.2 4-4 %68,8 → %62,5;
  Sv62 q0.2 4-10 %31,3 → %18,8; Sv62 q0.45 4-9 %93,8 → %100 (N=16; kalan 10 hücrede yalnız tur sayısı). Düşük ekipmanlı (q0.2)
  Ağu'nun 3-25 kapısı belirgin zorlaştı: Mirage Dagger'ın eski değeri bu hücreyi taşıyordu.
* **65. seviye süresi** (`XP_POLICY.mjs`, POLICY_CAP=70, SEED_OFFSET=970000001, DAYS=60, STOP_AT_65=1, TIERS=0,1,2,3) dört yolda
  (Ağu, Sur, Zırh Yaran, Bozan — değişen eşyaları kuşanabilen yollar): 16 hücrenin **16'sında gün aynı** (Ağu 39/37/33/30,
  Sur 39/37/31/27, Yaran 38/36/30/27, Bozan 40/38/32/29). Ortalama fark **0 gün** (≤0,5 ölçütü karşılandı); iki satırda
  (Ağu kademe 2, Yaran kademe 1) iç defter farklı, 65'e varış günü aynı.

## 8. Testler ve arayüz

* `node test/uyum/replay_kayit.mjs`: **1024/1024** (V11/V19/V82/V90 × 256, `gecti: true`).
* `NODE_PATH=/opt/npm-tools/node_modules node tools/paket/paketle.mjs` → `pk-oyun-*.js` yeniden üretildi; `test/statik/paket_taze.mjs` geçti.
* `bash test/calistir.sh` (tarayıcısız): **bütün satırlar GECTI** (sözdizimi 215 dosya, importlar, dosya sınırı 274/511, paket
  tazeliği, V22–V36 kabul, V11 PvP dispatch, P35 274, R5 40, birim, içerik, EN tarama, replay, sunucu güvenliği, PostgreSQL).

Arayüz: eşya statları her yerde `shared/items.js`'ten hesaplanıyor (`ui-core.js` itemLine/mainStats, `ui-esya.js` itemStats,
`esya-parts.js` karşılaştırma, `ui-town.js`); TR ve EN metinlerinde (`js/i18n/en-*.js`) bu eşyaların sayısı yazılı değil
(arama: ad ve 130/61/124 değerleri) → otomatik güncellenir. Paketler yeniden üretildi (`paketle.mjs`, `paket_taze.mjs` geçti).

## 9. Ana oturum / kullanıcı için açık noktalar

1. **KO nadirlik kuralı (mekanik):** KO özel eşyalarının nadirlikten bağımsız olması bütün kademe tabanı KO eşyalarında (silah,
   takı) Standart katmanını Nadir'e eşitliyor. Sayısal düzeltme ortalamayı dengeler, katmanlar arasında ±%15–20 kalır
   (Standart'ta üstün, Nadir+7'de zayıf). Kalıcı çözüm kural düzeyinde (ör. KO dizisine nadirlik çarpanı) — bu turun yetkisi dışında.
2. Elixir/Oasis Staff önceki kademe asasından zayıf (Sv64 −6,5); KO asalarında büyü yok kararı gözden geçirilmeli.
3. Sv63–65'te Sur'un kavramalı tek el kılıcı bütün çift el seçeneklerinin 8–13 puan gerisinde (eşya dışı).
4. Kalibrasyon: uzmanlık katsayısı ve kurulum dengesi, en az §6'daki seviyelerde yeniden.
