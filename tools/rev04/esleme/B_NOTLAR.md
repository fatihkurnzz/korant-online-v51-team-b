# REV04 K03 (kategori B) — yaratık/boss savaş sprite'ları ve VFX: analiz notları

12.12.2026 · yalnız analiz ve eşleme; `oyun-son/` değiştirilmedi, paketleyici çalıştırılmadı, commit yok.
Eşleme tabloları: `tools/rev04/esleme/yaratik.json` (146 satır), `tools/rev04/esleme/vfx.json` (20 efekt + 1 diğer).
Kaynak kökü (`KOK`): `/tmp/claude-0/s/333146627877/scratchpad/rev04/kok`. Ölçüm betikleri ve kontak föyleri (geçici):
`/tmp/claude-0/s/333146627877/scratchpad/rev04/ajan_b/` (`olc.py`, `yaz.py`, `vfxyaz.py`, `foy_1..7.jpg`, `vfx_foy.jpg`, `kars1.jpg`, `zoom1.jpg`, `zoom2.jpg`).

Görülen görseller: 146 sprite'ın tamamı 320 px kontak föyünde; 22 sprite ayrıca tam çözünürlük kırpımda; 12 kimlik mevcut çizimle yan yana;
20 VFX + Karadun V2 siyah ve gri zeminde. Görülmeyen: 128/256 px türevler (yaratıklarda zaten yok), Karadun V2'nin 128/256 türevleri.

## 1. Sayımlar

| Kalem | Değer |
|---|---|
| Oyun kimliği (`shared/zones.js MOBS`) | 146 |
| `YARATIK` tablosu ↔ MOBS farkı | 0 (iki yönde de eksik yok) |
| Kaynak sprite (TABAN/16 48 + 17 48 + 18 50) | 146, hepsi WebP RGBA; 122 adet 512×512, 24 adet 768×768 |
| MANIFEST `Kaynak_ID` ↔ oyun kimliği | 146/146 birebir (ad dönüşümü gerekmedi) |
| Boss (`boss: true`) | 24 — 768 px olan 24 dosya tam bu 24 kimlik |
| Kapı kaptanı (`captain: true`) | 7 (cannibal_bandicoot, snatcher, hobgoblin, skeleton_champion, stinger, ash_knight, kristalbekci) |
| Gerçek fazı olan boss | 23 (20 tek fazlı, 3 iki fazlı); fazsız boss: tepegoz |
| Doğal yön: sola / sağa / cepheden | 38 / 40 / 68 |
| Alfa tabanı (ayak_y) aralığı | 0,818 – 0,961; 9 kimlik < 0,90 |
| Saf beyaz opak leke taşıyan sprite | 86 (22'si büyütmede gözle doğrulandı, 64'ü yalnız otomatik) |
| Tür/kimlik sapması | 5 ağır (nightmare, dark_mare, shade_mare, erlik, bozdag) + 9 üslup/ayrıntı notu |
| Kaynak toplam bayt (146 WebP) | 10.434.870 |
| VFX | 16 (EK_URETIM/08) + 4 (KAPANIS/05) = 20; 2 dosyada ad/içerik uyuşmazlığı |

MANIFEST tuzağı: üç `MANIFEST.csv` de `Dosya` sütununda `.png` yazıyor; klasörlerde yalnız `.webp` var (aynı kök ad). Eşleme kök adla yapıldı.

## 2. Mevcut çizim hattı (dosya:satır)

### 2.1 Kimlik → çizim
- `oyun-son/js/yaratik2d.js:12` `YARATIK`: `kimlik → [paket, anahtar, renk çarpanı]`. Paketler: `halk` (oyuncunun halk dosyası, 4 bandikut), `y1..y4`
  (bölge), `yb` (ana bosslar + eski ejder anahtarları), `p26` (giant_golem→`kul-lordu`, mana_predator→`kadim`), `o1..o4`, `ob` (V51: 39 özgün tür).
- `yaratik2d.js:5` `V51Y` bayrağı (`?v51y=0` / `dd_v51y='0'`): kapalıyken 39 tür eski renk çarpanlı ortak çizime döner. Varsayılan açıkken
  etkin tabloda renk çarpanı kullanan tür kalmıyor (ölçtüm: 0).
- `yaratik2d.js:3-4` `B2D.on` (`?b2d=0` / `dd_b2d='0'`): bütün 2B çizimi kapatır, 3B'ye döner.
- Etkin paket dağılımı (146): y1 26, y2 26, y3 25, y4 17, yb 7, halk 4, o1 2, o2 1, o3 9, o4 23, ob 4, p26 2.

### 2.2 Paket biçimi ve tembel yükleme
- Her paket bir ES modülü: `export const B = { "<anahtar>": { boss?:1, bekleme, saldiri, vurulma, portre, [bekleme2, saldiri2, vurulma2] } }`;
  değerler base64 WebP. Normal yaratık 384×384, boss paketli tür 448×448, portre 128×128; p26 bossları bekleme 640×640, diğer pozlar 448×448.
