# Korant Online — Unity Geçişi Devir Belgesi

Tarih: 13 Aralık 2026 · Dal: `team-b/batu-devam` · Son Unity commit'i: `4cc6bc92`

Bu belge, three.js web oyununun Unity'ye taşınmasında bugüne kadar yapılanları, eksik kalanları ve yeni geliştiricinin nereden devam edeceğini anlatır.

**Önce okunacak:** `unity/GECIS_REHBERI.md`. Ana geçiş rehberidir: standartlar, mimari ve faz planı.

---

## 1. Durum özeti

| Faz (rehberdeki plan) | Durum | Kapı (geçme ölçütü) |
| --- | --- | --- |
| F0 Temel | Kod tamam | MotorTest ve CI yeşil: **GEÇTİ**. Unity'de açılış: BEKLİYOR |
| F1 Tasarım sistemi | Kod tamam | Rubrikte 90+: **BEKLİYOR** (Unity görüntüsü yok) |
| F2 3B savaş | Kod büyük ölçüde tamam; bütünleştirme eksik (§4.1) | 60 fps, olaylar Node ile aynı, HUD kabulü. Olay aynılığı **GEÇTİ**; diğerleri BEKLİYOR |
| F3 Envanter + 3B önizleme | **Başlanmadı.** Ajan dosya yazmadan durdu | — |
| F4 Diğer ekranlar | Başlanmadı | — |
| F5 Yayın | Başlanmadı | — |

**En önemli uyarı:** Bu ortamda Unity Editor yoktu. Bütün C# kodu yalnız şu yollarla doğrulandı:

- UnityEngine modül dll'leri ve elle yazılmış taslaklara karşı derleme (0 hata);
- net8 testleri;
- GitHub Actions CI.

**Unity içinde hiçbir şey açılmadı, Play edilmedi, cihazda denenmedi.** İlk iş Unity'de açıp derleme hatalarını ve konsol uyarılarını temizlemektir (§5).

---

## 2. Unity'ye aktarılanlar

Unity projesi: `unity/KorantKesit` (Unity 6000.0.47f1, URP 17.0.4, glTFast 6.8.0, Cinemachine 3.1.7, uGUI 2.0 + TMP, test-framework).

### 2.1 Oyun kuralları: Jint köprüsü (F0)

Kurallar C#'a yeniden yazılmadı. Web ve sunucuyla aynı `oyun-son/shared/*.js` dosyaları Unity içinde Jint 4.18.2 ile çalışıyor.

- `Assets/Scripts/Motor/` (Korant.Motor):
  - `SavasMotoru` çalıştırır: `battle.js`.
  - `DunyaMotoru` çalıştırır: `world.js` dispatch, `account.js` ve `calc.js`.
  - `MotorKurulumu`: ortak Jint ayarları.
  - Node ile birebir aynılık için: `V8Matematik` (exp/log), `V8Siralama` (V8 TimSort), `YerelAyarEsdegeri` (tr büyük/küçük harf, toLocaleString, structuredClone).
