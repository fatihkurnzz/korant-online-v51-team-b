# Faz 7 — B6-Ara / P7 dondurma paketi (geliştirici teslimi) — P8 ÖNCESİ DUR

- **Tarih:** 08.12.2026 · **Dal:** `team-b/batu-devam` · **Hazırlayan:** Claude Opus 5.5 (Antigravity/Neon devri sonrası entegratör)
- **Durum:** Geliştirici teslimi. `p8_ready:false`, `independent_acceptance:false`. Bu belge PASS/kabul değildir; P8 dört bağımsız denetimi, P9-D gizli holdout ve B6-Final ayrı kalır. **Çalışma burada durdu (P8–P10'a girilmedi).**

## 1. Sabit aday
| Öğe | Değer |
|---|---|
| Ürün kaynağı | commit `a5cd69357bbbfe445de8f50bcb721fbda3b9211f`, `oyun-son` ağacı `5367f2cfd4ef8b0fe1b1d00e9c0bf8f49b70f2eb` (bu dondurma commit'inde aynı) |
| Paket | `js/pk-oyun-20ecb1d468.js`, `js/pk-giris-001417f92d.js`, yayın 498/511 |
| Yapıt | 511 dosya, `manifest_sha256 750e5024…9039`, 6 ZIP ≤ 27.998.618 B, `yapit/SHA256SUMS.txt` (VM'de; git'e konmadı, aynı komutlarla yeniden üretilir) |
| Uzak bağımlılık uçları | GPT `f318e7e` (birleşmedi), Opus `9206c28`/`e012b4a` (T2 59/108 — tamamlanmadı) |

## 2. Faz özeti (geliştirici kanıtı)
| Faz | Sonuç | Rapor |
|---|---|---|
| 2 — B3 kapanış | Canlı 21/21, Tur17 12/12 (JS 0), Node 14/14, yapıt 7/7 | `b3/FAZ2_URUN_DOGRULAMA_RAPOR.md` |
| 2 — K1 canlı Yapıt | **BLOCKED** (şerhli; paket + SHA + talimat hazır) | `yapit/ERKEN_YAPIT_SERHLI_RAPOR.md` |
| 3 — GPT REV04 / Opus | Deneme birleşimi temiz, B2 kapıları RC=0; gerçek birleşim Opus T2'ye bağlı → **DIS_BAGIMLILIK** | `b2/FAZ3_ENTEGRASYON_RAPOR.md` |
| 4 — P7-A | PG16 gerçek: güvenlik 30/30, sunucu 8/8; otorite 4/4; yük p95 78 ms hata 0; sunucu kipi 18/18 | `FAZ4_P7A_RAPOR.md` |
| 5 — B4 | Brotli: soğuk 25,4 / sıcak 5,8 sn **GEÇTİ**; sıkıştırmasız soğuk 48,0 sn şerh (45,2 sn fiziksel alt sınır) | `FAZ5_B4_PERFORMANS_RAPOR.md` |
| 6 — B5 | `calistir.sh tarayici` TÜMÜ GEÇTİ RC=0; ses manifest yeniden üretimi şerhli BLOCKED (dış kaynak dizini); yapıt paritesi + 7/7 | `FAZ6_B5_RAPOR.md` |

## 3. Açık engeller / devredilenler (Fable)
1. **B2 kabul açık:** Opus R29 T2 tamamlanmadı (R29 T1 FAIL 6 mutlak ihlal; A3 adayı `78323f9`, devam talimatı Opus `ek/00_DEVIR.md`). Tamamlanınca tek seferde: Opus A3 + Ö2/KIT_URUN uzlaşması (Opus kanıtı KIT_URUN=1, bu dal KIT_URUN=2) → GPT REV04 `f318e7e` → `b2_girdi_esitligi_rev04.patch` → `b2_girdi_esitligi uret/denetle` → B2 kabul. Gizli holdout BLOCKED.
2. **Canlı özel Yapıt:** bu oturumda yayın yapılamadı (K1 BLOCKED); yetkili kişi `yapit/ERKEN_YAPIT_SERHLI_RAPOR.md` talimatıyla yayınlayıp canlı 7/7'yi tekrarlamalı.
3. **B4 sunum kararı:** Artifact sunumu sıkıştırmasızsa soğuk başkent ≤30 sn için başkente dek bayt ~9,0 → ≤~5,5 MB inmeli (ürün/optimizasyon kararı).
4. **Ses manifesti:** `test/ses/yeniden_uret.sh` için Neon yerel kaynak dizinleri gerekli (git'te yok).
5. **UI kalitesi (Fable kapsamı, burada dokunulmadı):** Tur17'de 667×375 dokunma alanları — Harita kapı etiketi 39×39, Yetenek kilitli düğüm 45×39, VS "Oto" 44×40; 1280×720'de `s2-m-karakter` 41×81. Bağlantısız 4 ayak sesi sfx'i; feud/duel/pk kipinde V51 müziği yok.
6. **P8 öncesi:** dört bağımsız P8 denetçisi aynı temiz P7 SHA üzerinde; geliştirici/entegratör bağımsız kabul vermez.

## 4. Korunanlar
`audio/intro.*`, `audio/kizil-goz.*`, `masters/audio/intro_ozgun_master_128k.mp3`, `fonts/OFL-SourceSerif4.txt`, 42 özgün sahne, Neon V4 272.832 savaş ham kanıtı değişmedi. Opus yasak yolları değişmedi. Kamusal yayın, harcama, A/B birleşimi yok.

## 5. Güncelleme — 09.12.2026: T2 tamamlandı, Opus + GPT birleşti (yeni sabit aday)
- **Yeni aday:** `team-b/batu-devam` `72eb36e` (+ bu güncellemenin belge commit'i). Ürün farkı: `KIT_URUN=1` (Ö2 v1 dönüşü), A3 `meydan-denge.js`, paket `pk-oyun-ff7f108248.js`. §1'deki `a5cd693` adayının yerini alır.
- **T2:** R28 PASS (0), **R29 FAIL (3)** — Sv35 yaran–nişancı 80,125; Sv60 yaran–bozan 92,75; Sv60 yaran–nişancı 95,25. REV04 hakları tükendi; şartlı kabul yok. Kanıt birleşik adaya 12/12 bayt eşdeğerlikle devralındı. Ayrıntı: `r2829_entegrasyon/ENTEGRASYON_RAPOR.md`, `rev04_r2829/00_SONUC.md` §9.
- §3 madde 1 bununla güncellenir: Opus birleşimi **yapıldı**; açık olan yalnız **B2 R29 kapısı FAIL → kullanıcı karar noktası** (REV03 §3). Sv60'ta NT40 profil seçimi T1→T2 değişti (teşhis notu).
- B5 tam koşu ve yapıt paritesi yeni adayda yeniden alındı: `FAZ6_B5_RAPOR.md` §5.
