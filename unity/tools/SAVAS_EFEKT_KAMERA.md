# Savaş efektleri ve kamera (F2)

Savaş çekirdeğinin `IEfektOynatici` ve `IKameraYonetmeni` kancalarını Unity tarafında dolduran katman. Çekirdek sözleşmeleri için `SAVAS_CEKIRDEK.md` dosyasına bakın. Bu katman çekirdek dosyalarına dokunmaz.

## Dosyalar

| Yol (`unity/KorantKesit/` altında) | Ne yapar |
|---|---|
| `Assets/Scripts/Savas/Efekt/Saf/` (`Korant.Savas.Efekt.Saf`, motorsuz) | `EfektAilesi` (anahtar → aile), `EfektCozumTablosu` (tam → aile → genel çözüm, eksik sayacı, tek uyarı), `EfektKademesi`, `EfektButcesi`, `HavuzBoyutu`, `EfektSaati`, `MermiSuresi`, `EfektEslemeVerisi` (JSON DTO), `EfektSozlugu` |
| `Assets/Scripts/Savas/Efekt/` (`Korant.Savas.Efekt`) | `EfektTanimi` (SO), `EfektKatalogu` (SO), `EfektMalzemesi` (URP Particles/Unlit), `EfektOynatici` (`IEfektOynatici`) |
| `Assets/Scripts/Savas/Kamera/Saf/` (`Korant.Savas.Kamera.Saf`, motorsuz) | `Vek3`, `KadrajHesabi` (en-boy oranına göre FOV), `KameraHareketleri` (süreler, odak, zafer yörüngesi, sarsıntı birleştirici) |
| `Assets/Scripts/Savas/Kamera/` (`Korant.Savas.Kamera`) | `KameraYonetmeni` (`IKameraYonetmeni`): Cinemachine 3 varsa CM; yoksa `SabitKamera` yedeği |
| `Assets/Editor/Savas/EfektKamera/` | `EfektKataloguUretici` (menü: **Korant/Savaş efekt katalogunu üret**), `EfektKameraKurulum` (menü: **Korant/Savaş sahnesine efekt ve kamerayı ekle**) |
| `Assets/_Korant/Savas/Efekt/` | `efekt_eslemesi.json` (üretilmiş), `Seritler/*.png` (22 şerit). Üretici buraya `Malzemeler/`, `Tanimlar/` ve `EfektKatalogu.asset` yazar. |
| `Packages/manifest.json` | `com.unity.cinemachine: 3.1.7` |
| `unity/tools/EfektTest/` | `efekt_eslemesi.mjs` (web → JSON çıkarıcı), net8 test (`Program.cs`) |

## Efekt hattı

1. `node unity/tools/EfektTest/efekt_eslemesi.mjs` web kaynaklarını okur ve `efekt_eslemesi.json` dosyasını yazar. `--denetle` yalnızca kontrol eder. Okunan kaynaklar (salt okunur):
   - `oyun-son` içinden: skills, STATUS, COMPANIONS, WEAPON_FX, fx-table, p35-fx-dizin
   - metin olarak: `fx.js`, `combat.js`, `savas-kamera.js`

   Bir regex eşleşmezse betik sessiz geçmez, hata verir. 22 şerit PNG'si `varlik_listesi.json` içindeki sha256 ile doğrulanıp kopyalanır.
2. Unity'de **Korant/Savaş efekt katalogunu üret** menüsü JSON'dan şunları üretir:
   - doku içe aktarma ayarları (mip yok, Clamp)
   - malzemeler: şerit başına toplamalı, ortak parçacık ve duman
   - `Tanimlar/*.asset` ve `EfektKatalogu.asset`

   Varlıklar yerinde güncellenir, böylece GUID'ler korunur. Elle ayarlanmış `kademeler` değerleri yeniden üretimde korunur.
3. Oynatma sırasında `EfektKatalogu.TabloKur` bir `EfektCozumTablosu` kurar. Çözüm sırası:
   - tam anahtar
   - aile varsayılanı (`hazirlik:x` → `hazirlik`; `dmg.efx` → `dmg`)
   - genel varsayılan

   Hiçbir şey sessizce düşmez. Her eksik anahtar bir kez uyarılır ve `EksikAnahtarSayisi` ile `VarsayilanaDusmeSayisi` sayaçlarına yansır. "Bilerek boş" anahtarlar (görseli olmayan web beceri adımları) tam eşleşme sayılır ve hiçbir şey oynatmaz.

### `EfektOynatici`

- **Havuz.** `Awake` her tanımı ısıtır; havuz boyutu `min(eszamanli, kademe bütçesi)`, en fazla 12. Savaş sırasında Instantiate yapılmaz. Havuz doluysa aynı tanımın en eski örneği yeniden kullanılır.
- **Görsel.** Şeritler Particle System + Texture Sheet Animation (Grid, tek satır, `kare` sütun) ile oynatılır.
  - Parçacık biçimleri: kıvılcım, patlama, halka, yükselen, düşen, toz, aura, içe çekim, yörünge.
  - Malzemeler ortak kullanılır. URP Particles/Unlit, toplamalı; duman için alfa. Renk MPB `_BaseColor` ile verilir.
