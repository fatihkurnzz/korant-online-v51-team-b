# Üçüncü tur · İş 1 · Savaş HUD — teslim UT1 (yalnız test; düzeltme gerektiren kusur bulunmadı)

- Uygulanacağı SHA: `unity/v51-astra-27d44a44` **`0d9687f6045add6a3a6e36d7807ea4efbfb6bef9`**. Yama sırası: bağımsız (başka yamaya bağlı değil).
- Yama: `UT1_savas_hud_testleri.patch` — tek yeni dosya `unity/tools/SavasArayuzTest/Testler/UcuncuTurHudTestleri.cs`. Mevcut test ve
  ürün dosyalarına dokunmaz (proje `Testler/*.cs` dosyalarını kendisi derler).
- Katman: saf C# geometri/metin kuralları (`Korant.Savas.Arayuz.Saf`). **Ekran kanıtı değildir**; Editör/Play Mode bu ortamda yok.

## Komutlar ve çıkış kodları (temiz kopya, `git worktree add --detach … 0d9687f6`)
| Adım | Komut | Sonuç |
|---|---|---|
| denetim | `git apply --check UT1_savas_hud_testleri.patch` | 0 |
| uygulama | `git apply UT1_savas_hud_testleri.patch` | 0 |
| önce | `dotnet test unity/tools/SavasArayuzTest -c Release` (yamasız) | 116/116 geçti, çıkış 0 |
| sonra | aynı komut (yamalı) | 134/134 geçti, çıkış 0 (+18 yeni) |
| olumsuz kontrol | `MobilSavasDuzeni.Birincil` yüksekliği 44→30 ve `hiz` tampon kapasitesi 8→1 (geçici, geri alındı) | 3 yeni test düştü (800×480 dpr1, 1280×720 dpr1, KalipTamponaSigar), çıkış 1 |

## Yeni kapsam (mevcut testte olmayan)
- `YeniOlculerdeKontrollerVeKartlar`: 800×480 ve 1280×720 (dpr 1/2/3), 667×375 dpr 2/3; solda/sağda/iki yanda çentik, alt ev çubuğu, tablet üst
  kesiği. Mevcut `MobilYerlesimTestleri.KontrollerVeKartlar` denetimi bu girdilerle çağrılır: her öğe güvenli alan içinde, dokunulabilirler
  ≥ 44 fiziksel px, örtüşme yok (çıkış, hız, oto iksir, otomatik, kartlar, dalga, boss, Saldır/Kullan, Ayrıntı, beceri bilgisi, duyuru,
  Kapat, Etkiler, Etkiler paneli, 8 beceri yuvası).
- `AltDugmeGorunumuVeDokunmaAyni`: alt düğmelerin görünen dikdörtgeni ölçekli düzen genişliğinden türetilir, ≥ 44 px (568/540 dar dahil).
- `KalipTamponaSigar`: `KarakterYazici` taşanı **sessizce keser**; dokuz sayı kalıbı en kötü değerle bileşen tamponuna sığar
  (kilit seviyesi, Sv, hedef alt satırı, boss yüzdesi, dalga, hız, can/mana/çubuk yazıları). Jetonda bileşen/parça adı değişirse düşer.

## Mevcut testte zaten kapsanan (yeniden yazılmadı)
| İstenen | Yol | Sonuç (yamasız koşu) |
|---|---|---|
| 667×375, 568×320, 500×300…2340×1080, çentikli kesikler | `MobilYerlesimTestleri.KontrollerVeKartlar` (17 durum), `AltSiraGecisleri` (345 genişlik) | geçti |
| Sonuç düğmeleri, dokunma alanı alt sınırı | `MobilYerlesimTestleri.SonucDugmeleri` | geçti |
| Düşük can, değişiklik bayrakları | `JetonVeModelTestleri.DegisiklikBayraklariVeDusukCan` | geçti |
| Kilitli/seçili/bekleme durum önceliği | `JetonVeModelTestleri.BeceriDurumOnceligi` | geçti |
| Hedef seçimi/değişimi (dokunuş) | `SavasDokunusuTestleri` | geçti |
| Saldır/Kullan yönergesi, uzun hedef adı | `MobilYerlesimTestleri.BeceriYardimi` | geçti |

## Kod incelemesi (düzeltme gerekmedi)
- Çift işlem: `SavasArayuzu.Gonder` her gönderimde `_istek`/`_geriCagri`yı sıfırlar; ikinci dokunuş `BirincilKullan`/`HedefTiklandi`/`IksirTiklandi`
  başındaki boş istek denetiminde döner. Otomatik açılırken bekleyen istek bir kez `Gonder(null)` ile kapanır.
- Kilitli yetenek: kilitli yuvalarda `_yuvaSecenek` −1, `BeceriTiklandi` döner; `interactable = Tiklanir(Durum)`.
- 2× hız: `HizDegistir` yerel kayıtta `HizSerbest` değilse döner; düğme `interactable` aynı bayrakla.
- Uzun Türkçe yazı: TMP otomatik boyut, alt sınır düğmede 12 px, taşmada üç nokta (`HudParcasi`); okunmaz küçültme yok.

## Unity'de açık kalan (Astra, Play Mode)
1. 800×480 ve 1280×720 yatay, Cihaz Simülatöründe çentikli bir profil: Saldır, Otomatik, Oto İksir, Hız düğmelerine dokun; görünen düğme ile
   tepki veren alan aynı yerde mi. Beklenen: her biri tek işlem, ikinci hızlı dokunuşta ikinci gönderim yok.
2. Sv. 5 kilitli yetenek ("Atılma", `kilit_seviye` "Sv. 5"): yazı tam görünür, dokunuş etkisiz.
3. Hedef değişimi: iki rakip, birine sonra diğerine dokun; halka ve hedef kartı son seçimi gösterir.
4. Can %20 altı: düşük can görünümü; 2× hız kayıtta kapalıysa düğme pasif.
