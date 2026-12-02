# 02 — TEST VE SİMÜLASYON DURUMU (2 Aralık 2026)

Tohum ayrımı: KALİBRASYON 345, 347, 348, 351, 352–353, 362–369 milyon · ÖN ÖLÇÜM 976–978, 987–989,6 milyon ·
KABUL (tüketildi) R28: 980, 981, 993, 997, 1003, 1005 milyon; R29: 985, 986, 994(başlamadı), 998, 1004 milyon · İSTATİSTİK 991, 992, 995, 996 milyon.
Bir sonraki kabul için kullanılmamış: 1006000000 ve üstü.

| Koşu | Kaynak commit | Tohum | Durum | Ham / özet |
|---|---|---|---|---|
| R28 54 seviye | 6d5eab1 | 993M | BAŞARISIZ (33 ihlal; kök neden: kurulum dengesi sızıntısı, düzeltildi) | `korant_work` dışı; özet: bu belge + `docs/fable/denge/` |
| R28 54 seviye (taban) | 31d04f8 | 997M | 6 ihlal (Sv 14, 31, 32, 53) | `docs/fable/denge/kapanis/r28_taban_997M_31d04f8.txt` |
| R28 Sv 14, 60, 61, 62 | 3367b9e | 1003M | 0 ihlal | `…/r28_degisen_seviyeler_1003M_1005M.txt` |
| R28 Sv 53 | 3a070cd öncesi X=0,113 commit'i | 1005M | 0 ihlal (1003M'de 1 ihlal: 78,8) | aynı dosya |
| Aynılık (R28 N=4, Sv 12–65) | 31d04f8 ↔ 909d7cb | 989,6M | Sv 60–62 FARKLI, diğerleri AYNI | `…/ayni_mi_31d04f8_vs_909d7cb.txt` |
| R29 4 seviye (taban) | 31d04f8 | 998M | 17 ihlal | `…/r29_taban_998M_31d04f8_4seviye.txt` |
| R29 54 seviye | 3367b9e | 1004M | YARIM: 24/54 (Sv 12–27, 30, 50, 60–65); 67 sert + 36 uzmanlık ihlali | `…/r29_YARIM_1004M_3367b9e_24seviye.txt` |
| R28 istatistik 1. tur | d4a1dc4 | 991/992M | 2 gürültü, 2 belirsiz | `docs/fable/istatistik/R28_SINIR_INCELEMESI.md` |
| R28 istatistik 2. tur | 909d7cb | 995/996M | Sv 14 Boran ve Sv 53 Sur–Yaran GERÇEK; Sv 31/32 gürültü; Sv 53 Boran belirsiz | `…/R28_SINIR_INCELEMESI_2.md` |
| Tam regresyon (tarayıcı) | f4/r_testfix (ffb8c0f) | — | TÜMÜ GEÇTİ ×2 (biri ek yükte) | `docs/fable/regresyon/DUZELTME.md` |
| Tam regresyon | 3a070cd | — | KOŞULMADI | — |
| Hızlı denetimler | 3a070cd | — | geçti (paket, dosya sınırı, replay 1024, EN, Yashka, Köz) | 00 dosyası |
| XP 160 koşu | f3/d_xp | 968M+ | 39,2/36,7/31,3/27,7 gün | `docs/fable/XP_VE_EKONOMI.md`, `kanit/xp3` |
| Köz | f4/l_koz | 971/972M | a,b,d,e tuttu; c (toplam ±%5) tutmadı | `docs/fable/KOZ_KATKI_SISTEMI.md` §10–11 |
| PvE 1–5. tur | ilgili dallar | 71–98 yüz bin ailesi | raporlarda | `docs/fable/PVE_TOPLU_SAVAS*.md` |
| Performans 1–2. tur | f3/e_perf, f4/n_perf | — | tabloda | `docs/fable/PERFORMANS.md` |
| Bağımsız doğrulama | 31d04f8 | — | YARIM (regresyon, güvenlik, sunucu kipi kaydı var) | `f3/v_dogrula: docs/fable/bagimsiz/` |
| Yapıt benzetimi | f4/p_yapit | — | 7/7 koşu | `docs/fable/YAPIT_DERLEMESI.md` |

## Sürdürülecek koşular ve komutlar
- R29 kalan 30 seviye + Sv 53 (son kaynakta; aynı tohum, çünkü bu seviyelerin tohumu henüz görülmedi):
  `cd <kök>; OLCUM=1 LEVEL=<L> N=200 NT=5 OFF=1004000000 node tools/denge/meydan_kalibre.mjs oyun-son > r29_L<L>.out`
  (kalan: 28, 29, 31–49, 51–59 ve 53 yeniden). Özet: `bash docs/fable/denge/kapanis/araclar/r29_ozet.sh r29_L*.out`.
- R28 herhangi bir seviye değişirse: `cd test/denge; LEVEL=<L> N=200 OFF=1006000000 node r28_actual.mjs ../../oyun-son`.
- Kalibrasyon araçları ve zincir betikleri: `docs/fable/denge/kapanis/araclar/` (satir_koy.py, kabul*.sh, ayni_mi.sh, surdur.sh).
- Ham R28/R29 satır dosyaları (seviye başına 5–27 MB) ZIP'e konmadı; komutlarla bayt bayt yeniden üretilir.
