# REV04 — Kategori C (ekipman ikonları) analiz notları

Yalnız analiz. `oyun-son/` değiştirilmedi, paketleyici çalıştırılmadı, commit yok.
`<KOK>` = `/tmp/claude-0/s/333146627877/scratchpad/rev04/kok` (`TABAN`, `EK_URETIM`, `KAPANIS`).
Kontak föyleri ve ara veriler: `/tmp/claude-0/s/333146627877/scratchpad/rev04/ajan_c/` (`f1…f7_*.png`, `z1.png`, `z2.png`, `ham.json`, `beyaz.json`, `oyun_esya.json`; betikler `topla.py`, `foy.py`, `beyaz.py`, `yaz.py`).

## 1. Bugünkü eşya ikon hattı (dosya:satır)

| Adım | Yer | Ne yapar |
|---|---|---|
| Kimlik şeması | `oyun-son/shared/items.js:325` `itemBase(b)` | `w:<tür>:<kademe>[:varyant]`, `a:<sınıf>:<kademe>:<yuva>[:varyant]`, `j:<tür>:<kademe>[:varyant]`, `u:<anahtar>` (eşsiz; KO zırhı `u:<set>_<sınıfharfi>_<yuva>`), `s:<anahtar>` (İlk Alım Paketi) |
| Yuvalar | `shared/items.js:9` `SLOTS`, `:185` `ARMOR_SLOTS` | `wr, wl, helm, chest, legs, gloves, boots, ear1, ear2, neck, ring1, ring2, belt`. REV04 dosya adlarındaki `helm/chest/legs/gloves/boots` oyundaki gerçek yuva adlarıyla birebir aynı |
| Tüm tabanlar | `shared/items.js:798` `allBases()` + `:132` `starterBases()`; `shared/game.js:66` `ALL_BASES` | 698 + 4 = **702** taban (silah 154+38u+3s, kalkan 13+4u+1s, zırh 220+60u, takı 162+47u) |
| Varyantlar | `shared/items-var.js:7/23/45` (`W_VAR/A_VAR/J_VAR`), `items.js:321` `variantIds` | Varyantın kendi kimliği ve kendi ikonu vardır |
| Başlangıç eşyası | `shared/state.js:114` `STARTER_GEAR` | rogue `w:dagger:0`×2, priest `w:mace:0`+`w:shield:0`, mage `w:staff:0` (W046), warrior boş |
| İlk Alım Paketi | `shared/items.js:126` `STARTER_WEAPONS`, `shared/pay.js:42` (`retired: true`) | `s:asa/hancer/kalkan/tirpan`; paket kaldırıldı, kimlikler eski kayıtlar için duruyor |
| Boyalı ikon verisi | `oyun-son/js/esya2.js` (4,63 MB; OTOMATİK) | `export default { "<taban kimliği>": "<base64 WebP>" }`, **702 anahtar = 702 taban**, 128×128 WebP (silah 213, takı 209, zırh 280) |
| Üretici | `tools/dosya/esya2_birlestir.mjs:5-9` | Girdi: `oyun-son/_tasarim/arsiv/js/esya2-{silah,taki,zirh}.js` (arşiv integration ağacından kaldırıldı; `b1ef931…` commit'inden `git archive` ile geçici ağaca alınır). Yalnız birleştirir; görsel kodlamaz |
| Yükleme | `js/item-icons.js:365` `loadNewPng()` → `import('./esya2.js')`; pakette `js/pk-oyun-866085dd55.js` içinde `import("./esya2.js?v=c22c9842f2")` | İlk ikon isteğinde tembel iner; bitince `dd-esya2` olayı pencereyi yeniden çizer |
| Çözümleme | `js/item-icons.js:357` `newPngKey`, `:358` `newPngUrl`, `:379` `itemIcon` | Sıra: tam kimlik (varyant dahil) → varyantsız kimlik (`pngKey`, `:349`) → eski `esya-png.js` `MAP` (`itemPng`, `:368`; 96 simge, veri `js/esya-png-veri.js`) → `img/items3d/<glb>.png` → SVG glif |
| HTML | `js/ui-core.js:113` `ico(it)`, `:116` `slotIco(s)` (`SLOT_BASE` `:115`) | `<span class="ico it gN"><span class="ig"><img class="gi g3d gpng">` |
| Kullanım noktaları | `ui-envanter.js`, `ui-kahraman.js`, `ui-esya.js`, `ui-town.js` (Örs/satıcılar), `ui-karaborsa.js`, `ui-party.js`, `ui-battle.js` (ganimet/sonuç), `ui-hub.js`, `ui-kalicilik.js`, `ui-yetenek.js`, `ui-ogretici.js`, `orman.js` | Hepsi `ico()/slotIco()/itemIcon()` üzerinden; ikon için başka yol yok |
| TR adlar | `js/adlar-tr.js:2` `ITEM_TR` (OTOMATİK), `:44` `STARTER_TR` | Kimliğe göre TR ad; ekipman.json `ad_tr` buradan |
| Paket kaydı | `tools/paket/durum.json:84` (`js/esya2.js`), `:865` (sürüm karması `c22c9842f2`) | `esya2.js` ayrı yayın dosyası olarak kalır; içerik değişince karma/`?v=` değişir |

**Hedef piksel:** CSS'te ikon karesi 18–52 px (`css/b3-g1.css:21` çanta bilgi başlığı 52 px, `:231/:683` pazar 44 px, `css/b3-g2.css:936` ganimet 18 px, `:1115` 26 px; çanta/Örs ızgarasında hücrenin %100'ü). dpr 2,66'da en büyük ≈138 fiziksel px. Yani bugünkü 128 px tek türev neredeyse her yere yetiyor; REV04'ün 256 px türevi yalnız 52 px başlık/karşılaştırma kartında fark eder. `esya2.js` tek boyut tutuyor; 256'yı eklemek dosyayı ~3–4 katına çıkarır (ölçülmedi, tahmin).

