# Korant Online V51 — güncel yerel ürün kurulumu

**Güncelleme: 14 Aralık 2026.** Ürün dalı `team-b/batu-devam`, ürün dizini `oyun-son/`. Geçerli ürün kararları [tools/astra/KARARLAR.md](tools/astra/KARARLAR.md) içindedir. Oyun tarayıcıda yerel kayıt kullanır; hesap/giriş ve çevrimiçi sunucu yolu ertelenmiştir. Eski sunucu ve kabul kayıtları aşağıdaki tarihsel bölümde korunur.

## Yerel ürünü açma

Depo kökünden:

```bash
python3 -m http.server 8765 -d oyun-son
# Paketli ürün: http://localhost:8765/index.html
# Geliştirme kaynakları: http://localhost:8765/kaynak.html
```

Bu yerel kullanım için PostgreSQL veya Unity kurulması gerekmez. Motor sürümünün kaynağı `oyun-son/shared/battle.js` içindeki `ENGINE_V` değeridir (bu güncellemenin tabanı `e05150e9` için 93). Tarihsel motor 90/91 kabul sonuçları güncel sürüme aktarılmaz. Gerçek ödeme etkin değildir.

## JS/CSS paket üretimi

Node.js 22+ gerekir. Paketleyici `esbuild`, `acorn` ve `acorn-walk` modüllerini kullanır. Tek bir `/opt/npm-tools` yolunun her ortamda bu modülleri içerdiği varsayılmaz.

Bu kurulum örneği [BECERI_KAYDI.md](docs/BECERI_KAYDI.md) içindeki **6 Aralık Batu ortamının kayıtlı sürümlerini** temel alır: esbuild **0.28.2**, Acorn **8.19.0**, acorn-walk **8.3.5**. [FABLE_DURUM.md](docs/B_KOORDINASYON/FABLE_DURUM.md) farklı Fable ortamında Acorn **8.18.0** kaydeder; o tarihsel kayıt değiştirilmez. `tools/paket/durum.json` yalnız esbuild sürümünü kaydeder. Aşağıdaki depo dışı araç dizini bu örnek için açık seçimdir; projeye yeni araç manifesti eklenmemiştir.

```bash
# Depo kökünde, araçları komşu bir dizine kur:
KORANT_ARAC_KOK="$PWD/../korant-araclar"
npm install --prefix "$KORANT_ARAC_KOK" --save-exact --ignore-scripts esbuild@0.28.2 acorn@8.19.0 acorn-walk@8.3.5
NODE_PATH="$KORANT_ARAC_KOK/node_modules" node tools/paket/paketle.mjs
```

Mevcut ve doğru kurulmuş başka bir araç dizini de `NODE_PATH` ile verilebilir. Tarihsel Batu yolu `/opt/korant-tools/node_modules` idi; bu yolun yeni makinede var olduğu varsayılmaz. Kullanılmayan `test/css` PostCSS aracı bu paket üretiminin parçası değildir.

Kaynaklar değiştiğinde üretilen `index.html`, `pk-*` paketleri ve `tools/paket/durum.json` aynı değişiklik kümesinde tutulur. Güncel yayın dosya sayısı sabit bir eski sayıdan alınmaz:

```bash
node tools/paket/yayin.mjs liste
```

Ana yayının dosya sayısı serbesttir. Kaynak dışı bırakılan dosyaların kaydı `tools/paket/durum.json` içindeki `kaynak_yalniz` alanıdır. Yerel paket üretimi, kamuya yayınlama veya yeni kabul koşusu değildir.

## Shared kaynaklarının izlenen Unity kopyası

Kopyalama kapsamındaki bir `oyun-son/shared/` dosyası değişirse aynı commit'teki Unity kaynak kopyası da güncellenir:

```bash
node unity/tools/js_esitle.mjs
```

Bu komut mevcut bağımlılık listesinin kaynak kopyasını üretir; Unity oyununu başlatmaz. [Mevcut workflow](.github/workflows/unity-motor.yml) bu kopyanın güncelliğini ve ayrı Unity araç işlerini denetler. CI raporunda SHA, gerçekten çalışan işler ve varsa atlanan Android işi belirtilir; yeşil Unity sonucu web arayüzü kabulü sayılmaz.

## İsteğe bağlı küçük checkout

Büyük tarihsel kanıtları çalışma dizinine indirmeden kaynaklarla çalışmak için:

```bash
git clone --filter=blob:none --sparse --single-branch --branch team-b/batu-devam https://github.com/fatihkurnzz/korant-online-v51-team-b.git
cd korant-online-v51-team-b
git sparse-checkout set oyun-son tools test/statik unity/tools unity/KorantKesit/Assets/StreamingAssets/js
```

Kök belgeler cone kipinde görünür kalır. Tarihsel `docs/` kanıtları Git geçmişinde korunur; gerektiğinde ilgili dizin ayrıca seçilebilir. Bu checkout tercihi oyun çalışma zamanı belleğini veya yayın paketini değiştirmez.

## Tarihsel kurulum ve kabul komutları

Aşağıdaki eski motor 90/91 dönemi metni kanıt/kullanım geçmişi olarak korunmuştur. Buradaki sunucu, regresyon ve denge komutları güncel yerel kurulumun zorunlu adımları değildir; kapatılmış kabul işlerini yeniden başlatma talimatı oluşturmaz. Eski `/opt/npm-tools` yolu ve 274 dosya sayısı güncel değer olarak kullanılmamalıdır.

