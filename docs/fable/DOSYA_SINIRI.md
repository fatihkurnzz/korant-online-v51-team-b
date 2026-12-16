> **16.12.2026 • Kullanıcı kararı** — Ana oyun ve standart yayın için dosya sayısı serbesttir. Bu karar eski talimatlarda ve Fable V3’te geçen ana yayın sınırını kaldırır. Astra dosya kotası için içerik azaltmaz veya yer açmaz. Fable yalnız özel Claude Yapıt çıktısını platform koşullarına uyarlar. Kaynak ve paket eşliği, başvurular, bütünlük, performans ve arşiv boyutu kontrolleri korunur.

# Yayın dosyaları ve git'siz replay uyumu — Fable, 2026-11-30, dal `fable/dosya`

> **06.12.2026 — Kaynak ağacı temizliği:** Yayın dışında kalan `oyun-son/_tasarim/arsiv/` dizinindeki 117 özgün kaynak (13.921.850 bayt) kullanıcı kararıyla güncel integration ağacından kaldırılmıştır. Tam ve değişmemiş kaynaklar önceki Git commit'i [`b1ef931c6a2a5205c40c0eefb364db82f78a5a57`](https://github.com/fatihkurnzz/korant-online-v51-team-b/tree/b1ef931c6a2a5205c40c0eefb364db82f78a5a57/oyun-son/_tasarim/arsiv) içinde, arşiv ağaç SHA'sı `17629e66ef0bb8e508a6a8ec56edf14be2a80d2a` ile erişilebilir; geçmiş yeniden yazılmaz. `tools/dosya/{esya2_birlestir,gorsel_paketle,model_paketle,vendor_paketle,veri_birlestir}.mjs` için, özgün bayt eşitliği denetimi ve eksiksiz kaynak teslimi için gerekirse ayrı, geçici çalışma ağacında depo kökünden `git archive b1ef931c6a2a5205c40c0eefb364db82f78a5a57 oyun-son/_tasarim/arsiv | tar -xf -` ile özgünleri geri getir. Önce `git rev-parse b1ef931c6a2a5205c40c0eefb364db82f78a5a57:oyun-son/_tasarim/arsiv` değerinin `17629e66ef0bb8e508a6a8ec56edf14be2a80d2a` olduğunu kontrol et. Restore edilmiş kaynakları yeniden commit etme veya yayına alma. Aday kaynak SHA'sı ve tarihsel arşiv SHA'sı ayrı manifestte kayıtlı olmalı; `test/statik/dosya_siniri.mjs` arşivsiz koşulduğunda özgün bayt eşitliği doğrulanmış sayılmaz. Final kaynak ZIP'i/Git bundle için gerekli özgünler ve erişilebilir geçmiş korunur. Mevcut `fonts/OFL.txt` ve `vendor/three/addons.js` içindeki tam lisanslar korunmuştur.


