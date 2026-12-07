# Paket Import Haritası Kusuru Kök Neden Teşhisi (07.12.2026)

> **Kapsam Beyanı:** Bu çalışma salt teşhis amaçlıdır. Depodaki üretim paketleme kaynaklarına (`tools/paket/**`, `oyun-son/index.html`, `oyun-son/js/pk-*`, `oyun-son/css/pk-*`) **müdahale edilmedi**. Tüm yeniden üretimler `61a62b70022f5642effb034f87d5c79bbf59513e` tabanında, `/tmp` altındaki yalıtılmış kopyalarda yapılıp temizlendi.

## 1. Yalıtılmış Yeniden Üretim ve Tarayıcı Kanıtı

Ham ölçümler [`paket_teshis.json`](paket_teshis.json) içindedir. İki yalıtılmış `git archive` kopyasında `NODE_PATH=/tmp/npm-tools/node_modules node tools/paket/paketle.mjs` çalıştırıldı:

| Ölçüm | Durum A: Yalnız `oyun-son` + `tools/paket` (`test/` ve diğer `tools/` yok) | Durum B: Tam arşiv (`oyun-son` + `test` + `tools`) |
|---|---|---|
| `durum.json` `yuzler.giris` | `[]` | `["js/audio.js", "js/i18n.js"]` |
| `durum.json` `yuzler.oyun` | `[]` | `11` modül (`js/ui-core.js`, `js/api.js`, `js/combat.js`, `shared/battle.js`, vb.) |
| `index.html` importmap toplam girdi | `231` | `231` |
| `index.html` `data:` yeniden dışa aktarım | **`0`** | **`13`** |
| `./js/ui-core.js` eşlemesi | `./js/ui-core.js#paketli-yayinda-yok` | `data:text/javascript,export{...}from'dd-oyun'` |
| `node test/statik/paket_taze.mjs <oyun-son>` | **`{"gecti": true, "hata": []}`** (yalancı yeşil!) | `{"gecti": true, "hata": []}` |
| Başsız Chrome `await import('/js/ui-core.js')` | Bağsız ham dosya yüklenir (`ACT.stage === undefined`) | Paketli canlı bağ yüklenir (`typeof ACT.stage === "function"`) |

## 2. Kök Nedenler (3 Ayrı Halka)

1. **Eksik `test/` / `tools/` dizinlerinin sessizce atlanması (`tools/paket/paketle.mjs:284`):**
   - `paketle.mjs:279-284`, paket içi modüllere (`import('/js/...')`) dışarıdan erişen test ve geliştirme araçlarını bulmak için `../test` ve `../tools` klasörlerini tarar:
     ```js
     for (const d of ['test', 'tools']) if (fs.existsSync(path.join(KOK, '..', d))) ara(path.join(KOK, '..', d));
     ```
   - `oyun-son` tek başına bir `git archive` / geçici dizine çıkarıldığında (`test/` yoksa veya yanında başka `tools/` yoksa) `fs.existsSync(...)` sessizce `false` döner; `yuzIstek` kümesi boş kalır (`yuzler: { giris: [], oyun: [], erisilemez: [] }`, `uyari: []`), hiçbir hata fırlatılmaz.
   - Bunun sonucunda `paketle.mjs:301-305` hiçbir `data:` girdisi yazmaz ve her modülü `#paketli-yayinda-yok` son ekine yönlendirir; `await import('/js/ui-core.js')` kullanan tarayıcı doğrulamaları ya paket dışı ham kopya yükler ya da bozulur (`ACT.stage === undefined`).
2. **`DURUM_YOLU` betik konumuna sabit (`tools/paket/ortak.mjs:6-7`):**
   - `ortak.mjs:7`: `DURUM_YOLU = path.join(ARAC_DIZIN, 'durum.json')` şeklinde betik dizinine sabitlenmiştir; `paketle.mjs` da `KOK` yolunu göreceli `../../oyun-son` olarak çözer. `test/statik/paket_taze.mjs:13` ise `process.argv[2]` ile dış `oyun-son` dizinini kabul etse de `DURUM_YOLU` yine deponun `tools/paket/durum.json` dosyasını okur. Bu ikilik, çalışma kopyası dışında paketleme/tazelik kontrolü yapılırken yanlış eşleşme ve yan etki riski doğurur.
3. **`test/statik/paket_taze.mjs` import haritası yüzeyi denetlemiyor (`test/statik/paket_taze.mjs:18-53`):**
   - `paket_taze.mjs`, `D.girdiler`, `D.ciktilar`, `?v=` karma etiketleri ve `<script>` yapısını doğrular; ancak **`D.yuzler` kümesinin boş olmadığını** ve **`index.html` içindeki `<script type="importmap">` bloğunda `data:` re-export eşlemelerinin yer aldığını hiç kontrol etmez**. Bu yüzden `0` `data:` girdili bozuk Durum A çıktısı bile `paket_taze.mjs` testinden `gecti: true` ile geçmektedir.

## 3. Önerilen Düzeltme (Paketleme Sahibine)

1. **`tools/paket/paketle.mjs`:**
   - Ya `test/` dizini yoksa açık hata (`throw` / `hata(...)`) üretin ve `test/` olmayan dış kopya paketlemeyi reddedin, ya da sürüm denetimli açık bir dış-yüz listesi (`yuzler` yedek manifesti) tanımlayıp `yuzIstek.size === 0` durumunda sessizce boş `data:` üretilmesini engelleyin.
   - İsteğe bağlı `--kok <yol>` desteği eklenirse `DURUM_YOLU` da aynı hedef köke göre yönetilmelidir.
2. **`test/statik/paket_taze.mjs`:**
   - `<script type="importmap">` JSON'unu ayrıştırıp `(D.yuzler.giris.length + D.yuzler.oyun.length) > 0` ve her `yuz` modülü için `importmap.imports['./' + mod]` değerinin `data:text/javascript,` ile başladığını zorunlu kılın (`#paketli-yayinda-yok` düşmüşse test `KALDI` versin).
3. **Kısa vadeli çalışma kuralı:**
   - Ayrı kopyada paket üretilecekse arşiv komutu mutlaka **`git archive <SHA> oyun-son test tools`** ile üç dizini birden içermeli ve üretim sonrası `index.html` import haritasında `data:` girdi sayısının `>= 13` olduğu kontrol edilmelidir.