- Kaynak dosya boyutları: y1 2,04 MB · y2 2,71 · y3 2,75 · y4 2,52 · yb 2,24 · o1 0,17 · o2 0,09 · o3 0,82 · o4 2,30 · ob 1,17 MB.
- İndirme: `yaratik2d.js:69` `paket(ad, anahtar)` → `import('./b2d-<ad>.js')`, sonuç `HAZIR[ad]`; p26 için `p26Paket()` (`:83`) + `p26Poz` (`:86`).
  Halk paketleri yayında bölünür (`tools/paket/paketle.mjs:220-234`: `b2d-<halk>-y.js` + kahraman başına `b2d-<halk>-k-*.js`).
- Önden ısıtma: `combat.js:293` `b2dYukle(...)` (`savas-birim2d.js:31 onYukle`), giriş perdesi `combat.js:204-222`; `savasOnYukle` `combat.js:11`.
- Üretim araçları (hepsi `oyun-son/_tasarim/araclar/`): `b2d-g3-gom.py` (y1–y4, yb), `v51-b2d-gom.py` (o1–o4, ob + 39 düzeltme; ayakları
  **yalnız dikey kaydırmayla** 384'te alttan 18 px, 448'de 21 px standardına oturtur; WebP q78, alpha_quality 85), `b2d-gom.py` (halk dosyaları),
  `tools/p26-savas-paketle.py` (p26), `tools/p23-savas-paketle.py` (p23 portreleri).
