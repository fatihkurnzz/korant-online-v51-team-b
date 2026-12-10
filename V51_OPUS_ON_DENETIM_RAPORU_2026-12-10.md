# Korant Online V51 — Opus genel ön denetim ve danışmanlık raporu
10.12.2026 | Denetçi: Claude Opus (bu oturum) | Görev: [V51_NEON_OPUS_ON_DENETIM_2026-12-10.md](docs/B_KOORDINASYON/V51_NEON_OPUS_ON_DENETIM_2026-12-10.md)

Bu rapor P8 değildir; bağımsız kabul, holdout ya da PASS beyanı değildir. Son geliştirme öncesinde gerçek eksikleri bulmak ve Fable görevini iyileştirmek için hazırlanmış danışmanlık görüşüdür. Oyun koduna ve ürün dalına yazılmadı.

---

## 0. İncelenen aday, erişim ve bağımsızlık

| Öğe | Değer |
|---|---|
| Ürün dalı | `team-b/batu-devam` @ **`adff46ee501f973bac0f11e0085a8c3faa9f3908`** (görev belgesindeki SHA ile aynı; 10.12.2026 05:50 UTC) |
| Koordinasyon dalı | `team-b/integration` @ `4f79e1a032cd798099eff5d2d8a5bbe55b6db76f` |
| Oynanabilir Yapıt | https://claude.ai/artifact/6FezVukRKdV2ibPHT8ZNXj, sürüm **1796866070-a8d0**, 476 yayımlı dosya |
| Yapıtın kaynak kimliği (`kimlik.json`) | `35d0eada05b2625a9c82afd7376f84331761a578` **+ işlenmemiş değişiklik**; kaynak özeti `2b5cb3d9da3a…`. Ürün başının **9 commit gerisinde** (bkz. T-03) |
| Kaynak erişimi | Tam: `git archive adff46e` ile izole kopya. Yapıt: 476 dosyanın ses ve `img/items3d` dışında kalanları indirildi, yerel sunucuda koşturuldu |
| Bağımsızlık | Bu oturum ürün koduna katkı yapmadı. Daha önce bu oturumda yalnız ekran görüntüsü çekildi (Sonnet). "Opus" adlı oturumların geçmişte R28/R29 ve P35 ilk denetim katkıları var. Bu nedenle R28/R29 konularındaki görüşlerim bağımsız kabul sayılmamalı. |

**Çalıştırılan gerçek testler ve kanıtlar** (ham dosyalar denetçinin çalışma alanında; ekran görüntüleri kullanıcıya `KORANT_V51_EKRANLAR.zip` olarak teslim edildi):

1. **Geliştirici süiti.** `bash test/calistir.sh` (tarayıcısız) `adff46e` kaynağında koşturuldu, RC=1.
   - Geçen 46 adım:
     - 9 A01 kabul testi;
     - P35 görev kabulü (274) ve R5 dönem politikası (40);
     - 21/22 birim testi;
     - Köz H1 sözleşmeleri ve Meydan kabul altyapısı;
     - 6 içerik testi;
     - EN kaynak taraması;
     - 1024 kayıtlık replay;
     - sunucu otoritesi (4);
     - güvenlik denetimi (PG dahil);
     - Sunucu+PostgreSQL (7).
   - Kalan 3 adım:
     - **Dosya sınırı + başvurular: KALDI** (ürün kusuru);
     - **Paket tazeliği: KALDI** (ürün kusuru);
     - `birim/fren_norm`: KALDI. Ortam kaynaklı: test git deposu istiyor, arşiv kopyada git yok.
2. **Yapıt üzerinde canlı oynanış.** Playwright/Chromium, 880×406, iki halk:
   - 58 pencere ve iki halkta binalar, bölgeler, zindanlar, boss VS, savaş, zafer, yenilgi ve Savaş Dökümü;
   - klan kurulup klan içi 7 sekme ve klan binaları (≈430 kare);
   - öğretici atlanmadan ilk ~4 dakika (FTUE, 90 adım).
3. **Okunabilirlik ölçümü.**
   - Yöntem: DOM metin düğümlerinin işlenmiş kutu yüksekliğinden glif boyu tahmini (yaklaşık; resmî 11 px ölçümünün yerine geçmez).
   - Kapsam: 23 ekran, Elentha.
4. **Performans provası.** Tek koşu, resmî B4 değil:
   - 667×375, CDP 4× CPU;
   - ağ: 1,6 Mbps aşağı / 750 kbps yukarı / 150 ms;
   - Yapıt yerel `http.server` ile sunuldu (sıkıştırma yok).
5. **Ses ölçümü.** FFmpeg `ebur128` ile 24 dosyada tümleşik ses yüksekliği (LUFS), LRA ve gerçek tepe (true peak). **Dinleme yapılmadı**; işitsel kalite hükmü verilmedi.
6. **Statik kaynak incelemesi.**
   - Dosyalar: `shared/daily.js`, `content.js`, `meta.js`, `kesif.js`, `kesifops.js`, `nobet.js`, `balik.js`, `collection.js`, `sandik.js`, `world.js`, `sunucu/`.
   - Temizlik kalıntı taraması.

---

## 1. Yönetici özeti — en önemli 12 nokta

1. **Günlük görevi 10'a çıkarmak, mevcut kodla birleşince zincirleme kilitlenme yaratabilir (M-01, kritik).**
   - Toplu ödül tüm zorunlu görevleri ister.
   - Erişim muafiyeti yalnız `arena/boss/up/collect` kimlikleri için sabit kodlanmış.
   - Önerilen yeni görevler eklenip muafiyet tablosu güncellenmezse oyuncuların büyük kısmı bonusu hiç alamaz. Örnekler:
     - Kristal Nöbeti (Sv46+, 100.000 akçe);
     - Hızlı Av (5/5 kazanma yoklaması);
     - Keşif, Balık.
   - Sonuçta Hızlı Av jetonunun tek kaynağı kesilir. Haftalık "5 gün" ve aylık "20 gün" görevleri de düşer.
2. **Kristal Nöbeti günlük görev olmamalı (M-02).** Haftalık listeye alınmalı ya da muaf/isteğe bağlı olmalı.
3. **Ücretsiz Kader Çarkı mevcut havuzla verilirse günde ≈25 yakut eşdeğeri ve yılda ≈7 eşsiz eşya dağıtır (M-07).** Ayrı bir ücretsiz havuz ve satılamaz ödül önerilir.
4. **Ürün başı kendi kapılarını geçmiyor (T-01, T-02).**
   - Paket bayat.
   - `pk-stil` silinmiş `amblem_elentha_g8.webp` dosyasına başvuruyor. Elentha arması yerinde boş/kırık görünür.
