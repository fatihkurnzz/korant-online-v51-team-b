# B3 Tur 5: Grup 3 raporu (06.12)

**Son çekimler:** `/tmp/claude-0/s/353143847047/scratchpad/b3/g3/t5/f1/`
- 11 ekranın montajı `M_<ekran>.jpg` adıyla duruyor. Yerleşim: sol üst sancak 880, sağ üst ocak 880, sol alt sancak 667, sağ alt ocak 667.
- Çekim akışı tur 4'teki gibi: 880'de açılıp 667'ye küçültülüyor. Taze 667 yüklemesi dokunmatik bağlamla `f1/taze/` altında.

**OLCE:** 11 ekran × iki halk × (880, 667, taze 667) ölçüldü. Liste dördünde de BOŞ.

**Grup durumu:** Zorunlu ret yok. Commit ve paketleme yok.

## 1. Ekran × halk

### Kral Otağı (E 85 / K 80 → tahmin E 87, K 84)
- **Yarım "Aday ol" kapandı.**
  - Nasıl: Başbuğ sayfası artık bir boyut kabı (`container-type:size`). İçine yüzen, sıfır genişlikli, görünmez bir dikme kondu; yüksekliği `100cqh + 12px`, yani tam bir görünüm.
  - Aday listesinden sonra gelen "Haftada tek oy…" satırı `clear` aldı. Böylece o satır, "Aday ol" ve kurallar her zaman ikinci görünümün başından başlıyor.
  - İlk görünüm üçüncü adayın altında bitiyor; yarım başlık ya da yarım satır kalmıyor. Bu kural 3 ve daha fazla adayda devreye giriyor.
  - Ölçüm (taht boş, 880): P.mut 376'da, sayfa alt sınırı 376. Ölçüm (667): P.mut 347'de, sınır 345.
  - Başbuğ seçilmiş durumda 880, 667 ve yeniden boyutlamada aynı sonuç alınıyor.
