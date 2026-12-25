# Donuk Diş ve Lugias

Bu klasör iki silahın mobil GLB modellerini, kaynaklarını, önizlemelerini ve Three.js efektlerini içerir. Oyuna aktarırken yalnızca bu klasörü ve mevcut `oyun-son/vendor/three` bağımlılığını kullan. Canlı oyun dosyaları bu dalda değişmedi.

| Eşya | Model | Üçgen | Kaynak | Önizleme |
|---|---|---:|---|---|
| `u:donukdis` | [Donuk Diş](models/items/donuk_dis.glb) | 5.884 | [Mobil Blender](blend/donuk_dis_mobil.blend) | [Tutuş](DonukDisTutus.jpg) · [Mobil karşılaştırma](DonukDisMobil.jpg) · [Buz](DonukDis.mp4) |
| `u:lugias` | [Lugias](models/items/lugias.glb) | 5.712 | [Blender](blend/lugias.blend) | [Tutuş](LugiasTutus.jpg) · [Ateş](Lugias.mp4) |

Donuk Diş’in [yüksek detaylı kaynağı](blend/donuk_dis.blend) ve ilk önizlemeleri de saklandı. Oyunda `models/items` altındaki mobil GLB dosyalarını kullan.

## Bağlama

İki model de tek avuç yuvasına takılır. Modeli yeniden merkezleme. Donuk Diş'in enine kabzası yumruğun içinden geçer, uç önkol doğrultusuna bakar. Lugias’ın tek tutuş noktası deri sargının merkezidir. Diğer el serbest kalır.

```js
import { yukle } from './masters/donuk-dis-lugias/js/atolye.js'
const silah = await yukle('u:lugias', { elde: true, arti: 5 })
elYuvasi.add(silah.model)
// Animasyon döngüsünde
silah.tick(performance.now() / 1000)
```

Varsayılan efekt Donuk Diş için `buz`, Lugias için `ates`. Efektler JavaScript'te çalışır. `silah.sec(null)` efekti kapatır. `silah.sec(silah.d.fx[0])` yeniden açar. `silah.guc(0)` ile `silah.guc(10)` arasında parlaklığı ayarla. Eşyayı çıkarırken `silah.dispose()` çağır.

Kaynak commitler: `57320f2`, `27aa666`, `010d15e`. Diğer silahlara bağlı atölye kodu bu iki eşya için sadeleştirildi.