5. **Yayımlı Yapıt kaynakla eşleşmiyor (T-03).**
   - `35d0ead` + işlenmemiş değişiklikten üretilmiş.
   - Açılışta hâlâ "Sunucu Seçimi" görünüyor.
   - Hızlı Av jetonu, Kül Öfkesi ve Keşif XP ayrımı Yapıtta yok.
   - Bu Yapıt üzerinde yapılan her denetim (benimki dahil) son adayı değil, eski bir ara sürümü ölçer.
6. **Performans hedefi risk altında (T-06).** B4'e yakın profilde karakter oluşturma ekranına soğuk yükleme **43,5 sn** (hedef ≤30 sn). Ölçüm tek koşu ve sıkıştırmasızdır; resmî B4 koşusu gerekiyor.
7. **"Profesyonel MMORPG" hedefi ile kayıtlı ürün tanımı çelişiyor (S-01).**
   - Bağlayıcı kayıt: "mobil RPG; yeni çok oyunculu altyapı yetkisi yok".
   - Oyundaki sosyal katman (pazar, sıralama, klan üyeleri, Taş Yemini, Otağ oyları) yerelde ve varsayılan sunucuda (`DD_BOTS=1`) **yapay oyunculardan** oluşuyor.
   - Gerçek MMORPG için bu ayrı ve büyük bir kullanıcı kararıdır.
8. **Ses yüksekliği tutarsız (U-10).**
   - Özgün açılış ve tema müziği V51 parçalarından 2–4 LU yüksek.
   - `kizil-goz` gerçek tepesi **+1,0 dBTP**, yani kırpılma riski var.
9. **Ana ekranda (hub) küçük yazı yoğun (U-04).** Yaklaşık ölçümde metinlerin %60'ı 11 px altında, en küçüğü ≈7,5 px. Kristal Nöbeti penceresinde oran %66.
10. **Profesyonel hissi bozan geliştirici/yer tutucu metinler oyuncuya görünüyor (U-05).**
    - Her sosyal ekranda "Yerel kip: yapay oyuncular" bandı.
    - "Örnek duyuru: bakım notu".
    - "Yakında" premium ve yakut kartları.
    - TR metinde "Artifact ortamında".
11. **FTUE ilk etkileşime kadar ≈47 sn ve öğretici yanlış öğretiyor (U-01, U-02).** Oyuncuya tam canda iksir içmesi söyleniyor. İlk dört aşamada tek yetenek var; savaş başından OTO'ya teşvik ediyor.
12. **Otomasyon ağırlığı uzun vadeli eğlenceyi tehdit ediyor (M-10).**
    - Bileşenler: OTO savaş + Hızlı Av (otomatik simülasyon) + Keşif (boşta kazanç) + Maden.
    - 10 görevin çoğu "git, bas, topla" işlerinden oluşursa günlük döngü ev işine döner.

---

## 2. Son ürün kararlarına bağımsız görüş

| Karar | Görüşüm | Gerekçe ve koşul |
|---|---|---|
| Günlük görev 10'a çıksın, hedefler hafif olsun | **REVİZYONLA KABUL** | Bkz. M-01…M-06. Gereken değişiklikler: (1) yeni görevler `snapshotPeriod` erişim muafiyetine eklenmeli; (2) toplu ödül **10/10 yerine 7/10** gibi bir eşikle verilmeli, ya da muafiyet yalnız erişilemeyen görevleri düşmeli; (3) Kristal Nöbeti günlükten çıkmalı; (4) Hızlı Av görevi "Hızlı Av ya da 1 olağan aşama savaşı" olmalı; (5) Keşif görevi en kısa (15 dk) süreyle tamamlanabilmeli; (6) ödül toplamı ve XP bandı etkilenen girdiyle yeniden ölçülmeli. |
| Kader Çarkı'na günlük ücretsiz, birikmeyen hak (reklamsız) | **KABUL, havuz revizyonuyla** | Mevcut havuzla EV ≈25 yakut/gün ve %2 eşsiz (M-07). Ayrı ücretsiz havuz önerisi: Usta Taşı, yakut ve eşsiz oranları düşük; ödül satılamaz (`nt`). Mevcut `adSpin` yolu reklam modülüne bağlı; ücretsiz hak bağımsız bir sayaçla yazılmalı (bkz. CLEAN-06). |
| Koleksiyona tek seferlik tamamlama ödülleri | **KABUL, koşullu** | `collection.js` 698 taban eşya. Eski hesaplarda envanterden geriye dönük birleştirme var; ilk açılışta toplu ödül patlamasını önlemek için geriye dönük ödül politikası belirlenmeli. Pazardan "al–kaydet–sat" ile eşik doldurmanın ekonomi etkisi değerlendirilmeli. Ödüller güç vermemeli; kalıcı PvP güç bonusu yok kararı doğru. "Ansiklopedi: 1.247 Eşya" ile "Koleksiyon: 0/698" sayıları oyuncuya açıklanmalı. |
| İsteğe bağlı cihaz bildirimleri, Keşif ve etkinlik eklensin | **KABUL** | Keşif bitişi en değerli bildirim. Kristal Nöbeti için "kayıt 5 dk sonra açılıyor" yararlı. Yapıt/tarayıcıda bildirim yok; bu durum oyuncuya Türkçe ve "Artifact" kelimesi olmadan söylenmeli (T-08). Saat dilimi UTC+3 sabit; yurtdışı oyuncu için yerel saat gösterimi önerilir. |
| İlk Alım Paketi kaldırılsın | **KABUL** | Hub sol rayındaki "İLK ALIM" simgesi ve popup Yapıtta hâlâ var. Yakut ilk alım bonusu ve öğretici başlangıç eşyası korunmalı; Fable belgesi bunu doğru ayırıyor. |
| Çevrimdışı ödül sandığı tamamen kaldırılsın | **KABUL** | Kaynakta `ofc.claim` hâlâ `world.js:406` ile kayıtlı (CLEAN-01 doğrulandı). Ödül veren yol kapatılmalı ve negatif test eklenmeli. Keşif + Maden zaten boşta kazanç sağlıyor; sandık gereksiz bir üçüncü kaynak. |
| Çırak, eski Nöbet, Ustalık ağacı, Yoldaş Beratı, eski kadro, bot sohbeti ve reklam modülü temizliği | **KABUL** | Tarama doğruladı: `idle.`, `starter`, `kopya2`/Yoldaş Beratı, `farm.*`, `masteryOpen`, `botChatter`, `adSpin` kalıntıları kaynakta duruyor. Reklam modülü için önerim: **tamamen kaldırın.** Kapalı reklam kataloğu yanlışlıkla açılma riski taşıyor ve ücretsiz çarkla karışıyor. |
| Güvercin/güneş motifleri ve sunucu seçimi kaldırılsın | **KABUL** | Kaynakta `05da583` ile yapıldı. Yayımlı Yapıtta açılışta hâlâ "SUNUCU SEÇİMİ" paneli görünüyor (T-03). Kaldırma, `pk-stil` başvurusu bozulacak biçimde yapılmış (T-02). |
| Çevrimiçi ödüller, takvimler, Maden, Keşif ayrımı, Bronz %13, Hızlı Av jetonu, Kül Öfkesi korunsun | **KABUL** | Görev listesi büyürken Hızlı Av jetonunun tek kaynağı toplu ödül olduğu için M-01 bu kararı doğrudan tehdit ediyor. |
| Keşif ödülünü al ve tekrar başlat eklenmesin | **KATILIYORUM** | Etkin oyunu ödüllendirme kararıyla tutarlı. |

