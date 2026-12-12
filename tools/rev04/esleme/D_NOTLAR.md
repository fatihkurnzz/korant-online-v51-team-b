# REV04 — Kategori D (kahraman, yüz, NPC, yoldaş, uzmanlık rozeti) analiz notları

12.12.2026 · Yalnız analiz. `oyun-son/` değiştirilmedi, paketleyici çalıştırılmadı, commit yok.
Eşleme tablosu: `tools/rev04/esleme/karakter.json` (71 satır). `<KOK>` = `/tmp/claude-0/s/333146627877/scratchpad/rev04/kok`.
Kontak föyleri ve ölçüm betikleri: `/tmp/claude-0/s/333146627877/scratchpad/rev04/ajan_d/` (`*.png`, `arac/*.py`, `env.json`, `beyaz.json`).
Hükümler gerçekten bakılan görsellere dayanır (16 kahraman tam boy + portre, 20 yüz, 21 NPC tam boy + portre, 6 yoldaş, 8 rozet, 3 TABAN paftası). 128 px türevler ve PNG ikizleri tek tek görülmedi; boyut/biçim/alfa/sha ile ve 2 kahramanda delik ölçümüyle doğrulandı.

## 1. Sayımlar

| Tür | Satır | UYGUN | SUPHELI | UYUMSUZ |
|---|---|---|---|---|
| kahraman | 16 | 8 | 6 | 2 |
| yuz | 20 | 19 | 1 | 0 |
| npc | 21 (13 kanonik + 8 eşlenmemiş yeni rol) | 6 | 10 | 5 |
| yoldas | 6 | 3 | 3 | 0 |
| rozet | 8 | 3 | 4 | 1 |
| **toplam** | **71** | **39** | **24** | **8** |

