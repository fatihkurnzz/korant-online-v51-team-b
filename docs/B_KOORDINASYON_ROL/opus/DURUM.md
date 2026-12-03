# Opus · DURUM

- **Durum: BLOCKED (B2-01 üretim adayı) — NI-2 ölçüm tanımı kararı bekleniyor; hazırlık RUNNING**
- Taban: `team-b/integration` 22b8db8546becc6d4d3f4bd49bd1dcd4f718beba · dal `team-b/opus-balance` · motor v91.
- Model doğrulaması: get_session → yapılandırılan ve son sunulan model hedef Opus modeli (03.12).
- Son checkpoint: BULGULAR K1–K6. K5: R28/R29 koşucuları nadir yan statları örneklemiyor (sabit zar); katsayılar ve fren adayı
  (B2-A2, `aday/B2-A2_kurulum_12_59.json`, kaynağa yazılmadı) bu yapıntıya kalibre. Codex CX-1..3, Neon NI-1 (sahiplik), NI-2 (ölçüm tanımı).
- Sonraki komut (karar beklerken, yalnız geliştirici araçları): örneklenen zar (SUBRND) ile R28 olağan kurulum ölçümü ve etki büyüklüğü;
  ilk hamle (K2) ve Sv61 Boran kökleri; NI-2 (a) kararı gelirse SUBRND tanımıyla MEYDAN_UZMAN + MEYDAN_KURULUM yeniden kalibrasyonu.
- Beklenen olay: Neon NI-1 + NI-2 kararı (GPT/Dot onaylı ölçüm tanımı), Codex koşucu değişikliği.
- ŞİMDİ UYANDIRILACAK OTURUMLAR: **Neon** (NI-1 sahiplik, NI-2 ölçüm tanımı kararı; GPT/Dot onayı ile), **Codex** (CX-3 koşucu).
