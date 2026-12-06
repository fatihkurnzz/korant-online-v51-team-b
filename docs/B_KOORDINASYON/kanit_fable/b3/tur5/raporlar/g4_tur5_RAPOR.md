# B3 grup 4 — BEŞİNCİ TUR raporu (06.12.2026)

Depo /home/user/korant-online-v51-team-b, dal team-b/batu-devam. Git yazma ve paketleme yapılmadı. B2 alanına (shared/**, combat.js, world.js, sunucu/**) yazılmadı.
Dokunulmayanlar: Karakter_Ustalik (kullanıcı kararı) ve Ortak_Yukleme'deki halk armaları (korunan özgün varlık; değiştirilmedi/gizlenmedi).

Bütün çekimler kaynaktan alındı (kaynak.html, :8765). Her kombinasyon taze sayfa yüklemesiyle ekrana doğrudan girilerek çekildi (cek4.sh).
- Kombinasyonlar: Elentha/Kragmir × 880×406/667×375.
- Görüntülerin hepsi açılıp bakıldı.
- Çalışma dizini: /tmp/claude-0/s/353143847047/scratchpad/b3/g4/t5/

## 1. Ekran × halk (iki halk için aynı)
| Ekran | Yapılan | Açık kalan | Tahmin E/K | Zorunlu ret | OLCE (4 komb.) |
|---|---|---|---|---|---|
| Basarimlar_Koleksiyon | Kartlar sayfanın görünür yüksekliğini doldurur. Kayıt listesi tam olarak görünür alanın altında başlar, kaydırmayla gelir (ortak ipucu). Kaydırma kart bloğuna ve satırlara oturur (proximity). 667'de başlık özeti tek satır: plaka sola kayar, özet kapat düğmesine kadar uzar. | Kategori kapak görselleri (V15). Kayıt listesi artık ilk görünümde yok; P35 referansında da yok. | 82/82 | KAPANDI | boş |
| Karakter_Olusturma | "Ad uygun (x/12)" kutunun üstünde: üst çerçeveden ≈6 px ayrık, koyu hap zemin. ♂/♀ 18 → 34 px. Levha yazısı daha parlak. | Sağ panel genişliği ve başlık levhasının yeri değişmedi (büyük düzen değişikliği, risk). Levha ve arma grafikleri (V15). | 85/85 | KAPANDI | boş |
| Yetenekler_Agac | Kilitli ağaçta kilit açıklaması alt şeride taşındı (pasif +1/+5'in yerine; ui-yetenek.js). Harita aşağı itilmiyor. 667'de üç ağaç da 6 düğüm gösteriyor (önceden 4/4/6). 667'de savaş düzeni yuvası 15 → 20 px. Kragmir'de Siper/Buz/Kutsama başlığı mavi yerine demir-bronz. | Dallanan ağaç, kök armalar, düğüm durum çerçeveleri (V15). 880'de yuvalar 15 px kaldı: büyütülse Hücum bir satır kaybediyor. | 78/78 | yok | boş |
| Ayarlar_Grafik_Onizleme | Beş kademe 880 ve 667'de kaydırmasız: satır 44 px, ad + en çok 2 satır açıklama. Kalın border-image satır çerçevesi adların üstünden geçiyordu, ince halk tonlu kenarla değişti. Ortak kaydırma ipucu YÜKSEK açıklamasını örtüyordu, bu sayfada 14 px'e indi. Sekme alt yazıları tek satır. 667'de önizleme başlığı tek satır, çipler tek sütun (kırılmıyor). | Pencere arkası sahne / "çift karartma" (ortak katman ve sahne konusu, kendi dosyamda dokunmadım). Önizleme karakter görseli (grafik). | 86/86 | yok | boş |
| Ansiklopedi_Rehber | 667'de başlık özeti tek satır. Tur 4'teki kendi kuralım (satır 668, white-space normal) nowrap kuralını eziyordu, düzeltildi. 667'de "Sınıflar ve Karakter" tek satır (dar dolgu). Uzun bölüm adları iki satıra sarar, kesilmez. | Parşömen altındaki solma (kaydırma ipucu). Sekmelerin işlemeli çerçevesi. Sahne (grafik). | 85/85 | yok | boş |
| Karakter_Secme | Logo paneli opak (arkadaki sancak görünmüyor). Rol satırı 11 → 12,5 px. Sv. rozeti 9 → 11 px. | Figür ölçeği, logo amblemi, sahne (grafik). | 86/86 | yok | boş |
| Bildirimler, Duyurular, Menu_Cekmecesi, Vahran_Destani, Ogretici_Orman, Ortak_Sunucu_Secimi | Değişiklik yok. Regresyon çekimi bozulmasız. | — | değişmedi | yok | boş |
| Ortak_Yukleme | DOKUNULMADI. Arma benzerlik notu kullanıcıya iletilecek. | — | — | kullanıcı kararı | — |
| Karakter_Ustalik | DOKUNULMADI (kullanıcı kararı). | — | — | kullanıcı kararı | — |

OLCE ayrıntısı: `t5/son/*_olcum.json` (9 ekran × 4 kombinasyon, hepsi []). Oluşturma: `t5/ol4/*akis_olcum.json` ([]).

## 2. Değişen dosyalar ve kilitler
- `oyun-son/css/b3-g4.css`:
  - Satır 668: Başarımlar/Rehber 667 özeti `white-space: nowrap` oldu.
  - Sona "BEŞİNCİ TUR" 5T-1 … 5T-8 bölümleri eklendi.
- `oyun-son/js/ui-yetenek.js` (treeCol):
  - Kilitli ağaçta `.yt-shut` haritanın içinden çıktı, alt şeride geçti: `<div class="yt-add yt-add-lk">`.
  - Açık ağaç ve önizleme (own=false) aynı kaldı.
  - `node --check` (.mjs kopyası) geçti.
- Kilit: `kilit5/ui-yetenek.js` alındı, iş bitince bırakıldı (rmdir).

## 3. Ortak dosya istekleri
Yok.

## 4. Yeni/değişen görünür TR dizgiler
Yeni dizgi yok. Mevcut "Yalnız … uzmanlığında" / "… seviyede" yalnız yer değiştirdi.

Bilinçli karar: kilitli ağaçta pasif "+1" ve "+5" düğmeleri artık çizilmiyor. Bunlar kilitli ağaçta her zaman disabled'dı (`can` = false); yerlerinde kilit açıklaması duruyor. Entegratör ürün açısından uygun görmezse geri alınabilir: tek satır, ui-yetenek.js `add`.

## 5. Çekim durumu notları
- ACT'ler tur 4 ile aynı.
- Oluşturma çekimi adı (Thrak / Ardanver) doldurduktan sonra yapılmalı (b3_cek.js zaten öyle yapıyor). Çekimim: `t5/akis.js`.
- Paketlenmiş oyunda (index.html, pk-*) ölçemedim: paket bu değişiklikleri içermiyor, kabul çekimi paket yenilenince yapılmalı.
- Düzeltmeler saf CSS kap sorgusu (cqh) ve DOM ile yapıldı. Aynı sayfada 880 → 667 yeniden boyutlandırmada da geçerli olmalı. Bunu ayrıca betikle denemedim; ekranlar her ölçüde taze yüklemeyle doğrulandı.
- Başarımlar'da kaydırma konumu 0 iken kart bloğu tepeye oturur.

## 6. V15 / B2 / kullanıcı kararı
- V15 (değişmedi):
  - Yetenek: kemerli ağaç panosu, sütun armaları, düğüm durum çerçeveleri.
  - Başarımlar: 4 kategori kapak görseli.
  - Karakter_Olusturma ve Karakter_Secme: başlık levhası, KORANT taçlı logo, figür ölçeği.
  - Rehber, Ayarlar, Karakter_Secme: sahne.
- Kullanıcı kararı:
  - Karakter_Ustalik.
  - Ortak_Yukleme arması: puanlayıcı notu "kızıl sembol WoW Horde armasını, gümüş aslan Alliance aslanını anımsatıyor". Korunan özgün varlık olduğu için dokunulmadı; kullanıcıya iletilmeli.
- Ortak katman: Ayarlar "çift karartma" / pencere arkası sahne.

## 7. Kapatılan zorunlu retler → kanıt
- Basarimlar_Koleksiyon, iki halk: "667'de koleksiyon listesinin ilk satırı ('Kısa Kılıç') alt kenarda yarıya kesik".
  - Kanıt: /tmp/claude-0/s/353143847047/scratchpad/b3/g4/t5/bas1/{sancak,ocak}_{880x406,667x375}_Basarim.png
  - Pano: /tmp/claude-0/s/353143847047/scratchpad/b3/g4/t5/bas1/M_Basarim.jpg
  - Sıralı çekim: /tmp/claude-0/s/353143847047/scratchpad/b3/g4/t5/son/M_Basarim.jpg
  - Ölçüm: liste üstü = sayfa görünür yüksekliği (880: 258/258, 667: 231/231).
- Karakter_Olusturma, iki halk: "'Ad uygun' doğrulama metni 667'de ad kutusunun üst çerçevesiyle çakışıyor".
  - Kanıt: /tmp/claude-0/s/353143847047/scratchpad/b3/g4/t5/ol4/{sancak,ocak}_{880x406,667x375}_Olustur.png
  - Pano: /tmp/claude-0/s/353143847047/scratchpad/b3/g4/t5/ol4/M_Olustur.jpg
  - Yakın plan: /tmp/claude-0/s/353143847047/scratchpad/b3/g4/t5/ol3/Mc.jpg
  - Ölçüm 667: yazı 303–317, kutu 323.
- Diğer kanıt panoları: `t5/yt1/M_Yetenek.jpg`, `t5/yt2/ocak_667x375_Yetenek.png`, `t5/ay5/M_Ayarlar.jpg`, `t5/reh1/M_Rehber.jpg`, `t5/ks1/M_KarSec.jpg`, `t5/son/M_*.jpg`.
