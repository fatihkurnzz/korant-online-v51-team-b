# SES ve BELLEK teknik denetimi (k-ses) — aday kaynak SHA d80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a

Kapsam: Görev A (değişmeyen ses dosyalarının teknik ölçümü, manifest/test karşılaştırması, MIME/Range/SW) ve Görev B (bellek/kaynak yönetimi).
DİNLEME/ESTETİK DEĞERLENDİRME YOK; canlı ses-efekt uyumu, nihai performans kapsam dışı. Oyun/sunucu kodu DEĞİŞTİRİLMEDİ (yalnız `_opus_denetim/` altına betik/kanıt yazıldı; sunucu ayrı bir ana betikten içe aktarılarak çalıştırıldı).

## 0. Özet

| ID | Önem | Durum | Tek satır |
|---|---|---|---|
| SES-01 | BILGI | PASS | 90 ses dosyasının 90'ı manifestle birebir (SHA-256, boyut, kodek, LUFS, dBTP); 0 sapma. Ses dosyaları git'te 2026-11-30'dan beri değişmemiş |
| SES-02 | BILGI | PASS | Kırpma (örnek ≥0,999) 0; hiçbir dosya 0 dBFS üstü değil; DC ofset ≤0,0044 (s03_seviye_atlama.m4a) |
| SES-03 | DUSUK | BILGI | True peak > −1 dBTP: yalnız 3 belgeli istisna (kizil-goz.mp3 −0,5; m04…m4a −0,2; s03…m4a −0,1); repodaki test aynı istisnaları tanımlıyor |
| SES-04 | DUSUK | ACIK_RISK | İki test koşuda KALIYOR (repo içi): `ses_denetim` 4 ("NPC binası c_zirh/c_taki/c_sarf/k_salon ui-hub.js'te yok") ve `v51_ses` 1 (master dosyası) — biri test eskimesi, diğeri izole kopya eseri; ayrıntı §A2 |
| SES-05 | DUSUK | BILGI | Dokümantasyon eskimiş: SES_VE_LISANS_RAPORU.md/DINLEME_KONTROL_LISTESI.md `kizil-goz.ogg` için "+1,0 dBTP" ve 8 eski müzik diyor; ölçüm −1,2 dBTP ve 4 eski müzik dosyası (arka-plan/boss kaldırılmış) |
| SES-06 | DUSUK | BILGI | `intro.*` sonunda 2,57–2,63 sn, `kizil-goz.*` sonunda 0,27–0,55 sn sessizlik; intro "INTRO_DONGU" olarak `<audio loop>` ile döndürülüyorsa her turda ≈2,6 sn boşluk olur (estetik hüküm yok; yalnız ölçü) |
| SES-07 | DUSUK | ACIK_RISK | Müzik (14 döngü) `HTMLAudioElement.loop=true` ile dönüyor (audio.js:543) → kusursuz gapless garantisi tarayıcıya bağlı; ortam döngüleri ise Web Audio + `dikisYumusat` ile (ham dikiş 48× sıçrama içeren dosyalar için yumuşatma gerekli ve yapılıyor) |
| SES-08 | BILGI | PASS | Sunucu MIME tablosu kullanılan tüm uzantıları kapsıyor (mp3/ogg/m4a/mp4/webm); Range gerçek HTTP ile doğrulandı (206/416/200) |
| SES-09 | DUSUK | ACIK_RISK | MIME tablosunda .wav/.opus/.aac/.flac yok (bugün kullanan dosya yok → octet-stream+nosniff); `If-Range` başlığı yok sayılıyor, çoklu aralık (a-b,c-d) 200 tam dosya döner |
| SES-10 | BILGI | PASS | sw.js Range isteklerini hiç yakalamıyor (206 önbelleğe girmez); yalnız 200 yanıtlar önbelleğe konuyor |
| BEL-01 | BILGI | PASS | Sunucu belleği ~190 bin istekte sınırlı: heap testere dişi (kova 100k girişte temizlenir), RSS 300 MB'ta plato; lineer sızıntı yok |
| BEL-02 | DUSUK | ACIK_RISK | Sınırlar "temizle-hepsini" (kova 100 000, fails/regs 50 000): kapasite aşılınca tüm adreslerin hız/kilit sayaçları sıfırlanır; ayrıca `itemBase`/`itemSources` önbellekleri (shared/items.js:324, drops.js:128) anahtarı sınırsız (istemci dizgisi) |
| BEL-03 | BILGI | PASS | İstemci (Chromium, yerel kip): 12 pencere aç/kapa döngüsü ve 6 savaşta heap/düğüm/dinleyici/belge/WebGL kaynakları plato; doğrusal artış yok. "Fable REV04 etkisi = EVET, nihai adayda yeniden doğrula" |

