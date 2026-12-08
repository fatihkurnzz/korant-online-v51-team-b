# Kaldığım Yer — Neon/Antigravity Nihai Geliştirme ve Entegrasyon Kaydı

- **Son doğrulanmış ürün tabanı SHA:** `44a0c7a2864f5ff6cbcc130ce9edace9c77abe32` (`team-b/batu-devam`)
- **Doğrulanmış başlangıç pinleri (`git fetch` sonrası):**
  - Ürün (`origin/team-b/batu-devam`): `44a0c7a2864f5ff6cbcc130ce9edace9c77abe32`
  - Yönetim (`origin/team-b/integration`): `ad3f9d38763ba79ad2247c7a6258ea97f4d893be`
  - Opus (`origin/claude/opus-55-developer-prep-5qkdws`): `b2d087617ea76a51383a49e160f6f19dd9bdeff7` (`T1 in_progress`)
  - GPT (`origin/team-b/gpt-koz-rev04`): `f318e7e1593d8f2fc0460932d98b6efbfc23beaa` (hazır kaynak)
- **Yetki Dayanağı:** 08.12.2026 tarihli kullanıcı devir mesajı ile K1–K4 etkinleştirildi; Fable ve Batu'nun ürün geliştirme yetkileri kapatıldı; Neon `team-b/batu-devam` dalında tek yetkili ana geliştirici ve entegratör olarak atandı. `GOREV_TAKIP.json` içinde `activated: true`, `p8_ready: false`.
- **Manifest Doğrulaması:** `KORANT_V51_NEON_ANTIGRAVITY_NIHAI_DEVIR.zip` → `SHA256SUMS.txt` 12/12 `OK` (`/home/antigravity/korant-kanit/00_manifest_dogrulama.txt`).
- **Ortam & Araç Kurulumu:** `PostgreSQL 16.16`, `FFmpeg 6.1.1`, `Node v22.23.5`, `Python 3.12.16`, `playwright@1.65.2`, `esbuild@0.28.2`, `acorn@8.19.0`, `acorn-walk@8.3.5`, `postcss@8.5.34`, `Chromium 159.0.8154.6` kuruldu ve doğrulandı (`env-setup.sh` 2/2 `RC=0`). `shallow: false` (arşiv commit `b1ef931c` ve tree `17629e66` erişilebilir).
- **Taban Statik Kontroller (`44a0c7a`):** `paket_taze.mjs` PASS (`kaynak_karmasi: f17df03bef81d9ad`), `dosya_siniri.mjs` PASS (`501/511`).
- **Son Push Makbuzu:** Henüz Faz 0 kapanış commit'i push edilecek.
- **Kaldığı Checkpoint:** Faz 0 tamamlanmak üzere (Ortam kurulumu, skill ve devir kayıtları yazıldı).
- **Sonraki Adım:** Faz 1 (Madde 1–20: P35 özgün 1536×864 referansını geri kur, Kristal Nöbeti E/K, Yetenekler Ağaç E/K, Kragmir 4 ganimet zafer düğmesi, Onaylı Diyar Haritası, 412×915 ve B3 takip/A/V/kapanış/varlık doğrulamaları).
- **Bağımlı Dış Engeller:**
  - Opus R28/R29 T1 (`b2d08761`) `in_progress` (Madde 41–53 dış teslim bekleniyor).
  - Claude Artifact canlı yayın erişimi VM'de yok (K1 gereği yalnız yayın/erişim `BLOCKED`, doğrulanmış paket üretilecek).

## Bağlayıcı Orchestrator Kuralları (Tüm Oturum ve Devam Oturumlarında Geçerli)
1. Aynı anda en fazla **2 alt ajan** çalıştır.
2. Paralel çalışan alt ajanlar yalnızca **salt okunur araştırma, kaynak taraması ve log analizi** yapabilir.
3. Kod yazma, dosya değiştirme, `paketle.mjs`, `git commit`/`push`, PostgreSQL ve Chromium/Playwright koşuları **kesinlikle seri, aynı anda tek işlem** olarak yürütülmelidir.
4. **B4 performans ölçümleri boş VM'de, sıfır arka plan işçisi ve sıfır paralel alt ajanla** gerçekleştirilmelidir.
5. K3 gereği bütün alt ajanların çalışmaları Neon katkısı sayılır ve katkı matrisine kaydedilir. Hiçbir alt ajan bağımsız B3 veya P8 kabulü veremez.
6. Bu kurallar tüm çalışma boyunca ve oturum kesintilerinden sonraki devam oturumlarında geçerlidir.
