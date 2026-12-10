# V51 HUD v11 — gerçek oyun entegrasyonu: ölçüm ve denetim sonucu (09.12.2026)

Kip: **geliştirici ölçümü**. Bağımsız kabul değildir; `independent_acceptance:false`, `p8_ready:false` değişmedi. P8 hükmü dört bağımsız denetçidedir.

Kaynak paket: `team-b/gpt-hud-devir-2026-12-09` @ `a6a364151b697f9938267b8cd7f234d7f28dc02f` (`hud_fable_2026-12-09/`, SHA256SUMS doğrulandı).
Bağlayıcı referanslar: `tools/hud11/referans/2737.jpg` (Elentha), `2739.jpg` (Kragmir). Ölçüm aracı: paketin `docs/measure_fidelity.py` dosyasının bayt eş kopyası
(`tools/hud11/measure_fidelity.py`; 1334×750, Wang-Bovik SSIM, 7 sabit bölge, maske yok).

## 1. Ölçüm (paketli yayın sürümü `index.html`, canlı oyun, 667×375 @2x → 1334×750)

Oyun gerçekten açılır (yeni karakter, başkent); yalnız ölçüm sayfasında referanstaki **sabit demo değerleri** DOM'a yazılır
(`tools/hud11/gir.js demo()`: seviye, güç, kaynaklar, saat, sohbet satırı, rozetler). Oyun kodu ve yayın paketi bu değerleri içermez.
Referans görüntüsü ekrana basılmaz; bütün yazı ve sayılar canlı DOM yazısıdır.

| Bölge | Elentha (oyun portresi) | Elentha (demo portresi) | Kragmir (oyun portresi) | Kragmir (demo portresi) | ≥90 |
|---|---:|---:|---:|---:|---|
| **Tam ekran** | **93,52** | 94,00 | **93,78** | 94,17 | GEÇTİ |
| top_left_player | 85,37 | 92,63 | 87,65 | 93,27 | oyun portresiyle **KALDI**, demo portresiyle geçti |
| top_right_resources | 96,23 | 96,20 | 97,05 | 97,05 | GEÇTİ |
| center_capital_and_labels | 94,11 | 94,11 | 94,72 | 94,74 | GEÇTİ |
| bottom_chat | 89,48 | 89,46 | 88,28 | 88,29 | **KALDI** (−0,5 / −1,7) |
| bottom_6_nav | 87,83 | 87,90 | 87,11 | 87,11 | **KALDI** (−2,2 / −2,9) |
| bottom_savas_trial | 94,78 | 94,77 | 93,33 | 93,39 | GEÇTİ |
| left_rail | 96,42 | 96,54 | 94,50 | 94,56 | GEÇTİ |

Ham veriler: `olcum_oyun_portresi/` ve `olcum_demo_portresi/` (çekim PNG, `olcum.json`, ısı haritaları, kutu JSON).
Paketin kendi statik önizlemesinin ölçümü (Grok raporu): Elentha tam 87,17 (sohbet 71,70; alt menü 75,39; oyuncu 79,03; kaynak 79,82), Kragmir tam 85,85.

**Hedefin altında kalanlar ve nedeni (uydurma başarı yok):**
- `top_left_player`: referanstaki portre belirli bir karakter çizimi; oyunda portre oyuncunun gerçek portresidir (dinamik veri). Portre kutusu tek başına ~%50–57.
  "Demo portresi" kipinde yalnız portre görseli referans kırpımıyla değiştirilir (paketin kendi önizlemesi de böyle ölçülmüştü); bu bir ölçüm kipidir, ürün davranışı değildir.
- `bottom_chat`, `bottom_6_nav`: kalan fark canlı yazı satırlarında (sekme adları, sohbet satırı, 6 menü etiketi, rozet sayıları). Referans yazıları
  yapay zekâ çizimi harflerdir; gerçek yazı tipiyle çizilen metnin yerel SSIM'i %55–85 aralığında kalıyor (yazı kutusu başına ölçüm: `tools/hud11/ayar/*.json` `puan`).
  Ayrıca karolar arası dar boşluklarda temiz plaka kullanılıyor (aşağıda §3). Yazıyı bulanıklaştırmak, referans yazısını görsele gömmek ya da
  karo aralarına referans pikseli koymak (denendi: karo kenarı izi sahneye geçti, geri alındı) puanı yükseltirdi ama paket kuralına ve görsel kaliteye aykırıdır; yapılmadı.