## 2. Kod ↔ oyun kimliği ilişkisi

- **W (silah, W001–W060):** `TABAN/0{4..7}_PARTI_C*/MANIFEST.csv` sütun `Kaynak_ID` (C1 14, C2 13, C3 12, C4 13 = 52). 5 pilot (W001, W016, W019, W044, W053) EK2'de. W041/W042/W046 için dosya YOK.
- **S (kalkan, S001–S015) ve ST01–ST04:** PARTI_B'de manifest yok; kimlik dosya adına gömülü (`S008_w_shield_6_1_…` → `w:shield:6:1`). 10 kalkan + 4 başlangıç; 5 pilot kalkan (S001, S003, S006, S009, S013) EK2'de. Çapraz dayanak: `TARIHSEL_KANIT/KORANT_REV04_GEMINI_EKIPMAN_KESIN_KAPSAM.csv`; ST için ortak rehber `:159-162`.
- **T (takı, T001–T048):** `TABAN/{08..11}_PARTI_T*/MANIFEST.csv` sütun `items_js_id` (37 `u:`, 11 `j:`). Yuva türleri (ring/ear/neck/belt) oyunla 48/48 uyumlu. Manifest adları eski adlardan; güncel TR adlar farklı (ör. T003 "Demir Kolye" → oyunda "Örs Kolyesi"); kimlik esas alındı.
- **A (zırh seti, A001–A040):** set = sınıf × kademe (`a:<sınıf>:<0..7>:*`, 8 set/sınıf) + 2 eşsiz set/sınıf (`u:chitin_*`, `u:fplate_*`; büyücüde `u:crimson_m_*`, `u:crystal_m_*`). Set önizlemesi: `TABAN/{12..15}_PARTI_D*/MANIFEST.csv` (`a:warrior:1:*` joker kimlik; 35 set) + 5 pilot (A001, A009, A019, A029, A039) EK2'de. Parçalar: `EK_URETIM/05_ZIRH_PARCALARI_200_EK5/<sınıf>/A0NN_<yuva>_<kimlik>_{256,128}.webp`; dosya adı = kimlik (`a_warrior_0_helm` → `a:warrior:0:helm`, `u_chitin_r_helm` → `u:chitin_r_helm`). 200/200 dosya `KORANT_REV04_200_ZIRH_PARCA_ENVANTERI.csv` ile set+yuva uyumlu.
- Bütünlük: kullanılan 364×(256+128) dosyanın sha256'ları `01_TUM_KAYNAK_DOSYA_SHA256.csv` içinde bulundu. Hepsi RGBA, 256×256 / 128×128, köşeler tam saydam.

