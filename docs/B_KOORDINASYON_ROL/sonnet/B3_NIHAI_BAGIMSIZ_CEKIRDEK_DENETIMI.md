# KORANT ONLINE V51 · B3 bağımsız çekirdek denetimi

**Öneri: REJECT.** Altı özgün ekranın en kötü zorunlu bağlamı V4.2’deki 90/100 eşiğinin altında. Çanta eylem adları taşıyor, portre Örs sayaçları kesiliyor ve bazı zafer ekranlarında kullanılabilir dokunma hedefi 44 px altına iniyor. Nihai kabul GPT 6.2’ye aittir.

| P35 | Ekran | Yerleşim /35 | Sahne /20 | Malzeme /20 | Tipografi /15 | Halk /10 | En kötü /100 | Öneri |
|---|---|---:|---:|---:|---:|---:|---:|---|
| 009 | Elentha Çanta | 25 | 15 | 12 | 7 | 10 | 69 | REJECT |
| 010 | Kragmir Çanta | 25 | 15 | 12 | 7 | 10 | 69 | REJECT |
| 019 | Elentha Büyük Örs | 20 | 10 | 12 | 10 | 10 | 62 | REJECT |
| 020 | Kragmir Büyük Örs | 20 | 10 | 12 | 10 | 10 | 62 | REJECT |
| 089 | Elentha Savaş Sonucu | 25 | 15 | 12 | 13 | 10 | 75 | REJECT |
| 090 | Kragmir Savaş Sonucu | 30 | 15 | 12 | 13 | 10 | 80 | REJECT |

Aday `3092e1cbd12829c1bcfb8f3c4077fbc9c635b2ea`, devir `25da3a33c1b6d2a02043a99a5cc525d34cd2c2b5`, Neon `bc7ed849da75c11cd44b7c2ebd238917b8d7a57b`, Codex `7a9b13a3ff81725f439935faf9e9c883f209a013`, GPT delta `918a80d`. V4.2 protokolü ve ortak rubrik, Integration `42547f4b4a53c59fa896ad1279d9b020995ad5a1`. Eski 96 akışın tarihsel sonucu 71 PASS / 25 FAIL. Bu denetim yalnız kalan bağlamları çalıştırdı.

Chromium 156.0.8078.79, Playwright 1.65.2, Node 24.22.3. DPR 1, dokunma emülasyonu, iki halk ve TR/EN. Adayın ayrı detached çalışma ağacındaki kaynaklar salt okunur çalıştı. Oyunun paketleyicisi ayrı geçici kopyada yayın kümesini üretti. Bu derlemenin [487 girdilik manifesti](b3_nihai_kanit/PUBLICATION.sha256) ve [paketleyici çıktısı](b3_nihai_kanit/build.json) saklandı. Neon manifesti 991 yol içerir. Ortak 486 yolun 485’i eşleşti. Fark, yerel dışa aktarım yüzünden ayrı hash alan oyun paketi ve onu gösteren `index.html` kaydıdır. Ses, görseller, stil paketleri ve açılış paketi ortak yollarda birebir eşleşti. [Yayın farkı](b3_nihai_kanit/publication-diff.json)

## Ekran incelemesi

60/60 görsel bağlam kapandı. Çanta, Büyük Örs, gerçek zafer, gerçek yenilgi ve Çanta ile canlı başarım için 12’şer kare değerlendirildi. Puan her bağlamda 35/20/20/15/10 ortak cetvelinden hesaplandı. Ekran satırı en düşük zorunlu görünümden geliyor. Halkların mavi-altın ve bordo-bakır ayrımı, armaları ve sonuç CTA kimlikleri görüldü. Hesaba göre düşen eşya, gerçek ödeme, seviye ve ganimet farkları sanat sapması olarak puanlanmadı. Portrait görüntüler levhada yatay okumak için 90° çevrildi. Ham ekranlar cihaz yönündedir. [Bağlam puanları ve ham kare yolları](b3_nihai_kanit/gorsel-matris.csv)

