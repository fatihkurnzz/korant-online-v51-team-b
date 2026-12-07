# Kalibrasyon Tur 2 — aday (v93 + kit v2) + T2 tablosu, R28 660M 54×200 (geliştirici ölçümü; kabul değil)

- T2 = T1 + 12 satır SPEC740 (740M, N=400, START=T1): Sv13, 14, 18, 19, 20, 21, 23, 42, 44, 45, 48, 57 (Tur 1'de uzmanlık marjı <1 puan).
  SHA `T2.sha256` (`132f3b74…`). İnceltme ham: `../checkpoint/spec740/`. Motor, kit, koşucu, ölçüm tanımı, REV02 eşikleri değişmedi.
- Doğrulama tohumu 660M (inceltme tohumları 730M/740M'den ayrık). Komut: `b2_tarama.py <d> --tur r28 --seviye 12-65 --off 660000000
  --jobs 4 --varyant "t2=TABLO=<T2.js>"`; ham `ham_r28_660M/` (+HAM_SHA256SUMS), `tamam_r28.json.gz`, özet `r28_ozet_t2.json.gz`.

| Tur | sert | tercih | uzmanlık | ilk hamle ort / maks / >55 | en dar uzmanlık marjı |
|---|---|---|---|---|---|
| 0 (eski tablo) | 107 | 264 | 57 | 50,86 / 53,19 / 0 | — |
| 1 (T1) | 0 | 114 | 1 | 50,85 / 53,18 / 0 | −0,58 (Sv48 Boran) |
| **2 (T2)** | **0** | 112 | **0** | 50,84 / 53,18 / 0 | **+1,17** (Sv16 Boran 55,83) |

R28 geliştirici sonucu 660M'de 0/0. Bu bağımsız holdout değildir (holdout BLOCKED; muhafız/ortam kararı açık).
Sonraki: R29 (dondurulmuş `meydan_kalibre.mjs`, OLCUM=1, NT=10) T2 ile 650M ve 670M.
