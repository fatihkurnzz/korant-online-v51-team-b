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

## 13.12 ~10:00 UTC — güncel ürün başı çekildi
- `origin/team-b/batu-devam` = `bd6491ac` (Unity geçişi F0–F2 + devir belgesi). Çalışma kopyası: `scratchpad/son` (detached worktree, salt okunur).
- `git diff --name-only 838032c7 bd6491ac -- oyun-son sunucu test` **boş** → web oyunu ve sunucu 838032c7 ile bayt bayt aynı; bu rapordaki bütün sunucu/istemci kanıtları bd6491ac için de geçerli. Fark yalnız `unity/` (466+50+20 dosya) ve `.github/workflows/unity-motor.yml`.
- Son Yapıt: 1797114528-93ca (838032c7 kanıt commit'i); daha yeni Yapıt kaydı yok.
- Koordinasyon (`team-b/integration` 912be1df): REV04 bütünsel görsel dönüşüm sürüyor; kullanıcı 69 yeni ekranı Gemini'ye düzelttirip fizibilite istiyor; P7/P8 başlamadı.

## 13.12 ~15:00 UTC — NBT/HSR/UZN ve ek kapsam TAMAM (ürün bd6491ac)
- Kurtarma: `scratchpad/k2-{nobet,hisar,uzun}/_opus_denetim` → `nobet/`, `hisar/`, `uzun/` (commit cd408818). Model doğrulandı (`get_session`: opus-5-5).
- NBT raporu + tarayıcı kopma yeniden koşusu (`tarayici_kopma2.mjs`, RC 0); HSR raporu + koordinatör doğrulaması; UZN raporu (yeni koşu yok); `ek_kapsam/` (PG güvenlik 30/30, FRN-01, JSC/SM PASS, ses BLOCKED/kısmi).
- Teslim belgeleri: `FABLE_TEKNIK_IS_LISTESI.md` (T01–T21), `KONTROL_DURUMU.md` (PASS/FAIL/BLOCKED/nihai adaya), `KANIT_MANIFESTI_2026-12-13.txt` (sha256), birleşik rapor §8.
- Kalan (bilerek): grafik/SSIM, ses dinleme, oynanış hissi, Yapıt/B4 — nihai adayda. NBT-02 ölçümü, UZN-05 kök satırı, Apple/ARM determinizmi açık.
- PG kümeleri durduruldu (`/tmp/pgk/guv`); çalışan sunucu/tarayıcı yok.

## 13.12 — NBT-02 ölçüldü
- `nobet/betik/nbt02.mjs` mem+PG (RC 0/0): dürüst oda pw=3, lobiden çekilme + 3 paralel tekli savaş pw=12, enerji 0 → NBT-02 ORTA FAIL (T11). PG kümesi /tmp/pgk/nbt02 durduruldu.

## 13.12 — OPUS2 tamam
- `opus2/` (6 betik, 11 ham kanıt, mem+PG). T-listesi deltası: T01/T02/T09/T10/T13 + yeni T22. PG kümesi `/tmp/pgk/opus2` durduruldu. Ürün kopyası koşu sonrası bd6491ac ile `diff -r` boş.

## 13.12 — OPUS3 tamam
- `opus3/` (7 betik, s1–s5 ham kanıt). T23 eklendi. İzole kopya `scratchpad/opus3/kopya` (izlenen değişiklik 0). Açık süreç yok.

## 13.12 — OPUS4 tamam
- `opus4/` (5 betik, 7 ham kanıt, 4 CSV, RAPOR). `.gitignore *.log` kanıt açığı 2f844583 ile kapatıldı. Ürün kodu değişmedi; koşu yalnız `referans.mjs` (bd6491ac kopyası, salt okunur).
- Açık: 71–105 devir ZIP'i, POLICY_CAP kararı, P8 aktör tablosu (koordinatör/kullanıcı).
