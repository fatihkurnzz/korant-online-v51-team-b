# Tur 4 · K15 çift bazlı `z` freninin v93 + kit v2 üzerinde yeniden ölçümü (geliştirici; holdout DEĞİL) — SONUÇ: BAŞARISIZ

Kullanıcı izni (07.12.2026): hedefli dördüncü tur; T2'nin uzmanlık ve `{s,d}` satırları korunur, yalnız K15 `z` yeniden ölçülür;
cap 0,2, NT=10, zayıf kurulum güçlendirilmez, REV02 kriterleri değişmez; başarısız aday ürüne alınmaz.

## Yöntem (Opus K15 yöntem 2 hattı, araçlar değiştirilmedi)
- Girdi T2 `132f3b74…` (`T2_girdi_meydan-denge.js`). Kök = dal ürün `shared/` (v93 + kit v2) + tablo.
- Tam matris: dondurulmuş `meydan_kalibre.mjs` (`82376710…`), `OLCUM=1 DENGE_KABUL=1 NT=25 N=1`, OFF 760M, 54 seviye, 2,73 M savaş
  (`checkpoint/m760/`, `HAM_SHA256SUMS`).
- Artımlı turlar: `cift_fren2.py` (`f804cbca…`; HI 0,70, LO 0,30, DELTA 0,06, CAP 0,2) → `artimli.py plan` (`50a5de64…`; etkin girdi
  parmak izi eşit hücre devralınır) → `tools/denge/hucre_olc.mjs` (= meydan_kalibre + yalnız HUCRE bloğu; blok çıkarılınca SHA `82376710…`)
  → `artimli.py birlestir` (devralınanların ~%2'si yeniden ölçülüp bayt eşitliği denetlenir). Sürücü `tools/denge/b2_z_turlari.py`
  (her turda `z` dışı tablonun T2 ile birebir aynı olduğu denetlenir). Ham: `z/tur<k>/` (tablo, rapor, hücre planı, `olc_kont.tar.gz`), `z/SHA256SUMS`.

| Tur | Ölçülen tablo → V×V sert hücre | Fren / geri alma | Yeniden ölçülen hücre | Eşitlik denetimi (maç, fark) |
|---|---|---|---|---|
| 1 | T2 → 446 | 454 / 72 | 3.168 | 36.600, 0 |
| 2 | T4_1 → 347 | 357 / 30 | 2.376 | 38.800, 0 |
| 3 | T4_2 → 320 | 330 / 14 | 1.962 | 41.200, 0 |
| 4 | T4_3 → 325 | 326 / 4 | 1.764 | 42.000, 0 |
| 5 | T4_4 → 319 | 319 / 2 | 1.521 | 42.800, 0 |
| 6 | T4_5 → 316 | 317 / 1 | 1.278 | 44.000, 0 |
| 7 | T4_6 → 317 (T4_7 ölçümü de 317) | 315 / 2 | 945 | 45.400, 0 |
Tur 3'ten sonra fark ±5 hücre (gürültü; meta oturdu); tur 8 koşulmadı (kör tekrar). Doğrulanan tablo **T4_6** `a43f8f3a…` (T4_5'ten 1 hücre farkla eşdeğer)
(`T4_6_meydan-denge.js`; seviye başına V×V sert: `z/vxv_tur6.json`, araç `tools/denge/vxv_seviye.py`).

## R29 doğrulaması — erken başarısızlık (bağlayıcı kriter değişmeden)
R29 kapısı 0 sert / 0 uzmanlık (54 seviye × iki tohum). Tek bir kesin ihlal kapıyı düşürür. Hesap bütçesi (ölçülen ≈660 savaş/sn, 4 çekirdek):
tam R29 bir tohum 3,51 M savaş ≈ 89 dk. Bu nedenle seviyeler risk sırasıyla (`b2_tarama.py --liste`; önce T2 650M ihlal seviyeleri,
V×V sert sayısına göre) başlatıldı; ilk dalga bitince kapı düştüğü için koşu durduruldu. 650M'nin kalan 50 seviyesi, 670M ve R28 660M
**koşulmadı** (sonucu değiştiremez; kabul iddiası yok).

