# PvE dengesi — beşinci tur (dal `f3/h_pve5`)

4. turun (PVE_TOPLU_SAVAS_4.md) "kısmen" kalan iki maddesi: A2 Avcı Seferi standart rota Standart +4 ve A3 Kül Kulesi Boran.
Tohumlar: **ayar** OFF 7800000; **doğrulama** OFF 9800000 (doğrulama tohumunda ayar yapılmadı; iki madde de doğrulamaya tek
geçişte girdi). "Önce" kökü: `git archive HEAD(a84cb58) oyun-son/shared` → /tmp/h_once. Ham sonuçlar: `kanit/pve5/` (~300 KB).
Dokunulmayanlar: meydan-denge.js, bots.js, items.js, hero.js, katki.js, battle.js, tools/denge, XP tabloları, state.js.

## Özet

| Madde | Durum | Kısa |
|---|---|---|
| A1 Avcı Seferi std rota, Standart +4 | **düzeltildi** | N=192 doğrulama (9800000) yollar arası fark Sv 25 / 30 / 40 / 50: 99 → 16,2; 23,9 → 17,2; 78,7 → 8,3; 17,7 → 21,4. En düşük yol %35,4, en yüksek %69,3. Nadir +5/+7 aynı (Sv 25 Nadir +5 Büyübozan 100 → 97,9, tek hücre) |
| A2 Kül Kulesi Boran | **düzeltildi** | Muhafız denetim direnci kat ile artar (80. katta 0,85 → 100. katta 0,95). 9800000 N=96: Nadir +7 %50 katı 109,5 → 103,8 (Alazcı 101,2; ±5 içinde), Nadir +5 84,1 → 83,5 (Alazcı 84,3). Öbür yollar bayt bayt aynı |
| Yan etki | **temiz** | Meydan 500/500 aynı, kayıt 1024/1024, dogrula.sh 9 sistem + Akın yalnız hedef satırlar, 65. seviye süresi ortalama 33,94 → 33,88 gün (yol başına ≤ 0,5) |

## A1) Avcı Seferi standart rota, Standart +4

**Gerçek tablo (önce, büyük N).** 4. turun tablosu (N=24) Sv 30'da ~50 puan fark gösteriyordu ve gürültü tabanı ~30 puandı.
`test/pve/ayar_avci5.mjs` (olc.mjs well/std ile aynı kurulum, gerçek dispatch) ile N=192:

| Sv (N=192) | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran | fark | ort. |
|---|---|---|---|---|---|---|---|---|---|---|
| 25 ayar 7800000 | 45,8 | 4,2 | 92,2 | 63,5 | 82,3 | 0,5 | 80,2 | 94,8 | **94,3** | 57,9 |
| 30 ayar | 60,9 | 26 | 46,9 | 53,1 | 51,6 | 38,5 | 43,8 | 47,9 | **34,9** | 46,1 |
| 40 ayar | 93,8 | 10,4 | 29,2 | 51 | 45,3 | 79,2 | 47,9 | 67,7 | **83,4** | 53,1 |
| 50 ayar | 54,7 | 59,9 | 63 | 53,1 | 55,2 | 65,1 | 54,7 | 41,7 | **23,4** | 55,9 |

