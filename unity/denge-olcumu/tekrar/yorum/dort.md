## PvP: takım savaşı (4'e 4)

**Eski 4'e 4 tablosu hatalıydı, kaldırıldı.** Sekiz karakterden yalnız birini hesap yapan oyuncu, öbür yedisini basit kural oynatıyordu; o karakterin takımı savaşların %65'ini kazanıyordu, yani sonuç sınıftan çok oyuncuyu ölçüyordu. Takımlarda iki, üç, hatta dört Şifacı da çıkabiliyordu. Yeni ölçüm <<bin_(D.SAY)>> savaş:

- **Oyuncu:** sekiz karakteri de aynı akıllı oyuncu oynatır. Her hamlede kullanabildiği her yeteneği her hedefte, savaşın bir kopyasında altışar kez dener ve en iyisini seçer. Canı, ölümü, anıtı, kilidi, kalkanı ve kışkırtmayı tartar. Aynı takımlarla oyunun basit oyuncusuna karşı %98–99, oyunun hesaplı oyuncusuna karşı %73–74 kazandı.
- **Takım:** en çok bir Şifacı. İki düzen var: her sınıftan bir karakter (oyunun kurduğu takım) ve serbest takım (yarısında Şifacı var).
- **Adil karşılaştırma:** her eşleşme taraflar değişerek iki kez oynandı. İlk tarafın payı %50.
- **Gizli çarpan kapalı:** aşağıdaki sayılar, oyunun takım savaşında uyguladığı gizli sınıf çarpanı yokmuş gibi ölçüldü. Oyunda bu çarpan hâlâ açık; bugünkü hâl "Gizli takım çarpanı" başlığında yan yana duruyor.
- **Kipler:** Anıt Savaşı ve Sancak Savaşı. İkisi çok farklı sonuç veriyor, o yüzden ayrı yazıldı.

### Kim güçlü?

{{DORTGENEL}}

> Gizli çarpan kapalı, serbest takımlar. Sayı: takımında o uzmanlıktan rakibinden fazla olan taraf ne kadar kazandı; %50 ortalama. Toplamlarda ±2–3, tek donanımda ±3–5 puan.

{{DORTSEVIYE}}

> Gizli çarpan kapalı, iki donanım birlikte. ±4–6 puan.

- **Alazcı fazla güçlü:** Anıt <<D.g('anit','alaz')>>, Sancak <<D.g('banner','alaz')>>. İki kipte de birinci.
- **Ağu Ustası fazla zayıf:** Anıt <<D.g('anit','agu')>>, Sancak <<D.g('banner','agu')>>. İki kipte de sonuncu.
- **Öbür altı uzmanlık <<D.arasi()>> arasında.** Çarpan açıkken aynı altısı <<D.arasi(True)>> arasındaydı.

### Takımda Şifacı olmalı mı?

{{DORTSIFACI}}

- **Sancak'ta evet:** şifacılı takım <<D.sfa('banner')>> kazanıyor. Eşsiz +9'da fark küçülüyor (<<D.sfa('banner','ust')>>).
- **Anıt'ta şifacısız takım önde:** şifacılı takım <<D.sfa('anit')>> kazanıyor. Şifacı anıta verilen hasarın yalnız <<D.ist('anit','otaci','anit')>>'ini veriyor; anıt ortalama 9 rauntta yıkılıyor.
- **Anıt sonucu oyun tarzına bağlı.** Takımlar anıta koşmak yerine önce rakibi öldürmeye oynarsa şifacılı takım <<D.duysif('m6')>> kazanıyor.
- **Sancak'ta Sv 56'dan sonra Büyübozan daha iyi seçim** (Otacı'ya karşı Sv 65'te <<D.ik('banner','bozan','otaci',None,65)>>). Resurrection ile savaş başına ortalama <<D.dirilt(56)>> arkadaşını diriltiyor.
- **Şifacının yetenek seçimi çok önemli.** Oyunun otomatik seçimi iyileştirmeyi zayıf bırakıyor: Sv 26'da 180, Sv 46'da 240 can iyileştiren yeteneği kuşanıyor. Puanı Şifa ağacına verip Toplu Şifa ve Tam Şifa kuşanınca aynı takım çok daha sık kazandı (çarpansız denemede @KITDENE@).

### Aynı sınıfın iki uzmanlığı

{{DORTIKILI}}

> Gizli çarpan kapalı, her sınıftan bir karakter. Biri takımında ilkini, öbürü ikincisini oynatınca ilkinin payı. Toplamlarda ±2–3, seviyelerde ±5 puan.