Hiçbir KRITIK/YUKSEK bulgu yok.

---

## A. SES (aday SHA d80a31e1)

### A1. Envanter ve ölçüm — PASS (gerçek ölçüm)
- `find oyun-son -iname '*.mp3|ogg|m4a|wav|opus|aac|flac'` → **90 dosya**: 45 .ogg (Opus), 43 .m4a (AAC-LC), 2 .mp3 (MPEG-L3); .wav yok. JS/HTML/CSS içinde `data:audio` base64 gömülü ses YOK (grep: yalnız `models/*/paket.json` modeller çıktı; ses değil).
- Betik: `_opus_denetim/betik/olc.py` (ffprobe + ffmpeg `ebur128=peak=true` + numpy: örnek tepe, kırpma, DC, baş/son sessizlik <1e-3, dikiş sıçraması, edit-list). Ham: `_opus_denetim/kanit/olcum_ham.json` (90 kayıt), `silencedetect.txt` (−50 dB/0,3 sn).
- Tekrar: `cd k-ses && python3 -I _opus_denetim/betik/olc.py oyun-son docs/fable/ses/SES_MANIFEST_GUNCEL.json _opus_denetim/kanit/olcum_ham.json` (scipy gerekmez; ~55 sn).
- Dağılım (ölçüm): müzik v51 −15,8…−16,3 LUFS; ortam −21,6…−29,0 LUFS; kısa ezgiler (s01–s04) −14,2…−14,7; npc/sfx −15,9…−17,8; intro −13,8/−14,2, kizil-goz −14,4/−12,7. LRA 0,5–9,3. Örnekleme: Opus .ogg 48 kHz, AAC 48 kHz (ffprobe `sr`), MP3 44,1 kHz. Süre/kodek/bit hızı tam tablo `olcum_ham.json`.
- Kırpma: toplam 0 örnek (|x|≥0,999); örnek tepe > 0 dBFS: yok. DC ofset en kötü 0,0044 (FS) — ihmal edilebilir.
- True peak: 3 dosya −1 dBTP üstünde (SES-03). Opus .ogg'ların en yükseği m09_pvp_arena −1,2.
- Baş/son sessizlik (<1e-3): müzik/ortam döngüleri 0–13 ms (olağan); kısa ezgiler 1–64 ms; intro baş 86 / son 2572 ms; kizil-goz baş 116 / son 272 ms (silencedetect −50 dB: intro son 2,63 sn, kizil-goz 0,52 sn). Sprite dosyalarında (npc/sfx) 0,3 sn baş/son boşluk (tasarım: sprite ayrık parçalar).
- Döngü dikişi (son örnek→ilk örnek sıçraması, 99. yüzdelik ardışık fark oranı): müzik dosyalarında ham oran ≤3,3 (sorunsuz). Ortam dosyalarında 15 dosyada 10×–48× (örn. `amb_ahir.m4a` 0,207 sıçrama = 48×, `amb_hava_sis.*` 42–45×, `amb_yemin_pazari.m4a` 23×, `amb_zindan_zkule.m4a` 23×). audio.js:293 `dikisYumusat` (40 ms eşit güçte karışım) bunu bellekteki kopyada gideriyor; repo testi (ses_denetim D bölümü) bunu denetliyor. Yani **ham dosya tek başına bir tıkırtı üretebilir; uygulama yumuşatmaya bağlı**.
- MP3 gapless: `intro.mp3` ve `kizil-goz.mp3` yalnız `Info` (Xing) başlığı taşıyor, LAME uzantısı (encoder delay/padding alanı) YOK; ffprobe start_time 0,025057 sn (ffmpeg varsayılanı 1105 örnek). Yani encoder gecikmesi bilgisi dosyada yazılı değil; tarayıcıya göre döngü başı 26 ms kayabilir. m4a dosyalarında edit-list var (1024 örnek ≈21,33 ms hazırlık kırpılıyor; çözülen süre = kapsayıcı süresi). Opus pre-skip Ogg başlığında standart. → SES-06/SES-07.