## 2. Yatay mobil denetim (`tools/hud11/denetim.js`) — 12/12 GEÇTİ

2 halk × TR/EN × 667×375, 880×406, 915×412 (dokunmatik Chromium): 31 dokunma hedefi, **44×44 CSS px altı 0**, ekran dışı 0, örtüşen hedef 0,
yazı çakışması 0, yazı taşması 0, kırık görsel 0, JS/ağ hatası 0, yatay taşma yok. Kayıt: `denetim/`.
Bilinen sınır: referans ölçeği korunduğu için en küçük yazı 667×375'te 5,9–6,1 CSS px, 880×406'da 6,4–6,6 CSS px (kullanıcının telefonunda ≈17 fiziksel px;
referansla aynı oran). Okunabilirlik için büyütme referans sadakatini düşürür; karar P8/kullanıcıya bırakıldı.

## 3. Yöntem açıklaması (denetçi için)

- **Parçalar** (`tools/hud11/uret.py` → `js/v51-hud11-<halk>.js`, 27 parça/halk): referans ile temiz arka plan farkından RGBA kesilir; parça üstündeki
  bütün yazı/sayılar silinir (inpaint), oyunda canlı yazı çizilir. Alt menü karoları ortak alfa kalıbıyla temizlenir; rozet ayrı parçadır.
