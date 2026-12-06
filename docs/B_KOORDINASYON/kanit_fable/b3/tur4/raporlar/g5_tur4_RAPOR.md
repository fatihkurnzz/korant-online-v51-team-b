# B3 grup 5 · Tur 4 raporu (06.12)

Çekimler (iki halk × 880×406 / 667×375, 13 ekran): ilk durum `/tmp/claude-0/s/353143847047/scratchpad/b3/g5/t4/a/`, son durum `/tmp/claude-0/s/353143847047/scratchpad/b3/g5/t4/c/` (pano `P_<ekran>.jpg`, ham `<halk>_<WxH>_<ekran>.png`, OLCE `*_olcum.json`). Ara çekimler `.../t4/b/`, durum testleri `.../t4/s/`.
**OLCE: 13 ekran × 4 kombinasyon, liste BOŞ** (son tam koşu `c/`). JS değişen ekranlar (Harita, Diyarın Hâli, Ahır) ayrıca tek başına, sayfa yeniden yüklenip doğrudan girilerek ölçüldü: boş. Ara bir denemede çıkan iki ihlal (Maden 667 "Al" 54×24, Han 667 "İç · 500 Akçe" 81×38) aynı turda kapatıldı.
Puanlar benim tahminim; bilerek düşük tuttum.

