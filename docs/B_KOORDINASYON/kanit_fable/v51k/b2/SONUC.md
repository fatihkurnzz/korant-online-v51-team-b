# V51 birleşik aday — B2 ölçüm zinciri sonucu (09.12.2026; açık geliştirici ölçümü, kabul kanıtı DEĞİL)

Aday `09cd995` (`oyun-son/shared` = R29 A4 + Keşif/Hızlı Av). Ön kayıt `ON_KAYIT.md` ölçümlerden önce yazıldı. Gizli holdout kullanılmadı; bağımsız kabul BLOCKED.

| Kapı | Ölçüt | Sonuç | Durum |
|---|---|---|---|
| H1 Kapı 1 (16×64) | %95 GA ⊂ [0,285; 0,315] | 0,3005 [0,2986; 0,3023] | GEÇTİ |
| XP 40/36/32/28 ±1 | her kademe | 39,71 / **37,31** / 32,11 / 28,45 | **KALDI (kademe 1, +0,31 gün)** — `h1/SONUC.md`; kullanıcı kararı 09.12: açık bırakılır |
| Ekonomi defteri | 12 profil, 65/180/365 gün; kaynak-harcama-bakiye assert'leri | 12/12 rc=0, `complete: true`, `gate3: true` | GEÇTİ |
| Normal rota | 16 rota; Akın'dan Köz, harcamadan önce | 16/16 (`normal_route.gate: true`) | GEÇTİ |
| K1 Sv30 | +7/+5 oranı GA ⊂ [1,15; 1,30] | 1,1622 [1,1531; 1,1713] | GEÇTİ |
| K1 Sv50 | GA ⊂ [1,15; 1,30] | 1,1735 [1,1637; 1,1834] | GEÇTİ |
| K1 Sv65 | GA ⊂ [1,08; 1,30] (nihai paket kapanış eki) | 1,1000 [1,0912; 1,1085] | GEÇTİ |
| K2 | eşit bütçe uzmanlık oranı ≤ 1,50 (genel + seviye/katman) | genel 1,176; en yüksek 1,496 (Sv50 standart); gear rol oranı 1,100 | GEÇTİ (Sv50 standart sınıra 0,004 yakın) |
| K4b/K4c | tek vuruşla ölüm 0; en büyük tek vuruş < azami can | 0; 0,32 | GEÇTİ |

Notlar
- K1 özet aracı (`tools/kabul/d1/s1_ozet.py`) Sv65 için eski [1,15; 1,30] bandını kodlar ve `K1_gecti: false` yazar; tabloda Sv65 nihai paketin [1,08; 1,30] bandıyla
  değerlendirildi. Araç değiştirilmedi; ham oran ve GA `k1k2/ozet.json` içindedir. Bootstrap tohumu 667000002 (bu belgeyle yanmış).
- K1/K2 girdileri: `s1_olc.mjs KIP=gear N=64` (4.608 savaş), `KIP=zayif N=64` (2.048), `b2_h1_equal.mjs H1_EQUAL_N=8` (3.072); araçların sabit tohumları.
- K3 (S1 öfke kıyas koşusu) ve K4a/K4d taban karşılaştırması koşulmadı: üründe S1 değişikliği yok (enrageTurn = 0), karşılaştırılacak aday yok.
- NI-3 (Rehber/Ansiklopedi içerik denetimi) bu turda yenilenmedi; Premium ve Köz sabitleri değişmedi. Keşif ödül payı (0,25) ölçülmedi.
- Ham: `h1/`, `defter/defter_ham.tar.gz`, `k1k2/*.jsonl.gz`, SHA'lar `h1/SHA256SUMS`, `SHA256SUMS_defter_k1k2`.