### A2. Manifest ve testlerle karşılaştırma
Koşulan komutlar (RC, çıktılar `_opus_denetim/kanit/test_*.txt`):

| Komut | RC | Sonuç |
|---|---|---|
| `node --experimental-default-type=module test/birim/ses_denetim.mjs oyun-son` | 1 | 1136 geçti, 4 kaldı |
| `node --experimental-default-type=module test/birim/ses_on_denetim.mjs oyun-son` | 0 | 168 geçti, 0 kaldı |
| `node --experimental-default-type=module test/birim/v51_ses.mjs oyun-son` | 1 | 300 geçti, 1 kaldı |
| `python3 -I test/ses/bas_son_sessizlik.py oyun-son kanit/bas_son.json` | 0 | 84 dosya; >20 ms sessizlik: 9 kayıt (intro×2, kizil-goz×2, s01/s02/s03) — benim ölçümümle aynı |
| `python3 -I test/ses/ses_manifest.py` | KOŞULMADI | ağır (≈8 dk, eski yollara bağlı `/home/claude/...` teslim zip'leri yok); yerine kendi ölçümüm manifestle karşılaştırıldı. Yeniden üretim `test/ses/yeniden_uret.sh` kaynak/girdi yollarını gerektirir → BLOCKED (girdi yok), sonuç etkisi yok |

Manifest karşılaştırması (`docs/fable/ses/SES_MANIFEST_GUNCEL.json`, 90 kayıt): SHA-256 **90/90 eşit**, boyut 90/90 eşit, kodek/örnekleme/kanal/bit hızı sapma 0, LUFS ve dBTP farkı >0,15 olan **0 dosya**. Manifest hedefi/ölçüt: test `ses_denetim.mjs:152-156` "true peak ≤ −1 dBTP, istisnalar TP_ISTISNA" → ölçümle uyuşuyor (istisna dosyaların değerleri birebir −0,5/−0,2/−0,1). Grup ortancası ±3 LU testi repo testinde geçti. `git log -- oyun-son/audio` son değişiklik 2026-11-30 (3a500413/d66535ed): bu kopyada ses dosyaları REV04'ten bağımsız görünüyor; yine de REV04'te yeniden doğrulanması gerekenler: (a) `oyun-son/audio/**` içinde herhangi bir SHA farkı; (b) `js/ses-v51-harita.js`, `sfx.js`, `audio.js`, `npc-ses.js`, `ui-hub.js` (bağlantı testleri bunlara bağlı); (c) manifest tarihi 2026-12-10, üretim aracı `tools/ses/manifest_guncelle.py`. Yeniden doğrulama komutu: yukarıdaki olc.py + karşılaştırma (aşağıdaki §A5).

**SES-04 ayrıntı (test kalıyor):**
- `ses_denetim.mjs:108-109`: `BINA_KISI` anahtarlarını `ui-hub.js` içinde `id: 'xxx'` kalıbıyla arıyor; c_zirh, c_taki, c_sarf, k_salon artık orada `ESKI_NOKTA` haritasında (ui-hub.js:663) ve hub2d.js/ui-town.js'te tanımlı. Beklenen: 0 kalan; gerçek: 4. Kök neden büyük olasılıkla test düzenlenirken yerleşimin değişmesi (test eskimesi), NPC sesinin gerçekten tetiklenip tetiklenmediği bu testle KANITLANMAMIŞ (canlı doğrulama yapılmadı; kapsam dışı). Docs `test_kosu/ses_denetim.txt`: "1056 geçti, 0 kaldı" (dokümantasyondaki koşuda 1056; şimdi 1140 denetim → test sonradan genişlemiş/değişmiş). Fable REV04 etkisi: BELKI (ui-hub/hub2d REV04'te değişebilir). Çözüm: testi `hub2d.js`/`ESKI_NOKTA`'yı da tarayacak şekilde güncelle ya da bina kimliklerini tek kaynaktan (NPC_BINA) denetle.
- `v51_ses.mjs:74`: master dosyası `${K}/../masters/audio/intro_ozgun_master_128k.mp3` varlığı + SHA. Benim izole kopyamda `masters/` klasörü yok (kopyaya alınmamış) → KALDI bir eser. Ana depoda `masters/audio/intro_ozgun_master_128k.mp3` VAR ve SHA-256 = 9fabfbc0d7abb89784b7a3df1a0718b09742a9f261d2cf49fa35669181e63a5d (testin beklediğiyle aynı; salt okuma ile doğrulandı). Yani gerçek sapma yok: test, koşulduğu dizinde `masters/` gerektiriyor.

