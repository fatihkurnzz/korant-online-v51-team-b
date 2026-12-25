# Korant · Silah atölyesi II

[36 saniyelik efekt videosu](Atolye.mp4) · [Önce ve sonra](Karsilastirma.jpg) · [Efektsiz modeller](Sade.jpg) · [23 ayrı görsel ve video](../efektler/README.md) · [Etkileşimli atölye kaynağı](Atolye.html) · [Blender](blend) · [GLB](models/items) · [Ön, yan ve tutuş görselleri](rehber)

16 yeni model var. İlk serinin kanca başlı çekici burada da kullanılıyor. Aynı gövdenin farklı elementleri ortak modele bağlanıyor. Pembe zehri temsil ediyor. Eşleştirmeler görsel ve tutuş önerisidir. Bu klasör eşya kurallarını, element hasarını veya yayındaki oyunu değiştirmez.

![İkinci serinin dört sıra hâlinde görünümü](Onizleme.jpg)

## Lugias · Tek el mızrağı

[Alevi izle · 6 sn](Lugias.mp4) · [Mızrağın tamamı](Lugias.jpg) · [Tek elle tutuş](LugiasTutus.jpg) · [Avuç merkezi](rehber/lugias_tutus.png) · [Yerel atölyede aç](http://127.0.0.1:8000/masters/silahlar_ii/Atolye.html#lugias)

[![Lugias’ın geriye kıvrılan kanatları, altın kakmaları ve alevli ucu](LugiasAlev.jpg)](Lugias.mp4)

Lugias’ı (`u:lugias`) sağ **veya** sol avuç yuvasına bağla. Tek tutuş noktası deri sargının merkezidir. Dip ucu avucun 23,8 cm altında, mızrak ucu 137,9 cm üstündedir. Modeli tekrar merkezleme. Tutuş görselindeki eldiven yalnızca ölçeği ve açıyı gösterir.

```js
import { yukle } from './js/atolye.js'
const lugias = await yukle('u:lugias', { elde: true, efekt: 'ates' })
elYuvasi.add(lugias.model)
// Animasyon döngüsünde saniye cinsinden zamanı ver.
lugias.tick(performance.now() / 1000)
```

GLB tek malzemeli gövdeyi içerir. `js/lugias.js` yükselen alevi, kıvılcımları ve metaldeki ışık değişimini üretir. `lugias.sec(null)` ile sade görünüme dön, `lugias.sec('ates')` ile alevi aç. `lugias.guc(0)` ile `lugias.guc(10)` arasında parlaklığı ayarla. Eşya çıkarıldığında `lugias.dispose()` çağır.

## Kabuk Yayı ve Kabuk Siper

[Çekişi izle · 6 sn](KabukYayi.mp4) · [Yayı büyüt](KabukYayi.jpg) · [İki modelin önceki ve yeni sürümleri](Kabuklar.jpg)

[![Kanatların arasındaki kehribar ışık oku](KabukYayi.jpg)](KabukYayi.mp4)

Kabuk Yayı’nda **Zehir** seçiliyken **Kiriş** sürgüsünü çek. Mor ışık dış kanatların damarlarından uçlara yürürken kızıl iç kanatlar ve yuvalardaki yakutlar parlar. Kehribar ok kirişle birlikte gerilir ve kiriş serbest kalınca söner. **Sade** görünümde yalnızca gövde ve kiriş hareket eder. **Güç** sürgüsü her iki görünümde de malzeme parlaklığını ayarlar.

Kabuk Siper’in yan plakaları ve orta pulları aynı dokuyu ve matlık değerini kullanır. Koyu oyma çizgileriyle dar kenar şeritleri kabartmaları ayırır.

## Donuk Diş

Atölye [5.884 üçgenli mobil GLB’yi](models/items/donuk_dis.glb) kullanır. [Mobil Blender dosyası](blend/donuk_dis_mobil.blend) bu sürümün düzenlenebilir kaynağıdır. [31.380 üçgenli özgün kaynak](blend/donuk_dis.blend) ve önceki yakın planlar korunuyor. İki modelin boyutları, el merkezi ve efekt yolları aynıdır.

[İşlemeleri aynı açıdan karşılaştır](DonukDisMobil.jpg)

[Buz efektini izle · 6 sn](DonukDis.mp4) · [Elde tutuş](DonukDisTutus.jpg) · [Önceki ve yeni model](DonukDegisim.jpg) · [Yakın plan](DonukDis.jpg)

[![Donuk Diş’in iki dalgalı ağzında ilerleyen buz sisi](DonukDis.jpg)](DonukDis.mp4)

Tek enine kabza iki ağzı birbirine bağlar. Altın kabartmalar kızıl gövdenin her iki yüzünde de bulunur. **Sade** görünümde kıvrımları yakından inceleyebilirsin. **Buz** seçildiğinde ışık dalgalı kenarları izler ve kırağı parçacıkları uca doğru parlayan sisin içinde geriye savrulur. Işık ve sis `js/donuk.js` içinde çalışır.

GLB’de avuç merkezi orijinde, kabza X ekseninde ve uç +Y yönündedir. `elde: true` seçeneği kabzayı elin yerel Z eksenine, ucu önkolun devamına (−Y) çevirir. Modeli tekrar merkezlemeden avuç yuvasına bağla. [Tutuş görselindeki eldiven](DonukDisTutus.jpg) yalnızca yönü ve ölçeği göstermek için kullanıldı.

```js
import { yukle } from './js/atolye.js'
const bicak = await yukle('u:donukdis', { elde: true, efekt: 'buz' })
elYuvasi.add(bicak.model)
// Animasyon döngüsünde her karede çağır.
bicak.tick(performance.now() / 1000)
```

## Eşleştirmeler

İlk 16 eşya toplu görseldeki sırayı izler. Lugias son sıradadır ve yukarıda ayrı olarak gösterilir. Her satırda oyun adından dokulu modele, kimliğin yanından düzenlenebilir dosyaya erişebilirsin.

| Oyun adı | Önerilen kimlik | Tür | Boy | Üçgen | Efekt seçenekleri | Referans |
|---|---|---|---:|---:|---|---|
| [Kabuk Yayı](models/items/kabuk_yayi.glb) | `u:kitinyayi` · [BLEND](blend/kabuk_yayi.blend) | Yay | 137,1 cm | 27332 | Zehir | İki mor dış kanat, iki kızıl iç kanat, altın damarlar ve yakutlar |
| [Boynuz Yay](models/items/boynuz_yay.glb) | `w:bow:6` · [BLEND](blend/boynuz_yay.blend) | Yay | 128,0 cm | 3144 | Zehir, Ateş, Elektrik | Kıvrık boynuz uçları ve sargılı gövde |
| [Kül Dilimi Kılıç](models/items/kul_dilimi.glb) | `u:kuldilimi` · [BLEND](blend/kul_dilimi.blend) | Tek el kılıcı | 73,5 cm | 2502 | Ateş | Pençeli balçak ve yukarı kıvrılan alevli ağız |
| [Kıymık Hançer](models/items/kiymik.glb) | `w:dagger:7` · [BLEND](blend/kiymik.blend) | Hançer | 59,5 cm | 2076 | Elektrik, Buz | Aynı kökten çıkan iki çelik tırnak |
| [Donuk Diş](models/items/donuk_dis.glb) | `u:donukdis` · [BLEND](blend/donuk_dis_mobil.blend) | Hançer | 67,5 cm | 5884 | Buz | Enine kabza, dalgalı kesici ağızlar ve kızıl yüzeyde altın kabartma |
| [Sancak Muhafızı](models/items/sancak.glb) | `w:shield:6:1` · [BLEND](blend/sancak.blend) | Kalkan | 90,0 cm | 4076 | Sade | Lacivert bordür, bordo zemin, altın çark ve hilal |
| [Kabuk Siper](models/items/kabuk_siper.glb) | `u:kitinsiper` · [BLEND](blend/kabuk_siper.blend) | Kalkan | 90,2 cm | 4888 | Sade | Orta pullar ve yan plakalar aynı koyu mat yüzeye sahip |
| [Beyler Siperi](models/items/beyler.glb) | `u:beylersiperi` · [BLEND](blend/beyler.blend) | Kalkan | 90,0 cm | 3416 | Sade | Mor alan ve açık altın boynuz arması |
| [Ocak Yaran Gürz](../silahlar/models/items/ocak_yaran.glb) | `w:mace2:7:1` · [BLEND](../silahlar/blend/ocak_yaran.blend) | İki elli gürz | 123,4 cm | 4100 | Elektrik, Ateş | İlk setteki kanca başlı çekicin aynı GLB dosyası |
| [Dev Örs Çekici](models/items/dev_ors.glb) | `u:devcekic` · [BLEND](blend/dev_ors.blend) | İki elli gürz | 123,4 cm | 3314 | Elektrik, Ateş | Ortadan dışa daralan koyu örs yüzleri ve mahmuzlar |
| [Dikenli Topuz](models/items/dikenli_topuz.glb) | `w:mace:0:2` · [BLEND](blend/dikenli_topuz.blend) | Tek el topuzu | 78,0 cm | 3082 | Ateş, Buz | Küresel çelik başlı tek el topuzu |
| [Kızıl Ocak Asası](models/items/kanatli_asa.glb) | `u:kanasa` · [BLEND](blend/kanatli_asa.blend) | Asa | 157,6 cm | 5274 | Ateş, Elektrik, Buz | Altın damarlı yarasa kanatları ve askıdaki küp |
| [Uzun Mızrak](models/items/uzun_mizrak.glb) | `w:spear:3` · [BLEND](blend/uzun_mizrak.blend) | Mızrak | 161,0 cm | 3390 | Zehir | Dar uç ve uzun sargılı sap. Buzlu görüntü yalnızca açı referansı |
| [Eğri Pala](models/items/egri_pala.glb) | `w:sword:2` · [BLEND](blend/egri_pala.blend) | Tek el kılıcı | 73,5 cm | 3554 | Zehir | Hafif eğimli tek ağızlı pala |
| [Karanlık Tırpan](models/items/karanlik_tirpan.glb) | `w:lance:3` · [BLEND](blend/karanlik_tirpan.blend) | Kargı | 187,2 cm | 4804 | Zehir | Uzun sapa dik bağlanmış içbükey ağız |
| [Çapulcu Dişi](models/items/capulcu.glb) | `u:capulcudisi` · [BLEND](blend/capulcu.blend) | Hançer | 59,5 cm | 2562 | Zehir | Geniş çentikli bıçak, kızıl deri ve diş biçimli uç |
| [Lugias](models/items/lugias.glb) | `u:lugias` · [BLEND](blend/lugias.blend) | Tek el mızrağı | 161,7 cm | 5712 | Ateş | Geriye kıvrılan çift kanat, altın kakmalar, işlemeli gövde ve tek deri kabza |

## İnceleme

Depo kökünde `python3 -m http.server 8000 --bind 127.0.0.1` çalıştırıp [atölyeyi aç](http://127.0.0.1:8000/masters/silahlar_ii/Atolye.html). Modelleri sürükleyebilir, ön ve arka yüzleri inceleyebilir, efekti değiştirebilir ve yay kirişini gerebilirsin. HTML, aynı depodaki Three.js modüllerini ve ilk serinin çekicini göreli yollardan okur. GitHub dosya görünümünde HTML kaynak olarak açılır.

Her eşya önizlemede ayrı ölçeklenir. Blender dosyalarında bir birim bir metre, ana el dünya merkezinde ve uç +Z yönünde. Her GLB tek mesh, tek malzeme ve gömülü 1024 × 1024 JPEG içerir. GLB'de +Y yukarı, kalkanın ön yüzü +Z yönündedir. `_genis`, `_kenar` ve `_tutus` PNG dosyaları her model için aynı ölçekte ve 1152 × 2048 çözünürlüktedir.

* **A** ana avuç merkezidir. Kalkanlarda bu nokta arka tutamaktadır. **B** yardımcı eldir. Dev Örs Çekici için 17,2 cm, Uzun Mızrak ve Karanlık Tırpan için 24,2 cm aşağıdadır. Lugias tek elle tutulur. Asa ikinci ele sabitlenmez.
* Boynuz Yay üç elementi paylaşır. İki yayda da kiriş ve kollar `Ger` şekil anahtarıyla birlikte hareket eder. Kiriş ortası aynı zamanda ok yatağıdır. Yerel GLB ekseninde tam çekişte +X yönünde 37 cm ilerler. Boş durumda Kabuk Yayı için x = 25 cm, Boynuz Yay için x = 17,60 cm, y = z = 0. Kabuk Yayı’nın ışık oku ve kanat parıltıları Three.js içinde `js/kanat.js` ile çizilir. Bunlar GLB’ye gömülü değildir. Mermi, hasar ve eşya gücü oyunun kontrolündedir.
* Kalkan, tek el topuzu ve yay için birebir tutuş şablonu verilmedi. Kalkanları 90,0–90,2 cm, tek el topuzunu 78 cm, yayları 128 ve 137,1 cm açıklıkla hazırladım. Gizli yüzler ve efektin örttüğü ayrıntılar yorumlandı.

## Three.js kullanımı

```js
import { yukle } from './js/atolye.js'
const silah = await yukle('u:kanasa', { elde: true, efekt: 'ates' })
elYuvasi.add(silah.model)
// Her karede geçen süreyi saniye olarak ver.
silah.tick(performance.now() / 1000)
// Olaylara göre örnek çağrılar
silah.sec('buz')
silah.sec('elektrik')
silah.sec(null)
// Element efektinden bağımsız güç parlaklığı (+0 koyu, +5 normal, +10 parlak)
silah.guc(10)
// Eşya çıkarıldığında
silah.dispose()
```

`js/katalog.js` model, sınıf, yuva ve efekt yollarını içerir. `sec` aynı geometriyi korur. Pembe sis, alev, kıvılcım, kristal, şimşek ve asanın dönen küpü ayrı katmandadır. Yaylarda `silah.ger(0)` boş, `silah.ger(1)` tam gerilmiş durumu gösterir. Kabuk Yayı için `await yukle('u:kitinyayi', {efekt: 'zehir'})` kullan. Her karede önce `ger` ardından `tick` çağır. Katalogdaki yollar bu yay için santimetre cinsinden kübik Bézier kontrol noktalarıdır.

`elde: true` seçeneği elde kullanım için başlangıç dönüşünü uygular. Sahne zaten yön veriyorsa varsayılan `elde: false` kullan. GLB malzemesini ve tutuş merkezini koru. Oyunun eski iki renkli GLB yolunda tekrar renklendirme ve merkezleme yapılır. Efekti iki kez eklememek için aynı eşyada oyun içi ikinci bir uç efekti açma. Bu seri Three.js ile kontrol edildi. Karakterin gerçek kemiklerine bağlama ve animasyon sırasında el teması oyun entegrasyonu aşamasında doğrulanmalı.
