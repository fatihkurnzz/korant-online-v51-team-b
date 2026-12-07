# B3 Tur 5 bağımsız puanlama — yol eşlemesi ve ekler

Önce `/home/user/korant-online-v51-team-b/docs/B_KOORDINASYON/kanit_fable/b3/PUANLAMA_TALIMATI.md` dosyasını oku ve AYNEN uygula (rubrik, kusur türleri, JSON biçimi). O dosyadaki eski `/tmp/claude-0/s/333146627877/...` yolları yerine şunlar geçerli (K = /tmp/claude-0/s/353143847047/scratchpad/b3):

- Görev listen: `K/t5_puan/gorev_<N>.json`
- Çiftler (ÜST = P35 hedef referansı, ALT = Tur 5 gerçek oyun çekimi 880×406, paketlenmiş oyun, TR): `K/t5_kabul/cift5/<ad>.jpg`
- Küçük ekran: `K/t5_kabul/cek/<Ekran>_<sancak|ocak>_667x375.jpg` (Elentha=sancak, Kragmir=ocak; `Ortak_*` → `_sancak_`). Tam çözünürlüklü 880 çekimi gerekirse: `K/t5_kabul/cek/<Ekran>_<sancak|ocak>_880x406.jpg`
- Çıktı: `K/t5_puan/sonuc_<N>.json`

## Ekler
1. Sen bağımsız denetçisin: bu ekranları düzeltmedin. Önceki tur puanlarına, geliştirici raporlarına ve başka puanlayıcıların çıktılarına BAKMA (`docs/**/tur2_puan.json`, `tur3/raporlar`, `K/g*`, başka `sonuc_*.json`). Yalnız görüntüleri ve aşağıdaki otomatik ölçümü kullan.
2. 44×44 dokunma (görüntüden ölçülemez; otomatik ölçüm sonucu — paketlenmiş oyunda `olce.js`): ihlal YALNIZ şu ekranda var → zorunlu ret yaz:
   - `Karakter_Ustalik` (iki halk, iki ölçü): kuşam yuvası 38×37 / 34×33, nitelik "+" 42×22, çanta seçimi 50×39, süzgeç sekmeleri 36×44.
   (Başka ekranda otomatik ihlal yok.)
   Diğer ekranlarda otomatik ölçüm temiz; ama görüntüde bariz küçük/üst üste binmiş hedef görürsen yine yaz.
3. Bilinçli tasarım kararları kusur DEĞİL: pencere açıkken ana HUD'un gizlenmesi; pencere sekmelerinin solda dikey olması (içerik sığıyorsa); savaşta tur sayacı/sıra şeridi olmaması; yerel kipte gerçek çevrimiçi oyuncu listesi olmaması (sahte veri üretilmez — ama boş alan bir yerleşim sorunuysa yaz).
4. `Kristal_Nobeti`: ekran saate bağlı iki fazda çekilmiş olabilir ("kayıt açık" / "nöbet sürüyor"); ikisi de geçerli durumdur, yanlış durum sayma.
5. Her ekranı hem 880 çiftinde hem 667 çekiminde aç. Ekran puanı = iki ölçünün kötüsü; aynı kök neden bir kez düşülür. 667'deki kesilme/çakışma zorunlu rettir.
6. Depoda ve K altında hiçbir dosyayı değiştirme; yalnız kendi `sonuc_<N>.json` dosyanı yaz. Tarayıcı/oyun çalıştırma.
7. Yazdıktan sonra JSON'u `python3 -c "import json;d=json.load(open('...'));print(len(d))"` ile doğrula; her kayıtta `alt` toplamı = `puan` olmalı.
8. Halk armaları (aslan / kızıl sembol vb.) oyunun KORUNAN özgün varlıklarıdır; referanstaki armadan farklı olmaları "kimlik ihlali" zorunlu reti DEĞİLDİR (rubrikteki kimlik ihlali = korunan varlığın bozulması/değiştirilmesi). Üçüncü taraf bir markaya benzerlik gözlemlersen `ozet` alanına not olarak yaz (kullanıcı kararına iletilir), puan düşme.
