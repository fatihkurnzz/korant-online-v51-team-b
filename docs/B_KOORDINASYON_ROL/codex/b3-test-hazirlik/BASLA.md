# B3 Dalga 2–3 test hazırlığı

Hazırlık kaynağı `2b09488ebbae855ccb7f0b495e5de31b09daec01`. V4.2 `42547f4`, çekirdek denetim araçları `1a9b3d9`, GPT koordinasyonu `92e693c`. Bu teslimin statüsü **test hazırlığı**. Dalga 2 canlı uygulama kapısı GPT’nin çekirdek kararıyla kapalı. Ortak kayıtları Neon eşitler.

| Teslim | Kapsam |
|---|---|
| [B3_KAPSAM.csv](B3_KAPSAM.csv) | 108 ID, 432 temel yatay bağlam, 8 ortak ikinci halk yatay bağlamı, 220 portrait, 108 özel durum bağlamı, 24 çekirdek yenilgi/bildirim eki, 21 tarihsel tekrar çekim. Toplam 813 bekleyen satır. |
| [kapsam.json](kapsam.json) | Dalga 1/2/3 için 6/46/56 ID, başlangıç rotası, JPG ve tarihsel PNG hash’leri, özgün fişler ve gereken bağlamlar. |
| [Ses ve animasyon](SES_ANIM_MATRISI.csv) · [Kapanış](KAPANIS_MATRISI.csv) | 115 zaman aralığı ve tetik incelemesi, 32 kapanış maddesi. Kapanış 22 fiziksel cihaz V4.2 uyarınca kapsam dışı. |
| [Pilot](pilot/) · [Kalanlar](KALANLAR.md) | Yerel Chromium doğrulaması, ham ölçümler ve etkin girdi kimlikleri. |

## Başlat

Node 24, Playwright 1.65.2, Chromium, paketleyici için esbuild/acorn/acorn-walk, yardımcı araçlar için Python 3.10+ ve A/V önizlemesi için FFmpeg kullanıldı. Node bağımlılıklarını ayrı bir dizine kurup `NODE_PATH` ile gösterin. Adayı ve yayın dosyalarını ayrı dizinlerde tutun. Yayın oluşturulurken test dışa aktarımları yalnız geçici paketleme kopyasına eklenir.

```sh
git worktree add --detach /tmp/korant-aday 2b09488ebbae855ccb7f0b495e5de31b09daec01
cd docs/B_KOORDINASYON_ROL/codex/b3-test-hazirlik

# NODE_PATH bu komutta paketleyici bağımlılıklarını göstermeli.
bash yayin.sh /tmp/korant-aday /tmp/korant-yayin
# Sonraki komutlarda NODE_PATH Playwright kurulumunu göstermeli.
node run.mjs --list --wave 2
node run.mjs --tree /tmp/korant-aday --publication /tmp/korant-yayin \
  --browser /usr/bin/chromium --out /tmp/korant-kanit --pilot \
  --case '^P35-029/sancak/412x915/en/base$'
```

Bağlam anahtarı `P35-ID/halk/ölçü/dil/durum`. Tarihsel çekimler `OPUS-HAM-01` biçiminde seçilir ve özgün 880×406 TR DPR 2.66 koşulunda hazırlanır. Çekirdek araçları `--wave 1` ile seçilebilir. Nihai aday ölçümü için ilgili dondurulmuş SHA’dan yeni yayın üretin ve `--pilot` yerine aday ölçümüyle kaydedin. `--kind OZEL`, `--kind TARIHSEL` ve `--case` ile eksik bağlamları seçin. Aynı komut geçerli checkpoint’i yeniden kullanır. `--retry` yeni denemeyi ayrı dizine yazar.

