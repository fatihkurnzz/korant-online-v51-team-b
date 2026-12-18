# Korant Online V51 · Unity 6

## Oynanabilir yerel proje

1. Depo kökünde `node unity/tools/karakter_sahnesi.mjs` ve `node unity/tools/varlik_cikar.mjs --unity-ses` komutlarını çalıştırın. Ayrıntılar [Play Mode kontrolünde](../kabul/YEREL_PLAY_MODE.md).
2. Unity 6000.0.47f1 ile `unity/KorantKesit` dizinini açın. İlk boş sahnede otomatik kurulum çalışır. Gerekirse **Korant → Yerel karakter sahnesini kur** komutunu kullanın.
3. `Assets/Scenes/Yerel.unity` ile Play başlatın. İkinci sahne `YerelSavas.unity` savaş sırasında yüklenir. Yeniden kurulum mevcut iki sahneyi korur. Bir sahneyi baştan oluşturmanız gerekiyorsa önce yedekleyip Unity içinde farklı adla saklayın.
4. Android için Build Support, OpenJDK, SDK ve NDK gerekir. `Korant.SahneEditor.CiDerleme.AndroidYerel` iki gerçek sahneyi derler. Ürün adı Korant Online V51, uygulama kimliği kayıt uyumu için `com.korant.kesit`. Yeni Input System etkin.

## İsteğe bağlı savaş örneği

**Korant → Kesit sahnesini kur** eski savaş örneğini açar ve derleme sırasını değiştirir. Örneği ayrı bir kopyada kullanın. Yerel projeye dönmek için **Korant → Yerel karakter sahnesini kur** komutunu çalıştırın.

## URP ve kalite kademeleri
Proje Universal Render Pipeline (URP 17.0) kullanır. Ayarları **Korant > Proje standartlarını uygula** kurar
(`Assets/Editor/ProjeStandartlari.cs`; ayarlar eksikse proje açılışında kendiliğinden bir kez çalışır, tekrar çalıştırmak zararsızdır):
- `Assets/_Korant/Ayarlar/` altında üç URP asset'i ve renderer'ı: **Dusuk / Orta / Yuksek**.

  | Kademe | Render ölçeği | MSAA | HDR | Gölge (mesafe / çözünürlük) | Ek ışık (nesne başına) | Bloom |
  | --- | --- | --- | --- | --- | --- | --- |
  | Dusuk | 0.8 | kapalı | yok | 18 m / 512, sert | 2, köşe başına | yok |
  | Orta | 0.9 | 2x | yok | 22 m / 1024, sert | 2, piksel başına | var |
  | Yuksek | 1.0 | 4x | var | 28 m / 2048, yumuşak | 2, piksel başına | var |

- Quality Settings'te aynı adlı üç seviye; her biri kendi URP asset'ini kullanır. Varsayılan (Graphics) **Orta**.
  Bloom ayarı Orta/Yuksek asset'inin Volume profilindedir (`URP_Orta_Volume.asset`, `URP_Yuksek_Volume.asset`).
- Oyuncu ayarları: Linear renk uzayı; Android Vulkan + OpenGL ES 3, iOS Metal; IL2CPP + ARM64; Incremental GC; Android min API 24.
- Çalışma anında `KaliteYonetici` (`Assets/Scripts/Sahne`) kare hızını 60'a sabitler ve kademeyi cihazdan seçer:
  RAM ≤ 3 GB → Dusuk, ≤ 6 GB → Orta, üstü → Yuksek; zayıf GPU (ör. Mali-G52, Adreno 5xx) bir kademe düşürür.
  Editor'de seçim yapılmaz, Quality Settings'te seçili seviye kullanılır (kademeyi Editor'de böyle deneyin).
  Oyuncu seçimi için `KaliteYonetici.Sec(...)` (PlayerPrefs'e yazar), otomatiğe dönmek için `KaliteYonetici.OtomatigeDon()`.
- Kodla üretilen malzemeler URP gölgelendiricilerini kullanır (`Universal Render Pipeline/Lit`, `.../Particles/Unlit`);
  derlemeye girmeleri için `Assets/_Korant/Ayarlar/KorantShaderVaryantlari.shadervariants` "Preloaded Shaders"a eklenir.
  glTFast URP'de kendi Shader Graph'larını kullanır; renklendirme `baseColorFactor` özelliğiyle yapılır.
- İlk açılıştan sonra oluşan `Assets/_Korant/Ayarlar/` ve `ProjectSettings/` dosyalarını depoya ekleyin.

## Gerçek şövalye modelini koymak
1. `.glb` dosyasını `Assets/StreamingAssets/modeller/` içine koyun (ör. `sovalye.glb`).
2. `Assets/Scripts/Sahne/ModelAyarlari.cs`: ilgili sınıfın `Gorunum`'unda `Model = "modeller/sovalye.glb"` yapın
   (ya da `VarsayilanModel`'i değiştirin). Gerekirse `Boy`, `YonDuzeltme` (model +Z'ye bakmıyorsa) ve `KlipAdlari`
   (idle/run/walk...; modelde `Saldiri`/`Olum` klibi varsa adını yazın, yoksa prosedürel hareket kullanılır) ayarlayın.
3. Renk tonu da aynı yerde (`Renk`, `RenkOrani`).

## JS motor dosyalarını yenilemek
Depo kökünde: `node unity/tools/js_esitle.mjs` → `Assets/StreamingAssets/js/shared/*.js` ve `js/liste.json` güncellenir.
Kesit verisi (kurulum/meta/örnek kayıt) için: `node unity/tools/kesit_kurulum.mjs`.

## Bilinen sınırlar
- Tek model (Xbot) tüm birimlerin yerine geçer; saldırı/ölüm klibi yok → atılma, düşme ve gömülme prosedürel. glTF malzemesi opak olduğundan ölümde "solma" yerine gömülme + küçülme var.
- Kesit iki dalgalık sabit bir kurulum oynatır (`kurulum.json`); sunucu, hesap, ödül yok.
- Arayüz eski uGUI `Text` kullanır (TextMeshPro yok); ses yok.
- Input System 1.11.2 ve InputSystemUIInputModule kullanılır. Android ve editör için Active Input Handling değeri Input System Package (New) olmalı. Ayarı değiştirdikten sonra editörü yeniden başlatın ve eski savaş sahnesini yeniden kurun.
- URP'de nokta ışık (meşale) düşüşü Built-in'den farklıdır; ışık şiddetleri Editor'de gözle yeniden ayarlanmalı olabilir.