**Önerdiğim ek karar (kullanıcıya):** "Profesyonel MMORPG" hedefi ile "mobil RPG, yeni çok oyunculu altyapı yok" kaydı yan yana duramaz (S-01). Son teslim öncesinde hedefin hangisi olduğu açıkça yazılmalı.

---

## 3. Bulgular

Önem: **Kritik / Yüksek / Orta / Düşük**. Bu sınıflandırma yalnız iş sırası içindir; hiçbir bulgu dışarıda bırakılmadı. "Kanıt" sütununda yol öneki `oyun-son/` olan dosyalar `adff46e` kaynağındadır.

### 3.1 Teknik, paket ve teslim

**T-01 — Paket bayat; ürün başı kendi kapısını geçmiyor**
- **Önem:** Yüksek
- **Beklenen:** Yayındaki `pk-*` paketleri kaynakla eşleşir.
- **Gerçek:** `test/statik/paket_taze.mjs` → "PAKET BAYAT: kaynak karması d50be78e4cf4 ≠ 6eeea2f0b388". Son HUD v11 ve CSS değişiklikleri oyuncuya ulaşmıyor.
- **Etki:** Kaynakta yapılan son iki commit'in görsel düzeltmeleri oynanan oyunda yok. Ölçülen ≥90 HUD sonucu paketsiz kaynağa ait olabilir.
- **Çözüm:** `node tools/paket/paketle.mjs` → paket tazeliği ve dosya sınırı yeşil → HUD ölçümünü paketli üründe yenile.

**T-02 — Silinen dosyaya kırık başvuru**
- **Önem:** Yüksek
- **Beklenen:** Silinen arma başvurusu kalmaz.
- **Gerçek:** `dosya_siniri.mjs` → "EKSİK: css/pk-stil-b57b091996.css → ../img/v51_armalar/amblem_elentha_g8.webp". `adff46e` dosyayı sildi, bayat paket hâlâ istiyor.
- **Etki:** Elentha arması/amblemi kullanılan yerde 404 ve boş alan. Kullanıcı kararı (güvercin/güneş kaldırma) eksik veya bozuk uygulanmış görünür.
- **Çözüm:** T-01 ile birlikte paketi yeniden üret. Başvuruyu yeni onaylı Elentha armasına bağla; boş bırakma. İki halkta ekran kanıtı al.

**T-03 — Yayımlı Yapıt son kaynakla eşleşmiyor**
- **Önem:** Yüksek
- **Beklenen:** Denetlenen Yapıt = aday SHA.
- **Gerçek:** `kimlik.json` → `35d0ead` + işlenmemiş değişiklik. Aradaki `05da583`, `8d65cbf`, `6ad2158`, `4d94a0c`, `adff46e` Yapıtta yok. Açılışta "SUNUCU SEÇİMİ" görünüyor (FTUE kare 01).
- **Etki:** Kullanıcı ve denetçiler eski sürümü oynuyor ve puanlıyor. "İşlenmemiş değişiklik" izlenebilirliği bozuyor.
- **Çözüm:** Son adayı temiz checkout'tan üret ve yayımla. `kimlik.json` içinde "değişik" ibaresi olmasın. Yayımlanan manifest ile kaynak özetini eşleyen otomatik kontrol ekle.

**T-04 — `birim/fren_norm` git deposu gerektiriyor**
- **Önem:** Düşük
- **Beklenen:** Süit, kaynak arşivinde de koşar.
- **Gerçek:** "fatal: not a git repository". Diğer adımlar git yoksa atlanıyor, bu adım düşüyor.
- **Etki:** Temiz kaynak teslimi (ZIP/bundle) koşusunda yanlış KALDI.
- **Çözüm:** Git yoksa `atlanan.txt`'ye yaz, ya da gerekli taban dosyayı test verisine koy.

**T-05 — `en-content` içinde 828 bayat EN anahtarı**
- **Önem:** Orta
- **Beklenen:** EN sözlük güncel.
- **Gerçek:** `icerik/en_anahtar` raporu: en-content 2481 anahtar, **828 bayat**. Rapor modunda olduğu için süit KALDI saymıyor.
- **Etki:** EN oyuncu bazı eşya, yetenek ve görev metinlerinde TR ya da eski metin görebilir. "EN kaynak taraması GECTI" bu bayatlığı yakalamıyor.
- **Çözüm:** Bayat anahtarları temizle ya da güncelle. Raporu P8 öncesinde sıfıra indir veya gerekçelendir.

**T-06 — Yavaş soğuk yükleme**
- **Önem:** Yüksek (risk)
- **Beklenen:** Soğuk yükleme ≤30 sn, sıcak ≤10 sn (B4 profili).
- **Gerçek:** Tek koşu, 667×375, 4× CPU, 1,6 Mbps/150 ms, sıkıştırmasız yerel sunucu, Yapıt dosyaları:
  - açılış düğmesi **15,7 sn**;
  - karakter oluşturma ekranı **43,5 sn**;
  - 145 istek.
  - Kısıtsız aynı yol: 3,4 / 4,1 sn.
- **Etki:** Yavaş mobilde ilk açılışta oyuncu kaybı. Gerçek barındırmada sıkıştırma süreyi düşürebilir; bu resmî ölçüm değildir.
- **Çözüm:** Resmî B4 koşusu (3 soğuk / 3 sıcak) gerçek yayımlanan Yapıtta yapılmalı. Karakter oluşturma öncesinde iki halkın tüm 2B karakter paketlerini (`b2d-*-k-*`, 300–470 KB × 16) ve `pk-stil` (2,19 MB CSS) yüklememek ilk hedef.

**T-07 — Sunucuda yapay dünya varsayılan açık**
- **Önem:** Yüksek (MMORPG hedefi için)
- **Beklenen:** Gerçek sunucuda pazar, sıralama ve klan gerçek oyunculardan oluşur ya da NPC'ler açıkça etiketlenir.
- **Gerçek:** `sunucu/sunucu.mjs:47` → `DD_BOTS` varsayılanı `'1'`. Satır 8: "yapay pazarı da açar (world.js BOT_MARKET)".
- **Etki:** Gerçek oyuncu, yapay satıcıların fiyatlarıyla bozulmuş bir pazara girer; sıralama gerçek rekabeti göstermez. Güven ve ekonomi bütünlüğü riski.
- **Çözüm:** Üretim profilinde `DD_BOTS=0` varsayılan olsun. Gerekiyorsa açıkça "NPC tüccar" etiketli, sınırlı ve sabit fiyatlı bir sistem kurulsun. Karar kullanıcıya.