- Testler bu yapıya bağlı: `test/birim/v51_yaratik.mjs` (39 özgün tür `o*` paketinde, 4/7 poz, eski ortak anahtarlar duruyor, `?v51y=0` geri dönüş),
  `test/statik/dosya_siniri.mjs:62-65` (YARATIK'taki her paket yayın listesinde). Yayın dosya sayısı son ölçümde 508/511.

### 2.3 Savaşta birim
- `world.js:39`: `unit.b2d` varsa `new Birim2D(unit.b2d, unit.look, unit.side === 'A')`.
- `combat.js:312-313`: `b2dOf(...)` (`savas-birim2d.js:34 cozum`) → `lk.b2d = { ...b2, canli: u }`; yaratık ölçeği
  `0.8 × SCALE_MOB(1.15) × mobOlcek(2.12) × (elite 1.2) × (boss 1.15)` = **1,950** (boss **2,243**). Yani bugün kimlik başına ölçek YOK;
  boy farkı çizimin tuval içindeki doluluğundan geliyor (mevcut görünür boy oranı 0,38–0,88).
- `savas-birim2d.js:62-66` `OLCU`: mob düzlemi 3,0×3,0, boss 4,2×4,2, `taban = 48/1024` (ayak alttan %4,7 → ayak_y 0,953), `bas`/`gogus` sabit.
  Boss düzlemi `spec.boss = !!u.boss` ile seçilir (paketteki `boss:1` bayrağıyla değil): kaptanlar 448 px çizimle ama 3,0 düzlemde çizilir.
- Yön: `savas-birim2d.js:94-96` — "kahraman resimleri sağa, yaratıklar sola bakar"; düşman tarafında `mesh.scale.x = +1` (çevirme yok).
  `:131` nefes animasyonu her karede `scale.x = this.yon × …` yazar; `:132` lunge yönü ve `:133` eğim `this.yon`'a bağlı.
- Poz seçimi: `savas-birim2d.js:107-115 set(poz)`. Yaratıkta eşleme: `saldiri-hazirlik→bekleme`, `saldiri-vurus/buyu/zafer→saldiri`,
  `yere-dusus→vurulma`; poz yoksa `bekleme`; `evre2` açıksa `<poz>2`.
- 2. evre çizimi: `:118` — `d.bekleme2` varsa ve `U.phase > 0 || U.enrage > 0 || U.hp <= U.maxHp/2` olunca kalıcı açılır.
- Kod devinimi (poz resminden bağımsız, zaten var): `swing :156` (lunge −0,25 → +0,55), `whirl :163`, `castSpell :164`, `raiseArms :170`,
  `shoot :171`, `stomp :172` (hop + kamera sarsıntısı), `hit :181` (kırmızı parlama, geri savrulma, eğim, ağır vuruşta hitStop), `die :192`
  (eğilme + erime), `revive :203`, `cheer :208`, nefes `:130-131`, temas gölgesi `:68-79, :98-102, :126-129`, zemin tonu `:122-125`.

### 2.4 Arayüz portreleri
- `yaratik2d.js:114 mobCizim`, `:129 mobResim(id, full)`, `:137 hazirla`, `:152 boya` (renk çarpanı tuvalde), `:167 yerlestir` (`img[data-m2d]`).
  `full=false` → `portre` (128), `full=true` → `bekleme`. P23 istisnası: manticore, meganthereon (`:122-127`).
- `ui-core.js:160 mobImg` → Ansiklopedi, VS (`ui-battle.js:168`), aşama listesi (`ui-battle.js:66`), rapor (`ui-rapor.js:13`), baskın, klan, heykel
  (çağıranlar: ui-baskin, ui-battle, ui-esya, ui-hub, ui-kalicilik, ui-klan, ui-rapor, ui-social, ui-town).
- Savaş çerçevesi: `savas-birim2d.js:22 portre(u)`, `combat.js:432 mob2b`, boss kartı `combat.js:273`, boss çubuğu `combat.js:485-497`.
- Yeni kaynakta **portre yok**: 128 px portre her kimlik için sprite'tan türetilmek zorunda (baş bölgesi kırpımı kimlik başına ayrı).

## 3. Gerçek boss fazları (motor)

Motor: `shared/battle.js:1262-1267`. Öldürücü olmayan bir hasardan sonra `hp/maxHp <= phases[phase].at` ise: `phase++`, kalıcı `atkUp` (t:99),
zararlı etkilerin tümü silinir, bütün yetenek bekleme süreleri sıfırlanır, `ev.fx.push({ k: 'phase', u, text })`. Ek hasar/süre parametresi yok.
Öfke ayrı: `battle.js:356` (boss, `turns > enrageTurn`; `zones.js:163` boss savaşında 110) her tur `u.enrage++`; hasar `battle.js:1187-1192`
(`×(1+0,5×enrage)` ya da Dünya Baskını `ofke` tavanı). Sunum: `combat.js:642` (şerit + `EVENT_FX.phase` + kızıl parlama), `:833` (öfke yazısı),
`:273` ("N+1 evre"), `:485-497` (evre çentikleri).

| no | kimlik | ad | geçiş sayısı | eşik(ler) | tanım yeri |
|---|---|---|---|---|---|
| 29 | werewolf | Kurtadam | 1 | 0,5 | bestiary.js gate |
| 46 | lizardman_captain | Kertenkele Yüzbaşı | 1 | 0,5 | bestiary.js gate |
| 52 | giant_golem | Dev Golem | 1 | 0,5 | bestiary.js gate |
| 57 | tree_ghost_king | Ağaç Hayaleti Kralı | 1 | 0,5 | bestiary.js gate |
| 62 | meganthereon | Megantereon | 1 | 0,5 | bestiary.js gate |
| 71 | troll_king | Trol Kralı | 1 | 0,5 | bestiary.js gate |
| 76 | centaur_captain | Sentor Yüzbaşı | 1 | 0,5 | bestiary.js gate |
| 83 | harpy_queen | Harpi Kraliçesi | 1 | 0,5 | bestiary.js gate |
| 93 | manticore | Mantikor | 1 | 0,5 | bestiary.js gate |
| 106 | mana_predator | Mana Avcısı | 1 | 0,5 | bestiary.js gate |
| 116 | death_knight | Ölüm Şövalyesi | 1 | 0,5 | bestiary.js gate |
| 123 | lich | Liç | 1 | 0,5 | bestiary.js gate |
| 133–138 | 6 ejder (dünya bossu) | — | 1 | 0,5 | bestiary.js:181 (WORLD_BOSSES ortak) |
| 139 | devsolucan | Dev Solucan | 1 | 0,5 | zones.js:64 |
| 140 | erlik | Mareşal Marven | 1 | 0,5 | zones.js:68 |
| 141 | bozdag | Adsız, Tarikat Lideri | 2 | 0,6 · 0,25 | zones.js:71 |
| 142 | tepegoz | Tepegöz | **0** | — | zones.js:75 (faz tanımı yok) |
| 144 | lavyurek | Lav Yürek | 2 | 0,6 · 0,25 | zones.js:82 |
| 145 | karaduman | Kül Ağası Karadun | 2 | 0,66 · 0,33 | zones.js:85 |

Faz metinleri `yaratik.json` → `faz_metinleri`. Matris CSV'sindeki 146 "N/A" bu 23 boss için yanlıştır.

Mevcut görsel "2. evre" ile motor fazı aynı şey değil (bugünkü sapmalar):
- `tepegoz` fazsız ama `bekleme2` çizimi var → canı %50'ye inince görünüş değişiyor.
- `kristalbekci` boss değil (kaptan) ama `bekleme2` var → aynı %50 kuralıyla değişiyor.
- İki fazlı üç bossta çizim yalnız bir kez değişiyor (ikinci geçişin görsel karşılığı yok).
- `karaduman` 0,66'da, `bozdag`/`lavyurek` 0,6'da `phase>0` ile değişir; tek fazlılar 0,5'te faz ve can kuralı aynı ana denk gelir.

## 4. Ölçüm bulguları (PIL, alfa > 16)

- Yeni sprite'lar **ayağa hizalı değil, tuvale sığdırılıp ortalanmış**: uzun kenar tuvalin ~0,914'ü, kalan eksen ortalı. Bu yüzden yatay
  yaratıklarda ayak çizgisi yukarıda kalıyor.
- **M001 doğrulaması:** `small_bandicoot` yeni sprite alfa kutusu [22, 91, 490, 420] / 512 → ayak_y **0,820** (eşik 1, 16, 128'de aynı).
  0,953 ise yeni sprite'ın değil, **mevcut motor standardının** değeri (`OLCU.taban = 48/1024`; mevcut `kucuk-bandikut` 384 px çiziminde
  ölçülen ayak 0,953). İki sayı da doğru, farklı şeyleri ölçüyor: yeni sprite sabit 0,953 varsayımıyla çizilirse ayakları
  düzlem yüksekliğinin %13,3'ü kadar havada kalır (3,0 düzlem × 1,95 ölçekte ≈ 0,78 dünya birimi).
- ayak_y < 0,90 olan 9 kimlik: cave_leech 0,818 · small_bandicoot 0,820 · saber_tooth 0,871 · glyptodont 0,879 · bandicoot 0,885 ·
  stegodon 0,891 · tarantula 0,896 · machairodus 0,896 · mastodon 0,896. Kalan 137 kimlik 0,90–0,961.
- Opus ölçek tablosuyla karşılaştırma: 140 kimlikte benim `mevcut görünür boy / yeni görünür boy` oranım Opus `Olcek_carpani` ile
  ±0,03 içinde (fark > 0,03 olan yok). Matris `Ayak_cizgisi_y` ile tek fark: red_ghost (0,955 ölçtüm, matris 0,939; duman eşiği).
- **6 ölçülmemiş kimlik** (matris hepsine 0,85 yazmış; ölçüm değil):

| kimlik | yeni px | yeni alfa kutusu | yeni boy / ayak_y | mevcut çizim (paket/anahtar, px) | mevcut boy / ayak_y | boy koruyan çarpan |
|---|---|---|---|---|---|---|
| giant_golem | 768 | [45, 33, 722, 735] | 0,914 / 0,957 | p26/kul-lordu, 640 | 0,859 / 0,953 | **0,940** |
| mana_predator | 768 | [58, 33, 709, 738] | 0,918 / 0,961 | p26/kadim, 640 | 0,880 / 0,953 | **0,959** |
| red_dragon_hatchling | 768 | [33, 54, 735, 714] | 0,859 / 0,930 | ob/red_dragon_hatchling, 448 | 0,565 / 0,955 | **0,658** |
| bone_dragon | 768 | [33, 49, 735, 719] | 0,872 / 0,936 | ob/bone_dragon, 448 | 0,864 / 0,953 | **0,991** |
| gold_dragon | 768 | [33, 38, 735, 730] | 0,901 / 0,951 | ob/gold_dragon, 448 | 0,873 / 0,953 | **0,969** |
| red_dragon | 768 | [33, 43, 735, 725] | 0,888 / 0,944 | ob/red_dragon, 448 | 0,857 / 0,953 | **0,965** |

  0,85 uygulanırsa beş boss bugünkünden %9–14 küçülür, yavru ejder ise %29 büyüyüp Kızıl Ejder'le aynı boya gelir.
- `yaratik.json` alanları: `mevcut_olcek` = bugünkü `look.scale` (1,950 / boss 2,243; seçkin ×1,2 çalışma zamanında), `mevcut_duzlem` = düzlem
  yüksekliği (3,0 / 4,2), `mevcut_dunya_boyu` = görünür boy (dünya birimi), `onerilen_olcek` = yeni sprite aynı düzlemde çizildiğinde bugünkü
  görünür boyu koruyan **ek çarpan** (0,491–1,127), `opus_olcek` ve `matris_olcek` karşılaştırma için. Bu bir başlangıç değeridir: bugünkü boy
  hiyerarşisini korur, "doğru boy" hükmü değildir.
- 43 kimlikte alfa ağırlık merkezi tuval ortasından %4'ten fazla kaçık (silah/kalkan/pelerin bir yana taşıyor): gölge ve vuruş ankrajı
  tuval ortasına göre konursa kayar. `alfa_merkez_x` ve `ayak_x` (ayak bandının x aralığı) tabloda.

## 5. Görsel kusurlar (gözle doğrulananlar)

1. **Kapalı beyaz arka plan artıkları (sistemik).** Kol-gövde arası, zincir halkası, pelerin yırtığı, kemik arası gibi kapalı boşluklarda
   saf beyaz opak lekeler kalmış (silahlardaki "beyaz boşluk" kusurunun aynısı; yaratıklar için düzeltme paketi gelmemiş). Büyütmede
   doğrulanan 22: goblin_bouncer, skeleton, tarantula, black_widow, scorpion, mudman, tree_ghost_king, troll_witch_doctor, troll_king, ape,
   centaur_captain, harpy_queen, manticore, death_knight, lich, screamer, bone_dragon, blue_dragon, giant_golem, erlik, bozdag, devsolucan.
   Otomatik tarama (alfa > 200, RGB ≥ 247, bitişik ≥ 30 px) toplam 86 kimlik buluyor; kalan 64'ü gözle doğrulamadım, hayalet/duman
   türlerinde bir kısmı meşru beyaz olabilir. Koyu savaş zemininde bu lekeler parlak nokta olarak görünür.
2. **Tür değişimi:** nightmare (at → kanatlı iki ayaklı iblis), dark_mare ve shade_mare (kısrak → pençeli canavar). death_mare ve dread_mare at kalmış.
3. **Hikâye bossu kimliği:** erlik/Mareşal Marven buz mavisi hayalet şövalyeden altın-siyah zırh + kızıl pelerine dönmüş (oyun verisi: `fx 0x9ae8ff`,
   kemik zırh, tırpan); bozdag/Adsız gri kukuletalı bilgeden kızıl cübbeli tarikatçıya dönmüş ve pembe rün halkası sprite'a pişmiş.
4. **Üslup sapması (aynı tema, farklı yaratık):** falcon (gerçek doğan → zırhlı kanatlı sürüngen), hornet (arı → zırhlı iblis böcek),
   worm (en zayıf solucan → boynuzlu demir zırhlı dev yılan), cave_leech (sülük → kristal sırtlı böcek).
5. **Donanım ayrıntısı (oyun `look` ile uyuşmuyor, görsel olarak sorunsuz):** black_guard kalkansız, dread_knight gürz+kalkan (veri: balta),
   doom_knight alevli kılıç + lav zırh (veri: tırpan, aile elementi dark), troll_shaman mavi tenli.
6. **Alfa:** pincers_scorpion ve scorpion'da arka bacaklar yarı saydam hayalet; paralyzer'da kuyruk taşının arkasında soluk disk;
   manticore kuyruk dumanı sert kenarlı opak beyaz kütle (577 px).
7. **Zemin:** desert_golem bacaksız, kum hortumu üstünde (temas gölgesi hortum tabanına göre); sand_man, ghost, phantom, mana_spectre gibi
   türlerde alt sınır duman/sis, gerçek ayak değil.
8. Kesik gövde yok: 146 sprite'ın hiçbirinde alfa tuval kenarına değmiyor. Halk simgesi/haç/yazı görmedim.
9. **Karadun V2** (`EK_URETIM/01_DUZELTMELER_EK1/o11_o13_.../F08_4_event_dunya_baskini_karadun_V2_*`): dikenli yuvarlak çerçeve içinde büst,
   yani Dünya Baskını **etkinlik madalyonu**; savaş sprite'ı değil. Savaşta karaduman için TABAN `M145_karaduman_768px.webp` geçerli.
   Öncelik kuralı (EK_URETIM > TABAN) yalnız F08_4 ikon yuvasında uygulanır.

## 6. Yön tablosu — ortak `scaleX(-1)` neden yanlış

Matris 146 satırın hepsine "scaleX(-1) sola bakış" yazmış. Kontak föyünde gördüğüm: 38 sprite zaten sola, 40'ı sağa bakıyor, 68'i cepheden.
Motor kuralı "yaratık resmi sola bakar, düşman tarafında çevrilmez" olduğundan:
- doğal **sol** (38) ve **cephe** (68): düşman tarafında çevirme YOK;
- doğal **sağ** (40): düşman tarafında yatay çevrilmeli (`cevir_dusman_tarafi: true`).
Ortak çevirme uygulanırsa sola bakan 38 sprite (ör. small_bandicoot, meganthereon, troll_king, bone_dragon, red_dragon) partiye sırtını döner.
Sağa bakan bosslar: manticore, red_dragon_hatchling, blue_dragon, gold_dragon, devsolucan.
Güveni düşük 14 satır `yon_guven: "dusuk"` ile işaretli (akrepler, sentorlar, 3/4 duran insansılar); cepheden duranlarda silah eli/kalkan
tarafı çevirmeyle yer değiştirir, o yüzden gerekmedikçe çevrilmemeli. Yön kararı `yaratik.json` → `yon`, `yon_ayrinti`, `cevir_dusman_tarafi`.

## 7. Geçiş önerisi (poz motoru silinmeden tek sprite)

Amaç: aynı REV04 sprite + mevcut kod devinimi + VFX; saldırı/vurulma/2. evrede eski G3 çizimine sıçrama olmaması; `?b2d`, `?v51y`
geri dönüşlerinin ve `test/birim/v51_yaratik.mjs` beklentilerinin bozulmaması.

1. **Depodaki REV04 ikili hattını kullan, yeni `b2d-*.js` dosyası açma.** Çalışma ağacında hazır hat var: `tools/rev04/paketle.py`
   (kanon tablosu `tools/rev04/kanon/*.json` → `oyun-son/img/r4/<paket>.bin` + üretilmiş `js/rev04-dizin.js`, fail-closed karma/boy denetimi;
   `yaratik` ve `vfx` kategorileri tanımlı, paket bütçesi 6 MB) ve `js/rev04.js` (`r4Url('<kategori>:<kimlik>') || <eski görsel>`, geri alma
   `?r4=0` / `?r4_yaratik=0`). Yaratıklar için kanon satırları `yaratik.json`'dan üretilebilir: anahtar `yaratik:<kimlik>` (savaş karesi;
   mob ~384, boss ~448–512 türev, özgünler yayın dışı) ve `yaratik:<kimlik>:p` (128 px portre, kimlik başına `kirp`). Bölge başına paket
   (ör. `yaratik1..4`, `yaratikb`) tembel inişi korur ve bütçeye sığar; yayın dosya sayısına 5 `.bin` ekler (508/511 → eski y*/o* kaynakları
   yayından düşmediği sürece sınır aşılır; hangi eski paketin yayında kalacağı izinli eski grafik listesine bağlı karar).
