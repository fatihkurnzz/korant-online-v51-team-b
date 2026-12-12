# REV04 — Kahraman / yüz / portre / NPC / yoldaş / rozet: savaş dışı entegrasyon (12.12.2026)

Kapsam: yalnız savaş DIŞI kullanım noktaları. Savaş birimi (`b2d-*`, `savas-birim2d.js`, `combat.js`, `yaratik2d.js`) değiştirilmedi.
Deneme: paketsiz `kaynak.html` (port 8802), Chromium (Playwright), 880×406 ve 667×375, dpr 1. `tools/paket/paketle.mjs` çalıştırılmadı; commit/push yapılmadı.
Girdi: `tools/rev04/esleme/karakter.json`, `D_NOTLAR.md`. Çekimler: `karakter/` (12 küçültülmüş kolaj).

## 1. Paketler

| Paket | Parça | Bayt | İçerik | Ne zaman iner |
|---|---|---|---|---|
| `img/r4/kahraman.bin` | 44 | 1.347.292 | 12 tam boy (512×768) + 12 büst (276×368) + 20 yüz (176×176) | karakter ekranından ÖNCE beklenir (`karakterYukle` / `karakterOnYukle`) |
| `img/r4/kisi.bin` | 19 | 693.284 | NPC 7, yoldaş 6, rozet 6 | ilk pencere açılırken (`sahne.js gorselYukle` → `kisiYukle`); diyalog ve Ahır açılışında da beklenir |

Kanon: `tools/rev04/kanon_karakter.py` → `kanon/kahraman.json`, `kanon/kisi.json`, `esleme/karakter_eski_kalan.json`. `paketle.py --denetle`: hata yok.
Yeni yayın dosyası: yalnız bu iki `.bin`.

## 2. Kimlik bazında hüküm

| Kimlik | Durum | Not |
|---|---|---|
| Suikastçı / Büyücü / Şifacı × iki halk × iki cinsiyet (12) | YENİ tam boy + YENİ büst | büst aynı `full_768` kaynağının üst bölümü (aynı kişi) |
| Savaşçı × iki halk × iki cinsiyet (4) | ESKİ yedek | kılıç+kalkan kuralı: teslim çift elli silahlı; iki kadında alfa bozuk. Tam boy, V15 portresi, savaş birimi hep eski → tutarlı |
| 20 yüz (`yuz.<halk>.<m\|f>.<0-4>`) | YENİ | taş çerçeve içe kırpıldı (17 px), 176 px; arayüz tek çerçeve çizer |
| NPC `halvor` | YENİ | diyalog portresi 528×704 + pencere başlığı büstü |
| NPC `yashka` | YENİ | diyalog portresi (Yashka diyaloğu) |
| NPC `npc_silahci`, `npc_zirhci` | YENİ | büst 256, `beyaz_temizle` ile kol-gövde arası opak beyaz temizlendi |
| NPC `npc_takici` | YENİ | gerçek dosya `P035_npc_taki_saticisi_*` |
| NPC `edran`, `volgar`, `lira`, `thrak`, `maelis`, `corin`, `bran`, `nessa` | ESKİ | kimlik kopuk/uyumsuz (ayrıntı `karakter_eski_kalan.json`) |
| Yeni 8 rol (iksirci, hancı ×2, madenci ×2, ahır ustası, demirci, kaçakçı) | BAĞLANMADI | Han'da V15 hancı çifti duruyor (Kragmir yeni hancıda komşu figür artığı), Maden kazma animasyon kareli, ahır ustasının Elentha eşi yok, Örs/Karaborsa'da figür yuvası yok |
| Yoldaş `elentha_at`, `elentha_sahin`, `elentha_aslan` (512), `kragmir_kurt`, `kragmir_domuz`, `kragmir_ejder` | YENİ | saydam tam gövde; Ahır satır küçük resmi + vitrin. Ejderde baş/kanat çevresinde küçük beyaz duman lekeleri duruyor (dışa açık, `beyaz_temizle` dokunmaz) |
| Rozet `sur`, `yaran`, `agu`, `nisanci`, `otaci` (kare kırpımla büyütüldü), `bozan` | YENİ | `ui-sinif.js yrozet` (yol kartı, yol başlığı, yol seç kutusu) |
| Rozet `boran` | ESKİ yedek | rozet buz, yol yıldırım |
| Rozet `alaz` | ESKİ yedek | rozette alev + şimşek (öbür Büyücü yolunun elementi); Boran eski kaldığı için Büyücü çifti tutarlı bırakıldı |

## 3. Kod

