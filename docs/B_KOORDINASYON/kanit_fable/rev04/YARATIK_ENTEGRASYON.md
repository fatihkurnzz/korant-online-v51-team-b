# REV04 — Yaratık sprite entegrasyonu (kod + canlı doğrulama)

Tarih: 12.12.2026 · Ortam: `kaynak.html` (paketsiz), Chromium/SwiftShader, dpr 1 · Commit/push yapılmadı.
Bu kayıt geliştirici doğrulamasıdır; bağımsız kabul değildir. Ölçülmeyen her şey aşağıda "görülmedi" diye yazılıdır.

## 1. Değişen dosyalar

| Dosya | Ne |
|---|---|
| `tools/rev04/kanon_yaratik.py` (yeni) | `esleme/yaratik.json` + `vfx.json` → `kanon/yaratik.json` (292 satır), `kanon/vfx.json` (20), `oyun-son/js/yaratik-olcu.js` |
| `tools/rev04/esleme/yaratik_portre_elle.json` (yeni) | 56 kimlik için gözle seçilmiş baş kırpımı |
| `tools/rev04/paketle.py` | isteğe bağlı `beyaz_temizle`, `yontem`, türev önbelleği (`REV04_ONBELLEK`) |
| `oyun-son/js/yaratik-olcu.js` (yeni, ÜRETİLMİŞ) | kimlik başına `[ölçek, taban, yön, görünür boy, gölgeX, ayak eni, gölge koyuluğu]` |
| `oyun-son/js/yaratik2d.js` | `r4Mob`, `r4Olcu`; `mobResim` REV04 sprite/portre yolu |
| `oyun-son/js/savas-birim2d.js` | REV04 tek duruş + kod devinimi, kimlik başına çevirme/ölçek/taban, faz aurası, öfke katmanı, haberci halkası |
| `oyun-son/js/combat.js` | yalnız çizim/önyükleme/VFX: `savasR4Hazirla`, `vfxR4*`, savaş başına tek karar (R4S) |
| `oyun-son/js/ui-nobet.js` | savaş öncesi `savasR4Hazirla` beklemesi |
| `oyun-son/css/p26-savas.css` | `.r4vfx*` sınıfları |
| `oyun-son/img/r4/yaratik1..4.bin`, `vfx.bin` (yeni) | paketler |
| `oyun-son/js/rev04-dizin.js`, `tools/rev04/manifest.json` | `paketle.py` yeniden üretti |

`shared/` değişmedi. `tools/paket/paketle.mjs` çalıştırılmadı; `index.html`/`pk-*` değişmedi.
Yayına eklenen dosya: 5 `.bin` + `js/yaratik-olcu.js` (toplam 6; paketlenmiş yayında `yaratik-olcu.js` büyük olasılıkla demete girer — dosya sınırı hesabı entegratörde).

## 2. Paketler (`paketle.py --denetle` → `{"hata": []}`)

| Paket | Boyut (bayt) | Parça |
|---|---|---|
| yaratik1 | 1.693.112 | 66 |
| yaratik2 | 1.570.524 | 56 |
| yaratik3 | 2.068.598 | 76 |
| yaratik4 | 2.770.154 | 94 |
| vfx | 1.111.586 | 20 |