| Seviye (650M, NT=10, N=200) | T4_6 sert / uzmanlık | T2 aynı tohum | Sert eşleşmeler (T4_6) |
|---|---|---|---|
| Sv40 | 1 / 0 | 1 / 0 | Yaran–Otacı standart 21 |
| Sv46 | 1 / 1 | 1 / 1 | Otacı–Bozan standart 91 |
| Sv58 | 3 / 2 | 3 / 2 | Agu–Bozan 76 (nadir), 90; Yaran–Bozan 98 |
| Sv64 | 4 / 3 | 6 / 3 | Agu–Otacı 0, Nişancı–Otacı 4, Otacı–Bozan 94, Sur–Otacı 10 |
Ham: `ham_r29_650M/` (L40/46/58/64 + `HAM_SHA256SUMS`, özetler `r29_t4_650M_ozet.txt`, `r29_t2_650M_ayni_seviyeler.txt`).
**Sonuç: Tur 4 BAŞARISIZ; T4_6 ürüne alınmadı** (`oyun-son/shared/meydan-denge.js` = `cd799760…` değişmedi).

## Kök neden (yeni, ölçülmüş): fren bu kurulumlara MATEMATİKSEL OLARAK ulaşamıyor
- Aynı tohumda T2 ↔ T4_6 R29 satırları: Sv40 44.480/44.800, Sv46 44.750/44.800, Sv58 44.658/44.800 bayt aynı. Sert eşleşmelerin
  savaşları **800/800 aynı** (Sv40 Yaran–Otacı, Sv46 Otacı–Bozan, Sv64 Agu–Otacı ve Otacı–Bozan) — oysa Otacı:alt `z` 0 → −0,2 (tavan).
- Neden: `kurulumFreni` üyelik payı `mp = max(0, m[p] − m0[p])` imzanın (`q = log(atk|mag / maxHp)`, `c` = kontrol yetenek payı, silah)
  profil çapalarına uzaklığından hesaplanır. Tablo imzalarında **864 olağan dışı kurulumun 204'ü olağanla birebir aynı** (T4_6; T3'ün
  v93 + kit v2 ile yeniden ölçülmüş imzalarında da 178/864): Otacı:alt 47/54 seviye, Bozan:alt 48/54, Alaz 43, Boran 43, Nişancı 23.
  Çapalar çakışınca `mp ≡ 0` → `s/d` ve `z` freni hiç uygulanmaz; `cift_fren2` bu hücreleri tavana iter ama sonuç değişmez
  (K15 "A tavanda" sınıfının gerçek nedeni). R29 ihlallerinin hepsi bu sınıfta (Otacı/Bozan kurulumları).
- Bu kurulumlar savaşta olağandan FARKLI sonuç veriyor (R28 olağan Otacı–Bozan bantta; R29 Otacı:alt–Bozan 91), yani fark imza
  boyutlarında olmayan bir yerde (yetenek kümesi/stat dağılımı). Tablo kalibrasyonu bunu kapatamaz; üç + bir tur bunun için ilerlemedi.

## Batu'ya devredilen seçenekler (hiçbiri uygulanmadı; hepsi yeniden kalibrasyon ister)
1. **Mekanik: ayırt edici kurulum imzası** (önerilen). İmzaya alt/offense kurulumunu olağandan ayıran bir boyut (ör. kuşanılan aktif
   yetenek kümesinin karması/kategori payları ya da stat dağılımı) eklenir. Savaş sonucunu değiştirir → **yeni motor sürümü** (v94;
   v93 kayıtlarının birebir tekrarı korunmalı, 1.024 replay), ardından KUR `{s,d}` + `z` + R28 + R29 yeniden ölçülür (≈10–14 sa / 4 çekirdek).
   cap 0,2 ve "zayıf kurulum güçlendirilmez" korunur.
2. **Uzmanlık çift freni (X, row[4])** ile Otacı/Bozan çiftleri — olağanı da etkiler, R28 marjı yeniden ölçülmeli; kurulum sorununu
   uzmanlık düzeyinde örttüğü için tercih edilmez.
3. **Ürün kararı** (K15/K17'den): fren tavanı ya da güçlendirme yasağı — kullanıcı korunmasını istedi; önerilmez.
4. **Ölçüm** (Ö3, teşhis): NT=10 turnuva seçimi; resmî tanım dondurulmuş, değiştirilmez.
