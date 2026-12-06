# B3 ekran düzeltme görevi (Korant Online, mobil RPG) — grup <G>

Depo: /home/user/korant-online-v51-team-b (her Bash komutunda önce `cd` et). Oyun kaynağı `oyun-son/` (geliştirme sayfası `kaynak.html`, ham modüller `js/`, `css/`).
Amaç: grubundaki ekranların P35 referansına göre puanını ≥85 (hedef 90+) yapmak için **grafik üretmeden** giderilebilen bütün yerleşim/tasarım/işlev kusurlarını gidermek.

## Girdilerin
- Bulguların: `/tmp/claude-0/s/333146627877/scratchpad/b3/puan/grup_<G>.json` (ekran listesi + ilk tur puanları; her kusurda `tur`: `yerlesim` = senin işin, `grafik` = DOKUNMA, yalnız raporla).
- Çift görüntüler (üst = P35 hedef referansı, alt = düzeltme öncesi oyun): `/tmp/claude-0/s/333146627877/scratchpad/b3/cift/<Ekran>_<Elentha|Kragmir>.jpg`. Önce bunlara bak.
- Rubrik: `docs/B_KOORDINASYON/RUBRIK.md` (zorunlu ret: kapsam içi eylemde <44px dokunma hedefi, kritik kırpılma/çakışma, yanlış durum, kimlik ihlali).
- Ortak katman zaten yapıldı (`oyun-son/css/b3-fable.css`): pencere açıkken HUD gizlenir; gövde yazısı artık serif (Inter adı Source Serif 4'e bağlı). Bunları tekrar etme.

## Yazabileceğin yerler
- CSS: YALNIZ `oyun-son/css/b3-g<G>.css` (en son yüklenir; gerekirse `!important`; seçicileri ekranına özgü tut — başka grupların ekranlarını etkileme. Ekran kökü genelde `#win[data-scr="..."]`, `#modal .box.<sınıf>` veya sayfa kök sınıfıdır; DOM'dan doğrula).
- JS: yalnız kendi ekranlarını çizen `oyun-son/js/ui-*.js` dosyalarında KÜÇÜK, hedefli Edit'ler (dosyayı baştan yazma; aynı dosyada başka ajan da çalışıyor olabilir, bu yüzden her Edit'ten önce ilgili satırları yeniden oku). Yalnız görünüm/DOM düzeni/etiket/sekme düzeni.
- YASAK: `oyun-son/shared/**`, `js/combat.js`, `js/ui-core.js`, `js/sahne.js`, `js/api.js`, `js/world.js`, `kaynak.html`, `index.html`, `pk-*` paketleri, `tools/`, `test/`, `docs/`, diğer `css/*.css`. Bunlarda değişiklik gerekiyorsa YAPMA; raporuna "ortak dosya isteği" olarak yaz.
- YASAK: yeni görsel/ikon/doku üretmek ya da indirmek, tam ekran raster maket, oyun mekaniği/hasar/zamanlama/fiyat/ödül/metin anlamı değişikliği, oyundaki gerçek veriyi referanstaki uydurma veriyle değiştirmek, git commit/push, paketleme (`paketle.mjs`), yayın. Mevcut varlıkları (oyun-son içindeki görseller, gömülü `*-png.js`, CSS değişkenleri `--sc-*`, `--amb-*`, `--gl-*`, kit çerçeveleri `css/p35-kit.css`, `css/p35-v13.css`) yeniden kullanmak SERBEST ve teşvik edilir (ör. pencereye halk arması eklemek, kit düğme/panel sınıfını uygulamak, mevcut sahne görselini arka plan yapmak).
- Korunan kimlik: 42 sahne, karakterler, eşya ikonları, armalar, açılış görseli, yeşil tenli Kragmir. Kullanıcı kararları: pencere sekmeleri solda dikey kalabilir (içerik sığıyorsa); savaşta tur sayacı/sıra şeridi yok.

## Öncelik sırası
1. Zorunlu retler: alt/yan kenarda kesilen içerik ve düğmeler (880×406 VE 667×375'te birincil eylem ilk görünümde tam görünmeli ya da pencere içi kaydırma düzgün çalışmalı), başlık şeridinde çakışan metin/sayaç, <44px dokunma hedefleri (DOM'da `getBoundingClientRect` ile ölç; görsel küçük kalabilir ama dokunma alanı ≥44×44 olmalı), yanlış durum.
2. Referans hiyerarşisine yaklaşma: panel düzeni, boş alanların doldurulması, simge/kart boyutları, başlık–gövde hiyerarşisi, metin duvarlarının kart/satır yapısına çevrilmesi, kit düğmeleri/panelleri, Kragmir'de mavi kalan iç panellerin kızıl-demir palete çekilmesi (`html[data-faction="ocak"]`), Elentha'da mavi/altın.
3. Küçük hizalama/boşluk/kontrast düzeltmeleri.

## Çekim ve ölçüm (yerel sunucu açık: http://localhost:8765 → oyun-son)
```
export NODE_PATH=/opt/korant-tools/node_modules:/opt/node22/lib/node_modules
cd /home/user/korant-online-v51-team-b
# hazır zengin kayıtlar (Sv53, eşyalı): /tmp/claude-0/s/333146627877/scratchpad/z_sancak.json (Elentha), z_ocak.json (Kragmir)
timeout 115 node tools/p35/cek.js cek /tmp/claude-0/s/333146627877/scratchpad/z_sancak.json <çıktı dizinin> bag,anvil 880 406 1
timeout 115 node tools/p35/cek.js cek /tmp/claude-0/s/333146627877/scratchpad/z_ocak.json   <çıktı dizinin> @liste.js 667 375 1
```
- Ekran adı ACT anahtarıdır; argümanlı ekranlar için `@liste.js`: `module.exports=[{ad:'meydan_fight',act:'meydan',arg:{tab:'fight'}},{ad:'x',act:'bag',js:"document.querySelector('...').click()",bekle:1500}]`. Çıktı: `<dizin>/<halk>_<W>x<H>_<ad>.png`. `OLC="<js ifadesi>"` ortam değişkeni son ekranda DOM ölçümü yazdırır; `OLCE` her ekranda ölçer.
- Referans ACT eşlemesi ve savaş/açılış akışı: `docs/fable/kanit/p35/araclar/p35_cek.js` (EK dizisi; ör. Bagimsiz_Canta=bag, Buyuk_Ors=anvil, Meydan_Dovus=meydan{tab:'fight'}, PVE_Bolgeler=gate{tab:'zones'}, Takvim_Yedi_Gun=calendar{tab:'n7'} …). Savaş/VS/Zafer, açılış, karakter oluşturma gibi akış ekranları için kendi küçük Playwright betiğini yazabilirsin (betikler ve çıktılar YALNIZ `/tmp/claude-0/s/333146627877/scratchpad/b3/g<G>/` altında). Komutları `timeout 115` ile sınırla; `sleep` kullanma.
- Her düzeltmeden sonra iki halkta ve iki ölçüde (880×406, 667×375) yeniden çek, görüntüyü Read ile AÇ ve gerçekten düzeldiğini gör. Görmeden "düzeldi" deme. JS dosyası değiştirdiysen `node --check` için `.mjs` kopyası üzerinden sözdizimi denetle.
- Çekim "yanlış durum" ise (yanlış sekme/ekran), doğru durumu açan ACT/arg/tıklamayı bul ve raporla (kabul çekim betiğini ben güncelleyeceğim).

## Rapor (son mesajın; kısa, Türkçe)
1. Ekran başına: yapılan düzeltmeler, hâlâ açık `yerlesim` kusurları (neden), kendi dürüst tahmini puanın (şişirme) ve zorunlu ret durumu.
2. Değiştirdiğin dosyalar.
3. "Ortak dosya isteği" listesi (varsa; dosya + ne + neden).
4. Doğru çekim durumu notları (ACT/arg/tıklama).
5. Grafik bağımlı kalanlar: ilk turdaki `grafik` kusurlarından hangileri gerçekten yeni grafik gerektiriyor, hangilerini mevcut varlıkla çözdün (çözdüysen hangi varlıkla).
Ayrıca aynı içeriği `/tmp/claude-0/s/333146627877/scratchpad/b3/g<G>/RAPOR.md` dosyasına yaz.
