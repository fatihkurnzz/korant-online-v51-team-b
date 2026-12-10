# D-1 / S1 — ÜÇÜNCÜ DENEME "Kül Öfkesi": SONUÇ (10.12.2026, geliştirici ölçümü; kabul kanıtı DEĞİL)

**Hüküm (geliştirici): ön kayıttaki (`D1_S1_ON_KAYIT_3.md`) ölçütlerin tamamı tarama ve yeni tohumlu doğrulamada GEÇTİ; K4a açığı
kapandı.** Seçilen aday A2 (`step 0,10`) ürün kaynağına yazıldı. Gizli holdout kullanılmadı; bağımsız kabul BLOCKED kalır;
`independent_acceptance`/`p8_ready` değişmedi. R28/R29, Meydan/PvP, kit seçici, `kozPay`, H1 tanımı, eşik ve örneklemlere dokunulmadı.

**Açık uyarılar (önce okunmalı):**
1. **K1 Sv65 yürürlükteki [1,08; 1,30] bandıyla değerlendirildi** (`v51k/b2/ON_KAYIT.md`, nihai paket kapanış eki). Görev metnindeki
   "üç seviyede [1,15; 1,30]" eski banttır; Sv65 bu eski bandı tabanda da adayda da KARŞILAMAZ (aday 1,1028 [1,0987; 1,1071]).
   Bu deneme o bandı hedeflemedi ve kapatmadı.
2. **K4a marjı dar:** eşik taban + 5 puan; ölçülen +6,2 puan (tarama) ve +6,4 puan (doğrulama; %6,45, n = 2.048, yaklaşık %95 GA
   [%5,4; %7,6]). Merdivenin bir altı (A1) %1,7 ile KALDI. Kural gereği "geçen en az baskılı aday" seçildi; baskı kasıtlı olarak hafif.
3. **Baskı üç uzmanlıkta toplanıyor:** Sv65 Nadir+5 ölümleri nisanci %42, agu %6,6, alaz %2,7; sur/yaran/otaci/bozan/boran %0.
   Ölümler geç (ortalama ölüm turu 59/60) → ödeme etkisi ≈ 0 (Sv65 Nadir+5 ortalama pay 7,296 → 7,302 mKöz).
4. H1 Kapı 1 0,300455 → **0,298066** [0,296246; 0,299886] (bant içinde). `shared/**` girdi karması değiştiği için resmî H1/defter/XP/
   K1-K2 kanıt paketleri (girdi karmasına bağlı) entegratörce yeni karma için yeniden üretilmelidir; ekonomi defteri ve XP bu görevde
   yeniden ölçülmedi.
5. `js/pk-oyun-*.js` paketi yeniden üretilmedi (`paketle.mjs` bu görevde yasak) → paket bayat; tarayıcı koşulmadı.

## 1. Mekanizma (ürün)
"Kül Öfkesi": seviyeye duyarlı, geç başlayan, çift tavanlı kademeli öfke — yalnız Dünya Baskını.
- `shared/baskin.js`: `BASKIN.ofke = { from: 50, full: 65, turn: 36, step: 0.1, cap: 10, hit: 0.3 }`, `baskinOfke(lvl)`, `ofkeMetni()`.
  Güç `w = clamp((Sv − 50)/15, 0, 1)`: **Sv ≤ 50'de mekanizma yok (kurulum eski hâliyle bayt eş)**, Sv65'te tam.
- `shared/modes.js` (yalnız `baskin.build`): etkinse boss birimine `ofke: { s, c, h }` ve kuruluma `enrageTurn: 36`. `startBattle`/
  `setupOf` değişmedi; birim ve `enrageTurn` savaş kaydında saklandığı için sunucu tekrarı aynı değeri oynar.
- `shared/battle.js hurt` (tek dal, 6 satır): öfkeli boss biriminde `ofke` alanı varsa
  `dmg = min(dmg·(1 + s·min(öfke, c)), max(dmg, h·hedefAzamiCan))`; yoksa eski `×(1 + 0,5·öfke)` (ifade aynen). Alanı yalnız
  `baskin.build` yazar → diğer bütün modlar ve alanı taşımayan eski kayıtlar eski yolla çalışır.