2. **Bağlama noktaları.** (a) Savaş: `savas-birim2d.js:105` paket sözü çözülürken `r4Url('yaratik:'+u.mob)` hazırsa `this.d = { bekleme: <url>,
   r4: 1 }` kurulur; `doku()` (`:24-29`) bugün yalnız base64 alıyor → URL de kabul etmeli (`b64` yerine hazır adres). Paket inmemişse ya da
   kategori kapalıysa bugünkü `YARATIK` yolu aynen çalışır (eski görsel izinli yedek). (b) Arayüz: `yaratik2d.js:129 mobResim` başında
   `r4Url('yaratik:'+id+(full?'':':p'))` denenir; yoksa mevcut akış. `'dd-r4'` olayıyla `img[data-m2d]` yerleştirmesi (`:167`) yeniden
   tetiklenmeli. (c) Ön yükleme: `combat.js:204-222` perde işleri listesine sahadaki kimliklerin r4 paketi eklenir (ilk karede eski çizim
   görünüp sonra değişmesin: karışık görünüm yasağı). `YARATIK` tablosu ve `?v51y`, `?b2d` bayrakları değişmez; `test/birim/v51_yaratik.mjs`
   node'da REV04 kapalı çalıştığı için etkilenmez.
3. **Eski poza sıçramayı önleyen tek nokta `savas-birim2d.js:107-115 set()`.** Kayıtta `saldiri/vurulma/…2` yoksa zaten `bekleme`'ye düşüyor
   (`:111`), `:112`'deki `d[p + '2']` yoksa 2. evre dokusu da değişmiyor. Yani yeni kayıt yalnız `bekleme` taşıdığı sürece sprite
   değişimi ek kod olmadan engellenir; uyumlu gerçek poz ileride gelirse aynı kayda eklenmesi yeter (poz motoru olduğu gibi kalır).
   Dikkat: `:118` 2. evre tetikleyicisi `d.bekleme2` şartına bağlı; tek sprite'ta hiç çalışmaz → aura/ton için ayrı koşul gerekir (madde 6).