- **P35-009 Elentha ve P35-010 Kragmir Çanta.** Referansta eşya dizisi önce, seçili eşya ve işlemleri sağda. Canlıda ters akış ve ayrı filtre satırı özellikle dar ekranda ızgarayı aşağı itiyor (yerleşim −10). Başkent kadrajı pencere tarafından örtülüyor (sahne −5). İnce dikdörtgen kabuk, geniş işlem şeritleri ve düz yuva yüzleri referanstaki işlenmiş metal köşe ve yuva malzemesini taşımıyor (malzeme −8). Solda bitişik eylem etiketleri ve dar karşılaştırma metni özellikle EN’de ciddi okunurluk kaybı (−8). Canlı bildirim ayrı karelerde doğrulandı. [Elentha Çanta](b3_nihai_kanit/boards/P35-009_canta.jpg) · [Kragmir Çanta](b3_nihai_kanit/boards/P35-010_canta.jpg) · [Elentha bildirim](b3_nihai_kanit/boards/P35-009_notice.jpg) · [Kragmir bildirim](b3_nihai_kanit/boards/P35-010_notice.jpg)
- **P35-019 Elentha ve P35-020 Kragmir Büyük Örs.** Örs, önizleme geçişi, malzemeler ve ücret ayrı görsel odaklar olarak referansta okunuyor. Canlıda geçiş ve malzeme kartları aynı sıkışık alanda, maliyet kuralları küçük. Yerleşimde −10, portrait başlık sayaç kırpılmasına ek −5. Referansta başkent dış görünümü içinden ocak sahnesine odaklanılır, canlıda büyük ve karanlık iç mekân çerçevesi sağa yığılır (sahne −10). Kabuk ve kart kenarlarının malzeme farkı −8, küçük koşul ve ücret satırları −5. TR ölçümlerde ürün başlığı mevcut kodun “Örs” etiketiyle görünür. [Elentha Örs](b3_nihai_kanit/boards/P35-019_ors.jpg) · [Kragmir Örs](b3_nihai_kanit/boards/P35-020_ors.jpg)
- **P35-089 Elentha ve P35-090 Kragmir Savaş Sonucu.** Üç ödül kartı, gerçek sonuç ve şehir/Devam/Döküm işlevleri okunur. Eylemler referanstaki alt bordürden panel içine alınmış, başlık ile ödüller arası ritim daralmış (yerleşim −5). Büyük altın zafer arması ve çevre ışığının odağı küçük arma ile düz iç panelde zayıflıyor (sahne −5). İnce kare bordür ile kartların süsleme farkı −8. İkincil açıklamaların ölçeği ve espası −2. Sonuç eylemleri Elentha 412×915 TR’de ekran kenarından 9,30 px, 880×406 EN’de 2,17 px taşıyor. Etkin hedef sırasıyla 34,70 ve 41,83 px, yerleşimde ek −5 ve 44 px kapısında doğrudan ret. Yenilgide doğru gri arma, sıfır ödül/teselli ve güçlenme yönlendirmesi ayrı değerlendirildi. [Elentha zafer](b3_nihai_kanit/boards/P35-089_win.jpg) · [Elentha yenilgi](b3_nihai_kanit/boards/P35-089_loss.jpg) · [Kragmir zafer](b3_nihai_kanit/boards/P35-090_win.jpg) · [Kragmir yenilgi](b3_nihai_kanit/boards/P35-090_loss.jpg)

## Teknik kabul

