> **16.12.2026** — Bu belgede ana oyun için geçen dosya sayısı kısıtları kaldırıldı. Önceki sayımlar tarihsel kayıttır. Yalnız özel Yapıt çıktısında platform koşullarını uygula. [Güncel karar](GUNCEL_REFERANS.md)

# KORANT ONLINE V51 — NİHAİ B2 TEKNİK KARARLARI VE ÇALIŞMA SIRASI

**Karar sürümü:** REV02 — 5 Aralık 2026  
**İnceleme tabanı:** `e05d5f891051b61c790e49f707eb5157e567ff86`  
**Depo:** https://github.com/fatihkurnzz/korant-online-v51-team-b

Dot, Astra, Opus ve Antigravity bağımsız teknik danışmanlıklarını tamamladı. Bu karar dört görüşün birleştirilmiş sonucudur; Opus'un son yedi iyileştirme önerisi de işlenmiştir.

V5-FABLE protokolü yürürlüktedir. **Tek yetkili geliştirici ve uygulama sorumlusu Fable'dır.** Diğer ajanların görüşleri danışmanlıktır; yeni görev veya onay yetkisi oluşturmaz. Bu belge kontrollü geliştirme yetkisidir, deneysel adayların veya B2'nin nihai kabulü değildir. Çalışma dalının güncel başını ve bu kararın dayandığı commit ile farklarını doğrula. Daha sonra yapılmış başarılı işleri koru; tamamlanmış işleri tekrarlama.

## 0. ÖNCELİK — B3 ÇALIŞMALARINI KESME

Bu mesajı karar kaydına işle; **B2'ye hemen dönme. Önce mevcut B3 çalışmalarını tamamla.**

- İki halkta altı çekirdek ekranı (Çanta, Büyük Örs, Savaş Sonucu) canlı oyunda doğrula.
- Ardından 108/108 ekranın tamamını mevcut P35 kabul yöntemiyle puanla; her ekran en az 85/100, hedef 90/100 ve üzeri.
- P35 referanslarına mümkün olduğunca birebir benzerliği, mevcut oyun mekaniklerini, isimleri, hikâyeyi, karakterleri ve açılış müziğini koru.
- Kritik görsel ve işlevsel kusurları gider; grafik, ses, animasyon ve efekt bütünlüğünü doğrula. Tam ekran statik mockup'ı canlı oyun kanıtı sayma.
- Gerçek oyun ekran görüntülerini, ekran bazında puan ve gerekçeleri, teknik kanıtları ve dondurulmuş B3 teslim SHA'sını bildir.

B3 tamamlanınca yeniden ara onay beklemeden aşağıdaki izinli B2 geliştirmelerine geç. H1 altyapısını B3'ü aksatmadan, kaynak ve bağlam bölünmesine yol açmadan paralel hazırlayabiliyorsan hazırla; aksi durumda B3 sonrasındaki ilk teknik öncelik H1 altyapısıdır. B2 motor değişikliklerinin etkilediği B3 ekranları sonrasında hedefli regresyonla yeniden doğrulanacaktır. B3 kapanışı, son birleşik adayın görsel regresyonunu ortadan kaldırmaz.

## 1. Ö1 — SON KARŞILIK SİMETRİSİ

**Karar:** Mevcut A+B aday diff'i olduğu gibi birleştirilmez. Opus'un önerdiği tek öldürücü olay alternatifini **Fable** kontrollü aday olarak geliştirir.

Üç ayrı asimetri değerlendirilmelidir:

- **A:** Çoklu vuruşun kalan vuruşlarının taraflara göre farklı muhasebesi.
- **B:** Periyodik hasarın uygulanma ve işleme zamanlamasında taraf farkı.
- **C:** İlk oynayanın öldürücü vuruşunda kritik yanık ve silah efektinin çalışabilmesi, karşılık verende çalışmaması.

Öncelikli mekanik aday:

- İki taraf için de öldürücü olaydan sonra aynı eylemin kalan vuruşlarını kes.
- Son karşılığı tetikleyen vuruşu yan etkiler açısından öldürücü olay say. Kritik yanık, silah efekti, can/mana emme ve diğer tetikleyicilerin mevcut kuralla tutarlılığını denetle.
- B için kapanış sınırı simetrik olmalı: öldürücü olaydan sonra son karşılık kıyasına iki taraf için de periyodik hasar eklenmemeli; son karşılıkta bekleyen DOT işlenmemeli ve sayılmamalı. İzinli karşılık eylemini ortadan kaldırma. Eşlenmiş sabit olay izlerinde aynı başlangıç durumu, aynı DOT uygulama düzeni ve eşit raunt sınırı altında iki tarafın sayılan tikleri ve aşırı hasar değerleri taraflar yer değiştirince simetrik olmalı. Farklı yetenekler veya farklı uygulama zamanları olan doğal savaşlarda yapay eşit tik zorlaması yapma.
- Gerçekleşmemiş gelecekteki DOT'u sanal olarak işletme. Bekleyen hasarla yeni ölüm koşulu, ölü birime yapay vuruş olayı, animasyonsuz sessiz ölüm veya yeni ürün kuralı üretme. `[A65-V43]` mevcut eşit raunt/aşırı hasar kuralını koru.

A, B ve C etkilerini ayrı sabit olay izleriyle doğrula. A/C için tek öldürücü olay yaklaşımını öncelikli değerlendir; B'nin olay sınırını açıkça belgeleyip ayrı ölç. Ardından birleşik adayı ölç. Fable ve Opus alternatiflerini açık geliştirici girdileriyle karşılaştır; yalnız en iyi denge skoruna göre mekanik seçme. Mevcut A+B teşhisi ilk hamle en yüksek skorunu 55,1'den 53,3'e indirmiş, fakat 17 sert ve 3 uzmanlık ihlali açmıştır. Bu sonuç üretim kabulü değildir.

**Sürüm ve kapsam:** Motor değişikliği v93 ve solo PvP/son karşılık kapsamıyla sınırlanmalıdır. Eski motor sürümleri için 1.024 replay birebir korunacaktır. İstemci ve sunucu aynı motor sürümü/olay sözleşmesini kullanacaktır.

**Zorunlu mekanik ve olay testleri:**

- Tek vuruş, çoklu vuruş, tam öldürücü vuruş ve rastgele hedefli vuruş yolu.
- Kalkanın son vuruşu kısmen veya tamamen emmesi; aşırı hasar hesabı.
- Beraberlik, son hamlede eklenen DOT, yanık/zehir/kanama, kritik yanık, silah efekti ve diğer öldürücü yan etkiler.
- 45 aktör hamlesi sınırında (`turnCap`) son karşılık.
- Evcil hayvan hamlesiyle son karşılığın tetiklenmesi; mevcut kapsam ve kurallar korunarak.
- Tarafları ters çevrilmiş eşli savaşlar; sabit olay dizileriyle muhasebe simetrisi.
- **Oto karar kopyası (`fork`) ile gerçek savaşın aynı son karşılık muhasebesini kullanması.** K13 değerleme ve `worth()` tutarlılığını doğrula; K12 türü oto karar savrulmaları geri gelmemeli.
- `combat.js`, savaş olayları, ölüm/sonuç akışı, animasyon, VFX, SFX ve katkı muhasebesi regresyonu.

Mekanik doğruluğu kanıtladıktan sonra tabloyu yeniden kalibre et; PvE ve grup savaşlarının değişmediğini test et. Önerilen alternatifin sıfır yan etkisi henüz ispatlanmış değildir.

## 2. Ö2 — RAHİP KİT SEÇİCİSİ

**Karar:** Otacı ve Bozan'ın kit seçimi kusurunun düzeltilmesine kontrollü ürün geliştirme izni vardır. Dondurulmuş resmî koşucu hemen değiştirilmez.

Mevcut doğrusal şifa büyüklüğü puanını tek başına çözüm kabul etme. Aşağıdaki yaklaşımları deneysel olarak değerlendir:

- Şifa ailelerinde gereksiz tekrarların önlenmesi; yasal şifa kademelerinin etkin solo değeri.
- Kullanılabilir mana, bekleme süresi, eylem maliyeti ve senaryoda gerçekleşebilecek etkin şifa/taşan şifa.
- Açık ve yasal saldırı yeteneklerinin korunması; işlevsiz yuvaların engellenmesi.
- Otacı ve Bozan'ın farklı rol kimliklerinin ve savaşı bitirebilen yetkin, yasal kitlerin korunması.

**Savaş içi oto eylem seçimine (`smart`) dokunma.** Eksik can, savaş öncesi kit değerlendirmesinde yalnızca sabitlenmiş temsilî senaryonun girdisi olarak kullanılabilir; mevcut anlık savaş durumuymuş gibi kit seçimine karıştırılmaz. Ayrı bir oto karar kusuru bulunursa kanıtla ve ayrı kayıt aç; mevcut izin kendiliğinden o katmana genişlemez.