4. **Kimlik başına dönüşüm tablosu (kaynağa pişirme yok).** Yeni küçük üretilmiş modül (ör. `js/yaratik-olcu.js`, `yaratik.json`'dan; ya da `rev04-dizin.js`'e ek alan):
   `{ id: [olcek, taban, cevir, bas, gogus, golgeX] }`. Okunacağı yerler:
   - `savas-birim2d.js:84` `O` seçimi → `taban` kimlikten (`1 − ayak_y`), sabit 48/1024 yerine; `:89` geometri ötelemesi buna göre.
   - `savas-birim2d.js:95` `this.yon` → `cevir` ile çarpılır. `:131-133` nefes, lunge ve eğim `this.yon` kullandığı için **lunge yönü ayrı
     tutulmalı**: `this.yon` yalnız aynalama, atılma yönü `this.hero ? 1 : -1` × taraf olarak kalmalı; aksi halde çevrilen 40 yaratık
     saldırırken geriye atılır.
   - `combat.js:313` ve kamera kestirimi `combat.js:341` → `lk.look.scale` çarpanına kimlik `olcek`'i eklenir (iki satır birlikte; biri
     unutulursa açılış kadrajı kayar). `combat.js:315` dokunma kutusu ölçeği `a.char.scale`'dan türediği için kendiliğinden uyar.
   - `OLCU.bas/gogus` sabitleri (`:63-65`) can çubuğu, hasar yazısı ve VFX ankrajını belirliyor; yeni sprite'larda görünür boy 0,64–0,92
     arası değiştiği için `bas ≈ gorunur_boy × düzlem × 0,95`, `gogus ≈ × 0,55` kimlikten hesaplanmalı (yoksa küçük bandikutun can çubuğu
     havada, ejderinki gövdede kalır).
   - Gölge `:98-102, :127`: `golgeX` (ayak bandı merkezi − 0,5) ve `gorunur_en` ile; hortum/sis tabanlı türlerde gölge kısılır.