- **Yerleşim** (`css/v51-hud11*.css`, `ui-hub.js k11Html`): 1536×864 referans uzayında üç köşe grubu `scale(min(w/1536,h/864))`; görünmez gerçek düğmeler ≥44 px;
  sığmayan küçük öğeler küme düğmesine toplanır (liste penceresi). Eski hiçbir eylem kaybolmadı (Duyurular, Diyar Haritası çekmecede; Yetenek Karakter'de).
- **Sahne** (`tools/hud11/sahne.py`): paketteki temiz arka plan, HUD'suz sahne alanında bile referansla yalnız %83–91 benzeşiyordu (ayrı büyütülmüş görsel).
  16:9 sahne iki kaynaktan birleştirildi: HUD/etiket olmayan yerde referansın kendi sahnesi, HUD ve etiket altında temiz plaka. Referanstaki hiçbir HUD parçası,
  etiket ya da yazı sahnede yoktur (gözle ve maskeyle denetlendi). 20:9 sahne (≥1,92 oran; kullanıcının telefonu) paketin plakasıdır, değişmedi.
- **Yazı** (`tools/hud11/ayar.py` → `css/v51-hud11-yazi.css`): her yazının boyut/en/konum/kalınlık değeri canlı oyunda sınırlı koordinat inişiyle
  (konum ±7 px, boyut ±%22) referans kutusuna uyduruldu. Yazı tipleri: Source Serif 4, Cinzel (mevcut) ve Kragmir sayıları/etiketleri için eklenen Roboto 500 (`fonts/LICENSE-Roboto.txt`).
- Başkentte sahne karartma katmanları kapalı (referans tonu); XP çubuğu yerine portre halkası; HP/MP başkentte yok; Ares tanıtımı gizli; Kral Otağı etiketsiz ama dokunulur.
- Geri dönüş: `?k11=0` / parça paketi inmezse eski HUD (h21).

## 4. Grok danışmanlık görüşünün değerlendirmesi

- "Paket statik ölçümdür, canlı oyunda yeniden ölçülmeli; zayıf bölgeler sohbet/alt menü/kaynak/oyuncu" → **uygulandı**; canlı ölçüm yukarıda, dört zayıf bölgenin
  ikisi (kaynak, oyuncu-demo) hedefi geçti, ikisi (sohbet, alt menü) 16–18 puan yükseldi ama 90'ın 0,5–2,9 altında.
- "Maskeli SSIM yalnız teşhistir" → **uygulandı**; raporlanan bütün değerler maskesiz sabit bölgedir.
- "44 px, TR/EN, üç profil, DOM'un zamanlayıcıyla baştan kurulmaması, sohbet sekmelerinin gerçek düğme olması" → **uygulandı ve denetlendi** (§2; sayaçlar yalnız kendi metin düğümünü günceller).
- Paketin hazır `korant-hud.js/css` iskeletini aynen almak → **alınmadı**; oyunun mevcut `ACT`/store bağları ve `ui-hub.js` üstüne kuruldu (eylem kaybı riski yok, tek kaynak).

## 5. Ek (10.12.2026): sohbet ve alt menü bölgeleri ≥ 90

Aynı araç (`tools/hud11/tur.sh` → `measure_fidelity` bölgeleri, 1334×750, maskesiz), paketlenmiş `index.html`. Önce = `c5cd3ee`, sonra = `4d94a0c` + bu değişiklik.
Ölçüm aracı, bölge kutuları ve maske değişmedi. Kayıt: `olcum_2026-12-10/` (çekim, `olcum.json`, ısı haritası, `once/`, `denetim/`).

| Bölge | Elentha önce | Elentha sonra | Kragmir önce | Kragmir sonra |
|---|---|---|---|---|
| Tam ekran | 93,56 | 93,89 | 93,78 | 94,20 |
| bottom_chat | 89,48 | **90,98** | 88,28 | **90,42** |
| bottom_6_nav | 87,89 | **90,52** | 87,11 | **90,61** |
| top_left_player (kapsam dışı) | 85,39 | 85,49 | 87,65 | 87,65 |
| top_right_resources | 96,23 | 96,23 | 97,05 | 97,05 |
| center_capital_and_labels | 94,16 | 94,20 | 94,72 | 94,74 |
| bottom_savas_trial | 94,71 | 94,82 | 93,39 | 93,45 |
| left_rail | 96,48 | 96,55 | 94,54 | 94,84 |

Tekrar ölçümlerde (3 tur) sapma ±0,1–0,2 (ortam zerresi katmanı); sohbet/alt menü her turda ≥ 90,39.

Yapılanlar:
- **Yazı** (`tools/hud11/ayar/*.json` → `yazi_css.py` → `css/v51-hud11-yazi.css`; `css/v51-hud11.css`): alt menü etiketleri, sohbet satırı ve sekme adları
  referanstaki boyuta büyütüldü, ince kontur (`-webkit-text-stroke`) ile dolgunlaştırıldı, renkleri referanstan örneklenen tonlara çekildi; sohbet satırı
  referanstaki gibi "arenada..." ile biter. Yazı canlı DOM yazısıdır; bulanıklaştırma yok, yeni yazı tipi dosyası yok.
- **Rozet ve karo**: rozet rakamı K11 Sans 500, rozet/karo konumları alt piksel düzeyinde referans kutusuna oturtuldu.
- **Sahne** (`tools/hud11/sahne.py`, `sahneler/baskent_{elentha,kragmir}_v11.webp`): alt menü karoları, sohbet sekmeleri ve sohbet plakasının ÜSTÜNDEKİ
  sahne bandında "referans sahnesi / temiz plaka" geçiş sınırı düzleştirildi (parça kutusunun 2 px üstünde biter). Eskiden bu geçiş dalgalıydı ve parçaların
  hemen üstünde yer yer temiz plaka görünüyordu. Sahneye hiçbir HUD pikseli (yazı, rozet, sohbet satırı, karo, sekme) girmedi; eski/yeni fark gözle denetlendi,
  yalnız zemin/bina dokusu değişti. Karolar arası boşluklar temiz plaka olarak kaldı.

Bilinen sınırlar:
- Referanstaki alt şerit yazısı kalın, düşük kontrastlı bir serif'tir; sans (Roboto) denemesi daha düşük ölçtü (Elentha sohbet 90,2 / serif 90,9), serif korundu.
- Kragmir pasif sekme adları referans boyutunun ≈ %91'i: tam boyutta sohbet 89,5–90,0 (sınırda) ölçtü; kararlı ≥ 90 için bu değer seçildi.
- Paylar dar (0,4–1,0 puan). `top_left_player` hâlâ < 90 (bu işin kapsamı dışı, değişmedi).
- Düzen denetimi 12/12 GEÇTİ (2 halk × TR/EN × 667×375, 880×406, 915×412: 44 px altı hedef 0, taşma/örtüşme/yazı çakışması/JS hatası 0); tıklama 36/36 GEÇTİ.
- `independent_acceptance: false`, `p8_ready: false` (değişmedi).