Checkpoint; aday, yayın, fikstür, koşucu, ölçüt, tarayıcı ve bağlamı SHA-256 ile bağlar. Ham kayıtta gerçek HTTP varlık hash’leri, savaş kaydı, dokunma olayları ve kanıt dosyası hash’leri bulunur. Eski PNG hash’i ve özgün JPG hash’i ayrı alanlardır. Görsel inceleme için doğrulanmış JPG arşivini verin. Tarihsel arşivi `--historical-zip` ile verince 21 fişin ayrı SHA-256 girdileri kullanılır.

```sh
python3 collect.py /tmp/korant-kanit /tmp/korant-inceleme \
  --reference-zip /mutlak/KORANT_P35_108_ORIJINAL_1536x864_GEMINI_GORSEL.zip
(cd /tmp/korant-inceleme && sha256sum -c SHA256SUMS)
python3 kapanis.py /tmp/korant-aday
```

## Ölçüm ve değerlendirme

- Giriş, güvenilir CDP dokunması, özel durum tetikleri ve mevcut oyun eylemleri kullanılır. Yerel kayıt fikstürleri oyunun `newPlayer`, `MemoryStore` ve gerektiğinde gerçek `dispatch` yolundan oluşturulur. Ödül postası başlangıç belgesi olarak yüklenir. Savaş sonucu, ödeme, dokunma ve kaydırma gerçek uygulamada gözlenir.
- Döndürülmüş geometri ve border/padding negatif kontrolü [denetimdeki kaynakla](upstream/geometry.cjs) byte düzeyinde eş. Ölçüm fiili hedef boyutunu, viewport dışını, metin kırpılmasını, hit-test, çakışma, kırık görsel ve kaydırmayı yazar. EN sızıntı işaretleri korunmuş adlar açısından gözle incelenir. Dokunma ve görsel sonuçları V4.2’nin 44 CSS px ve 35/20/20/15/10 rubriğine göre değerlendirilir.
- Özel fişlerde gerçek kayıt ve sürüm uyumu ayrıca incelenir. Tarihsel Ustalık mekanizması güncel kaynakta kaldırılmış olduğundan ilgili fiş güncel Karakter ekranını ve karşılaştırma açığını birlikte gösterir. Tarihsel savaş ara karelerinde **1×** hız ve gerçek aşama doğrulaması kullanılır. Tarihsel aşama 2 ve ilk başkent çekimleri bağımsız olaylar olarak tutulur.
- [Ses matrisi](SES_ANIM_MATRISI.csv) tetik, kaynak aralığı ve inceleme koşulunu verir. Örneğin Han için yukarıdaki komuta `--av-id AV-028 --av-seconds 3` eklenir. Canlı döngü için süreyi gereken birleşimi görecek kadar uzatın. Koşucu CDP kareleri, Media load/play kimlikleri, Web Audio start/stop/ended, sahne/animasyon olayları ve oyun ses karışımını yazar. `python3 render_av.py <checkpoint-dizini> /tmp/inceleme.mp4` görüntü ve sesin ortak saatli inceleme kopyasını üretir. HTML medya açılış sesi için aynı playerId, dosya SHA’sı ve dinleme kanıtı ayrı kaydedilir.
- Özel ses tetikleri için `--fixture`, `--class` ve savaş rotalarında `--stage` ile gerçek durum hazırlanabilir. Nadir boss, grup etkinliği, NPC kapsamı ve lisans zinciri ilgili fiş üzerinden ayrıca incelenir. Uygulanabilir gerçek tetik yoksa ilgili satır açık kalır. Kapanış aracı eski kaynakların varlığını raporlar. Sonucun geçerli adayla ilişkisini bağımsız inceleme karara bağlar.

[Özgün fişler](inventory/) ortak Drive girdi ZIP’inden geldi. ZIP SHA-256 `8709119db6b70907e42489c186446cdc46f3178e8a16380d8d956417f1283464`. Ayrı özgün JPG ZIP’i `f14c9326b03c50e990853d1af9452ad2d114b7a6c833d355a2e17e1c8876c157`, 108/108 JPG hash doğrulandı. `python3 kapsam.py` ve `python3 review_plan.py` taslakları yeniden üretir.
