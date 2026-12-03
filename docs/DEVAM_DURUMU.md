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
- GitHub kaynak aktarımı (`fatihkurnzz/korant-online-v51-team-b`, herkese açık, 36 aktarım dalı + test dalı, 205+ commit) ve eksik `v51-kapanis-2026-12-02` etiketi (`3a070cd4a05a554b57648dc18035d46169951b74`) tamamlandı.
- Neon (`v51-kapanis-2026-12-02` etiketi + `team-b/integration`) ve Codex (`team-b/codex-connection-test`, commit `4e419be3cd5e3f49f8ab28472963936d85e3cd82`) GitHub yazma erişimleri fiilen doğrulandı.
- Ekip rolleri netleştirildi: Opus (Claude Code üzerinden hazır), Sonnet (Opus alt ajanı), Gemini (bağımsız varlık üreticisi), Dot ve GPT-6.2 (koordinasyon ve denetim).
- **3 dakika test süresi kısıtı kullanıcı onayıyla kaldırıldı** (`docs/B_SURE_KISITI_KALICI_KARAR.md`; Neon, Codex, Opus ve Sonnet için geçerli; R28/R29, 54 seviye, 200 bağımsız tohum, 45 aktör hamlesi sınırı aynen korunur).
- Tüm test koşucularından (`test/calistir.sh`, `test/css/dosya.sh`, `test/ses/yeniden_uret.sh`, `test/bekci.mjs`) yapay duvar saati ve sabit CPU süresi sınırları (`--cpu 0 --tavan 0`) kaldırıldı; gerçek kilitlenme bekçisi (`--durgun`) gerçek çalışma testleriyle (`ors_real rc=0`, `stall_test ASKI rc=124`) doğrulandı.
- B0 başlangıç regresyonu (`45/47 GEÇTİ`, `2/47 KALDI`) ham kayıtlarla doğrulandı (`docs/B0_REGRESYON_HAM_KANIT.md` ve `docs/B0_REGRESYON_HAM_KAYITLAR/`).
- `docs/B_TAKIP/32_KAPANIS_TAKIP.csv` dosyasındaki `32/32` eksik `kaynak_id`, `baslik` ve `kanit_yolu` alanları özgün `03_GOREV_TAKIP.json` kaynağından tamamlandı.

## Yeniden Çalıştırma Komutları
- Başlangıç regresyonu (parça 1 + 2): `NODE_PATH=/home/antigravity/b0_tools/node_modules bash test/calistir.sh tarayici` (VM ~600 sn tavanı nedeniyle tarayıcı bölümü ayrı çalıştırılabilir).
- İki halk rota pilotu: `NODE_PATH=/home/antigravity/b0_tools/node_modules node /home/antigravity/b0_tools/b0_rota_pilot.mjs`
- Yapıt yerel derleme: `node tools/yapit/uret.mjs oyun-son /home/antigravity/b0_pilot_out/yapit_pilot`

## Kalan Açık Engeller ve Bekleyen Kullanıcı Kararları
1. **Canlı Yapıt Pilotu ve Telefondan İndirme Kalıcılık Testi (AÇIK):** Yerel derleme ölçüldü ancak canlı Claude Artifact yayın sınırları (`511/255` dosya, `256 MB/16 MB`) ve Android/telefon indirme-kalıcılık testi henüz yapılmadı.
2. **Süre Sınırı Nedeniyle Geçmişte Eksik Kalan Uzun Testler (AÇIK — B1/B2/B4 Kapsamında Kayıt Noktalı Koşulacak):** Tam 54 seviye × 200 tohum R28/R29 koşuları, Yavaş 4G / 4× CPU performans medyanları ve 108/108 P35 ekran doğrulaması.
3. **B1 İzni (AÇIK):** Oyun kaynakları değiştirilmedi, `main` dalına dokunulmadı; B1 geliştirme izni ayrıca verilecektir.


