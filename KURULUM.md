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
