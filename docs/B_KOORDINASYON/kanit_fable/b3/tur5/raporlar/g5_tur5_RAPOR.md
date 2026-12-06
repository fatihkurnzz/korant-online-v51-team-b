# B3 grup 5 · Tur 5 raporu

Kanıt kökü: `/tmp/claude-0/s/353143847047/scratchpad/b3/g5/t5/`
- Son tam koşu, 13 ekran × 4 kombinasyon (sayfa her ölçüde yeniden yüklenip ekrana doğrudan giriliyor): `son/` (pano `P_<ekran>.jpg`, ham `<halk>_<WxH>_<ekran>.png`, OLCE `*_olcum.json`). **OLCE: 13 ekranın 4 kombinasyonunda da liste BOŞ.**
- Diyarın Hâli saat testi (Date.now kaydırılarak sunucu saati 01:20 / 07:20 / 13:20 / 19:20, yani 8 / 7 / 6 / 5 dilim; iki halk, iki ölçü): `d/` (`P667.jpg`, `P880.jpg`, `P_x.jpg`, ham `*_hal{01,07,13,19}.png`). OLCE burada da boş.
- Ara çekimler: `f/` (Harita, Çevrimiçi, Takvim), `h/` (Maden, Ahır), `w/` (Kader Çarkı isteğinin enjeksiyonla denenmesi).