## 3. Sayımlar

| Tür | Kaynak (mantıksal) | Oyun kimliği | Hüküm UYGUN / ŞÜPHELİ / UYUMSUZ |
|---|---|---|---|
| silah (C1–C4 52 + ST01–03) | 55 | 55 | 46 / 9 / 0 |
| kalkan (PARTI_B 10 + ST04) | 11 | 11 | 10 / 1 / 0 |
| takı | 48 | 48 | 45 / 3 / 0 |
| zırh parçası (EK5) | 200 | 200 | 126 / 61 / 13 |
| zırh set önizleme (D1–D4) | 35 | (35 set = 175 kimlik; yuvaya basılmaz) | 24 / 11 / 0 |
| pilot (EK2: 5 silah, 5 kalkan, 5 set önizleme) | 15 | 10 tek kimlik + 5 set | 15 / 0 / 0 |
| **Toplam** | **364** | **324 tek kimlik yeni grafik alır** | |

- Oyun tabanı 702 → yeni grafik alan 324 → **seçki dışı 378** (silah 113 `w` + 22 `u`; kalkan 2: `w:shield:6:2`, `w:shield:7:3`; takı 152 `j` + 9 `u`; zırh 60 varyant `a:…:N` + 20 `u:` PAPER/linen-wool). Tam liste `ekipman_kapsam_disi.json`.
- İstisna W041 `u:kurtcekici`, W042 `u:bozkurtcekici`, W046 `w:staff:0`: üç kökte dosya yok (`MASTER_ASSET_MANIFEST.csv:1408` "ISTISNA_KORUNDU … yeni çizim açılmadı"). Görev metnindeki "yeni grafik istisnası" ifadesini **"yeni grafik almayan istisna"** olarak okudum; yeni çizim beklentisi varsa kaynakta karşılığı yok.
- Oyunda karşılığı olmayan ekipman kaynağı: 0. KAPANIS kökünde ekipman ikonu yok.

## 4. Öncelik / çakışma kararları

