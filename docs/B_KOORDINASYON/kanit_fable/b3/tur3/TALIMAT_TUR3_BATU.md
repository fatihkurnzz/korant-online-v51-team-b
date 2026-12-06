# B3 Tur 3 tamamlama — grup ajanı talimatı (Batu, 06.12.2026)

Depo: /home/user/korant-online-v51-team-b, dal `team-b/batu-devam`. Türkçe çalış. Sen bir grup ajanısın (grup numaran isteminde). Aynı anda dört grup ajanı daha aynı ağaçta çalışıyor.

## Önce oku (sırayla)
1. `docs/B_KOORDINASYON/kanit_fable/b3/devir/TALIMAT3.md` — genel kurallar ve "ÜÇÜNCÜ TUR EKİ" AYNEN geçerli. Yalnız içindeki eski yollar ve `timeout 115` aşağıdaki eşlemeyle değişir.
2. `docs/B_KOORDINASYON/RUBRIK.md`
3. Kendi grubunun girdileri (aşağıda).

## Yol eşlemesi (TALIMAT3'teki /tmp/claude-0/s/333146627877/... yolları ARTIK YOK)
- Güncel bulgular (tur 2 puanları = senin girdin): `docs/B_KOORDINASYON/kanit_fable/b3/devir/raporlar/grup3_<G>.json`
- Önceki tur raporu: `.../devir/raporlar/g<G>_tur2_RAPOR.md`; varsa yarım tur 3 raporu `.../devir/raporlar/g<G>_tur3_RAPOR_yarim.md` (ajan beyanı; doğrulanmadı, sen doğrula)
- Çiftler (üst = P35 hedef, alt = TUR 2 oyun çekimi, 880×406): `.../devir/cift2/<Ekran>_<Elentha|Kragmir>.jpg`. Alt yarı ESKİDİR: `oyun-son/css/b3-g<G>.css` ve bazı `ui-*.js` içinde önceki oturumun yarım kalmış tur 3 değişiklikleri zaten commit'li. İlk işin kendi ekranlarını ŞİMDİKİ hâliyle çekip bakmak; çözülmüş kusuru tekrar yapma.
- 667×375 eski çekimleri yok; kendin çek.
- Kayıtlar: `.../devir/durum/z_sancak.json` (Elentha), `z_ocak.json` (Kragmir)
- Dokunma ölçümü: `OLCE="$(cat docs/B_KOORDINASYON/kanit_fable/b3/devir/araclar/olce.js)"`; tur 3 öncesi özet `.../devir/dokunma_olcum_ozet.txt`; 45 ekranlık ACT listesi `.../devir/araclar/liste.js`
- Çalışma dizinin (betik, çekim, ölçüm): `/tmp/claude-0/s/353143847047/scratchpad/b3/g<G>/t3/` ; rapor dosyan: `/tmp/claude-0/s/353143847047/scratchpad/b3/g<G>/RAPOR3.md`
- Ortam: `export NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global`. Yerel sunucu AÇIK: http://localhost:8765 → oyun-son (kapatma, yeniden başlatma). Playwright önkurulu (`playwright install` çalıştırma).
- Örnek: `PORT=8765 node tools/p35/cek.js cek docs/B_KOORDINASYON/kanit_fable/b3/devir/durum/z_sancak.json <çıktı> bag,anvil 880 406 1`
- `timeout 115` zorunlu değil; yapay süre tavanı yok. Asılı kalan komutu makul bir `timeout` ile sınırlayabilirsin. Makine 4 çekirdek ve 6 ajan paylaşıyor: aynı anda birden fazla tarayıcı koşusu başlatma.