Hepsi 3 MB altında. Mob 384 px, boss 512 px, kalite 88; portre 128 px kalite 86. Paketler bölge bölge tembel iner (2-3'e girince `yaratik2` indi).
Tam üretim önbelleksiz ~9–10 dk, önbellekli < 1 sn.

## 3. Ne görüldü, nasıl

- **146/146 kimlik** gerçek savaş sahnesinde çizdirildi (`galeri.js`: 55 savaş; boss tek, mob 4'lü grup; sancak 880×406). JS hata 0, geri alma yok. İnceleme 600 px'e küçültülmüş 7 föyde gözle yapıldı: hepsi yere oturuyor ve partiye dönük. **Sınır:** 4'lü gruplarda arka sıradakiler kısmen örtülü, boss kareleri uzak giriş kamerasında; ince kenar ayrıntısı bu ölçekte doğrulanmadı. Yani "146 çizildi ve kaba yerleşimi görüldü"; "146'sı tek tek yakından onaylandı" DEĞİL.
- **Gerçek aşama savaşları** (VS → savaş → sonuç), JS hata 0:
  - sancak 880×406: 1-1, 1-5, 2-3, 3-4 (çok düşmanlı 3 dalga), 4-20 (Mareşal Marven), 4-25 (Adsız)
  - ocak 667×375: 1-10, 2-15 (Kertenkele Yüzbaşı), 3-25 (Mantikor), 4-8
  - 3., 4. bölge ve boss aşamaları Sv60 dev karakterle YENİLGİ ile bitti; bu yüzden gerçek aşamada boss evre geçişi GÖRÜLMEDİ.
- **Boss fazı:** özel kurulu gerçek motor savaşında Lav Yürek (3 evre) EVRE II ve III'e ulaştı: ton kayması, yer aurası (`boss_phase2_aura`), haberci halkası (`boss_telegraph_ring`) görüldü (çekim 08). Öfke katmanı (`16_boss_enrage_aura`) ÖFKE ×18'de yalnız hafif bir parlama olarak seçiliyor; net değil.
- **1v1** (1-1 ilk dalgalar ve Lav Yürek) ve **çok düşmanlı dalga** (3-4, 4-8, galeri) görüldü.
- Arayüz: VS ekranı ve düşman çerçevesi yeni sprite/portreyle görüldü; 146 portre föyü gözden geçirildi (cave_leech ve lamia kırpımı hafif kusurlu). Ansiklopedi ekranı ayrıca açılıp ÇEKİLMEDİ.

## 4. Dönüşüm tablosu

- Düşman tarafında çevrilen (doğal sağa bakan) kimlik: **40**. Cephe/belirsiz olanlar çevrilmez; ortak `scaleX(-1)` yok. Atılma yönü (`ileri`) aynalamadan bağımsız.
- Ölçek `onerilen_olcek` ile bugünkü görünür boyu korur; `?r4_yaratik=0` yan yana karşılaştırmasında boy/zemin tutarlı.
- Gölge ayak bandının altında (kayma ±0,12 genişlikle sınırlı: ayak ölçümü 78 kimlikte tek ayağı yakaladığından ham değer kullanılmadı); süzülen 17 türde soluk.

## 5. Boss fazları

Kod listeye değil motor verisine bakar: yalnız `unit.phases?.length` olan bosslarda faz görünümü çalışır (görev tanımındaki 23 boss); eşik/hasar/süre okunur, değiştirilmez. Fazı olmayan bossa görünüm eklenmedi. `enrage` ayrı katman.
Davranış farkı: Tepegöz ve Kristal Muhafızı'nda eski "canı yarıya inince 2. çizim" REV04 açıkken yok (tek duruş); REV04 kapalıyken eski hâliyle sürer.
Küçük kusur: aura canlı motor durumunu okuduğu için ekrandaki "EVRE" yazısından birkaç kare önce belirebilir.

## 6. VFX (20/20 bağlandı; hepsi canlı görülmedi)

| VFX | Olay |
|---|---|
| 01_steel_slash | kahramanın keskin silah vuruşu |
| 02 / 03 / 04 | yalnız hançer / ağır topuz vuruşu / yay |
| 05, 06, 07, 12 | ateş, buz, şimşek, karanlık isabeti (05 ayrıca yanık tiki) |
| 08 | zehir tiki |
| 09_holy_heal_pillar | şifa, diriliş |
| 10_arcane_shield_dome | tam emilim (kalkan) |
| 11 | kritik |
| 13 | ateşli yer vuruşu (meteor/stomp) |
| 14_earth_shockwave | efsun isabeti, patlama (det), güç sökme |
| 15 | güçlendirme, zafer |
| 16_boss_enrage_aura | öfke katmanı |
| boss_phase2_aura / boss_telegraph_ring | faz aurası / haberci |
| guard_ward_ring | koruma/siper |
| hit_recoil_flash | diğer isabetler |

Canlı görülenler: 01, 05, 11, hit_recoil_flash, boss_phase2_aura, boss_telegraph_ring. Diğerleri bağlı ama çekimde tek tek doğrulanmadı. Paket yoksa eski fx/vfx26 yolu çalışır. Bağlanmayan olay: `tm`.

## 7. Mekanik eşlik (aynı kurulum + tohum 5, REV04 açık ↔ `?r4_yaratik=0`)

| Savaş | Açık | Kapalı |
|---|---|---|
| Tepegöz (Sv10) | yenilgi, 56 eylem, özet 785:1300837029 | aynı |
| 4+3 karışık dalga (Sv20) | yenilgi, 29 eylem, 407:1796820948 | aynı |
| 3 mob + Karadun (Sv30) | yenilgi, 27 eylem, 379:993514134 | aynı |

Özet = `onDone` eylem dizisinin uzunluğu + karması ve kazanan. Son can değerleri ayrıca karşılaştırılmadı (belirlenimci motorda aynı eylem dizisi aynı sonucu verir varsayımıyla). Üçü de yenilgi; zaferle biten eşlik çifti koşulmadı.
`node test/birim/v51_yaratik.mjs`: 420 geçti, 0 kaldı.

## 8. Geri alma ve bozuk paket

- `?r4_yaratik=0`: galeri (ilk 6 grup) + 3 eşlik savaşı eski çizimle, hata 0.
- `?r4=0`: 1-3 ve 3-4 eski çizimle, hata 0 (çekim 09).
- Bozuk paket (ayrı kopya, 8802 portu, `yaratik1.bin` içinde 1 bayt): `yaratik1: sha256` → REV04 tümüyle geri alındı, 1-3 ve 2-3 eski çizimle ZAFER; konsolda yalnız beklenen `[REV04] rollback` satırı. Karışık görünüm yok.
- İnmemiş paket: savaş başına tek karar (hepsi REV04 ya da hepsi eski); önyükleme en çok 6 sn bekler. Yavaş ağ benzetimi YAPILMADI.

## 9. Gerçek sanat sapmaları (teslim edildiği gibi)

nightmare, dark_mare, shade_mare, Mareşal Marven (erlik), Adsız (bozdag); üslup olarak ayrıca falcon, hornet, worm, cave_leech. Karadun savaşta taban `M145_karaduman_768px.webp`.

## 10. Kalan kusurlar / görülmeyenler

- Açık (kapalı olmayan) beyaz artıklar temizlenmedi: manticore kuyruk dumanı, troll_shaman meşale dumanı, dire_wolf sisi, blue_dragon parıltısı. Kapalı beyaz adacıklar 89 kimlikte temizlendi (hepsi işaretli föyde, 8'i tam çözünürlükte gözle doğrulandı).
- Akreplerde yarı saydam bacak; cave_leech/lamia portre kırpımı.
- Öfke katmanı zayıf.
- Öğretici "Kül Kurdu" özel paketi eski çizimde kalır (bilerek).
- Görülmedi: nöbet/zindan/dünya bossu/PvE etkinlik akışları, Ansiklopedi ekranı, 412×915, gerçek aşamada evre geçişi, azaltılmış hareket kipi, performans/FPS, paketlenmiş (`index.html`) yapı.

## Çekimler (`yaratik/`)

01–03 bölge 1–3 · 04 Marven · 05 Adsız · 06 Kertenkele Yüzbaşı (ocak 667) · 07 Mantikor (ocak 667) · 08 Lav Yürek evre/aura/haberci · 09 REV04 kapalı · 10 galeri föyü örneği.
