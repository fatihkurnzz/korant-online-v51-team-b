# REV04 R28/R29 — tur ve doğrulama hakkı defteri (Opus izole destek)

| # | Tür | Aday | Tohum | Sonuç |
|---|---|---|---|---|
| H1 | Hedefli tur 1 (kod değişikliksiz tanı) | `8587ca9b` oyun-son | R29 548002000, NT40 N40, Sv36/39/45/52/57/59 | 6/6 RC=0; seviye düzeyi KS1 ihlali 0 (yalnız tek-seviyeden hesaplanan makro tanıları) |
| T1 | Tam geliştirici doğrulaması 1/2 | `8587ca9b` oyun-son (KIT_URUN=1) + REV04 araçları, commit a871dd0, girdi hash 8bf55329… | R28 301000000, R29 548000000 | **R28 PASS (0 ihlal), R29 FAIL (6 ihlal) → FAIL** (10:23–14:15 UTC, 2×2.419.200 savaş) |
| H2 | Hedefli tur 2 (kit v3 sınaması, izole kopya KIT_URUN=3) | T1 adayı + kit v3 (yalnız otaci kontrol Sv54–65) | R29 548003000 NT40 N40, R28 301003000 N40, Sv54–65; aynı tohumla v1 kolu | **v3 reddedildi**: seviye ihlali v1 2 / v3 11 (otaci Sv54–60 +8…+21) |
| T2 | Tam geliştirici doğrulaması 2/2 | — | R28 301001000, R29 548001000 (ayrıldı) | **Koşulmadı** — belgeli düzeltme kabulü iyileştirmedi (00_SONUC §5) |
| H3 | Ek yetki hedefli tur 1/2 (aday A2, 15 sv) | A2 | R29 548004000, R28 301004000, N200 NT40 | R29 0 ihlal; R28 1 (Sv17 otacı–alaz 19,5) → A3 |
| H4 | Ek yetki hedefli tur 2/2 (aday A3, Sv17/22/63) | A3 | R29 548005000, R28 301005000, N200 NT40 | R28 0, R29 0 → T2 adayı |
| T2 | Tam geliştirici doğrulaması 2/2 | A3 `78323f9` (girdi f23f9e8e…) | R28 301001000, R29 548001000 | **YARIM** — 59/108 kayıt noktasında kullanıcı isteğiyle durduruldu; BLOCKED/resumable; devam: `ek/00_DEVIR.md` §2 |