**T-08 — Yapıt sarmalayıcısında TR metinde İngilizce kelime**
- **Önem:** Düşük
- **Beklenen:** TR metin Türkçe.
- **Gerçek:** Yapıt `index.html` → "Artifact ortamında cihaz bildirimleri desteklenmiyor"; ayrıca "Yapıt derlemesi: gerçek parayla satın alma yoktur" bandı.
- **Etki:** Dil bütünlüğü kuralı ihlali (TR seçiliyken her şey Türkçe).
- **Çözüm:** "Bu ortamda cihaz bildirimleri…" gibi nötr bir ifade (`tools/yapit` belge/özellik metni).

**T-09 — Depo ve karar kaydı yükü**
- **Önem:** Orta (süreç)
- **Beklenen:** Tek, güncel, çelişkisiz bir yetki kaydı.
- **Gerçek:** `docs/` 1,2 GB ve 259 .md. `CLAUDE.md` 69 KB; aynı dosyada "Fable tek yetkili", "Batu tek entegratör", "Opus R28/R29", "paralel geliştirici yok" katmanları birlikte duruyor. Çelişki kuralına rağmen her ajan oturumu bu yığını okuyor.
- **Etki:** Ajanların yanlış rolle çalışma riski (bu oturum da başlangıçta Opus/R28 dalına yönlendirildi), bağlam maliyeti, eski kararın yanlışlıkla uygulanması.
- **Çözüm:** `CLAUDE.md`'yi ≤5 KB'lık "güncel durum + bağlantılar" belgesine indir. Tarihsel kayıtları `docs/tarihsel/`'e taşı. Büyük kanıt görsellerini Git LFS ya da sürüm dışı depoya al.

**T-10 — Geliştirici araçları yalnız istemci kapısıyla korunuyor**
- **Önem:** Düşük (yerel kipte)
- **Beklenen:** Gerçek oyunda dev araçlarına erişim yok.
- **Gerçek:** Sunucuda `dev.*` reddediliyor (`sunucu.mjs:103`), bu doğru. Yerel kipte `?dev=1` ile seviye/eşya/kilit açma serbest; bu denetimde gerçekten kullanıldı.
- **Etki:** Yerel Yapıtta oyuncu kendi kaydını bozabilir; sıralama yerel olduğu için sınırlı etki.
- **Çözüm:** Son yayımlanacak Yapıtta `?dev=1` kapısı derleme bayrağıyla kapatılsın ya da kayıt "dev" olarak işaretlensin.

### 3.2 Mekanik, ekonomi ve görev sistemi

**M-01 — Toplu günlük ödülün zincirleme kilitlenmesi**
- **Önem:** Kritik (karar uygulanırken)
- **Beklenen:** Oyuncu erişebildiği görevlerle günlük bonusu alabilir.
- **Gerçek:** `meta.js:62-68`:
  - `periodBonusReady` dönem başında kaydedilen **tüm** zorunlu görevleri ister;
  - `snapshotPeriod` erişim filtresi yalnız `arena` (Sv12), `boss` (boss açık), `up`, `collect` için tanımlı, diğer her görev zorunlu.
  - Bonus `daily.js:57-66` ile Hızlı Av jetonunun **tek** kaynağı (`content.js:177-181`).
  - Haftalık `daily` (5 gün) ve aylık `daily` (20 gün) görevleri `dailyBonus` sayacına bağlı.
- **Etki:** Yeni görevler filtresiz eklenirse kilitlenme zinciri: Nöbet Sv46+, Keşif öğretici sonrası, Balık Yemin Pazarı, Hızlı Av yoklama şartı → Sv46 altı oyuncu günlük bonusu alamaz → jeton yok → haftalık bonus yok → aylık bonus yok. Yeni oyuncu için ilk haftanın ana ödül omurgası çöker.
- **Çözüm:**
  - Her yeni görev için erişim koşulunu `snapshotPeriod`'a ekle; tabloya dayalı bir `erisim(p,q)` işlevi en sağlamı.
  - Toplu ödül eşiğini "erişilebilir görevlerin N'i" yap (öneri 7/10).
  - Birim testi ekle: Sv1, Sv12, Sv30, Sv46, Sv65 profillerinde bonusun alınabildiği kanıtlansın.

**M-02 — Kristal Nöbeti günlük görev olmamalı**
- **Önem:** Yüksek
- **Beklenen:** Günlük görevler "hafif ve erişilebilir".
- **Gerçek:** `nobet.js:21-35`:
  - Sv46+;
  - **100.000 akçe ücret**;
  - 20 dakikada bir başlar, kayıt 5 dk önce açılır;
  - 15 dk sürer ve kayıtlıyken diğer savaşlar kilitli;
  - parti ve rahip dağılımı yapılır.
- **Etki:** Her gün 100.000 akçe ve ~20 dk zorunlu etkinlik. Görev, oyuncuyu ekonomik olarak cezalandıran bir çark hâline gelir.
- **Çözüm:** Günlükten çıkar; haftalık listeye "1 Kristal Nöbeti" ekle. İstenirse günlük listede "1 etkinliğe katıl (Nöbet/Baskın/Hisar)" gibi esnek bir görev olsun.

**M-03 — Hızlı Av görevi koşullu erişilebilir**
- **Önem:** Yüksek
- **Beklenen:** Görev her oyuncu için yapılabilir.
- **Gerçek:** `kesifops.js:69-78` → `havProbe` son açık aşamada **5/5 yoklama zaferi** ister, yoksa "güvenilir zafer sağlanamıyor". Etkin Keşif de Hızlı Av'ı kilitler (`modes.js:680`).
- **Etki:** İlerleme duvarındaki oyuncu (tam da görev ödülüne ihtiyacı olan oyuncu) görevi yapamaz; M-01 ile birlikte bonus kilitlenir.
- **Çözüm:** Görev metni "Hızlı Av ya da sefer aşamasında 1 savaş", ya da `hav-na` durumunda dönem muafiyeti.

**M-04 — Keşif görevi ve savaş kilidi**
- **Önem:** Orta
- **Beklenen:** Görevler birbirini engellemez.
- **Gerçek:** Etkin Keşif bütün savaş girişlerini kapatır (`kesif.js:21`, `modes.js:680`). En kısa keşif 15 dk.
- **Etki:** Oyuncu sırayı bilmezse 4–8 sa keşfe çıkıp günün savaş görevlerini kaçırabilir.
- **Çözüm:** Görev "15 dk keşif" olarak tanımlansın. Keşif başlatma ekranında "Günlük savaş görevlerin bitmedi" uyarısı gösterilsin.