- **Savaşçı dengeye en yakın:** Anıt'ta Sur önde (<<D.ik('anit','sur','yaran')>>), Sancak'ta eşitler (<<D.ik('banner','sur','yaran')>>).
- **Haydutta Nişancı önde:** Ağu, Anıt'ta <<D.ik('anit','agu','nisanci')>>, Sancak'ta <<D.ik('banner','agu','nisanci')>> kazanıyor. Tek istisna Anıt Sv 26 (<<D.ik('anit','agu','nisanci',None,26)>>).
- **Büyücüde Alazcı önde:** Anıt'ta <<D.ik('anit','alaz','boran')>>, Sancak'ta <<D.ik('banner','alaz','boran')>>.

### En iyi ve en kötü takımlar

{{DORTTAKIM}}

> Gizli çarpan kapalı, her sınıftan bir karakter, 16 olası takım. ±4–6 puan.

### Gizli takım çarpanı

**Neden var?** Oyunun kodundaki nota göre 30 Kasım–1 Aralık 2026'da kondu. Amaç, aynı sınıfın iki uzmanlığını birbirine karşı %45–55'e getirmekti. O günkü ölçümde Alazcı güçlü, Boran zayıf kaldığı için biri kısıldı, öbürü şişirildi; Sur–Yaran ve Ağu–Nişancı için de aynısı yapıldı. Sonra yetenekler ve eşyalar değişti, çarpanlar değişmedi.

**Nasıl çalışıyor?** Sancak ve Anıt başlarken her karakterin canı, saldırısı ve büyüsü çarpılıyor. Örneğin Anıt'ta Sv 45'te Boran 1,23, Alazcı 0,82, Sur 1,13. Otacı ile Büyübozan'ın çarpanı yok. Sancak'ta Sur'a eşyasına göre ikinci bir çarpan daha var.

{{DORTCARPAN}}

{{DORTCARPIKI}}

> Aynı 16.000 savaş, aynı takımlar ve tohumlar; bir çarpan açık (oyunun bugünkü hâli), bir kapalı.

- **Anıt'ta Boran'ı birinci yapan çarpan:** açıkken <<D.c('anit','boran')>>, kapalıyken <<D.g('anit','boran')>>.
- **Sancak'ta Sur'u birinci, Zırh Yaran'ı zayıf yapan da o:** Sur <<D.c('banner','sur')>> → <<D.g('banner','sur')>>, Zırh Yaran <<D.c('banner','yaran')>> → <<D.g('banner','yaran')>>.
- **Çarpan Ağu'yu biraz ayakta tutuyordu:** kapanınca Sancak'ta <<D.c('banner','agu')>>'ten <<D.g('banner','agu')>>'ye iniyor.
- **Çarpanı kaldırmak dengeyi biraz iyileştiriyor.** Uzmanlıkların %50'den ortalama uzaklığı Anıt'ta <<D.uzak('anit',True)>> puandan <<D.uzak('anit')>>'a, Sancak'ta <<D.uzak('banner',True)>>'dan <<D.uzak('banner')>>'e iniyor. Geriye düzeltilecek iki uzmanlık kalıyor: Alazcı ve Ağu.

### Sınıf sınıf

**Anıt'ta ne yapıyorlar?**

<!--boyama-->
{{DORTDOKANIT}}

**Sancak'ta ne yapıyorlar?**

<!--boyama-->
{{DORTDOKSANCAK}}

> Yanık, zehir ve kanama hasarı bu paylara katılmadı. Sancak üç nokta sürdüğü için bir karakter birden çok kez ölebilir.

@SINIF@

### Kullanılan yetenekler

Burada yazmayan uzmanlık ve seviyelerde oyunun otomatik seçimi kullanıldı. Aşağıdakiler otomatik seçimle karşılıklı denenip daha iyi ya da ona eşit çıktığı için alındı.

<!--boyama-->
{{DORTKIT}}

### Ne kadar güvenilir?

{{DORTTARZ}}

> Gizli çarpan kapalı. Oyun tarzı ve yetenek seçimi değişince sonuç ne kadar oynuyor? Sütun başına 600–1.000 savaş, ±5–8 puan (şifacı satırında ±10'a kadar).

@GUVEN@
- Çarpan açıkken, hamleleri birkaç tur ileri hesaplayan daha ağır bir oyuncu da denendi; bundan iyi oynamadı (120 savaşta %42).
- Gerçek oyuncular konuşarak ortak hedef seçer; bu ölçülemez.
