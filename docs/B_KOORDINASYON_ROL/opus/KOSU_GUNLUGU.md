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