> **Güncelleme 2026-12-01 — yayın kümesi paketlere göre tanımlandı (docs/fable/PERFORMANS.md).** Açılış performansı için kaynak modüller
> ve stiller derleme betiğiyle (`tools/paket/paketle.mjs`, esbuild) paketlenir; paketler depoya işlenmiştir (`js/pk-giris-*.js`,
> `js/pk-oyun-*.js`, `css/pk-stil-*.css`, `css/pk-gorsel-*.css`; `index.html` `kaynak.html`'den üretilir). Paketlere girmiş kaynaklar
> (`tools/paket/durum.json` → `kaynak_yalniz`: ~190 JS modülü, 45 CSS, `kaynak.html`) geliştirme için depoda kalır ama **yayına girmez**.
> **Yayın kümesi = `oyun-son/` − `_tasarim/` − `kaynak_yalniz`** (`node tools/paket/yayin.mjs liste`); `test/statik/dosya_siniri.mjs` bu
> kümeyi sayar (**274/511**) ve başvuru tarayıcısı (`referans.mjs`) paketlerin başvurularını içlerine giren kaynak modüllerden okur. Paket
> bayatlığı `test/statik/paket_taze.mjs` ile yakalanır. Aşağıdaki "500" sayısı o günkü (paketsiz) yayın kümesidir.

> **Güncelleme 2026-12-02 — 2. tur yükleme performansı (docs/fable/PERFORMANS.md "2. tur").** Sınırın kaynağı: Claude Artifact yayını
> (CLAUDE.md "Yayın": bir sürümde ≤ 511 dosya, aşınca 422; tek gönderimde ≤ 255). Kendi sunucumuz (`sunucu/sunucu.mjs`) ve düz statik
> sunumda dosya sınırı yok; sınır yalnız Artifact yayınında geçerlidir, ama aynı yayın kümesi oraya da gittiği için test (`dosya_siniri.mjs`)
> her koşuda uygular. 2. turda base64 görsel modülleri yayında ikili dosyalara bölündü (`img/ik/`: 141 `.webp` + 17 `.bin`; kaynak
> modüller `kaynak_yalniz`) ve `b2d-sancak/ocak` 18 parçaya ayrıldı: **444/511** (önce 274; 67 boş yer). Artifact iki gönderim ister (≤ 255).

## Özet

| | Önce | Sonra |
|---|---|---|
| Yayımlanan dosya (`find oyun-son -type f -not -path '*/_tasarim/*' \| wc -l`) | **601** | **500** |
| Byte-identical kopya | 0 (sha256 ile tarandı) | 0 |
| Yeniden kodlanan görsel/ses | — | **0** (atlas yok, yeniden sıkıştırma yok) |
| Çalışma zamanında eksik başvuru (tarayıcı) | 1 bilinçli (Mini Dizi videoları) | 1 bilinçli (aynı) |

117 dosya yayından çıktı (`oyun-son/_tasarim/arsiv/` altına `git mv` ile taşındı; silinmedi), yerine 16 birleşik dosya geldi:
601 − 117 + 16 = 500. `_tasarim/` sunucuda servis edilmez (`sunucu.mjs`), `tools/teslim_paketle.py` artık `_tasarim/arsiv/`'i de teslim
ZIP'lerine koyar (kaynak kaybolmasın). Yasak dosyalara (`shared/battle.js`, `meydan-denge.js`, `bots.js`, `modes.js`, `game.js`,
`world.js`, `js/combat.js`, `js/i18n/`, `sunucu/`), CSS'e, `index.html`'e ve `js/ui-hub*.js`'e dokunulmadı.

## Yöntem

1. **Başvuru grafiği** — `test/statik/referans.mjs` (bağımlılıksız). `index.html` + `sw.js`'ten başlar, ulaşılan her metin dosyasını tarar
   (sabit nokta): JS'te statik/dinamik import, bütün dize ve şablon dizeleri (`${…}` ve `'a/' + x + '.webp'` birleştirmeleri joker kalıba
   çevrilir; dosya içi `const AD = '…'` sabitleri yerine konur; HTML/CSS içeren şablonlar tırnak/boşlukta bölünür), CSS `url()`/`@import`,
   HTML `src/href`, JSON değerleri. Her başvuru hem belge köküne hem başvuran dosyanın klasörüne göre çözülür; `#…`/`?…` atılır;
   uzantısız başvuru (`audio/v51/sfx` + `.ogg|.m4a`) ve `.glb` → `.glb.js` yükleyici kuralı tanınır.
   Sınıf: `dogrudan` (tam yol), `kalip` (hesaplanan yol), `yok` (hiçbir ulaşılan dosyada geçmiyor). Başlangıç ölçümü (601 dosya):
   9 dosya `yok` — `fonts/OFL-Cinzel.txt`, `fonts/OFL-Inter.txt`, `vendor/three/LICENSE.txt` (lisans metinleri), `img/icons/icon-512.png`,
   `img/icons/maskable-512.png`, `img/p28/bg_ahir.webp`, `js/p23-sehir2-olcu.js`, `js/ui-sandik.js`, `video/README.txt`; geri kalan 592 kullanılıyor.
   Hesaplanan aileler (`b2d-${ad}.js`, `${V}muzik/${id}${ext}`, `interiors/${h}/${m}/bg.webp`, `img/items3d/${glb}.png` …) ayrıca veri
   tablolarından **tek tek** denetlenir (`dosya_siniri.mjs` §4). `img/items3d/*.png` kullanılıyor: `itemIcon()` eşya simge paketleri
   (esya-png-veri, esya2) inene dek 3B modelli eşyalarda bu yola düşer; dokunulmadı.
2. **Kopya** — `sha256sum` ile bütün yayın dosyaları: bayt bayt aynı dosya yok.
3. **Birleştirme** yalnız *aynı anda zaten yüklenen* dosyalarda yapıldı; baytlar aynen kopyalandı (base64/data: URI ya da kaynak
   birleştirme). Her birleşik dosyanın üreticisi `tools/dosya/` altında; özgünler `_tasarim/arsiv/`'de.