**M-05 — 10 görevin süre yükü "hafif" değil**
- **Önem:** Orta
- **Beklenen:** Günlük rutin ~15–20 dk.
- **Gerçek:** Önerilen liste (5 savaş, 3 Örs, 5 sat, Boss, 2 Meydan, Maden, Keşif, Hızlı Av, 3 Balık, Nöbet) Nöbet dahil tahmini 35–45 dk; Keşif kilidi ve 5 dk Hızlı Av beklemesi süreyi uzatır. Kaba tahmin, ölçülmedi.
- **Etki:** Mobilde görev yorgunluğu; "ev işi" hissi.
- **Çözüm:** Toplu ödülü 7/10 eşiğine bağla. 3–4 görevi doğal oyunla kendiliğinden ilerleyen türden seç (savaş, satış, Maden).

**M-06 — Ödül enflasyonu ve XP bandı**
- **Önem:** Yüksek
- **Beklenen:** Sv65 XP bandı 40/36/32/28 gün ±1 korunur.
- **Gerçek:** Keşif `xpShare=0,03` 6 görevli düzende kalibre edildi (`kesif.js:13-16`). 4 yeni görev ödülü (özellikle enerji) daha çok savaş, dolayısıyla daha çok XP demek. Ücretsiz çark ve koleksiyon ödülleri de ekonomiye eklenir.
- **Etki:** Band ve Bronz %13 hedefi kayabilir; R29 güç eğrisi Usta Taşı akışından etkilenir.
- **Çözüm:**
  - Değişen etkin girdiyle XP/ekonomi defterinin hedefli yeniden ölçümü yapılmalı. Bu kör tekrar değil, etkilenen girdi.
  - Yeni görev ödüllerini XP/enerji dışı (taş, toz, şan, akçe) tutmak bandı korur.