<details>
<summary>Motor 90/91 dönemi özgün kurulum kaydı</summary>

# Korant Online — kurulum ve çalıştırma (Fable V51 nihai birleşik kaynak)

Gereksinimler: Node.js 22+, Python 3, (testler için) PostgreSQL 16, FFmpeg/FFprobe; tarayıcı testleri için Playwright + Chromium.

```bash
# 1) Oyun — yerel kayıtlı derleme (sunucusuz; kayıt tarayıcıda)
python3 -m http.server 8765 -d oyun-son            # http://localhost:8765 (index.html = paketli yayın)
#    geliştirme (kaynak modüller, paketsiz): http://localhost:8765/kaynak.html
#    kaynak (js/, shared/, css/, kaynak.html) değişince paketleri yeniden üret ve işle (docs/fable/PERFORMANS.md):
NODE_PATH=/opt/npm-tools/node_modules node tools/paket/paketle.mjs   # esbuild gerekir; test/statik/paket_taze.mjs bayatlığı yakalar

# 2) Yetkili sunucu (hesap, oturum, sunucu tarafı kurallar)
cd sunucu && npm ci && node sunucu.mjs              # http://localhost:8080  (dosya deposu: sunucu/veri/dunya.json)
DATABASE_URL=postgres://… PORT=8081 node sunucu.mjs # PostgreSQL; aynı veritabanına birden çok örnek = çoklu sunucu
DD_PROXY=1 node sunucu.mjs                          # YALNIZ güvenilen ters vekil arkasında (X-Forwarded-For okunur)

# 3) Yerel regresyon (sözdizimi, import, kabul, birim, replay uyumu, sunucu+PostgreSQL)
bash test/calistir.sh                               # ~1 dk
bash test/calistir.sh tarayici                      # + gerçek Chromium: iki halk açılış+savaş, ses/yaratık, kayıt kurtarma, ses grafiği

# 4) Meydan dengesi (çalışma dizininde evidence/ gerekir: cd test/denge)
cd test/denge && LEVEL=50 N=200 OFF=900000000 MIRROR=1 node r28_actual.mjs ../../oyun-son > /tmp/L50.json
python3 r28_ozet.py R28_HEDEFLERI.json /tmp/L50.json
```

Dizinler: `oyun-son/` istemci (`shared/` kurallar ve motor, `js/` arayüz, `css/`, `audio/`, `img/`), `sunucu/` Node sunucusu,
`test/` testler, `tools/denge/` Meydan kalibrasyon araçları, `masters/` özgün ses master'ları (çalışma zamanında yüklenmez),
`docs/fable/` denetim kayıtları. `oyun-son/_tasarim/` tasarım araçları ve raporlarıdır; sunucu bu yolu servis etmez.

Motor sürümü: `oyun-son/shared/battle.js` `ENGINE_V = 90`. Eski kayıt ve tekrarlar kendi sürümleriyle oynatılır
(`test/uyum/replay_kayit.mjs`: V11/V19/V82/V90 motorlarıyla kaydedilmiş 1024 savaş, git gerekmez; git geçmişi varsa ek olarak
`test/uyum/replay_uyum.mjs`). Gerçek ödeme yoktur: `/api/pay/*` her zaman `pay-off` döner.

Ana yayında dosya sayısı yalnızca raporlanır. Özel Yapıt için platform kısıtları ayrı uygulanır. Yayın kümesi = `oyun-son/` − `_tasarim/` − paketlere girmiş
kaynaklar (`tools/paket/durum.json` `kaynak_yalniz`); liste `node tools/paket/yayin.mjs liste`, kopya `node tools/paket/yayin.mjs kopya <hedef>`.
`test/statik/dosya_siniri.mjs` sayıyı bildirir, eksik başvuruları ve paket bütünlüğünü denetler (`docs/fable/DOSYA_SINIRI.md`).
Açılış performansı, paketler ve ölçüm: `docs/fable/PERFORMANS.md`.
Tarayıcı testleri `PORT` ortam değişkenine bağlanır (varsayılan 8765; o kapıda bu ağacı sunan bir sunucu varsa yenisi açılmaz).

## 2. tur ekleri (motor 91)
- Sunucu-otoriteli savaş varsayılan olarak AÇIKTIR (`DD_KOR`, varsayılan 1). `DD_KOR=0` zayıf kiptir (istemci hamle listesi kabul edilir); üretimde kullanmayın.
- `DD_BOTS=1` (varsayılan) yapay dünyayı ve yapay pazarı açar; kapatma kararı işletmecinindir.
- Ters vekil arkasında `DD_PROXY=1`; istek freni `DD_API_RPS` / `DD_API_BURST`.
- Kurulum sonrası doğrulama: `bash test/calistir.sh` (tarayıcı turu için `NODE_PATH=<playwright> bash test/calistir.sh tarayici`).
- Paket bütünlüğü: zip'leri aynı klasöre açın, `MANIFEST_TUM.json` içindeki SHA-256 değerleriyle karşılaştırın.
- Bu teslim yayın değildir: gerçek oyunculara açılmamalı, ödeme sistemi içermez.

</details>
