# D-1 / S1 — ÜÇÜNCÜ DENEME "Kül Öfkesi": ÖN KAYIT (aday ölçümünden ÖNCE, 10.12.2026)

Amaç: K4a açığını kapatmak ("Sv65 baskınında Nadir+5 ölüm oranı ≥ taban + 5 puan": baskı gerçek mi) ve K1/K2/K3/K4b/K4c/K4d/K5'i
korumak. Yetkili ürün kararı: D-1 S1 "kontrollü Sv65 baskın hayatta kalma mekaniği — kademeli öfke veya önlenebilir dönemsel ağır
vuruş". Yasaklar aynen: zayıf/yeni oyuncuyu tek vuruşla öldürme, ek kayıp/ceza, Sv65'e özel ödül katsayısı, sonuca göre fikstür,
ödeme eğrisi taraması, eşik gevşetme. R28 kapalı, R29 ve diğer geçerli kanıtlar korunur; Meydan/PvP, kit seçici, `kozPay`, H1 tanımı,
eşik ve örneklemlere dokunulmaz. Gizli holdout yok; bu bir geliştirici ölçümüdür, kabul kanıtı değildir.

Bu belgeden önce yapılan ölçümler (hiçbiri aday sonucu değildir): (a) taban teşhisi (§1; Kül Öfkesi kapalı, yanmış tohum 566000001,
N=8/hücre); (b) bütünlük: tesisat kapalıyken HEAD ile bayt eşitlik (gear 576/576, zayıf 256/256 satır; yanmış tohum 561000001 /
563000001), tesisat açıkken Sv30/50 satırlarının kapalıyla bayt eşitliği (384/384; yapısal: bu seviyelerde kurulum değişmez);
(c) 2 savaşlık çalışma dumanı (yalnız RC ve kurulum alanı okundu; ödeme/ölüm satırları okunmadı).

Kaynak: `team-b/batu-devam @ c5cd3eebe5…` çalışma ağacı, motor v93. Diğer görevliler aynı anda `shared/` içinde keşif/klan/günlük
dosyalarını değiştirdiği için ölçümler ağacın sabit bir kopyasında koşulur (`shared/*.js` SHA listesi `d1_s1_3/kok_shared_SHA256SUMS`;
baskın yolunu etkileyen üç dosya `baskin.js`, `modes.js`, `battle.js` ürün ağacındaki değişiklikle aynıdır).

## 1. Nedensel teşhis — önceki iki deneme neden kaldı, K4a neden açık
1. **Önceki FAIL'lerin ortak nedeni K1 Sv65'in eski bandıydı** ([1,15; 1,30]; taban 1,10–1,11). Kademeli öfke E=44 K4a'yı (%36,7),
   K2, K3, K4b–d'yi geçmiş, yalnız K1 Sv65 GA [1,106; 1,123] eski bandın altında kalmıştı; C1 şifa kısıtı K2 (1,61) ve K4d'yi bozdu;
   C2 Sv65'e ulaşmadı (K4a %0,4). Nihai paketin kapanış ekiyle Sv65 bandı **[1,08; 1,30]** oldu (`v51k/b2/ON_KAYIT.md`,
   `v51k/b2/SONUC.md`: taban 1,1000 [1,0912; 1,1085] GEÇTİ). Bu kayıtta K1 yürürlükteki bantlarla değerlendirilir (Sv30/50 [1,15; 1,30],
   Sv65 [1,08; 1,30]); Sv65'in eski [1,15; 1,30] bandına göre durumu ayrıca bilgi olarak yazılır (beklenti: eski bant karşılanmaz —
   `D1_S1_ON_KAYIT_2.md` §1.5 üst sınır gerekçesi geçerli; bu deneme o bandı hedeflemez).