Kaynak dosya doğrulaması (kapsamdaki 392 dosya): hepsi açılıyor, uzantı = gerçek biçim (PNG/WEBP), büyük-küçük harf tutarlı.
Tablodaki 377 kaynak/türev yolunun 374'ünün sha256'sı paketlerin `SHA256SUMS.txt` kayıtlarıyla birebir; 3 TABAN yolu (Safir Aslan) `SHA256SUMS.txt` içinde o yolla yok (yalnız `TEK_PAKET_DOSYA_ESLEME_VE_SHA256.csv`'de geçiyor) — karşılaştırılamadı, sha tabloda kayıtlı.

Kaynak boyutları:
- Kahraman: `full_768` 768×768, `full_512` 512×512, `portrait_256`, `portrait_128`; hepsi RGBA; PNG + WebP (16 × 8 = 128 dosya).
- Yüz: 256×256 ve 128×128, **RGB (alfa yok)**, yalnız WebP (40 dosya).
- NPC ek3 (P031–P035): 768/512 kare + 256/128, RGBA, PNG + WebP. NPC ek4b (10) ve KAPANIS (6): tam boy **576×768 / 384×512** (3:4), portre 256/128, RGBA, yalnız WebP.
- Yoldaş P061–P065: ek3 ile aynı. Safir Aslan: yalnız TABAN'da 512 ve 1024.
- Rozet: 256/128 RGBA, PNG + WebP.

## 2. Mevcut karakter/NPC görsel hattı (dosya:satır)

### 2.1 Oyuncu kahramanı — tam boy (16) ve yüz (20)
- Kaynak: `oyun-son/js/karakter-png-veri.js` (base64; üretici `_tasarim/araclar/karakter-gom.py` — eski tek dosya biçimini yazar, bkz. `js/karakter-png.js:1-3`).
- Yayın: `tools/paket/paketle.mjs:172` (`IKILI` → `KAR`, tür `dosya`) → `img/ik/kar/<anahtar>.webp` + `js/ikili-dizin.js` `KAR` (36 anahtar; üretilmiş, elle düzenlenmez).
- Boyut: tam boy **512×768 RGBA**; yüz **176×176 RGB**.
- API: `js/karakter-png.js:6` `BOX` (512×768 tuvalde görünür kutu; ayak hizası y1), `:36-38` `sprKey/sprUrl/sprBox`, `:40` `yuzUrl`.
- Kullanım: `ui-olustur.js:132` (yüz düğmeleri 44×44), `:158,170` (tam boy); `ui-karakter.js:58,66,87`; `ui-kahraman.js:44,47` (Karakter penceresi `.kx-hero2b`); `ui-hub.js:753-755` (profil kartı: `sprBox` üst %58 kırpım); `ui-battle.js:167` (VS yedeği); `ui-ayarlar.js:87`; `ui-sahne.js:16` (Maden); `combat.js:431` (savaş HUD yüzü `img.yuz2b`); `karakter-onyukle.js:25`.

### 2.2 Oyuncu portreleri
- **V15 portreleri** (asıl görünen): `img/p35/v15-portre-<halk>.bin`, anahtar `portre-<savasci|suikastci|buyucu|sifaci>-<erkek|kadin>`, **640×854 RGBA**, üretici `tools/p35/v15_paketle.mjs`, dizin `js/p35-v15-dizin.js`. Elentha 8, Kragmir 6 (büyücü-erkek ve şifacı-kadın bilerek yok, `ui-hub.js:355`).
  Kullanım: `ui-hub.js:361,500,563,763` (HUD oyuncu kartı, profil), `ui-battle.js:166` (VS), `ui-meydan.js:25` (Meydan rakipleri), `ui-social.js:27` (sıralama/sohbet listeleri).
- **PORTRE** (yedek, cinsiyetsiz, sınıf × halk): `js/portre-png.js` (`p345-gom.py`) → `paketle.mjs:173` → `img/ik/portre/`; 24 görsel: `<sınıf>.<halk>` 192×192, `:f` 300×400, `art.` 450×600. `js/portraits.js:24` → `ui-core.js:166 heroImg`, `:176 heroArt` → `combat.js:433`, `ui-rapor.js:13`, `ui-party.js:51`, `ui-meydan.js:114`, `ui-social.js:293`, `ui-esya.js:194`, `ui-kalicilik.js:155`, `ui-hub.js:790`.
- Sv.45+ Savaşçı (yalnız erkek) T3 çizimi: `js/p26-savas-png.js`, `yaratik2d.js:98-108`, `ui-kahraman.js:43`, `ui-battle.js:167`.

### 2.3 Savaş kahramanı (çok pozlu)
- Kaynak: `js/b2d-sancak.js`, `js/b2d-ocak.js` (`_tasarim/araclar/b2d-gom.py`); anahtarlar `savasci|suikastci|buyucu|sifaci`-`kadin|erkek`; **7 poz**: `bekleme, saldiri-hazirlik, saldiri-vurus, buyu, vurulma, yere-dusus, zafer`; **384×512 RGBA WebP**, zemin çizgisi alttan 64/1448; çizimler sağa bakar.
- Yayın bölme: `paketle.mjs:220-236` → `js/b2d-<halk>-k-<kahraman>.js` + `b2d-<halk>-y.js`.
- Motor: `js/savas-birim2d.js:16-17` (SINIF/SILAH), `:34-49` `cozum`, `:58` `KIMLIK_SAVAS` (Yashka), `:62-66` `OLCU`, `:95` yön, `:107-115` `set(poz)`, `:148-200` hareketler (`moveTo, swing, whirl, castSpell, raiseArms, shoot, stomp, hit, die`); paket yükleme `js/yaratik2d.js:69-76`.

### 2.4 NPC'ler
- **Diyalog portreleri**: `js/gorsel-png.js` (`_tasarim/araclar/gom.py tarif/gorsel.json`) → `paketle.mjs:176-178` (`dosyaMi` içindeki **sabit ad listesi**: nessa, bran, lira, corin, maelis, halvor, thrak, yashka, edran, volgar) → `img/ik/gorsel/<ad>.webp` **528×704 RGBA** (belden yukarı) ve `<ad>-yuz.webp` **192×192**.
  `js/sahne.js:45 npcYuz`, `:77 npcBas`; `js/ui-diyalog.js:17,23`.
  Canlı çağrılar: `ui-hub.js:95` (edran/volgar), `ui-anit.js:12` (yashka), `ui-ogretici.js:25,32,46-50,82` (halvor, bran, nessa), `ui-town.js:333` (maelis), `ui-kalicilik.js:475,478` (lira anlatıcı). **corin ve thrak için bugün diyalog çağrısı yok** (yalnız harita figürü).
- **Göz/ağız kareleri**: `js/npc-kare-png.js` (`p34-gom.py`; corin, edran, halvor, lira, maelis, thrak, volgar, yashka) — 528×704 tuvalde piksel koordinatlı kırpımlar; `ui-diyalog.js:42-58`.
- **Satıcı portreleri**: `js/p24-ekran-png.js` → `paketle.mjs:180` → `P24['npc_silahci'|'npc_zirhci'|'npc_takici']`, **512×512 RGB opak (arka planlı)**; `ui-town.js:128-130,137,167`.
- **Harita figürleri**: `js/p23-npc-png.js` (`tools/p23-sehir-paketle.py`), her figür `_1`, `_2` (256×256) + `_golge` (128×128): corin, edran, halvor, iksirci-kragmir, lira, maelis, thrak, tuccar-kragmir, volgar, yashka; `hub2d.js:159-164` `NPC_HAR`, `:316` `S2_CARSI_FIGUR`.
- **Han**: `img/p28/han_hanci.webp` (256×256, `js/gp-p28-han.js`, `tools/dosya/gorsel_paketle.mjs`) `ui-han.js:36`; V15 `han-hanci@sancak|ocak` 900×1100 `ui-han.js:49-52`.
- Sözler/ses: `js/npc-soz.js`, `js/npc-ses.js`, `js/ses-v51-harita.js` (görsel taşımaz).

### 2.5 Yoldaşlar (Ahır)
- `shared/ahir.js:25-43` `COMPANIONS`: `elentha_at, elentha_sahin, elentha_aslan, kragmir_kurt, kragmir_domuz, kragmir_ejder`; `img: 'img/p28/pet_<id>.webp'`.
- Görsel: `js/gp-p28-ahir.js` (`tools/dosya/gorsel_paketle.mjs`), **512×512 RGB opak portre**; `js/gorsel-paket.js gp()`; `ui-ahir.js:88,104,114`. Savaşta yoldaş çizimi yok.

### 2.6 Uzmanlık rozetleri
- `shared/paths.js:16-25` `PATHS` (sur, yaran, agu, nisanci, otaci, bozan, alaz, boran).
- **Bugün ayrı rozet görseli yok**: `ui-sinif.js:21` `sigil(k)` yolun bir yeteneğinin simgesini kullanır (`:53, :77, :101`). Diğer yerlerde yalnız metin (`ui-kahraman.js:40,51`, `ui-party.js:61,114`, `ui-yetenek.js:47-64`). Kart çerçevesi V16: `css/p35-v16.css:92-93`.

## 3. Kaynak ↔ kimlik eşlemesi (özet; ayrıntı karakter.json)

- 16 kahraman: `hero_<halk>_<sınıf>_<m|f>_*` → `KAR['<halk>.<sınıf>.<m|f>']` ve savaş birimi `b2d-<halk>['<savasci|suikastci|buyucu|sifaci>-<erkek|kadin>']`. Ad eşlemesi birebir, eksik yok.
- 20 yüz: `yuz.<halk>.<m|f>.<0-4>_256.webp` → `KAR['yuz.<halk>.<m|f>.<n>']`. Birebir.
- NPC: kanonik JSON'daki 13 kimlik eşlendi. `ANA_PAKET/` öneki = `EK_URETIM/`; öneksiz yollar = `KAPANIS/`. **`npc_takici`: JSON'daki `P035_npc_takici_*` dosyaları yok; gerçek dosya `P035_npc_taki_saticisi_full_768.webp` / `_portrait_256.webp` (var, WEBP, RGBA, 768×768 / 256×256).** Diğer 12 kimliğin yolları aynen var.
- Kanonikte olmayan 8 yeni rol: iksirci (Elentha), hancı (Elentha P033, Kragmir), madenci (Elentha P034, Kragmir), ahır ustası (Kragmir), demirci/Örs, karaborsa kaçakçısı.
- Yoldaş: P061→elentha_at, P062→elentha_sahin, P063→kragmir_kurt, P064→kragmir_domuz, P065→kragmir_ejder; elentha_aslan → `TABAN/02_PARTI_A_DESTAN_SAFIR_ASLAN/04_Yoldas_Safir_Aslan_512.webp`.
- Rozet: kanonik JSON'a göre sur→warrior_sur, yaran→warrior_yaran, agu→rogue_agu, nisanci→rogue_nisanci, otaci→priest_kutsama, bozan→priest_lanet, alaz→mage_ates_yildirim, boran→mage_buz.

### Boyut türevi → kullanım noktası
| Kullanım | Bugün | Uygun yeni türev | Not |
|---|---|---|---|
| Karakter oluştur/seç, Karakter penceresi, Maden, ayarlar | 512×768 + BOX | `full_768` (kırpılıp 512×768'e oturtulur) | figür 768'de ~716 px boy; 512×768 tuvalde ~700 px'e sığar, BOX yeniden ölçülür |
| Savaş birimi | 384×512, 7 poz | `full_512` (384×512'ye oturtulur) | tek poz var; §4 |
| HUD kartı / VS / Meydan / listeler | V15 640×854 büst | `full_768`'in üst yarısı ya da `portrait_256` | portrait_256 küçük ekran için yeter; VS büyük alan için 640×854'e göre düşük çözünürlük |
| Savaş HUD yüzü, yüz seçici | 176×176 | yüz `_256` (içe kırpılarak) / `_128` | pişmiş taş çerçeve |
| Diyalog portresi | 528×704 | NPC `full_768` (576×768 ya da kare) | belden yukarı kırpım ya da tam boy; CSS `.dlg-por` kontrol |
| Pencere başlığı NPC yüzü | 192×192 | `portrait_256` / `-yuz_256` | saydam büst; opak zemin gerekir |
| Satıcı (P24) | 512×512 opak | `-yuz_256` / `portrait_256` + zemin | |
| Ahır kartı/vitrin | 512×512 opak | `full_512` (yoldaş) + kart zemini | aslan yalnız 512 |
| Uzmanlık rozeti | yok | `_128` (liste), `_256` (karşılaştırma kartı) | yeni kullanım noktası |

## 4. Savaş pozu geçiş önerisi (poz motoru korunur)

Yeni pakette kahraman başına **tek duruş** var; 7 pozluk set yok. 00_BASLA §4 "poz motorunu silme, tek sprite teknik yedek" der. Öneri:

1. **Veri biçimini değiştirme.** `b2d-<halk>.js` içinde aynı anahtarlar (`savasci-erkek` …) kalır; yalnız `bekleme` anahtarı yeni sprite ile doldurulur (384×512, ayak çizgisi alttan 64/1448 oranında → `OLCU.hero.taban` aynı kalır). `savas-birim2d.js:110` zaten eksik pozda kahraman için `bekleme`'ye düşer; kod değişmeden çalışır, eski poza sıçrama olmaz (eski pozlar aynı kayıtta bırakılmazsa).
2. **Karışık kimlik yasağı.** Bir kahramanda yeni `bekleme` + eski `saldiri-vurus` bırakılırsa vuruş anında eski karaktere sıçrar. Kahraman kaydı ya tümüyle yeni (tek poz) ya tümüyle eski olmalı; `b2d-gom.py` türevinde kahraman başına bayrak (`rev04: true`) ile fail-closed denetim.
3. **Poz çeşitliliğini kodla geri ver** (yalnız `spec.hero && !d['saldiri-vurus']` dalında, `savas-birim2d.js`):
   - `swing/whirl` (`:156-163`): hazırlıkta `tilt −0.10`, `lunge −0.25`; vuruşta `tilt +0.14`, `lunge 0.55`, `mesh.scale.x` %4 esneme.
   - `castSpell/raiseArms` (`:164-170`): `hop 0.06` + `mesh.scale.y 1.03` + sınıf renginde kısa parlama (`mat.color` çarpanı, `flash` düzeneğinin eşi).
   - `hit` (`:181-191`): mevcut kırmızı parlama + geri savrulma yeter; `tilt` −0.08 → −0.12.
   - `die` (`:192-200`): kahramanda `yere-dusus` yoksa yaratık dalındaki `tilt −0.5, hop −0.05` uygulanır (bugün yalnız `!this.hero`).
   - `zafer` (`cheer`): `hop` 0.12 iki kez.
   - VFX: EK_URETIM/08 ve KAPANIS/05 katmanları (`vfx_hit_recoil_flash`, `vfx_guard_ward_ring`) — kategori D dışında, ilgili ajanla eşlenmeli.
4. **Yön.** Mevcut kahramanlar sağa bakar (`:95`); yeni sprite'lar önden simetrik. Çevirme (`scaleX −1`) asimetrik parçaları (kalkan/topuz eli, tek omuz pelerini) aynalar; sağ tarafta duran rakip parti için kabul edilebilir ama **kalkan hep "dış" tarafta kalmaz**. Kimlik bazlı not gerekir (şifacılar: kalkan görselin sağında).
5. **Geri alma.** Eski 7 pozlu setler kaynakta (`git`) durur; kategori bayrağı ile (`dd_rev04_kahraman='0'`) eski paket adı seçilebilir (`yaratik2d.js:76` paket adı çözümü tek nokta).
6. **Yashka** (`savas-birim2d.js:58`): `yashka-saman` anahtarı bugün de yok, yedek `sifaci-kadin`. Yeni `ocak.priest.f` genç ork kadın; Yashka'nın savaşta yaşlı şaman görünmesi için P031 `full_512` tek poz olarak `yashka-saman` anahtarına konabilir (aynı tek-poz kuralıyla). `test/icerik/yashka_kimlik.mjs` + `yashka_varlik.json` güncellenmeli.
7. **T3 (Sv.45+ erkek Savaşçı)**: `p26` çizimi yeni kimlikle uyuşmaz → REV04'te `T3.art` boşaltılmalı ya da bilinçli korunmalı (`yaratik2d.js:98`), yoksa 45. seviyede karakter eski görünüme sıçrar.

## 5. Gerçek kusurlar (kimlik bazında; hepsi bakılarak)

### Kahramanlar
- **`ocak.warrior.f` — UYUMSUZ.** Alfa bozuk: 280 iç delik (3.611 px), opak alanın %19'u yarı saydam, gövde ayrık parçalara bölünmüş, zırh kenarında gri-beyaz saçak. 768/512/portre ve PNG ikizleri aynı. Ayrıca çift elli balta, kalkan yok.
- **`sancak.warrior.f` — UYUMSUZ.** Alfa bozuk: 92 delik (948 px), %11,8 yarı saydam, bacak/etek yenmiş, kılıç çevresinde koyu hale. Kalkansız çift elli kılıç (paket notu bunu bilerek yaptığını söylüyor).
- **Dört savaşçının hiçbiri kılıç+kalkan değil.** Elentha erkek/kadın: çift elli büyük kılıç. Kragmir erkek/kadın: çift elli balta. Kaynağı onaylı TABAN pilot paftası (P026 Elentha Savaşçı = büyük kılıç, P030 Kragmir Savaşçı = balta). "Savaşçı kılıç+kalkan" kuralıyla çelişki; karar gerekir (mevcut savaş çizimleri kılıç+kalkan).
- **`sancak.priest.m`**: ayak altında pişmiş opak beyaz-gri zemin lekesi; göğüste küçük delikler.
- **`sancak.priest.m/f`**: kalkandaki kartal **tek başlı** (kural: altın çift başlı kartal). Önlükte güneş motifi (10.12.2026 "kuş+güneş arması kaldırıldı" kararıyla, `js/sahne.js:61`, çelişebilir).
- **`sancak.priest.f`**: topuz çevresinde opak açık sarı hale; 54 delik (939 px).
- **`sancak.mage.m/f`**: mor-bordo palet, Elentha mavisi yok; kadın büyücü yüzü erkeğe çok yakın.
- Kragmir kahramanlarının 8'i de **yeşil tenli** (doğru). Kragmir şifacı kalkanında alevli kızıl dikey göz (doğru). Hiçbir kahramanda haç yok.
- Portre türevleri: `sancak.warrior.f` (kılıç lekesi), `ocak.warrior.f` (bozuk), `sancak.mage.m` (sol kenarda başıboş çizgi), `ocak.mage.f` (sağ kenarda kesik alev), `sancak.rogue.f` (sola kayık).
- **Kimlik sürekliliği**: 16 kahramanın tamamı mevcut çizimlerle "aynı kişi" değil (zırh, renk, silah, yüz farklı; duruş 3/4 sağdan öne döndü). V15 portreleri de (640×854) farklı kişiler → kahraman tam boyu değişip V15 portresi kalırsa HUD/VS'de iki ayrı karakter görünür. Birlikte değişmeli.

### Yüzler
- 20 yüzün hepsinde **pişmiş taş çerçeve**; RGB opak. Kragmir 10 yüz yeşil tenli. `sancak.f.4` soluk/beyaz saçlı/kapüşonlu (üslup ayrık). Mevcut yüzlerle aynı kişiler değil; seçilen yüz ile tam boy gövdenin yüzü ilişkisiz (bugün de öyle).

### NPC'ler
- **`bran` — UYUMSUZ**: "Küçük Bran" erkek çocuk; yeni görsel yaşlı zırhlı asker. + opak beyaz kalıntı.
- **`nessa` — UYUMSUZ**: kurtarılan küçük kız; yeni görsel yetişkin kadın.
- **`maelis` — UYUMSUZ**: İksirci; yeni görsel parşömenli yaşlı kâtip.
- **`corin` — UYUMSUZ**: 16.329 px temizlenmemiş opak beyaz blok + komşu figür parçası; sivri kulaklı (elf) — Elentha insan.
- **`edran` — SUPHELI**: genç kral → yaşlı, ak sakallı, sivri kulaklı kral.
- **`volgar` — SUPHELI**: taçlı yaşlı ork kral + çekiç → boynuzlu miğferli "başbuğ" + balta.
- **`lira` — SUPHELI**: izci prenses (yay) → meşaleli rahibe.
- **`thrak` — SUPHELI**: hafif izci → ağır zırhlı mızraklı.
- **`npc_silahci` / `npc_zirhci` — SUPHELI**: kol-gövde arası opak beyaz bloklar (3.087 / 1.197 px).
- **ek4b kesim kusurları**: `iksirci` (8.369 px komşu teber parçası; portre küçük/kayık), `kragmir_hanci` (8.895 px komşu parça), `kragmir_madenci` (2.770 px beyaz), `kragmir_ahir_ustasi` (3.799 px beyaz), `demirci_ors` (2.002 px beyaz).
- Temiz ve kimliği sürekli olanlar: `halvor`, `yashka` (yaşlı ork kadın şaman korunmuş), `npc_takici`, hancı Elentha (P033), madenci Elentha (P034), kaçakçı.
- Hiçbir NPC'de haç görülmedi. Bütün Kragmir NPC'leri yeşil tenli.

### Yoldaşlar
- `elentha_at`: ak at → doru at (renk kimliği değişti).
- `kragmir_ejder`: kanat/baş çevresinde beyaz artık lekeleri.
- `elentha_aslan`: yalnız TABAN; "1024 Master" içinde aslan 402×410 px (512 sürümü daha büyük figür); 768/portre türevi yok.
- Tümü eyerli "binek" olarak çizilmiş (pafta adı "Binekler"); oyunda rol "yoldaş" — metinle çelişmiyor ama not.

### Rozetler
- **`boran` → `mage_buz` — UYUMSUZ**: Boran Bilgesi yıldırım yoludur; rozet buz tacı.
- `alaz` → `mage_ates_yildirim`: ateş + şimşek birlikte (iki yolun elementi tek rozette).
- `otaci` → `priest_kutsama`: tuvalin %18'i; öbürleri ~%72 (ölçek tutarsız).
- `nisanci`: iç baklava alanı opak siyah dolgu.
- `bozan` → `priest_lanet`: zincirli dikey göz, Kragmir armasıyla karışır.
- Hiçbir rozette haç yok.

## 6. Açık gerçek sanat eksikleri

1. Kahraman savaş pozları (16 × 6 poz) yok — kod devinimiyle karşılanmalı (§4).
2. `ocak.warrior.f` ve `sancak.warrior.f` için temiz alfalı görsel yok (geçici yedek: mevcut çizim).
3. Kılıç+kalkanlı savaşçı görseli yok (4 kimlik).
4. Çocuk Bran ve çocuk Nessa portresi yok; İksirci Maelis, izci Lira, genç Edran, taçlı Volgar, insan Corin için kimliği sürdüren görsel yok (geçici yedek: mevcut G4 portreleri).
5. NPC göz/ağız kareleri (8 NPC) yeni portreler için yok.
6. Harita figürleri (2 kare + gölge, 10 figür) ve `npc-iksirci-kragmir`, `npc-tuccar-kragmir` karşılığı yok.
7. Yashka savaş pozları ve pazar figürü yok.
8. Yıldırım (boran) rozeti yok.
9. Elentha ahır ustası yok; Safir Aslan 768/portre türevi yok.
10. V15 boyutunda (640×854) yeni kahraman büstü yok; `portrait_256` büyük VS alanı için düşük çözünürlük.
11. Çift başlı kartallı Elentha şifacı kalkanı yok.

## 7. Tuzaklar

- `js/ikili-dizin.js`, `img/ik/**`, `js/b2d-<halk>-k-*.js`, `js/gp-*.js`, `js/p35-v15-dizin.js` üretilmiş dosyalardır; kaynak modül + üretici değişmeli.
- `paketle.mjs:187-201` `ikiliUret`: yalnız **WebP** kabul eder (RIFF/WEBP imzası), base64 gidiş-dönüş denetler; PNG gömülürse derleme durur. Kaynak WebP baytları aynen kullanılabilir (yeniden kodlama gerekmez) ama tuval oranı değişeceği için kırpma şart → yeniden kodlama kaçınılmaz, kalite ayarı kaydedilmeli.
- `paketle.mjs:177` NPC ad listesi sabit regex; yeni NPC anahtarı (ör. `iksirci`, `demirci`) eklenirse `dosyaMi` güncellenmezse yetenek simgesi paketine ("y-temel") düşer.
- `karakter-png.js:6` `BOX` elle/araçla ölçülmüş sabit tablo; görsel değişip BOX değişmezse oluşturma/seçme/profil kırpımları kayar (`ui-hub.js:755`, `ui-olustur.js:170`, `ui-karakter.js:66`).
- VS ve savaş HUD CSS'i mevcut çizime göre ayarlı: `css/b3-g2.css:651,837-842,1084,1232-1420,1712-1715` (`transform: scale`, `clip-path`, `object-position`), `:2007` Kragmir yüzüne `saturate(1.6)` süzgeci (yeni yeşil ten aşırı doyabilir). `css/b3-g4.css:426-428,1017`.
- Yeni tam boylar **kare tuval** (768×768; ek4b/KAPANIS 576×768). Mevcut 2:3 / 3:4 kutulara doğrudan konursa figür küçülür.
- Yeni `portrait_*` dosyaları yüz kırpımı değil, alt kenarı sert kesilmiş saydam büsttür; `.npc-yuz` gibi yuvarlak/çerçeveli küçük alanlarda zemin ve kırpım ister.
- `npc-kare-png.js` koordinatları eski portreye göre; portre değişirse göz/ağız yanlış yere çizilir (`ui-diyalog.js:52`: `clearRect` + `drawImage`).
- `test/icerik/yashka_kimlik.mjs` / `yashka_varlik.json` Yashka görsel kimliğini denetler.
- Kanonik JSON'un `corin → garnizon komutanı`, `volgar → başbuğ`, `edran → kral`, `maelis → elentha_maelis` eşlemeleri dosya düzeyinde doğru, kimlik düzeyinde değil; dosya eşleşmesi semantik PASS sayılmamalı.
- `npc_ortak_demirci_ors` ile `npc_silahci` neredeyse aynı adam; ikisi ayrı ekranda kullanılırsa karışır.
- TABAN/01_PILOT_80_V4 paftaları (P026–P030, P031–P035, P061–P065) 2720×1530 opak tanıtım levhasıdır (kaideli, yazılı); bağımsız grafik olarak kullanılamaz, yalnız niyet referansı.
- Yayın dosya sınırı (≤511): `img/ik/kar` 36, `img/ik/gorsel` NPC 20 dosya zaten sayımda; yeni NPC rolleri ayrı dosya olursa sayı artar — paket (.bin) biçimi tercih edilmeli.
- Kanonik JSON "30 MB sınırı kaldırılmıştır" der; 00_BASLA §2 bunu geçersiz sayar.
