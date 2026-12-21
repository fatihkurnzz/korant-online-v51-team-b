# Korant • Zırh atölyesi

[Ön](gorsel/on.jpg) · [Arka](gorsel/arka.jpg) · [+10](gorsel/arti_10.jpg) · [Hareket ve güç videosu](gorsel/zirhlar.mp4)

![Altı zırh seti](gorsel/on.jpg)

| Fotoğraf | Atölye adı | Sınıf | Kaynak | Oyun modeli |
|---|---|---|---|---|
| 1–2 | Altın Pençe | Suikastçı, ork | [BLEND](blend/altin_pence.blend) | [GLB](models/altin_pence.glb) |
| 3 | Gece Muhafızı | Suikastçı, insan | [BLEND](blend/gece_muhafizi.blend) | [GLB](models/gece_muhafizi.glb) |
| 4–5 | Aslan Yelesi | Suikastçı | [BLEND](blend/aslan_yelesi.blend) | [GLB](models/aslan_yelesi.glb) |
| 6 | Ay Işığı | Şifacı | [BLEND](blend/ay_isigi.blend) | [GLB](models/ay_isigi.glb) |
| 7 | Kızıl Ejder | Savaşçı | [BLEND](blend/kizil_ejder.blend) | [GLB](models/kizil_ejder.glb) |
| 8 | Kor Bilgesi | Büyücü | [BLEND](blend/kor_bilgesi.blend) | [GLB](models/kor_bilgesi.glb) |

Atölye adları görselleri ayırmak için verildi. 4–8 arasındaki fotoğraflar için ırk kısıtı eklenmedi. Görselde kapanan bölümler, arka yüzler ve kalınlıklar yorumlandı. Silah, pelerin, karakter yüzü ve dışarıdaki element efektleri zırha gömülmedi.

## İnceleme

Depo kökünden yerel HTTP sunucusunu başlatmak için `python3 -m http.server 8000 --bind 127.0.0.1` komutunu kullan. [Zırh atölyesi](http://127.0.0.1:8000/masters/zirhlar/Atolye.html), [silah I](http://127.0.0.1:8000/masters/silahlar/Atolye.html) ve [silah II](http://127.0.0.1:8000/masters/silahlar_ii/Atolye.html) aynı güç denetimini kullanır. Zırhlarda parçaları gizleyebilir ve örnek eklem hareketini açabilirsin.

## Bağlantı

Blender kaynakları metre ve +Z yukarı, GLB dosyaları +Y yukarı ve ön yüz +Z düzenindedir. 1024 × 2048 JPEG her sete gömülüdür. Her GLB içinde tek malzeme ve 11 hareketli parçadan oluşan beş yuva vardır. Parçalar oyunun Three.js eklem düzenine göre sabitlenir.

| Yuva | Bağlanacağı düğüm |
|---|---|
| helm | head |
| chest | torso, armL, armR |
| gloves | elbowL, elbowR |
| legs | hips, legL, legR |
| boots | kneeL, kneeR |

```js
import {zirhYukle} from './js/zirh.js'
const set = await zirhYukle('altin_pence', {arti:5})
// Önizleme için sahneye set.model eklenebilir.
// Oyunda mevcut parçaları değiştirirken aynı isimli Three.js gruplarını ver.
set.bagla(karakter)
set.guc({helm:9,chest:9,legs:8,gloves:7,boots:7})
set.goster('helm', false)
// Karakterden sökmek için set.bagla(), kaynakları bırakmak için set.dispose()
```

İşlevler `oyun-son/js/models.js` içindeki eklem konumlarını kullanır. Mevcut karakterin giysisini otomatik kaldırmaz. Eski zırhı oluşturma aşamasında devre dışı bırakıp yeni parçaları toplu geometri birleştirmesinden sonra bağla. Cübbe kalça ile hareket eder. Kumaş simülasyonu veya başka iskeletlere otomatik uyarlama yoktur. Gerçek karakter, animasyon, çarpışma ve yayın paketinde entegrasyon kontrolü gereklidir.

## Güç ve efekt

[Ortak parlaklık kodu](../ortak/parlaklik.js) malzemeyi değiştirir. GLB'yi kendi başına görüntüleyen programlarda standart doku görünür. +0 koyu, +5 temel renk, +7–10 artan kenar ve yüzey ışıması verir. Bu aralık oyundaki ışıma başlangıcını izler. +0–6 arasında yüzey aydınlığı değişir. `set.guc(model.ap)` oyun ortalamasını, beş yuva verilirse `p` değerlerinin ortalamasını kullanır. Boş parçalar sıfırdır.

İki silah yükleyicisi de `arti` alır. Yükledikten sonra `silah.guc(esya.p)` veya renk seçmek için `silah.guc(esya.p, 0xffbd76)` çağır. Silah I için `silah.fx.visible`, silah II için `silah.sec(ad)` ve `silah.tick(saniye)` bağımsız çalışır. Askıdaki kristal, yıldırım ve parçacıklar yüzeyle birlikte karartılmaz. Bu örnekler oyun ekonomisini, hasarı ve eşya kayıtlarını değiştirmez.
