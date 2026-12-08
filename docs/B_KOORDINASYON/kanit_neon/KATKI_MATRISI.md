# Katkı Matrisi (K3 — Bağımsız Denetim İzlenebilirliği)

> **K3 Kuralı:** Dört P8 denetçisi (`GPT`, `Neon`, `Opus`, `Grok`) korunur. Neon'un ve Neon tarafından çalıştırılan bütün alt ajanların çalışmaları **Neon katkısı** sayılır. Hiçbir geliştirici/entegratör/alt ajan kendi katkısına veya yönetiminde üretilen değişikliğe bağımsız B3 veya P8 kabulü veremez (`independent_acceptance = false`).

| Aktör / Alt Ajan | Faz | Bileşen / Dosya Kapsamı | Commit / Dal | Etkilenen Kanıt | Katkı Türü | Bağımsız Kabul |
|---|---|---|---|---|---|---|
| Neon (Ana Entegratör) | Faz 0 | Devir etkinleştirme, K1–K4 & Orchestrator kayıtları, ortam kurulumu (`docs/B_KOORDINASYON/kanit_neon/*`) | `40a059d4367711a120ff1e65d1b50568ce6f8de9` | `00_manifest_dogrulama.txt`, `00_ortam_dogrulama.txt`, `ORTAM_KANIT_00.md` | Doğrudan | `false` |
| Neon (Ana Entegratör) | Faz 1 | B3 Görsel/Ses/Animasyon/Savaş-O/İzlenebilirlik/Kragmir Portre + Tur 17 & 44px düzeltmeleri (`oyun-son/css/b3-g2.css`, `oyun-son/kaynak.html`, `oyun-son/sahneler/diyar_haritasi.webp`, `oyun-son/js/ui-dunya.js`, `oyun-son/js/ui-yetenek.js`, `docs/B_KOORDINASYON/kanit_neon/b3/*`) | `team-b/batu-devam` (Faz 1) | `115_SES_ANIM_RAPOR.csv`, `P35_17_DOGRU_DURUM_RAPOR.csv`, `OPUS_21_YENIDEN_CEKIM_RAPOR.csv`, `VARLIK_IZLENEBILIRLIK_86_48_23_67_10_8_10.{csv,json}`, `KRAGMIR_PORTRE_ESLEME.{csv,md}`, `SAVAS_O_KURTADAM_KADRAJ_RAPOR.md`, `32_KAPANIS_RAPOR.csv`, `108_EKRAN_GELISTIRICI_MATRIS.csv`, `tur17_gelistirici_ozet.json` | Doğrudan | `false` |

## Alt Ajan Koşu Günlüğü (Tümü Neon Katkısı Sayılır)
- `ce7e582b2ee21ec8b95dd1c7ef304233` (`research` / B3 Traceability Researcher — Faz 1 salt okunur CSV, 11–20 boşluk, O-2/5/6/7/8/10, Kurtadam, Kragmir portre taraması; sahip: Neon, bağımsız kabul: `false`)
- `b53e8881141bb7467f22d94242b2e708` (`research` / B3 UI CSS Researcher — Faz 1 salt okunur Kristal Nöbeti, Yetenekler Ağacı, Zafer 4-loot, Diyar Haritası etki analizi; sahip: Neon, bağımsız kabul: `false`)