| Kontrol | Bağımsız bulgu ve ham dayanak |
|---|---|
| Çanta ve Büyük Örs DOM | 12/12 bağlamda her iki ekranın kimliği ve DOM’u ölçüldü. Görünür, etkin eylemlerin hiçbirinin tam sınır kutusu 44×44 altına düşmedi. `667×375 EN` iki halkta `Equipped` sekmesinin başlangıçta ~4,56 CSS px’i görünür. Sekme yatay kayan şeritte. Çanta `Forge at the Anvil` aralığı tüm EN ölçülerinde, `Örs’te bas` ve `Pazara koy` aralıkları `667×375 TR`’de taşma/kırpılma veriyor. Örs portre kaynak sayaçlarında dört metin aralığı kesiliyor. Ölçülen Çanta/Örs metinlerinde Türkçe sızıntısı bulunmadı. [12 DOM kaydı](b3_nihai_kanit/dom/) |
| 412×915 eksen ve negatif kontrol | `body` matrisi `matrix(0,1,-1,0,412,0)`. `#game` bu dönüşü miras alıyor. CSS overflow-x ekranın dikey, overflow-y yatay eksenine uygulanır. Mantıksal border kenarları dönüşle eşlenip padding sınırı kullanıldı. İç test öğesi 4/4 tarayıcı hit-test olumlu. Yalnız border kutusuna düşen dış öğe 4/4 border hesabında görünür, padding hesabında ve tarayıcı hit-testinde gizli. Geçici test öğeleri ölçüm bitince kaldırıldı. [Ölçüm kodu](b3_nihai_kanit/tools/geometry.cjs) |
| Çanta bağlı/bağsız ve kaydırma | 12/12 bağımsız DOM’da bağlı 4, bağsız 5 eylem, Pazar yalnız bağsız. `ivbody` `overflow-y:auto`, içerik 373–459 px, görünen alan 87–108 px. 667×375 iki halk TR/EN ham CDP ölçümlerinde bağlı ve bağsız panel son satıra ulaşır, geri kayar. Kabul maddesi eylem etiketlerindeki görsel taşmayı da içerdiği için Çanta önerisi REJECT. [Neon ham arşiv](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/bc7ed849da75c11cd44b7c2ebd238917b8d7a57b/docs/B_KOORDINASYON_ROL/neon/b3_dalga1_kanit/v5_devir_delta/neon_devir_29_ham_kanit.tar.gz) |
| Canlı başarım | 11 yeni Neon bağlam ve Codex tekrar pilotundaki Sancak 667×375 TR. Ham `live-geometry` kesişim 0 ve engellenen eylem karesi 0. Sancak devrinde 86 canlı kare ve 430 kesişim kontrolü doğrulandı. Diğer Çanta karelerindeki `Feats 3` ile eşzamanlı seviye bildirimi görsel olarak ayrı incelendi. [Codex devir satırı](b3_nihai_kanit/inherited-contexts.json) |
| Açılış | 29/29 Neon ölçümünde `/audio/intro.ogg` için önce `kLoad` sonra aynı `playerId` ile `kPlay`. [Kimlik çiftleri](b3_nihai_kanit/intro-player-ids.json) |
| Terminal savaş | Gerçek Sancak 880×406 TR zaferinde `lastStage=1-1`, `battle=null`, altın 500→637, XP 0→46, Sv.1→2, yeni eşya `j:belt:0`. Sancak/Kragmir Lv.1 boss yenilgi fikstüründe `lastStage=1-25`, `battle=null`, savaş sayacı +1, zafer sayacı sabit, 500→500 altın ve XP/eşya artışı yok. Ödül varsayımları canlı kayıt üzerinden doğrulandı. Dökümde aynı zaferde 20 tur, 3 dalga ve 8 öldürme, Kragmir 667×375 TR yenilgide 7 tur ve 3 gerçek Hançer Darbesi kaydı var. [Yeni ham savaş kayıtları](b3_nihai_kanit/live/) · [Ödül ve hedef özeti](b3_nihai_kanit/terminal-summary.json) |
| Referans kimliği | Altı dosya JPEG ve 1536×864. SHA-256 devir manifestiyle 6/6 aynı. Eski CSV her biri için ayrı `.png` yolu ve farklı SHA-256 tutuyor. İncelenen altı commit ağacındaki 1.868 benzersiz JPG/PNG/WebP blob’unda eski altı hash için 0 eşleşme var. Eski PNG baytları olmadan JPG’nin piksel eşdeğerliği veya dönüştürme zinciri doğrulanamaz. Görsel karşılaştırma devirdeki özgün JPG’lerle yapıldı. [Altı eşlemenin tam hash’leri](b3_nihai_kanit/reference-hashes.json) |

## Yedi devralınan bağlam

