# B3 grup 4 — DÖRDÜNCÜ TUR raporu (06.12.2026)

Depo: /home/user/korant-online-v51-team-b (dal team-b/batu-devam). Git yazma yok, paketleme yok. Karakter_Ustalik'e DOKUNULMADI.
Bütün çekimler kaynaktan (kaynak.html, :8765). Her ekran iki halk × 880×406 / 667×375 çekildi, görüntüler açılıp bakıldı. Son geçişte her ekran AYRI sayfa yüklemesiyle doğrudan girilerek yeniden çekildi ve ölçüldü (paket dersi): `/tmp/claude-0/s/353143847047/scratchpad/b3/g4/t4/tek/<Ekran>/` (+ `M_<Ekran>.jpg` 2×2 pano). Açılış akışı: `t4/a3/` (yükleme, sunucu, oluşturma, orman; 4 kombinasyon).
Uyarı: paketlenmiş oyunda (index.html, pk-*) ölçemedim, paket bu değişiklikleri içermiyor. Paket yenilenince kabul çekimi yeniden yapılmalı.

## 1. Ekran × halk
### Yetenekler_Agac (73/73, zorunlu ret): ret KAPANDI
- Kilitli ağaçta "Yalnız … uzmanlığında" artık düğümlerin üstüne binmiyor. İlk düğüm satırının ÜSTÜNDE ayrı bir şerit (29 px) olarak duruyor, harita 32 px aşağı iniyor. Ağaç yüksekliği yine tam satıra yuvarlanıyor (22 + 32 + n×44 + 45). `scroll-padding-top` 54 px oldu; önceden scroll-snap şeridi yukarı itiyordu. 0/5/10 seviye sayıları tam görünüyor.
- Seviye rozetleri 12 px, sütun puanı 12 px. Bağlantı çizgileri kalınlaştı ve renk aldı. Gri süzgeç yalnız düğümlere uygulanıyor, şeride uygulanmıyor.
- OLCE 4 kombinasyonda BOŞ (ara denemede 45×32 çıkmıştı, giderildi). Kanıt: `t4/tek/Yetenek/M_Yetenek.jpg`.
- Açık: kök armalı, oklu ağaç panosu (V15), tam ekran pencere. Ustalık ile aynı pencere olduğu için kenar payı açılmadı. Tahmin 80/80.
### Basarimlar_Koleksiyon (69/69)
- Dört koleksiyon kartı büyük 2×2 kartlara dönüştü (P35 gibi). Her kartta 56 px simge kutusu, başlık, sayaç (n/t), yüzde (%15), ilerleme çubuğu ve 4 simgelik sıra var. Simge sırası gerçek veriden geliyor (ui-kalicilik.js):
  - Eşyalar: her türün (silah, zırh, kalkan, takı) ilk toplanmış eşyası.
  - Yaratıklar ve Bosslar: önce görülenler, mobImg portresiyle.
  - Destan: ilk dört bölüm, roma rakamıyla.
  - Eksikler soluk gösteriliyor. Karta dokunmak yine collectionCat süzgecini seçiyor.
