# Kalibrasyon Tur 1 — aday (v93 + kit v2) + T1 tablosu, R28 660M 54×200 (geliştirici ölçümü; kabul değil)

- T1 = `cd799760…` (v92 kalibrasyonu) + 36 satır SPEC730 inceltmesi (Sv14–17, 34–65; `../checkpoint/spec730/`). SHA `T1.sha256`.
  Değişmeyen 18 satır (Sv12–13, 18–33) eski tablodan. Motor, kit, koşucu, ölçüm tanımı ve REV02 eşikleri değişmedi.
- Doğrulama tohumu 660M, inceltme tohumu 730M'den ayrık (örneklem dışı doğrulama).
- Komut: `python3 tools/denge/b2_tarama.py <d> --tur r28 --seviye 12-65 --off 660000000 --jobs 4 --varyant "t1=TABLO=<T1.js>"`; özet `r28_karsilastir.py`.

| Tur | sert | tercih | uzmanlık | ilk hamle ort / maks / >55 |
|---|---|---|---|---|
| 0 (aday, eski tablo) | 107 | 264 | 57 | 50,86 / 53,19 / 0 |
| **1 (T1)** | **0** | 114 | **1** | 50,85 / 53,18 / 0 |
| temel vFIN (v92+kit v1) | 0 | 95 | 1 | 52,21 / 55,06 / 1 |

Kalan ihlal: Sv48 Boran %46,42 (alt sınır 47). SPEC730 aynı satırda %51,6 tahmin etmişti → tohum kümesine bağlı fikstür varyansı
(seviye başına ~5 puan). 11 uzmanlık hücresi sınıra 1 puandan yakın (Sv13/14/18–23 eski tablodan, Sv42/44/45/48/57) → Tur 2:
bu 12 seviye 740M, N=400 ile T1'den inceltilir; doğrulama yine 660M.