**M-07 — Ücretsiz çark havuzu fazla cömert**
- **Önem:** Yüksek
- **Beklenen:** Ücretsiz hak "küçük günlük sevinç" olmalı, ekonomiyi kaydırmamalı.
- **Gerçek:** `content.js:210-217` havuzu: %30 Usta Bileği Taşı (Kervan'da 60 yakut), %15 Uğur Muskası (40 yakut), %6 20 yakut, %2 eşsiz.
  - Günlük beklenen değer ≈18+6+1,2 = **~25 yakut eşdeğeri/gün**, mevcut günlük görev yakutuna (10+15) eşit.
  - Yılda ≈7 bedava eşsiz.
  - Reklamla gelen hak `nt` (satılamaz) ama `k==='ad'` yoluna bağlı (`daily.js wheel.spin`).
- **Etki:** Kervan'ın Usta Taşı ve Muska satışları değersizleşir; eşsiz eşya kıtlığı ve pazar fiyatları bozulur.
- **Çözüm:** Ayrı bir `WHEEL_FREE` havuzu kur (ör. İnce Taş, toz, küçük akçe ağırlıklı; Usta Taşı ≤%5; yakut ve eşsiz yok veya ≤%0,5). Ödüller `nt` olsun. Sayaç `p.daily.freeSpin` olsun, reklamdan bağımsız.

**M-08 — Koleksiyon ödülü ve geriye dönük birleşim**
- **Önem:** Orta
- **Beklenen:** Tek seferlik, adil ödül.
- **Gerçek:** `collection.js:7-20` eski hesaplarda envanter ve eski kayıttan koleksiyonu kurar. Ödül eşikleri eklenince eski oyuncu ilk açılışta birden çok eşik ödülünü aynı anda alır. Pazardan alınan eşya da sayılır.
- **Etki:** Ani ödül patlaması; pazarda "koleksiyon için al, hemen sat" talebi ve düşük nadirlikte fiyat sıçraması.
- **Çözüm:** Eşik ödüllerini yalnız "talep et" düğmesiyle, birer birer ve günlük sınırsız ver. Eski hesaplar için bilinçli bir geriye dönük politika (hepsini ver ya da ilk eşikten başlat) kaydedilsin. Ödüller güç vermesin (doğru karar).

**M-09 — Bronz Premium yakutla sürekli tutulabilir**
- **Önem:** Bilgi
- **Beklenen:** Tasarım bilinçli olsun.
- **Gerçek:** Bronz 500 yakut/30 gün. Günlük + haftalık + aylık görev yakutu tek başına ≈45 yakut/gün (yaklaşık), yani F2P oyuncu Bronz'u sürekli tutabilir.
- **Etki:** XP bandının Bronz'la ölçülmesi doğru; ancak "Premium" algısı ve gerçek para kademelerinin değeri değerlendirilmeli.
- **Çözüm:** Bilinçli tasarım olarak kaydet; değişiklik önermiyorum.

**M-10 — Otomasyon ağırlığı ve karar derinliği**
- **Önem:** Orta (eğlence)
- **Beklenen:** Savaş anlamlı kararlar sunar.
- **Gerçek:**
  - İlk dört aşamada tek yetenek (FTUE kareleri 23–61); öğretici ilk savaşta OTO'yu öğretiyor.
  - Hızlı Av savaşı otomatik simüle ediyor; Keşif boşta XP/akçe veriyor; OTO her yerde.
- **Etki:** Oyuncu kısa sürede savaşı izlemeyi bırakır. Sıra tabanlı belirlenimci savaşın derinliği (8 uzmanlık, etkiler) oyuncuya ulaşmaz.
- **Çözüm (mekanik değişikliği değil, sunum ve öğretim):**
  - 2. yeteneği daha erken göster (kilitli, "Sv3'te açılır").
  - Boss ve Meydan VS ekranında "önerilen yetenek sırası" ipucu göster.
  - Elle oynanan boss zaferine OTO'dan farklı kozmetik ödül/başarım ver (güç vermez).

**M-11 — Kervan'da yakutla alınan ürünler ve fiyat tutarlılığı**
- **Önem:** Düşük
- **Beklenen:** Aynı ürün aynı değerde.
- **Gerçek:**
  - Meydan Bileti Kervan'da 20 yakut = +5 hak, Meydan Marketi'nde 150 şan = +2 hak.
  - Usta Bileği Taşı Kervan 60 yakut, Meydan 400 şan, çark %30.
- **Etki:** Ücretsiz çark eklenince Usta Taşı'nın üç kaynağı arasında değer çöküşü (M-07).
- **Çözüm:** M-07 ile birlikte değerlendir.

### 3.3 Kullanıcı deneyimi ve FTUE

**U-01 — İlk etkileşime kadar uzun süre**
- **Önem:** Orta
- **Beklenen:** İlk savaş ≤30 sn'de.
- **Gerçek:** FTUE koşusu:
  - Oyuna gir → ≈30 sn sinematik (14 kare);
  - Yashka 4 diyalog;
  - ilk savaş ≈47 sn.
  - "Geç" var ama küçük ve sağ üstte.
- **Etki:** Mobil oyuncu ilk dakikada kopabilir.
- **Çözüm:** Sinematiği 12–15 sn'ye indir ya da ilk kez "dokun: hızlandır" göster. Yashka diyaloğunu 2 satıra indir.

**U-02 — Öğretici tam canda iksir içirtiyor**
- **Önem:** Orta
- **Beklenen:** Öğretim anlamlı bir durumda yapılır.
- **Gerçek:** FTUE kare 31: Sv2, 632/632 can → "Bu turda sağdaki iksiri dene".
- **Etki:** Oyuncu kaynak israfını öğrenir; öğretim inandırıcı değil.
- **Çözüm:** İksir adımını ilk "can < %60" anına bağla.

**U-03 — Öğretici balonu çerçeveyle çakışıyor**
- **Önem:** Orta
- **Beklenen:** Öğretici balonu HUD'u örtmez.
- **Gerçek:** FTUE kareleri 22–61: balon oyuncu çerçevesinin hemen altında, sol üst; oyuncu adı ve Sv yazısıyla iç içe ("BAŞARIM" rozeti de aynı bölgede).
- **Etki:** Okunabilirlik ve profesyonel his.
- **Çözüm:** Balonu savaş alanının orta üstüne ya da ilgili düğmeye oklu konuma taşı.

**U-04 — Küçük yazı yoğunluğu**
- **Önem:** Yüksek
- **Beklenen:** Kapsam içi metin ≥11 px (880×406).
- **Gerçek:** Yaklaşık ölçüm (kutu yüksekliği/1,25):

  | Ekran | 11 px altı metin | En küçük |
  |---|---|---|
  | Hub | 24/40 (%60) | ≈7,5 px |
  | Kristal Nöbeti | %66 | ≈8,8 px |
  | Kapı/Bölgeler | %20 | ≈8,8 px |
  | İksir | %21 | – |
  | Posta | %19 | – |
  | Örs | %12 | – |
  | Premium | %11 | – |

  Çanta, Karakter, Görevler, Çark ve Takvim temiz.
- **Etki:** Telefonda (880×406 mantıksal, dpr 2,66) okunması zor.
- **Çözüm:** Resmî 11 px ölçümü bu ekranlarda tekrarlansın. Hub bina etiketleri ve rozetler büyütülsün; Nöbet açıklama metni ikiye bölünsün.

**U-05 — Geliştirici ve yer tutucu metinler oyuncuya görünüyor**
- **Önem:** Yüksek (profesyonel his)
- **Beklenen:** Son üründe yer tutucu metin yok.
- **Gerçek:**
  - Pazar, Posta, Sohbet, Klan, Karaborsa, Taş Yemini, Otağ, Sıralama ve Meydan'da "Yerel kip: … yapay oyuncular" bandı.
  - Duyurular: "Örnek duyuru: bakım notu — Bu iki yazı yalnızca örnektir" (`js/api.js:161`).
  - Kervan ve Premium'da "Yapıt derlemesi…" bandı; Gümüş/Platin ve 6 yakut paketi "Yakında".
- **Etki:** Oyun yarım ve deneme hissi verir; MMORPG iddiasıyla çelişir.
- **Çözüm:** Bilgilendirme bir kez, Ayarlar > Hesap'ta ya da ilk girişte gösterilsin. Örnek duyurular gerçek "Sürüm notları" ile değiştirilsin. "Yakında" kartları ya gizlensin ya da tek bir "Mağaza yakında" kartında toplansın.

**U-06 — Klansız oyuncuda klan binaları aynı ekrana gidiyor**
- **Önem:** Orta
- **Beklenen:** Her bina kendi işlevini ya da "klan gerekli" açıklamasını gösterir.
- **Gerçek:** Klan bölgesindeki 8 bina (Salon, Hazine, Dükkân, Hisar, Av, Görev, Sancak, Karargâh) klansız oyuncuda aynı "Klan Kur" ekranını açıyor (zip `03_…/e_bina2_k_*`). Klan kurulunca sekmeler çalışıyor (`04_klan_ici`).
- **Etki:** Oyuncu binaların farkını keşfedemez; harita yanıltıcı.
- **Çözüm:** Her binada başlık ve görsel binanın kendisi olsun, altta "Bu tesis klan üyelerine açık" + Klan Kur/Katıl.

**U-07 — Bildirim kuyruğu ekranları kaplıyor**
- **Önem:** Orta
- **Beklenen:** Seviye ve başarım bildirimleri savaş HUD'unu örtmez.
- **Gerçek:** Hızlı çok seviye atlamada (Keşif ödülü, dev araçları) "SEVİYE nn · Yeni güç kazandın" kartları sonraki pencerelerde, savaş ve VS ekranlarında da sürüyor ("BAŞARIM" rozeti oyuncu çerçevesini örtüyor). Görüntüler: `03_…/e_boss_*`, `k_boss_*`.
- **Etki:** Ardışık 10+ bildirim akışı; önemli bilgi gizleniyor.
- **Çözüm:** Çoklu seviye atlamayı tek kartta birleştir ("Sv 12 → 18, +6 nitelik puanı"); savaş sırasında bildirim yalnız savaş sonunda gösterilsin.

**U-08 — Boss VS ganimet satırında çakışma**
- **Önem:** Düşük–Orta
- **Beklenen:** Ganimet önizlemesi düzenli.
- **Gerçek:** `03_…/e_boss_vs`, `k_boss_vs`: "Olası ganimet" satırında bir öğe başka bir öğenin üstüne taşmış ("Topuz…" etiketi bulanık bindirme).
- **Etki:** Profesyonellik.
- **Çözüm:** Satıra taşma durumunda kaydırma ya da "+n" sayacı.

**U-09 — Yetenek ağacı yoğun**
- **Önem:** Düşük
- **Beklenen:** Okunur bir ağaç.
- **Gerçek:** `hotbar` (Yetenek) ekranında 3 ağaç × çok düğüm, küçük rakamlar. Ölçümde 11 px altı yok ama görsel yoğunluk yüksek.
- **Etki:** Yeni oyuncu ağacı anlamaz.
- **Çözüm:** "Önerilen yol" düğmesi (var: Otomatik düzen) öne çıkarılsın; düğüm ayrıntısı dokununca açılsın.

**U-10 — Ses yüksekliği tutarsızlığı ve kırpılma riski**
- **Önem:** Yüksek
- **Beklenen:** Ses yüksekliği tutarlı, gerçek tepe ≤ −1 dBTP.
- **Gerçek:** FFmpeg ebur128:
  - `intro.ogg` −13,8 LUFS / −1,2 dBTP;
  - `kizil-goz.ogg` **−12,2 LUFS / +1,0 dBTP**;
  - V51 müzikleri (m01–m14) −15,8…−16,0 LUFS;
  - kısa müzikler (s01–s04) −14,2…−14,6;
  - ortam sesleri −26…−29 LUFS.
- **Etki:** Başkente (tema müziği) girişte 3–4 LU sıçrama; kizil-goz'da olası dijital kırpılma.
- **Çözüm:** Özgün kayıtlar değiştirilmeden oynatıcıda iz başına kazanç uygulansın (tema −3,8 dB, intro −2,2 dB). Gerçek tepe için sınırlayıcı ya da kazanç. **Dinleme testi yapılmadı**; insan kulağıyla doğrulanmalı.

**U-11 — Döngü süreleri kısa**
- **Önem:** Orta
- **Beklenen:** Uzun oturumda tekrar algısı düşük.
- **Gerçek:**
  - 14 V51 müziği her biri ≈130 sn.
  - Ortam döngüleri ≈32 sn (örn. `amb_elentha_gunduz`, `amb_maden`).
  - Hub'da aynı tema müziği (kizil-goz, 158 sn) tekrar ediyor.
- **Etki:** 10–20 dk oturumda belirgin tekrar; ortamda 32 sn dikişi duyulabilir.
- **Çözüm:**
  - Müzikler arasında 20–60 sn sessizlik ya da ortam ses aralığı bırakılsın; hub'da tema müziği yerine m01/m02 sırası kullanılsın (tema yalnız açılışta).
  - Ortam sesleri iki parçalı, rastgele katmanlı (çapraz geçişli) çalınsın.
  - Dikiş testi için `ses_denetim` mevcut; dinleme gerekli.

**U-12 — Görsel tutarlılık (genel)**
- **Önem:** Orta
- **Beklenen:** P35 kitine sadık, tutarlı pencereler.
- **Gerçek:**
  - Olumlu: başkent sahneleri, iç mekânlar (Han, Ahır, İksirci, Karaborsa, Taht), boyalı 2B karakter/yaratık çizimleri, zafer ve yenilgi plakaları **güçlü ve tutarlı**.
  - Zayıf:
    - pencerelerin çoğu aynı koyu lacivert, ağır altın çerçeveli kabuk; iç içerik küçük ve boş alanlı (Posta, Raporlar, Bildirimler, boş Klan);
    - Zindan kartlarında açıklama metni sahne görselinin üstünde düşük kontrastlı;
    - Kapı > Bölgeler haritasında aşama düğümleri küçük ve kalabalık.
- **Etki:** "Hepsi aynı pencere" hissi; içi boş ekranlar.
- **Çözüm:** Boş durumlar için illüstrasyonlu ve yönlendirici boş-durum tasarımı ("Henüz rapor yok — ilk Meydan savaşına git"). Zindan açıklamalarına yarı saydam koyu bant. Bölge haritasında aşama düğümü ≥44 px.

**U-13 — Savaşta ölçek ve okunabilirlik**
- **Önem:** Düşük
- **Beklenen:** Birimler dengeli ölçekte.
- **Gerçek:** FTUE'de oyuncu kahramanı ekran yüksekliğinin ~%75'i, ilk düşmanlar (bandikut) ~%30. HP çubukları düşmanın başının üstüne biniyor.
- **Etki:** İlk savaşlar "dev kahraman–küçük hayvan" görünüyor; HP okuması zayıf.
- **Çözüm:** Küçük yaratıklarda HP çubuğu birim üstünde sabit boşlukla; kahramanın ilk bölgede biraz küçültülmesi düşünülebilir. Mekanik değişmez.

**U-14 — Ansiklopedi ve koleksiyon sayıları**
- **Önem:** Düşük
- **Beklenen:** Tutarlı sayılar.
- **Gerçek:** Ansiklopedi başlığı "146 Yaratık · 1.247 Eşya", Başarımlar > Vahran Koleksiyonu "0/698 eşya".
- **Etki:** Oyuncu iki sayıyı karşılaştırınca karışır.
- **Çözüm:** Başlıkta "1.247 eşya çeşidi (698 koleksiyon eşyası)" gibi bir açıklama.

### 3.4 Stratejik: "Profesyonel MMORPG" hedefi

**S-01 — Ürün tanımı çelişkisi**
- **Önem:** Kritik (karar)
- **Durum:** `CLAUDE.md` bağlayıcı notu: "Korant Online bir mobil RPG'dir… yeni çok oyunculu altyapı veya kapsam genişletme yetkisi vermez." Kullanıcının bu görevdeki hedefi: "Profesyonel kalitede bir MMORPG".
- **Bugünkü gerçek:**
  - Yapıt tamamen yerel (`DD_LOCAL=true`, localStorage);
  - sosyal katman yapay oyuncularla dolduruluyor;
  - gerçek sunucu var ve güvenlik testleri geçiyor (`sunucu/`: auth, PG, eşzamanlılık), ama yönetici paneli, moderasyon, sunucu tarafı push bildirim ve ödeme "kapsam dışı / açık" (`sunucu/OKU.md`).
- **Gerçek MMORPG için asgari eksikler (her biri ayrı kullanıcı kararı):**
  1. canlı sunucu dağıtımı ve izleme;
  2. yönetici/GM paneli, sohbet moderasyonu ve şikâyet akışı;
  3. hesap kurtarma (e-posta), KVKK/GDPR, yaş politikası;
  4. gerçek oyuncu pazarı ve bot politikası (T-07);
  5. sunucu tarafı push bildirim;
  6. canlı içerik ve sezon takvimi (live-ops);
  7. anti-hile telemetrisi;
  8. ödeme ve mağaza.
- **Önerim:** Bu sürüm (V51) "çevrimiçi öğeli mobil RPG" olarak bitirilsin. MMORPG dönüşümü ayrı bir yol haritası olarak kararlaştırılsın.

**S-02 — Uzun vadeli oynanabilirlik**
- **Önem:** Yüksek
- **Durum:**
  - İçerik: 4 bölge × 25 aşama, Sv1–65, 7 ana boss.
  - Sv65 sonrası döngü: günlük boss, zindanlar (Avcı Seferi, Yeraltı Ocağı, Kül Kulesi, Gök Yarığı, Mühürlü Oda), Meydan, Kristal Nöbeti, Hisar, Dünya Baskını, Örs +artı.
  - Kalıcı ilerleme Sv65'te büyük ölçüde Örs ve eşsiz avına dönüyor.
- **Risk:** Aylık ölçekte yeni hedef üretimi ve sosyal bağlılık zayıf.
- **Öneriler (yeni kapsam; kullanıcı kararı):**
  1. sezonluk Meydan ve yeni bölüm/boss ritmi (3 ayda 1);
  2. Sv65 sonrası güç vermeyen "Ün" ilerlemesi (kozmetik, unvan);
  3. klan hedefleri ve haftalık klan sıralaması;
  4. Vahran Destanı'nın bölümler hâlinde yayımı.

**S-03 — Süreç: denetim ve kabul yükü**
- **Önem:** Orta
- **Durum:** P7→P8 (4 denetçi)→P8-T→DeepSeek→Grok→P9→P9-R→P9-D→P10 zinciri çok aşamalı. Yapıtın kaynakla eşleşmemesi (T-03) gibi temel kimlik sorunları bu zincirin başında tüm emeği geçersiz kılabiliyor.
- **Önerim:** P7'ye girmeden otomatik ve tek komutlu "aday kimliği kapısı" kurulsun:
  - temiz checkout;
  - paket tazeliği;
  - dosya sınırı;
  - Yapıt manifesti = kaynak özeti;
  - `kimlik.json`'da "değişik" yok.
  Bu kapı yeşil değilse hiçbir denetim başlatılmasın.

---

## 4. Kaldırılmış sistemler: kalıntı taraması (`adff46e`)

| Kalıntı | Kaynakta durum | Not |
|---|---|---|
| Çevrimdışı sandık (`ofc.claim`) | `shared/sandik.js`, `world.js:35,406` kayıtlı | CLEAN-01 geçerli; ödül veren yol canlı |
| İlk Alım Paketi (`starter`) | js 3, shared 4 dosyada | Yapıtta hub sol rayında "İLK ALIM" simgesi ve popup görünüyor |
| Çırak (`idle.`) | js 2, shared 3 dosyada; `idle.collect` ret | `PREMIUM[].idleHours` alanı kalıntı (`content.js` yorumunda belirtilmiş) |
| Yoldaş Beratı / kopya2 | js 3, shared 3 dosyada | Göç ve iade korunmalı |
| Eski Nöbet `farm.*` | js 1, shared 1 dosyada | Kristal Nöbeti ile karıştırılmamalı |
| `masteryOpen` | shared 1 dosyada | Uzmanlık (`paths.js`) korunmalı |
| `botChatter` | shared 1 dosyada | Çağrısı yok (CLEAN-08 doğru) |
| Reklam (`adSpin`, `reklam.js`) | js 1, shared 2 dosyada | Ücretsiz çark bu yolu kullanmamalı; modülün tamamen kaldırılması önerilir |

---

## 5. Şüpheler, engeller ve yapılamayanlar

- **Ses:** Dinleme yapılamadı. Ölçümler sayısal; dikiş, tını, miksaj ve dudak senkronu kulakla doğrulanmalı.
- **Performans:** Tek koşu, sıkıştırmasız yerel sunucu; resmî B4 değil. Gerçek barındırmada süre farklı olabilir.
- **Okunabilirlik:** Glif boyu tahmini; resmî 11 px ölçüm betiğinin yerine geçmez.
- **Yapıt ≠ kaynak:** Canlı kanıtların tamamı `35d0ead+` Yapıtından. Kaynak başı (`adff46e`) paketi bayat olduğu için doğrudan koşturulmadı.
- **SSIM ve 90/100 puanlama:** Referans görsellerle (2737/2739.jpg) ekran başına puan çıkarılmadı. Bu P8 görevidir; burada nitel görsel bulgular verildi.
- **Gerçek cihaz ve TR/EN:** Fiziksel cihaz kapsam dışı. EN dil turu yapılmadı (yalnız T-05 statik rapor).
- **Zafer Anıtı iç mekânı:** Betikle açılan iç mekân, sonraki ACT çağrılarında üstte kalıp yeni pencereleri örttü. Oyuncu yolunda yeniden üretilmedi; kusur olarak değil şüphe olarak kaydedildi. Kontrol edilmeli: iç mekân açıkken bildirimden ya da derin bağlantıdan pencere açılması.
- **Holdout ve R28:** Dokunulmadı.

---

## 6. Korunacak başarılı işler

- Belirlenimci savaş motoru ve **1024 kayıtlık replay uyumu** (GECTI). Sunucu otoritesi, kör tohum ve çift işlem korumaları (GECTI). PostgreSQL ile eşzamanlı günlük ödül testleri (GECTI).
- A01 ekonomi/XP/Örs/Hisar/Kristal kabul testleri ve P35 görev/dönem politikası testleri (GECTI).
- Görsel kimlik:
  - iki halkın başkent sahneleri, iç mekânlar;
  - boyalı 2B kahraman ve yaratık çizimleri (yeşil tenli Kragmir, kılıç+kalkan savaşçı);
  - zafer ve yenilgi plakaları, Kader Çarkı, Takvim, Kervan kartları.

  Kabul ölçütüne en yakın ekranlar: Çanta, Karakter, Görevler, Çark, Takvim, Han, Ahır, İksirci, Karaborsa, Taht/Otağ.
- Özgün açılış müziği ve tema korunmuş. V51 müzikleri ve kısa müzikler kendi içlerinde tutarlı (±0,2 LU).
- Keşif XP/akçe ayrımı, Hızlı Av jeton tavanı, Kül Öfkesi gibi son kararlar kaynakta doğru biçimde belgelenmiş.
- Sunucuda `dev.*` ve ödeme kapalı; giriş freni ve oturum güvenliği belgelenmiş.

---

## 7. Fable görevine önerilen ekler (öncelik sırasıyla)

1. **Aday kimliği kapısı:** T-01/T-02 düzelt → paket tazeliği ve dosya sınırı yeşil → Yapıtı temiz kaynaktan üret (T-03).
2. **Günlük görev uygulamasında M-01…M-06:**
   - erişim tablosu ve birim testleri (Sv1/12/30/46/65);
   - Kristal Nöbeti haftalık listeye;
   - Hızlı Av görevi esnek;
   - toplu ödül eşiği (öneri 7/10);
   - ödüllerin XP dışı tutulması;
   - XP bandı hedefli ölçümü.
3. **Ücretsiz çark:** ayrı havuz, `nt`, bağımsız sayaç (M-07). Reklam modülünü tamamen kaldır.
4. **Koleksiyon:** talep et düğmesi, geriye dönük politika kaydı (M-08).
5. **Sunum temizliği (U-05, T-08):** yer tutucu duyurular, tekrarlayan "yerel kip" bantları, "Yakında" kartları, "Artifact" kelimesi.
6. **Okunabilirlik (U-04)** ve **bildirim kuyruğu (U-07)**; öğretici iksir adımı ve balon konumu (U-02, U-03); FTUE süresi (U-01).
7. **Ses (U-10, U-11):** oynatıcı kazanç eşitlemesi, kizil-goz gerçek tepe, hub müziği ve ortam döngüsü.
8. **Klansız klan binaları (U-06)**, boş durum tasarımları (U-12), VS ganimet taşması (U-08).
9. **Performans (T-06):** karakter oluşturmaya kadar yüklenen paketlerin küçültülmesi, resmî B4.
10. **Kullanıcı kararı gereken konular:** S-01 (MMORPG kapsamı), T-07 (sunucuda bot/yapay pazar), S-02 (uzun vadeli içerik).