- Altında süzgeç şeridi ilk görünümde tam, kayıt listesi kaydırmayla (ortak ipucu).
- Başlık özeti 11 px. 667'de iki satıra sarıyor, kesilmiyor.
- OLCE BOŞ (ara denemede süzgeç 81×37 çıkmıştı, kart sıkılaştırılınca kapandı).
- Açık: kapak görselleri (V15), listenin ilk satırı ilk görünümde kısmen görünüyor (soluk geçiş). Tahmin 82/82.
### Ortak_Yukleme (77)
- 880'deki iki yan siyah şerit kalktı. Açılış görselinin kendisi (img/korant-acilis.jpg) bulanık ve koyu alt katman olarak yanlara uzanıyor (`.ld-blur` yeniden açıldı). Önde görsel yine contain, P27 kenar maskesiyle bu katmana yumuşak geçiyor.
- "%100 iken çubuk yarım" tutarsızlığı kapandı. Kök neden kaynak.html değil, temel.css'teki `.ld-bar i { transition: width .35s }`. Yüzde yazısı anında değişiyor, dolgu geriden geliyordu. Kendi dosyamda bu geçişi kapattım (`transition: none`). Ortak dosya isteği GEREKMEDİ.
- Yüzde çubuğun içinden sağına alındı: 13 px altın (parlak dolgu üstünde 11 px beyaz okunmuyordu).
- "Hazır…" çubuğa biniyordu, düzeldi. Neden: ızgara öğesi taşıp ortalanıyordu. Şimdi çubuktan 14 px ayrık.
- OLCE BOŞ. Tahmin 84 (sahne kompozisyonu grafik).
### Ayarlar_Grafik_Onizleme (79/79)
- Kademe satırı referans gibi iki satır: üstte ad (13 px Cinzel, ortalı), altında açıklama (11,5 px, en çok 2 satır, ortalı). Liste sütunu genişledi (1,45fr; 667'de 1,75fr). Seçili satırdaki iç altın çizgi (üstü çizili görünüyordu) kalktı.
- Liste ile önizleme pencerenin görünür yüksekliğine oturuyor. Liste yüksekliği tam satıra yuvarlanıyor: iki ölçüde 4 kademe tam görünüyor, YÜKSEK liste içinde kaydırmayla geliyor (satıra oturur, altta soluk ipucu). Önceden 667'de YÜKSEK açıklaması alt çerçeveye biniyordu, o da kalktı.
- OLCE BOŞ. Açık: önizleme sahnesi (V15). Tahmin 84/84.
### Ansiklopedi_Rehber (82/82)
- Bölüm listesi adımı 47 → 45 (düğme 44 px). 880'de 5 tam bölüm görünüyor (önce 4 bölüm + boşluk), 667'de 4. 23 bölüm var, gerisi kaydırmayla; listeye ipucu eklendi.
- Parşömen: alttaki yarım satır görünmüyor. Son 40 px tam soluyor, sona inince kalkıyor.
- Başlık özeti 11 px. 667'de Kragmir'de "146" plakanın altında kalıyordu: özet sağa kaydı ve sarıyor.
- OLCE BOŞ. Tahmin 86/86.
### Duyurular (84/87)
- Süre ("1 gün •") başlık satırının sağına alındı, kart ≈20 px alçaldı. 667'de iki duyuru da tam görünüyor (önce ikincisi yarım).
- Başlık plakası ortak katmanda düzelmiş. SUNUCU yazısı 11 px, daha açık.
- OLCE BOŞ. Tahmin 87/88.
### Bildirimler (86/86)
- Özet bandı 66 → 44 px, satır 60 → 46 px (667'de 54 px; başlık iki satıra sarabiliyor).
- Sayfa görünür yüksekliği tam satıra yuvarlanıyor: 880'de 3 bildirim (referans gibi), 667'de 2. Yarım satır yok, bu yüzden dokunma ihlali de yok (ara denemede kesik satır 81×36 çıkmıştı, kapandı).
- Eski sabit alt maske (eski b3-g4.css:503) KALDIRILDI.
- OLCE BOŞ. Tahmin 88/88.
### Menu_Cekmecesi (84/86)
- Başlık simetrik: arma · MENÜ · arma. Tek yana uzanan çizgi kalktı. Arka plan ortak katmanda.
- OLCE BOŞ. Açık: satır simgeleri (V15). Tahmin 87/87.
### Ogretici_Orman (89/89)
- Atla düğmesi artık yazılı. Mevcut erişilebilir etiket "Öğreticiyi atla" görünür yapıldı (sağ üstte halk renkli hap + ›, dokunma 44 px yüksek). Sayaç bu düğmenin soluna alındı. Metin sağ sütuna binmiyor.
- Oyuncu cevap satırı EKLENMEDİ: yeni anlatı metni gerektiriyor, ürün/B2 kararı.
- OLCE BOŞ (4 kombinasyon). Tahmin 90/90.
### Vahran_Destani (90), Karakter_Secme (89/84), Karakter_Olusturma (87), Ortak_Sunucu_Secimi (96)
- Bu tur değişiklik yok. Regresyon için 4 kombinasyonda çekildi, bozulma yok, OLCE BOŞ.
- Karakter_Secme notu: bekleme 2500 ms'de logo ve bilgi paneli belirme animasyonunun ortasında, soluk yakalanıyor. 6000 ms'de doğru.
### Karakter_Ustalik: dokunulmadı (kullanıcı kararı)

## 2. Değiştirilen dosyalar ve kilitler
- `oyun-son/css/b3-g4.css`:
  - Sonuna "DÖRDÜNCÜ TUR" 4T-1 … 4T-9 bölümleri eklendi.
  - .wctx boyutları ≥11 px yapıldı (satır 250, 252, 498).
  - Satır 503'teki sabit alt maske kaldırıldı (yerine açıklama satırı).
- `oyun-son/js/ui-kalicilik.js`:
  - collectionHtml kartına simge sırası ve yüzde eklendi.
  - ui-core import'una `mobImg` eklendi.
  - Mekanik/veri değişikliği yok. `node --check` (.mjs kopya) geçti.
- Kilitler: `kilit4/ui-kalicilik.js` ve `kilit4/ui-yetenek.js` alındı. ui-yetenek.js bu tur DÜZENLENMEDİ. İş bitince ikisi de BIRAKILDI (rmdir), başka grup kullanabilir.

## 3. Ortak dosya istekleri
- Yok. Yükleme yüzde tutarsızlığı kaynak.html değişmeden CSS ile çözüldü.
- Önceki turdan açık olan: ui-core.js'te Destan penceresi başlığı "Vahran Destanı" (ürün kararı).

## 4. Yeni/değişen görünür TR dizgiler
- Başarımlar kartında yüzde: `%${n}` (ör. "%15"). Biçim dizgisi; EN için `${n}%` gerekir (ui-kalicilik.js `.b3-kol-p`).
- Destan kartında bölüm roma rakamları (DESTAN verisinden, yeni dizgi değil).
- "Öğreticiyi atla" artık görünür (mevcut dizgi, sözlükte olmalı). "›" yalnız CSS süsü.

## 5. Doğru çekim durumu notları
- ACT'ler tur 3 ile aynı.
- Karakter_Secme: `charSwitch` beklemesi ≥5000 ms olmalı (2500 ms'de belirme animasyonu ortasında).
- Yetenek: `party {tab:'skill'}` + `[data-a="skv"][data-id="tree"]` tıkla.
- Betikler: `t4/cek4.sh`, `t4/akis4.sh` (`YMS=0` ile yükleme anında çekim), `t4/tek.sh` (ekran başına ayrı yükleme), `t4/m4.sh` (2×2 pano).

## 6. V15 grafik ihtiyacı (değişmedi; tur 3 listesi geçerli)
- Ortak: tepe halk arması ortak katmanda çözüldü.
- Yetenekler_Agac: kemerli ağaç panosu + sütun tepe armaları + bağlantı oku. Öncelik yüksek; puanı 80'de tutan ana neden.
- Basarimlar_Koleksiyon: 4 kategori kapak görseli (Eşyalar/Yaratıklar/Bosslar/Destan; şimdilik büyütülmüş glif). Öncelik yüksek.
- Ortak_Yukleme: iki krallık + köprü manzarası ve süslü çubuk uçları. Öncelik orta.
- Diğerleri tur 3 raporundaki gibi.
- Mevcut varlıkla çözülenler:
  - Yükleme yan şeritleri: korant-acilis.jpg bulanık alt katman.
  - Menü simetrik arma: `--amb-sancak` / `--amb-ocak`.
  - Koleksiyon simge sırası: mevcut eşya ikonları ve mobImg portreleri.

## 7. Kapatılan zorunlu retler
- "Uzmanlık uyarı kutusu ilk düğüm satırıyla çakışıyor, seviye sayıları kesik (880 ve 667)" (Yetenekler_Agac, iki halk). Kanıt: `/tmp/claude-0/s/353143847047/scratchpad/b3/g4/t4/tek/Yetenek/{sancak_880x406,sancak_667x375,ocak_880x406,ocak_667x375}_Yetenek.png` (pano `M_Yetenek.jpg`). OLCE 4 kombinasyonda boş.
- Grubumda başka zorunlu ret yok (Karakter_Ustalik hariç; kapsam dışı).

## Özet tablo (dürüst tahmin)
| Ekran | Elentha | Kragmir | Zorunlu ret | OLCE (4 komb.) |
|---|---|---|---|---|
| Yetenekler_Agac | 80 | 80 | kapandı | boş |
| Basarimlar_Koleksiyon | 82 | 82 | yok | boş |
| Ortak_Yukleme | 84 | — | yok | boş |
| Ayarlar_Grafik_Onizleme | 84 | 84 | yok | boş |
| Ansiklopedi_Rehber | 86 | 86 | yok | boş |
| Duyurular | 87 | 88 | yok | boş |
| Bildirimler | 88 | 88 | yok | boş |
| Menu_Cekmecesi | 87 | 87 | yok | boş |
| Ogretici_Orman | 90 | 90 | yok | boş |
| Vahran / KarSeç / Oluşturma / Sunucu | değişmedi (90 / 89-84 / 87 / 96) | | yok | boş |

Hedef karşılaştırması:
- Zorunlu ret: 0.
- 44×44 ihlali: 0.
- 85 altında kalan, tahmini 4 ekran var: Yetenek, Başarımlar, Yükleme, Ayarlar. Kalan düşümlerin çoğu grafik (V15) ve sahne kaynaklı.
- Karakter_Secme Kragmir tur 3'te 84 aldı. Bu tur dokunulmadı; kalan düşümleri grafik.
