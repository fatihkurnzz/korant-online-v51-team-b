# PvE ve toplu savaş — üçüncü tur (dal `fable/pve3`)

İkinci turun (PVE_TOPLU_SAVAS_2.md) "Açık kalanlar" maddeleri. Tohumlar: ayar OFF 7600000–7799999 (grup eğimi 7600000/7650000,
kutsama deneyi 7700000, Yaman/kule/baskın 7600000/7610000); doğrulama OFF 9500000 (önce tabanı ve yan etki), 9600000 (grup
önce/sonra eşli), 9700000 (Sancak Ağu yeniden doğrulaması). Ayar ve doğrulama tohumları ayrı. Ham sonuçlar ve betikler:
`kanit/pve3/pve3_ham.tar.gz`.

## Özet

| Madde | Durum | Kısa |
|---|---|---|
| C Sancak/Anıt rol kapısı | **kısmen** (54/56 hücre ölçütte) | Önce 45/56 → sonra 54/56 (N=240 çift). Kalan 2 hücre: Sancak Sv 50 ve Sv 65 Sur/Yaran q0,8 (eşyaya bağlı) |
| A Hisar | **tasarım** (+ küçük açık kayıt) | q0,3 ~%0 zafer kademeli dalga tasarımı; tur sınırı 21/1152, hepsi rahip; değiştirilmedi |
| E Yaman boss rahip | **düzeltildi** | 2-25@2 Nadir +5 Büyübozan %25 → %100, Nadir +7 %37,5 → %93,8 |
| E Kül Kulesi büyücü | **kısmen** | Alazcı %50 katı 100 → 85 (Nadir +5); Boran hâlâ üstte (99 / >110) |
| E Köz %50 eşiği | **kısmen** | Yol hasar yayılımı daraldı; eşik basamağı Köz oranını hâlâ 0–81 puan ayırıyor (eşik/ödül değişmedi) |
| E Gök Yarığı Sv 50 / Avcı Seferi standart rota, Standart +4 | **açık** | Dokunulmadı; sayılar aşağıda |
| D Kristal Nöbeti ortak oda q0,3 Sv 50 boss %0 | **tasarım** | İki rahipte de 0/48; q0,55'te %52–77; eşya kapısı |

## C) Sancak ve Anıt Savaşı rol kapısı