## Dosya sahipliği (P5 — katı)
- CSS: YALNIZ `oyun-son/css/b3-g<G>.css`.
- `ui-*.js`: her dosyaya TEK yazar. Bir `oyun-son/js/ui-X.js` dosyasını düzenlemeden ÖNCE kilitle: `mkdir /tmp/claude-0/s/353143847047/scratchpad/b3/kilit/ui-X.js && echo g<G> > /tmp/claude-0/s/353143847047/scratchpad/b3/kilit/ui-X.js/sahip`. `mkdir` hata verirse dosya başka grubundur: DÜZENLEME, isteğini raporuna "ortak dosya isteği" olarak yaz (dosya + tam değişiklik + neden). Yalnız kendi ekranlarını çizen dosyaları kilitle; gereksiz kilit alma.
- KESİN YASAK (hiç yazma): `oyun-son/shared/**`, `js/combat.js`, `js/world.js`, `sunucu/**`, `tools/**`, `test/**`, `docs/**`, `js/ui-core.js`, `js/sahne.js`, `js/ic-mekan.js`, `js/api.js`, `js/i18n/**`, `kaynak.html`, `index.html`, `pk-*`, diğer css dosyaları. Bunlardaki ihtiyaçları raporla; entegratör uygular.
- Git yazma komutu YOK (add/commit/stash/checkout/restore/reset). Paketleme YOK.
- Yeni görsel üretme/indirme YOK. Mevcut varlığı yeniden kullanmak serbest.
- Metin gizleme/silme/kısaltma, oyun verisini referanstaki uydurma veriyle değiştirme, sahte oyuncu/çevrimiçi listesi YOK.
- `ui-core.js DERLI`'ye 'Meydan' ekleme denemesi 667×375'te rakip kartlarını kırptı; tekrar isteme.
- Karakter_Ustalik (P35-041/042): kullanıcı kararı bekliyor. Ustalık sekmesini açma, ekranı eşleme, dokunma; olduğu gibi bırak.
- Pencere arkası sahne koyuluğu, gece tonu, başlık plakası/halk arması: ortak konu; kendi ekran seçicinle mevcut varlık kullanarak (ör. mevcut arma `--amb-*`, kit çerçeveleri) iyileştirebiliyorsan yap, ortak katmana dokunma.

## Mevcut varlıkla çözülebilir "grafik" kusurları (grubuna düşenin gerçek durumunu doğrula; çözülmüşse tekrarlama)
- G1: Halvor ürün simgeleri beyaz zeminli; Örs/Çanta yuvalarında derece rengi; Maelis başlık ikonu; Yakut Al paket görselleri küçük.
- G2: Zafer'de "Örs Tozu" ikonu siyah kare; Bölgeler küçük resimleri/manzara şeridi çok koyu; savaş HUD ilk iki yetenek yuvası okunmaz.
- G3: Sohbet ifade düğmesinde sistem emojisi; Meydan Marketi ürün simgeleri küçük/koyu.

## İş sırası
1. Kendi ekranlarını iki halkta, 880×406 ve 667×375'te şimdiki hâliyle çek + OLCE ölç; görselleri Read ile AÇ.
2. `zorunlu_ret` → yanlış durum → 85 altı ekranlarda `yerlesim` kusurları (büyük `dusum` önce) → mevcut varlıkla grafik → 85–89'u 90'a.
3. Her düzeltmeden sonra 4 kombinasyonda yeniden çek, görseli aç, gör. Görmeden "düzeldi" yazma. JS değiştirdiysen `.mjs` kopyası üzerinde `node --check`.
4. Grubunun ekranlarında OLCE listesi 4 kombinasyonda BOŞ olmalı (kapsam içi eylemler).
5. Her ekran bitince RAPOR3.md'ye yaz (bağlam dolmadan).

## Rapor (RAPOR3.md + son mesajın, kısa)
1. Ekran × halk başına: yapılan, hâlâ açık `yerlesim` kusurları (neden), dürüst tahmini puan, zorunlu ret durumu, OLCE sonucu (4 kombinasyon).
2. Değiştirdiğin dosyalar + aldığın kilitler.
3. Ortak dosya istekleri (dosya + tam değişiklik + neden).
4. Yeni/değişen görünür TR dizgiler (AYNEN, satır satır) — EN sözlüğüne entegratör ekler.
5. Doğru çekim durumu notları (ACT/arg/tıklama) — kabul çekimi için.
6. "V15 grafik ihtiyacı": ekran + istenen grafik/amaç + ölçü/oran/şeffaflık + halk farkı + mevcut varlık neden yetmiyor + öncelik. Ortak varlıkları tek satırda topla. Mevcut varlıkla çözdüklerini ayrıca belirt (hangi varlık).