1. **8 silah (24 dosya):** W018, W020, W021, W023, W024, W025, W027, W028 için `EK_URETIM/01_DUZELTMELER_EK1/g03_*` kazanır; `TABAN/05_PARTI_C2` sürümleri kullanılmaz (föy `f3_g03_karsilastirma.png`: tabanda yay kirişi/katar içi opak beyaz, düzeltilmişte temiz).
2. **Set önizleme ↔ EK5 parça:** D manifestleri `a:warrior:1:*` ile aynı beş kimliği işaret eder; yuvalara EK5 parçası girer, tam vücut görseli yalnız önizleme (bugün oyunda set önizleme kullanım noktası aramadım/bulmadım — bağlanacak yer Fable kararı).
3. **Pilot:** `TABAN/01_PILOT_80_V4` paftaları (`14_P046_P050`, `15_P056_P060`, `18_P051_P055`) kullanılmaz; EK2 bağımsız dosyaları esas.
4. PNG/WebP ikizlerinde WebP; 512 master yalnız kaynak (EK5'te 512 yok).

## 5. Görsel bulgular (föylerle bakıldı)

- **Savaşçı 50 parça = Şifacı 50 parçanın kopyası.** A001–A010 parçaları A021–A030 ile neredeyse birebir (64 px ort. mutlak fark 1,1–6,9/255); fark: şifacıdaki güneş motifi savaşçıda haç. Savaşçı set önizlemeleri (koyu deri/levha/boynuzlu) ile parçalar (keten kukuleta, krem cübbe, beyaz-altın şövalye) uyuşmuyor. Fiilen 150 özgün çizim var.
- **Haç motifi (kesin):** A001 chest, A003 helm, A004 helm, A004 chest, A006 helm, A006 chest, A010 helm (`z2.png`).
- **Sınıf/malzeme uyumsuzluğu:** A001 "Meşin Savaşçı" helm/chest/legs/gloves keten-sargı; A002 "Çırak Demir" helm/chest/legs kumaş cübbe.
- **Düzeltilmemiş opak beyaz boşluk (G03 türü):** silahlar W039 (belirgin), W003, W004, W032, W034, W035, W043, W050, W047 (yalnız ölçümle); zırh: çizme çifti arası A011–A015 boots, A031 boots; hale/iç boşluk A007, A010, A027, A030 helm, A019 helm. Ölçüm `opak_beyaz_ada_px` alanında.
- **Set önizlemelerinde beyaz zemin artığı:** A006, A012, A017, A020, A021, A022, A025, A028, A031, A033, A040.
- **Takı:** T045 beyaz gölge artığı; T020 hafif pus (düşük güven); T014 hançer/haç silüeti (düşük güven).
- **Büyücü A033–A035:** parça renkleri önizlemeyle uyuşmuyor (bir kademe kaymış gibi; kanıtlayamadım).
- ST04 ≈ S001 (ikisi de düz ahşap yuvarlak kalkan); W003 ≈ W010 (aynı çekiç).
- Görmediğim: 128 px türevleri ve 512 master'ları tek tek açmadım (128 için yalnız boyut/alfa/beyaz ada ölçümü var); föyler 256 px kaynaktan ~160–190 px'e küçültülmüş hâlidir, ince kenar saçakları bu ölçekte seçilemez.

## 6. Tuzaklar

1. `esya2.js`'in üreticisi görsel kodlamıyor, arşivdeki üç eski modülü birleştiriyor; arşiv ağaçta yok. REV04 için 324 anahtarın base64'ünü değiştirecek yeni bir adım gerekir; kalan 378 anahtar bayt bayt korunmalı (seçki dışı kuralı).
2. Varyant geri düşüşü (`item-icons.js:357`): varyant anahtarı yoksa tabana düşer. Bugün 702 anahtarın hepsi var; bir varyant anahtarını silmek o varyanta tabanın YENİ grafiğini verir (seçki dışı ihlali). Anahtar silme, yalnız değer değiştir.
3. Tersine: seçkide **varyantın kendisi** olanlar var (`w:sword2:7:1`, `w:mace2:7:1`, `w:staff:7:1`, `w:staff:6:2`, `w:shield:6:1`, `w:shield:7:1`, `w:shield:7:2`, `j:neck:4:2`, `j:neck:6:1`, `j:neck:5:2`, `j:belt:2:1`); bunlar tam kimlikle yazılmalı, tabanlarına değil.
4. `SLOT_BASE` (`ui-core.js:115`) boş yuva silüeti için `a:warrior:0:helm`, `a:warrior:4:chest`, `a:rogue:0:legs`, `a:mage:0:gloves`, `a:rogue:0:boots`, `w:shield:3` kullanıyor; bunların hepsi yeni grafik alıyor → boş yuva görünümü de değişir (`a:warrior:0:helm` şu an UYUMSUZ keten kukuleta).
5. ST01 (`s:asa`) ≠ W046 (`w:staff:0`). Yeni Büyücü `w:staff:0` ile başlar ve eski grafikte kalır; yeni Suikastçı `w:dagger:0` da seçki dışı. Yeni Şifacı `w:mace:0` (W031) + `w:shield:0` (S001 pilot) yeni grafik alır.
6. Set önizlemesinin joker kimliği (`a:warrior:1:*`) gerçek anahtar değildir; `esya2.js`'e yazılırsa hiçbir şey eşleşmez, beş yuvaya ayrı ayrı yazılırsa bağlayıcı kural çiğnenir.
7. `u:chitin_*`, `u:fplate_*`, `u:crimson_m_*`, `u:crystal_m_*` (40 kimlik) EK5'te var; `u:linen_*`, `u:wool_*` (20 kimlik) yok → eski grafik.
8. Takılar `cls: null`; manifestteki "Savasci/Suikastci…" sütunu yalnız sanat gruplamasıdır, kısıt eklenmez.
9. Teslim özeti `02_200_ZIRH_PARCA_ID.csv`'ye atıf yapıyor; dosya üç kökte yok (eşdeğeri TARIHSEL_KANIT envanteri).
10. `MASTER_ASSET_MANIFEST.csv` yolları `EK_URETIM/` öneksizdir; `dayanak` satır numaraları o dosyanın 1 tabanlı satırıdır. `KESIN_KAPSAM.csv` ve `200_ZIRH_PARCA_ENVANTERI.csv` kısaltmaları `…/78d65cef/TARIHSEL_KANIT/` altındaki dosyalardır.