**Önce gerçek sapma (N=240).** `test/pve/grup_rol.mjs` 56 hücre × 240 çift, OFF 9500000, değişiklik öncesi kök: rol %45–55 içinde
27/56; ölçütü (bant içinde ya da nokta %42–58 ve %95 GA bandı kesiyor; taraf skoru da aynı ölçütte) karşılayan 43/56. N=48'de
görülen dağınıklığın bir kısmı gürültüydü (ör. Sancak Sv 50 Sur/Yaran q0,3 %54 → N=240'ta %55), ama gerçek sapmalar da vardı:
Anıt Sv 35 Sur %60–62, Anıt Sv 35 Alazcı %38–44, Sancak Sv 65 Sur q0,8 %33, Sancak Sv 40–50 Otacı %57–60.

**Kök neden 1 — rahip çifti.** Eğim ölçümü (`test/pve/ayar_grup.mjs`, P×1,1 / O÷1,1, N=200) Otacı/Büyübozan çiftinin Sv 35 ve
üstünde GRUP çarpanına duyarsız olduğunu gösterdi (logit eğim ≈ 0–1,7; öbür çiftlerde 2–11). Rahibin katkısı kendi can/saldırısından
değil düz takım güçlendirmesinden geliyor; tabloyla kapanmaz. 2. turdaki bölüşüm (`KUT_GRP_N` 1,28) dört alıcıya giden toplamı tek
hedefli karşılığının 1,28 katında bırakıyordu. Deney (OFF 7700000, N=200, 8 rahip hücresi): 1,28 → 1,0 → 0,8 Sancak Sv 40 q0,3 rolü
%59,0 → 55,8 → 56,5, Sv 50 q0,3 %59,3 → 55,5 → 50,5.
**Değişiklik:** `oyun-son/shared/battle.js:63–64` `KUT_GRP_N = 0.8`, `kutShare(n)` (tek alıcıda pay 1 kalır: Hisar'da tek kahraman ve
tek hedefli güçlendirme değişmez); kullanım `battle.js:1011` (yalnız `this.grp`, yani v91 grup PvP). Hisar ölçümü önce/sonra
bayt bayt aynı sonuç verdi (aşağıda).

**Kök neden 2 — rahip dışı çiftler.** Tablo merkezleri 2. turda N=48 ile ayarlanmıştı; N=200 eğimle yeniden merkezlendi (hedef q0,3 ve
q0,8 ortalaması %50, logit doğrusal, ±%15 sınır, ara düğümler log-doğrusal). **Değişiklik:** `oyun-son/shared/grup.js:24–35`
(GRUP.banner / GRUP.anit sur, yaran, agu, nisanci, alaz, boran). Sancak Sv 40 Ağu/Nişancı düzeltmesi 9600000 doğrulamasında fazla
çıktı (q0,8 %51,2 → %38,5); ayar + iki önce tabanının birleşik tahminiyle ×0,974'e indirildi ve 9700000'de yeniden doğrulandı
(bu iki hücre için tabloda 9700000 değerleri). Bu değişiklik Sv 40–50 arası Ağu/Nişancı düğümlerini etkiler; Sv 40 öbür Sancak
hücrelerinde yalnız iki takımda simetrik olan müttefik çarpanı değişir, onlar yeniden koşulmadı.

**Sonuç (eşli doğrulama, aynı tohum iki kökte, N=240 çift/hücre):**
- Rol %45–55 içinde: 27/56 → **41/56**; ölçütü karşılayan: 45/56 → **54/56**.
- Rahip çifti rol ortalaması %54,7 (en çok 58,5) → %51,1 (46,2–54,2); öbür çiftlerde ortalama |rol−50| 5,0 → 3,8.
- **Karşılanmayan hücreler:** Sancak Sv 50 Sur/Yaran q0,8 %39,8 [35,6–44,0]; Sancak Sv 65 Sur/Yaran q0,8 %41,0 [36,2–45,8].
  Neden: Sur/Yaran farkı eşyaya bağlı (aynı hücrede q0,3 %56,0 / %56,7). Tek bir seviye çarpanı ikisini birden banda sokamıyor
  (q0,3'ü 58'in altında tutarak q0,8'i 42'ye çıkaracak pay yok); eşya düzeyine duyarlı bir çarpan ya da Sur'un yüksek eşyadaki
  kök nedeni ayrıca incelenmeli. Taraf skoru 56 hücrenin hepsinde ölçütte.
- Not: Grup doğrulaması Dünya Baskını tablosundan (aşağıda) önceki anlık görüntüde koşuldu; o değişiklik Sancak/Anıt'a dokunmaz.

| mod | Sv | çift (P/O) | q | önce rol [%95] | sonra rol [%95] | sonra taraf | ölçüt |
|---|---|---|---|---|---|---|---|
| anit | 20 | agu/nisanci | 0.3 | 42.3 [38.1–46.5] | 47.7 [43.5–52.0] | 51.9 | ✓ |
| anit | 20 | agu/nisanci | 0.8 | 50.4 [45.9–54.9] | 51.9 [47.4–56.4] | 51.5 | ✓ |
| anit | 20 | alaz/boran | 0.3 | 47.3 [43.0–51.6] | 47.3 [42.6–52.0] | 48.5 | ✓ |
| anit | 20 | alaz/boran | 0.8 | 55.4 [51.1–59.7] | 56.0 [51.5–60.6] | 49.0 | ✓ |
| anit | 20 | otaci/bozan | 0.3 | 51.5 [47.1–55.8] | 47.7 [43.3–52.1] | 49.8 | ✓ |
| anit | 20 | otaci/bozan | 0.8 | 46.9 [42.7–51.1] | 46.2 [42.2–50.3] | 50.8 | ✓ |
| anit | 20 | sur/yaran | 0.3 | 42.9 [38.6–47.2] | 46.9 [42.4–51.3] | 49.8 | ✓ |
| anit | 20 | sur/yaran | 0.8 | 41.9 [37.8–46.0] | 48.5 [44.4–52.7] | 50.2 | ✓ |
| anit | 35 | agu/nisanci | 0.3 | 44.0 [39.5–48.4] | 50.4 [46.0–54.9] | 52.5 | ✓ |
| anit | 35 | agu/nisanci | 0.8 | 42.7 [38.5–46.9] | 46.9 [42.6–51.1] | 49.0 | ✓ |
| anit | 35 | alaz/boran | 0.3 | 40.4 [36.2–44.6] | 49.2 [44.8–53.6] | 50.4 | ✓ |
| anit | 35 | alaz/boran | 0.8 | 36.7 [32.5–40.9] | 47.3 [42.8–51.8] | 51.5 | ✓ |
| anit | 35 | otaci/bozan | 0.3 | 57.7 [53.5–61.9] | 53.3 [49.2–57.4] | 52.5 | ✓ |
| anit | 35 | otaci/bozan | 0.8 | 54.8 [50.6–58.9] | 49.8 [45.9–53.7] | 46.9 | ✓ |
| anit | 35 | sur/yaran | 0.3 | 55.8 [51.9–59.8] | 49.8 [45.9–53.7] | 53.5 | ✓ |
| anit | 35 | sur/yaran | 0.8 | 59.0 [54.8–63.1] | 49.6 [45.5–53.7] | 49.2 | ✓ |
| anit | 50 | agu/nisanci | 0.3 | 47.9 [44.6–51.2] | 49.2 [46.2–52.1] | 48.8 | ✓ |
| anit | 50 | agu/nisanci | 0.8 | 49.2 [45.6–52.7] | 51.5 [47.9–55.0] | 52.7 | ✓ |
| anit | 50 | alaz/boran | 0.3 | 49.8 [45.4–54.2] | 45.8 [41.2–50.5] | 45.0 | ✓ |
| anit | 50 | alaz/boran | 0.8 | 56.7 [52.5–60.8] | 49.2 [44.8–53.5] | 51.2 | ✓ |
| anit | 50 | otaci/bozan | 0.3 | 52.7 [48.8–56.6] | 51.7 [47.8–55.6] | 54.2 | ✓ |
| anit | 50 | otaci/bozan | 0.8 | 55.4 [51.7–59.1] | 49.0 [45.1–52.8] | 46.0 | ✓ |
| anit | 50 | sur/yaran | 0.3 | 49.2 [45.2–53.1] | 50.2 [46.1–54.3] | 53.1 | ✓ |
| anit | 50 | sur/yaran | 0.8 | 52.7 [48.9–56.5] | 55.2 [51.0–59.4] | 48.5 | ✓ |
| anit | 65 | agu/nisanci | 0.3 | 49.6 [45.8–53.3] | 49.0 [45.3–52.6] | 48.5 | ✓ |
| anit | 65 | agu/nisanci | 0.8 | 41.0 [37.1–45.0] | 47.9 [44.4–51.4] | 50.4 | ✓ |
| anit | 65 | alaz/boran | 0.3 | 44.4 [40.2–48.5] | 45.8 [41.3–50.3] | 50.4 | ✓ |
| anit | 65 | alaz/boran | 0.8 | 49.2 [44.5–53.9] | 48.8 [44.2–53.3] | 52.9 | ✓ |
| anit | 65 | otaci/bozan | 0.3 | 58.5 [54.7–62.4] | 52.7 [49.0–56.5] | 50.6 | ✓ |
| anit | 65 | otaci/bozan | 0.8 | 53.8 [49.9–57.6] | 52.7 [48.6–56.8] | 53.5 | ✓ |
| anit | 65 | sur/yaran | 0.3 | 59.2 [54.7–63.6] | 57.1 [52.9–61.3] | 55.8 | ✓ |
| anit | 65 | sur/yaran | 0.8 | 47.5 [43.1–51.9] | 42.5 [37.9–47.1] | 52.1 | ✓ |
| banner | 40 | agu/nisanci | 0.3 | 46.7 [43.0–50.4] | 47.5 [43.8–51.2] | 50.8 | ✓ (OFF 9700000) |
| banner | 40 | agu/nisanci | 0.8 | 48.5 [44.4–52.6] | 43.8 [39.6–47.9] | 47.1 | ✓ (OFF 9700000) |
| banner | 40 | alaz/boran | 0.3 | 46.7 [42.2–51.1] | 47.7 [43.5–52.0] | 46.5 | ✓ |
| banner | 40 | alaz/boran | 0.8 | 58.8 [53.8–63.7] | 55.6 [50.8–60.5] | 50.2 | ✓ |
| banner | 40 | otaci/bozan | 0.3 | 57.7 [53.7–61.7] | 54.2 [50.1–58.3] | 50.0 | ✓ |
| banner | 40 | otaci/bozan | 0.8 | 56.7 [52.6–60.8] | 50.6 [46.5–54.7] | 52.7 | ✓ |
| banner | 40 | sur/yaran | 0.3 | 55.6 [51.4–59.9] | 56.5 [52.2–60.7] | 49.0 | ✓ |
| banner | 40 | sur/yaran | 0.8 | 52.7 [48.5–56.9] | 57.5 [53.2–61.8] | 50.4 | ✓ |
| banner | 50 | agu/nisanci | 0.3 | 45.6 [41.4–49.8] | 47.9 [43.8–52.0] | 47.5 | ✓ (OFF 9700000) |
| banner | 50 | agu/nisanci | 0.8 | 46.7 [42.5–50.9] | 49.0 [45.1–52.8] | 50.6 | ✓ (OFF 9700000) |
| banner | 50 | alaz/boran | 0.3 | 53.1 [48.6–57.6] | 54.4 [49.8–58.9] | 49.4 | ✓ |
| banner | 50 | alaz/boran | 0.8 | 46.9 [42.4–51.4] | 44.2 [39.7–48.7] | 45.8 | ✓ |
| banner | 50 | otaci/bozan | 0.3 | 56.5 [52.2–60.7] | 52.1 [47.8–56.4] | 47.5 | ✓ |
| banner | 50 | otaci/bozan | 0.8 | 55.6 [51.4–59.9] | 53.5 [49.2–57.9] | 47.3 | ✓ |
| banner | 50 | sur/yaran | 0.3 | 55.4 [51.0–59.8] | 56.0 [51.8–60.2] | 47.3 | ✓ |
| banner | 50 | sur/yaran | 0.8 | 41.7 [37.4–45.9] | 39.8 [35.6–44.0] | 54.8 | ✗ KARŞILANMADI |
| banner | 65 | agu/nisanci | 0.3 | 40.6 [36.0–45.2] | 42.3 [37.8–46.8] | 50.2 | ✓ |
| banner | 65 | agu/nisanci | 0.8 | 51.9 [47.6–56.1] | 55.2 [51.2–59.2] | 49.4 | ✓ |
| banner | 65 | alaz/boran | 0.3 | 46.5 [42.0–50.9] | 54.2 [49.8–58.5] | 49.2 | ✓ |
| banner | 65 | alaz/boran | 0.8 | 42.1 [37.5–46.7] | 45.8 [41.1–50.6] | 47.9 | ✓ |
| banner | 65 | otaci/bozan | 0.3 | 57.1 [52.9–61.3] | 53.1 [48.9–57.3] | 45.6 | ✓ |
| banner | 65 | otaci/bozan | 0.8 | 51.5 [47.4–55.5] | 49.0 [44.9–53.0] | 46.0 | ✓ |
| banner | 65 | sur/yaran | 0.3 | 51.0 [46.6–55.5] | 56.7 [52.1–61.2] | 52.1 | ✓ |
| banner | 65 | sur/yaran | 0.8 | 37.9 [33.2–42.6] | 41.0 [36.2–45.8] | 48.5 | ✗ KARŞILANMADI |


## A) Hisar Kuşatması

Ölçüm (`olc.mjs siege`, OFF 9500000, N=24, 1152 savaş, önce ve sonra kök): sonuçlar **bayt bayt aynı** (Hisar'da tek kahraman;
bu turun değişiklikleri Hisar'a dokunmadı). q0,3 zafer: bütün yollar %0–12,5; q0,8: %21–79. Tur sınırı: 21/1152 (9300000'de
12/1152); hepsi Otacı/Büyübozan, 20'si Sv 65'te (hücre ort. 116–212 tur).

**Karar: q0,3 ~%0 zafer tasarım.** `modes.js:574` dört dalgayı oyuncu seviyesi −1…+2 ve eşya kalitesi 0,3 / 0,45 / 0,6 / 0,75 ile
kurar; son dalga oyuncunun q0,3 eşyasının 2,5 katı kalitede dört kahramandır. Ödül dalga başına (`rules.js:14` 250 puan/dalga, zafer
+500 ve süre artısı) klan haftalık yarışına yazılır; haftada 3 hak. q0,3 oyuncu 1–2 dalga geçip puan alır (skor 260–490), zafer
daha iyi eşyaya kalmış bir basamak. Sınıf/yol farkı q0,3'te yok (hepsi ~0).
**Tur sınırı: küçük açık kayıt.** Kilitlenme değil (v91 Yorgunluk şifayı söndürüyor): rahip tek başına dört dalgayı 300 turda
bitiremiyor; sınırda savaş 'B' biter ama geçilen dalgaların puanı yazılır, yalnız zafer artısı kaybolur. %1,8; değiştirilmedi.

## E) Yaman boss'u, Kül Kulesi, Köz eşiği, Gök Yarığı / Avcı Seferi

### Yaman boss rahipleri — düzeltildi
Ölçüm (OFF 7600000, N=48): Nadir +5'te yalnız 2-25@2 sorunlu, Büyübozan %18,8 (Otacı %89,6, öbürleri %100). Teşhis
(`kanit/pve3 yaman_teshis.mjs`): Büyübozan 85 turda ölüyor (öfke 110), hasarı Otacı'nın %78'i, 12 temel vuruş (mana). Yarış
disiplini kapatılınca rahipler daha da kötü (Otacı %45,8, Büyübozan %0) — sorun disiplin değil, Büyübozan'ın lanet ağacının iki can
süngerli (siperli Kara Ağaç Hayaleti + 44 bin canlı Kral) Yaman dalgasındaki düşük hasarı.
**Değişiklik:** `oyun-son/shared/solo.js:150–160` `YAMAN_BOSS_PATH = { bozan: 1.15 }` (can, saldırı, büyü gücü) ve
`oyun-son/shared/modes.js:666` yalnız `stage` + `tier 2` + `race` (Yaman boss) kurulumunda. Ayar 1,1 / 1,2 / 1,3 → %54 / %98 / %100;
1,15 seçildi (%85, Otacı düzeyi). Standart +4'te etkisiz (%0 kaldı: eşya kapısı).
**Doğrulama (OFF 9500000, N=16, `dogrula.sh`):** 2-25@2 Nadir +5 Büyübozan %25 → %100, Nadir +7 %37,5 → %93,8; 4-20@2 Nadir +5
%62,5 → %100. Öbür bütün kademe hücreleri aynı.

### Kül Kulesi — kısmen
Kök neden ölçümü: 2. turun merdiveni (40, 50, …, 110) yalnız **adsız (boss) katlarını** ölçüyordu. Adsız, Tarikat Lideri'nin
element profilini taşıyor: ateşe zayıf (+%25, Alazcı), kılıç/yay %10 ve buz %15 direnç. Kat ölçeği can +%4/kat olduğundan sabit hasar
farkı 15–40 katlık %50 farkına dönüşüyor. Ayrıca kulenin yaratık havuzu 9/15 yıldırıma, 6/15 ateşe zayıf (bölgelerde yıldırım ~%19).
Ölçek deneyi (can ve saldırı adımı eşit, `merdiven.mjs KULEOVR`) farkı değiştirmedi: kök neden ölçek oranı değil.
**Değişiklik:** `oyun-son/shared/kule.js:36–39` adsız `weak: null, res: {}` (gövde aynı); `oyun-son/shared/solo.js:121–126,142`
`kulePath.boran.mag 0,91` (yıldırım zayıflığı payı: kulede vuruşların ~%60'ı zayıflığa, bölgede ~%19; 1,15/1,05).
**Doğrulama (merdiven, OFF 9500011, N=16, %50 zafer katı; önce → sonra):** Nadir +5: Alazcı 100 → 85, Boran 107 → 99; öbürleri
72–86 (Sur 72 → 76). Nadir +7: Alazcı >110 → 104, Boran >110 → >110; öbürleri 78–100. Tek kat ölçümü (`olc kule`, N=24): Standart +4
40. kat Alazcı %45,8 → %8,3, Sur %54 → %79.
**Açık:** Boran hâlâ en üstte. Büyü gücüne az duyarlı (×0,72 bile ~14 kat); kalan üstünlüğün denetimden (sersemletme) gelmesi olası,
kanıtlanmadı. Daha büyük çarpanla bastırılmadı.

### Köz ödülünün %50 hasar eşiği — kısmen
Ölçüm (N=64, OFF 7600000, Nadir +7): yolların ortalama hasarı dar güven aralıklı (±0,01) ama farklı: Sv 65 Sur 0,55, Büyübozan 0,37;
Köz (≥0,5) oranı aynı hücrede %0–81. Eşik bir basamak ve çoğu yolun ortalamasının hemen üstünde: küçük hasar farkı büyük Köz farkına
dönüşüyor.
**Değişiklik:** `oyun-son/shared/solo.js:89–100,145` `baskinPath` (yalnız Dünya Baskını; Sv 30/50/65 düğümleri, Standart +4 ve Nadir
+7 hasar oranlarının geometrik ortası, OFF 7610000). İlk deneme ortak `eventPath`'e yazılmıştı; doğrulamada Oba Avı'nın yayılımını
artırdı (Sv 50 Nadir +7 0,80–1,28 → 0,71–1,41), bu yüzden ayrı tabloya alındı ve Oba Avı önce kökle bayt bayt aynı sonuç veriyor.
**Doğrulama (OFF 9500000, N=16):** hasar/ortalama aralığı Sv 30 Nadir +7 0,89–1,18 → 0,93–1,09, Sv 65 Standart +4 0,70–1,16 →
0,79–1,12, Sv 65 Nadir +7 0,86–1,20 → 0,91–1,24. Köz oranı yayılımı Sv 30 44 → 19, Sv 50 81 → 69, Sv 65 75 → 81 puan.
**Açık:** eşik ve miktar kullanıcı kuralı gereği değişmedi; basamaklı eşik kaldıkça Köz oranı ±%5'lik hasar farkına çok duyarlı
kalır. Eşiğin kademeli ya da yola göre normalleştirilmiş olması bir tasarım kararıdır (kullanıcıya bırakıldı).

### Gök Yarığı Sv 50 ve Avcı Seferi standart rota, Standart +4 — açık
Bu turda dokunulmadı (önce = sonra, OFF 9500000): Gök Yarığı Sv 50 Standart +4 Sur 83 / Yaran 79 / Ağu 0 / Nişancı 50 / Otacı 29 /
Büyübozan 0 / Alazcı 58 / Boran 29; Sv 65 Standart +4 yayılım 63. Avcı Seferi standart rota Standart +4 yayılım Sv 30 71, Sv 50 50,
Sv 65 50. Nadir +5'te iki mod da %96–100. Bu iki mod 65 öncesi ilerlemeye girdiği için uzmanlık tablosu değişikliği 65. seviye süresi
denetimini gerektirir; bu turda zaman yetmedi.

## D) Kristal Nöbeti ortak oda q0,3 Sv 50 boss

Ölçüm (`nobet_coop.mjs`, OFF 9500000, N=48 çift; bu turun değişiklikleri Nöbet'e dokunmaz): Sv 50 q0,3 boss Otacı 0/48, Büyübozan
0/48; aynı odada sıradan dalga bile %52 / %40. Sv 50 q0,55 boss %77 / %52; Sv 65 q0,3 %29 / %25; Sv 65 q0,55 %100 / %100.
**Karar: tasarım.** Sıfır her iki rahipte ve tek kişilik Nöbet'te de q0,3 boss %1–36 (2. tur tablosu): Lav Yürek etkinliğin doruğu ve
eşya kapısı; rol farkı değil. Bir oda kazanınca şube kazanır (`nobet.js:241`), yani q0,3 odanın düşmesi etkinliği tek başına kaybettirmez.
Yan bulgu (kapsam dışı, açık): Sv 50 q0,55 boss'ta Otacı %77 / Büyübozan %52 (N=48, fark GA'sı geniş).

## Yan etki ve kabul denetimleri

- Meydan değişmezliği: `NA=400 NL=100 node test/pve/meydan_degismez.mjs /tmp/md3_once/oyun-son oyun-son` → **GEÇTİ** (500 savaş,
  fark 0).
- Eski kayıt uyumu: `node test/uyum/replay_kayit.mjs` → **1024/1024**.
- `dogrula.sh` (OFF 9500000, önce/sonra): stage, depth, seal, rift, well, Oba Avı **aynı**; kademe yalnız Yaman Büyübozan hücreleri,
  kule yalnız Alazcı/Boran ve adsız katları, baskın yalnız hasar/Köz değişti.
- 65. seviye süresi (`XP_POLICY`, sur/agu/otaci/alaz, TIERS 0–3, POLICY_CAP 70, SEED_OFFSET 965000001): önce ve sonra **aynı**,
  ort. 39,0 / 37,0 / 30,75 / 27,5 gün. Görevdeki referans (37,6 / 35,8 / 30,8 / 26,8) farklı yol kümesine ait; aynı 4 yolda değişiklik
  0 gün.
- `bash test/calistir.sh` (tarayıcısız): **TÜMÜ GEÇTİ** (29 adım GEÇTİ, çıkış 0).

## Commitler
`git log 320a772..HEAD` (dal fable/pve3).