## 1. Ekran × halk
| Ekran | Yapılan | Açık `yerlesim` kusurları (neden) | Tahmin E / K | Zorunlu ret | OLCE |
|---|---|---|---|---|---|
| Diyar Haritası | Bölge kartları şeridin tam genişliğinde: her an TEK kart tam görünüyor (yarım kart ve "Eşy…/Gel…" yok). Geçiş için ‹ › okları (44×44, sondan başa döner) ve kartta "1/4" sırası var; kaydırarak da geçiliyor. Kart sıkıştırıldı (ad+hâkim / bonus · gelecek hafta · sıra / puan çubuğu). Harita büyüdü: 880'de 280×156'dan ≈300×170'e, 667'de 224×125'ten ≈250×140'a. | Harita pencerenin yarısını geçmiyor: Otağ düzeni sabit, sekme sütunu var. 667'de sekme alt yazıları iki satır. Üst özet iki satır. | 84 / 82 | **kapandı** (4 kombinasyon) | boş |
| Diyarın Hâli | Kutu ekranı daha iyi kullanıyor (modal payı 16→8 px). Sütunlarda soluk maske kalktı. Bonuslar kendi kaydırma alanında: ilk görünümde yalnız TAM satırlar var, sığmayanlar "N bonus daha ▾" ipucuyla yazılıyor ve sayı kaydırdıkça güncelleniyor. Tahmin sütunu dipnotla birlikte tam sığıyor. | 880'de 2/4, 667'de 2/4 bonus ilk görünümde (geri kalanı kaydırmayla). Kutu hâlâ ekranın büyük kısmını kaplıyor. | 88 / 88 | **kapandı** (dipnot tam, yarım satır yok; 4 kombinasyon) | boş |
| Kader Çarkı | Referans hiyerarşisi kuruldu. Solda büyük çark var: mevcut `ek:kader-carki-govde` + `merkez` + `ibresi` (kırma sırasında 1,3 sn döner; reduced-motion'da dönmez). Sağda açıklama ve üç parça satırı (yuvarlak maskeli mücevher \| ad + parça \| Dokun: kır). Kırma ve sonuç durumu test edildi, sonuç sığıyor. | "30/10" göstergesi ve ilerleme çubuğu: ui-town.js g1'in kilidinde, ortak dosya isteği yazıldı (§3). Çark dilimleri boş (ödül görseli yok). | 84 / 83 | yok | boş |
| Maden | Sahne: düz toprak şerit (`p23m-bg`) gizlendi, mekânın kendi boyalı tüneli (`interiors/<halk>/maden/bg.webp`: raylı galeri, kristal duvar, fener) kaydırılarak gösteriliyor. Madenci, cevher ve vagon tünelin önünde. 667'de Akçe takası tam genişlikte, iki taş takası yan yana: üç takas da ilk görünümde tam (ok ipucu kalktı, panel 22 px yükseldi). 880'de ad tek satır, oran iki satır; "…" ile kesilen metin yok. | 880'de takas hücreleri hâlâ sıkı. Madenci küçük (sprite, grafik). | 84 / 84 | yok | boş |
| Han | İçecek görselleri çerçeveli yuvada 48 px (boş kenar `object-view-box` ile kırpıldı). Sahne hancıya doğru %22 yakınlaştı (ork ve insan hancı daha büyük). 667'de panel 512 px: 4. satır iki satırda, "Günde 2 kez" alt çerçeveye dayanmıyor, gövde taşmıyor (277/277). | Hancı hâlâ yakın plan değil (grafik). | 86 / 85 | yok | boş |
| Ahır | Referans hiyerarşisi kuruldu (ui-ahir.js). Sıkı yoldaş listesi var (dokun: seç; seçili satır altın/kızıl çerçeveli, durum çipi: Açılmadı / Sv. N · Aktif / Kilitli). Altında SEÇİLİ yoldaşın ayrıntısı ve TEK eylem yeri (Aç / Yakut / Kuşan / Besle). Sahnede seçili yoldaşın büyük vitrini (mevcut 512² portre, A19) ve ad + nitelik levhası. Üç satır 667'de de tam; iki düğmeli durumda da gövde taşmıyor (test: 3. yoldaş seçili). | Binekler/Yoldaşlar sekmesi yok (oyunda bu ayrım için veri yok). Vitrin seyisin önüne geliyor. Sahip olunan yoldaş durumu (Kuşan/Besle) görsel olarak çekilmedi: kayıtlarda yoldaş yok. | 87 / 87 | yok | boş |
| Çevrimiçi Ödüller | Kademeli sandıklar mevcut varlıklarla kuruldu: 1 bronz tonlu demir, 2 gümüş (`onl_gumus`), 3 ahşap-altın (`ek:odul-sandigi-kapali`), 4 altın (`onl_altin`), 5 süslü (`onl_suslu`). Hazır sandık AÇIK ve ışıltılı (`ek:odul-sandigi-acik`), alınmış sandık soluk. | 667'de "3× Kaba Bileği Taşı / 900 Akçe" üç satır. 4. sandığın görselinde parıltı var. | 87 / 86 | yok | boş |
| Takvim · Yedi Gün | Eski perde kuralı silindi (b3-g5.css:172). Sekme sütununun boş altına halk arması madalyonu (dekor) kondu. Ödül adetleri 13 px. 7. gün kartında altın ışıltı ve vurgulu sandık yuvası var. | "Büyük Ödül" yazısı yok: ui-kalicilik.js g4'ün kilidinde, CSS ile metin eklemedim. | 86 / 86 | yok | boş |
| Başkent / Yemin Pazarı / Klan Obası HUD | 880'de alt menü %15 büyük (sohbet ile SAVAŞ arasında yer var); 667'de değişmedi. | Pazar'ın orta kümesindeki etiketler hâlâ yoğun. Kragmir oyuncu portresi ork değil (grafik). | Başkent 90/86 · Pazar 87/83 · Klan 90/88 | yok | boş |
| Balık Tut, Şaman Yashka | Bu tur dokunulmadı (ortak katmanla birlikte görsel kontrol yapıldı, bozulma yok). | Tur 3'teki gibi. | 85/85 · 87/87 | yok | boş |

## 2. Değiştirilen dosyalar + kilitler
- `oyun-son/css/b3-g5.css`: sona "DÖRDÜNCÜ TUR" bölümü eklendi. Takvim perdesi kuralı (eski :172) silinip yerine açıklama satırı kondu.
- `oyun-son/js/ui-dunya.js`: `ACT.worldInfo` (`.wbon` + `.wbon-more` + `wbonFit()`), `mapHtml` (kart sırası `.zc-n`, ‹ › `.dm-pg`), `ACT.dmKart`. `node --check` geçti.
- `oyun-son/js/ui-ahir.js`: `ahirSec`, `rowHtml`, `detHtml`, `vitHtml`, `vitTasi`, `ACT.ahirSec`, yeni `ahirBody`. `ACT.ahir` ve `ahirRedraw` vitrini katman köküne taşıyor. `cardHtml` yedek olarak duruyor. `node --check` geçti.
- Kilitler: `kilit4/ui-dunya.js` (g5), `kilit4/ui-ahir.js` (g5).

## 3. Ortak dosya istekleri
- **`oyun-son/js/ui-town.js` (g1 kilidinde), Kader Çarkı "30/10" belirsizliği.** `ACT.wheel` içindeki gem-card'da
  `<small>${ri('shard_' + k)} ${S.shards[k] || 0}/${WHEEL.cost}</small>`
  yerine şu konmalı:
  `<small>${ri('shard_' + k)} ${S.shards[k] || 0} parça · kırma ${WHEEL.cost}</small><i class="gem-bar"><i style="width:${Math.min(100, 100 * (S.shards[k] || 0) / WHEEL.cost)}%"></i></i>`
  Çubuğun CSS'i b3-g5.css'te hazır.
- **`oyun-son/js/ui-kalicilik.js` (g4 kilidinde), Takvim 7. gün.** Kartın `<small>7. Gün</small>` başlığına `· Büyük Ödül` eklenmeli (isteğe bağlı).
- ic-mekan.js / sahne.js / ui-core.js için istek yok.

## 4. Yeni/değişen görünür TR dizgiler
- `${n} bonus daha ▾` (ui-dunya.js, Diyarın Hâli)
- `Önceki bölge`, `Sonraki bölge` (aria-label, ui-dunya.js); kartta `1/4` biçiminde sayı
- `Sv. ${lv} · Aktif`, `Sv. ${lvReq}+ · Kilitli`, `Açılmadı` (ui-ahir.js satır çipi; "Kilitli" yeni)
- Ortak isteğe bağlı olanlar: `${n} parça · kırma ${cost}`, `Büyük Ödül`

## 5. Çekim notları
- Betik: `/tmp/claude-0/s/353143847047/scratchpad/b3/g5/t4/liste.js` + `cek.sh` (Tur 3 ile aynı ACT'ler; EKR ile ekran seçilir).
- Diyar Haritası `diyarMap` (ilk kart Vahran Ovası; diğerleri ‹ › ya da kaydırmayla). Diyarın Hâli `worldInfo`; "N bonus daha" sayısı bonus sayısına bağlı.
- Ahır `ahir` (varsayılan seçim: aktif → sahip olunan ilk → ilk yoldaş). İki düğmeli durum: `document.querySelectorAll('.ka-row')[2].click()`.
- Kader Çarkı kırma: `.gem-card[data-k=ayaz]` tıklandığında çark döner, ~2 sn sonra sonuç görünür.

## 6. V15 grafik ihtiyacı
| Ekran | İstenen | Ölçü · alfa | Halk farkı | Neden mevcut yetmiyor | Öncelik |
|---|---|---|---|---|---|
| Kader Çarkı | Çark dilimlerine 6 ödül görseli (bileği taşları, eşya, muska, yakut, eşsiz) ya da dolu dilimli çark; Kragmir göz göbeği (V15-015) | 128² alfa ×6; göbek 448² | Kragmir göbeği | govde boş dilimli | orta |
| Maden | Yakın plan madenci (yeşil ork sürümü) | 512×768 alfa | 2 | sprite küçük; tünel artık var | düşük |
| Han | Yakın plan hancı (V15-012, Kragmir) | 900×1100 alfa | Kragmir | sahnedeki hancı uzak | orta |
| HUD | Kragmir yeşil ork oyuncu portresi | 256² | Kragmir | portre insan şövalye | orta |
| Çevrimiçi | Kragmir sandık seti (V15-014) | 256² ×5 | Kragmir | sandıklar ortak | düşük |
| Diyarın Hâli | Boyalı hava/bonus rozetleri | 128² | ortak | düz glifler | düşük |

Mevcut varlıkla çözülenler:
- Kader Çarkı: A04, yani `ek:kader-carki-govde/merkez/ibresi`.
- Çevrimiçi Ödüller: A14, yani `onl_*` + `ek:odul-sandigi-kapali/acik`.
- Ahır: A19, yani `gp-p28-ahir` portreleri vitrin olarak.
- Maden: `interiors/<halk>/maden/bg.webp` tünel.
- Han: mevcut sahnenin yakınlaştırılması ve `--u-se` yuvası.
- Takvim: `--amb-*` madalyonu.

## 7. Kapatılan zorunlu retler
| Ret metni | Kanıt (4 kombinasyon tek panoda) |
|---|---|
| Diyar_Haritasi (E/K): "sağdaki bölge kartı şeridi pencere kenarında kesik; 'Eşy…/34.5/Gel…' yarım metin (880 ve 667)" | `/tmp/claude-0/s/353143847047/scratchpad/b3/g5/t4/c/P_harita.jpg` (ham: `c/{sancak,ocak}_{880x406,667x375}_harita.png`); önce: `t4/a/P_harita.jpg` |
| Diyarin_Hali (E/K): "667x375'te alt dipnot metni düğme satırının altında kesiliyor; bonus listesi alt kenarda kesik (taşma)" | `/tmp/claude-0/s/353143847047/scratchpad/b3/g5/t4/c/P_hal.jpg` (ham: `c/*_hal.png`); önce: `t4/a/P_hal.jpg` |