- **Mermi.** `vurus:*` için mermi türleri top, ok ve gökten.
  - Dönen süre `Varis + ekBekleme` olur, `EnUzunMermi` = 1.2 ile sınırlanır.
  - Web değerleri: büyü 0.34 s, ok 0.26 s, büyük ok 0.18 s, gökten 0.4 s (+ 0.2 s şimşek bekleme).
  - Diğer anahtarlar efektin bitiş süresini döndürür.
- **Hız.** `HizDegisti` → `simulationSpeed` ve iç saat. Bütün süreler 1x saniyedir. `HepsiniDurdur` her şeyi havuza geri alır.
- **Kalite kademesi.** `QualitySettings.GetQualityLevel()` izlenir. `KaliteYonetici` Assembly-CSharp içinde olduğu için asmdef'ten başvurulamaz.

  | Kademe | Parçacık çarpanı | Eşzamanlı efekt | Işık |
  |---|---|---|---|
  | Düşük | ×0.5 | 4 | 0 |
  | Orta | ×0.75 | 6 | 1 |
  | Yüksek | ×1 | 8 | 2 |

  Bütçe aşılınca en eski efekt erken söner. Kademe düşerse fazlalık hemen kapanır.
- **Isıtma maliyeti.** Düşük kademede 206 örnek / 416 PS; Orta ve Yüksek kademede 210 örnek / 422 PS. Hepsi pasif GameObject olarak bekler.
- **Boss girişi.** Boss veya kaptan birimde `giris` anahtarı `giris.boss` olarak oynar.

## Kapsam (web eşlemesi)

- **JSON.** 476 anahtar (122'si bilerek boş), 65 tanım, 29 aile varsayılanı, 22 şerit. Genel varsayılan: `genel`.
- **Gerçek akışlar.** 102 savaş, 20 335 `Oynat` çağrısı, 150 farklı anahtar:
  - 126 anahtar tam ve görselli (17 461 çağrı)
  - 24 anahtar bilerek boş (2 874 çağrı)
  - **0 anahtar aile varsayılanına, 0 anahtar genel varsayılana düştü**
- **Kuramsal uzay** (bütün beceriler, durumlar, yoldaşlar ve silahlar):
  - 331 tam görselli
  - 120 bilerek boş
  - 72 aile varsayılanına düşen: 13 `resist:*`, 13 `ward:*`, 22 `tick:*`, 24 `pet:*`. Motor bu anahtarları bugün üretmez.
  - 0 genel varsayılana düşen
- **Türetilen tanımlar** (webde görseli yok, Unity için eklendi): `mana.yakma`, `silah.{flame,genel,glacier,lightning,poison}`, `zafer`.
- **Budanan tanımlar** (kullanan anahtar yok): `hazirlik.dark`, `hazirlik.holy`, `vurus.buyu.dark`, `vurus.buyu.holy`, `vurus.meteor.dark`, `vurus.meteor.holy`.

## Kamera

`KameraYonetmeni` üç sanal kamera kullanır: CM Genel, CM Odak ve CM Zafer.

- **Genel.** Kadraj iki tarafın bütün yuvalarını ve boss'u, sabit bakış yönüyle kapsar. FOV en-boy oranından hesaplanır:

  | En-boy | FOV |
  |---|---|
  | 21:9–18:9 | 33.9° |
  | 16:9 | 36.8° |
  | 16:10 | 40.6° |
  | 3:2 | 43.1° |
  | 4:3 | 47.9° |

  Güvenli alan: üstte %12 HUD, altta %18 beceri çubuğu, yanlarda %3. Ölçülen 52 noktanın hepsi her oranda içeride. FOV 58°'yi aşmaz; aşması gerekirse kamera geri çekilir (1:1'de 0.75 m). En-boy oranı değişince kadraj yeniden hesaplanır. Açılış geçişi 1.6 s, geri dönüş 0.55 s.
- **Odakla(birim).**
  - Normal: yaklaşma k 0.35, yakınlaşma 0.12, saldıran tarafa 5.5° yaw, geçiş 0.45 s.
  - Boss: k 0.25, 0.06, 3°, geçiş 0.7 s.
  - `null` gelirse Genel çalışır.
- **Sarsinti(siddet).** Impulse Source (Bump, 0.25 s) ile verilir; ölçek 0.16. Kaynakları iki tane:
  - Çekirdeğin doğrudan çağrıları: kritik 0.5 ve diğerleri 0.6 / 1.
  - Tanımların `sarsinti` alanı (web değerleri): meteor 0.45, boss girişi 0.45, tepinme 0.4, patlatma 0.25. Mermi varsa varışta, yoksa başlangıçta tetiklenir.

  Aynı 0.12 s pencere içindeki istekler birleştirilir (en çok 1.2), böylece üst üste binmez.
