# Ses manifesti — "91 sesten 90'ı eşleşiyor" açığının çözümü (09.12.2026; ölçüm, dinleme/bağımsız kabul DEĞİL)

**Sonuç: eşleşmeyen ses dosyası YOK.** `oyun-son/audio` altında 91 dosya var; bunların **90'ı ses** (45 .ogg + 43 .m4a + 2 .mp3),
1'i ses olmayan lisans metnidir. 90 ses dosyasının 90'ı `docs/fable/ses/SES_MANIFEST.json` kaydıyla SHA-256 ve boyut olarak birebir aynıdır.

| Kalem | Değer |
|---|---|
| `audio/` altındaki dosya | 91 |
| Ses dosyası | 90 |
| Manifestle aynı SHA + boyut | 90 |
| Farklı SHA | 0 |
| Manifestte olmayan ses dosyası | 0 |
| Ses dışı dosya | `audio/v51/LICENSE-ACE-STEP-MIT.txt` (sha256 `f538ca73…e37e`, 22 satır MIT lisans metni; commit `a00c7c4`) |
| Manifestte olup ağaçta olmayan | `audio/arka-plan.{mp3,ogg}`, `audio/boss.{mp3,ogg}` (4) — `a00c7c4` ile yayından kaldırıldı (§14/§15); kodda başvuru yok |
| Korunan `intro.{mp3,ogg}`, `kizil-goz.{mp3,ogg}` | 4/4 manifestle aynı (dokunulmadı) |

Neden: önceki güncellik kaydı (`docs/fable/ses/SES_MANIFEST_GUNCELLIK_2026-12-09.json`) `audio/` altındaki bütün dosyaları "ses" diye saymıştı (91);
91. dosya lisans metnidir. Yani "90/91" bir ses uyuşmazlığı değil, sayım tanımı hatasıdır. Eski kayıt ve `SES_MANIFEST.json` değiştirilmedi.

Yapılan (kaynak sesler ve manifest değişmedi):
- Yeni denetim aracı `tools/ses/manifest_guncellik.py`: ses / ses-dışı ayrımı yapar, SHA + boyut karşılaştırır, çıkış kodu verir. Çıktı `manifest_guncellik.json` (rc=0, `sonuc: GECTI`).
- `test/ses/ses_baglanti.mjs` güncel ağaçta: hedefi olmayan eşleme 0; bağlantısız yalnız bilinen 4 `sfx_ayak_*` → `baglanti.json`.
- Tarayıcısız birim testleri: `test/birim/ses_denetim.mjs` 1053 geçti / 0 kaldı; `test/birim/v51_ses.mjs` 301 geçti / 0 kaldı → `birim_*.txt`.

Açık kalan (dürüst sınır):
- **Tam yeniden üretim yapılamaz:** `test/ses/ses_manifest.py` Neon'un yerel teslim dizinlerini (`/home/claude/korant_work/ses`, `/home/claude/korant_src/TUM/GIRDILER`;
  dört teslim ZIP'i ve LICENSE_MANIFEST çalışma kopyaları) ister; depoda/ortamda yok. Bu yüzden `SES_MANIFEST.json` (01.12.2026, `d4a1dc4`) yeniden üretilmedi;
  içindeki ölçüm (LUFS, dikiş vb.) ve teslim-ZIP bütünlüğü bölümleri o tarihli kayıttır. Dosya içerikleri SHA ile aynı olduğu için ölçüm değerleri hâlâ bu dosyalara aittir.
- Manifest 94 kayıt taşıyor; kaldırılan 4 dosyanın kaydı tarihsel olarak duruyor (manifest elle düzenlenmedi; yeniden üretim kaynak dizinleri gelince bu 4 kayıt kendiliğinden düşer).
- Tarayıcı gerektiren ses testleri (`ses_dongu.js`, `ses_grafik.js`, `v51_ses_yaratik.js`) bu görevde koşulmadı (tarayıcı entegratörde).
- Lisans/dinleme değerlendirmesi kapsam dışı; yeniden açılmadı.

## Ek (10.12.2026) — güncel manifest üretildi (ölçüm aktarımı; dinleme/bağımsız kabul DEĞİL)
"Manifest 94 kayıt taşıyor, 4'ü ağaçta yok; tam yeniden üretim yapılamıyor" açığı için yeni belirlenimci araç: `tools/ses/manifest_guncelle.py`.
Çıktı: `docs/fable/ses/SES_MANIFEST_GUNCEL.json` (üretim tarihi 2026-12-10; kaynak manifest sha256 `b0b85d40…519a`). **Eski `SES_MANIFEST.json` değiştirilmedi.**

| Kalem | Değer |
|---|---|
| `dosyalar` (ses) | 90 (45 .ogg + 43 .m4a + 2 .mp3) |
| Eski kayıtla SHA-256 + boyut eşleşen (ölçüm alanları taşınan) | 90 / 90 |
| ffprobe 6.1.1 ile yeniden ölçülen (kap, kodek, profil, örnekleme, kanal, süre, bit hızı) → eski kayıtla fark | 90 dosya, **0 fark** |
| `kaldirilan` | 4 (`audio/arka-plan.{mp3,ogg}`, `audio/boss.{mp3,ogg}`); kaldıran commit `a00c7c493d0e…` (git günlüğünden okunur); kaynak kodda başvuru 0; eski kayıtları bölümde saklı |
| `ses_disi` | 1 (`audio/v51/LICENSE-ACE-STEP-MIT.txt`, 22 satır; sha + tam metin) |
| `tools/ses/manifest_guncellik.py` yeni manifestle | rc=0, `sonuc: GECTI`, "manifestte olup ağaçta olmayan" 0 → `manifest_guncellik_guncel.json` |
| Belirlenimcilik | aynı ağaç + aynı `--tarih` ile iki koşu bayt eşit (`cmp`) |
| `test/birim/ses_denetim.mjs` / `v51_ses.mjs` | 1053 geçti, 0 kaldı / 301 geçti, 0 kaldı |

Sınırlar (dürüst): LUFS, LRA, gerçek tepe, RMS, çözülen örnek ve dikiş değerleri **yeniden ölçülmedi**; 01.12.2026 manifestinin ölçümleridir ve yalnız baytları aynı
(SHA eşit) dosyalara taşındı. Kaynak manifestin dosya dışı bölümleri (kimlikler, teslim-ZIP bütünlüğü, lisans kayıtları, ölçüm özetleri) güncel manifeste kopyalanmadı
(`tasinmayan_bolumler`); o bölümler kaldırılan 4 dosyayı hâlâ sayar ve tarihsel kayıttır. Tarayıcı gerektiren ses testleri ve dinleme bu görevde de yapılmadı.

```
python3 -I tools/ses/manifest_guncelle.py oyun-son docs/fable/ses/SES_MANIFEST.json docs/fable/ses/SES_MANIFEST_GUNCEL.json --tarih 2026-12-10
python3 -I tools/ses/manifest_guncellik.py oyun-son docs/fable/ses/SES_MANIFEST_GUNCEL.json <cikti.json>
```
