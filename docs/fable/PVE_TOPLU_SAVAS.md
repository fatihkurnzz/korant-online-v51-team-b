# PvE ve toplu savaş denetimi — Fable (2026-11-30, dal `fable/pve`)

Kapsam: düello dışındaki bütün savaş sistemleri — bölge aşamaları (Olağan, Çetin, Yaman), Yeraltı Ocağı (`depth`), Kül Kulesi
(`kule`), Mühürlü Oda (`seal`), Gök Yarığı (`rift`), Avcı Seferi (`well`), etkinlik boss'ları (Dünya Baskını `baskin`, Oba Avı
`clanboss`), Akın (`akin`), Sancak Savaşı (`banner`), Anıt Savaşı (`anit`), Hisar Kuşatması (`siege`), Kristal Nöbeti (`nobet`,
solo ve 4 kişilik ortak oda). `battle.js`, `meydan-denge.js`, `bots.js`, `game.js`, `world.js` DEĞİŞMEDİ. Motor sürümü değişmedi
(91). Değişiklikler yalnız savaşın kurulduğu yerde (`solo.js` çarpan tabloları, `modes.js` Avcı Seferi kurulumu).

## 1. Karar özeti

| Sistem | Ölçüldü | Kusur | Durum |
|---|---|---|---|
| Bölge aşamaları (Olağan) | 40 aşama × 8 yol × 3 eşya, 13 440 savaş | Ağu Sv 55–60'ta geride (orta eşya %62–81, öbürleri %90–100) | **DÜZELTİLDİ** (Haydut oyun sonu payı) |
| Çetin / Yaman kademe (Sv 65) | 10 aşama × 2 kademe × 8 yol × 3 eşya, 7 680 | Ağu/Nişancı Yaman'da Nadir +5 ile %6–44 (öbürleri %100); Yaman boss'unda rahipler | Haydut **DÜZELTİLDİ**; rahip-Yaman boss **AÇIK** |
| Yeraltı Ocağı | 12 kat × 8 × 3, 6 912 | Kor katlarında (58–60) Ağu %12–38, Nişancı %42–50 (öbürleri %83–100) | **DÜZELTİLDİ** |
| Kül Kulesi | 8 kat + %50 merdiveni, 4 608 + 2 048 | Haydutlar %50 katı 45–61, öbürleri 70–110+ | **DÜZELTİLDİ** (68–85); büyücüler üstte **AÇIK** |
| Mühürlü Oda | 3 Sv × 8 × 3, 1 728 | Nadir eşyada doygun (%100), Standart +4'te dağınık | ölçüldü, kusur yok sayıldı |
| Gök Yarığı | 2 Sv × 8 × 3, 1 152 | Standart +4'te Ağu %0–4 (Sv 65) | Sv 65 kısmen düzeldi; Sv 50 Standart **AÇIK** |
| Avcı Seferi | 3 Sv × 2 rota × 8 × 3, 3 456 | Derin rotada Otacı her seviyede %0–17, Büyübozan Sv 50–65 Nadir +5 %4–8, Sur Sv 50 Nadir +5 %0–8, Nişancı Sv65 %42–50, Alazcı Sv30 %8–25 | **DÜZELTİLDİ** (yalnız derin rota); standart rotada düşük eşya yayılımı **AÇIK** |
| Dünya Baskını / Oba Avı | 3 Sv × 8 × 2 eşya (× 3 kademe), 768 + 2 304 | Hasar payı yola göre 0,39–2,55× (Sv 65 Sur ×0,5, Boran ×1,5) | **DÜZELTİLDİ** (0,69–1,45×) |
| Akın | 3 Sv × 8 × 3, 1 152 | Rahipler 130 tur sınırına dayanıyor (255 savaş), Köz ödülü rahip/büyücüye ulaşılmaz | **AÇIK** |
| Sancak Savaşı | doğal kurulum 1 152 + rol 24 hücre × 96 | Otacı/Büyübozan rolü %88–96; Sv 65 q.8 Sur/Yaran %25 | **AÇIK** |
| Anıt Savaşı | doğal kurulum 1 536 + rol 32 hücre × 96 | Otacı/Büyübozan %75–84 (Sv ≥35); Sv 65 q.8 Sur/Yaran %30 | **AÇIK** |
| Hisar Kuşatması | 3 Sv × 8 × 2, 1 152 | Rahip ↔ rahip dalgasında 300 tur kilitlenmesi (128 savaş); Sv 65 q.8 Otacı puanı 508 / öbürleri ~1 000 | **AÇIK** (motor/YZ) |
| Kristal Nöbeti solo | 5 Sv × 4 çift × 3 evre × 3 eşya, 8 640 | Eski ölçüt (çift farkı ≤10) N=24'te gürültü sınırında; q.55'te büyücüler muhafız evresinde %8–50 | **AÇIK** (bkz. §5.12) |
| Kristal Nöbeti ortak oda | 2 Sv × 3 evre × 3 eşya, 1 728 oda | q.3 Sv 50 boss %0; q.55/q.8 doygun | **AÇIK** |
| Dev Solucan (öğretici), Taş Yemini, Destan | ölçülmedi | — | kapsam dışı bırakıldı |