- `js/karakter-png.js`: `url()` → `r4Url('kahraman:…' | 'yuz:…') || eski`; `BOX4` (yeni görünür kutular) ve `sprBox` yalnız yeni görsel etkinken yeni kutu; `bustUrl`, `sprYeni`, `yuzYeni`; `karakterYukle`/`karakterOnYukle` `kahraman` paketini bekler; `html.r4c-kahraman`, `html.r4c-yuz`.
- `js/p35-v15.js`: `v15Url('portre-<suikastci|buyucu|sifaci>-<erkek|kadin>', halk)` → REV04 büstü (HUD kartı, profil, VS, Meydan rakipleri, sıralama/sohbet listeleri tek noktadan). Kragmir'de V15'te olmayan iki portre (büyücü erkek, şifacı kadın) da artık büstle dolar.
- `js/sahne.js`: `kisiYukle`, `kisiUrl`, `npcYuz`/`npcBas` REV04 önce; `html.r4c-npc|yoldas|rozet`.
- `js/ui-diyalog.js`: REV04 portresi etkinken göz/ağız kare canlandırması çalışmaz (`npc-kare-png.js` eski portreye hizalı).
- `js/ui-town.js` (`shopFace`), `js/ui-ahir.js` (`gp` sarmalayıcı, geç inişte bir kez yeniden çizim), `js/ui-sinif.js` (`yrozet`).
- `css/p35-v16.css` sonu "REV04 kişi katmanı": eski Kragmir yüzüne özgü `saturate/scale` düzeltmeleri yeni yüzde kapalı; Ahır'da eski opak portreye özgü maske/`lighten`/parlatma yeni yoldaşta kapalı; rozet ve NPC büstü yuvaları.
- Geri alma: `?r4=0`, `?r4_kahraman=0`, `?r4_yuz=0`, `?r4_npc=0`, `?r4_yoldas=0`, `?r4_rozet=0` (ve `dd_r4…='0'`).

## 4. Gerçekten görülen ekranlar

| Ekran | 880×406 | 667×375 |
|---|---|---|
| Karakter oluşturma, 2 halk × 4 sınıf × 2 cinsiyet + yüz seçici | görüldü (16 çekim) | görülmedi |
| Karakter seçme | sancak büyücü K, ocak şifacı E | ocak büyücü E |
| Ana ekran HUD kartı, Profil, Karakter penceresi, VS | sancak büyücü K / suikastçı K / savaşçı E; ocak şifacı E / suikastçı K | ocak büyücü E, sancak şifacı E |
| Meydan rakipleri, Sıralama listesi | iki halk | ocak |
| Savaş HUD yüzü | ocak suikastçı K, sancak savaşçı E | sancak şifacı E |
| NPC: Yashka diyaloğu, Halvor diyaloğu (doğrudan `diyalog()` çağrısı), Tüccar Halvor, Silah / Zırh / Takı satıcısı | iki halk | ocak: Yashka, Tüccar, Silahçı · sancak: Halvor diyaloğu (Zırh/Takı yalnız 880) |
| Ahır (at, kurt vitrini; diğerleri satır küçük resmi) | iki halk | iki halk |
| Uzmanlık yolu (Suikastçı: Ağu/Nişancı; Şifacı: Otacı/Bozan; Büyücü eski) + Yol seç kutusu | görüldü | Büyücü (eski yedek) |
| Ayarlar canlı önizleme, Han (değişmedi), Maden | görüldü | görüldü |
| Geri alma: bütün kategoriler kapalı ↔ `?r4=0` piksel karşılaştırması (ocak şifacı E; oluştur, seç, profil, karakter, Ahır, Yashka, Tüccar, Silahçı, VS) | fark yalnız canlı parçacık / rastgele NPC sözü | yapılmadı |

Bütün koşularda JS/konsol hatası 0; `DD_R4.durum().hatalar` boş.

## 5. Kalan kusurlar ve görülmeyenler

- Savaşta kahraman birimi eski çizim: 12 kahramanda savaş dışı (yeni kişi) ile savaş içi (eski kişi) farklı. Savaş HUD'undaki yüz yeni. Kapsam dışı bırakıldı (sonraki adım).
- `sancak.priest.m`: ayak altındaki pişmiş açık gri zemin lekesi duruyor (dışa açık; temizlenmedi).
- Büyücü büstlerinde sol kenarda asa alevinin kesik parçası görünüyor (Meydan kartı, VS).
- Büstler 276×368 kaynak çözünürlüğünde; VS panelinde dpr 1'de net, gerçek telefonda (dpr 2,66) ölçülmedi.
- Sınıf × halk cinsiyetsiz `PORTRE` yedekleri (`heroImg`/`heroArt`: Kadro, rapor, bazı listeler) eski çizim; bu ekranlar ayrıca açılıp bakılmadı.
- Sv.45+ erkek Savaşçı T3 çizimi: Savaşçı eski kaldığı için dokunulmadı.
- Harita üstü NPC figürleri (`p23-npc`) eski; Halvor/Yashka harita figürü ile yeni portre aynı kişi olarak okunuyor ama üslup farklı.
- Ahır: şahin, aslan, domuz, ejder vitrini büyük boyda görülmedi (yalnız satır küçük resmi). Vitrindeki yoldaş, sahneye boyalı seyis figürünün önünde duruyor.
- Öğreticideki gerçek Halvor akışı (satın alma adımı) oynanmadı; diyalog doğrudan çağrıyla görüldü.
- Karakter oluşturma 667×375'te ve EN dilinde görülmedi. Kayıtlı çok karakterli hesap listesi görülmedi.
- `test/` koşucuları (dosya sınırı, statik denetimler) bu iş için çalıştırılmadı.