## Yayından çıkarılan, kullanılmayan dosyalar (8) — kanıt

| Dosya (eski yol → `_tasarim/arsiv/<aynı yol>`) | Kanıt |
|---|---|
| `js/ui-sandik.js` | Tek başvuru `js/ui.js:32` YORUM satırı (`// import './ui-sandik.js'; … 19 Kas kullanıcı isteğiyle oyundan kaldırıldı`). Tarayıcı: `yok`. |
| `js/p23-sehir2-olcu.js` | `sehir2-olcu` dizgesi oyun-son (arşiv hariç), test, tools, sunucu'da hiç geçmiyor. Statik import grafiğinde yok. |
| `img/p28/bg_ahir.webp` | `bg_ahir` hiçbir JS/CSS/HTML/shared dosyasında geçmiyor; Ahır arka planı `interiors/*/ahir/bg.webp` (ic-mekan.js). |
| `img/icons/icon-512.png`, `img/icons/maskable-512.png` | `index.html`'de manifest bağlantısı yok; yalnız `icon-192.png` ve `apple-touch-icon.png` kullanılıyor (index.html, ui-kalicilik.js). Adlar yalnız `_tasarim` kataloglarında geçiyor. |
| `video/README.txt` | Belge ("bolum-01.mp4 … buraya konur"); çalışma zamanı okumaz. |
| `fonts/OFL-Cinzel.txt`, `fonts/OFL-Inter.txt` | Çalışma zamanı okumaz; **iki tam metin `fonts/OFL.txt`'de art arda, değiştirilmeden** (OFL 1.1 şartı korunur). |
| `vendor/three/LICENSE.txt` | Çalışma zamanı okumaz; **tam MIT metni `vendor/three/addons.js` başlık yorumunda**; `three.module.min.js` kendi `@license` başlığını taşır. |

## Birleştirilen dosyalar (109 → 16) — neden davranış aynı