5. **Poz karelerinin yerini tutan devinim (hepsi mevcut metotlara ek, sonuç/sıra değişmez):**
   - saldırı (`swing :156`, `shoot :171`): bugünkü lunge + kısa `tilt` (+0,06) ve `scale.x` %4 gerilme; vuruş anında VFX (silah/element).
   - büyü (`castSpell :164`, `raiseArms :170`): hop + `mat.color` kısa element tonu (`look.fx` rengi zaten `this.fx`'te).
   - vurulma (`hit :181`): mevcut parlama/savrulma + `vfx_hit_recoil_flash`.
   - ölüm (`die :192`): mevcut eğilme + erime; zafer (`cheer :208`): hop.
6. **Faz görünümü (yalnız `phases` tanımlı 23 boss).** `savas-birim2d.js:116 update()` içinde `spec.canli.phase` okunur (zaten okunuyor):
   `phase` arttığında kalıcı zemin aurası (`vfx_boss_phase2_aura`, figürün altında ikinci düzlem), `taban` renginde kalıcı ton kayması
   (ör. R ×1,08, G/B ×0,9; `:122-125` zemin tonu hesabına eklenir ki zemin değişince sıfırlanmasın) ve nefes genliğinin artması
   (`:130` 0,009 → 0,014). İki fazlı üç bossta ikinci geçişte aura ölçeği/parlaklığı bir kademe daha. `enrage > 0` ayrı katman
   (`vfx_16`). Haberci: `combat.js:693` anında `vfx_boss_telegraph_ring`. Tepegöz ve boss olmayanlara faz görünümü eklenmez; bugünkü
   "%50 canda 2. çizim" davranışı tek sprite'ta kendiliğinden kalkar (tepegoz, kristalbekci) — bu bir davranış farkıdır, kayda geçirilmeli.
7. **Portre.** `savas-birim2d.js:22` ve `yaratik2d.js:143` `d.portre || d.bekleme` okur. 128 px portre üretimde sprite'ın baş bölgesinden
   kırpılmalı (kimlik başına kırpım kutusu; yatay yaratıklarda baş kenarda). P23 portre istisnası (manticore, meganthereon) yeni çizimle
   çelişir: bayrak açıkken atlanmalı.
8. **Sıra.** Önce beyaz artık temizliği türev üretiminde (özgünlere dokunmadan), sonra bir bölge (y1) + bir boss ile ölçek/taban/yön
   tablosunun canlı doğrulaması (1v1 ve 1v5, P019/P020 zemini), ardından kalan bölgeler. Mekanik eşlik: aynı tohumla sonuç karşılaştırması
   (çizim katmanı `combat.js`'in olay sırasına dokunmadığı sürece değişmemeli).

## 8. VFX ↔ savaş olayı (özet; ayrıntı `vfx.json`)

Bağlanacak en doğal yer mevcut DOM katmanı: `combat.js:138-160` `vfx26(tur, c, boy)` ve `:160` `vfx26Tur(crit, el)` (bugün 4 tür:
kilic, alev, kalkan, kritik; `mix-blend-mode: screen`, `css/p26-savas.css:4-8`). Kalıcı auralar için DOM yerine `Birim2D` içinde ikinci düzlem.

| VFX | Gerçek olay (combat.js) | Katman / ankraj | Karışım |
|---|---|---|---|
| vfx_01_steel_slash | `f.k==='dmg'`, kritik değil, `ctx.el` phys, `ctx.kind` sword/axe/scythe (`:626`) | hedef göğüs | screen |
| vfx_02_venom_cross | `dmg` + `ctx.kind==='dagger'` (`:626`) | hedef göğüs | screen |
| vfx_03_heavy_impact | `dmg` + `heavy` + mace/club; `case 'stomp'` inişi (`:761`) | hedef ayak | screen |
| vfx_04_arrow_pierce | `case 'arrow'/'arrowBig'` isabeti (`:725`) | hedef göğüs, atış yönüne göre çevrilir | screen |
| vfx_05_fire_burst | `dmg` + `ctx.el==='fire'`; `tick.burn` (`:827-830`) | hedef göğüs | screen |
| vfx_06_frost_shatter | `dmg` + `ctx.el==='ice'`; `st` freeze (`:632`) | hedef göğüs | screen |
| vfx_07_lightning_bolt | `dmg` + `ctx.el==='bolt'` | hedef ayaktan yukarı | screen |
| vfx_08_poison_cloud | `tick.poison`; `st` poison; `dmg` + poison | hedef ayak | screen (açık zeminde normal denenmeli) |
| vfx_09_holy_heal_pillar | `f.k==='heal'` (`:629`), `revive` (`:639`), `ev.k` mend/rise (`:846-847`), iksir (`:857`) | birim ayak | screen |
| vfx_10_arcane_shield_dome | `f.abs > 0` (`:623`); `st` shield (`:635`) | figürü saran | screen |
| vfx_11_crit_starburst | `f.crit` (`:625-626`) | hedef göğüs | screen |
| vfx_12_shadow_curse_ring | zararlı `st` (`:632-634`); `dmg` + dark | hedef ayak (zemin halkası) | screen |
| vfx_13_blood_rend | **kanama değil**: `case 'stomp'` (x_quake, x_roar), x_lavanova | hedef ayak | normal |
| vfx_14_earth_shockwave | **sarsıntı değil**: `dmg` + arcane; `tm` (`:638`), `det` (`:644`), `strip` (`:654`) | hedef göğüs | screen |
| vfx_15_levelup_radiance | savaş dışı (seviye, Örs); savaşta yalnız `victory` (`:899`) | birim ayak | screen |
| vfx_16_boss_enrage_aura | `ev.enrage` (`:833`), `u.enrage > 0` sürdükçe kalıcı | boss arkası/ayak | screen (zayıf; aşağıya bak) |
| vfx_boss_phase2_aura | `f.k==='phase'` (`:642`), `u.phase > 0` sürdükçe kalıcı | boss ayak, figürün altında | screen |
| vfx_boss_telegraph_ring | boss güçlü yetenek uyarısı (`:693`) | boss ayak | screen |
| vfx_guard_ward_ring | `f.k==='guard'` (`:649`), `ward` (`:655`), `st` guard/taunt/defUp/armorUp | birim ayak/bel | screen |
| vfx_hit_recoil_flash | isabet (`Birim2D.hit`, `savas-birim2d.js:181`) | hedef göğüs | screen |

VFX kusurları (gördüğüm):
- **vfx_13_blood_rend**: adı kanama/pençe izi, görsel çatlak zeminden fışkıran lav patlaması. Kanamada kullanılamaz; kanama için REV04 varlığı yok.
- **vfx_14_earth_shockwave**: adı yer sarsıntısı, görsel mor-mavi sarmal girdap. Stomp/quake'te kullanılamaz.
- **vfx_02, vfx_03, vfx_04** literal nesne içeriyor (çift hançer, altın çekiç, ok): yalnız eşleşen silah türünde anlamlı; yaratık vuruşunda yanlış okunur.
- **vfx_16_boss_enrage_aura** koyu mor duman, tam opak piksel yok: screen karışımda koyu sahnede neredeyse görünmez ve Karadun'un ateş temalı
  Kül Öfkesi ile renk olarak uyuşmuyor.
- Rehber JSON'u yalnız 16 efekti içeriyor; KAPANIS'taki 4 katmanın tetikleyicisi yalnız `FARK_PAKETI_MANIFEST.csv` açıklamasında.

## 9. Tuzaklar

- Matris CSV'sinin üç sütunu tabloya aynen alınmamalı: `Yon_flip` (146'sı aynı, yanlış), `Boss_2_Evre_katmani` (146 N/A, 23 boss için yanlış),
  6 kimlikteki `Olcek_carpani_kesin = 0,85` (ölçüm değil).
- Opus `Olcek_carpani` "mevcut görünür boyu koru" tanımıdır ve yalnız `taban` de kimlikten okunursa doğru sonuç verir; ölçek tek başına
  uygulanırsa küçülen sprite ayrıca havada kalır.
- `spec.boss` düzlemi `u.boss`'tan gelir: kaptanlar (7) 3,0 düzlemde, bosslar 4,2 düzlemde. Çarpanlar bu düzlemlere göre hesaplandı;
  düzlem seçimi değişirse tablo yeniden üretilmeli.
- Seçkin (`elite`) ×1,2 ve boss giriş animasyonu (`combat.js:789`, `c.root.scale` 0,88→1) `c.scale` üstünden çalışır; kimlik ölçeği
  `look.scale`'e katılırsa ikisi de kendiliğinden uyar, `mesh.scale`'e yazılırsa nefes animasyonu (`:131`) her karede ezer.
- `mobResim` renk çarpanı yolu (`yaratik2d.js:147`) yeni tabloda kullanılmamalı (çarpan 0xffffff); `?v51y=0` yolunda hâlâ gerekli.
- Öğretici savaşı kendi paketini kaydeder (`yaratik2d.js:171 ozelPaket`, `orman.js`): rabbit/small_bandicoot/wood_leech ve devsolucan
  orada farklı kaynaktan gelebilir; yeni tablo bu yolu ezmemeli ya da orman paketi de aynı sprite'a bağlanmalı.
- P26 yolu (`p26Poz`) giant_golem ve mana_predator için ayrı indirme yapar; ikisi yeni pakete taşınınca `p26-savas-png.js` yalnız 4 VFX ve t3
  için iner — `combat.js:11` önden indirmesi yine de çalışır, boyut kazancı için p26 paketinin ayrıştırılması ayrı iştir.
- Yeni sprite'lar 512/768 px; bugünkü 384/448'e indirilmezse paketler ~2 katına çıkar (özgün toplam 10,4 MB, base64 ile ~13,9 MB).
- Beyaz artık temizliği "RGB ≥ 247 → saydam" gibi kör eşikle yapılırsa kemik/duman/parlama da delinir; yalnız kapalı ve düz lekeler
  hedeflenmeli, sonuç gözle kontrol edilmeli.
- Bozdag'ın pişmiş rün halkası ve ateşli/dumanlı sprite'lar (burning_skeleton, karaduman, dire_wolf sisi) ton kayması ve kırmızı vurulma
  parlamasında (`:136`) efektle birlikte boyanır; kabul edilebilir ama faz tonunda abartılmamalı.