- Oyuncu açısından: 36. toplam turdan sonra (boss'a ≈12 öfkeli tur) Karadun her turunda bir basamak öfkelenir; Sv65'te basamak başına
  +%10, en çok 10 basamak (×2,0); öfke tek bir vuruşu azami canın %30'unun üstüne çıkaramaz. Savunma, kalkan, Himaye, şifa aynen işler.
  Ek ceza/kayıp yok (ölüm yalnız savaşı bitirir — mevcut kural), ödül katsayısı/ödeme eğrisi/tur tavanı/hak/kit/fikstür değişmedi.
- Önceki denemelerden farkı (aynı aday değil): seviye eğrisi (Sv30/50 kapılarına dokunmaz), yumuşak eğim (0,5 → 0,10), basamak
  tavanı, tek vuruş için azami-can tavanı. İlk denemenin salt `enrageTurn` merdiveni tekrar edilmedi.

## 2. Koşu kaydı
| Alan | Değer |
|---|---|
| Kaynak | `team-b/batu-devam`, ölçüm başlangıcında HEAD `c5cd3ee` + çalışma ağacı; motor v93. Ölçümler çalışma ağacının sabit kopyasında (`d1_s1_3/kok_shared_SHA256SUMS`); `modes.js`/`battle.js` ürünle bayt eş, `baskin.js` farkı yalnız seçili sabit + metin işlevi; ürün kaynağıyla Sv65 192/192 satır aynı (`butunluk/urun_sv65`) |
| Ürün SHA-256 | `baskin.js b109b0e8…f0e7dd`, `modes.js ae0c2542…275602`, `battle.js 7e4cc8ea…f9a092`; fark `d1_s1_3/urun_fark.diff` (taban `c5cd3ee`) |
| Bütünlük | kapalı tesisat ↔ HEAD: gear 576/576, zayıf 256/256 satır bayt eş; açık tesisat Sv30/50: 384/384 satır kapalıyla bayt eş; K3'te Sv≤50 gün kayıtları kaynak H1 koşusuyla 3.712/3.712 aynı (N=8 ve N=64) |
| Tarama | taban + A1/A2/A3; gear `OFF=581000001` N=256/hücre (18.432 savaş/aday), bootstrap `581000002` ×4000; zayıf `OFF=583000001` q0,3 N=64 (2.048/aday); eşit bütçe sabit tohum (3.072/aday). 12/12 rc=0, ≈3,5 dk (2 paralel) |
| Doğrulama | taban + A2; gear `OFF=591000001` N=256, bootstrap `591000002`; zayıf `OFF=593000001` N=64; eşit bütçe (sabit tohum → taramayla aynı sayı). 6/6 rc=0, ≈2 dk |
| K3 | `h1_s1.py` kaynak koşu `v51k/b2/h1` (16×64, baskın tohumu 645000001): N=8 ön ek 147.456 savaş ≈12 dk; N=64 tam 1.179.648 savaş ≈42 dk (2 iş), rc=0 |
| Komutlar | `d1_s1_3/arac/kos.sh`; `tools/kabul/d1/{s1_olc.mjs, kul_onyukle.mjs, s1c_ozet.py, h1_s1.py --s1k}` |

## 3. Tarama (aynı tohum; taban = Kül Öfkesi kapalı)
| Ölçüt | Eşik | taban | A1 (0,06) | A2 (0,10) | A3 (0,15) |
|---|---|---|---|---|---|
| K1 Sv30 | GA ⊂ [1,15; 1,30] | 1,1593 [1,1547; 1,1638] ✓ | aynı ✓ | aynı ✓ | aynı ✓ |
| K1 Sv50 | GA ⊂ [1,15; 1,30] | 1,1616 [1,1566; 1,1668] ✓ | aynı ✓ | aynı ✓ | aynı ✓ |
| K1 Sv65 | GA ⊂ [1,08; 1,30] | 1,1062 [1,1022; 1,1102] ✓ | 1,1063 [1,1023; 1,1104] ✓ | 1,1070 [1,1030; 1,1111] ✓ | 1,1078 [1,1039; 1,1120] ✓ |
| (bilgi) Sv65 eski bant [1,15; 1,30] | — | ✗ | ✗ | ✗ | ✗ |
| K2 eşit bütçe genel / en kötü seviye-katman / gear rol | ≤ 1,50 | 1,1756 / 1,4963 / 1,0925 ✓ | 1,1782 / 1,4963 / 1,0942 ✓ | 1,1836 / 1,4963 / 1,0952 ✓ | 1,1869 / 1,4963 / 1,0961 ✓ |
| K4a Sv65 Nadir+5 ölüm | ≥ taban + 5 puan | %0,10 | **%1,71 ✗** | %6,30 ✓ | %15,92 ✓ |
| K4b Nadir+7 ölüm Sv30/50/65 | ≤ %50 | %12,5 / %22,6 / %0 ✓ | … / %0,7 ✓ | … / %2,9 ✓ | … / %7,7 ✓ |
| K4c tam candan tek vuruş; en büyük vuruş/can | 0; < 1 | 0; 0,314 ✓ | 0; 0,314 ✓ | 0; 0,314 ✓ | 0; 0,314 ✓ |
| K4d zayıf: erken ölüm (≤36. tur) farkı; geçerli | ≤ +1 puan; ≥ −2 puan | — | 0; %100 ✓ | 0; %100 ✓ | 0; %100 ✓ |
| K1+K2+K4 | hepsi | — | KALDI (K4a) | **GEÇTİ** | GEÇTİ |

Seçim kuralı: geçenler arasında en az baskılı → **A2**. (K4c'deki 0,314 Sv≤50 öfkesiz vuruşudur; Sv65 gear savaşlarında en büyük vuruş A2'de
0,300 (Std+4; tavan), Nadir+5'te 0,278; A3'te tavan 0,300. En kötü K2 hücresi Sv50 standart 1,4963 mekanizmadan etkilenmez; Sv65 hücreleri 1,205/1,214 → A2 1,207/1,277.)

## 4. Doğrulama (yeni tohum; taban + A2)
| Ölçüt | Eşik | taban | A2 | Durum |
|---|---|---|---|---|
| K1 Sv30 | GA ⊂ [1,15; 1,30] | 1,1636 [1,1593; 1,1680] | aynı (bayt eş satırlar) | GEÇTİ |
| K1 Sv50 | GA ⊂ [1,15; 1,30] | 1,1605 [1,1557; 1,1652] | aynı | GEÇTİ |
| K1 Sv65 | GA ⊂ [1,08; 1,30] | 1,1022 [1,0982; 1,1064] | 1,1028 [1,0987; 1,1071] | GEÇTİ (eski [1,15; 1,30]: karşılanmaz) |
| K2 | ≤ 1,50 | 1,1756 / 1,4963 / 1,0938 | 1,1836 / 1,4963 / 1,0966 | GEÇTİ (Sv50 standart sınıra 0,0037; tabanla aynı) |
| K3 H1 Kapı 1, N=8 ön ek | GA ⊂ [0,285; 0,315] | 0,300462 [0,298663; 0,302262] (09.12) | 0,298077 [0,296280; 0,299873] | GEÇTİ |
| **K3 H1 Kapı 1, N=64 tam** | GA ⊂ [0,285; 0,315] | 0,300455 [0,298640; 0,302270] (`v51k/b2/h1`) | **0,298066 [0,296246; 0,299886]** | GEÇTİ |
| **K4a** Sv65 Nadir+5 ölüm | ≥ taban + 5 puan | %0,05 | **%6,45** (+6,4 puan) | GEÇTİ (dar) |
| K4b Nadir+7 ölüm Sv30/50/65 | ≤ %50 | %12,5 / %23,2 / %0 | %12,5 / %23,2 / %2,8 | GEÇTİ |
| K4c | 0; < 1 | 0; 0,305 | 0; 0,305 (Sv65 gear en büyük 0,291; tavan 0,30) | GEÇTİ |
| K4d zayıf (Sv15/30/50/65) | erken ölüm ≤ +1 puan; geçerli ≥ −2 puan | erken ölüm %44,3 / %34,6 / %39,8 / %37,5; geçerli %100 | aynı; geçerli %100 | GEÇTİ (fark 0) |
| K5 | regresyon | — | §5 | GEÇTİ |

Bilgi (kapı değil), doğrulama seti:
- Sv65 ölüm oranı taban → A2: Std+4 %45,8 → %50,2; Nadir+5 %0,05 → %6,45; Nadir+7 %0 → %2,8 (+7'nin dayanıklılığı ölümü yarıdan
  fazla azaltıyor). Uzmanlık başına Nadir+5 / Nadir+7: nisanci %42,2 / %22,3; agu %6,6 / %0; alaz %2,7 / %0; diğer beşi %0 / %0.
- Sv65 ortalama pay (mKöz) taban → A2: Std+4 4,822 → 4,743 (−%1,6); Nadir+5 7,296 → 7,302; Nadir+7 8,042 → 8,052; ortalama tur
  60 → 59,94; ölenlerde ortalama ölüm turu 59,0 (Nadir+5).
- Zayıf oyuncu (q0,3) Sv65: toplam ölüm %59,2 → %66,4 (ek ölümlerin tamamı 36. turdan sonra), pay oranı 0,993; Sv15/30/50 bayt eş.
- H1 yörüngelerinde Sv>50 gün kayıtlarında toplam pay oranı aday/taban 0,9903 (N=64); Sv≤50 günleri değişmez.
- Sv65 uzmanlık başına +7/+5 (taban → A2): sur 1,136 → 1,135; yaran 1,087 → 1,087; agu 1,042 → 1,042; nisanci 1,103 → 1,103;
  otaci 1,074 → 1,077; bozan 1,056 → 1,055; alaz 1,187 → 1,188; boran 1,123 → 1,123.

## 5. K5 — regresyon (ürün ağacı, seçili değer kaynakta)
- `test/uyum/replay_kayit.mjs`: **1024/1024** eşit, hata 0 (V11/V19/V82/V90 kayıtları; arena 192, stage 192, banner 96, anıt 160,
  depth 128, kule 32, well 128, siege 96).
- `node --test test/pve/*.test.mjs`: 20/20. `test/denge/kabul_test.py`: 24 OK. `test/statik/importlar.mjs`: 282 modül, 0 hata.
- `test/birim/*.mjs`: 22/22 rc=0 (katki, ls93_olay, cekilme_yenilgi, arti_tavani, kitsecici, posta_sil … dahil).
  Yeni `test/birim/d1_s1_kul_ofke.mjs` 6/6: sabit ve seviye eğrisi; Sv15/30/50 kurulum + sonuç kapalıyla bayt eş; Sv65 kaydı alanı
  taşır, öfke 36. turdan sonra başlar, ilk 36 turun boss vuruşları kapalıyla aynı, sunucu `battle.finish` tekrarı tutarlı; aşırı eğimde
  bile öfkeli vuruş ≤ azami canın %30'u ve tam candan ölüm 0; alanı taşımayan kurulum eski ×(1+0,5·öfke) yoluyla tekrar eder; sefer/
  Yeraltı Ocağı/Kül Kulesi kurulumları açık-kapalı bayt eş ve `ofke` alanı taşımaz. `d1_s1_olcum.mjs` (ilk denemenin sarmalayıcı
  testi) Kül Öfkesi'ni süreç içinde kapatacak biçimde güncellendi, 4/4.
- Statik: `ofke` birim alanını yalnız `modes.js baskin.build` yazar; `battle.js` farkı tek dal (`u.enrage && u.ofke`).

## 6. Arayüz / Rehber metni (TR + EN)
- `shared/baskin.js ofkeMetni()` tek metin kaynağı (sayılar sabitten). `js/ui-rehber.js` "Dünya Baskını" maddesine ve
  `js/ui-baskin.js` kartındaki "Baskın ve Köz kuralları" açılırına eklendi; `js/i18n/en-ui.js`'e kalıp karşılığı eklendi (Node'da
  `i18n.tr` ile TR → EN eşleşmesi doğrulandı; tarayıcıda görülmedi).
