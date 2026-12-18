# İş 9 · Dil ve erişilebilirlik (UT9) · TESLİM

- **Uygulanacağı SHA:** Unity `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9`. **Yama:** `UT9_metin_denetle.patch` (yalnız yeni dosya
  `unity/tools/metin_denetle.mjs`; salt okunur araç). Bağımlılık yok; İş 10 yamasıyla farklı dosya. **Unity ürün/metin düzeltme yaması yok**
  (kanıtlı Unity metin kusuru bulunmadı; uydurma düzeltme yapılmadı).
- **Web (15e0e4a8, DEĞİŞTİRİLMEDİ) için yalnız öneri, UYGULANMAZ:** `WEB_ONERI_EN01_yinelenen_anahtar.patch`, `WEB_ONERI_EN02_terim_birligi.patch`,
  denetim aracı `WEB_ONERI_en_sozluk_denetle.mjs` ve yardımcıları `WEB_ONERI_yinelenen_sil.py`, `WEB_ONERI_sozluk_esit.mjs`. Bu yamalar
  0d9687f6'ya değil, web deposuna (`oyun-son/js/i18n/en-ui.js`) aittir; adlarındaki `WEB_ONERI_` öneki bunun içindir.

## Unity tarafı: dil yapısı

Unity ürünü yalnız Türkçe: `Arayuz/Cekirdek/Saf/Dil.cs` yalnız sayı biçimi için `Turkce/Ingilizce`; çeviri dosyası yok. Eşya/beceri adları üretilmiş
(`DunyaMotoru.EsyaAdlari.cs` ← `esya_adlari.mjs`, `BeceriAdlari` ← `beceri_adlari.mjs`; ikisi de `--denetle` 0). Kültür: `KulturBaslatici.cs`
Invariant; Türkçe büyük/küçük harf `MetinYardimci.BuyukHarf/KucukHarf` (i→İ, ı→I); Jint içi `toLocale*Case('tr')` `YerelAyarEsdegeri.cs` ile
V8 eşdeğeri. Bu yüzden tr-TR kültür çökmesi sınıfı yok (taranan: `ToUpper()/ToLower()/Parse/StartsWith` çağrıları).

## Yeni araç `metin_denetle.mjs` (var olan `yazi_dogrula.py`'nin taramadıkları)

- Metin derlemi: 377 C# (24 gömülü JS kaynağı ayrıca JS dizgilerine ayrılır), 81 `StreamingAssets/js/shared` JS; yorum ve düzenli ifadeler hariç.
- Yazı tipleri: 6 TTF + TMP genel yedeği `KorantSembol.ttf` (49 sembol) cmap'i Node'da okunur (fontTools gerekmez). uGUI (`YerelKurulum.cs:203-204`:
  SourceSerif4-Bold, Roboto-Medium) ve TMP statik kümesi (`karakter_kumesi.txt`); her uyarıda "KorantSembol var/yok" yazılır.
