# Korant Online V51 — B Ekibi Devam Durumu

**Son Güncelleme:** 2026-12-03 (UTC)  
**Aktif Faz:** B0 (Tamamlandı — B1 için kullanıcı izni bekleniyor)  
**Temel Oyun Commit'i:** `3a070cd` (`v51-kapanis-2026-12-02`, Motor 91 — değiştirilmedi)  
**Aktif Dal:** `team-b/integration`  
**Yürütücü:** Neon Medium (kullanıcı onaylı)

## Tamamlananlar (B0)
- 22/22 zorunlu dosya (21 ZIP + `KORANT_V51_B_EKIBI_DENETIM_PLANI_B03.md`) boyut, SHA-256 ve ZIP bütünlüğü doğrulandı.
- `EK_MANIFEST.json` (212/212), `TESLIM_MANIFEST.json` / `geri_kur.py` (4 özgün arşiv), `MANIFEST_SHA256.txt` ve `korant_v51.bundle` (`git fsck --full`) doğrulandı.
- `ffmpeg 6.1.1`, `postgresql`, Node `playwright` (Chromium `159.0.8154.6`) kuruldu ve doğrulandı.
- Değiştirilmemiş `3a070cd` üzerinde tam başlangıç regresyonu çalıştırıldı: **45/47 GEÇTİ**, **2/47 KALDI** (`v51_ses_yaratik` `sancak` ve `ocak` — `npcEn` EN dilinde susturma başarısız).
- İki halk erken oynanış rota pilotu (`880×406 @ DPR 2,66`) tamamlandı: her iki halkta savaş 1-1 zafer ve kayıt kalıcılığı çalıştı; Çanta içinde 4 düğme (`Kuşan`, `Örs'te bas`, `Parçala`, `Sat`) viewport dışına taşıyor ve 5 düğme `<44×44 px` (B1 iş listesine alındı).
- `tools/yapit/uret.mjs` yerel Yapıt derlemesi ölçüldü (`458` dosya, `128,74 MiB`, `manifest_sha256: c51920c4...`).
- R28 alt küme süre ölçümü (`LEVEL=12, N=10, OFF=100000`) = `34,49 sn` ölçüldü.
- `docs/B_TAKIP/` altında 32/108(17)/115 sürümlü takip kopyaları oluşturuldu.

## Yeniden Çalıştırma Komutları
- Başlangıç regresyonu (parça 1 + 2): `NODE_PATH=/home/antigravity/b0_tools/node_modules bash test/calistir.sh tarayici` (VM ~600 sn tavanı nedeniyle tarayıcı bölümü ayrı çalıştırılabilir).
- İki halk rota pilotu: `NODE_PATH=/home/antigravity/b0_tools/node_modules node /home/antigravity/b0_tools/b0_rota_pilot.mjs`
- Yapıt yerel derleme: `node tools/yapit/uret.mjs oyun-son /home/antigravity/b0_pilot_out/yapit_pilot`

## Açık Engeller ve Bekleyen Kullanıcı Kararları
1. **`korant-online-v51-team-b` Push Yetkisi (`HTTP 403`):** Bağlı GitHub eklentisine yazma yetkisi verilmesi gerekiyor. Yerel dallar (`main`, `team-b/integration`, `v51-kapanis-2026-12-02`) push'a hazır.
2. **Harici Ajanlar ve Canlı Yapıt Pilotu:** Codex, izole B Opus, Sonnet ve canlı Claude Artifact yükleme aracı bu VM'de bağlı değil; ayrı oturum erişimleri açıldığında doğrulanacak.
3. **3 Dakika Kısıtı:** Checkpoint'li parçalama önerisi için kullanıcı onayı bekleniyor.
4. **B1 İzni:** Geliştirme başlatılmadı; kullanıcı B1 onayı bekleniyor.
