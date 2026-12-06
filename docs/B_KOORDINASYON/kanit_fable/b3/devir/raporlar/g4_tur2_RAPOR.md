# B3 grup 4 düzeltme raporu

Commit/push yapılmadı (ara kayıt a4fab3a koordinatörün; JS değişikliklerim onun içinde, sonraki CSS eklemeleri çalışma ağacında). Paketleme yok. JS dosyaları `.mjs` kopyasıyla `node --check` geçti. Çekimlerde JS hatası yok.
Görerek doğrulanan: pencere ekranları Elentha 880 + Kragmir 667 ve çapraz (Kragmir 880 + Elentha 667). Açılış akışı: Elentha 880 (düzeltme öncesi) + Kragmir 667 (düzeltme sonrası). DÖRT kombinasyonun tamamı her ekranda çekilmedi (limit).

## 1. Ekran başına
| Ekran | Yapılan | Açık kalan | Tahmini puan | Zorunlu ret |
|---|---|---|---|---|
| Ayarlar · Grafik Önizleme | Pencere geniş/tam yükseklik; sekmeler üstte yatay (6×44 px); solda 5 kademe dikey liste; sağda yeni "Canlı Önizleme · <kademe>" paneli (taht salonu + oyuncunun 2B karakteri) + 4 gerçek değer çipi (gfx.js TIERS) | Kademe notları 3 satırda sıkışık (667'de "…" ile kesiliyor); önizleme durağan görsel + CSS farkı, gerçek 3B kare değil | 84 | Yok (görülen) |
| Vahran Destanı | Ana–ayrıntı düzeni: solda 8 bölüm listesi (44 px satır, durum glifi), sağda bölüm resmi + özet + ilk bitiriş ödülü + Oyna/Anı | Başlık hâlâ "Destan" (pencere başlığı ui-core tablolarına bağlı, değiştirmedim); 4 ve 7. bölümde resim taht salonu yedeği | 84 | Yok |
| Başarımlar · Koleksiyon | 4 koleksiyon kartı + ilerleme çubuğu (gerçek sayılar, karta dokununca süzgeç); kayıtlar eşya simgeli 2 sütun; başlık özeti tek satır; çipler solmalı kaydırma | 667'de ilk görünümde tek kayıt satırı; kaynak düğmeleri 2 satır yazı; kapak görseli yok | 80 | Yok (kaynak düğmelerinin 44 px'i DOM'da ölçülmedi) |
| Ansiklopedi · Rehber | Üst yatay sekme; solda kit liste düğmeleri (44 px), sağda CSS parşömen sayfa; iki sütun ayrı kayar; başlık özeti çakışmıyor | 667'de özet 2 satır 9.5 px; Canavarlar/Eşyalar sekmelerine dokunulmadı | 86 | Yok |
| Bildirimler | Üst yatay sekme, geniş pencere, başlıklar tek satır, 3 satır görünür | "Ayarlar" düğmesi hâlâ çelik | 86 | Yok |
| Duyurular | Üst yatay sekme; iki kart ilk görünümde tam | – | 87 | Yok |
| Menü Çekmecesi | Ortada halk armalı başlık; satır başlığı açıklamadan büyük; alt düğmeler halk birincil kit düğmesi; kapat 44×44, satırlar ≥44 (DOM ölçüldü, iki ölçü); arka plan karartması koyulaştı | Ref. altın düğme yerine halk rengi (altın parçanın dilimi bilinmiyor) | 86 | Yok |
| Yetenekler · Ağaç | Düğümler 44×44, +1/+5 44 px, sınıf/temel/alt düğmeler ≥44 (DOM'da 44 altı öğe = 0, iki ölçü); ağaç sütunu kendi içinde kayar; 667'de ağaçlar yatay kayar, başlık plakası sekmelere binmiyor | 5 satırlı ağaçta alt satırlar kaydırmayla; 667'de 3. ağaç kaydırmayla; kemerli niş/ok grafiği yok; test kaydında yol seçilmediği için 2 ağaç kilitli görünür | 78 | Yok |
| Karakter (Ustalık) | "Dağıtılabilir Puan" Nitelikler başlığının altına alındı (artık kesilmiyor); süzgeç tek satır 44 px; Toplu 44 px; çanta yuvaları ≥44 | **Ustalık sekmesi ürün kuralıyla kapalı (V49; v51-neon-p35-screens.css bölüm 4) – açmadım.** Kuşam yuvaları ~30 px ve nitelik "+" 22 px (eski P28/P33 ::after dokunma alanı kararı duruyor); 13 yuvayı 44 px yapmak yeniden yerleşim ister | 74 | Yanlış durum (Ustalık yok) + kuşam yuvası/"+" <44 px (DOM) |
| Karakter Oluşturma | **Dokunulmadı** | Bütün küçük hedefler duruyor (667'de: cinsiyet 35×18, ok 20×15, yüz 27×30, sınıf 60×30, dil 22×19, zar 18×18, Geri 79×23, Oluştur 123×30). Ekran `--U` birimiyle ölçekli mutlak yerleşim; 44 px için sağ panelin yeniden kurulması gerekir. 667 taraf kartı çakışması da duruyor | 83 (değişmedi) | **VAR** |
| Karakter Seçme | Dokunulmadı (Oyuna Gir 200×44, kartlar 214×56 ölçüldü) | Kahraman küçük, düğme karttan kopuk | 82 (değişmedi) | Yok |
| Sunucu Seçimi | Sunucu satırı 19→44 px, Oyuna Gir 46 px (DOM), durum/nüfus renkleri kit paletine | Sütun başlıkları hâlâ çok küçük (seçicisini bulmaya vakit kalmadı); panel içi boş siyah | 85 | Yok |
| Yükleme | Doğru durum bulundu; yüzde ve ipucu yazısı büyütüldü | Durum yazısı ("Hazır") 667'de açılış resmindeki "Powered by" satırına çok yakın/üstünde (düzeltme öncesinde de öyleydi; büyütme denemesi geri alındı). Açılış resmi kullanıcı kararıyla aynen korunur | 78 | Yok |
| Öğretici Orman | Doğru durum bulundu; atla 44×44, İleri 88×44 (DOM) | Diyalog kit çerçevesi/halk vurgusu yok; yalnız Elentha 880 ve Kragmir 667 görüldü | 80 | Yok |

## 2. Değişen dosyalar
- `oyun-son/css/b3-g4.css` (tamamı)
- `oyun-son/js/ui-destan.js` – listHtml ana–ayrıntı (`.dsx`), `ACT.destanSel`, `scr:'destan'`, `lootChip` içe aktarımı
- `oyun-son/js/ui-ayarlar.js` – pageGfx: `.b3-gfx` sarmalayıcı + `.b3-onz` önizleme paneli; `sprUrl` içe aktarımı
- `oyun-son/js/ui-kalicilik.js` – collectionHtml: `.b3-kols` 4 kart, kayıt satırında eşya simgesi (`ico`), `.b3-kr` sınıfı
Mekanik, veri, metin anlamı değişmedi. shared/, combat.js, world.js, ui-core.js'e dokunulmadı.

## 3. Ortak dosya isteği
- `tools/p35/cek.js` / kabul betiği: aşağıdaki doğru durumlar (madde 4).
- `js/ui-core.js`: Destan penceresinin başlığı "Vahran Destanı" olacaksa DERLI/CTX/amblem tablolarıyla birlikte (ben `title:'Destan'` bıraktım).
- Karakter Oluşturma (`css/v33-karakter.css` OTOMATİK + `ui-olustur.js`): sağ panelin 44 px hedefli yeniden yerleşimi ayrı iş.
- Ürün kararı: Karakter_Ustalik kabul ekranı kapalı sekmeye bağlı; ya ekran listeden düşmeli ya da Karakter sekmesi hedef sayılmalı.

## 4. Doğru çekim durumları
- Yetenekler_Agac: `party {tab:'skill'}` + `document.querySelector('[data-a="skv"][data-id="tree"]').click()` (yol seçimi bekleyen kahramanda varsayılan "Uzmanlık yolu").
- Basarimlar_Koleksiyon: `achs {tab:'collection'}`.
- Ayarlar_Grafik_Onizleme: `settings {tab:'gfx'}` (panel artık sayfada; ek tıklama yok).
- Ortak_Yukleme: `goto(..., {waitUntil:'commit'})` → `#loading` `.ready` sınıfını almadan ve `.ld-bar` görünürken çek (en az 3 sn sürer; ben ~1,4 sn'de çektim). Eski betik `.ld-go` bekliyordu; yeni girişte o düğme yok (`.sv-go`), bu yüzden sunucu ekranı çekilmişti.
- Ogretici_Orman: `#tkenter` → ~5 sn → metni "Geç" olan düğme → ~3,5 sn → Yashka diyaloğu (`.p26o-ileri`, `.p26o-x`, sayaç 1/4). `.tskip`/"Atla"ya basmadan çek.
- Ansiklopedi: `data-scr="genel"` kalıyor; CSS'te pencereyi `:has(nav.tabs > [data-id="rehber"])` ile seçtim.
- Betik: `/tmp/claude-0/s/333146627877/scratchpad/b3/g4/akis.js <halk> <W> <H> <çıktı> [adımlar]`; pencere listesi `/tmp/claude-0/s/333146627877/scratchpad/b3/g4/liste.js`.

## 5. Grafik bağımlı kalanlar
Mevcut varlıkla çözülen: Koleksiyon satır görseli (eşya ikonları `ico`), Destan bölüm resmi (`destanMedia` sahneleri + taht salonu), Ayarlar önizleme (taht salonu `interiors/*/taht-salonu/bg.webp` + `karakter-png` 2B tam boy), Menü/halk arması (`--amb-*`), liste/kart çerçeveleri (`--v13-liste-satiri`, `--v13-ic-kart`), Rehber parşömeni (CSS degrade).
Hâlâ yeni grafik ister: 4 koleksiyon kapak görseli ve başarım kategori madalyonları; yetenek ağacı kemerli niş panelleri, sütun armaları, bağlantı okları, yuva çerçevesi; karakter oluşturma renk seçici/cinsiyet düğmesi çerçeveleri; pencere tepe arması; karakter seçme süslü kart çerçevesi.