- Açık kalan küçük tutarsızlıklar: Rehber'in genel "Öfke" maddesi "her basamakta %50" der (baskın için yeni paragraf ayrıca açıklar);
  savaş ekranındaki "ÖFKE ×n" sayacı 10'dan sonra da artar (etki 10 basamakta sabit).

## 7. Yapılmayanlar / açık kalanlar
- Bağımsız kabul, gizli holdout: yok (BLOCKED). Bu belge geliştirici ölçümüdür.
- K1 Sv65 eski [1,15; 1,30] bandı: karşılanmıyor (bkz. uyarı 1).
- Ekonomi defteri (12 profil/65-180-365), XP kapısı, resmî H1 koşucusu (`h1_kos.py`) yeni girdi karmasıyla yeniden koşulmadı; K3
  burada kaynak H1 koşusunun ekonomi anlık görüntülerinde baskının yeniden oynatılmasıdır (önceki S1 turlarıyla aynı yöntem).
- Paket (`pk-oyun`), tarayıcı/mobil görsel doğrulama, gerçek PostgreSQL regresyonu, PvE/boss tam regresyon paketi koşulmadı.
- `v51k/kalan/ni3_k3_k4/SONUC.md` içindeki "K4a karşılanmıyor" satırı tarihsel kaldı; güncel durum bu belgedir.
- Kanıt: `d1_s1_3/` (tarama, dogrulama, k3, k5, butunluk, arac, `SHA256SUMS`; 4,2 MB). K3 ham savaş satırları boyut nedeniyle gün
  başına özet olarak saklandı (`k3/A2_n{8,64}_gun_ozet.jsonl.gz`).