Üç Codex arşivi ve yayın manifesti sabit commit’ten çekilip SHA-256 ile doğrulandı. `notice/sancak/667×375/tr` için kabul kanıtı ilk başarısız ölçümden sonra gelen `retry-pilot-checkpoint.tar.gz` içindeki 86 karelik ham ölçümdür. 7/7 seçili satırın `inputSha` ve alt savları kaydedildi. `a739719..3092e1c` oyun farkı `RE_AFFIX` ve altı WebP’den oluşur. Türkçe kaynak dilinde `tr()` bu regex’e girmeden döner. Altı WebP’nin paketli modül, kaynak JS/CSS/HTML veya ağ envanterinde çağrısı bulunmadı. Yedi bağlamda kayıtlı paket dışı isteklerin hash’leri Neon yayın manifestiyle eşleşti. [Arşiv doğrulaması](b3_nihai_kanit/codex-archives-check.txt) · [Girdi, istek ve kanıt kimlikleri](b3_nihai_kanit/inherited-contexts.json)

| Bağlam | Sonuç |
|---|---|
| Sancak Notice 667×375 TR | Devredilebilir. Gerçek zafer sonrası bildirim ve Çanta birlikte, 430 karşılaştırmada kesişim 0. |
| Sancak Çanta 667×375 TR | Devredilebilir. Bağlı ve bağsız işlemler ile gerçek aşağı/geri kaydırma. Güncel etiket kırpılması teknik geometriye ayrıca işlendi. |
| Sancak Zafer 667×375 TR | Devredilebilir. Gerçek `1-1` kazanımı, Döküm, geri dönüş ve kayıtlı `1-2` Devam. |
| Sancak Query 667×375 TR | Devredilebilir. `p35=0` açılışı ve Çanta aç/kapa durumu. |
| Ocak Query 667×375 TR | Devredilebilir. `p35=0` açılışı ve Çanta aç/kapa durumu. |
| Sancak Örs 667×375 EN | Güncel delta PASS. `Gold` görünür, önizleme açık, altın 5.051.500→5.031.020, işlenen eşya +7→+6. |
| Ocak Örs 667×375 EN | Güncel delta PASS. `18.432 Gold` görünür, önizleme açık, altın 5.051.500→5.033.068, işlenen eşya +7→+8. Örs deneme sayacı 1 arttı. |

## Ses hükmü

Neon özetindeki Win/Loss sonrası sessizlik savı gözlendi. Erken durdurmayı şehir veya sonraki savaş geçişine göre yeniden çıkardım. Neon’un 11/11 Notice kaydında `bt.victory` açıkken şehre geçildi, sonra ezgi pasif. 9/9 Win/Loss kaydında nihai çıkışta ezgi pasif. Devir özetinin istisna saydığı iki 667×375 EN yenilgide ilk `result=false` **Savaş Dökümü** geçişi, sahne hâlâ `amb.battle`. Kragmir’de ses 26.966 ms’de bitti, şehir 28.884 ms’de. Elentha’da ses 28.702 ms’de bitti, şehir 30.925 ms’de. Erken durdurma hükmü önceki bağımsız zafer probu ve bu teslimdeki doğrudan şehir dokunuşundan gelir. [Ham olayların çıkarımı](b3_nihai_kanit/raw-audio-adjudication.json) · [Devir zafer probu](b3_devir_kanit/ses_probu/)

Bağımsız yenilgi fikstürü yalnız `stages["1-24"]=1` atadı. `1-25` kilidi açıldı, Lv.1 karakter ve motorun doğal savaş sonucu korundu. `exit0` koşusunda şehir tıklaması 60.014 ms’de güvenilir (`isTrusted=true`) ve `bt.defeat` hâlâ aktifti. Sonraki pasif örnek 61.161 ms’de Kragmir başkentindeydi. İlk aktiften ilk pasife örnek farkı 3.692 ms. Çıkışsız kontrolde sonuç açık, ilk aktif 51.610 ms, son aktif 55.742 ms, ilk pasif 56.000 ms. Örnekleme aralığı yük altında düzensiz olduğundan bu süreler aralık sınırlarıdır. `ui-ses.js:150` şehir geçişinde 0,35 sn fade çağırır. Tamponu oyunun yükleyicisiyle önceden hazırladığım karşılaştırmada `AudioBufferSourceNode` 9,500 sn ses başlattı. Gerçek şehir dokunuşundan sonra ses bağlamında 0,400 sn sonrasına `stop` yazıldı. `ended` başlangıçtan 1,787 sn sonra kaydedildi. Çıkışsız kontrolde `stop` yok ve `ended` başlangıçtan 9,586 sn sonra geldi. Bu karşılaştırma ezginin doğal bitişten önce kesilip söndürüldüğünü doğruluyor. Kragmir 667×375 TR hedefli tekrarda da güvenilir şehir dokunuşu sırasında ezgi aktif ve `stop` planı 0,400 sn ileri. `ended` tampon başlangıcından 2,155 sn sonra kaydedildi. [Tampon zamanları](b3_nihai_kanit/audio-file/) [Yenilgi ses kanıtı](b3_nihai_kanit/audio-final/)

