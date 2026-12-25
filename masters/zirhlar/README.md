# Korant • Zırh atölyesi

[Üç açıdan tüm setler](gorsel/uc_aci.jpg) · [Ön](gorsel/on.jpg) · [Yan](gorsel/yan.jpg) · [Arka](gorsel/arka.jpg) · [Pelerinsiz sırtlar](gorsel/pelerinsiz.jpg) · [Çapraz](gorsel/perspektif.jpg) · [+10](gorsel/arti_10.jpg) · [Dönüş ve güç videosu](gorsel/zirhlar.mp4)

![Altı zırh seti](gorsel/on.jpg)

| Fotoğraf | Set ve üç açıdan görünümü | Sınıf | Kaynak | Oyun modeli | Üçgen |
|---|---|---|---|---|---:|
| 1–2 | [Altın Pençe](gorsel/altin_pence.jpg) | Suikastçı, ork | [BLEND](blend/altin_pence.blend) | [GLB](models/altin_pence.glb) | 89.888 |
| 3 | [Gece Muhafızı](gorsel/gece_muhafizi.jpg) | Suikastçı, insan | [BLEND](blend/gece_muhafizi.blend) | [GLB](models/gece_muhafizi.glb) | 35.402 |
| 4–5 | [Aslan Yelesi](gorsel/aslan_yelesi.jpg) | Suikastçı | [BLEND](blend/aslan_yelesi.blend) | [GLB](models/aslan_yelesi.glb) | 36.048 |
| 6 | [Ay Işığı](gorsel/ay_isigi.jpg) | Şifacı | [BLEND](blend/ay_isigi.blend) | [GLB](models/ay_isigi.glb) | 38.872 |
| 7 | [Kızıl Ejder](gorsel/kizil_ejder.jpg) | Savaşçı | [BLEND](blend/kizil_ejder.blend) | [GLB](models/kizil_ejder.glb) | 34.746 |
| 8 | [Kor Bilgesi](gorsel/kor_bilgesi.jpg) | Büyücü | [BLEND](blend/kor_bilgesi.blend) | [GLB](models/kor_bilgesi.glb) | 46.510 |

Modeller son çizimdeki sırayı izler. Sınıf eşlemeleri ilk fotoğraflara göre korunmuştur. Altıncı set büyücüye aittir. Adlar atölyede setleri ayırt etmek için kullanılır.

| Set | Ayırt edici parçalar |
|---|---|
| 01 · Altın Pençe | Şahin başlığı, katmanlı kürk yaka, beyaz tüylü ve kızıl omuzluklar, iki renkli göğüslük ve nakışlı mavi pelerin |
| 02 · Gece Muhafızı | Kapalı çelik vizör, ince altın kenarlar ve lacivert önlük |
| 03 · Aslan Yelesi | Yeleli başlık, bordo omuz plakaları, işlemeli sırt ve aslan tokası |
| 04 · Ay Işığı | Kanatlı gümüş başlık, kabartmalı göğüslük, mor etek ve açık mavi pelerin |
| 05 · Kızıl Ejder | Kıvrık boynuzlar, dikenli kızıl omuzlar ve katmanlı kalça plakaları |
| 06 · Kor Bilgesi | Kanatlı miğfer, sakal, mor omuz şeritleri ve işlemeli cübbe |

## Altın Pençe

[6 saniyelik dönüş](gorsel/altin_pence.mp4) · [Duruş](gorsel/pence_durus.jpg) · [Miğfer ve göğüslük](gorsel/pence_isleme.jpg) · [+9 güç](gorsel/pence_parilti.jpg)

[![Altın Pençe’nin önceki ve yeni sürümleri](gorsel/pence_karsilastirma.jpg)](gorsel/pence_karsilastirma.jpg)

İlk iki fotoğraftaki ork Suikastçı için kıvrık gagalı miğfer, beyaz tüyler, katmanlı altın pençeler, mavi kuşak ve kırmızı şalvar birlikte modellendi. Pelerindeki kanat nakışı kumaş kıvrımlarını izler. Duruş görselinde kollar ve gövde hafifçe döndürülmüştür.

Altın Pençe +7 güce ulaştığında safirlerde mavi ışık ve metal uçlarda altın kıvılcımlar görünür. Parlaklık +10’a kadar artar. Parçayı gizlediğinde ona bağlı ışıklar da söner. Bu ek efekt Three.js yükleyicisiyle çalışır. Tek başına GLB’yi açtığında temel malzemeyi görürsün.

## İnceleme