Opus'un önerdiği şifa ailesi tavanları, asgari saldırı sayıları ve işlevsiz şifa sınırları deneysel adaylardır; kanıt olmadan kesin ürün kuralına dönüştürme. Solo şifa katsayılarına ilk aşamada dokunma. Ancak kit kusuru giderildikten sonra ayrı şifa mekanizması kusuru kanıtlanırsa hedefli çözümü ayrıca değerlendir. PvE ve grup şifası korunur.

**Tek kaynak ve sürümleme:** Ürün botu ile deneysel ölçüm koşucusu için `shared/` altında sürümlü, tek kaynaklı, deterministik kit seçme işlevi kur. `bots.js botDuelBuild` ve deneysel `meydan_kalibre.mjs` aynı girdide aynı yasal kiti üretmeli. Eski v1 davranışını ve dondurulmuş koşucuyu koru; v2 seçicisini ayrı ürün ve ölçüm adaylarında karşılaştır. Yeni seçicinin etkisini önce aynı motor ve tabloyla ayır, sonra gerekli kalibrasyonu ölç. Diğer altı uzmanlıkta 54 seviye × 3 profil kit özetlerini karşılaştır; kapsam dışı değişiklikler gerekçelendirilmeden birleştirilmez.

**Replay ve sunucu otoritesi:** `world.js botFromId` gibi botu kimliğinden yeniden kuran yolları incele. Replay/sunucu doğrulaması tam kurulu bot birimini güvenilir biçimde saklamıyorsa kit seçici sürümünü kayıt ve otorite sözleşmesine bağla. Eski kayıtlar v1 ile yeniden kurulmalı; yeni v2 kayıtlarının sürümü açıkça saklanmalı. Motor v93 kapısının tek başına bot kit değişikliğini koruduğunu varsayma. Yeniden kurulum ve 1.024 replay eşitliğini ayrı doğrula.

Ö1, Ö2 ve birleşik etkilerini ayrı ölç; ardından etkilenen tablo satırlarını yeniden kalibre et. Eski/yeni ölçümleri ayrı manifest ve kanıt dizinlerinde sakla. Yeni koşucu resmî tanım olarak kendiliğinden yürürlüğe girmez: gerekirse eski/yeni karşılaştırmasını, SHA kimliklerini, semantik farkı, kapsam etkisini ve bağımsız doğrulama planını ayrı karar kaydında sun. Yetkili kullanıcı kararı olmadan resmî tanımı değiştirme; bu karar beklenirken diğer izinli işler devam eder.

## 3. Ö3 — R29 SEÇİM KARARSIZLIĞI

**Karar:** Döngü ortalaması veya karma strateji resmî kabul için reddedilmiştir. Mevcut sekizinci adım seçim kuralı, mevcut resmî NT ve NI-2(a) korunur. NI-2(a)'nın en az 10 ayrı seçim tohumu şartı aynen geçerlidir; mevcut NT=10 resmî yapılandırmasını sonuçlara göre kendiliğinden değiştirme.

- Kaydedilmiş matrislerde seçim vektörlerini ilk tekrar veya sabit noktaya kadar izle. Başlangıç geçişini, tekrar eden tam profil vektörünü, döngü uzunluğunu ve resmî sekizinci adımın konumunu kaydet. Sekiz adımda yakınsamamayı tek başına döngünün veya saf denge yokluğunun ispatı sayma.
- Seçime dayanıklı kalibrasyona izin vardır: döngü üyeleri, yakın puanlı yasal profiller, uygulanabilir kurulumlar ve tekrarlanan aşırı eşleşmeler için en kötü durum/zarf kontrolü yap. Kullanılacak küme ve marjı geliştirici ölçümünden önce kayda al; sonuçtan sonra uygun hücreleri seçme.
- Ö1 ve Ö2 tamamlanınca seçim kararlılığını yeniden ölç. NT artırımı yalnız teşhis amacıyla değerlendirilebilir; NT=50'nin etkisi ölçülmemiştir. Resmî skorun yerini döngü ortalaması almayacak, sert ihlaller ortalamayla gizlenmeyecek.
- Kalibrasyonu mevcut tablodan başlat; önce mekanik doğruluk, sonra gerekli uzmanlık/kurulum tablosu kalibrasyonu. Geçmiş başarısız deneyleri tekrarlama. `cap=0,2`, `ww=0`, eşit yasal bütçe, 45 aktör hamlesi ve zayıf kurulumları yapay güçlendirmeme değişmez.