| Yeni dosya | Eski dosyalar (→ `_tasarim/arsiv/…`) | Neden aynı |
|---|---|---|
| `models/characters/paket.json` | `models/characters/{archer,dark_knight,goblin,mage,orc,paladin,priest}.json` (7) + dokuları `archer_0..4, dark_knight_0, goblin_0..1, mage_0..3, orc_0..1, paladin_0..1, priest_0..1 .webp` (18) | `preloadModels()` 7 karakteri `Promise.all` ile aynı anda yüklüyordu, dokular glTF ile birlikte inerdi. Dokular glTF `images[].uri` içinde `data:image/webp;base64` (bayt eşitliği testte denetlenir); glTF gövdeleri aynen. `skinned.js load()` paketi bir kez indirir, her glTF'i yine ayrı `parseAsync` eder. |
| `models/anims/paket.json` | `models/anims/{attack,cast,cast2,combat_idle,death,hit,idle,run,shoot,special,victory}.json` (11) | Hepsi `Promise.all` ile, en az bir karakter yüklendikten SONRA iniyordu; paket de aynı noktada istenir. |
| `models/glb-paket.js` | `models/items/{chitin_shield,cleaver_dagger,dark_vane,dread_shield,elixir_staff,giga_hammer,hell_breaker,iron_impact,lobo_hammer,mirage_dagger,mirage_sword,oasis_staff,wood_staff}.glb.js` (13) + `models/weapons/lance.glb.js` | `glbYukle()` 14'ünü aynı anda istiyordu. Base64 dizeleri aynen (testte arşivle karşılaştırılır). |
| `models/models.json` (yerinde) | — | Yalnız `"paket"` eşlemesi eklendi; eşlemede olmayan yeni model eskisi gibi tek dosyadan iner. `models/test/Xbot.glb.js` (yalnız `?test=xbot`) DOKUNULMADI. |
| `vendor/three/addons.js` | `vendor/three/examples/jsm/` 17 dosya: postprocessing/{EffectComposer,MaskPass,OutputPass,Pass,RenderPass,ShaderPass,UnrealBloomPass}.js, shaders/{CopyShader,LuminosityHighPassShader,OutputShader}.js, loaders/{FBXLoader,GLTFLoader}.js, utils/{BufferGeometryUtils,SkeletonUtils}.js, curves/{NURBSCurve,NURBSUtils}.js, libs/fflate.module.js + `LICENSE.txt` | Hepsi açılışta statik import zinciriyle (engine3d/skinned/models) yükleniyordu. esbuild ile tek ES modülü, **küçültme yok**; `three.module.min.js` ayrı ve dokunulmamış. |
| `js/esya2.js` | `js/esya2-silah.js`, `js/esya2-taki.js`, `js/esya2-zirh.js` | `loadNewPng()` üçünü aynı anda istiyor, `dd-esya2` üçü bitince yayılıyordu. 702 anahtar, çakışma 0, birleşim nesnesi özgünlerin birleşimiyle `JSON` olarak aynı. |
| `js/amblem-glif-png.js` | `js/amblem-png.js`, `js/glif-png.js` | `sahne.js` ikisini modül değerlendirilirken birlikte istiyordu (glif yalnız geliştirici bayrağı `dd_glif=0`/`?glif=0` ile kapanır; o durumda 91 KB fazladan iner ama uygulanmaz). Gövdeler kendi ad alanlarında aynen. |
| `js/p23-acilis-png.js` | `js/p23-sunucu-png.js` (→ `SUNUCU`) | **2026-12-01 (PERFORMANS.md):** yalnız sunucu seçimi görselleri; `GIRIS` yeniden ayrı `js/p23-giris-png.js` (adlandırılmış dışa aktarım, `ui-karakter.js`) — ilk dokunulabilir ekran ~95 KB daha az bekler. Saf veri. |
| `js/svg-veri.js` | `js/emblems.js`, `js/item-icons-ozgun.js`, `js/karakter-simge.js` | Üçü de açılışta statik import; saf veri, ad çakışması yok, gövdeler aynen. |
| `js/hub2d-grafik5-veri.js` | `js/hub2d-data.js`, `js/grafik5-png.js` | İkisi de açılışta statik import (hub2d, ui-core, ui-town); ad çakışması yok, gövdeler aynen. |
| `js/gp-p27-yakut.js` | `img/p27/yakut_{1_avuc,2_kese,3_sandik,4_kupu,5_hazine,6_hakan}.webp`, `img/p27/yakut_karti_arma.webp` (7) | Yakut mağazası sayfasında birlikte görünürler. |
| `js/gp-silah.js` | `img/silah/{asa,hancer,kalkan,tirpan}-{insan,ork}.webp` (8) | İlk Alım Paketi'nde 4 silah birlikte görünür (diğer ırkın 4'ü de iner, ~25 KB). |
| `js/gp-p28-han.js` | `img/p28/han_hanci.webp`, `img/p28/han_icecek_{enerji,exp,saldiri,savunma}.webp` (5) | Han ekranında birlikte; yollar `shared/han.js` verisinde aynen kalır. |
| `js/gp-p28-ahir.js` | `img/p28/pet_{elentha_at,elentha_sahin,elentha_aslan,kragmir_kurt,kragmir_domuz,kragmir_ejder}.webp` (6) | Ahır ekranı; yollar `shared/ahir.js` verisinde aynen. |
| `js/gp-p28-anit.js` | `img/p28/anit_bayrak_elentha.webp`, `img/p28/anit_bayrak_kragmir.webp`, `img/p28/anit_zafer_sandigi.webp` (3) | Zafer Anıtı ekranı. |
| `js/gorsel-paket.js` | (yardımcı, yeni) | `gp(yol)`: takım yüklüyse `src="data:…"`, değilse modülü indirir ve `data-gp` yazar; modül inince bekleyen `<img>`'ler doldurulur. Görsel baytları aynı (data: URI). Kullananlar: ui-odeme, ui-han, ui-ahir, ui-zafer. |
| `fonts/OFL.txt` | `fonts/OFL-Cinzel.txt`, `fonts/OFL-Inter.txt` | İki lisansın tam metni. |

Kod değişiklikleri (yalnız yol/içe aktarma): `js/skinned.js`, `js/models.js`, `js/engine3d.js`, `js/item-icons.js`, `js/sahne.js`, `js/banner.js`,
`js/ui-karakter.js`, `js/ui-olustur.js`, `js/ui-acilis.js`, `js/hub2d.js`, `js/ui-core.js`, `js/ui-town.js`, `js/ui-odeme.js`, `js/ui-han.js`,
`js/ui-ahir.js`, `js/ui-zafer.js`; test aracı `test/envanter/gorsel_envanter.mjs` (esya2 yolu); `tools/teslim_paketle.py` (arşivi teslime kat).

