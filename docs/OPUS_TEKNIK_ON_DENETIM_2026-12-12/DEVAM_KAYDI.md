# Opus teknik ön denetim — devam kaydı (12.12.2026)

- Aday (sabit): `team-b/batu-devam` = `d80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a`. Koordinasyon: `team-b/integration` = `efbc9bd2…`.
- Rapor dalı: `claude/clever-mayer-klxexg` → `docs/OPUS_TEKNIK_ON_DENETIM_2026-12-12/`. P8 kabulü değildir.
- **Ana belge: [`NIHAI_ON_DENETIM_RAPORU.md`](NIHAI_ON_DENETIM_RAPORU.md)** (tekilleştirilmiş 25 satırlık bulgu listesi, PASS'ler, 4 ayrım, yeniden koşma).

## Durum (son güncelleme 22:40 UTC civarı) — bütün iş kolları tamam
| İş kolu | Durum |
|---|---|
| opus_cekirdek (OPUS-01..09, fuzz, PG çekişme, koşulsuz yazım, Jint MotorTest/ArayuzTest) | TAMAM |
| ekonomi (EKO-01..04) | TAMAM, koordinatör EKO-01'i yeniden koştu |
| kayit (KAY-01..15) | TAMAM |
| savas (SAV-01..07) | TAMAM, SAV-01 kaynaktan doğrulandı |
| istemci (IST-01..06) | TAMAM |
| ses_bellek (SES-01..10, BEL-01..03) | TAMAM, v51_ses tam ağaçta 301/301 doğrulandı |
| regresyon (REG-01..06, mutasyon) | TAMAM, REG-02 kaynaktan doğrulandı |
| odul (ODL-01..02) | TAMAM (kesinti sonrası) |
| seri (SRI-01..03) | TAMAM, SRI-01 kaynaktan doğrulandı |
| klan_fren (YTK-01..09) | TAMAM, YTK-01 kaynaktan doğrulandı |

## Devam noktası (sonraki yürütücü için)
1. NIHAI_ON_DENETIM_RAPORU.md §4.4 "Henüz başlanmamış kapsam" maddeleri.
2. Nihai aday gelince §4.1 koşulunu (`git diff --stat d80a31e1 <final> -- oyun-son/shared sunucu test/sunucu test/uyum unity`) kontrol et; §4.2 listesini yeniden koş.
3. Ortam notu: PGDIR `/tmp/pgk/<ad>` (scratchpad altında initdb izin hatası); .NET 8 SDK `apt-get install dotnet-sdk-8.0` ile kurulabilir.

## Kota kesintisi (12.12, ~17:40–21:50 UTC)
- 17:37'de açılan üç derinleştirme alt işi (ödül yarışları ODL-, seri savaş/kaçış SRI-, klan yetki matrisi + CGNAT freni YTK-) Opus 5 saatlik kullanım sınırına takılıp dosya üretmeden durdu. Model değiştirilmedi (kural gereği). 22:01'de kullanıcı "devam" dedi; üç iş kaldığı yerden sürdürüldü.
- Bu arada koordinatör `test/sunucu/guvenlik-yuk.mjs` (50×40, 200×40) koştu → opus_cekirdek/RAPOR.md.

## 13.12 devamı (başladı ~22:40 UTC saat damgası)
- Bağlayıcı: integration `docs/B_KOORDINASYON/AKTIF_DURUM_VE_GOREV_SIRASI_2026-12-13.md` §4. P7 hazır değil → yalnız ara adayda teknik kapsam.
- Ara aday 838032c7: shared/sunucu/test-sunucu/test-uyum d80a31e1 ile aynı (girdi eşitliği).
- Açılan işler (Opus alt ajanları): NBT- Nöbet ortak oda; HSR- Hisar penceresi + klan PG/file + hisar yetki; MYD- canlı Meydan + sezon ilk-100; UZN- 30+ dk istemci, ağ kopması, 429 sonrası savaş, ferman/ulus XSS, kaynak.html. Koordinatör: PGB- PG uzun bellek (40 oyuncu × 25 dk, `k2-pgbel/_opus_denetim/betik/pg_sunucu.mjs` + `pg_yuk.mjs`).
- Kesilirse yeniden koşma: her iş kolunun betikleri rapor klasörüne kopyalanır; PG `PGDIR=/tmp/pgk/<ad>`.