- **"Taht boş" kartı** Başbuğ kartıyla aynı yükseklikte (880'de 96 px, 667'de 86 px). Taht görseli 52 px'ten 88 px'e (667'de 76 px) büyüdü, "Taht boş" başlığı 18 px.
- **Oy çubuğu** söz satırından ayrıldı; satırın alt kenarında 2 px'lik çizgi oldu, yazıya binmiyor.
- **Sol sekmeler** sütunu dolduruyor; alt boşluk kalmadı.
- **667'de sahne** 46 px sağa kaydı. Kragmir'de ork kral, Elentha'da kral sağ şeritte görünüyor; tur 4'te yalnız çekiç görünüyordu.
- **Hâlâ açık:**
  - 667'de iki sekme alt yazısı iki satıra sarılıyor ("Dağıt, ferman / yaz", "Bölge / hâkimiyeti"); kesik değil.
  - Üçüncü aday satırının altını ortak kaydırma ipucu solduruyor.
  - Aday portrelerinde ork kimliği zayıf; bu bir grafik sorunu.
  - 1–2 aday olan durumda yüzen dikme kuralı uygulanmıyor; içerik eskisi gibi doğal akıyor.
- **Ret:** yok. **OLCE:** 4 kombinasyonda boş.

### Posta (E/K 81 → tahmin 82–83)
- Liste kartındaki gövde metni artık kalın başlık gibi görünmüyor; normal ağırlıkta önizleme oldu (880'de 13 px, 667'de 12 px).
- Tarih ve "eki var" satırı halk renginde, kalın.
- 667'de zarf simgesi küçüldü; kart 6 satırdan 4 satıra indi.
- **Açık:** kısa başlık, "Tüm ekleri al" ve bilgi notu `ui-town.js` dosyasında. Kilit G1'de olduğu için ortak dosya isteği yazdım (§3).
- **Açık:** "Sil" (ekli postayı almadan silme) için sunucuda işlem yok; B2 konusu (§6).
- **Açık:** Pencere kenar payı zaten var (880'de 44 px).
- **Ret:** yok. **OLCE:** 4 kombinasyonda boş.

### Meydan Dövüş (E 81 / K 86 → tahmin E 82, K 87)
- Rakip halk etiketi:
  - 667'de kendi satırında 12 px'lik halk tonlu rozet, açık renk yazı.
  - 880'de satır içinde, gölgeli (rozet 880'de kartları eşitsiz sardığı için satır içi bırakıldı).
- **Açık:** "Yenile" düğmesi kartların yanına alınmadı. 880 ve 667'de kartların altında ya da yanında 44 px'lik yer yok; ancak portre küçültülerek yer açılabilir.
- **Açık:** E'nin puanını düşüren kalemlerin çoğu grafik (yeşil ork portreleri, tekrarlanan portreler); V15'e yazıldı.
- **Ret:** yok. **OLCE:** 4 kombinasyonda boş.

### Meydan Sezonu (E/K 84 → tahmin 86–87)
- Tarih iki anlamlı satıra bölünüyor (`text-wrap:balance`): "16 Kas – 13 Ara" / "· bitişine 6g 21sa". Sayaç artık ortasından kırılmıyor.
- Ödül adı kalkanın altına taşındı. Kalkan 880'de 80×96, 667'de 64×76; simge 44 px (667'de 34 px). Etiket kalkan kenarına dayanmıyor.
- "Tüm ödüller" ortalandı.
- **Açık:**
  - Lig arması ve parça ikonları grafik konusu.
  - "Galibiyet · Seri" bilgisi yok; seri verisi oyunda yok.
- **Ret:** yok. **OLCE:** 4 kombinasyonda boş.

### Diğer grup ekranları
Arkadaşlar, Klan, Meydan Marketi, Şan Divanı, Profil, Sıralama ve Sohbet'e dokunulmadı.
- f1'de bu ekranlarda regresyon görülmedi. Klan da bir iç mekân penceresi; Otağ kuralları `data-icm="taht"` ile sınırlı.
- OLCE bu ekranlarda da boş.

## 2. Değişen dosyalar ve kilitler
- `oyun-son/css/b3-g3.css`: yalnız sona "B3 TUR 5 (G3)" bölümü eklendi (~40 satır).
- Kilit: `kilit5/ui-meydan.js` (g3) alındı ama kullanılmadı; JS değişikliği yok.

## 3. Ortak dosya istekleri
**`oyun-son/js/ui-town.js` (G1 kilidi), Posta `sys` sekmesi, satır ~366.** P35 Posta düzeni için üç değişiklik:

1. Liste kartında kısa başlık:
   - Şimdiki: `<span class="grow"><b>${esc(subj(m))}</b><small>…`
   - Önerilen: `<span class="grow"><b>${esc(tur(m))}</b><small>…`
   - `tur` 360. satırda tanımlı. `small` satırı (gönderen · tarih · eki var) aynen kalır. Gövde metninin tamamı sağdaki parşömende zaten var; bu yüzden hiçbir metin gizlenmiş olmaz. `subj` kullanılmaz hâle gelirse silinebilir.
2. "Tüm ekleri al" düğmesi tek ekli postada da görünsün:
   - Şimdiki: `${ekli > 1 ? '<button class="btn mlx-hepsi" …>Tüm ekleri al</button>' : ''}`
   - Önerilen: aynı kod, koşul `ekli > 1` yerine `ekli`.
3. Liste altındaki boşluğa bilgi notu, `mlx-list` kapanışından sonra ve "Tüm ekleri al" düğmesinden önce:
   - Eklenecek: `<p class="mut mlx-not">Pazarda satılan eşyalarının akçesi buraya düşer.</p>`
   - Bu, boş posta durumunda zaten kullanılan cümle.

## 4. Yeni ya da değişen görünür TR dizgiler
- Yok (yalnız CSS değişti).
- §3 uygulanırsa eklenecek tek dizgi: `Pazarda satılan eşyalarının akçesi buraya düşer.` Mevcut "Postan boş. Pazarda satılan…" cümlesinin ikinci yarısı; EN karşılığının ayrı anahtar olarak eklenmesi gerekir.

## 5. Çekim durumu notları
- Otağ'da hafta durumuna göre "Taht boş" ya da "Başbuğ seçilmiş" geliyor; iki durum da 3 adayla düzgün.
- Taht boş durumu bu tur DOM'da benzetilerek doğrulandı: `t5/bos_M.jpg`. Bu görselin sağ alt karesi tek adaylı akışı gösteriyor.
- Meydan rakipleri her yüklemede değişiyor; etiket kuralı içerikten bağımsız.
- Açma eylemleri: `t5/liste.js` (tur 4 ile aynı).

## 6. V15 / B2 / kullanıcı kararı
- **B2 (sunucu):** Posta "Sil" için ekli postayı almadan silen işlem (`mail.delete`) yok. Şu an ekli postada yalnız "Ekleri al" var.
- **V15:**
  - Kragmir için yeşil tenli, birbirinden farklı ork rakip portreleri (Meydan Dövüş E, yüksek öncelik).
  - Kragmir ork aday portreleri (Otağ).
  - Süslü lig arması ve parça ikonları (Sezon).
  - Taht salonu ışığı.
- **Kullanıcı kararı:** Meydan "Yenile" düğmesi kartların yanına alınsın mı? Yer açmak için portre yüksekliğinden ödün vermek gerekiyor.

## 7. Kapatılan retler
Grupta zorunlu ret yoktu. Hedeflenen yerleşim kusurlarının kanıtları:
- **Otağ yarım "Aday ol":** `t5/f1/M_Otag.jpg` (Başbuğ seçilmiş, 4 kombinasyon), `t5/bos_M.jpg` (taht boş, 880 ve 667).
- **Sezon tarih kırılması ve kalkan etiketleri:** `t5/f1/M_Sezon.jpg`.
- **Meydan Dövüş etiket kontrastı:** `t5/f1/M_MeydanD.jpg`.
- **Posta kart hiyerarşisi (kısmi):** `t5/f1/M_Posta.jpg`.

(Kök dizin: `/tmp/claude-0/s/353143847047/scratchpad/b3/g3/`)