**Etkin girdi eşitliği ve kanıt devralma:** `artimli.py` veya kullanılan parmak izi altyapısına motor sürümü, kit seçici sürümü ve deterministik kit özeti dahil olmak üzere tüm etkin girdi kimliklerini ekle. Motor/kit değişiminde önceki kanıtın devralınmasına yalnız eski parmak izi eşleştiği için izin verme. Aynı tohum ve eşdeğer girdilerle eski/yeni maç kayıtlarının bayt bayt eşitliğini doğrulayarak devralınabilir kapsamı belirle. Eşitlik ispatlanamayan hücreleri yeniden ölç. Bu geliştirme optimizasyonu, son birleşik adayın zorunlu tam kabul koşularını azaltmaz.

## 4. SV65 KÖZ EKONOMİSİ

**Karar:** Resmî oran 1,10616; kabul bandı 1,15–1,30. Mevcut fikstür ve varsayımlarda 1,14525 koşullu üst sınırdır, bütün yasal mekanik çözümler için imkânsızlık ispatı değildir. Yaklaşık 1,216 üreten tekdüze +7/+5 teşhisi eşit ekonomik bütçeyi ve yasal tavanları sağlamadığı için resmî kabulde reddedilir.

H1=0,30, mevcut resmî fikstür, eşit yasal bütçe, eşya tavanları, kaynak miktarları ve Örs kuralları korunacak. Ödeme eğrisini yeniden tarama.

Aynı oyuncu, aynı savaş rastlantısı ve diğer yuvalar sabitken tek yasal yuva değişimiyle nedensel teşhisi tamamla:

`Stat → gerçekleşen savaş olayı → D/H/A/M/C → ham katkı → bileşen tavanları → toplam destek tavanı → ödeme`

Özellikle H/A/M/C ayrı tavanları ve `sup=0,15`, sabit taban ödemenin oranı sıkıştırması, silah/zırh/takı yükseltmelerinin gerçekleşen katkısı, stat aktarımı ve katkı muhasebesini ölç. Yasal maliyet farklarını, eşlenmiş olayları ve tavan öncesi/sonrası katkıyı raporla. Bunlar kök neden adaylarıdır; ölçmeden kesin neden ilan etme. Tek yuva teşhisi resmî fikstürün yerine geçmez.

**Artı tavanı kusuru:** `item.equip` ve `itemStats` doğrulama eksikliğini ayrı incele. Yasal eşyaları, eski kayıtları ve oyuncu varlıklarını koru. Öncelikle yeni yasa dışı kuşanımı güvenli biçimde reddetme yolunu değerlendir. `itemStats` kırpması gerekiyorsa eski kayıtların yeniden kurulumuna etki etmeyecek sürüm kapısı ve göç sözleşmesi kullan; eski kayıtların statlarını sessizce değiştirme. Bu değişiklikle 1.024 replay eşitliğini ayrıca doğrula. Canlı eski/aykırı eşya verisi için kayıp yaratacak otomatik silme veya düşürme yapma; gerekiyorsa ayrı karar kaydı sun.

Gerçek mekanik veya muhasebe kusuru kanıtlanırsa düzelt; Sv30/50/65 eşya avantajı, uzmanlık adaleti, H1 ve ekonomi defterini yeniden doğrula. Kurallar içinde çözüm bulunamazsa kapı açık kalır. Yasa dışı eşya, yalnız Sv65'e özel ödeme katsayısı veya eşik gevşetmesi kullanılmaz.

## 5. H1 BAĞIMSIZ DOĞRULAMA ALTYAPISI — ÖNCELİKLİ TESLİM

Mevcut altyapı gerçek bağımsız kabul için yeterli değildir. Nihai holdout **BLOCKED** kalır. H1 altyapısını savaş dengelemesinden bağımsız, açık geliştirici girdileriyle prova edebilirsin. B3 önceliğini bozma.

### Zorunlu düzeltmeler