## 2. Yöntem

- **Gerçek dispatch:** her savaş `apply(p, {type:'battle.start', mode, …})` → `setupOf` → `autoPlay` → `apply(p, {type:'battle.finish'})`.
  Her hücrenin ilk savaşı ayrıca `replay` ile doğrulandı. Kristal Nöbeti `MemoryStore` + `dispatch` (`nobet.join`, `coop.join`,
  `coop.act`, `coop.done`) ile. Kural yeniden yazılmadı.
- **Eşya:** Sv 30/50/65'te önceki turların eşit bütçeli planları (`test/pve/PLANS_R33.json`: Standart +4, Nadir +7; Nadir +5 =
  +7 planının +5'e kırpılmışı); ara seviyelerde ve grup modlarında `botPlayer` kalitesi q (0,2 / 0,3 / 0,45 / 0,55 / 0,8). Eşya
  yasallığı `item.equip` ile sağlanır; iksir 2+2.
- **Halk:** tohumların yarısı ocak, yarısı sancak; her satırda ayrı oran. Halk farkı hiçbir PvE sisteminde gürültü üstünde
  çıkmadı (havuzda en çok ±4 puan; Sancak Sv65 q.8 95/85, aynı sistemin öbür hücrelerinde işaret tutarsız).
- **Güven aralığı:** Wilson %95 (oranlar), normal yaklaşım (ortalamalar, eşli farklar). Havuz tablolarında hücreler bağımsız
  olmadığından aralık iyimserdir; kararlar hücre düzeyinde ve tekrar eden örüntüyle verildi.
- **Tohum ayrımı:** tespit `OFF=7100000`; ayar `OFF=7400000` (Kule merdiveni, Avcı ayarı, aşama kontrolü); bağımsız doğrulama
  `OFF=7900000` (aşama, kademe, ocak, kule, mühür, yarık, etkinlikler, kule merdiveni 7900011), Avcı son biçimi `OFF=8600000`.
  Etkinlik düzeltmesi tespit verisinden (7100000) hesaplandı ve yalnız 7900000'de doğrulandı. Ayar tohumunda elde edilen sayı hiçbir
  yerde doğrulama diye verilmedi.
- **Önce/sonra:** aynı OFF iki kökte koşuldu: `git archive 73c6c52 oyun-son/shared` (önce) ve çalışma ağacı (sonra).

## 3. Değişiklikler (`oyun-son/shared/solo.js`, `oyun-son/shared/modes.js`)

1. **`SOLO.endPath` (yeni) — Haydut oyun sonu payı.** Ağu ve Nişancı'nın can/saldırı/büyüsü, sınıf ve yol payının üstüne:
   Ağu Sv 50: 1,0 · 55: 1,12 · 60: 1,2 · 65: 1,3; Nişancı Sv ≤55: 1,0 · 60: 1,1 · 65: 1,25. Yalnız `stage`, `depth`, `kule`, `rift`,
   `seal`. Avcı Seferi, Kristal Nöbeti ve etkinlikler kendi tablolarıyla ayarlı olduğu için bilerek hariç (bu sistemlerde sonuç
   bayt düzeyinde aynı kaldı, §6). Sv < 50 değişmez.
