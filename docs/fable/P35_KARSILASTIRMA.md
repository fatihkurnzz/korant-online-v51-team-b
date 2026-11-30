# P35 referans ekranları ↔ oyunun gerçek ekranları (görsel kabul)

Dal `fable/p35`. 108 onaylı referansın (53 Elentha, 53 Kragmir, 2 Ortak) her birine oyunda gerçek Chromium ile ulaşıldı
(yerel kip, `python3 -m http.server 8781 -d oyun-son`). Her ekran iki halkta (Elentha=`sancak`, Kragmir=`ocak`) ve 4 boyutta
(880×406, 667×375, 1180×820, 1440×900) çekildi. Toplam 440 çekim. 880×406 çekimleri referansla yan yana konup
(`kanit/p35/yanyana/`) tek tek gözle incelendi. 667, 1180 ve 1440 çekimleri ise beş ekranlık levhalarda gözden geçirildi.
1180 levhaları yalnız DOM denetimiyle tarandı, tek tek bakılmadı. Ayrıca her çekimde DOM denetimi yapıldı: taşan/örtülen
düğme, kırık resim, 11 px altı yazı, kesik metin (`kanit/p35/denetim_{sancak,ocak}.json`). Piksel eşitliği aranmadı.

Ölçütler şunlardı: doğru ekran, doğru halk rengi/arması/portresi, boş simge yok, yanlış etiket yok, kesilme/taşma/üst üste
binme yok, ölü bağlantı yok, gereksiz tam ekran menü yok, okunur yazı.

Kayıt hazırlığı oyunun kendi yerel deneme komutlarıyla yapıldı: `dev.level 53`, `dev.give`, `dev.gear`, `dev.unlock`,
Klan Obası için `clan.create`. `shared/` değişmedi.

## Özet
| Durum | Sayı |
|---|---|
| uygun | 82 |
| düzeltildi | 12 (6 ekran × 2 halk) |
| açık kusur (çoğu düşük önemde) | 14 (7 ekran × 2 halk) |
| ulaşılamadı | 0 |

Çekim sırasında konsol/JS hatası 0 oldu (iki halk, 440 çekim). Ayrıntı `P35_KARSILASTIRMA.json` dosyasında.

## Düzeltilen kusurlar (hepsi kendi gözümle görüldü, düzeltmeden sonra yeniden çekilip doğrulandı)
1. **Karakter / Yetenek penceresi, 1440×900 (iki halk):** Pencere ekrandan taşıyordu. Kapatma düğmesi ve ilk sekme ekran
   dışında kalıyordu, "Ağaçlar" düğmesi soldan kesikti. Sebep: `kul-demir.css` `zoom: var(--wz)` (1,22) ile
   `p24-ekranlar.css` genişliği (`lw × .985`) birleşiyordu. Genişlik `--wz`'ye bölündü (`css/p24-ekranlar.css`).
2. **Profil, 667×375:** Başlıktaki ad/rütbe sütunu ~15 px'e eziliyordu. Ad ve "Çavuş · Yüzbaşı için…" dikine taşıyordu.
   Sebep: k24'ün 168 px sağ boşluğu dar ekran kuralını eziyordu. Dar ekran kuralı eklendi (`css/p24-ekranlar.css`).
3. **Meydan Sezonu, 667 ve 880:** Dikey sekme etiketleri harf harf kırılıyordu ("Sezo/n Duru/m"). Sebep: geri düğmesi için
   konan 44 px sol boşluk gövdedeki dikey sekme sütununa da uygulanıyordu. Kural yalnız yatay sekme çubuğuna sınırlandı
   (`css/p33-kabul.css`). Karakter penceresinin VS'den açılan geri düğmeli hâli 667'de yeniden çekildi, sorun yok.
4. **Yakut Al, 667×375:** Kart adı "İlk alım" kurdelesinin altında kalıyor, üst satır kesiliyordu. Dar ekranda resim
   küçüldü ve içerik kurdelenin altından başlıyor (`css/p27-magaza.css`). 880 değişmedi.