## 1. Ekran × halk
| Ekran | Yapılan | Hâlâ açık (neden) | Tahmin E / K | Ret | OLCE |
|---|---|---|---|---|---|
| **Diyarın Hâli** | **Ret kapandı.** Hava tahmini artık kendi kaydırma alanında (`.wfcs`). Yüksekliği her saat diliminde (5–8 dilim) TAM dilime yuvarlanıyor; gün başlığı sonda tek başına kalmıyor. Sığmayan dilimler "N dilim daha ▾" ipucuyla yazılıyor; sayı kaydırdıkça güncelleniyor. Dipnot her zaman altta tam görünüyor. Bonus listesi de aynı ortak `fitRows()` işleviyle çalışıyor. Ölçüm artık offsetTop zinciriyle yapılıyor: kutu açılış ölçeği/zoom yüzünden eski ölçüm yanlış çıkıyordu. Ayrıca `animationend` ve 450 ms sonra yeniden sığdırılıyor. Kutu yüksekliği sabitlendi. 667'de saat kutusunda açıklama ikonların altına, tam genişliğe iniyor: 5 satır yerine 2–3 satır. | 01–07 saatlerinde tahmin sütununda dipnotun üstünde 20–45 px boşluk kalıyor (bir sonraki dilim sığmıyor). Büyük güneş/ay görseli ve boyalı ikonlar grafik işi. | 86 / 86 | **kapandı** (4 kombinasyon × 4 saat) | boş |
| Kader Çarkı | b3-g5.css'te yapılabilecek bir şey yoktu: ödül dilimleri ui-town.js'e bağlı (kilit g1'de). Ortak dosya isteği yazıldı (§3). CSS'i hazır ve DOM'a enjeksiyonla 4 kombinasyonda denendi (`w/P_wh.jpg`): 6 ödül simgesi ve % oranı çarkın dilimlerinde duruyor. | -10 kusurun çarkla ilgili kısmı istek uygulanınca kapanır. "Çarkı Çevir / günlük hak" mekaniği oyunda yok: yalnız reklamla kazanılan `S.daily.adSpin` var, o da >0 olunca düğme olarak görünüyor. Bu bir ürün kararı. | 78 / 76 (istek uygulanırsa ~83 / 81) | yok | boş |
| Ahır | Yoldaş satırları panel yüksekliğine yayılıyor (en çok 78 px), panelin altı artık boş kalmıyor. Küçük resim 56 px (667'de 50 px), ad 14,5 px, nitelikler 13 px. Ayrıntı şeridi altta. | Binekler/Yoldaşlar sekmesi yok: oyunda bu ayrım için veri yok. Başlık şeridi sıkışık (iç mekân başlığı ortak). | 81 / 84 | yok | boş |
| Maden | İlerleme çubuğu belirgin: 16 px (667'de 14), altın çerçeveli, halk renginde dolum (mavi / kor), sayı ortada 12 px. 880'de Akçe takası "1 cevher → 3 akçe" tek satır ve tam: sütun 1.6/1/1, Akçe düğmeleri sıkı, ölçülen genişlik 141 ≥ 129. | Sahne şeridi ve madenci boyutu grafik işi. 667'de açıklamalar 11–12 px kaldı: büyütünce panel alttan kesildi ve OLCE ihlali çıktı, geri alındı. | 83 / 82 | yok | boş |
| Diyar Haritası | 667'de Harita sekmesindeyken iç mekân sahnesi 56 px sağa kayıyor: ork Başbuğ artık pencerenin arkasında değil, Elentha kralı da büyük ölçüde görünüyor. | Söz balonu 667'de iki satır: genişletince pencereye biniyor. Sekme sütunu altı boş: Otağ ortak (g3). Üst özet iki satır (metin uzun, kısaltma yasak). Haritadaki adlar görselde gömülü. | 83 / 83 | yok | boş |
| Çevrimiçi Ödüller | Açıklamanın ikinci yarısı tam kontrastlı. Kademe parlaklığı sıraya uyuyor: 4. altın sandık sönük, 5. süslü sandık en parlak ve hafif ışıltılı. | Sunucu saati başlık altında değil, sağ köşede (667'de solda): taşımak 667'de dikey yer istiyor, risk aldım. Kart çerçeveleri ve Kragmir sandıkları grafik işi. | 85 / 84 | yok | boş |
| Takvim · Yedi Gün | Üçlü arma giderildi: ipucu satırı arması (T2) ve sekme sütunu madalyonu (T4) kaldırıldı. Yalnız başlık plakasındaki ortak arma kaldı. | Sekme sütununun altı yine boş (dekor kaldırıldı). "Büyük Ödül" yazısı: ui-kalicilik.js g4'te (Tur 4 isteği duruyor). | 89 / 89 | yok | boş |
| Han, Balık, Yashka, Başkent / Pazar / Klan HUD | Dokunulmadı. Son koşuda görsel kontrol yapıldı, bozulma yok. | Tur 4'teki gibi. | değişmedi | yok | boş |

## 2. Değişen dosyalar + kilitler
- `oyun-son/css/b3-g5.css`: sona "BEŞİNCİ TUR (G5)" bölümü eklendi (Diyarın Hâli, Takvim, Çevrimiçi, Harita 667 sahnesi, Maden, Ahır, Kader Çarkı istek hazırlığı). Eski kural silinmedi.
- `oyun-son/js/ui-dunya.js`: `ACT.worldInfo` işaretlemesinde tahmin `.wfcs` içine alındı ve `.wfc-more` eklendi. `wbonFit` ve yeni `wfcFit` ortak `fitRows()` işlevine bağlandı. `node --check` (`.mjs` kopyası) geçti.
- Kilit: `kilit5/ui-dunya.js` (g5). `kilit5/ui-ahir.js` alındı, kullanılmadı ve bırakıldı.

## 3. Ortak dosya istekleri
**`oyun-son/js/ui-town.js` (g1 kilidinde) · Kader Çarkı ödül dilimleri (gerçek `WHEEL.pool` verisi)**
- `ACT.wheel` üstüne şu satır:
  `const WH_IC = ['stone', 'stone', 'sword', 'charm', 'gem', 'star']; // WHEEL.pool sırası: Usta taş, 3 İnce taş, nadir eşya, muska, yakut, eşsiz`
- `render` dönüşünde `<div class="gem-stage">${stage}</div>` hemen ARDINA:
  `${wheelAnim || wheelLast ? '' : `<ul class="wh-pool" aria-label="Çarkın ödülleri">${WHEEL.pool.map((p, i) => `<li title="${p.name}">${ri(WH_IC[i])}<b>%${p.w}</b></li>`).join('')}</ul>`}`
- Ağırlıkların toplamı 100, yani `p.w` doğrudan yüzde. CSS b3-g5.css'te hazır ve enjeksiyonla doğrulandı.
- Sözlük için yeni dizgi: `Çarkın ödülleri` (aria). Bu bölümdeki diğer metinler `WHEEL.pool` adları.

**Tur 4'ten duran istekler:** `ui-kalicilik.js` Takvim 7. gün `· Büyük Ödül` (g4).

## 4. Yeni/değişen görünür TR dizgiler
- `${n} dilim daha ▾` (ui-dunya.js, Diyarın Hâli tahmin listesi)
- İstek uygulanırsa: `Çarkın ödülleri` (aria-label) ve `%${p.w}`

## 5. Çekim notları
- Diyarın Hâli: içerik saate bağlı. Kabul çekiminde saat ne olursa olsun yarım satır çıkmamalı. Test yöntemi: `Date.now`'u kaydırıp `worldInfo` açmak (betik `t5/liste_hal.js`, ortam değişkeni `SAAT=1,7,13,19`).
- Diğer ACT'ler Tur 4 ile aynı (`g5/t4/liste.js`). Harita 667 sahne kayması yalnız Harita sekmesinde (`:has(#page > .dmw)`). Sekme değişince sahne 56 px oynar.

## 6. V15 / B2 / kullanıcı kararı
- Kullanıcı kararı: Kader Çarkı "Çarkı Çevir + günlük ücretsiz hak" (oyunda günlük ücretsiz çevirme yok, yalnız reklamla kazanılan hak var). Ahır Binekler/Yoldaşlar ayrımı (veri yok).
- V15 (Tur 4 listesi geçerli): çark ödül görselleri / Kragmir göbeği, yakın plan madenci (yeşil ork), yakın plan hancı, Kragmir sandık seti, boyalı hava/bonus rozetleri, Kragmir ork oyuncu portresi.
- B2: yok.

## 7. Kapatılan retler → kanıt
| Ret | Kanıt |
|---|---|
| Diyarin_Hali (E/K): "667'de hava tahmini listesinde '12:00–18:00 Açık' satırı yarıya kesik" (880'de "18:00 Sis" kesik) | `t5/d/P667.jpg`, `t5/d/P880.jpg`, `t5/d/P_x.jpg` (4 saat × iki halk × iki ölçü; ham `t5/d/*_hal{01,07,13,19}.png`). Güncel saatte: `t5/son/P_hal.jpg`. Önce: `t4_kabul/cek/Diyarin_Hali_*_667x375.jpg` |
| Takvim üçlü arma (bilinen) | `t5/son/P_takvim.jpg` (önce: `t4_kabul/cift4/Takvim_Yedi_Gun_*.jpg`) |