- `unity/tools/js_esitle.mjs`: 78 shared dosyasını `StreamingAssets/js/shared/`'e kopyalar. Node'a özgü içe aktarmayı reddeder. `--denetle` kipi var.
- **Kanıt** (`unity/tools/MotorTest`, CI'da):
  - savaş olayları ve 41 tohumlu otomatik savaş Node ile bit bit aynı;
  - world.js'te 33 eylem türü, 71 adım, 142 karşılaştırma;
  - calc.js'te 42 hesap aynı.
- API belgesi: `unity/tools/SAVAS_API.md`.

### 2.2 Proje ayarları (F0)

- `Assets/Editor/ProjeStandartlari.cs` şunları kurar:
  - Düşük/Orta/Yüksek URP asset'leri ve kalite seviyeleri;
  - Linear renk, Vulkan/Metal, IL2CPP ARM64, Incremental GC;
  - shader varyant koleksiyonu.
- `Assets/Scripts/Sahne/KaliteYonetici.cs`: 60 fps, kademeyi RAM ve GPU'ya göre seçer.
- Eski kesit prototipi: `Assets/Scripts/Sahne/`, `Assets/Editor/KesitKurulum.cs`.

### 2.3 Varlık çevirisi (F0)

- `unity/tools/varlik_cikar.mjs`: web görsellerini PNG'ye, sesleri WAV'a çevirir; NPC ve efekt seslerini ayrı kliplere böler. Çıktı `unity/cikti/` (git dışı).
  - Tam çalıştırma: 3.026 dosya, 0 hata.
  - Liste: `unity/tools/varlik_listesi.json`; dokuz dilim ölçüleri: `unity/tools/dokuz_dilim.json`.
  - Belge: `unity/tools/VARLIK_ARACI.md`.

### 2.4 Arayüz çekirdeği (F1)

`Assets/Scripts/Arayuz/Cekirdek/` (Korant.Arayuz; saf mantık `Saf/`):

- `ArayuzKoku`: 1760×812, Match=1, 6 katman.
- `EkranYoneticisi`: yığın, modal kuyruğu, Android geri tuşu. `PencereAyari`, web'deki `openWin` karşılığıdır.
- `GuvenliAlan`, `YerlesimProfili`.
- `KomutTablosu` ve `DugmeKomutu`: web ACT adlarıyla aynı.
- `TweenCalistirici` (ayırmasız), `Havuz`, `SanalListe`, `MetinYardimci` (Türkçe büyük harf ve sayı biçimi).
- Test: `unity/tools/ArayuzTest`.
- ACT kapsamı: `unity/tools/act_listesi.mjs` ve `act_listesi.json`. Web'de 461 komut var, Unity'de yalnız 4'ü kayıtlı.

### 2.5 Tasarım sistemi (F1)

- **Jetonlar:** `unity/tools/tasarim_jetonlari.json` ve `TASARIM_JETONLARI.md`. 27 bileşen, 47 durum, 1.163 değer; her birinin kaynağı dosya:satır olarak yazılı.
- **Varlıklar:**
  - Sprite'lar: `Assets/_Korant/UI/Sprites/{Ortak,Elentha,Kragmir}`; dokuz dilim: `Assets/_Korant/UI/dokuz_dilim.json`.
  - Yazı tipleri: `Assets/_Korant/Fonts` (6 TTF ve OFL lisansları).
  - Editör: `Assets/Editor/Varlik/` (içe aktarma kuralları, Sprite Atlas, TMP SDF üretici); karakter kümesi `unity/tools/karakter_kumesi.txt`.
- **Bileşenler:** `Assets/Scripts/Arayuz/Bilesenler/`.
  - Tema: `TemaVarligi`, `TemaYoneticisi`.
  - Bileşenler: Panel, Dugme (5 tür), Sekme/SekmeSeridi, Kart, Rozet, ListeSatiri, BolumBasligi, Ipucu, PencereKabugu, ModalKutusu.
  - Yardımcılar:
    - `CiftOlcekliDilim`: yatay ve dikeyde ayrı dilim çarpanı uygular.
    - `KorantUIStandart.shader`: basılı ve devre dışı durumları.
    - Sembol yedek yazı tipi.
  - Editörü: `Assets/Editor/Arayuz/` (tema üretici, prefab üretici, vitrin sahnesi, toplu çekim).
- **Kabul hattı:** `unity/kabul/`.
  - Web vitrini ve 12 referans görüntü: `web/`.
  - `vitrin_duzeni.json`.
  - `karsilastir.py`: SSIM ve piksel farkı. Önerilen eşik SSIM ≥ 0,90 ve fark ≤ %10; **ürün sahibi onayı bekliyor**.

### 2.6 3B savaş (F2)

- **Çekirdek:** `Assets/Scripts/Savas/` (Korant.Savas; saf mantık `Saf/`). Belge: `unity/tools/SAVAS_CEKIRDEK.md`.
  - Veri: `KarakterTanimi`, `AnimasyonSeti` (10 standart ad), `SinifGorselHaritasi`. Karakter kimlikleri `unity/tools/karakter_kimlikleri.mjs` ile üretilir: 4 sınıf, 8 yol, 146 yaratık.
  - **Yer tutucu modeller:**
    - Kahramanlar ve insansı yaratıklar `Xbot.glb` (MIT) kullanır, sınıf rengiyle boyanır.
    - İnsansı olmayanlar ilkel siluetlerdir.
    - Eksik klipler `YerTutucuAnimasyon` ile kodla oynatılır.
    - Gerçek model ve animasyon gelince **yalnız veri değişir**, kod değişmez.
  - `SavasYonetmeni`: motoru arka iş parçacığında çalıştırır; olay çizelgesi 1x/2x/3x hızda ve atla.
  - Havuzlu birimler ve dizilim.
  - Kancalar: `IEfektOynatici`, `IKameraYonetmeni`, `ISavasArayuzu`.
  - Editör: `Assets/Editor/Savas/` (varlık üretici, `SavasDemo` sahnesi).
  - Test: `unity/tools/SavasTest`. 103 savaş, 143.530 denetim.
- **Efekt ve kamera:** `Assets/Scripts/Savas/Efekt/`, `Savas/Kamera/`. Belge: `unity/tools/SAVAS_EFEKT_KAMERA.md`.
  - Efekt katalogu web eşlemesinden üretilir: 476 anahtar, 65 tanım, 22 flipbook şeridi (`Assets/_Korant/Savas/Efekt/`).
  - Havuzlu parçacıklar; kademeye göre efekt bütçesi.
  - Cinemachine kamera: genel, odak, sarsıntı, zafer; en-boy oranına göre kadraj. Paket yoksa `SabitKamera` yedeği devreye girer.
  - Test: `unity/tools/EfektTest`.
- **Savaş HUD'u:** `Assets/Scripts/Savas/Arayuz/`.
  - 23 bileşen ve 65 durum. Jetonlar: `unity/tools/savas_jetonlari.json`, `SAVAS_JETONLARI.md`; veri kaynakları: `unity/tools/SAVAS_HUD_VERISI.md`.
  - Web'in üç ölçek kuralı uygulandı: 164 ölçümde ±1 px.
  - Sprite'lar: `Assets/_Korant/UI/Sprites/Savas/`.
  - Kabul: `unity/kabul/savas/` (40 web görüntüsü, maske, `karsilastir_savas.py`).
  - Test: `unity/tools/SavasArayuzTest`.

### 2.7 CI

`.github/workflows/unity-motor.yml` iki tür iş çalıştırır:

- **Testler:** shared kopyası güncel mi kontrol edilir; ardından MotorTest, ArayuzTest, SavasTest, EfektTest (eşleme güncel mi) ve SavasArayuzTest çalışır. Son çalıştırma (`4cc6bc92`) **başarılı**.
- **Android derlemesi:** `game-ci/unity-builder` ile yapılır, girişi `Assets/Editor/CiDerleme.cs`. Yalnız depo secret'larında `UNITY_LICENSE` varsa çalışır; şu an tanımlı değil, bu yüzden atlanıyor.

Testleri yerelde çalıştırmak için (depo kökünden):

```
dotnet run  --project unity/tools/MotorTest -c Release
dotnet test unity/tools/ArayuzTest -c Release
dotnet run  --project unity/tools/SavasTest -c Release
node unity/tools/EfektTest/efekt_eslemesi.mjs --denetle && dotnet run --project unity/tools/EfektTest -c Release
dotnet test unity/tools/SavasArayuzTest -c Release
node unity/tools/js_esitle.mjs --denetle
```

---

## 3. Eksik kalanlar

### 3.1 Doğrulama (hepsi Unity Editor ister)

- Proje Unity 6000.0.47f1'de hiç açılmadı. Paket sürümlerinin çözülmesi (URP 17.0.4, Cinemachine 3.1.7, test-framework 1.4.5) denetlenmeli. Oluşan `packages-lock.json`, `ProjectSettings/*`, `Assets/_Korant/Ayarlar/*` dosyaları commit edilmeli.
- Editör kodu eski UnityEditor 2018 dll'ine ve taslaklara karşı derlendi. Gerçek API farkları olabilir: `NamedBuildTarget`, `PrefabUtility`, Sprite Atlas V2, TMP font asset API'si, URP serileştirilmiş alan adları.
- Şunlar hiç çalıştırılmadı:
  - `KorantUIStandart.shader`;
  - URP malzeme saydamlık ayarları;
  - Xbot'un yönü ve ölçeği, `mixamorig:` kemik dönüşleri;
  - Cinemachine geçişleri.
- **F1 ve F2 görsel kabul kapıları BEKLİYOR:** Unity çekimi alınmadan `karsilastir.py` sonuç veremez.
- Cihazda 60 fps ve bellek ölçümü yapılmadı. IL2CPP/ARM'de Jint ondalık aynılığı da denenmedi.

### 3.2 F2 bütünleştirme: yapılmadı, sıradaki iş

Efekt ve HUD ajanlarının bulduğu çekirdek boşlukları:

1. `dmg` olayı element ve emilim (kalkan) bilgisini efekte taşımıyor; web'deki kalkan görseli eşlenemedi. Önce battle.js'te bu bilgi var mı bakılmalı.
2. Kamera tarafı:
   - `IKameraYonetmeni.Odakla` hamle türünü ve hedefleri bilmiyor (web'de 0.38/0.6/0.85 s ayrı süreler, `oyun-son/js/combat.js`).
   - `Zafer()` kazanan tarafı almıyor.
3. `VurusAni` yalnız odak hedef için çağrılıyor; çok hedefli becerilerde tek mermi görünüyor.
4. `EnUzunMermi` tek kaynakta değil; efekt tarafı 1.2 değerini kopyalamış.
5. `KaliteYonetici` Assembly-CSharp'ta, asmdef'li modüller erişemiyor. `Korant.Ortak` gibi küçük bir asmdef'e taşınmalı.
6. HUD için çekirdekten resmi veri yolu yok. Eksikler:
   - sıra dolumu (tm/spd);
   - efsun, süreli hasar ve iksir türleri;
   - Oto İksir kapalı kancası;
   - beceri açıklaması, kilitli beceriler, portreler;
   - `CanCubuguCapasi` null olabilir.
7. `demoKipi=true` HUD seçimini kapatıyor. Açık bir kip gerekli: Demo / Oyuncu.
8. `Korant/Savaş sahnesini kur` sahneyi sıfırdan yarattığı için efekt, kamera ve HUD kurulum menüleri her seferinde ayrıca çalıştırılmalı. Tek menüde birleştirilmeli; sahneye EventSystem eklenmesi garanti edilmeli.
9. Belge tutarsızlıkları:
   - `SAVAS_CEKIRDEK.md`'de "sessizce yok sayılabilir" ifadesi;
   - `SAVAS_JETONLARI.md`'de sabit px yönü, dar aralık ve `beceri_cubugu` sol değeri.

HUD'daki bilinen eksikler:

- parlaklık nabzı;
- boss çubuğu, kartlar ve duyuru 667×375'te ölçeklenmiyor;
- yenilgi panelinde küçük farklar.

Web'deki renk hatası birebir korundu: efsun ve durum sayıları beyaz. Renkli sürüm `SavasHudAyarlari.renkliEzilenSayilar` ile açılır.

### 3.3 F3 Envanter: hiç başlanmadı

Rehberdeki §"Envanterde döndürülebilir 3B karakter" bölümüne göre yapılacaklar:

- Veri ve referans: F1 yöntemiyle web'den jetonlar, sprite'lar ve referans görüntüler (`unity/kabul/envanter/`).
- `KarakterOnizleme`:
  - ayrı katman, kamera ve üç noktalı ışık;
  - RenderTexture'dan RawImage'a;
  - ekran kapanınca serbest bırakılır.
- Ekipman görseli `EkipmanGorselTanimi` verisiyle.
- Döndürme:
  - sürükle, atalet, çift dokunuşla önyüze dön;
  - ScrollRect ile yön kilidi;
  - saf mantık testli.
- Envanter ekranı:
  - `Pencere` ve `SanalListe`;
  - eylemler DunyaMotoru dispatch'ine bağlı (item.equip/unequip/sell);
  - gösterilen değerler calc.js'ten.

### 3.4 F4 ve F5: başlanmadı

- **F4:** kalan P35 ekranları (108 ekranın tamamı kabul edilmeli). Ayrıca:
  - ağ katmanı (UnityWebRequest, `/api/*`, oturum jetonu Keychain/Keystore'da);
  - Addressables ve CDN;
  - dil (Türkçe anahtarlı mevcut sözlükler);
  - ses (Audio Mixer ve çevrilmiş klipler);
  - kalan 457 ACT komutu.
- **F5:** kapalı test, yük testi, mağaza hazırlığı (rehberdeki kontrol listesi).

### 3.5 Sanat varlıkları

Gerçek 3B karakter modelleri, animasyonları ve efekt sanatı **sonra eklenecek**. Ürün sahibinin kararıyla şimdilik yer tutucu kullanılıyor. Ekleme yolu `SAVAS_CEKIRDEK.md` §"yalnız veriyle varlık değişimi" bölümünde anlatılıyor.

Ek eksikler:

- Yaratık portreleri web'de 2B pozlardan geliyor; 3B için ayrı portre gerekiyor.
- Yazı tiplerinde olmayan yaklaşık 46–49 sembol için şu an sembol yedek yazı tipi kullanılıyor; görünümleri denetlenmeli.

---

## 4. Yeni geliştirici nereden devam etmeli

Önerilen sıra:

1. **Unity'de aç ve temizle.**
   - Unity 6000.0.47f1 ile `unity/KorantKesit`'i aç.
   - Derleme hatalarını düzelt.
   - Menüleri sırayla çalıştır (§5).
   - Konsoldaki "[Standart] Alan bulunamadı" ve benzeri uyarıları kapat.
   - Oluşan ayar dosyalarını commit et.
2. **F1 kapısı.** Vitrin çekimini al, `python3 unity/kabul/karsilastir.py` çalıştır. Eşikleri ürün sahibine onaylat, bileşenleri 90+ olana kadar düzelt.
3. **F2 bütünleştirme (§3.2).** Ardından:
   - `SavasDemo`'yu Play et;
   - HUD çekimini al: `python3 unity/kabul/savas/karsilastir_savas.py`;
   - orta kademe bir Android cihazda 60 fps ölç.
4. **F3 envanter (§3.3).**
5. **F4, F5.** Rehberdeki plana göre.
6. **CI.** `UNITY_LICENSE` secret'ını ekle ki Android derlemesi CI'da çalışsın.

### Uyulması gereken kurallar

- Yazılacak dal yalnız `team-b/batu-devam`. Force-push, rebase, reset --hard, otomatik PR yapılmaz.
- Push reddedilirse: `git fetch origin team-b/batu-devam && git merge --no-edit FETCH_HEAD`, sonra yeniden push. Dala başka bir ekip de (REV04) yazıyor.
- **Asla yazılmaz** (başka oturumun alanı; okumak serbest):
  - `oyun-son/shared/battle.js`, `shared/meydan-denge.js`, `shared/kitsecici.js`, `shared/bots.js`;
  - `tools/denge/**`, `test/denge/**`.
- Oyun kuralları C#'ta yeniden yazılmaz; Jint üzerinden shared/ çalıştırılır. `shared/` değişince `node unity/tools/js_esitle.mjs` çalıştırılıp kopya commit edilir. CI fark görürse başarısız olur.
- Ekranda gösterilen hesaplar calc.js'ten gelir. Savaş sonucu yalnız motordan gelir; C# yalnız oynatır.
- Gizli tohum, anahtar ve secret hiçbir zaman depoya konmaz.
- Çözülemeyen kapı BAŞARISIZ veya BEKLİYOR olarak kalır; yapay GEÇTİ yazılmaz.
- Commit mesajlarına model adı yazılmaz.

---

## 5. Unity'de ilk açılış: menü sırası

1. Projeyi aç. `ProjeStandartlari` ve `KesitKurulum` kendiliğinden bir kez çalışır (URP asset'leri, kalite, oyuncu ayarları).
2. `Korant/Varlık/UI Sprite'larını Yeniden İçe Aktar`, ardından `Sprite Atlaslarını Oluştur`, ardından `TMP Yazı Tiplerini Üret`.
3. `Korant/UI sembol yedeğini kur`. TMP yazı tipleri her yeniden üretildiğinde tekrar çalıştırılır.
4. `Korant/UI temalarını jetonlardan üret`, ardından `Korant/UI bileşen prefab'larını üret`.
5. `Korant/Vitrin sahnesini kur`. Toplu çekim:

   ```
   Unity -batchmode -projectPath unity/KorantKesit -executeMethod Korant.Arayuz.Araclar.VitrinCek.Cek -quit
   python3 unity/kabul/karsilastir.py
   ```

   `-nographics` kullanılmaz.
6. `Korant/Savaş varlıklarını üret`, ardından `Korant/Savaş sahnesini kur`, ardından `Korant/Savaş efekt katalogunu üret`, ardından `Korant/Savaş sahnesine efekt ve kamerayı ekle`. Bu menüler ve sonraki iki adım §3.2 madde 8 düzeltilene kadar her sahne kurulumunda tekrarlanır.
7. `Korant/Savaş HUD prefab'larını üret`, ardından `Korant/Savaş sahnesine HUD'u ekle`. HUD'dan seçim yapmak için `SavasYonetmeni.demoKipi` kapatılır.
8. `Assets/_Korant/Savas/Sahneler/SavasDemo.unity` Play. HUD çekimi:

   ```
   Unity -batchmode -projectPath unity/KorantKesit -executeMethod Korant.Savas.Arayuz.Araclar.SavasHudCek.Cek -quit
   python3 unity/kabul/savas/karsilastir_savas.py
   ```

---

## 6. Belge haritası

| Dosya | İçerik |
| --- | --- |
| `unity/GECIS_REHBERI.md` | Ana geçiş rehberi: standartlar, mimari, faz planı, kontrol listesi |
| `unity/DEVIR_UNITY_GECISI.md` | Bu belge |
| `unity/KorantKesit/BENIOKU.md` | Unity projesi, URP ve kalite kademeleri |
| `unity/tools/SAVAS_API.md` | Jint savaş motoru API'si ve olay türleri |
| `unity/tools/SAVAS_CEKIRDEK.md` | Savaş çekirdeği mimarisi, kancalar, yalnız veriyle varlık değişimi |
| `unity/tools/SAVAS_EFEKT_KAMERA.md` | Efekt katalogu ve kamera |
| `unity/tools/SAVAS_HUD_VERISI.md` | HUD alanlarının motor kaynakları |
| `unity/tools/SAVAS_JETONLARI.md`, `savas_jetonlari.json` | Savaş HUD tasarım değerleri |
| `unity/tools/TASARIM_JETONLARI.md`, `tasarim_jetonlari.json` | Genel UI tasarım değerleri |
| `unity/tools/VARLIK_ARACI.md` | Varlık çeviri aracı |

Unity geçişi commit'leri, eskiden yeniye:

- `c75560cd`, `04a7e31f`: ilk kesit;
- `88c85b45`: rehber;
- `fff78646`, `def79022`, `9eeae38f`: F0;
- `83cad38f`, `6478728a`, `b00ad229`: F1;
- `756bbe41`, `1cc6f609`, `9a6efc12`, `4cc6bc92`: F2.