- Kritik (çıkış 1): Türkçe harf (ÇçĞğİıÖöŞşÜü) bir TTF'de/kümede eksik; harf/rakam glifi eksik; mojibake (Ã· Ä· Å· â€ U+FFFD, i+U+0307, C1).
- Uyarı (çıkış 2): sembol glifi eksik (sistem yedeğine kalır); `Tus(…)` sabit düğme adında taşma adayı (üst dikdörtgen aynı dosyadaki `Alan(...)`
  zincirinden en çok 4 düzey çözülür; çözülemeyen üst tam tuval sayılır → aday listesi alt sınırdır, Play Mode'un yerine geçmez). Ayrıca
  "Çok büyük" okuma boyutu (%125, `OkumaTest`'teki düzen) için tek satır sığma: `floor(punto·1,25)` > genişliğe sığan en büyük punto ise uyarı.
- **Kapsam sınırı:** 71 sabit `Tus(…)` adı ölçülür (48'inin üstü `Alan` zincirinden çözüldü, 23'ü tam tuval varsayımı). Motorun dinamik satır/
  `etiket` metinleri ve oyuncu metni ölçülmez → Play Mode (EKRANLAR.md).

## Komutlar ve çıkış kodları

| Komut | Çıkış | Sonuç |
|---|---|---|
| `PYTHONPATH=<fontTools> python3 unity/tools/yazi_dogrula.py` (taban, var olan) | **1** | `Roboto-Medium.ttf` ve `SourceSerif4-Bold.ttf` "eksik →". Önceden var olan düşüş; sınıflandırma aşağıda (B9-1). fontTools makinede yoktu, geçici olarak scratchpad'e kuruldu; var olan betik değiştirilmedi |
| `git apply --check UT9_metin_denetle.patch` (temiz 0d9687f6) | 0 | |
| `node unity/tools/metin_denetle.mjs --json metin_denetle_taban.json` | **2** | 0 kritik, 30 uyarı (30 glif uGUI TTF'lerinde yok: 24'ü KorantSembol'de var; 6'sı hiçbir yazı tipinde yok: ∞ ≤ 🔥 🛡 U+FE0F U+FEFF, hepsi görünmez yolda — aşağıda), 0 mojibake, 0 taşma adayı; 71 sabit düğme (48 çözülmüş / 23 varsayım), %125'te küçülen yok; Türkçe harfler 6 TTF + TMP kümesinde tam |
| `node olumsuz_kontrol.mjs <worktree> <geçici>` | 0 | 4 bozuk kopyanın hepsi yakalandı (aşağıda) |
| Uygula-doğrula: iki yeni dosya silindi → `git apply --check` UT9 / UT10 → `git apply` → `cmp` yedekle aynı → yeniden koşum | 0/0, 0/0, aynı, 2 | sonuç değişmedi |
| `dotnet run --project unity/tools/MotorTest -- --okuma` | 0 | "Okuma · 12 tercih düzeni, boyut, derece … GEÇTİ" (var olan test, yalnız koşuldu) |
| `… MotorTest -- --erisim` | 0 | "Erişilebilirlik · on tercih … GEÇTİ", "Tek kanal … geçti" |
| `… MotorTest -- --uyum` | 0 | V8/ICU eşdeğerleri Node = Jint: trAscii 29.025, trKarsilastir 2.000, trSozluk 6.400, siralama 175 öğe AYNI |
| `dotnet test unity/tools/ArayuzTest` | 0 | 231/231 geçti (MetinYardimci tr-TR biçimleri dahil) |
| `node test/dil/en_kaynak.mjs oyun-son --json … --bekleyen test/dil/EN_BEKLEYEN.json` (web 15e0e4a8, salt okunur) | **3** | AÇIK: 8.545 parça, 562 bekleyen (EN_BEKLEYEN ile aynı), **0 yeni**, 0 çevrilen. Bekleyen liste silinmedi/küçültülmedi |
| `node test/icerik/en_anahtar.mjs oyun-son` (web, rapor) | 0 | en-content 2.502 anahtar / 928 bayat; en-ui 3.795 / 884 bayat (rapor; bu değişiklikle bayatlayan 0) |
| `node WEB_ONERI_en_sozluk_denetle.mjs <web>/oyun-son` | **1** | 0 yer tutucu farkı, 0 çoğul hatası, 0 HTML etiketi farkı, 0 boş değer, 0 mojibake; **44 yinelenen anahtar** (EN_UI; satır içi çiftler dahil, karakter tarayıcı); 77 rapor |
| aynı, EN01 / EN01+EN02 uygulanmış kopyada | 2 / 2 | 0 hata; 77 / 73 rapor (`WEB_ONERI_once_sonra.log`) |
| `en_kaynak.mjs --bekleyen` ve `en_anahtar.mjs`, taban / EN01 / EN01+EN02 kopyaları | 3 / 3 / 3 ; 0 / 0 / 0 | bekleyen 562, yeni 0, çevrilen 0 üçünde de; bayat 928/884 değişmedi (öneriler bekleyen listeye dokunmaz) |
| `node WEB_ONERI_olumsuz_kontrol.mjs` (EN01 kopyasında 5 bozulma) | 0 | {0} düşürme, 3. çoğul parçası, fazladan etiket, boş değer, aynı satırda yinelenen anahtar → her biri çıkış 1 |
| `node WEB_ONERI_sozluk_esit.mjs a/en-ui.js b/en-ui.js` (EN01 önce/sonra) | 0 | EN_UI 3.795, EN_EXTRA 1.575, EN_CTX 31, EN_CODES 30: **anahtar sırası dahil birebir** (davranış değişmez) |
| `git -C <web> apply --check WEB_ONERI_EN01…` / `…EN02…` | 0 / 0 | ikisi birlikte de uygulanır (`patch --dry-run`) |

## Olumsuz kontrol (bozuk kopya unity kökü; gerçek dosyalara bağ)

| Bozulma | Çıkış | Yakalayan |
|---|---|---|
| T1 `karakter_kumesi.txt`'den `ğ` silindi | 1 | `KRİTİK karakter_kumesi.txt Türkçe harf eksik: ğ` |
| T2 `YerelGiris.Akis.cs` "Savaşa gir" → "SavaÅŸa gir" | 1 | `KRİTİK Mojibake …YerelGiris.Akis.cs:60 UTF-8→Latin-1 (Å·)` |
| T3 düğme adında Kiril harf | 1 | `KRİTİK Glif Ж U+0416: uGUI eksik [Roboto-Medium, SourceSerif4-Bold] …` |
| T4 uzun düğme adı | 2 | `UYARI Taşma adayı "Evet, öğreticiyi şimdi atla …" … tek satır için 13 punto` |

## Bulgular

- **B9-1 (düşük, Play Mode'da doğrula):** `→` (U+2192) Roboto-Medium/SourceSerif4-Bold'da yok (`yazi_dogrula.py` bu yüzden 1). Çoğu geçiş zaten
  temizleniyor: `DunyaMotoru.Rapor.cs:58` (→ ›), `DunyaMotoru.Diyar.cs:150` ("Kapı → Zindanlar" → "Zindanlar"); `TemaVarligi.cs:243`,
  `KesitYonetici.cs:322`, `V8Siralama.cs:16` oyuncuya görünmez/kesit. **Temizlenmeyen tek görünür yol:** `shared/metaops.js:203`
  "Uzmanlık yolları açıldı. Karakter → Yetenek’ten yolunu seç." → `DunyaMotoru.Topluluk.cs:332-333` `bildirimListesi` → uGUI Text. TTF içe aktarma
  ayarı depoda yok (`.meta` izlenmiyor), Unity varsayılanı dinamik yazı tipinde işletim sistemi yedeğidir; ok büyük olasılıkla farklı yazı tipinde
  çizilir. Bu bir VARSAYIMDIR (Editör yok, doğrulanmadı). Kare/boşluk görülmedikçe kusur sayılmadı, yama bırakılmadı. Play Mode: EKRANLAR.md satır 18.
- **TMP sembolleri:** STATUS simgeleri (`shared/content.js:135-161`: ⬆ ✦ ♥ ◈ ⚑ ⬇ ⛓ ◎ ☠ 🔥 ☣ ✶ ❄ …) kümede var ama 6 TTF'de yok; Unity C# bunları
  göstermiyor (`STATUS[…].icon` başvurusu yok; HUD durum simgesi sprite: `BasUstuGostergesi.cs:56` `Ayarlar.DurumIkonu`; `SavasArayuzu.cs:280-287`
  tür simgesini atar). Çoğu sembol `KorantSembol.ttf`'de var; 🔥 ve 🛡 yok (BMP dışı, kümede de yok) ama görünür yolda kullanılmıyor. `OlayOynatici.cs:346` "Sıra ▲/▼" eski kesit sahnesi
  (`UiYardimci.Font`). Hiçbir yazı tipinde olmayan 6 karakterin yeri: `∞` yalnız `double.IsInfinity` dalında (`MetinYardimci.cs:178-181`, Jint eşdeğeri
  `YerelAyarEsdegeri.cs:104`; oyun değerleri sonlu), `≤` yalnız `[Tooltip]` (Editör denetçisi: `AnimasyonKaydi.cs:19`, `KarakterTanimi.cs:18`),
  U+FE0F yalnız simge ATMA koşulunda (`SavasArayuzu.cs:286` `TurSimgesiniAt`), U+FEFF JSON BOM ayıklama (`JsonCozucu.cs:164`, `Json.cs:30`,
  `SavasJson.cs:60`, `AkisYukleyici.cs:34`). Oyuncuya görünen yol yok → kusur değil.
- **Türkçe glif, mojibake, hatalı düğme adı:** yok. 71 sabit düğme adı (ör. "Savaşa gir", "Evet, atla", "Koleksiyon ödülleri") hesaplanan
  çözünürlükte tek satıra sığıyor; %125 okuma boyutunda da küçülen yok. "Profil N"/"Şehir yolu N" nesne adıdır, etiket sonradan yazılır (`YerelGiris.Portre.cs:47-50`, `Sehir.cs:67-69`).
- **Web EN (öneri):**
  - EN01: `en-ui.js` EN_UI'de 44 yinelenen anahtar çifti (25 satır başında + 19 aynı satırda). 12'sinin değerleri farklı ve **sonraki kazanıyor**
    (JS nesne değişmezi): ör. 140 `'Tepegöz': 'Cyclops'` ↔ 1312 `'Tepegöz'`; 2051 `'Onayla': 'Approve'` ↔ 3376 `'Confirm'`; 1665
    `'Prenses Lira': 'Commander Ilgin'` ↔ 3430 `'Princess Lira'`; 218 "Şan" ↔ 3419 "Glory". Öneri: konumu ilk kayıtta, değeri sonraki (etkin)
    değerle bırak, sonrakileri sil → çalışma zamanı birebir aynı. "Commander Ilgin" ölü değeri Fable'a soru olarak iletilmeli.
  - EN02 (EN çıktısını değiştirir): terim birliği — "Yemin Pazarı" → "Oath Market" (3 değer; sözlükte 26 kez Oath Market), "{0} Şan to Corporal" →
    "{0} Glory to Corporal" (etkin rütbe metni Glory). Yer tutucular korunur.
  - Rapor (uygulanmadı): `akçe` küçük harfle EN'de (korunan ad "Akçe" büyük); "Vahran Sınırı" çevrilmemiş (en-content); bekleyen 562 parça açık.

## Mevcut kapsam (yeniden yapılmadı; yalnız koşuldu/okundu)

| Yol | Test | Sonuç |
|---|---|---|
| `unity/tools/yazi_dogrula.py` | TTF glif kapsamı (var olan) | 1 — yalnız `→` (B9-1) |
| `unity/tools/esya_adlari.mjs --denetle`, `beceri_adlari.mjs --denetle` | Türkçe eşya/beceri adları güncel | 0 / 0 (702 eşya, 606 çeviri, 44 set; 169 beceri) |
| `unity/tools/MotorTest/OkumaTest.cs` (`--okuma`) | okuma boyutu/derece/güçlendirme tercihleri | 0, GEÇTİ |
| `unity/tools/MotorTest/ErisimTest.cs` (`--erisim`) | erişilebilirlik tercihleri, tek kanal | 0, GEÇTİ |
| `unity/tools/MotorTest/Program.cs:528` (`--uyum`, `uyum_sina.js`) | Türkçe karşılaştırma/büyük-küçük harf Node = Jint | 0, AYNI |
| `unity/tools/ArayuzTest` (`Assets/Tests/Arayuz/*`) | MetinYardimci tr-TR biçimleri, yerleşim | 0, 231/231 |
| web `test/dil/en_kaynak.mjs --bekleyen` | EN çevrilmemiş parça | 3 AÇIK (562 bekleyen, 0 yeni) |
| web `test/icerik/en_anahtar.mjs` | bayat anahtar (rapor) | 0 |

## Açık Play Mode adımları (Unity Editör yok; hiçbiri "geçti" sayılmadı)

1. EKRANLAR.md (İş 10 dizini) her satırında İş 9 kontrolü: Türkçe harfler kare/boşluk olmadan, düğme adları kesiksiz; Ayarlar → okuma boyutu
   **Çok büyük** ile aynı ekranlar.
2. B9-1: S2 durumunda uzmanlık yolu açılınca Bildirimler satırında "Karakter → Yetenek’ten" okunun kare/boşluk olmadan çizildiği.
3. Oyuncu metni (sohbet/posta) ğ ş İ ı ile: dinamik atlas yedeği.

## Tarayıcıdaki gerçek görüntü (web, 667×375)

BITTI koşulu 23:14 UTC'de sağlandı; tarayıcı ancak bundan sonra koştu. Sunucu: web deposunda
`DD_YEREL=1 PORT=8899 DD_BOTS=0 DD_FILE=<scratchpad>/dunya.json nice -n 19 node sunucu/sunucu.mjs` (PID 17946, yalnız kendi sürecim, iş bitince
durduruldu). Web deposu `git status --short --ignored` önce/sonra **aynı** (veri dosyası scratchpad'e yazıldı).
`tarayici_dil.js` (Playwright Chromium, 667×375, `dd_lang`): yeni karakter → öğretici atlandı → `#hud` görünür doğrulandı → başkent, `ACT.karakter`,
`ACT.settings`; taşan/kesilen metin (overflow gizli ya da ellipsis ve scrollWidth > clientWidth) ve U+FFFD/mojibake sayımı.

| Dil | hud / lang | Başkent taşan / bozuk | Karakter taşan / bozuk | Ayarlar taşan / bozuk | En küçük yazı | JS hatası | Çıkış |
|---|---|---|---|---|---|---|---|
| TR | true / tr | 0 / 0 | 0 / 0 | 0 / 0 | 11 px | 0 | 0 |
| EN | true / en | 0 / 0 | 0 / 0 | 0 / 0 | 11 px | 0 | 0 |

Ekran görüntüleri (6): `web_{tr,en}_667_{baskent,karakter,settings}.jpg`; ham sonuç `web_{tr,en}_667.json`. Gözle: TR "Eşya Çantası", "Zırh",
"Takı", "Boşta", "Dilşen" glifleri tam; EN ayarlar sekmeleri ve düğme adları kesiksiz. Kapsam yalnız bu 3 ekran; diğer ekranlar ölçülmedi.

## Fable yeniden doğrulaması (temiz kopya `0d9687f6`, 18.12.2026 23:2x UTC)
`git apply --check`/`git apply` UT9 ve UT10: 0/0, 0/0 (yalnız iki yeni dosya). `node unity/tools/metin_denetle.mjs --json …` çıkış **2**;
JSON yalnız `ozet.unity` yolunda farklı (çalışma dizini), bulgular birebir aynı. `SHA256SUMS` doğrulandı (çıkış 0).
