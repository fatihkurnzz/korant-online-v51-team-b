# Opus teknik ön denetim — devam kaydı (12.12.2026)

- Aday (salt okunur, sabit): `team-b/batu-devam` = `d80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a` (2026-12-12 16:04 UTC, "REV04: Yemin Pazarı 6 / Klan Obası 8 …").
- Koordinasyon tabanı: `team-b/integration` = `efbc9bd2b819a30a688281627ab2bf446307abc9`; plan `docs/B_KOORDINASYON/P8_NIHAI_DENETIM_PLANI_2026-12-09.md`.
- Rapor dalı: `claude/clever-mayer-klxexg` (yalnız bu klasör). Fable dalına yazılmadı.
- Bu, P8 kabulü DEĞİLDİR; bağımsız teknik ön denetimdir.

## Çalışma düzeni
| İş | Yürütücü | Durum |
|---|---|---|
| Çekirdek mimari, dispatch, guard, account, yetki, HTTP | Opus (ana) | sürüyor |
| Tam regresyon + test güvenilirliği + mutasyon | alt ajan (Sonnet) | sürüyor |
| Ekonomi atomiklik/yarış/çift ödül, gerçek HTTP + PG | alt ajan (Opus) | sürüyor |
| Kayıt/göç/kopma/kurtarma | alt ajan (Opus) | sürüyor |
| Savaş determinizmi/replay/otorite | alt ajan (Opus) | sürüyor |
| Ses teknik ölçümü + bellek sızıntısı | alt ajan (Sonnet) | sürüyor |
