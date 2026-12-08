# Kragmir V15 Portre Eşleme ve K-3 Özgün Ork Kimliği Raporu

- **Durum:** Geliştirici doğrulaması tamamlandı (`independent_acceptance: false`)
- **Doğrulanan `portre-sancak` anahtar sayısı:** 8/8 (portre-buyucu-erkek, portre-buyucu-kadin, portre-savasci-erkek, portre-savasci-kadin, portre-sifaci-erkek, portre-sifaci-kadin, portre-suikastci-erkek, portre-suikastci-kadin)
- **Doğrulanan `portre-ocak` anahtar sayısı:** 6/8 (portre-buyucu-kadin, portre-savasci-erkek, portre-savasci-kadin, portre-sifaci-erkek, portre-suikastci-erkek, portre-suikastci-kadin)
- **Bilinçli Hariç Tutulanlar (2 adet):**
  - `portre-buyucu-erkek` (`mage_e`): `v15-portre-ocak` paketinde bilinçli olarak hariç; `oyun-son/js/ui-social.js` V15 anahtarını bulamadığında hatasız biçimde özgün `faceImg` yüzünü korur.
  - `portre-sifaci-kadin` (`priest_k`): `v15-portre-ocak` paketinde bilinçli olarak hariç; Şaman Yashka ve özgün K-3 ork kimliğine dokunulmaz, `ui-social.js` özgün `faceImg` yüzünü korur.
- **Yashka / Thrak / K-3 Bütünlük Doğrulaması (`test/icerik/yashka_kimlik.mjs`):**
  - Komut: `node --experimental-default-type=module test/icerik/yashka_kimlik.mjs oyun-son`
  - Çıktı: `{"betik": "yashka_kimlik", "denetlenen": 337, "kaldi": 0, "uyari": 2, "taranan_gomulu_gorsel": 2865, "bagli": 19, "yedek_kullanan": 7}` (sıfır hata; 2 uyarı beklenen araç-içi ara çözüm bildirimleridir).

| V15 Anahtar | Kod Adı | Paket Durumu | Karar | Açıklama |
|---|---|---|---|---|
| `portre-savasci-erkek` | `warrior_m` | `portre-ocak:portre-savasci-erkek` | **DAHIL** | V15 Kragmir portre paketinde mevcut; ui-social.js canli esler |
| `portre-savasci-kadin` | `warrior_f` | `portre-ocak:portre-savasci-kadin` | **DAHIL** | V15 Kragmir portre paketinde mevcut; ui-social.js canli esler |
| `portre-suikastci-erkek` | `rogue_m` | `portre-ocak:portre-suikastci-erkek` | **DAHIL** | V15 Kragmir portre paketinde mevcut; ui-social.js canli esler |
| `portre-suikastci-kadin` | `rogue_f` | `portre-ocak:portre-suikastci-kadin` | **DAHIL** | V15 Kragmir portre paketinde mevcut; ui-social.js canli esler |
| `portre-buyucu-kadin` | `mage_k` | `portre-ocak:portre-buyucu-kadin` | **DAHIL** | V15 Kragmir portre paketinde mevcut; ui-social.js canli esler |
| `portre-buyucu-erkek` | `mage_e` | `YOK (haric)` | **BILINCLI_HARIC_K3** | Kragmir V15 paketinde yok; ui-social.js guvenli bicimde ozgun faceImg yuzune duser (K-3 koruma) |
| `portre-sifaci-erkek` | `priest_m` | `portre-ocak:portre-sifaci-erkek` | **DAHIL** | V15 Kragmir portre paketinde mevcut; ui-social.js canli esler (Thrak/Yashka disinda genel sinif portresi) |
| `portre-sifaci-kadin` | `priest_k` | `YOK (haric)` | **BILINCLI_HARIC_K3** | Kragmir V15 paketinde yok; ui-social.js guvenli bicimde ozgun faceImg yuzune duser (K-3 ve Yashka ayrimi koruma) |
| `k3-thrak-yashka-ork` | `thrak,yashka,kar_ocak` | `js/gorsel-png.js & js/karakter-png.js` | **KORUMALI_K3** | yashka_kimlik.mjs PASS (denetlenen=337, kaldi=0, bagli=19) |