- **Zafer.** Kazanan birimler merkezlenir; kazanan yoksa bütün birimler. Kamera ×0.72 yaklaşır ve en çok 22° salınan, 14 s periyotlu yörüngede döner. Geçiş 1.1 s.
- **Süre ölçeği.** Bütün geçişler `max(0.08, süre / hız)` ile ölçeklenir; örneğin 3x hızda odak 0.15 s. Çekirdek `timeScale` kullanmadığı için Brain `IgnoreTimeScale` kapalı kalır.
- **Cinemachine yoksa.** Asmdef'teki `versionDefines` ile `KORANT_CINEMACHINE` tanımlanmaz. Çağrılar `SabitKamera`'ya iletilir ve FOV yine en-boy kadrajından gelir.

### Neden Cinemachine 3.1.7

- Unity 6000.0 ile uyumlu: paket `unity: 2022.3` ister, bağımlılıkları splines 2.0.0 ve imgui.
- Kullanılan API (`CinemachineCamera.Lens`, `PrioritySettings`, `CinemachineBrain.DefaultBlend`, `CinemachineImpulseSource/Listener`) 3.1.7 ile 3.1.8 arasında birebir aynı; kaynak karşılaştırıldı.
- 3.1.8 yalnızca birkaç haftalık ve kayıt defterinde yayımlandığı doğrulanamadı. 3.1.7 daha güvenli sabitleme.
- 3.0.x eski bir dal; 2.x API'si (`CinemachineVirtualCamera`) farklı.

## Unity'de ilk açılış

1. Projeyi açın. Package Manager Cinemachine 3.1.7'yi çözer ve `packages-lock.json` güncellenir; bu dosyayı da commit edin.
2. **Korant/Savaş sahnesini kur** menüsünü çalıştırın (çekirdek). Sahne zaten varsa bu adımı atlayın.
3. **Korant/Savaş efekt katalogunu üret** menüsünü çalıştırın.
4. **Korant/Savaş sahnesine efekt ve kamerayı ekle** menüsünü çalıştırın. Bu adım:
   - `SavasDemo.unity` sahnesini açar
   - `KameraYonetmeni` ve `EfektOynatici` nesnelerini kurar
   - `efektKancasi` ve `kameraKancasi` alanlarını atar
   - sahneyi kaydeder

   **Not:** Çekirdek kurulumu sahneyi sıfırdan yarattığı için 2. adım her çalıştırıldığında bu menü de yeniden çalıştırılmalıdır.
5. Play. Console'da `EfektOynatici: '<anahtar>' katalogda yok` uyarısı çıkmamalı.

## Testler

```
node unity/tools/EfektTest/efekt_eslemesi.mjs --denetle    # JSON güncel mi
dotnet run --project unity/tools/EfektTest -c Release       # 2738 denetim, SONUÇ: GEÇTİ
dotnet run --project unity/tools/SavasTest -c Release       # çekirdek, GEÇTİ olarak kalmalı
```

EfektTest şunları denetler:

1. JSON güncelliği
2. Çözüm sırası ve ayırmasızlık
3. Gerçek savaş anahtarları
4. Kuramsal kapsam
5. Havuz ve bütçe
6. En-boy kadrajı
7. Hız ölçeği
8. Odak, zafer ve sarsıntı

Unity derlemesi yerine, Cinemachine 3 taslaklarıyla iki çeşit derlendi: Cinemachine'li (`KORANT_CINEMACHINE`) ve Cinemachine'siz. Runtime ve editor asmdef'lerinin hepsi 0 hata, 0 uyarı verdi. Derleme projeleri depo dışında tutuldu.

## Doğrulanamayanlar ve riskler

- Unity 6 içinde gerçek içe aktarma, URP shader görünümü, parçacık görünümü ve performansı, Cinemachine geçişlerinin hissi çalıştırılarak doğrulanmadı.
- Taslak derleme eski UnityEngine/UnityEditor dll'leriyle yapıldı.
- Kayıt defteri vekil sunucuda 403 verdi; 3.1.7'nin indirilebildiği yalnızca GitHub sürüm etiketinden çıkarıldı.
- Yaklaşık 420 pasif ParticleSystem açılışta ısıtılıyor. Düşük uçlu mobilde yükleme süresi ölçülmeli.
- Şerit PNG'leri toplam 7.6 MB.

## Çekirdekte görülen boşluklar (dokunulmadı)

- `dmg` anahtarı element taşımıyor ve "absorb" (kalkan emme) anahtarı yok. Bu yüzden webdeki kalkan görseli eşlenemedi.
- `Odakla(birim)` hamle türünü (saldırı, beceri, usta) ve hedefleri bilmiyor. Webdeki ayrı süreler (0.38 / 0.6 / 0.85) tek odak süresine indi.
- `Zafer()` kazanan tarafı parametre olarak almıyor; `SavasYonetmeni.Durum` üzerinden okunuyor.
- `VurusAni` yalnız odak hedefe çağrılıyor. Çok hedefli meteor tek mermi gösteriyor.
- `SavasZamanlamasi.EnUzunMermi` bir örnek alanı (statik değil). Efekt tarafı 1.2 değerini kopyalıyor.
- `SAVAS_CEKIRDEK.md` içindeki "Bilinmeyen anahtar sessizce yok sayılabilir" ifadesi, "sessiz düşme yok" kuralıyla çelişiyor. Efekt tarafı eksikleri sayıp uyarıyor.