Depo kökünden yerel HTTP sunucusunu başlatmak için `python3 -m http.server 8000 --bind 127.0.0.1` komutunu kullan. [Zırh atölyesi](http://127.0.0.1:8000/masters/zirhlar/Atolye.html), [silah I](http://127.0.0.1:8000/masters/silahlar/Atolye.html) ve [silah II](http://127.0.0.1:8000/masters/silahlar_ii/Atolye.html) aynı güç denetimini kullanır. Ön, yan ve arka düğmeleriyle sabit açılara geçebilir, Yakın düğmesiyle miğfer ve göğüslüğü inceleyebilirsin. Önizlemede parçaları gizleyebilir ve örnek eklem hareketini açabilirsin. Ay Işığı setindeki bronz prova başı yalnızca atölyede görünür. Miğferi gizleyince prova başı da gizlenir. Kor Bilgesi’nin sakalı miğferin parçasıdır.

## Bağlantı

Blender kaynakları metre ve +Z yukarı, GLB dosyaları +Y yukarı ve ön yüz +Z düzenindedir. Her sette tek malzeme ve üç gömülü doku vardır. Altın Pençe dokuları 1792 × 1792, diğer setlerinki 1280 × 1280 piksel boyutundadır. Temel renk haritasını köşe renkleriyle birlikte kullan. Köşe renkleri metal, deri ve kumaş tonlarını ve girintilerdeki gölgeleri taşır. Diğer iki harita yüzey normallerini ve metalikliği belirler. Metalik haritanın yeşil kanalı pürüzlülüğü, mavi kanalı metalikliği içerir. Atölye metal yüzeyler için yansıma ışığı kullanır.

Beş ekipman yuvasının 11 hareketli parçası vardır. 01, 04 ve 06 setlerinde ek bir pelerin parçası bulunur. Pelerin görseldir ve beş parçalı güç ortalamasına katılmaz.

| Yuva | Bağlanacağı düğüm |
|---|---|
| helm | head |
| chest | torso, armL, armR |
| gloves | elbowL, elbowR |
| legs | hips, legL, legR |
| boots | kneeL, kneeR |
| cape | torso · varsa |

```js
import {zirhYukle} from './js/zirh.js'
const set = await zirhYukle('altin_pence', {arti:5})
// Önizleme için sahneye set.model eklenebilir.
// Oyunda mevcut parçaları değiştirirken aynı isimli Three.js gruplarını ver.
set.bagla(karakter)
set.guc({helm:9,chest:9,legs:8,gloves:7,boots:7})
set.goster('helm', false)
set.goster('cape', false)
// Her karede karakterin pozunu güncelledikten sonra, çizimden önce çağır.
set.tick(performance.now() / 1000)
// Karakterden sökmek için set.bagla(), kaynakları bırakmak için set.dispose()
```

`set.hareketli()` etkin parçacıklar varsa `true` verir. `set.tick(t)` zamanı saniye cinsinden alır. Altın Pençe için taş ve pençe ışıkları toplam bir ilave çizim çağrısı kullanır.

İşlevler `oyun-son/js/models.js` içindeki eklem konumlarını kullanır. Mevcut karakterin giysisini otomatik kaldırmaz. Eski zırhı oluşturma aşamasında devre dışı bırakıp yeni parçaları toplu geometri birleştirmesinden sonra bağla. Cübbe kalça ile, pelerin gövdeyle hareket eder. Hareketli pozlarda birbirini kesen sert parçalar olabilir. Kumaş simülasyonu veya başka iskeletlere otomatik uyarlama yoktur. Gerçek karakter, animasyon, çarpışma ve yayın paketinde entegrasyon kontrolü gereklidir.

## Güç ve efekt

[Ortak parlaklık kodu](../ortak/parlaklik.js) malzemeyi değiştirir. GLB'yi kendi başına görüntüleyen programlarda standart doku görünür. +0 koyu, +5 temel renk, +7–10 artan kenar ve yüzey ışıması verir. Bu aralık oyundaki ışıma başlangıcını izler. +0–6 arasında yüzey aydınlığı değişir. `set.guc(model.ap)` oyun ortalamasını, beş yuva verilirse `p` değerlerinin ortalamasını kullanır. Boş parçalar sıfırdır.

İki silah yükleyicisi de `arti` alır. Yükledikten sonra `silah.guc(esya.p)` veya renk seçmek için `silah.guc(esya.p, 0xffbd76)` çağır. Silah I için `silah.fx.visible`, silah II için `silah.sec(ad)` ve `silah.tick(saniye)` bağımsız çalışır. Askıdaki kristal, yıldırım ve parçacıklar yüzeyle birlikte karartılmaz. Bu örnekler oyun ekonomisini, hasarı ve eşya kayıtlarını değiştirmez.
