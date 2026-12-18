# EKRANLAR · Unity Play Mode tekrar tablosu (Astra için)

Taban: Unity `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9`. Ekran listesi koddan çıkarıldı: `unity/KorantKesit/Assets/Scripts/Sahne/YerelGiris*.cs`
(30 kısmi sınıf = Yerel sahnesinin panelleri), `Motor/SehirHaritasi.cs` (başkent/pazar/oba dokunma noktaları), `Motor/SehirMenusu.cs`
(şehir menüsü hedefleri), `Motor/DunyaMotoru.Menuler.cs` `switch(key)` ve diğer `case '…'` bölümleri (≈125 motor bölüm anahtarı),
`unity/kabul/YEREL_PLAY_MODE.md` (kurulum ve ana akış). Bu tablo **Play Mode kabulü değildir**; Unity Editör bu makinede yok, hiçbir satır
"geçti" sayılmaz. "Motor testi" sütunu yalnız aynı verinin Jint/C# tarafında hangi `MotorTest` bayrağıyla sınandığını gösterir.

## Ortak kurulum (her satırdan önce bir kez)

1. Depo kökünde: `node unity/tools/js_esitle.mjs --denetle` · `node unity/tools/karakter_sahnesi.mjs` · `node unity/tools/varlik_cikar.mjs --unity-ses`
   · `node unity/tools/karakter_sahnesi.mjs --denetle` · **yeni:** `node unity/tools/kaynak_esleme_denetle.mjs` (çıkış 0 veya yalnız K2 uyarısı ile 2;
   üretilmiş `Karakter/` varken D1 satırları da 0 hata olmalı) · **yeni:** `node unity/tools/metin_denetle.mjs` (0 kritik).