2. **Salt `enrageTurn` merdiveni (ilk deneme) neden yanlış araçtı:** (i) bütün seviyelere uygulanır; oysa Sv≤50'de baskı zaten var
   (taban Nadir+5 ölüm Sv30 %12,7, Sv50 %24,8; teşhis: Sv50'de alaz ve boran Nadir+5/+7 8/8 ölüyor) ve Sv30/50 marjları çok dar
   (K1 Sv50 GA alt sınırı 1,150–1,164; K2 Sv50 standart 1,496/1,50; K4b Sv30 Nadir+7 E=44'te %48,0) → Sv30/50'ye dokunan her aday
   bu kapıları rastgele bozabilir (E=50: K1 Sv50 1,1490 ✗; E=38: K4b ✗). (ii) Eğim sabit 0,5/basamak ve tavansız: çarpan 12 boss
   turunda ×7'ye çıkar, ölümler son 2–3 tura yığılır (ölüm zamanı dayanıklılığa duyarsız), tek vuruş azami canın %74–111'ine
   ulaşır (K4c E=38 ✗). (iii) Zayıf oyuncuyu da aynı sertlikle vurur.
3. **Sv65'te baskı neden yok (taban, N=8/hücre):** boss ≈29,5 tur oynar; Nadir+5 kahraman savaş boyunca azami canının 0,34 (sur) –
   1,50 (alaz) katı hasar alır, en büyük tek vuruş azami canın %3,7–10,8'i; en düşük can oranı sur 0,63, otaci 0,69, bozan 0,67,
   boran 0,59, yaran 0,37, alaz 0,32, agu 0,25, nisanci 0,11; ölüm 0/64. Yani kıl payı kurtulan hiç kimse yok: savunma/şifa/iksir
   kararı sonucu değiştirmiyor. 36. turdan sonra alınan hasar ≈ azami canın 0,15–0,65'i.
4. **Çıkarım:** baskı (a) yalnız baskının bulunmadığı üst seviyede, (b) geç, (c) yumuşak ve tavanlı bir çarpanla, (d) tek vuruş
   yapısal tavanıyla gelmeli. Ortalama ×1,4–2,0'lık geç bir çarpan, marjı küçük (düşük savunma bütçeli) kurulumları ölüm eşiğine
   getirir; marjı büyük olanlar (savunma/şifa/kalkan ağırlıklı kit ya da +7 savunma) hayatta kalır. Etkin dayanıklılığı yüksek
   kurulum daha az ek hasar alır (çarpan savunmadan sonra gelen hasarı büyütür; kalkan/Himaye/şifa aynen işler) → karar ödüllenir.

## 2. Mekanizma: "Kül Öfkesi" (seviyeye duyarlı, geç başlayan, tavanlı kademeli öfke)
- `baskin.js BASKIN.ofke = { from, full, turn, step, cap, hit }` (null = kapalı) ve `baskinOfke(lvl)`.
  Güç `w = clamp((lvl − from)/(full − from), 0, 1)`; `from = 50`, `full = 65` → Sv≤50'de mekanizma YOK (kurulum eski hâliyle bayt
  eş), Sv51–65 arasında doğrusal artar (basamak başına artış `s = step·w`), Sv65'te tam.
- `modes.js baskin.build`: mekanizma o seviyede etkinse boss birimine `ofke: { s, c, h }` ve kuruluma `enrageTurn = turn` yazılır.
  Savaş kaydı birimi ve `enrageTurn`'ü sakladığı için sunucu tekrarı aynı değeri oynar; alanı taşımayan eski kayıtlar eski yolla
  tekrar eder (`startBattle`/`setupOf` değişmez).
- `battle.js hurt` (dar ek; yalnız `ofke` taşıyan boss biriminde, yani yalnız baskın kurulumunda): öfkeli boss vuruşu
  `min(dmg·(1 + s·min(öfke, c)), max(dmg, h·hedefAzamiCan))`. Yani basamak başına +s, en çok c basamak; **öfke tek bir vuruşu hedefin
  azami canının h kesrinin üstüne çıkaramaz** (öfkesiz hâli zaten üstündeyse vuruş değişmez). Alan yoksa eski `×(1 + 0,5·öfke)`
  yolu (bütün diğer modlar bayt eş). Öfke sayacı ve başlangıcı motorun mevcut yoludur (`turns > enrageTurn` iken boss'un her kendi
  turunda +1; arayüzde mevcut "ÖFKE ×n" gösterimi).
- Sabitler (sonuçtan önce, taranmaz): `from 50`, `full 65`, `turn 36` (60 turluk savaşın %60'ı; boss'a ≈12 öfkeli tur kalır; zayıf
  oyuncuların taban ortalama ölüm turu 35–39), `cap 10` basamak, `hit 0,30` (taban en büyük tek vuruş 0,29–0,32 azami can;
  Sv65'te ≤0,13).
- Ödül katsayısı, ödeme eğrisi, tur tavanı, hak sayısı, boss canı/saldırısı, kit, fikstür DEĞİŞMEZ. Ölüm ek ceza vermez (mevcut kural:
  savaş biter, o ana kadarki katkı sayılır).

## 3. Aday merdiveni (en çok 3; yalnız `step` değişir), seçim kuralı
| Aday | step | en yüksek çarpan (10 basamak) | 12 öfkeli turda ortalama çarpan (≈) |
|---|---|---|---|
| A1 | 0,06 | ×1,60 | ×1,38 |
| A2 | 0,10 | ×2,00 | ×1,64 |
| A3 | 0,15 | ×2,50 | ×1,96 |

Tarama: taban (kapalı) + A1 + A2 + A3 aynı tohumlarla. **Seçim:** K1, K2, K4a, K4b, K4c, K4d'nin TAMAMINI geçen adaylar arasında
**en az baskılı** (en küçük step). Hiçbiri geçmezse FAIL. Seçilen aday yeni tohumla doğrulanır (K1/K2/K4 tam + K3 N=8 ön ek);
doğrulamada herhangi bir ölçüt kalırsa **FAIL**: sonuç görüldükten sonra başka aday/parametre denenmez, ürün değişikliği tamamen geri
alınır (`git diff` kanıtı). Doğrulama geçerse seçilen değer kaynağa yazılır, K5 regresyonu ve K3 N=64 tam koşusu yapılır; K3 N=64
ya da K5 kalırsa yine FAIL ve geri alma.

## 4. Ölçütler (eşikler değişmez; `tools/kabul/d1/s1c_ozet.py`)
| # | Ölçüt | Eşik |
|---|---|---|
| K1 | Nadir +7/+5 Köz payı oranı, eşlenmiş bootstrap ×4000 %95 GA (`b2_koz_ozet.gear`) | Sv30, Sv50: GA ⊂ [1,15; 1,30]; Sv65: GA ⊂ [1,08; 1,30] (yürürlükteki bant). Bilgi: Sv65 eski [1,15; 1,30] |
| K2 | eşit bütçe uzmanlık oranı (`b2_h1_gates.exact_role_budget`: genel + her seviye/katman) ve gear rol oranı | ≤ 1,50 |
| K3 | H1 Kapı 1 (16 blok × 64 yörünge, t15) | GA ⊂ [0,285; 0,315] (doğrulama: N=8 ön ek; sonra N=64 tam) |
| K4a | Sv65 Nadir+5 ölüm oranı | ≥ taban + 5 puan |
| K4b | Nadir+7 ölüm oranı Sv30/50/65 | her seviyede ≤ %50 |
| K4c | tam candan tek boss vuruşuyla ölüm; en büyük tek boss vuruşu / azami can (gear + zayıf tüm savaşlar) | 0; < 1 |
| K4d | zayıf oyuncu (botPlayer q0,3; Sv15/30/50/65): erken ölüm (toplam tur ≤ 36) ve geçerli katılım | erken ölüm ≤ taban + 1 puan; geçerli ≥ taban − 2 puan |
| K5 | regresyon | `test/uyum` replay 1024/1024; `node --test test/pve/*.test.mjs`; ilgili birim testleri; baskın dışı kurulumların değişmediği (statik + replay) |

Bilgi (kapı değil): Sv65 uzmanlık başına ölüm ve +7/+5; ortalama ölüm turu; zayıf oyuncu pay oranı (aday/taban); Sv65 Nadir+7 ölümü.

## 5. Ölçüm planı ve açık geliştirici tohumları (bu belgeyle açık/yanmış; depo taramasında 577M–599M kullanılmamış)
1. **Tarama** (taban, A1, A2, A3): gear `KIP=gear N=256 OFF=581000001` (Sv30/50/65 × standard4/rare5/rare7 × 8 uzmanlık = 18.432
   savaş/aday; N=64 yerine N=256: taban K1 Sv50 alt sınırı N=64'te banda 0,0004 yakın düşebildiği için gürültü azaltılır), bootstrap
   `581000002`; zayıf `KIP=zayif Q=0.3 N=64 OFF=583000001` (2.048 savaş/aday); eşit bütçe `test/pve/b2_h1_equal.mjs H1_EQUAL_N=8`
   (aracın sabit tohumları; 3.072 savaş/aday).
2. **Doğrulama** (taban + seçilen aday): gear `N=256 OFF=591000001`, bootstrap `591000002`; zayıf `N=64 OFF=593000001`; eşit bütçe
   aracı sabit tohumlu olduğundan K2 eşit bütçe sayısı taramadakiyle aynıdır (yeniden üretim), gear rol oranı yeni tohumla ölçülür;
   K3: `tools/kabul/d1/h1_s1.py --n 8` (kaynak koşu `v51k/b2/h1` 16×64, baskın tohumu 645000001; taban ön ek denetimi 09.12'de 0
   uyuşmaz).
3. **K3 N=64 tam** (yalnız doğrulama geçerse; devam ettirilebilir): aynı kaynak koşunun ekonomi anlık görüntülerinde baskın N=64.
   Sv≤50 gün kayıtları mekanizmadan yapısal olarak etkilenmediği için (kurulum bayt eş; yukarıdaki bütünlük denetimi (b)) kaynak koşunun satırlarından alınabilir,
   Sv>50 günleri yeniden koşulur; bu kısaltma kullanılırsa N=8'de tam yeniden koşuyla eşitliği gösterilir.
4. Adaylar ölçüm sürecinde `S1K` ile (`tools/kabul/d1/kul_onyukle.mjs`; `BASKIN.ofke` çalışma anı ataması) koşulur; kaynakta
   `BASKIN.ofke = null` kalır. Seçilen değer ancak doğrulama geçtikten sonra kaynağa yazılır.
Süreç: en çok 2 paralel iş, `nice`.
