# B3 grup 3 raporu (Meydan ×3, Meydan Sezonu, Sıralama, Klan, Kral Otağı, Arkadaşlar, Sohbet, Posta, Profil)

Son çekimler: `/tmp/claude-0/s/333146627877/scratchpad/b3/g3/o5/` (iki halk × 880×406 ve 667×375; montajlar `M_*.jpg`, dokunma ölçümü `*_olcum.json`). Commit/push yapılmadı. Puanlar kendi tahminimdir, bağımsız puanlama değildir.

## 1. Ekran başına

| Ekran | Yapılan | Açık kalan `yerlesim` | Tahmin | Zorunlu ret |
|---|---|---|---|---|
| Meydan Dövüş | 3 rakip yan yana dikey kart (ad, Sv/puan, halk, portre, güç, kazanç, tam genişlik SAVAŞ düğmesi) ilk görünümde tam; lig başlığı kesilmiyor; Sezon/Sıralama/Yenile 44 px; ırk yarışı ve kipler kartların altına indi | Sekmeler solda dikey (kullanıcı kararı); pencere tam ekran, arkada sahne yok (ui-core `DERLI`); "Rakipleri yenile" şeridi kaydırınca görünüyor; düğme etiketi "Savaş" (referans "Dövüş", i18n anahtarı yüzünden dokunmadım) | 76–78 | Yok (iki ölçüde ölçüldü) |
| Meydan Marketi | 4 sütun sıkı kart, fiyat düğmesi 44 px ve "120 Şan" birimli, ilk satırın düğmeleri iki ölçüde görünür; bilgi şeridi tek satır | 667'de açıklama satırı gizli; 7 ürünün ikinci satırı kaydırmayla; tam ekran/sahne yok | 77 | Yok |
| Meydan Şan Dükkânı | Kartlar gövdeyi dolduruyor, 667'de de 3 sütun; düğme "Yükselt ☆ 100 Şan"; seviye elmasları dolu/boş ayrımlı, "Sv. 0/10 · +%0 → +%2" açık renk serif | Amblemler mevcut `med` simgesi (büyütüldü); düğme hâlâ kit gri düğmesi (altın `--k-btn` uygulaması tutmadı) | 76 | Yok |
| Meydan Sezonu | Sol: lig arması (halk rengi mücevher) + 26 px puan + ilerleme + sıra/karne; sağ: bu ligin gerçek sezon sonu ödülleri, "Tüm ödüller" düğmesi, 4 basamaklı lig şeridi; "Nasıl işler?" açılır bilgiye alındı | Arma ve ödül kartları SVG/çip (grafik); 880'de lig şeridinin alt yazısı çerçeveye çok yakın; oyunda 4 lig var (referans 5) | 77–79 | Yok |
| Sıralama | Adlar serif ve yumuşatılmış halk tonu; "Eşya Sv." sarı çip kalktı; puan binlik ayırıcılı "1.665 Puan"; Kragmir'de satırlar ve süzgeçler kızıl-demir | Sekmeler solda; 880'de 3,5 satır; başlık süsü değişmedi | 81–82 | Yok |
| Klan | Başvur/Katıl 44 px; klan adı kutusu ince kenarlı 44 px; 667'de giriş sıkıştı, ilk klan satırı tam | Tesis kartları şeridi yok (grafik + içerik); sahne karanlık (grafik) | 78–79 | Yok |
| Kral Otağı | Taht kartı kısa; adaylar tek satırlık sıkı satır (880'de 3 aday tam, 667'de 2,5); başlıktaki "15/ES" kalıntısı giderildi; slogan/alt başlık serif | İki aday yan yana kart düzeni yapılmadı (pencere dar, sıkı satır seçildi); 667'de kral söz balonu aynı | 83 | Yok |
| Arkadaşlar | Boş durum kartı ince kenarlı, 667'de tam sığıyor | Sekmeler solda; arma/başlık plakası grafik | 82–83 | Yok |
| Sohbet | "⋯" 44×44, avatar ve ad 44 px; satır 44 px; ad+mesaj aynı satırda serif, altı çizgi yok; duyuru tek satır kit tonunda; köşedeki eğik zarf kaldırıldı | Sağda "Çevrimiçi" sütunu yok (istemcide veri yok); emoji düğmesi sistem emojisi (grafik); en üst satır kaydırma nedeniyle yarım | 83–84 | Yok |
| Posta | Sol liste + sağ parşömen ayrıntı (ekler, "Ekleri al / Postayı sil") yan yana; ilk posta kendiliğinden gösterilir; "N posta · M ekli" sayacı; 2+ ekli postada "Tüm ekleri al"; başlıktaki başıboş zarf kaldırıldı | Sekmeler solda; sayaç başlıkta değil listenin üstünde; "Tüm ekleri al" tek ekli postalı kayıtta görünmediği için ekranda denenmedi | 82–84 | Yok |
| Profil | Baştan düzenlendi: "PROFİL" başlığı + sunucu, solda boyalı yarım boy portre (Kragmir'de yeşil ork), ad, "Sv · sınıf · halk", Unvan ve Klan düğmeleri; sağda Güç / Meydan Puanı / Başarım satırları, 13 yuvalı ekipman şeridi, sayaçlar, halk bonusu, 3 eylem (Karakter, Üyelik, Başarımlar/Çerçeve); X ve dişli 44 px, çakışmıyor, 667'de kesilmiyor; HUD sızmıyor | Referans başka oyuncunun kartı (Arkadaş ekle/Mesaj/Engelle); kendi profilinde bu eylemler anlamsız, yerine kendi eylemleri kondu. Test kaydında kuşanılı eşya yok → şerit boş yuvalar | 78–80 | Yok (dev paneli kapalıyken) |

Profil / "TEST ARAÇLARI" bulgusu: panel `api.js devUI()` ile yönetiliyor: `!storeBuild() && (LOCAL || DEV) && ?dev≠0 && dd_dev≠'0'`. 24 Kas kullanıcı kararıyla yerel web derlemesinde varsayılan görünür; `?dev=0`, `localStorage dd_dev='0'` ya da mağaza derlemesinde (`?store=1` / `window.DD_STORE`) gizli; sunucuya bağlı derlemede yalnız sunucu DEV açtıysa görünür. Yani ilk çekim hata değil, geliştirici kipiydi. Oyuncu görünümü için kabul çekimi `dd_dev='0'` ile alınmalı. Dev kipinde panel hâlâ çalışıyor (düğmeler 44 px, kutu kendi içinde kayıyor).

## 2. Değişen dosyalar
- `oyun-son/css/b3-g3.css` (tamamı)
- `oyun-son/js/ui-meydan.js`: rakip kartına halk etiketi; market düğmesine "Şan"; Şan Dükkânı düğmesine "Yükselt" ve "Sv. n/10"
- `oyun-son/js/ui-pvp.js`: `seasonNow()` üst bölümü
- `oyun-son/js/ui-town.js`: posta liste+ayrıntı; yeni `ACT.mailClaimAll` (var olan `mail.claim` sırayla, ret gelince durur)
- `oyun-son/js/ui-hub.js`: `p23Profile()` gövdesi, yeni `ACT.pfGo`, içe aktarmalar (`ico, slotIco, itemOf, SLOT_KEYS, mainId, sprUrl, sprBox, ACH, achHeld`)
- `oyun-son/js/ui-social.js`: sıralama puanı `fmt()` + "Puan"
Hepsi `.mjs` kopyasıyla `node --check` geçti; çekimlerde JS hatası çıkmadı. `shared/` ve yasak dosyalara dokunulmadı.

## 3. Ortak dosya istekleri
- `js/ui-core.js` `DERLI`: 'Meydan' eklenirse Meydan pencereleri çerçeveli modal olur, arkada sahne görünür (Dövüş/Market/Şan'da "tam ekran, sahne yok" kusuru). 667'de kartların sığması yeniden ölçülmeli.
- `js/ui-core.js` `CTX`/`TAGS`: Posta başlığında "Sunucu: Ares" yerine "N/50 Mesaj" etiketi.
- `js/ui-core.js` `EMB`: Sohbet ve Posta'da köşe zarfını CSS ile gizledim; tablodan çıkarmak daha temiz.
- Sohbet "Çevrimiçi" sütunu için sunucudan çevrimiçi listesi (`shared/world.js`); kapsam genişletme olabilir, karar sizde.

## 4. Doğru çekim durumu
- Profil: `{ad:'profile', js:"localStorage.setItem('dd_dev','0'); import('/js/ui-core.js').then(C=>C.ACT.profile())", bekle:1500}`. Kutu `#modal .box.p23p.pq-box.nodev`.
- Diğerleri değişmedi: `meydan{tab:'fight'|'shop'|'san'}`, `season`, `rank`, `clan`, `otag`, `friends`, `chatOpen`, `mail`.
- Sohbet ve rakip listesi her açılışta farklı bot verisi gösterir; çekimler arası ad farkı bundandır.
- Hazır liste: `/tmp/claude-0/s/333146627877/scratchpad/b3/g3/liste.js`; dört birleşimi sırayla çalıştıran betik `/tmp/claude-0/s/333146627877/scratchpad/b3/g3/cek.sh` (paralel koşunca 115 sn sınırına takılıyor).

## 5. Grafik bağımlı kalanlar
Mevcut varlıkla çözülenler:
- Profil büyük portresi: `karakter-png.js` tam boy çizimi (`sprUrl` + `sprBox` kadrajı).
- Profil ekipman şeridi: mevcut eşya ikonları (`ico` / `slotIco`).
- Meydan rakip portresi: mevcut `unitImg` portresi büyütüldü (bel üstü boyalı kart değil).
- Sezon lig arması: mevcut kalkan SVG'si + halk rengi mücevher (kabartma arma değil, kısmi).
- Posta parşömen zemini: CSS degrade.

Gerçekten yeni grafik gerekenler:
- 5 lig arması, ödül kartı görselleri ve lig şeridi.
- Rakipler için bel üstü boyalı portreler.
- Şan Dükkânı'nın 3 büyük amblemi.
- Market ürün ikonları (bileği taşı, muska).
- Meydan / pencere arkası halk sahneleri.
- Geniş başlık plakası ve tepe halk arması.
- Klan tesis kartları ve aydınlık Elentha karargâh sahnesi.
- Otağ'ın aydınlık taht odası.
- Posta zarf simgesi, sohbet emoji simgesi.
- Sıralamada ayırt edilir yüz portreleri.