1. SHA-256 taahhüdü ile gerçekten çalıştırılan girdiyi zorunlu bağla. Doğrulanan baytları doğrudan ayrıştır ve kullan veya önceden dondurulmuş türetmeyi doğrula. Taahhüt dosyasının hash'inin eşleşmesi tek başına CLI tohumlarının doğru olduğunu kanıtlamaz. Dosya/girdi uyuşmazlığı veya belirsizlikte kabul koşusu başlamamalı.
2. Geliştirici, açık prova ve bağımsız kabul kiplerini ayır. Açık prova gerçek kabul kanıtı sayılamaz. Belirsiz taahhüt, eksik zorunlu alan veya çakışma kabul kipinde fail-closed olmalıdır.
3. H1 bağımsız kabulünde 16 blok × 8 uzmanlık × 4 kademe × 2 halk = 1.024 benzersiz yörünge zorunludur. Beklenen tüm bileşik kimlikleri, blok tohumlarının benzersizliğini ve kapsamı doğrula. Eksik, tekrarlı veya beklenmeyen kayıt/dizin kabul edilmez.
4. Snapshot başına savaş sayısını resmî ölçüm tanımından doğrula. 8/64 belirsizliğini sonuç görülmeden gerekçesiyle çöz ve dondur; kabul kipinde farklı değerleri reddet. Resmî kayıtta kesin değer yoksa belgele ve yetkili ölçüm kararı için sun; kendiliğinden yeni kabul tanımı oluşturma. Snapshot savaş sayısı, blok başına 64 yörüngeden ayrı parametredir.
5. Her yörüngenin beklenen 18 baskın günü, takvimi, savaş sayısı, kimlikleri ve tohum eşleşmesi hem üretimde hem bağımsız analizde doğrulanmalı.
6. R28, R29, H1 ve Köz örneklemlerinin birbirleriyle ve kullanılmış geliştirici girdileriyle çakışmasını engelle. Yoğun aralık uyarıları, belirsiz muhafaza veya bilinmeyen çakışmalar kabul kipinde sessizce geçilmemeli.
7. Aday commit, temiz çalışma ağacı, motor/koşucu/analiz sürümü, bağımlılık kilidi, takvim, fikstür ve etkin girdi SHA'ları manifestte bağlanmalı. Ekonomi ve baskın manifestlerinin farklı aday veya etkin girdilerden gelmesi reddedilmeli.
8. Kesintiden güvenli devam: checkpoint koşu kimliği, env (`OFF`, `N`, `SEED_INDEX` dahil ilgili alanlar), komut, tohum, snapshot ve ham hash eşleşmesi. Yarım ve başka koşudan kalan çıktıların karışmasını engelle. Atomik yazma, tamamlanmış/yarım kayıt ayrımı ve temiz yeniden çalışma kullan; eski stderr'in yeni denemeye sessiz eklenmesini önle. Kesintili ve kesintisiz bilimsel çıktı eşitliğini doğrula; süre/işletim logları gibi değişken metaveriyi ayrı tut.
9. Ham kanıtlardan bağımsız yeniden hesaplama yap. Ham hash, manifest kimliği, tohum formülü, sabit noktalı ödeme, beklenen kapsama ve yasal bütçeye ilişkin kontrolleri yeniden doğrula. Eksik, tekrarlı, fazladan veya değiştirilmiş kayıtları reddet.
10. H1 güven aralığını mevcut `b2_h1_gates.py` analiz yöntemine uygun olarak 16 blok ortalamasından, 15 serbestlik dereceli Student-t %95 güven aralığıyla hesapla. Tekil savaşları bağımsız gözlem sayma. Aralığın tamamı [0,285; 0,315] içinde olmalı. Eski %50 hasar eşiği eşlenmiş tarihsel rapor olarak korunur; yeni ödeme buna bağlanmaz.
11. Koşunun bitmesi, altyapının teknik olarak başarılı çalışması ve kabul kapısının geçilmesini ayrı durumlar olarak kaydet. RC=0 tek başına kabul değildir. H1 kişisel katkı kapısı, eşit bütçeli eşya/uzmanlık ve uzun dönem ekonomi kapılarının yerine geçmez.
12. Bağımsız ortam geliştirme ortamından ayrılmalı; dondurulmuş kaynak salt okunur, koşu çıktıları ayrı ve kontrollü olmalı. Gizli girdiler, komut satırları ve ham manifestlerin gizli bölümleri geliştirme ortamına veya GitHub'a sızmamalı. Dışarı yalnız izinli özet ve taahhüt bilgisi çıkmalı.

### Zorunlu açık prova ve negatif testler