2. **`SOLO.eventPath` — seviye düğümleri.** Tek sayı yerine Sv 30/50/65 düğümleri; düğüm = önceki sayı / ölçülen hasar payı
   (tespit verisi). Yalnız Oba Avı ve Dünya Baskını. 8 yolun ortalama hasarı korunur.
3. **`SOLO.wellDeep` + `avciDeepHero` (yeni) + `modes.js well.build`.** Avcı Seferi v3 "Derin Av Rotası" (route[2]=1) seçildiğinde
   kahramana yol payı: Otacı 1,25/1,35/1,45 (Sv 25–30/50/65), Büyübozan 1/1,12/1,3, Sur Sv 50 1,15, Nişancı Sv 65 1,1, Alazcı Sv
   25–30 1,15 (can, savunma, saldırı, büyü). Standart rota bayt düzeyinde aynı (72/72 hücre özdeş, §5.6). İlk deneme (aynı
   çarpanları `wellPath`'e koymak) bağımsız tohumda standart rotada düşük eşyalı Otacı'yı %8'den %100'e çıkardığı için **reddedildi**
   (`kanit/pve/ARA_AVCI_8300000_ret_tablolar.md`).

Hepsi savaş kurulurken birime yazılır; motor ve kayıtlı savaşların tekrarı değişmez (replay 1024/1024, §6).

## 4. Ölçüt

Bir hücrede (seviye × eşya × alt içerik) bir yol, öbür yedisinin ortalamasından >15 puan sapıyorsa "aykırı". Haydut açığı =
(Ağu+Nişancı)/2 − öbür altı yolun ortalaması. Etkinliklerde ölçüt: yolun boss hasarı / 8 yolun ortalaması. Gruplarda önceki
turların rol ölçütü (aynı sınıfın iki yolu, eş eşya, taraf değiştirerek iki savaş; hedef %45–55).

## 5. Sistemler

### 5.1 Bölge aşamaları (Olağan) — DÜZELTİLDİ (Sv 55+ Ağu)
40 aşama (her bloğun 4. ve 5. aşaması, Sv ≥12), oyuncu aşamanın seviyesinde, q 0,2 / 0,45 / 0,8; N=16/yol/hücre.
Tespit (7100000) havuz: q0,45 ortalama eşyada yollar %91–99, q0,8'de hepsi %100 (beklenen: güçlü eşya), q0,2'de %19 (Ağu) – %67
(Yaran). Sv 55–60 orta eşyada Ağu %62–81, öbürleri %90–100. Bağımsız doğrulama (7900000): ortalama haydut açığı **−7,9 → −2,5**
puan (105 hücre grubu), aykırı hücre-yol 198 → 185 (kalanların çoğu q0,2 zayıf eşyada Sur/Yaran yukarı, Ağu aşağı). Sv < 50
aşamaları bayt düzeyinde aynı. Tur sınırına dayanan savaş: 0.

### 5.2 Çetin / Yaman kademe — Haydut DÜZELTİLDİ, rahip-Yaman boss AÇIK
Sv 65, 10 aşama × 2 kademe, Standart +4 / Nadir +5 / Nadir +7, N=16.

| doğrulama 7900000 (havuz) | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran |
|---|---|---|---|---|---|---|---|---|
| Nadir +5 önce | 100 | 100 | **69** [63–74] | 94 | 95 | 88 | 98 | 100 |
| Nadir +5 sonra | 100 | 100 | **98** [96–99] | 100 | 95 | 88 | 98 | 100 |
| Standart +4 önce | 56 | 66 | **1** [0–2] | **7** | 41 | 12 | 36 | 12 |
| Standart +4 sonra | 56 | 66 | **32** [27–37] | **40** | 41 | 12 | 36 | 12 |

Haydut açığı −16,8 → +0,7 puan. Hücre düzeyinde en büyük örnek: Yaman 4-4 Nadir +5 Ağu 6 → 94, Yaman 3-9 12 → 100.
**Açık:** Yaman boss aşamalarında (2-25, 4-25) Nadir +5 ile Büyübozan %0–25, Otacı %25–81 (öbürleri %94–100); Nadir +7'de
%81–94. Bu kurulumda rahip payı ayrı bir boss ayarı ister; bu turda dokunulmadı. Standart +4'te Sv 65 kademe içeriği çoğu yol
için zor (%12–66) — kademe "65. seviyede açılır, en sert tur" tasarımına uygun sayıldı, kusur kabul edilmedi.

### 5.3 Yeraltı Ocağı — DÜZELTİLDİ
Sv 30 (kat 2, 5), Sv 50 (22, 25), Sv 65 (37–60 arası 8 kat), N=24. Nadir eşyada katların çoğu %100 (doygun; kat ödülü dönem başına
bir kez olduğu için ilerleme ölçüsü kor katları 51–60'tır). Doğrulama (7900000) kor katı 60: Nadir +5 Ağu **12 → 92**, Nişancı
**42 → 96** (öbürleri 92–100); kat 58 Nadir +5 Ağu 38 → 96, Nişancı 50 → 96; Nadir +7 kat 60 Ağu 58 → 100. Haydut açığı
−12,5 → +1,1; aykırı 59 → 43. Önceki turun "Kor Kat 55/60 Standart +4 %2–7, Nadir +5 %82–86, Nadir +7 %95, Ağu %75" bulgusu:
Standart +4 düşüklüğü sürüyor (Sv 65 Standart +4, kat 58–60'ta %0–33) — kor katları bilerek sertleşen son içerik, kusur sayılmadı;
Ağu farkı kapandı.

### 5.4 Kül Kulesi — DÜZELTİLDİ (haydut), büyücü üstünlüğü AÇIK
Kule sonsuz olduğu için ana ölçü "%50 katı" (merdiven, `test/pve/merdiven.mjs`, N=16, katlar 40–110):

| %50 katı | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran |
|---|---|---|---|---|---|---|---|---|
| Nadir +5 önce (7900011) | 70 | 83 | **45** | **51** | 72 | 72 | 102 | >110 |
| Nadir +5 sonra | 70 | 83 | **68** | **73** | 72 | 72 | 102 | >110 |
| Nadir +7 önce | 86 | 98 | **60** | **61** | 85 | 82 | >110 | >110 |
| Nadir +7 sonra | 86 | 98 | **84** | **85** | 85 | 82 | >110 | >110 |

Ayar hedefi (7400000 tohumları): Haydutları Sur/Otacı/Büyübozan/Yaran öbeğinin ortasına (Nadir +5 ≈76, Nadir +7 ≈85) çekmek.
**Açık:** Alazcı ve Boran Bilgesi kulede öbürlerinden 20–40 kat yukarıda (%50 katı >110). Kat 50–60 aralığında bu %100 doygunluk
olarak görünür; tek tek katlarda kusur yaratmıyor, sonsuz sıralamada büyücülere üstünlük veriyor. Büyücü payını düşürmek öbür
modları da etkileyeceği için bu turda yapılmadı.

### 5.5 Mühürlü Oda, Gök Yarığı — ölçüldü
Mühürlü Oda: Nadir eşyada her yol ve seviyede %100 (doygun; boss ve ödül erişimi tam). Standart +4'te Sv 50 Otacı %42, Ağu %62;
Sv 65 Ağu/Büyübozan %42 (öbürleri %71–100). Gök Yarığı: Nadir eşyada %96–100; Standart +4'te Sv 50 Ağu %4, Büyübozan %0
(Sur/Yaran %88) — düşük eşya yayılımı **açık**. Doğrulamada (7900000) Sv 65 Standart +4'te Ağu 0 → 67, Nişancı 25 → 96 (endPath); Sv 50 değişmedi (düğüm 1,0).

### 5.6 Avcı Seferi — DÜZELTİLDİ (derin rota)
Önce: rota biti ile halk ölçüm betiğimde karışmıştı (ilk koşuda "sancak %100 / ocak %0" gibi görünen sonuç halk değil, v3
**Derin Av Rotası**). Betik düzeltildi; rotalar ayrı hücre.

| derin rota, doğrulama 8600000 | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran | yayılım |
|---|---|---|---|---|---|---|---|---|---|
| Sv 30 Nadir +5 | 75→75 | 42 | 29 | 21 | **0→42** | 42 | **8→50** | 29 | 75→54 |
| Sv 30 Nadir +7 | 88 | 100 | 83 | 75 | **0→67** | 96 | **46→92** | 92 | 100→33 |
| Sv 50 Nadir +5 | **0→79** | 96 | 88 | 71 | **0→58** | **8→79** | 92 | 67 | 96→38 |
| Sv 50 Nadir +7 | **50→100** | 100 | 100 | 92 | **17→88** | 75→100 | 88 | 88 | 83→12 |
| Sv 65 Nadir +5 | 100 | 88 | 100 | **42→75** | **17→96** | **8→88** | 92 | 92 | 92→25 |
| Sv 65 Nadir +7 | 100 | 100 | 100 | 79→100 | **12→96** | **21→96** | 100 | 100 | 88→4 |

Standart rota: önce ve sonra 72/72 hücre özdeş. Ödül kuralı (dalga başına taş, kısmi ödül) değişmedi.
**Açık:** (a) Standart rotada Nadir eşyada her yol %100 (önceki turların "+7 doygunluğu" bulgusu sürüyor; v3 derin rota bunun
cevabı olarak duruyor ve ödülü aynı). (b) Standart rotada Standart +4 eşyayla Sv 30 Sur/Yaran %83–88, Nişancı/Otacı %8.

### 5.7 Dünya Baskını ve Oba Avı — DÜZELTİLDİ
Süreli hasar yarışı (kazanma yok). Ölçü: boss hasar payı / 8 yolun ortalaması (Standart +4 ve Nadir +7; Oba Avı 3 kademe), N=16.

| doğrulama 7900000 | Sv | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran |
|---|---|---|---|---|---|---|---|---|---|
| Oba Avı önce | 65 | **0,48** | 1,20 | 1,05 | 0,99 | 0,72 | 0,72 | 1,30 | **1,54** |
| Oba Avı sonra | 65 | 0,94 | 0,96 | 0,96 | 0,96 | 0,97 | 1,00 | 1,06 | 1,15 |
| Oba Avı önce | 30 | 1,00 | **0,69** | 0,97 | 0,84 | 0,91 | **1,49** | 1,17 | 0,93 |
| Oba Avı sonra | 30 | 0,98 | 0,97 | 1,00 | 0,98 | 0,96 | 1,03 | 1,09 | 0,99 |
| Baskın önce | 65 | **0,59** | 1,34 | 1,12 | 1,05 | 0,77 | 0,67 | 1,12 | 1,33 |
| Baskın sonra | 65 | 1,15 | 1,05 | 1,01 | 1,02 | 1,02 | 0,91 | 0,90 | 0,94 |

Ortalama |log sapma|: Oba Avı 0,245 → 0,089, Baskın 0,196 → 0,088; en uç pay 0,39–2,55 → 0,69–1,45. Kalan uçlar: Standart +4'te
Alazcı erken ölüyor (pay 0,72–0,79), Nadir +7'de Alazcı Sv 30 1,45 — eşyaya bağlı, tek çarpanla kapanmaz. Dünya Baskını'nda Köz
(boss hasarı ≥%50) yalnız Nadir +7 ile düşüyor; ortalama hasar eşiğe çok yakın olduğu için Köz oranı yola göre düzeltmeden sonra
da dalgalı (önce %0–94, sonra %0–75; `kanit/pve/dogrulama_7900000.tar.gz`) — eşik tasarımı açık. Sv 15–29 için düğüm yok (Sv 30 değeri kullanılır, ölçülmedi).

### 5.8 Akın — AÇIK
12 dalga, 130 tur sınırı (saatli yarış). Skor = kesim×10 + zafer 200; taş ≥300, Köz ≥500 (pratikte zafer gerektirir).
Tespit: Sur/Yaran her seviyede 560 (tavan); Otacı/Büyübozan her eşyada 129–130 turda sınıra dayanıyor (255/1152 savaş), skor
330–410, Köz %6–37; Alazcı 46–78 turda ölüyor, skor 150–405. Sv 65 Nadir +7 zafer oranı: Yaran 100, Ağu 81, Sur 75, Boran 69,
Nişancı/Otacı 38, Büyübozan 25, Alazcı 19. Sıralama tablosu olan bir yarışta yol farkı büyük ve rahipler için tur sınırı
yapısal. Düzeltme Akın'a özgü yol tablosu ister (Avcı/etkinlik tablosu gibi); bu turda yapılmadı.

### 5.9 Sancak Savaşı — AÇIK
Doğal kurulum (modun kendi müttefik/rakip üretimi; q0,3/q0,8; N=24): kazanma %42–100, yol yayılımı 17–50 puan; Sv 65 q0,8
Büyübozan %58, öbürleri %83–100. 240 tur sınırına dayanan 12/1152. Rol ölçütü (önceki turların ölçütü, N=48 çift = 96 savaş/hücre):
12 hücreden 5'i hedefte. **Otacı/Büyübozan rolü %88,5–95,8** (her seviye ve eşyada), Sv 65 q0,8 Sur/Yaran %25 [16–34],
Ağu/Nişancı %37,5 [28–47].

### 5.10 Anıt Savaşı — AÇIK
Doğal kurulum: %17–100; tur sınırı 0. Rol: 32 hücreden 11'i hedefte. Otacı/Büyübozan Sv ≥35'te %75–84; **Sv 65 q0,8 Sur/Yaran
%30,2 [21,6–38,8]** (önceki turun açığı doğrulandı), q0,3'te %53 (hedefte) — sapma eşyaya bağlı (yüksek eşyada Yaran öne geçiyor);
`GRUP.anit` seviye çarpanı eşyadan bağımsız olduğu için tek çarpanla iki eşya düzeyi birlikte tutturulamaz. Rahip çifti için
`GRUP` çarpanı yok; Otacı'nın üstünlüğü düz müttefik güçlendirmelerinden (Massiveness +1500 can, zırh) geliyor, can/saldırı
çarpanıyla kapanmıyor (önceki turların bulgusuyla tutarlı). İkisi de yetenek/YZ düzeyinde çözüm ister; bu turda yapılmadı.

### 5.11 Hisar Kuşatması — AÇIK (YZ/motor)
4 dalga, her dalga tek yapay kahraman (q 0,3→0,75, can ×0,55, saldırı ×0,6), 300 tur sınırı. Tespit: rahip oyuncu rahip
muhafızla karşılaşınca iki taraf da şifa döngüsünde kalıyor, savaş 300 turda yenilgiyle bitiyor: 128/1152 savaş, Sv 65 q0,8
Otacı 19/24, Büyübozan 15/24. Kilitlenen dalgalar: rahip muhafız (otacı 10, büyübozan 6), Sur 1. Puan: Sv 65 q0,8 Otacı 508,
öbürleri 862–1237. `GRUP.siege` çarpanı (Otacı Sv 65 ×1,548) kilitlenmeyi kırmaz. Çözüm motorda (beraberlik/öfke kuralı) ya da
muhafız sınıf dağılımında; `battle.js` bu görevde yasak olduğu için yapılmadı. Düşük eşyada (q0,3) her yol %0–12 zafer — kuşatma
puanı dalga başına verildiği için ödül erişimi sıfır değil (ortalama 1–1,6 dalga).

### 5.12 Kristal Nöbeti — AÇIK
Önceki turların ölçütü: aynı sınıfın iki yolu, eş eşya/puan, aynı dalgalar; |fark| ≤ 10 puan. Tespit (7100000, N=24 çift):
- q0,3/q0,8 (önceki matris, 5 Sv × 4 çift × 3 evre × 2 eşya = 120 hücre): 105/120 ≤10; doygun %100: 41, %0: 19.
- N=24 eşli farkın standart hatası p≈0,5'te ~14 puan: gerçek fark 0 iken bile hücrelerin yaklaşık yarısı ">10" çıkar. Önceki
  "7/48 hücre >10" bulgusu bu nedenle dengesizlik kanıtı değil; doygun hücrelerde (0 ya da 100) ölçüt bilgi taşımıyor.
- Bilgi taşıyan bölge q0,55 (Nadir +4): 60 hücreden 24'ü >10. Gürültü üstündeki örüntü **sınıf düzeyinde**: büyücüler muhafız
  evresinde Sv 46–59 %8–42 (öbürleri %29–100), dalga evresinde Sv 46–60 %58–83 (öbürleri, Sv 46 Otacı %42 dışında, %83–100); Sv 46'da Otacı dalga %42 /
  Büyübozan %96. q0,3'te Sv 60'ta rahipler %42–79, öbür sınıflar %0–25; Sv 65'te savaşçılar da %54–88, haydut/büyücü %0–33 — eşyaya bağlı sınıf farkı.
- Ortak oda (N=24, 4 kişilik otomatik oda): q0,8 ve q0,55 dalga/muhafız evresi %100 (doygun), Sv 50 q0,3 boss %0, Sv 50 q0,55 boss
  %58–62; Otacı/Büyübozan farkı 12 hücrenin 10'unda ≤10.
Çift ölçütü sınıflar arası farkı göremediği için bu turda Kristal tabloları değiştirilmedi; önerilen ölçü q0,55'te sınıf
bazında, ≥100 çift.

## 6. Yan etki ve uyumluluk kanıtı
- **Replay:** `test/uyum/replay_kayit.mjs` → 1024/1024 (V11/V19/V82/V90, `kanit/pve/replay_kayit.json`).
- **Değişmeyen sistemler bayt düzeyinde aynı** (aynı tohumla iki kök, OFF 8800000): Akın 288, Sancak 192, Anıt 256, Hisar 192
  savaş; Kristal solo 24 hücre ve ortak oda 6 hücre → satırlar özdeş. Avcı standart rotası 72/72 hücre özdeş. Sv < 50 aşama, ocak,
  mühür satırları özdeş.
- **XP hızı:** bkz. §7.
- **Tam regresyon:** bkz. §8.

## 7. 65. seviyeye süre (XP_POLICY, 45 gün, 65'te dur; etkilenebilecek 6 yol × 4 kademe)
Gün (önce → sonra), kademe 0 / 1 / 2 / 3 (`test/pve/XP_POLICY.mjs`, tek tohum, `kanit/pve/xp_hizi.tar.gz`):

| yol | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| agu | 32 → 32 | 30 → 30 | 26 → 26 | 23 → 23 |
| nisanci | 32 → 32 | 31 → 31 | 25 → 25 | 22 → 22 |
| otaci | 35 → 35 | 33 → 33 | 27 → 27 | 23 → 23 |
| bozan | 33 → 33 | 30 → 30 | 27 → 27 | 23 → 23 |
| sur | 33 → 33 | 31 → 32 | 26 → 26 | 23 → 23 |
| alaz | 32 → 33 | 30 → 30 | 26 → 26 | 21 → 21 |

Değişiklikler XP hızını en çok ±1 gün oynattı (tek tohum gürültüsü düzeyi); XP ve ganimet tabloları değişmedi. Gözlem (bu turun
değişikliğinden bağımsız, "önce" sütunu): bu politika betiği HEAD'de hedefin (40/36/32/28) 3–7 gün altında bitiriyor; önceki
Fable kanıtındaki (`kanit/xp`, 38–41 gün) koşuyla aynı ayar değil, ayrıca incelenmeli.

## 8. Regresyon (`bash test/calistir.sh`)
`bash test/calistir.sh` → **TÜMÜ GEÇTİ** (29 satır; replay kayıtları ve canlı v11/v19 replay uyumu dahil, Sunucu + PostgreSQL
7 test). Tarayıcı turu koşulmadı (kapsam dışı; istemci değişmedi). Özet: `kanit/pve/calistir_ozet.txt`.

## 9. Açık kalanlar (öncelik)
1. Grup rahip çifti (Sancak/Anıt Otacı %75–96): yetenek/YZ düzeyinde (düz müttefik güçlendirmeleri), çarpanla kapanmıyor.
2. Hisar rahip↔rahip kilitlenmesi (300 tur): motor ya da muhafız kurulumu kararı.
3. Akın rahip tur sınırı ve Köz erişimi; Akın'a özgü yol tablosu.
4. Sancak/Anıt Sv 65 yüksek eşyada Sur/Yaran (%25–30) ve Ağu/Nişancı (%37–41): eşyaya bağlı grup çarpanı.
5. Kristal Nöbeti: q0,55'te büyücü muhafız evresi; sınıf bazlı ölçüt ve ≥100 çift.
6. Yaman boss'unda rahipler (Nadir +5), kulede büyücü üstünlüğü, düşük eşyada (Standart +4) yol yayılımı (Avcı standart rota,
   Gök Yarığı, kademe).
7. Ölçülmeyenler: Dev Solucan, Taş Yemini, Destan savaşları; Sv 15–29 etkinlik hasarı; gerçek oyuncu kararları (her şey otomatik
   oyunla); canlı çok oyunculu Kristal odası.

## 10. Komutlar (depo kökünden; Node 22)
```bash
NODE="node --experimental-default-type=module"
# eski kök (önce): yalnız shared/ gerekir
mkdir -p /tmp/once && git archive 73c6c52 oyun-son/shared | tar -x -C /tmp/once
# tam ölçüm matrisi (tek süreç, sırayla): stage tier depth kule seal rift well baskin clanboss akin banner anit siege
bash test/pve/matris.sh /tmp/pve/temel 7100000
# önce/sonra bağımsız doğrulama (aynı OFF iki kökte) + kule merdiveni
bash test/pve/dogrula.sh /tmp/once/oyun-son oyun-son /tmp/pve/dogrula 7900000
SYSTEMS=well bash test/pve/dogrula.sh /tmp/once/oyun-son oyun-son /tmp/pve/dogrula3 8600000
python3 test/pve/ozet.py /tmp/pve/dogrula            # hücre tabloları
python3 test/pve/havuz.py /tmp/pve/dogrula/*_once.json # havuz tabloları
# ayar araçları (ayar tohumu 7400000; kaynak dosyayı değiştirmez)
ENDPATH='{"agu":{"hp":[[65,1.3]],"atk":[[65,1.3]],"mag":[[65,1.3]]}}' PATHS=agu $NODE test/pve/merdiven.mjs oyun-son /tmp/m.json
PATHS=otaci,bozan MS=1,1.15,1.3,1.45 $NODE test/pve/ayar_avci.mjs /tmp/once/oyun-son
# grup rol ölçütü ve Kristal
N=48 OFF=7100000 $NODE test/pve/grup_rol.mjs oyun-son /tmp/grup.json
N=24 OFF=7100000 QS=0.3,0.55,0.8 $NODE test/pve/nobet_solo.mjs oyun-son 46,50,59,60,65 /tmp/nobet.json
N=24 OFF=7100000 QS=0.3,0.55,0.8 $NODE test/pve/nobet_coop.mjs oyun-son 50,65 /tmp/coop.json
# XP hızı
PATHS=agu TIERS=0 DAYS=45 STOP_AT_65=1 $NODE test/pve/XP_POLICY.mjs oyun-son
```
Ham sonuçlar: `docs/fable/kanit/pve/` (JSON'lar `.tar.gz` içinde; tablolar `.md`). `dogrulama_7900000.tar.gz` içindeki `well_*`
reddedilen ilk Avcı biçimine aittir; Avcı için geçerli doğrulama `avci_8600000_dogrulama.tar.gz`. Ayar sayıları: `ayar_kayitlari.txt`.