## Kusurlar ve kapanış

| Öncelik | Kapsam | Gözlem ve kök neden |
|---|---|---|
| P1 | P35-009 / P35-010 | İngilizce eylem yazıları sıkışık hücrelere taşıyor; 667’de TR etiketleri de daralıyor. `p35-kit.css` üç sütunlu dar düzeni ve küçük etiket alanı, `p33-kabul.css` düğme min boyutu ile birlikte 44 px kutuyu korurken metne yeterli yer açmıyor. 667 EN’de yatay filtre şeridi son sekmeye ilk karede sadece 4,56 px bırakıyor. |
| P1 | P35-019 / P35-020 | Portrait Örs üst sayaçları kısmen görünür veya gizli. `p26-duzelt.css` `.wres` alanını `min-width:0; overflow:hidden` ile daraltıyor, kaynak rozetleri tek satırda kalıyor. İşlenecek parçanın altın maliyeti ana panelde ayrı ölçüldü. |
| P1 | P35-089 | Zaferde ganimet ve seviye atlama satırları eylem grubunu görünümün dışına itiyor. `p25-d.css` dikey birikimli akışın ve modal dış üst boşluğunun yanında `p35-kit.css` sonuç eklerini sınırsız bırakıyor. Gözlenen hedefler ekranla kesişimde 44 px altında. |
| P2 | P35-009/010/019/020/089/090 | Referans kabuk, sahne odağı ve metin oranları bakımından rubrik farkları ekran bazında yukarıda sayıldı. |
| Denetim aracı | Yenilgi / Çanta / portre | Kilitli aşama fikstürü, yanlış paket dışa aktarım yolu, `lang` eksikliği, döndürülmüş eksen ve border/padding farkı denetim kopyalarında ele alındı. Başarısız tanılama kayıtları ham teslimde tutuldu. `result-music-after-exit` savı ilk Ocak TR koşusunda fade tamamlanmadan örnek aldı. Sonuç karesi ve terminal kayıt bu koşudan, ses durdurma hükmü olay tabanlı probdan gelir. |

Ham teslim [kanıt dizininde](b3_nihai_kanit/) ve [SHA-256 manifestinde](SHA256SUMS). Neon ve Codex arşivlerini depoda sabit commit yollarına bağladım. Yeni ham kayıtlar ve çalıştırılan araç kopyaları denetim dalında.

### Yeniden üretim

Adayı `3092e1c` detached çalışma ağacına al. Paketleyiciye yazılabilir dış kopyayı ver ve `yayin.mjs kopya` ile yerel yayın dizinini oluştur. Playwright modül yolunu `NODE_PATH`, Chromium konumunu `CHROMIUM`, salt okunur adayın `oyun-son` konumunu `B3_SOURCE` olarak ayarla. `tools` altındaki örnek çağrılar:

```sh
node vis.cjs /tmp/b3public /tmp/b3-vis sancak 667 375 en
node ses-timeline.cjs /tmp/b3public /tmp/b3-ses loss ocak 667 375 0 en
node ses-timeline.cjs /tmp/b3public /tmp/b3-ses loss ocak 667 375 -1 en
B3_FILE_CHECK=1 node ses.cjs /tmp/b3public /tmp/b3-ses-dosya loss ocak 667 375 0 en
B3_FILE_CHECK=1 node ses.cjs /tmp/b3public /tmp/b3-ses-dosya loss ocak 667 375 -1 en
```

`delta/son-hedefli.mjs` aday çalışma ağacı, yayın dizini, yerel HTTP origin, çıktı dizini ve tekil bağlam regex’i alır. Örneğin `^anvil/ocak/667x375/en$`. Ham savaş başlangıcı, kayıtlı sonuç ve dokunma adımları `measurement.json` içinde.