Önce küçük ölçekli açık prova ile hata ayıklayabilirsin. Ancak nihai altyapı hazırlığı için, yalnız açık geliştirici girdileriyle, dondurulmuş örnekleme parametreleri kullanılarak **tam 16×64=1.024 yörüngelik uçtan uca ekonomi → Köz → kapı analizi provası** gerekir. Bu bir bağımsız kabul koşusu değildir; mekanik denge hedeflerinin geçmesi altyapı provasının ön şartı değildir.

Kesinti/devam eşitliği ve aşağıdaki negatif testler zorunlu; her biri uygun hata/RET/INVALID üretmeli:

- Yanlış taahhüt-girdi bağı, yanlış aday veya koşucu, belirsiz taahhüt.
- Yanlış snapshot savaş sayısı, eksik savaş/yutulmuş istisna.
- Eksik, tekrarlı veya fazladan yörünge; eksik/yanlış baskın günü.
- Bozuk ham hash, değiştirilmiş özet veya ham-özet uyumsuzluğu.
- Çapraz commit checkpoint, farklı etkin girdi veya manifest.
- Girdi/tohum çakışması ve geliştirici/açık prova girdisinin kabul kipinde kullanılması.
- Açık prova çıktısının bağımsız kabul olarak sunulması; bilinen kabul ihlalinin reddedilmesi.

Teslimde bildir: koşucu ve aday SHA'ları; kesin girdi şeması; sabit örnekleme parametreleri ve gerekçesi; çalıştırma komutu (gizli değerler olmadan); açık 1.024 yörünge prova manifesti; negatif test sonuçları; ham kanıt/SHA-256 manifesti; bağımsız doğrulama için kalan engeller.

### Muhafaza ve taahhüt

Mevcut R28/R29 taahhüdünü silme: `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75`. Koşucu değişikliği eski hash'i matematiksel olarak geçersiz kılmaz; ancak eski kabulün yeni ölçüme otomatik taşınmasına da izin vermez. Özgün gizli girdi baytlarının, kapsamının ve hiç kullanılmamış olmasının bağımsız muhafız tarafından doğrulanması gerekir. Mevcut girdiyle kapsanmayan H1 veya değişen ölçüm kapsamı için yeni taahhüt gerekiyorsa ayrı yetkilendirilmiş muhafaza ortamında, yöntem/örnekleme önceden dondurularak ve sonuç görülmeden yönetilir. Aday ve koşucu dondurulmadan gizli girdiler açılmaz. Kullanılmış veya geliştirmeye açılmış holdout, ona göre ayarlanmış yeni aday için taze bağımsız kanıt sayılamaz.

Fable gizli tohum istemez, üretmez, geliştirme ortamına almaz. Herkese açık commitment değerinden gizli tohum türetme. Nihai bağımsız koşu ayrı ortamda yetkilendirilir; muhafaza ve girdi bağı doğrulanmadıkça **BLOCKED** kalır.

## 6. DEĞİŞMEZ KABUL ŞARTLARI

- R28 ve R29 ayrı 54×200, NI-2(a), 5.184 eşit bütçe fikstürü ve özgün eşikler (`R28_HEDEFLERI.json`, `R29_META_OLCUTU.json`).
- Fren tavanı 0,2; `ww=0`; 45 solo aktör hamlesi; eşit yasal ekonomik bütçe; zayıf kurulumları yapay güçlendirmeme.
- H1=0,30 Tav Közü/oyuncu/65 gün; blok bazlı %95 güven aralığının tamamı [0,285; 0,315].
- En yüksek/en düşük uzmanlık ortalaması en fazla 1,50; Sv30/50/65 Nadir +7/+5 oranlarının her %95 güven aralığı [1,15; 1,30] içinde.
- Geçerli katkıya pozitif taban, eşit puana eşit ödeme, içbükey azalan getiri, D/H/A/M/C, AFK/çift ödeme koruması, sabit noktalı iç birikim (`1 Köz=1.024.000`) ve eski kayıt uyumu.
- XP 40/36/32/28 ±1 gün; 65/180/365 gün kaynak–harcama–bakiye defteri; normal/premium ve düşük/orta/yüksek katılım, bot katkısı ve geliştirici hibesi olmadan. Ortak baraj açılmadan Normal oyuncunun 65 günde en az 1 tam Köz'e ulaşabildiği tekrarlanabilir rota; premium/grup ödülü varsayılmayacak. Meşru kaynaklar, Örs kuralları ve ayrı çıktı tanımları korunacak.
- 1.024 eski replay birebir eşit; gerçek PostgreSQL dahil tam standart regresyon, sıfır atlama, RC=0.
- PvE, Avcı Seferi, grup, boss ve savaş etkinlikleri; istemci/sunucu otoritesi; paket tazeliği; Rehber ve ürün metni tutarlılığı; en fazla 511 yayın dosyası.
- B0/B1 kapalıdır, yeniden açılmaz. A ekibine müdahale edilmez. P35 görsel sadakati ve B3 teknik/görsel eşikleri korunur.