Sv 30'daki fark gerçekte ~25–35 puan (N=24'teki 50 puanın yarısı gürültü), ama asıl açık 4. turda ölçülmeyen ara seviyelerde:
Sv 25 (Avcı Seferi'nin açıldığı seviye) ve Sv 40. Tablo yalnız 30/50/65 düğümlüydü; Sv 25 30'un değerini, Sv 40 30–50 ara değerini
alıyordu ve iki seviyede de Yaran %4–10, Büyübozan Sv 25'te ~%0. **Not:** Sv 20 ölçülemez: Avcı Seferi 25. seviyede açılır
(`content.js` `UNLOCK.well: 25`); hedefteki "Sv 20" yerine en alt seviye Sv 25 alındı.

**Neden N=24 ayarı tutmadı.** Yanıt eğrisi (F ∈ {0,6; 0,75; 0,9; 1,05; 1,25; 1,5; 1,8}, N=96, her Sv ayrı;
`kanit/pve5/a1_egri_*`) çok dik: F 0,9 → 1,05 arası tek yolda 40–70 puan. 4. turdaki ×{0,94; 1; 1,06} inceltme adımı N=24 gürültüsüyle
(±20 puan) aynı büyüklükte sonuç oynatıyordu; Yaran'ın Sv 30'da düşürülmesi gürültüye ayar yapmaktı.

**Değişiklik.**
- `oyun-son/shared/solo.js:145` `SOLO.lowGear.well`: Sv 25 ve 40 düğümleri eklendi, 25/30/40/50 değerleri yanıt eğrisinden yeniden
  kuruldu; Sv 65 düğümleri 4. turdaki gibi. Her (yol, Sv) için hücrenin önceki 8 yol ortalamasını (58 / 46 / 53 / 56; ortalama zorluk ve
  ödül korunur) veren F, eğrinin iki komşu noktası arasında logit ara değerle (`test/pve/avci5_uydur.py`), 2 basamağa yuvarlandı.
  Değerler ölçülen aralığın içinde (0,83–1,26; eğri 0,6–1,8).
- `solo.js:147` `SOLO.lowGearIL`: Sv 25 düğümü (s4 39, r5 53). Önce Sv 25'te Nadir +5 (Eşya Seviyesi 53) 30. seviyenin r5 değerine (70)
  göre "düşük eşya" sayılıp payın %94'ünü alıyordu; şimdi 0. Gök Yarığı (Sv ≥ 35) etkilenmez.
- `solo.js:137–143` gerekçe yorumu.
- Ölçüm aracı: `test/pve/ortak.mjs:49, 71–83` `araPlan`: plan seviyeleri (12/30/50/65) dışındaki Sv için en yakın planın aynı yuva/taban/
  kalite/artı dağılımı, kademe `tierForLevel(L)` (yalnız önce "plan yok" hatası veren çağrılarda). Sv 25 Standart +4 Eşya Seviyesi
  39–40, Sv 40 65–66 (`lowGearIL` ara değeri 66 ile uyumlu).

**Ayar tablosu (7800000, N=192, son tablo):** fark Sv 25 8,3 · 30 9,9 · 40 10,9 · 50 9,9 (`a1_ayar_tablo_7800000.jsonl`).

**Doğrulama (OFF 9800000, aynı tohum iki kökte, Standart +4 N=192; Nadir N=96):**

| Sv | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran | fark | ort. |
|---|---|---|---|---|---|---|---|---|---|---|
| 25 önce | 50 | 3,1 | 87 | 65,1 | 82,8 | 0 | 83,9 | 99 | **99,0** | 58,9 |
| 25 sonra | 56,8 | 54,2 | 54,2 | 50,5 | 60,9 | 48,4 | 64,6 | 60,4 | **16,2** | 56,2 |
| 30 önce | 52,1 | 29,2 | 45,8 | 53,1 | 53,1 | 41,7 | 47,4 | 43,2 | **23,9** | 45,7 |
| 30 sonra | 35,4 | 45,8 | 40,1 | 42,2 | 39,1 | 45,8 | 52,6 | 39,1 | **17,2** | 42,5 |
| 40 önce | 92,2 | 13,5 | 24,5 | 50,5 | 46,9 | 80,7 | 51,6 | 69,3 | **78,7** | 53,6 |
| 40 sonra | 52,1 | 57,3 | 56,3 | 56,8 | 50 | 58,3 | 56,3 | 57,3 | **8,3** | 55,5 |
| 50 önce | 54,2 | 62 | 60,9 | 49 | 60,4 | 60,4 | 63,5 | 45,8 | **17,7** | 57,0 |
| 50 sonra | 51,6 | 55,2 | 47,9 | 53,1 | 69,3 | 52,1 | 65,6 | 58,9 | **21,4** | 56,7 |

Ölçüt: fark ≤ 25 (4/4), hiçbir yol < %25 ya da tek başına > %90 (en düşük 35,4, en yüksek 69,3) — **karşılandı**. Sv 50'de fark
17,7 → 21,4 (iki yönde dağılım; Otacı 69,3, N=192'de ±7 puan). Nadir +5 / +7 Sv 25/30/40/50: tüm hücreler önce = sonra (%97–100),
tek istisna Sv 25 Nadir +5 Büyübozan 100 → 97,9 (lowGearIL Sv 25 düğümü; payı artık almıyor). Derin rota ve Sv 65 değişmedi
(dogrula.sh well: yalnız Sv 30/50 Standart +4 std satırları farklı). **Gök Yarığı**: `rift` 48 satır önce = sonra (4. turun 17–25'lik
kazanımı korunuyor; tablo ve Sv ≥ 35 lowGearIL değişmedi).

**Açık bulgu (kapsam dışı, değiştirilmedi).** Sv 35 ve 45 (Standart +4, bir önceki kademenin eşyası: 35'te kademe 3, 45'te kademe 4)
önce de sonra da çok yayılımlı: Sv 35 önce Sur 0, Yaran 1, Alazcı 45, Boran 61 (N=96; `a1_sv35_45_once_7800000.jsonl`), sonra benzer.
Kök neden ayrı: kademe eşiği arasında düşmanlar seviyeyle büyürken eşya kademesi sabit; Nadir +5'te aynı seviyeler %90–100.
Bu ara seviyelere düğüm eklemek ayrı bir ayar turu ister (Sur'un well tablosundaki Sv 40 can düğümü de bu bölgede).

## A2) Kül Kulesi Boran (Nadir +7)

**Gerçek tablo (önce, büyük N).** 4. turun merdiveni N=16 idi. Adsız katları (10'un katları) ile ara katlar çok farklı zorlukta
(ör. Boran Nadir +7 kat 95 %44, kat 100 %56); karşılaştırılabilirlik için 4. turla aynı ölçüt korundu: adsız katları 60–130, N=96.
Ayar tohumunda (7800000) önce: Nadir +7 Boran 105,6, Alazcı 101,8, Yaran 97,9; Nadir +5 Boran 83,8, Alazcı 83,1, Yaran 83,2.
Doğrulama tohumunda önce: Nadir +7 Boran **109,5**, Alazcı 101,2 (fark 8,3).

**Kök neden** 4. turda kanıtlandı (sersemletme ile düşman hamlesi kaybı; temiz ablasyon üstünlüğün tamamını siliyor). Ek gözlem:
Boran'ın üstünlüğü yalnız yüksek katlarda kalıyor (Nadir +5'in vardığı 80–90 katlarında öbür büyücüyle eşit), çünkü kat ölçeği yaratık
saldırısını büyüttükçe kaybettirilen hamlenin değeri artıyor. Sabit direnci (0,85) artırmak Nadir +5'i de aşağı iter; 4. turdaki
bağışıklık penceresi denemesi etkisizdi (105,7 → 102,5). Bu yüzden **kat ile ölçeklenen direnç** seçildi.

**Değişiklik.** `oyun-son/shared/kule.js:30–34` `KULE.ccResKat = [[80, 0,85], [100, 0,95]]`; `kule.js:36–38` `kuleCcRes(f)` (kat ara
değeri, 0,85 altına inmez); `kule.js:51–52, 57` her muhafız ve adsız katın direncini taşır. Dalga kurulumuna, dolayısıyla savaş
kaydına yazılır: battle.js'e dokunulmadı, ENGINE_V aynı, eski kayıtlar etkilenmez. Yalnız kule; denetimi kullanan her yolu aynı ölçüde
etkiler (bugün yalnız Boran).

**Ayar (7800000, N=96, Boran %50 katı Nadir +5 / +7; `a2_kule_ayar_7800000.txt`):** sabit 0,85: 83,8 / 105,6 ·
[[90; 0,85], [110; 0,92]]: 83,8 / 103,6 · [[90; 0,85], [110; 0,95]]: 83,8 / 102,8 · **[[80; 0,85], [100; 0,95]]: 82,5 / 99,7** ·
[[80; 0,85], [100; 1]]: 82,3 / 99,4. Seçilen: tam bağışıklık kadar etkili, ama denetim hiç sönmüyor.

**Doğrulama (OFF 9800000, N=96, adsız katları 60–130, aynı tohum iki kökte):**

| %50 katı | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran önce → sonra |
|---|---|---|---|---|---|---|---|---|
| Nadir +5 | 76,5 | 84,9 | 69,6 | 74 | 72,2 | 72,2 | 84,3 | **84,1 → 83,5** |
| Nadir +7 | 93,2 | 99,3 | 83,5 | 85,9 | 80,5 | 82,9 | 101,2 | **109,5 → 103,8** |

Öbür yollar bayt bayt aynı. Ölçüt: Boran – Alazcı Nadir +5 −0,8, Nadir +7 +2,6 (±5 içinde). Nadir +7'de Boran yine en üstte ama tek
başına uçta değil: üst küme Yaran 99,3 / Alazcı 101,2 / Boran 103,8 (aralık 4,5 kat; %50 katının N=96'daki belirsizliği ~±2 kat,
10 katlık ızgarada doğrusal ara değer). **Sınıf kimliği:** `kule_kontrol.mjs oran` (7800000, Nadir +7, N=24): Boran kaybettirilen hamle
kat 60 %8,5 → 8,5, kat 80 %7,3 → 7,3, kat 100 %8,2 → %3,1; Alazcı her katta %0. Boran yine tek denetimci.
Tek kat ölçümü (`olc kule`, 192 satır) önce = sonra (bu ölçümün katları 80'in altında).

## Yan etki denetimi

| Denetim | Sonuç |
|---|---|
| `NA=400 NL=100 node test/pve/meydan_degismez.mjs /tmp/h_once/oyun-son oyun-son` | **GEÇTİ**, 500 savaş bayt bayt aynı, fark 0 (`kanit/pve5/meydan_degismez.txt`) |
| `node test/uyum/replay_kayit.mjs` | **1024/1024**, hata 0 (`replay_kayit.json`) |
| `dogrula.sh /tmp/h_once/oyun-son oyun-son … 9800000` + `yan_karsilastir.py` | stage 840, tier 480, depth 288, seal 72, rift 48, baskin 48, clanboss 144, kule 192: **aynı**; well 144: yalnız Sv 30/50 Standart +4 std 16 satır; merdiven: yalnız Boran. Ek: Akın 72 satır aynı (`yan_etki_karsilastirma.txt`, ham `yan_etki_ham_9800000.tar.gz`) |
| 65. seviye süresi (`PATHS=sur,agu,otaci,alaz TIERS=0,1,2,3 POLICY_CAP=70 SEED_OFFSET=969000001 DAYS=60 STOP_AT_65=1`) | ortalama gün önce → sonra: sur 34,00 → 33,50; agu 34,00 → 33,75; otacı 35,00 → 35,25; alaz 32,75 → 33,00; genel 33,94 → 33,88. Yol başına ≤ 0,5 gün (hedef tuttu); tek hücre en çok ±1 gün (`xp_65_once_sonra.txt`) |
| `bash test/calistir.sh` (tarayıcısız) | 33 adım GEÇTİ, **1 KALDI: "EN kaynak dizgi taraması"** — bu dalın değişikliğinden bağımsız: temel commit a84cb58'de de aynı 233 çevrilmemiş dizgiyle kalıyor (dizgi kümesi aynı, yalnız paket dosya adı farklı). `paket_taze` GEÇTİ (paketler yeniden üretildi). `kanit/pve5/calistir_ozet.txt` |

## Durum ve kalanlar

- A1 ve A2 ölçütleri doğrulama tohumunda karşılandı.
- Açık: Avcı Seferi Sv 35 / 45 Standart +4 (kademe eşiği arası) yayılımı — önceden vardı, bu tur kapsamı dışında; ayrı ayar önerilir.
- Açık (bu dal dışı): `calistir.sh` EN kaynak dizgi taraması (233 çevrilmemiş dizgi, temelde de var).

## Commitler
`git log a84cb58..HEAD` (dal f3/h_pve5).
