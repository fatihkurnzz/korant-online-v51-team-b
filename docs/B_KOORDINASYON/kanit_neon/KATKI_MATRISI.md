# Katkı Matrisi (K3 — Bağımsız Denetim İzlenebilirliği)

> **K3 Kuralı:** Dört P8 denetçisi (`GPT`, `Neon`, `Opus`, `Grok`) korunur. Neon'un ve Neon tarafından çalıştırılan bütün alt ajanların çalışmaları **Neon katkısı** sayılır. Hiçbir geliştirici/entegratör/alt ajan kendi katkısına veya yönetiminde üretilen değişikliğe bağımsız B3 veya P8 kabulü veremez (`independent_acceptance = false`).

| Aktör / Alt Ajan | Faz | Bileşen / Dosya Kapsamı | Commit | Etkilenen Kanıt | Katkı Türü | Bağımsız Kabul |
|---|---|---|---|---|---|---|
| Neon (Ana Entegratör) | Faz 0 | Devir etkinleştirme, K1–K4 & Orchestrator kayıtları, ortam kurulumu (`docs/B_KOORDINASYON/kanit_neon/*`) | Faz 0 commit (güncellenecek) | `00_manifest_dogrulama.txt`, `00_ortam_dogrulama.txt`, `ORTAM_KANIT_00.md` | Doğrudan | `false` |

## Alt Ajan Koşu Günlüğü (Tümü Neon Katkısı Sayılır)
- Henüz alt ajan çalıştırılmadı.