5. **Savaş Öncesi VS, 667×375:** Oyuncu adı harf ortasından kırılıyordu ("ARDANVE/R"), rakip adı "KÜÇÜ…" diye kesikti.
   Dar ekranda ad 12 px oldu ve kelime içi kırılma kaldırıldı (`css/p33-kabul.css`).

Doğrulama görüntüleri `kanit/p35/dogrulama/` altında: dogrulama1 (Profil 667/880, Sezon 667/880, Karakter VS-geri 667,
Karakter ve Yetenek 1440), dogrulama2 (Yakut 667/880), vs_667.

## Açık kalan kusurlar
- **Şaman Yashka kimlik tutarsızlığı (Öğretici Orman ↔ Yashka diyaloğu):** Öğretici ormanda Yashka yaşlı ERKEK portresiyle,
  Yemin Pazarı'ndaki Yashka diyaloğunda yaşlı KADIN portresiyle çıkıyor. İkisi de onaylı görsel olduğu için değiştirilmedi;
  kullanıcı kararı gerekli (`kanit/p35/dogrulama/dogrulama3.jpg`). Not: toplu çekimde `Ogretici_Orman` adıyla giriş
  sinematiği kaydedildi. Orman diyaloğu ayrı denemeyle çekildi.
- Örs, 667: Onayla/İptal/Önizleme ilk görünümde ekranın altında kalıyor. Kaydırınca erişiliyor.
- Zafer, 667: "Bölge hâkimiyeti" satırı 9,1 px.
- Kristal Nöbeti: Parti sınıf harfi rozetleri 9,5 px.
- Karakter Seç, 667: 8 harfli ad "ARDAN…" diye kısalıyor.
- Diyarın Hâli: "Maden +%10 · akçe -%5" üç noktayla kısalıyor.
- Oyuncu Pazarı, 880: Süzgeç satırı sağdan taşıyor (yatay kaydırmayla erişiliyor).

## Genel gözlemler (kusur sayılmadı, karar kullanıcıda)
- Referanslarda pencereler HUD üst şeridi görünür kalacak biçimde, sahnenin ortasında çiziliyor. Oyunda çoğu pencere
  (`#win.full`) ekranı kaplıyor; iç mekânlarda (Ahır, Han, Örs, Otağ) sağda sahne görünüyor. Bu, önceki onaylı pencere
  sisteminin kararı, bu turda değiştirilmedi. Menü çekmecesi derli toplu bir modal, tam ekran değil.
- Referanslardaki bazı içerikler oyundakinden farklı: Tüccar Halvor'da Silah/Zırh/Takı sekmeleri ve çanta paneli,
  Vahran Destanı'nda bölüm ayrıntısı, sayı değerleri. Oyunun içeriği esas alındı.
- "DENEME SÜRÜMÜ" şeridi ve profildeki test araçları yalnız yerel geliştirme derlemesinde görünüyor (9 px; mağaza
  derlemesinde gizli).

## Testler (son koşu)
- `node test/statik/dosya_siniri.mjs`: geçti. Yayın dosyası 502/511 (yeni dosya eklenmedi).
- `PORT=8781 node test/tarayici/duman.js {sancak,ocak} … 880 406`: iki halkta 67/72 ekran açıldı; istisna 0, JS/konsol
  hatası 0; 1-1 savaşı VS, sonuç ve Zafer tamam. Açılmayan 5 eylem: meydan, hall, czArena, czHall, gatePvp. Bunlar
  argümansız çağrıda pencere açmıyor. Meydan ekranlarının hepsi `tab` argümanıyla bu denetimde açıldı. Taban dalda
  aynı duman testini ayrıca koşmadım. Değişikliklerim yalnız CSS olduğundan bu beş eylemin davranışını etkilemez.
- `test/calistir.sh` koşulmadı (görev gereği; makine yüklü).

## Araçlar
`kanit/p35/araclar/`: `p35_cek.js` (toplu çekim + DOM denetimi), `prob.js` + `a*.js` (hedefli yeniden çekim),
`yanyana.py` / `levha.py` / `sheet.py` (karşılaştırma levhaları).
