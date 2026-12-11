# Korant Kesit (Unity 6)

Korant Online'ın ilk Unity parçası: Raid tarzı, oynanabilir 3B sıra tabanlı savaş kesiti.
Savaş mantığı yeniden yazılmadı: gerçek `battle.js` Jint içinde çalışır (`Assets/Scripts/Motor`), sahne yalnızca olayları oynatır (`Assets/Scripts/Sahne`).

## Gerekenler
- Unity Hub + **Unity 6000.0 LTS** (proje 6000.0.47f1 ile ayarlandı; herhangi bir 6000.0.x olur)
- Android için Hub'da modül: **Android Build Support** (+ OpenJDK, Android SDK & NDK)

## Açma ve oynatma
1. Unity Hub → *Add project from disk* → `unity/KorantKesit` klasörü.
2. İlk açılışta paketler (glTFast, uGUI) iner; ardından **Korant > Kesit sahnesini kur** kendiliğinden bir kez çalışır
   (`Assets/Scenes/Kesit.unity` oluşur, Build Settings'e eklenir, oyuncu ayarları yapılır). Gerekirse menüden elle çalıştırın.
3. `Assets/Scenes/Kesit.unity` açıkken **Play**. (Kesit, `KesitYonetici` olmayan herhangi bir sahnede de kendini kurar.)

Oynanış: sıra kahramandayken alttaki yetenek düğmesine bas; hedef gerekiyorsa yanıp sönen halkalı birime dokun.
Sağ üst: **Oto** (motorun kendi seçimi), **Hız x1/x2/x3**, **İzle** (kayıtlı savaşı oynatır; motor yüklenemezse kendiliğinden bu kipe geçer, hata altta küçük yazılır).

## Android derleme
1. *File > Build Profiles* → Android → *Switch Platform*.
2. Ayarlar kurulum betiğinde hazır: yalnız yatay, ürün adı "Korant Kesit", min API 24, IL2CPP + ARM64, Managed Stripping = Minimal, `Assets/link.xml` (Jint/Acornima/Korant.Motor korunur).
3. *Build* (ya da telefon bağlıyken *Build And Run*).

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
- Eski Input Manager (StandaloneInputModule) kullanılır; Input System paketi eklenirse girdi modülünü değiştirin.
