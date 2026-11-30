# HUD V2.1 — gerçek başkent HUD'una uygulama (Fable, dal `fable/hud`)

Bu belge, teslim edilen "V51 Zorunlu HUD V2.1" paketinin (`hud_girdi/`) oyunun **gerçek** başkent ekranına nasıl
uygulandığını anlatır. Önceki girişim, oyunda olmayan `.v51-*` sınıflarını giydirdiği için reddedilmişti; bu sürümde
yeni bir DOM yazılmadı: oyunun kendi HUD'u (`js/ui-hub.js` `s2Html()` → `.s2hud`, bina etiketleri `.blabel.s2.s2y`)
teslim parçalarıyla giydirildi. Her düğme kendi `data-a` eylemini, kendi etiketini ve kendi rozet mantığını korur.

## 1. Yapılanlar

| Dosya | Değişiklik |
|---|---|
| `oyun-son/js/v51-hud21-png.js` (yeni) | 35 teslim parçası tek modülde, baytlar **aynen** base64 (yeniden kodlama yok). `ortak` (iki halk) + `sancak` (Elentha) + `ocak` (Kragmir). Üretici: `tools/hud21-gom.py` (her parçanın sha256'sı teslim manifestiyle denetlenir). 1,08 MB. |
| `oyun-son/css/v51-hud21.css` (yeni) | Bütün görünüm. Yalnız `html.h21` varken (paket yüklendiğinde) devrede; paket yüklenemezse önceki şehir2 görünümü aynen kalır. |
| `oyun-son/index.html` | Yeni CSS bağlantısı (en sona, `v51-neon-p35-screens.css`'ten sonra). |
| `oyun-son/js/ui-hub.js` | (a) `s2Images()`: şehir2 paketiyle birlikte V2.1 paketini de bekler, `--h21-<ad>` değişkenlerini aynı stil bloğuna yazar, `html.h21`'i koyar. (b) `h21Yerlesim()`: bina levhalarını gerekirse en kısa yoldan kaydırır (bkz. §4). |
| `oyun-son/js/main.js` | Karakter seçme ekranında V2.1 paketi de önden iner (şehir2 paketi gibi). |
| `oyun-son/js/p33-canli.js` | **Önceden var olan hata düzeltmesi:** XP dolgusu savaştan dönünce %0'da kalıyordu (bkz. §6). |
| `tools/hud21-gom.py` (yeni, yayına girmez) | Paket üreticisi. |

`oyun-son/` altına 2 yeni dosya eklendi (sınır 2). `shared/`, `sunucu/`, `combat.js`, `ui-battle.js`, `api.js`, `i18n/`,
`audio.js`, `sfx.js` değişmedi. Başkent arka planları, armalar, portreler, bina resimleri değişmedi.

### Görünüm (her iki halk, aynı dil; renk, halka, sancak, elmas, SAVAŞ ve levha halka göre)
- **Üst şerit** (`#hud::before`, halkın şerit resmi): solda portre halkası içinde oyuncunun **gerçek portresi**
  (`avatarImg`), ad, `Sv.N`, can/mana çubukları, halkın armalı sancağı; sağda Enerji / Akçe / Yakut hapları (simge + canlı
  sayı + artı). Ortada KORANT ONLINE arması yalnız yer varken (HUD kabı ≥ 800 px; 880 ve 1180 genişlikte görünür, 667'de gizli).
- Şeridin altında: Premium hapı (solda), hava/saat + sunucu hapı (sağda), deneme şeridi (yalnız geliştirme derlemesi, sağda).
- **Sol ray:** 5 madalyon (Menü, Duyurular, Posta, Rehber, Harita) + varsa İlk Alım madalyonu rayın yanında.
- **Alt menü:** 6 elmas (Karakter, Yetenek, Çanta, Görevler, Klan, Kervan), canlı etiket, kırmızı rozetler.
- **SAVAŞ:** halkın düğmesi, "SAVAŞ" canlı yazı. **XP çubuğu:** "XP %…" (terim XP; EXP kullanılmadı).
- **Bina levhaları:** halkın levhası, oyunun gerçek bina adları (`b.name`, Kral Edran / Kral Volgar), kendi binalarında.
  Aynı levha Yemin Pazarı ve Klan Obası etiketlerinde de kullanılır (aynı `.s2y` sınıfı).
- Bütün yazılar canlı DOM yazısıdır (çevrilebilir); resme gömülü yazı yok. Mobilde yazı en az 11 px.

## 2. Teslim parçası → gerçek DOM eşlemesi

Teslimde 43 webp var; 2'si başka bir parçayla bayt bayt aynı (sha256 eşit).

| Teslim parçası | Anahtar (`--h21-…`) | Gerçek öğe | Eylem (`data-a`) |
|---|---|---|---|
| topbar/hud_topbar_bg_elentha / _kragmir | `topbar` | `#hud::before` (üst şerit) | — (dokunuşu yutar) |
| topbar/hud_portrait_ring_elentha / _kragmir | `ring` | `.s2-pf::before`, içte `.s2-av > img.ava` (oyuncu portresi) | `profile` |
| topbar/hud_banner_elentha / _kragmir | `banner` | `.s2-sancak` (sallanır) | — |
| topbar/hud_resource_pill (= hud_location_pill) | `pill` | `.s2-cap` ×3, `.s2-prem`, `.s2-hv` | `shop`, `shop`, `yakutAl`, `premium`, `p23Hava`/`server` |
| topbar/hud_plus_btn | `plus` | `.s2-cap > em` | (hapın eylemi) |
| topbar/ico_enerji, ico_akce, ico_yakut | `enerji`, `akce`, `yakut` | `.s2-cap-enerji/akce/yakut::before` | — |
| topbar/hud_logo_crest | `crest` | `.s2hud::after` (yer varsa) | — |
| rail/hud_rail_medallion (+ _pressed) | `medal`, `medal-p` | `.s2-rb` ×5 ve `.srail > .lbtn` (zemin + ayna yarısı; `:active`) | — |
| topbar/ico_gear | `gear` | `.s2-rb-menu` | `drawer` (Menü) |
| topbar/ico_bell | `bell` | `.s2-rb-duyuru` | `news` (Duyurular) |
| topbar/ico_mail | `mail` | `.s2-rb-posta` | `mail` (Posta) |
| topbar/ico_help | `help` | `.s2-rb-rehber` | `codex` (Rehber) |
| topbar/ico_pin | `pin` | `.s2-rb-harita` | `diyarMap` (Harita) |
| dock/hud_diamond_elentha / _kragmir (+ _pressed) | `diamond`, `diamond-p` | `.s2-m > i` ×6 (`:active`) | — |
| dock/dock_karakter | `d-karakter` | `.s2-m-karakter > i::before` | `party` |
| dock/dock_yetenek | `d-yetenek` | `.s2-m-yetenek > i::before` | `hotbar` |
| dock/dock_canta | `d-canta` | `.s2-m-canta > i::before` | `bag` |
| dock/dock_gorevler | `d-gorevler` | `.s2-m-gorev > i::before` | `quests` |
| dock/dock_klan | `d-klan` | `.s2-m-klan > i::before` | `clan` |
| dock/dock_kervan | `d-kervan` | `.s2-m-kervan > i::before` | `shop` |
| dock/hud_savas_elentha / _kragmir | `savas` | `.s2-savas` | `savas` |
| world/hud_building_plaque_elentha / _kragmir | `plaque` | `.blabel.s2.s2y::before` (border-image; uçlar gerilmez) | `building` |
| badges/hud_badge_red | `badge` | `.s2hud .badge` (mevcut rozet mantığı: puan, görev, duyuru, çanta dolu) | — |
| bar/hud_exp_track | `exp` | `.s2-exp > span` (dolgu oyunun halk gradyanı) | — |

**Kullanılmayanlar ve neden**
- `topbar/hud_portrait_ring.webp`, `topbar/hud_location_pill.webp`: başka bir parçayla bayt bayt aynı (yukarıda kullanılıyor).
- `topbar/avatar_elentha_preview`, `avatar_kragmir_preview`: maket yer tutucusu; portre her zaman oyuncunun kendi portresi.
- `topbar/amblem_elentha_g8`, `amblem_kragmir_g8`, `logo_korant_g8`: oyunda onaylı G8 armaları ve logo zaten var
  (`js/amblem-png.js`); arma HUD'da halkın sancağında görünüyor. İkinci kopyayı göndermek gereksiz bayt olurdu.
- `rail/rail_savunma` (kalkan): oyunda "savunma" eylemli bir ray düğmesi yok; eklemek ölü bağlantı olurdu.
- `css/v51-zorunlu-hud-v2.css`: oyunda olmayan `.v51-*` sınıflarını giydiriyor; yayına alınmadı. Renk değerleri
  (altın `#e4c17a`, fildişi `#f5ebd4`, halk parıltıları) yeni CSS'e taşındı.

**Teslim parçalarındaki kesim kusurları** (kaynak resim kesilirken): madalyon sağdan kesik (156 px'lik çemberin 118 px'i
var); `dock_karakter`, `dock_kervan`, `ico_akce` sağ kenarda birkaç piksel kesik; `dock_canta/gorevler/karakter/kervan/yetenek`,
`ico_akce/yakut/enerji`, `hud_savas_elentha` (3 px) ve `hud_banner_kragmir` (17 px) kenarında komşu parçadan kıymık var.
Görüntü yeniden kodlanmadı: kıymıklar CSS'te kırpıldı (`background-size/position`), madalyon sol yarısının aynasıyla
(`::before`, `scaleX(-1)`, eksen x = 79,5 px) tam çembere tamamlandı. Sağdan kesik üç simgede küçük bir düz kenar kalıyor
(küçük boyda zor seçiliyor; asıl çözüm parçaların yeniden kesilmesi).

## 3. Tıklama turu (gerçek fare tıklaması, öğenin görünen merkezine; `elementFromPoint` ile üstte başka öğe olmadığı denetlendi)

Dört koşu: Elentha 667×375, Kragmir 667×375, Kragmir 880×406, Elentha 1180×820. Dört koşuda da her satır aynı sonucu verdi;
"üstteki öğe" her denetimde kendisi; tıklama sırasında JS hatası yok.

| Denetim | `data-a` | Açılan |
|---|---|---|
| Kral Otağı levhası | `building#clanhq` | pencere "Otağ · Elentha/Kragmir" |
| Örs | `building#anvil` | pencere "Örs" |
| Maden | `building#mine` | pencere "Maden" |
| İksir ve Parşömen | `building#iksir` | pencere "İksir ve Parşömen" |
| Kader Çarkı | `building#wheel` | pencere "Kader Çarkı" |
| Taş Yemini | `building#monument` | pencere "Taş Yemini" |
| Han | `building#han` | bina katmanı "Han" |
| Ahır | `building#ahir` | bina katmanı "Ahır" |
| Zafer Anıtı | `building#zaferAniti` | bina katmanı "Zafer Anıtı" |
| Işınlanma Kapısı | `building#portal` | modal "Işınlanma Kapısı" |
| Karaborsa | `building#karaborsa` | pencere "Karaborsa" |
| Kral Edran / Kral Volgar | `building#king` | diyalog "Kral Edran" / "Kral Volgar Demirdiş" |
| Portre | `profile` | profil modalı (oyuncu adı) |
| Premium hapı | `premium` | pencere "Premium" |
| Menü madalyonu | `drawer` | modal "Menü" |
| Duyurular madalyonu | `news` | pencere "Duyurular" (rozet açıldıktan sonra kalkıyor) |
| Posta madalyonu | `mail` | pencere "Posta" |
| Rehber madalyonu | `codex` | pencere "Ansiklopedi" |
| Harita madalyonu | `diyarMap` | pencere "Otağ" (harita sekmesi; oyunun mevcut eylemi) |
| Enerji hapı | `shop` | pencere "Kervan" |
| Akçe hapı | `shop` | pencere "Kervan" |
| Yakut hapı | `yakutAl` | pencere "Yakut Al" |
| Hava/saat | `p23Hava` | hava ipucu açılır (`.s2-hv.open`) |
| Sunucu | `server` | modal "Ares" |
| Karakter | `party` | pencere "Karakter" |
| Yetenek | `hotbar` | pencere "Yetenek" (Karakter → Yetenek) |
| Çanta | `bag` | pencere "Çanta" |
| Görevler | `quests` | pencere "Görevler" |
| Klan | `clan` | pencere "Klan Karargâhı" |
| Kervan | `shop` | pencere "Kervan" |
| SAVAŞ | `savas` | modal "Savaş" (Sefer, Hızlı Av, Meydan, Şan Divanı) |
| İlk Alım (varsa) | `starterOpen` | modal "İlk Alım Paketi" |

Ölçülen görsel kutular 667×375'te: portre 50×50, ray 44×44, alt menü 50×55, SAVAŞ 130×45 (Kragmir 130×40), haplar 98×26,
Premium 160×24, hava 107×26, sunucu 89×26. Hap/Premium/hava/sunucu/SAVAŞ için saydam dokunma alanı (`::after`) ile
**dokunma ≥ 44 px** (aşağıdaki ölçümle doğrulandı).

## 4. Yerleşim ve dokunma ölçümü

Ölçüm betiği her denetimin merkezinden dört yöne `elementFromPoint` ile gerçekten dokunulabilen uzunluğu ölçer
(sözde öğe alanları dahil, üstteki öğeler hariç); görsel kutular arası çakışma ve ekran dışına taşma da denetlenir.

- **HUD denetimleri:** üç boyutta, iki halkta **bütün HUD denetimleri ≥ 44×44 px**. (Önceki hâlde 667×375'te ray düğmeleri
  29 px, Akçe hapı 16 px, Yakut 27 px, hava 39 px, sunucu 36 px yüksekliğindeydi.)
- **Görsel çakışma / taşma:** üç boyutta, iki halkta **yok** (HUD öğeleri, sohbet kutusu, levhalar, SAVAŞ, şerit).
- **Levha yerleşimi** (`h21Yerlesim`, 6 karede bir): levha binanın noktasında kalır; yalnız gerekirse şeridin altına,
  ekranın içine, sol rayın sağına itilir ve aynı yükseklikte iki levha yatayda ayrılır (en çok 48 px). Bu, şerit eklenince
  Kral levhasının (880×406'da y≈37) şeridin altında kalmasını, Kragmir 667'de Kader Çarkı'nın sağdan taşmamasını ve
  Yemin Pazarı'nda "Takı"nın rayın altında kalmamasını önler. Önceden sehir2'de levha hiç itilmiyordu.
- **Levhaların 44 px dokunma kutuları** (oyunun konumları gereği birbirine/HUD'a yakın olanlar), yükseklik:
  Elentha 880: Kral Otağı 42, Han 31 · Elentha 667: İksir 42, Kral 32 · Kragmir 880: Kral Otağı 42 ·
  Kragmir 667: Kral Otağı 34, İksir 35, Han 40, Kral 29. Nedenleri: Kral Otağı ↔ Taş Yemini kutuları oyunun konumlarında
  zaten üst üste (önceden de 34); Han ↔ sohbet sekmelerinin yukarı uzatılmış dokunma alanı (p28-dokunma, önceden de);
  Kral ↔ Enerji hapının dokunma alanı, İksir ↔ hava hapının dokunma alanı (yeni: haplar artık 44 px). Levhanın görünen
  yüzü her durumda tamamen ya da neredeyse tamamen dokunulabilir; yalnız 44 px'lik saydam pay kısalıyor.

## 5. Doğrulama (ekran görüntüleri gözle incelendi)

`docs/fable/kanit/hud/`:
- `once_<halk>_<boyut>.jpg` — değişiklik öncesi (iki halk × 880×406, 667×375, 1180×820).
- `sonra_<halk>_<boyut>.jpg` — değişiklik sonrası, aynı boyutlar (İlk Alım madalyonu açık).
- `sonra_<halk>_667x375_dogrudan.jpg` — 667×375'te doğrudan açılış (yeniden boyutlandırmasız).
- `sonra_<halk>_667x375_savas_sonrasi.jpg` — gerçek bir savaştan dönüş (XP dolgusu, rozet değişimi).
- `sonra_yemin_pazari_<halk>_<boyut>.jpg` — aynı levhalar Yemin Pazarı'nda.
- `teslim_parcalari.jpg` — teslim parçalarının kontak sayfası (kesim kusurları görülebilir).

`once_*`/`sonra_<halk>_<boyut>` aynı yöntemle alındı (bir açılış, sonra pencere 880×406 → 667×375 → 1180×820). `_dogrudan`,
`_savas_sonrasi` ve Yemin Pazarı görüntüleri, son küçük düzeltmeden (sunucu hapındaki "Sunucu" alt yazısı 10 → 11 px) önce alındı;
başka fark yok.
- `araclar/` — kullanılan Playwright betikleri (açılış, ekran görüntüsü, tıklama turu, ölçüm).

Tıklama, ölçüm ve ekran görüntüsü koşularında konsol hatası 0, başarısız istek 0 — tek istisna: bir koşuda savaşa
girerken başkent müziğinin (`audio/v51/muzik/m02_kragmir_baskent.ogg`) yarım kalan isteği `ERR_ABORTED` olarak düştü
(müzik değişirken tarayıcının medya isteğini kesmesi; HUD ile ilgisiz, `audio.js` bu işin dışında; aynı koşunun Elentha
eşinde ve öteki koşularda görülmedi).

Regresyon: `PORT=8773 NODE_PATH=/opt/npm-tools/node_modules bash test/calistir.sh tarayici` → son koşu **TÜMÜ GEÇTİ** (31 satır;
Replay uyumu dahil, iki halk duman açılış+savaş, ses+yaratık, kayıt, ses grafiği, sunucu+PostgreSQL). İlk koşu, makine yükü
altında (load ≈ 7) iki satırda KALDI; ikisi de değişiklikten bağımsız zaman aşımıydı (§7.10) ve tekrar koşuda geçti.

## 6. XP dolgusu hatası (önceden vardı, düzeltildi)

`p33-canli.js` `expAkit()` dolguyu eski değerden yeniye canlandırırken önce genişliği eski değere çekiyor, iki kare sonra
yeniye taşıyordu. Bu arada HUD'da herhangi bir yazı değişirse (her saniye işleyen enerji sayacı) `hudBak()` geçici genişliği
"yeni değer" sanıp yeniden çağırıyor, bekleyen kare iptal oluyor ve dolgu **%0'da kalıyordu** (değişiklik öncesi kodda da
aynı: savaştan sonra "XP %44,59" yazarken çubuk boş). Düzeltme: geçici ve son genişlik `data-p33x`'e yazılır.

## 7. Bilinen eksikler

1. **Tek satırlık V2.1 üst çubuğu telefonda sığmıyor.** Önizlemedeki gibi her şey tek satırda 11 px'lik okunur yazıyla
   667 px'e sığmaz. Kaynaklar şeridin sağında, hava/sunucu hapı şeridin altında; logo arması yalnız ≥ 800 px kapta.
   Konum bilgisi ("Elentha (Başkent)") yerine oyunun mevcut hava/saat/sunucu hapı kullanıldı (iğne simgesi Harita'da).
2. **Önizlemede olmayan ama oyunda olan öğeler korundu:** can/mana çubukları, Premium hapı, hava/sunucu, deneme şeridi.
   Önizlemedeki "Güç" değeri oyunun HUD'unda yok; eklenmedi.
3. **Menü madalyonunda çark simgesi:** teslimde menü (≡) simgesi yok; Menü çekmecesi Ayarlar'ı da içerdiği için çark
   kullanıldı (`aria-label`/`title` "Menü"). Duyurular için çan, Rehber için soru işareti kullanıldı.
4. **Kragmir'de de insan şövalyeli Karakter simgesi:** teslimde iki halk için tek `dock_karakter` var.
5. **Paket boyutu:** tek modül iki halkın parçalarını taşır (1,08 MB, base64). Dosya sınırı yüzünden halk başına ayrı modül
   yapılmadı; bir halk yaklaşık 0,33 MB fazladan indirir (servis çalışanı önbelleğinden sonra bir kez).
6. **Yazı tipi:** levha, ad ve Sv. için Georgia → sistem serif (Turkish İ/ı doğru görünsün diye; Cinzel küçük harfleri
   noktasız büyük harf çizer). Yalnız "SAVAŞ" Cinzel.
7. **Levha dokunma payları** (§4): birkaç levhanın 44 px'lik saydam payı komşu HUD/levha alanıyla kısalıyor.
8. **Klan Obası** levhaları aynı sınıfla giydirildi ama klan gerektirdiği için ekran görüntüsüyle denetlenmedi.
9. **Üst şerit dokunuşu yutar** (`pointer-events: auto`): şeridin altındaki sahneye yanlışlıkla bina açılmasın diye.
10. Tarayıcı testi `test/calistir.sh` kendi sunucusunu sabit 8765'te açar; testler `PORT`'u okuduğu için 8773'teki sunucuya
    gider (8765 meşgulse sessizce açılmaz). Yük altında (2 çekirdek, load ≈ 7) `KORANT_V11_PVP_DISPATCH` 170 sn'de bitemeyip
    boş günlükle KALDI, duman testinin 50 sn'lik savaş beklemesi doldu; ikisi de yalnız tekrar koşulunca geçti (bkz. rapor).
