# Beceri Kaydı — Fable (V5-FABLE)

Tarih: 2026-12-04 · Başlangıç SHA `799231e2ca955db5a6791d0089114dfa689a3142`

## Karar
**Yeni beceri eklenmedi (0/5).** Depoda `.claude/` beceri dizini yok; oturumun yerleşik becerileri ve depo içi araçlar B2–B6 için yeterli.
Mevcut hiçbir beceri silinmedi/değiştirilmedi. Beceri talimatı PROTOKOL.md veya ürün kararıyla çelişirse protokol geçerlidir.

## Kullanılacak mevcut beceriler (yalnız ilgili görevde)
| Beceri | Kaynak | Faz | Somut iş |
|---|---|---|---|
| `code-review` | oturum yerleşik | B2, B6 | Birleşik aday diff'inde doğruluk denetimi |
| `run` | oturum yerleşik | B3, B5 | Oyunu gerçek Chromium'da çalıştırıp ekran doğrulama |
| `anthropic-skills:artifact-emulator` | oturum yerleşik (Anthropic) | B5, B6 | Özel Yapıt'ın gerçek görüntüleyicide denetimi |
| `dataviz` | oturum yerleşik | B6 | Yalnız kapanış matrisi/performans grafiği gerekirse |

## Depo içi araçlar (beceri değil; ana iş bunlarla yürür)
`test/calistir.sh`, `test/bekci.mjs`, `test/denge/*`, `test/pve/koz_olc.mjs`, `tools/paket/paketle.mjs`, `tools/yapit/*`,
Opus `docs/B_KOORDINASYON_ROL/opus/arac/*`, Codex B3 koşucusu (`team-b/b3-test-hazirlik`).

## Ortam doğrulaması (ilk oturum)
- Node `v22.23.5`, Python `3.13`, PostgreSQL `16` (küme kurulu), Playwright `1.63.0` + önkurulu Chromium, 4 vCPU / 15 GB.
- Yazma dalı: `claude/korant-online-v51-delivery-ix3sco` (oturumun izinli tek dalı).
- Drive: vekil başlangıçta `403` verdi; `drive.google.com` + `drive.usercontent.google.com` izniyle kişisel ortam kuruldu.
  İndirilen ve SHA-256'sı kayıtla **eşleşen** paketler: V13 `0f862584…390ab1` (26.956.749), V14 `6e119f0f…00afd7` (10.915.066),
  108 P35 `f14c9326…76c157` (28.147.352).
- Gizli holdout tohumları bu oturumda **yok**; ayrım sağlanamadığı sürece bağımsız holdout kapısı `BLOCKED`.