### A3. Sunucu MIME / Range / SW
Kaynak: `sunucu/sunucu.mjs:20` MIME tablosu: .mp3 audio/mpeg, .ogg audio/ogg, .m4a audio/mp4, .mp4 video/mp4, .webm video/webm; **.wav/.opus/.aac/.flac/.m4v yok** (octet-stream + nosniff döner; bugün bu uzantıda dosya yok → SES-09 DUSUK). Ogg içindeki Opus `audio/ogg` ile verilir (Chromium/Firefox oynatır; Safari Opus-in-Ogg'u oynatmaz — kod zaten m4a yedeğine düşüyor).
Gerçek HTTP (sunucu `createServer`, port 8911, `curl`; ham çıktı `kanit/range_http.txt`), dosya `amb_ahir.m4a` (354107 B):

| İstek | Beklenen | Gerçek |
|---|---|---|
| Range: bytes=0-99 | 206, 0-99/354107 | 206, `Content-Range: bytes 0-99/354107`, CL 100 |
| bytes=-100 | 206, son 100 bayt | 206, 354007-354106; bayt karşılaştırması (cmp) EŞİT |
| bytes=10-19 | 10 bayt | cmp EŞİT |
| bytes=354000- | 206 | 206 (107 bayt) |
| bytes=354107- / 500000-600000 / 5-2 / -0 | 416 | 416 + `Content-Range: bytes */354107` |
| bytes=0-999999999 | 206 (kırpılmış) | 206 0-354106/354107 |
| bytes=-999999 | 206 (tüm dosya) | 206 0-354106 |
| bytes=0-0,5-9 (çoklu) | 206 multipart ya da 200 | 200 tam dosya (RFC'ye uygun; ses elemanları çoklu aralık göndermez) |
| bytes=- / items=0-5 | 200 | 200 |
| HEAD + Range | 206, gövdesiz | 206 |
| Aralıksız GET | 200, SHA = dosya | 200, SHA-256 dosyayla eşit |
Her yanıtta `Accept-Ranges: bytes`, doğru Content-Type. Eksik: `If-Range` desteği yok (Range'e If-Range eklenirse dosya değişmiş olsa bile 206 döner; RFC ihlali ama ses akışında nadir; SES-09). `If-None-Match` Range'den önce işlendiği için tam 304 dönebilir (zararsız).
sw.js (satır 24-26): `if (r.headers.has('range')) return;` → Range istekleri SW'den geçmez, 206 önbelleğe girmez; yalnız `res.status===200` yanıtlar `c.put` ile önbelleğe alınır (ağ-önce). Okuma + gerçek sunucu davranışıyla tutarlı; tarayıcıda SW altında canlı Range testi yapılmadı (ACIK_RISK, düşük). Not: SW her 200'ü (ör. 1,9 MB intro.mp3, tüm müzik dosyaları) çalışma önbelleğine yazar, boyut/adet sınırı ve evict yok (DD_BUILD=null iken tek `dd-dev` önbelleği, kota dolarsa `put` hatası sessizce yutuluyor) → BILGI.

### A4. Fable REV04 etkisi
Ses dosyaları: HAYIR (git geçmişi 11-30'dan beri sabit; ancak REV04 yeni ses eklerse manifest dışı dosya olur — olc.py yeni dosyayı yakalar). Test eskimesi (SES-04): BELKI. Dokümantasyon (SES-05): HAYIR.

### A5. Yeniden doğrulama komutları (nihai adayda)
```
cd <aday>; python3 -I _opus_denetim/betik/olc.py oyun-son docs/fable/ses/SES_MANIFEST_GUNCEL.json olcum.json
python3 - <<'P'   # SHA/LUFS/TP karşılaştırması
import json;R={r['yol']:r for r in json.load(open('olcum.json'))};M={m['yol']:m for m in json.load(open('docs/fable/ses/SES_MANIFEST_GUNCEL.json'))['dosyalar']}
print(set(R)^set(M),[k for k in R if k in M and R[k]['sha256']!=M[k]['sha256']])
P
```

---

## B. BELLEK VE KAYNAK YÖNETİMİ

### B1. Sunucu — kaynak okuması + gerçek ölçüm
Bellek içi yapılar (okuma): `kova` (sunucu.mjs:85-86; adres başına jeton kovası, 100 000 girişte `clear()`), `fails` (auth.mjs:20-27; 50 000'de `clear()`), `regs` (auth.mjs:29-30; 50 000'de `clear()`), `SK` (sunucu.mjs:23; yol|kodlama anahtarlı sıkıştırılmış tampon, dosya sayısı × 2 ile sınırlı; ses/görsel sıkıştırılmaz), `sayfalar` (≤2 giriş), `BY_SKU/BY_STORE`/`IDX` sabit tablolar, `repeatXpRate` (modes.js:154, bölge sayısı kadar), `MemoryStore` (oyun verisi: doğası gereği hesapla büyür; kapsam dışı). **Sınırsız olabilecek:** `itemBase` önbelleği (shared/items.js:324, `cache.set(b, null/def)`, anahtar = çağıran dizgisi) ve `itemSources` önbelleği (drops.js:128, anahtar b|g). `codex.item` işleyicisi önce `ALL_BASES.has(b)` doğruluyor (game.js:346), bu yüzden o yol sınırlı; benim fuzz'ımda rastgele `b` dizgileriyle ~60 bin `/api/act` (≈55 eylem türü, rastgele argüman) heap'te sınırsız artış göstermedi (aşağıdaki sonuç), yani istemci dizgisi önbelleğe sızdığı bir yol bulunamadı — ama bu tüm eylem türleri için ispat değildir (ACIK_RISK, BEL-02).

Gerçek ölçüm: `node --expose-gc _opus_denetim/betik/sunucu_host.mjs 8912 <geçici dosya deposu> <csv>` (sunucu.mjs içe aktarılıp aynı süreçte başlatıldı; DD_PROXY=1; FileStore, geçici dosya; yapılan değişiklik yok; her 5 sn'de `gc()` sonrası `memoryUsage`). Yük: `_opus_denetim/betik/yuk.mjs` (12 tur × [5000 statik/geçersiz yol/`?v=` sorgusu/Range/Accept-Encoding + 5000 geçersiz API (401/404/405/bozuk JSON/hatalı giriş) + 5000 `/api/act` (3 hesap, 55 eylem türü, rastgele argüman) + 1500 tek-IP isteği], her istekte farklı `X-Forwarded-For`). Toplam ≈ 190 000 istek: statik 200×40548, 206×1292, 400×6054, 404×12106; API 400/401/404/405 = 12155/26882/12038/8925; act 200×60000; tek IP 429×16983 (hız freni çalışıyor).
Sonuç (`kanit/sunucu_bellek_uzun.csv`, 85 örnek/420 sn; faz zaman damgaları `sunucu_fazlar_uzun.log`):
- heapUsed (gc sonrası): başlangıç 15,6 MB → tur sonları 18,7, 20,6, 21,9, 23,7, 25,1, 26,3, 27,3, 30,1, 31,3, 32,4 MB, **tur 11'de 21,0 MB'a düşüş** (kova 100 000 girişe ulaşınca `kova.clear()`; bu tam olarak beklenen testere dişi: tur başına ≈10 bin farklı adres → ≈1,2 MB), son 22,7 MB. Doğrusal eğim tüm süre 0,87 MB/dk, son yarı −3,2 MB/dk (düşüş yüzünden).
- rss: 172 → 265 (ilk tur, sıkıştırma önbellekleri + tamponlar) → 300 MB; tur 6'dan sonra +≈1 MB/tur, plato. external/arrayBuffers 28 MB civarında salınıyor (maks 53 MB).
- Yani **sınırsız büyüme yok** (bu yük altında); bellek, kapasite sınırlarıyla (kova 100k) sınırlı.
- Daha kısa ilk koşu (3 tur, `sunucu_bellek.csv`) tutarlı: heap 15,6→21,7 MB.
- Sunucu günlüğü (`sunucu3.log`): beklenmeyen hata/çökme yok.
Tekrar: `KOK=$PWD node --expose-gc _opus_denetim/betik/sunucu_host.mjs 8912 /tmp/d.json out.csv & KOK=$PWD TUR=12 N=5000 node _opus_denetim/betik/yuk.mjs 8912 faz.log`.

**BEL-02 (DUSUK, ACIK_RISK):** `kova.clear()`/`fails.clear()`/`regs.clear()` kapasite aşılınca TÜM kayıtları siler — saldırgan 50 bin (giriş başarısızlığı; ama her başarısızlık kendi IP sayacını artırır) / 100 bin farklı adresle başkalarının hız-sınırı ve hesap kilitlerini sıfırlayabilir. Adresler `DD_PROXY=1` ile yalnız vekilin eklediği EN SAĞDAKİ X-Forwarded-For kaydından okunduğundan saldırgan adres üretemez (DD_PROXY=0'da hepsi uzak adres tek). Etki: yalnızca gerçek çok sayıda farklı istemci varsa (örn. IPv6 /64 dönüşümü). Çözüm önerisi: LRU/zaman-damgalı süpürme (eski girişleri sil, hepsini değil). Not: bu bulgu "bellek sızıntısı" değil "sınırın teşkil ettiği sıfırlama"dır; GUVENLIK_DENETIMI.md'de benzer olabilir, tekrarlanmadı. Fable REV04 etkisi: HAYIR (sunucu).

### B2. İstemci (Chromium, yerel kip, `?gfx=high`, SwiftShader yazılım GL)
Betik `_opus_denetim/betik/istemci_bellek.js` (+ `istemci_bellek2.js`: WebGL sayaçları `DD_GFX.stats()`), CDP `HeapProfiler.collectGarbage` ×2 + `Performance.getMetrics`. Akış: `.ld-go`→race→ad+`#olzgo`→`#tkenter`→Geç→`.tskip`→`.p26o-x`/"Evet, atla" (CLAUDE.md akışı; `.ld-go` tıklaması "false" döndü ama oyun açıldı: otomatik ilerledi, akış bozulmadı) → hub (`data-hub2d=sancak`) → dev.level 65 + dev.give/gear/kit → 10 pencere (bag, karakter, party, quests, shop, codex, rehber, achs, settings, rank) × 12 aç/kapa → `dd_oto=1` ile 6 savaş (stage 1-1).
Sonuç (`kanit/istemci_bellek.json/.log` 1. koşu; `istemci_bellek_gfx.json/.log` 2. koşu 3 döngü + 5 savaş):

| Nokta | JSHeap (MB) | Nodes | Dinleyici | Belge | DOM öğe | Canvas |
|---|---|---|---|---|---|---|
| başlangıç | 21,2 | 1118 | 191 | 5 | 410 | 2 |
| pencere ×3 | 31,9 | 1041 | 189 | 4 | 408 | 2 |
| pencere ×6 / 9 / 12 | 32,1 / 32,3 / 32,4 | 1041/1068/1069 | 189 | 4 | 408 | 2 |
| savaş 1 / 2 / 3 / 4 / 5 | 36,2 / 36,4 / 36,5 / 36,6 / 36,6 | 1241/1241/1242/1268/1250 | 204 | 4 | 503–508 | 2 |
| savaş 6 | 36,7 (savaş 90 sn içinde bitmedi) | 1346 | 204 | 5 | 508 | 2 |

- İlk pencere turundaki 21→32 MB sıçraması tembel yüklenen modüller/veri (bir kerelik); 12. döngüye kadar +0,5 MB, dinleyici 189 sabit, düğüm sabit → **sızıntı yok**. Savaş başına +≈0,1 MB (36,2→36,7 / 6 savaş), dinleyici 204 sabit, DOM düğümleri 503–508 plato.
- WebGL (2. koşu, `DD_GFX.stats()`): geometries 19→21→25 (savaş 1'den sonra sabit 25), textures 17→24→40 (savaş 1'den sonra sabit 40), programs 16→17→21 (sabit); savaş 1..5 arası değişim 0. Bağlam kaybı olayı gözlenmedi (konsol/pageerror: kayıtta bakıldı, JSON `hata` alanı boş).
- Savaş 6 (1. koşu) 90 sn'de sonuç ekranına ulaşmadı (yazılım GL'de ≈60 sn/savaş; zaman aşımı ölçüm eseri olabilir); sızıntı sonucunu etkilemez.
- Sınırlar: tek halk (Elentha), tek savaş türü (stage 1-1), 12 pencere döngüsü; 3B hub/savaş sahnesi swiftshader ile; gerçek cihaz değil. **Grafik REV04 sürdüğü için bu sonuç "Fable etkisi = EVET, nihai adayda yeniden doğrula"**; yalnız ham eğilimdir.
Tekrar: `python3 -m http.server 8913 -d oyun-son & node _opus_denetim/betik/istemci_bellek2.js 8913 out.json 12 6`.

---

## C. Yapılmayanlar / BLOCKED
- `test/ses/ses_manifest.py` ve `yeniden_uret.sh` tam koşusu: BLOCKED (girdi zip'leri/`/home/claude/korant_work/ses` yok, 8 dk ağır ölçüm); onun yerine bağımsız ölçüm (`olc.py`) manifestle karşılaştırıldı.
- Tarayıcıda SW altında canlı Range/önbellek davranışı: yapılmadı (SW'yi kaynaktan okudum; yalnız sunucu Range'i gerçek HTTP ile).
- Ses dinleme, canlı ses-efekt uyumu, Safari/iOS Opus/AAC çözme: kapsam dışı / yapılmadı. PostgreSQL deposu altında bellek ölçümü yapılmadı (FileStore ile). `itemBase` önbelleğine sınırsız dizgi sızdıran gerçek yol arandı, bulunamadı (kanıt: heap plato) fakat tüm ~94+ eylem türü tek tek denetlenmedi.
- İstemci: iki halk, tüm savaş kipleri, 30+ dk oturum, mobil cihaz: yapılmadı.
- Port/PG: kullanılmadı (PG kümesi açılmadı); başlatılan sunucu/HTTP süreçleri durduruldu.

## Koordinatör doğrulaması (Opus)
- SES-04 v51_ses: tam aday ağacında (`masters/` dahil) `node test/birim/v51_ses.mjs oyun-son` → RC=0, 301 geçti 0 kaldı (`kanit/v51_ses_aday.log`). İzole kopyadaki tek kalış ortam kaynaklı; gerçek sapma yok. ses_denetim.mjs 4 kalış ayrıca tam regresyon koşusunda (REG-) izlenir.