Geliştirici güvenlik payları (örneğin ilk hamlede 54,0 hedefi) resmî kabul eşiklerinin yerine geçmez. Kabul eşiklerini ve ürün kurallarını gevşetme veya sıkılaştırma. V5-FABLE, güncel yetki ve faz yönetiminde eski V4.2 koordinasyon hükümlerinin yerine geçer; korunan teknik şartlar geçerlidir.

## 7. ÇALIŞMA VE TESLİM SIRASI

**Önce B3.** B3 tesliminden sonra (veya B3'ü aksatmayan H1 hazırlığı istisnasıyla):

1. H1 doğrulama altyapısı ve tam açık prova.
2. Sv65 kök neden teşhisi; yasal artı tavanı kusurunun ayrı güvenli değerlendirmesi.
3. Ö1 ayrı motor deneyleri (A/B/C), sürüm kapısı ve replay/fork/olay testleri.
4. Ö2 ayrı kit seçicisi deneyleri, ürün/ölçüm sürümleme ve bot yeniden kurulum/replay testleri.
5. Ö1+Ö2 birleşik aday ve etkiyle sınırlı yeniden kalibrasyon.
6. R29 seçime dayanıklı kalibrasyon; özgün ölçüm yöntemi korunarak.
7. Özgün geliştirici kabul koşuları; gerekli resmî ölçüm kararı varsa ayrı kayıt.
8. Birleşik aday, koşucu, fikstür, analiz ve örnekleme kimliklerini dondur.
9. Ayrı ortamda yetkili bağımsız doğrulama; şartlar sağlanmadıysa BLOCKED, erken kabul yok.
10. B2 değişikliklerinden etkilenen B3 ekranlarının hedefli regresyonu.
11. B4 performans ve optimizasyon.
12. B5 oynanabilir özel Yapıt ve uçtan uca doğrulama.
13. B6 nihai regresyon, nihai sabit SHA ve anahtar teslim.

Daha önce başarılı ve etkin girdisi kanıtlanmış biçimde değişmeyen kanıtları koru. Nihai birleşik kabul kapsamını azaltma. Sonuçları görüp eşik, örneklem, seçim kuralı veya kapsam değiştirme. İzinli işleri ara onay beklemeden sürdür; resmî ölçüm/ürün kuralı değişikliği gibi bu belgenin yetkilendirmediği durumlarda yalnız ilgili kapıyı açık tut, engeli gerekçesiyle bildir.

**Mevcut B3 çalışmalarını kesmeden devam et.**

## Dayanak kayıtlar

- `docs/B_KOORDINASYON/B2_KARAR_KAYDI.md`
- `docs/B_KOORDINASYON/kanit_fable/b2_k2/BULGULAR.md`
- `docs/B_KOORDINASYON/kanit_fable/b2_k2/aday_son_karsilik_simetri.diff`
- `docs/B_KOORDINASYON/kanit_fable/b2_koz_sv65/MALIYET_KARSILASTIRMA.md`
- `docs/B_KOORDINASYON/B2_KOZ_URUN_KARARI_H1.md`
- `docs/B_KOORDINASYON/B2_OLCUM_TANIMI_NI2.md`
- `docs/B_KOORDINASYON/PROTOKOL.md` (V5-FABLE)
- `tools/kabul/holdout_on_kontrol.py`, `test/pve/b2_h1_gates.py` ve ilgili H1 koşucuları.
- Dot, Astra, Opus ve Antigravity'nin `e05d5f8` danışmanlık raporları; Opus'un son 1–7 düzeltme görüşü.

Bu belge yeni test sonucu değildir; danışmanlık bulgularına dayanarak verilen uygulama yönüdür. Gizli tohum içermez. GitHub'a yazma veya haricî paylaşım bu belgenin hazırlanması sırasında yapılmamıştır.