Tam taşınan dosya listesi (117): `git show --stat <commit> -M -- oyun-son` ya da `git diff --name-status -M <taban> <commit> -- oyun-son | grep ^R`.

### Ödünler (bilinçli)
- Paket görselleri base64 olduğundan ham bayt ~%33 büyür (gzip'li sunucuda fark küçülür); ilgili takım ekran ilk açıldığında TEK istekte iner.
- `gp-silah` ve `gp-p28-ahir` iki halkın görsellerini birlikte taşır (ekranda yalnız kendi halkınınkiler görünür).
- `data-gp` ile yerleşen `<img>`'in `loading="lazy"` özniteliği anlamsızlaşır (görsel zaten aynı ekranda görünürdü).
- Daha fazla pay (≤ 500'ün altı) en kolay **CSS** tarafında: `index.html` 44 ayrı `<link rel=stylesheet>` yükler; CSS/HUD başka işçide olduğu için dokunulmadı.

## Kalıcı test

`test/statik/dosya_siniri.mjs` (→ `test/calistir.sh` adım 2b, her koşuda):
1. ana yayın dosya sayısı bilgi amaçlı raporlanır;
2. `referans.mjs` ile **eksik başvuru yok** — tek bilinçli istisna `shared/minidizi.js → video/bolum-*.mp4` (videolar teslim edilmedi; `ui-minidizi.js` "Bu bölüm yakında" yer tutucusu gösterir);
3. paket bütünlüğü: 61 paket üyesi (29 görsel, 14 GLB, 18 glTF) imzası doğru; arşiv varsa **79 bayt/gövde eşitliği** (29 görsel, 14 GLB, 18 doku, 18 glTF gövdesi);
4. hesaplanan yol aileleri veri tablolarından tek tek: b2d paketleri, V51 müzik/ortam (.ogg+.m4a), eski müzik (.ogg+.mp3), ses kümeleri, iç mekânlar, şehir sahneleri, 3B eşya simgeleri/modelleri, başlangıç silahları, yakut paketleri, ahır/han görselleri.

Olumsuz deneme (geçici kopya, 7 dosya silindi + bir paket anahtarı bozuldu): test 12 hatayla KALDI; 8 silinen/bozulan öğenin hepsi yakalandı (CSS `url()`, JS literal, dinamik import, hesaplanan aileler, paket anahtarı).

## Görev 2 — git'siz replay uyumu

- `test/uyum/kayit_uret.mjs` (bir kez, git gerekir): eski kökte gerçek `battle.start` dispatch (`game.apply`; kuşatma: `MemoryStore` + `world.dispatch`, önce `clan.create`), eski motor `autoPlay`, eski motor `replay` ile özet + olay akışı sha256'sı (kanonik JSON, anahtar sıralı; `undefined/NaN/±Inf/-0` ayrı). Kayıt JSON gidiş-dönüşünün akışı değiştirmediği üretimde denetlendi.
- `test/uyum/kayitlar/{v11,v19,v82,v90}.json.gz` — 4 × 256 = **1024 savaş**, 519 KB. Kipler: arena 192, stage 192, banner 96, anit 160, depth 128, kule 32, well 128, **siege 96**.
- `test/uyum/replay_kayit.mjs` (→ `calistir.sh` 5b, git'siz, her koşuda): her kayıt güncel motorda **kendi `setup.v`'siyle**; özet + olay hash'i eşit olmalı. Sonuç: **1024/1024 eşit**.
- Git'li canlı karşılaştırma (`replay_uyum.mjs`, 5c) isteğe bağlı; commit yoksa sessizce atlanır (`test/son-kosu/atlanan.txt`).
- v91 hazırlığı: geçici kopyada `ENGINE_V = 91` + yalnız `v >= 91` kapılı değişiklik → 1024/1024 eşit; kapısız değişiklik → 937 hata (test yakalar). Ayrıntı: `docs/fable/kanit/replay_kayit/OZET.json`.

## Komutlar

```bash
node test/statik/referans.mjs oyun-son                       # özet + kullanılmayanlar (HEPSI=1: her dosya ve nedeni)
node test/statik/dosya_siniri.mjs oyun-son                   # kalıcı test
node tools/dosya/model_paketle.mjs oyun-son                  # models paketleri (kaynak: _tasarim/arsiv/models)
NODE_PATH=/opt/npm-tools/node_modules node tools/dosya/vendor_paketle.mjs oyun-son   # three eklentileri (esbuild)
node tools/dosya/esya2_birlestir.mjs oyun-son
node tools/dosya/veri_birlestir.mjs oyun-son
node tools/dosya/gorsel_paketle.mjs oyun-son                 # gp-*.js + gorsel-paket.js
node --experimental-default-type=module test/uyum/replay_kayit.mjs oyun-son
python3 -m http.server 8772 -d oyun-son & PORT=8772 NODE_PATH=/opt/npm-tools/node_modules bash test/calistir.sh tarayici
PORT=8772 NODE_PATH=/opt/npm-tools/node_modules node test/tarayici/ag_hatalari.js docs/fable/kanit/dosya_siniri/ag_hatalari.json
```

## Test sonuçları (bu dalda gerçekten koşulanlar; makine 2 çekirdek, başka işlerle paylaşımlı, yük ortalaması 5–8)

| Koşu | Sonuç |
|---|---|
| `PORT=8772 NODE_PATH=… bash test/calistir.sh tarayici` (worktree `python3 -m http.server 8772 -d oyun-son` ile sunuldu) | 26 adımdan 23 GEÇTİ, 3 KALDI: `KORANT_V11_PVP_DISPATCH` (170 sn zaman aşımı; aynı test tek başına 138 sn'de **rc=0, 7168/7168 eşit**), `Tarayıcı duman ocak` ve `Tarayıcı ses+yaratık sancak` (ikisinde de hata 0, savaş 50 sn içinde bitmedi). Duman ocak, değişiklikten ÖNCEKİ ağaçla (git archive HEAD, ayrı kapı) aynı yük altında **aynı şekilde** kaldı → ortam kaynaklı (`kanit/dosya_siniri/duman_ocak_yuk_karsilastirma.json`). Aynı koşuda duman sancak ve ses+yaratık ocak (savaş sonuna kadar), kayıt kurtarma, ses grafiği GEÇTİ. Kanıt: `kanit/dosya_siniri/calistir_tarayici_PORT8772.txt`. |
| `GIT_DIR=/nonexistent bash test/calistir.sh` (git'siz temiz kurulum benzetimi) | Dosya sınırı GEÇTİ, **Replay kayıtları V11/V19/V82/V90 GEÇTİ**, git'li 5c adımı sessizce atlandı (yalnız `atlanan.txt`), sunucu+PostgreSQL GEÇTİ; yine yalnız `KORANT_V11_PVP_DISPATCH` zaman aşımı. Kanıt: `kanit/dosya_siniri/calistir_gitsiz.txt`. |
| 5c git'li canlı replay (v11, v19) | GEÇTİ (her biri 232 savaş). |
| `test/tarayici/ag_hatalari.js` (iki halk, `?gfx=high`, 53 ekran + 8 savaş kipi, geliştirici eylemleriyle seviye 65 + 3B modelli eşyalar + klan) | **Toplam hata 0**: HTTP ≥ 400 = 0, düşen istek = 0, konsol hatası = 0, sayfa istisnası = 0, kırık `<img>` = 0, dolmamış paket görseli = 0; iskeletli modeller yüklendi (`DD_RIGGED`), 14 birleşik dosyanın 14'ü de indi (`addons.js`, `characters/paket.json`, `anims/paket.json`, `glb-paket.js`, `esya2.js`, 5 × `gp-*`, `svg-veri.js`, `p23-acilis-png.js`, `amblem-glif-png.js`, `hub2d-grafik5-veri.js`). Ekran: 49/53 pencere/modal açtı; Han, Ahır, Zafer Anıtı, Klan Karargâhı tam ekran katman olarak açılır (görselleri denetlendi). Savaş: 8 kipin 8'i başladı (stage, arena, banner, anit, depth, kule, well, siege); yük altında 120 sn içinde biten: arena (2 halk), siege (sancak). Kanıt: `kanit/dosya_siniri/ag_hatalari.json`. |
| `node test/statik/dosya_siniri.mjs oyun-son` | GEÇTİ: 500/511, eksik 0 (+1 bilinçli istisna), 61 paket üyesi, 79 bayt eşitliği, 12 aile. |
| `node test/uyum/replay_kayit.mjs oyun-son` | GEÇTİ: 1024/1024. |
