# Opus · geliştirici koşu günlüğü (holdout/B0 tohumu yok)

Ortam: Claude bulut konteyneri, 4 çekirdek, Node (sistem), cwd `test/denge`, kaynak `../../oyun-son` (22b8db8 + dal değişiklikleri).

| # | Amaç | Komut / ortam | Tohum tabanı | Kapsam | Çıktı (yerel) |
|---|---|---|---|---|---|
| 1 | B0 yeniden üretim (turnuva) | `TURNUVA=1 N=10 LEVEL=20,30,40,57 meydan_kalibre.mjs` | 312000000 | 4 seviye | BULGULAR K1 |
| 2 | Profil ayrıştırma | `arac/ayristir.mjs` A/B çeşitlemeleri, N=25 | 313000000 | Sv57, Sv60 | BULGULAR K1 |
| 3 | İlk hamle / son karşılık | `r28_actual.mjs` + `--import arac/yama_olcum.mjs` (ls0, say, kiyas=rel, kiyas=once) | 314000000 | Sv26, Sv50, N=25 | BULGULAR K2, BASARISIZ |
| 4 | Jamadar ayrıştırma | `arac/ayristir.mjs GEAR=rare7 PROBE=1` | 313000000 | Sv15, N=40 | BULGULAR K3 |
| 5 | Kurulum freni kalibrasyonu | `KUR=1 N=40 ITER=4 NQ=24` | 321000000 | Sv12–59 | MEYDAN_KURULUM adayı (sürüyor) |
| 6 | Fren adayı doğrulama (R29) | `OLCUM=1 N=50 NT=10` aday vs `FREN=0` taban | 331000000 | Sv20/26/34/40/46/50/55/57 | `kanit/k6_olcum_ham.tar.gz`, BULGULAR K6 |
| 7 | Yan stat zarı karşı-olgusal | `arac/ayristir.mjs SUBRND=0/1 GEAR=rare7 N=30` | 315000000 | Sv55 Nişancı × 4 rakip | BULGULAR K5 |
| 8 | R28 olağan, sabit vs örneklenen zar | `node --import arac/subrnd_kanca.mjs r28_actual.mjs`, SUBRND=0/1, N=50 | 316000000 | Sv20/30/40/50/57/61 | `kanit/k7_r28_subrnd.tar.gz`, BULGULAR K7 |
| 9 | B2-A3 örneklem dışı R28 (kanca) | `--import arac/subrnd_kanca.mjs r28_actual.mjs`, SUBRND_TUZ=dogrula, N=50 | 318000000 | 54 seviye | BASARISIZ B2-A3, BULGULAR K8 |
| 10 | B2-A4 kalibrasyon (iki katman) | `SPEC=1 N=100` + kanca | 322000000 | 54 seviye | `aday/B2-A4_uzman_subrnd.json`, K9 |
| 11 | B2-A4 örneklem dışı R28 (kanca) | r28 + kanca, tuz dogrula, N=50 | 318000000 | 54 seviye | `kanit/k9_adayB_r28_subrnd.tar.gz`, K9 |
| 12 | B2-A5 inceltme | `SPEC=1 START=1 N=200` + kanca tuz kal2 | 323000000 | 54 seviye | `aday/B2-A5_uzman_n200.json` |
| 13 | Dondurulmuş koşucu alındı | `git checkout 0c24d83 -- <5 koşucu>`; SHA-256'lar d1a35e4 tablosuyla birebir | — | — | — |
| 14 | K8 zar genişliği (B2-A6) | `ayristir.mjs DW=… DY=…` geçici kopya | 304000000 | Sv13/15/28 std | K10, BASARISIZ B2-A6 |
| 15 | B2-A5 örneklem dışı R28 (dondurulmuş, kanca yok) | `r28_actual.mjs`, N=50 | 336000000 | 54 seviye | `kanit/k11_crn_ham.tar.gz`, K11 |
| 16 | Kalibratör↔R28 farkı teşhisi | `SPEC=1 START=1 KOR=1` Sv55 N=50; `r28` OFF 341500500 | 336000000 (**aralık dışı taşma, yalnız teşhis**) | Sv55 | K11 |
| 17 | Kilit etkisi / B2-A7 | `ayristir.mjs EV=1 CCV=…` geçici kopya | 304000000 | Sv55 | K11, BASARISIZ B2-A7 |
| 18 | KUR freni B2-A5 | `KUR=1 N=40 ITER=4 NQ=24` | 325000000 | 4/54 (durduruldu) | kullanılmadı |
| 19 | Bağımsız ikinci inceltme (B2-A8 için) | `SPEC=1 START=1 N=200`, dondurulmuş şema | 307000000 | 54 seviye (sürüyor) | — |
| 20 | B2-A8 (spec2+spec3 ortalaması) + KUR3 freni | `KUR=1 N=40 ITER=4 NQ=24` | 326000000 | 54 seviye | `aday/B2-A8_*.json` |
| 21 | B2-A8 örneklem dışı R28 (dondurulmuş) | `r28_actual.mjs N=200` | 334000000 | 54 seviye | K12 |
| 22 | Hedefli X (Sv44, Sv53) + kontrol | `r28_actual.mjs N=200` | 335000000 | Sv44, Sv53 | K12 |
| 23 | Oto kararı teşhisi / B2-A9 | `ayristir.mjs EV=1 DY=…` geçici kopya (aiFork) | 305000000 | Sv53, Sv13 std | K12 |
| 24 | v92 replay | `test/uyum/replay_kayit.mjs oyun-son` | kayıtlı | 1024 | 1024/1024 eşit |
| 25 | v92 yeniden kalibrasyon (iki inceltme) | `SPEC=1 START=1 N=200` | 341000000 / 351000000 | 54×2 (sürüyor) | — |
| 26 | B2-A10 (spec92a/b ort.) + KUR92 | `KUR=1 N=40` | 361000000 | 54 | `aday/B2-A10_*.json` |
| 27 | B2-A10 örneklem dışı R28 | `r28_actual.mjs N=200` | 371000000 | 54 | K13 |
| 28 | K13 ilk hamle teşhisi (B2-A11) | `r28_actual.mjs N=50`, geçici kopya | 380000000 | Sv12/24/26/50 | K13 |
| 29 | v92 (K12+K13) replay | `replay_kayit.mjs` | kayıtlı | 1024 | 1024/1024 |
| 30 | B2-A12 iki inceltme | `SPEC=1 START=1 N=200` | 411000000 / 421000000 | 54×2 (sürüyor) | — |
| 31 | K15 yöntem 1 (seçili meta) | `OLCUM=1 N=100 NT=10` + `cift_fren.py` | 460/470/480M | 3 tur | B2-A13a RED |
| 32 | K15 tam matris tur 1–2 | `DENGE_KABUL=1 OLCUM=1 NT=25 N=1` | 610M / 620M | 54×2 | K15 |
| 33 | K15 artımlı tur 3–9 | `arac/hucre_olc.mjs` (dondurulmuş duel kopyası) + `artimli.py` | 620M (sabit) | değişen hücreler | eşitlik 286.000+ maç, 0 fark |
| 34 | mdM9 R29 / R28 doğrulama | `OLCUM=1 N=200 NT=10` / `r28_actual.mjs N=200` | 650M / 660M | 54 | K17 |
| 35 | K13 ağırlık taraması | r28 N=50 geçici kopya | 690M | Sv12/36/39/50 | K16 |
| 36 | B2-A14 (mdS1→mdS2) | `son_duzelt.py` + artımlı + R29 | 620M / 670M | 54 | B2-A14 |
| 37 | mdM9 R29 aynı tohum | `OLCUM=1 N=200 NT=10` | 670M | 54 | K17 |