2. Unity 6000.0.47f1, ayrı test kopyası, boş test profili; `Assets/Scenes/Yerel.unity` → Play. Oyun görünümü 1334×750 (667×375 @2x) ve 1440×720.
3. **Sentetik durumlar** (gerçek oyuncu kaydı kullanılmaz):
   - **S0** boş profil: yeni karakter (Elentha ya da Kragmir).
   - **S1** S0 + öğretici atlandı (**Atla → Evet, atla**), başkentte.
   - **S2** üst seviye sentetik dünya (hedef: Sv. 40, ≥ 17 eşya, aynı simgeli iki örnek, bir +7 eşya, bir eşsiz). **KURULUM DOĞRULANMADI.**
     Unity ürününde `env.dev` kapalı (`DunyaMotoru.cs:37 Gelistirici` hiçbir yerde açılmıyor); üst seviye durum yalnız açılıştaki **Kayıt aktarımı**
     ile girer (yalnız karakter yokken görünür; Editör'de `YerelGiris.Aktar.cs:92-94` `EditorUtility.OpenFilePanel(…,"json")`, ardından
     `WebKaydi.Hazirla`, `Aktar.cs:61`). Depodaki tek doğrulanmış sentetik zarf üreticisi `unity/tools/MotorTest/web_kaydi.mjs` (`WebKaydiTest.cs`)
     yalnız **düşük seviyeli** dünya verir (bu turda koşuldu: zarf 1 = 1 karakter, zarf 2 = 3 karakter, çantalar boş). Aktarım ekranının kendisini
     sınamak için en kısa yol (çıktı ve aktarım ekranı doğrulandı, içerik S2 DEĞİL):
     `node unity/tools/MotorTest/web_kaydi.mjs | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>require("fs").writeFileSync("s_aktar.json",JSON.parse(s)[1].raw))'`.
     Sv. 40/dolu çanta için web `?dev=1` (`dev.level`, `dev.unlock`, `dev.gear`, `dev.give`) + web dışa aktarımı ya da `web_kaydi.mjs`'e sentetik
     adım ekleyen ayrı test yaması gerekir; ikisi de bu turda denenmedi. **S2/S3 isteyen satırlar bu kurulum doğrulanana dek "kurulum doğrulanmadı"
     sayılır;** S0/S1 ile açılabilen kısımları (ekranın açılması, boş durum metinleri) yine sınanabilir.
   - **S3** S2 + klan üyeliği (web'de klan kur, sonra dışa aktar).
   - **S4** bozuk kayıt (yalnız test profili, `persistentDataPath/KorantV51`): kurtarma ekranı **iki yuva da okunamazsa ya da aynı sürümde
     çatışma varsa** açılır (`YerelGiris.Kurtarma.cs:10`, tetik `YerelGiris.cs:326`). Tek yuvayı bozmak kurtarma ekranını AÇMAZ; diğer yuvadan
     sessiz dönüş beklenir (bu da ayrı bir beklenen sonuçtur). Kurtarma için iki yuvanın da baytı değiştirilir.
4. Her ekranda **İş 9 kontrolü**: Türkçe harfler (ğ ş ı İ ç ö ü) kare/boşluk olmadan; düğme adları tek satırda ya da en çok iki satırda, kesik yok
   (uGUI `Yazi()` en iyi sığdırma 15 puntoya iner, sonra keser: `YerelGiris.cs:54-66`). Çıplak gözle bakılır, ekran görüntüsü alınır.

## Tablo

| # | Ekran (Unity kaynağı) | Motor anahtarları | Motor testi (C#/Jint) | En kısa Play Mode adımı | Sentetik durum | Beklenen sonuç |
|---|---|---|---|---|---|---|
| 1 | Açılış / karakter listesi (`YerelGiris.cs`, `Akis.cs`) | `create`, karakter listesi | `--yerel`, `--oturum` | Play → yükleme yazısı "Dünya yükleniyor…" → liste | S0 | Liste boşsa **Yeni karakter** ve **Kayıt aktarımı**; "Korant Online" başlığı SourceSerif4-Bold ile; JS hatası yok |
| 2 | Karakter oluşturma (`YerelGiris.cs:110-130`, `Gorunus.cs`) | `create`, görünüş kataloğu | `--gorunus`, `--resim` | Yeni karakter → halk/sınıf/cinsiyet 16 birleşim → **Ad öner** → **Oluştur** | S0 | Seçili düğme vurgulu, önizleme değişir; "Karakter adı (3–12)" yer tutucusu tam; ad önerisi Türkçe harfli olabilir (ğ/ş görünür) |
| 3 | Kayıt aktarımı (`Aktar.cs`) | `web_kaydi` | `--aktar` | Karakter yokken **Kayıt aktarımı** → dosya seç → **Yükle** / **Vazgeç** | S2 dosyası | Yükle sonrası karakter listesinde aktarılan karakter; Vazgeç hiçbir şey yazmaz; tuşlar dosya açılırken kilitli |
| 4 | Kayıt kurtarma (`Kurtarma.cs`, UC-02) | `KayitKurtarma` | `--koru` (KayitKoruTest, KurtarmaTest) | İki yuvası da bozuk profille Play (tek yuva bozuksa kurtarma açılmaz, öteki yuvadan dönülür) | S4 | Üç yol: dışa aktar / doğrulanmış adaydan dön / onaylı yeni dünya; onaysız ezme yok |
| 5 | Öğretici konuşmaları + Kemikli Koru (`Akis.cs:59-71`) | öğretici `say`, `tut` | `--yerel` | Oluştur → **Devam** → dört konuşma **İleri** | S0 | YerelSavas ek sahne olarak açılır; **Atla → Devam et / Evet, atla** iki düğme tam okunur |
| 6 | Savaş (YerelSavas, `Savas.cs`, `Sure.cs`) | savaş olayları, `hud` | `--sonuc`, `SavasTest` | Öğretici ilk savaşında OTO aç | S0 | Rakip portresi `KorantSefer/<mob>` (boşsa çerçeve boş kalır, hata yok); sonuç + ödül bir kez; geri dönüşte yalnız Yerel sahnesi |
| 7 | Savaş sonucu / ödül (`Savas.cs`, `Sefer.cs` ganimet) | `avSonucu`, `chest` | `--sonuc`, `--sefer` | Savaşı kazan | S0 | Ödül satırları Türkçe; eşsiz ganimet simgesi `KorantEsya/<id ':'→'_'>` |
| 8 | Başkent haritası (`Harita.cs`, `SehirHaritasi.cs`) | `sehirMenu` | `--harita` | S1 → başkent; 12 noktaya sırayla dokun | S1 | Kral, Kral Otağı, Maden, Örs, Han, Zafer Anıtı, Taş Yemini, Işınlanma Kapısı, İksir ve Parşömen, Karaborsa, Kader Çarkı, Ahır etiketleri tam; dokunma doğru bölümü açar |
| 9 | Şehir menüsü (`Sehir.cs:64-75`, `SehirMenusu.cs`) | `posta`,`unvan`,`sesAyarlari`,`skills`,`sosyal`,`karakterSec` | `--rehber` | Başkentte şehir menüsü | S1 | Altı satır; ilk üçünde simge + sola hizalı yazı; "Şehir yolu N" yer tutucu adı ekranda **görünmez** (etiket üzerine yazılır) |
| 10 | Karakter / profil / kariyer (`Portre.cs`, `Donanim.cs`) | `karakter`,`profil`,`kariyer`,`ekipman`,`nitelik` | `--profil`, `--canta` (KusanmaTest) | Başkent sol kart → **Karakter** → Profil | S2 | Güç, deneyim, rütbe ve "Şan" satırları; 13 yuva; boş yuvada "Boş" |
| 11 | Çanta (`Canta.cs`, `Toplu.cs`) | `canta` (filtre/sıra/toplu) | `--canta` | Karakter → **Eşya Çantası** → sayfa ileri/geri | S2 | 16 hücre/sayfa; aynı simgeli iki örnek ayrı; Kuşan/Çıkar/Sat/Parçala tek harcama; eksik simge yok (bkz. `kaynak_esleme_denetle` E2: 702/702) |
| 12 | Eşya ayrıntısı (`EsyaAyrinti.cs`) | `profilEsya`, ayrıntı | `--canta` (EsyaAyrintiTest) | Çanta → eşya → **Ayrıntılar** → ikinci nitelik sayfası → geri | S2 | Satış ve parçalama değeri niteliklerin altında; geri aynı sayfa ve yuva |
| 13 | Büyük Örs (`Canta.cs:77-216`) | `anvil` | `--canta` (OrsTest) | Çanta → eşya → **Güçlendir** → muska/köz → Önizle → Vazgeç | S2 (+7 eşya) | Başarı+kayıp+aynı kalma = %100; Vazgeç seçimi siler; çanta değişirse "Çanta değişti. Teklifi yeniden kontrol et." |
| 14 | Ansiklopedi (`Ansiklopedi.cs`) | `ansiklopedi`,`kitapTur`,`yaratiklar:*`,`oku:` | `--ansiklopedi`, `--koleksiyon` | Karakter → Ansiklopedi → bir bölge → yaratık → eşsiz eşya | S1 | 146 yaratık portresi; eşsiz eşya simgesi; `resim` boşsa çerçeve boş, çökme yok |
| 15 | Koleksiyon ödülleri (`Ansiklopedi.cs`) | `koleksiyonOdul` | `--koleksiyon` | Ansiklopedi → **Koleksiyon ödülleri** / **Sadece eksikler** | S2 | Ödül yalnız bir kez alınır; iki düğme adı tek satır |
| 16 | Günlük/haftalık/aylık görevler, görev takibi (`GorevTakibi.cs`) | `quests`,`weekly`,`monthly`,`gorevOzet`,`gunluk` | `--gorev`, `--takvim` | Başkent sağ şerit **Görevler** | S1 | Sayaçlar; gün değişiminde açık menü kapanmaz; **Ödülü al** tek kez |
| 17 | Ana görev / Diyar (`DiyarHaritasi.cs`) | `ana`,`anaAdim`,`anaBolum`,`diyarAkisi` | `--diyar`, `--ana-gorev` | Görevler → ana görev → m19 ya da m22 adımı | S2 | Metin "Kapı → Zindanlar" yerine "Zindanlar" (`DunyaMotoru.Diyar.cs:150`); ok glifi görünmez |
| 18 | Bildirimler (`Bildirim.cs`, `Topluluk.cs`) | `bildirimler`,`bildirimTurleri`,`cihazBildirim` | `--bildirim` | Şehir menüsü → Topluluk → Bildirimler | S2 (Sv ≥ yol seviyesi, yolu seçilmemiş kahraman) | **İş 9 bulgusu B9-1:** "Uzmanlık yolları açıldı. Karakter → Yetenek’ten yolunu seç." satırındaki `→` Roboto-Medium'da yok; uGUI işletim sistemi yedek yazı tipine düşmeli. Kare/boşluk görülürse kusur, ok farklı yazı tipinde görünürse kozmetik |
| 19 | Haberler / duyurular (`Bildirim.cs`) | `haberler`,`duyuru` | `--duyuru` | Topluluk → Duyurular | S1 | Tür (Bakım/Etkinlik/Güncelleme/Hediye/Duyuru), tarih "TSİ" ile |
| 20 | Defter: posta, sohbet, arkadaş, özel (`Defter.cs`, `Klavye.cs`) | `posta`,`sohbet`,`arkadas`,`ozel`,`kanal` | `--topluluk` | Şehir menüsü → Posta; sohbet: **yaz:** alanı | S2 | Ekran klavyesi Türkçe harf düzeni; oyuncu metni dinamik atlasa düşer (ğ/ş/İ dahil) |
| 21 | Başarımlar ve unvanlar | `unvan`,`basarim` | `--basarim` | Şehir menüsü → Başarımlar ve unvanlar | S2 | Sayılar Türkçe biçim (1.234) |
| 22 | Yetenekler / uzmanlık yolu | `skills`,`uzman`,`yol` | `--uzman` | Şehir menüsü → Yetenekler | S2 | Türkçe beceri adları (169 çeviri, `beceri_adlari.mjs`) |
| 23 | Ses ve erişilebilirlik (`Ses.cs`, `Okuma.cs`, `Yerlesim.cs`) | `sesAyarlari` | `--okuma`, `--erisim` | Şehir menüsü → Ses ve erişilebilirlik → **Altyazıyı dene / Sesi dene / Varsayılanlar** | S1 | Okuma ayarı tüm uGUI yazılarına uygulanır; "Ses ve efektler ›" adı tam |
| 24 | Klan arması (`Arma.cs`) | `klan`,`banner`,`reis` | `--klan` | Oba → Sancak Direği → ‹ › → **Kaydet / Geri al** | S3 | Arma atlası `KorantArma`; ‹ › 0,098 genişlikte okunur |
| 25 | Oba (klan) haritası ve binaları (`Harita.cs`) | `k_*`, `klan`,`uyeler`,`hisar`,`hunt`,`tax` | `--klan`, `--klan-yetki`, `--otag` | Işınlanma Kapısı → Oba → 8 nokta | S3 | Sancak Direği, Karargâh ve Salon, Klan Hazinesi, Klan Dükkânı, Görev Panosu, Oba Avı ve Hisar, Kapı etiketleri tam (kapı `gate` yalnız Oba'da; başkentte kapı noktası yok, savaş yolu alt sağ **Savaş** düğmesidir) |
| 26 | Yemin Pazarı (`Harita.cs`) | `merchant`,`pazar`,`yashka`,`balik`,`ilan`,`karaborsa` | `--pazar`, `--dukkan`, `--iskele` | Işınlanma Kapısı → Yemin Pazarı → Tüccar Halvor | S1 | Tüccar adları; satın alma onayı; **Çek / Tut** balık düğmesi |
| 27 | Sefer / Avcı / VS (`Sefer.cs`) | `sefer`,`zindan`,`boss`,`kanDavasi` | `--sefer`, `--ilk-sefer`, `--avci`, `--zindan` | Başkent alt sağ **Savaş** (`YerelGiris.Sehir.cs:179` → `yol`) → **Sefer** → bir aşama → VS | S2 | VS sol/sağ portre (`KorantSefer/anit_<halk>`, rakip), olası ganimette taş/mühür/kademe eşyası simgeleri (stone0..2, seal, gear) |
| 28 | Mühürlü Oda (`Muhur.cs`) | `sealmob`, mühür | `--oda` (MuhurTest) | **Savaş** → **Zindanlar** → **Mühürlü Oda · N Mühür Taşı** (`DunyaMotoru.Diyar.cs:268-269`) | S2 (Sv ≥ 30) | Kendi tuvali; taş görselleri `tas0..6`, `mahzen` |
| 29 | Taş Yemini / Sınır Anıtı (`Yemin.cs`) | `monument`,`anitSampiyon`,`anitLider`,`anitKrallar`,`yeminBilgi` | `--yemin`, `--anit` | Başkent → Taş Yemini | S2 | Yemin taşı ve anıt sancakları iki halkta doğru |
| 30 | Zafer Anıtı (`Zafer.cs`) | `zaferAniti` | `--zafer-aniti` | Başkent → Zafer Anıtı → **Öteki anı** | S2 | Üç levha dokusu (`anit_sancak`, `anit_ocak`, `gear`) yüklü |
| 31 | Destan (`Destan.cs`) | `destan`,`destanSon` | `--destan` | Başkent sol → Destan | S1 | 8 çizim (`KorantDestan`), metin kaydırılabilir |
| 32 | Kervan / Yakut kartı / bakım | `kervan`,`yakutKarti`,`bakim` | `--aktar` (bakım iadesi); kervan için bayrak yok | Başkent → Kervan | S2 | "Yakut yetersiz / Tükendi" etiketleri; gerçek ödeme yok |
| 33 | Hava ve takvim (`Sehir.cs`) | `hava`,`havaTakvim`,`takvim` | `--hava`, `--takvim` | Başkent → Hava | S1 | Altı saatlik geçişte eski etki gösterilmez |
| 34 | Meydan / sezon | `arena`,`sezon*`,`meydanKural`,`meydanMarket` | `--meydan`, `--siralama` | **Savaş** → **Meydan** (`DunyaMotoru.Diyar.cs:215` dört kart: Sefer, Keşif, Zindanlar, Meydan) | S2 (Sv ≥ 12) | Sezon sekmeleri tek satır |
| 35 | Keşif / Hızlı av / Maden / Çark / Han / Ahır | `kesif`,`hizliAv`,`mine`,`wheel`,`han`,`ahir` | `--hizli-av`, `--mekan`, `--ocak` | Keşif: **Savaş** → **Keşif**; diğerleri başkentte ilgili nokta | S2 | Her bina menüsü açılır, haklar bir kez harcanır |
| 36 | Rapor (`Topluluk.cs`) | `raporlar`,`rapor`,`raporTur`,`raporBirim` | `--rapor` | Kariyer → Zafer satırı → bir rapor → Tur kaydı | S2 | Satırlar 47 karakterde sözcük sınırında bölünür; `→` yerine `›` (`DunyaMotoru.Rapor.cs:58`) |
| 37 | Cihaz bildirimi izni (`Cihaz.cs`) | `cihazBildirim` | `AndroidTest/jvm_sina.sh` | Bildirimler → Bildirim türlerini yönet | S1 | Editörde "Cihaz bildirimleri Android uygulamasında kullanılabilir."; Android cihaz ayrı |

## Mevcut kapsam ve açık kalan

- Motor verisi (C#/Jint) yukarıdaki `MotorTest` bayraklarıyla sınanıyor (`unity/tools/MotorTest/Program.cs:29-157`); bu tur bunları yeniden koşmadı.
- Görsel/dokunma/taşma/glif sonucu yalnız Play Mode ve cihazda görülür: tüm satırlar **AÇIK**.
- `kaynak_esleme_denetle.mjs` D1 bölümü üretilmiş `Assets/_Korant/Karakter/` gerektirir; bu makinede üretilmedi (görsel üretim bu işin kapsamı dışı).
