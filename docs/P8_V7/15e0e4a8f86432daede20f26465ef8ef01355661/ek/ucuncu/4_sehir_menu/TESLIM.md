# UT4 · Şehir, harita, Diyar, yerleşim, defter ve klavye (iki halk)

- Unity tabanı: `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9` (detached worktree `aj4`). Web tabanı `15e0e4a8` yalnız okundu.
- Commit, push ve dal yok. Bütün kayıtlar sentetik geçici dünyadan; gerçek oyuncu kaydı yok.

## Yamalar ve sıra

| Sıra | Yama | Tür | Değişen yollar | Bağımlılık |
|---|---|---|---|---|
| 1 | `UT4_taslak.patch` | ürün | `Assets/Scripts/Motor/DefterDuzeni.cs`, `Sahne/YerelGiris.Defter.cs`, `Sahne/YerelGiris.Topluluk.cs` | yok |
| 2 | `UT4_kral_otagi.patch` | ürün | `Sahne/YerelGiris.Harita.cs` | yok (Fable ayrıca seçebilir) |
| 3 | `UT4_test_sehir.patch` | test | `unity/tools/SehirDokunmaTest/{SehirDokunmaTest.csproj,Program.cs}` | tabanda derlenir; U4-1 tabanda düşer, yama 2 ile geçer |
| 4 | `UT4_test_taslak.patch` | test | `unity/tools/SehirDokunmaTest/TaslakTest.cs` | yama 1 ve 3 gerekir (`DefterDuzeni.TaslakKorunur`) |

İş 7 yaması (`../7/UT7_test_topluluk.patch`) yalnız yeni `unity/tools/ToplulukYerelTest/` dizinini ekler; UT4 ile ortak dosya yok. Beş yama 1→2→3→4→UT7 sırasıyla temiz tabana `git apply --check` + `git apply` ile uygulandı, iki test projesi yeniden koşuldu (aşağıda).

## Bulgular (dosya:satır, taban 0d9687f6)

1. **Orta · Reddedilen klan adı taslağı siliniyordu.** `YerelGiris.Defter.cs:847` ret dalında `Doldur()` çalışır; taslak yalnız `chat.send` için geri açılır (`:849`). Klan kurma yazısı `name-taken`/`bad-name` ile reddedilince oyuncu ad yazısını yeniden açtığında `YerelGiris.Topluluk.cs:154` `girdi.text=""` adı siler; ret mesajı da sohbet kanalı dışında kaybolur. Motor tarafı doğru: Akçe düşmez, üyelik değişmez (U4-3). **Düzeltme (UT4_taslak):** saf kural `DefterDuzeni.TaslakKorunur(tur,kod,bolum,yazidan)` — sohbet yalnız kendi `sohbet:` kanalında, klan adı yalnız yazı alanından gelen ve ad ile ilgili retlerde (`bad-name`, `name-taken`) geri açılır; `Secenek.taslak` (NonSerialized) yalnız `YaziyiIsle` içinde işaretlenir, başlık `yaziBasligi` ile korunur. Ekonomi/kural değişikliği yok. Akış izlendi: `YaziyiIsle` (`Topluluk.cs:182-230`) aynı `Secenek x` örneğini `OnayIste` → `bekleyen.Ac(x)` (`Defter.cs:780`, `Motor/Canta.cs:287 TekOnay` referans saklar) → `OnayUygula` → `Uygula(bekleyen.Al())` ile taşır, `taslak=true` korunur; `alanTuru` ve `kurulusOnayi` yalnız `YazAc` içinde atanır (`Topluluk.cs:146,148`), `Doldur()` bunlara dokunmaz; `girdi.text` yalnız `YazAc`'ta temizlenir.
2. **Orta · Kral Otağı levhası Destan açıyordu.** `YerelGiris.Harita.cs:136` `case "clanhq": Ac("destan")`; `:55` kral penceresinde ayrıca "Otağ ve Hazine" düğmesi. Web: `oyun-son/js/ui-hub.js:52` `{ id: 'clanhq', name: 'Kral Otağı', act: 'otag' }`, kral diyaloğu son düğmeleri Destan/Emrindeyim; `docs/fable/HUD_V21.md:89` "Kral Otağı levhası | building#clanhq | pencere Otağ". Unity'nin kendi açıklaması da (`Harita.cs:209`) "Kral … otağı". **Düzeltme (UT4_kral_otagi):** `clanhq → Ac("otag")`, kral penceresindeki düğme "Destan" → `Ac("destan")` (alan adı `kralDestan`). Destan girişi kaybolmaz: kral levhası başkentte koşulsuzdur (`Motor/SehirHaritasi.cs:16`, iki halk, bütün öğretici adımları, klansız/klanlı — U4-1 sınar), ana görevin Destan adımları (`anagorev.js:91,105`) izleyiciden doğrudan `destan` sayfasına gider (`Motor/DunyaMotoru.Diyar.cs:88`), savaş dönüşü yolu sürer (`Defter.cs:727`, `Savas.cs:225`). `Motor/` ve JS'te `clanhq`'yu Destan beklentisiyle hedefleyen öğretici/görev yok (grep).
3. **Düşük (gözlem, düzeltilmedi) · 500×300 altı güvenli alan.** `Motor/SehirHaritasi.cs:81-82` `Serit` en az 500×300 varsayar; 568×320 ekranda alt jest çubuğu güvenli yüksekliği 292'ye indirirse levha 42,8 px olur (44 altı). Keşif bulanık testi: 254016 durumda istisna yok; ≥500×300 güvenli alanda ihlal 0; daha küçükte 5364 ihlalin hepsi yalnız 44 px oranı (çakışma/taşma 0). Gerçek telefonlarda olası değil; düzeltme önerilmedi.
4. **Düşük (gözlem) · Diyar'dan dönüşte HUD bir an eski kalabilir.** `YerelGiris.Akis.cs:93` `HaritaAc(...)` ve `:100` `diyar.SetActive(true)`, `PayeOku`/`SehirOku` (`:117`, `:119`) bitmeden çalışır; karakter değiştirilmişse ad/Akçe/şerit dokusu kısa süre önceki karakterden görünebilir. Veri yazmaz (U4-4 eski yanıtın çizilmediğini motor düzeyinde kanıtlar). Editörsüz doğrulanamadı → Play Mode adımı P4-3.
5. **Düşük (tasarım gözlemi) · Dış dokunma açık yazıyı kapatır.** `YerelGiris.Defter.cs:168` `BosTus(defter.transform,KapatDefter)`: yazı alanı açıkken defter dışına dokunmak taslağı kaybettirir. Ürün kararı gerektirir, değiştirilmedi.
6. **Düşük (şüphe) · Dönem sınırında açık yazı.** `DonemYenile` (`Defter.cs:425`, çağrılar `:628`, `:631`, `Topluluk.cs:28`) yazı alanının açık olup olmadığına bakmaz; Otağ ferman/ulufe taslağı dönem değişiminde kaybolabilir. Editörsüz doğrulanamadı → P4-4.

Çürütülen hipotez: klandan atılma/kabul sonrası haritada eski Oba rotası kalmıyor; ping üyeliği eşitliyor (`clanrules.js after`), oturum içi değişiklik `Uygula → HaritaAc(p)` (`Defter.cs:912`) yolundan geçiyor. U4-1 klansız `k_*` → `klan`, klanlı `k_*` → kendi sayfası.

**Derleme sınırı:** iki ürün yamasındaki `Sahne/YerelGiris.*.cs` değişiklikleri (MonoBehaviour) Unity olmadan derlenmedi; yalnız `Motor/DefterDuzeni.cs` test projesinde derlendi. Değişiklik küçük ve kapsamdaki değişkenler (`s`, `r`, `bolum`, `x`, `konu`) elle doğrulandı; Unity derlemesi ve P4-1/P4-2 Astra'da.

## Yeni testler (`unity/tools/SehirDokunmaTest`)

- **U4-1** `YerSec` kaynaktan ayrıştırılır (20 kimlik); Unity'den bağımsız web tablosuyla (`ui-hub.js`) eşlenir; kral penceresinde yalnız kralda görünen Destan düğmesi aranır; kral levhası 2 halk × 5 öğretici adımı × klansız/klanlı her durumda başkentte tek; görev izleyicisinin `destan` yolu; iki halk × üç yer × iki öğretici durumunda 106 levha, haritada olmayan ölü `case` yok; iki halkta 54 gerçek menü açılışı (`DunyaMotoru.Menu`, boş pencere/undefined/NaN yok), klansız/klanlı Oba yolları, geçit hedefleri.
- **U4-2** 19 ekran (568×320 … 3200×1440, telefon/tablet), 7 asimetrik pay deseni (tek yan çentik, jest çubuğu, tablet çubuğu), 3 resim oranı, 3 kaydırma, menü yönü, sohbet, izleyici: 99792 yerleşimde şeride taşma, güvenli alan dışı, 44 px altı, levha-levha ve levha-izleyici çakışması 0.
- **U4-3** `TaslakKorunur` tablosu + gerçek motor retleri (`name-taken`, büyük harf `name-taken`, `Ay`/` a ` `bad-name`), Akçe ve üyelik değişmez, düzeltilmiş adla tek ödeme (15000→10000), iki halk.
- **U4-4** `YerelDunya`: 24 okuma + `tut.skip` + `hud` kuyruktayken `YeniEkran`; FIFO gereği öndeki okuma iptal edildiyse arkadaki atlama ve şehir yanıtı çalışmamalı; eski ekrandan yeni komut `InvalidOperationException`; yeni karakter ve şehir başlığı doğru; ilk karakterin öğreticisi kendiliğinden atlanmadı.

## Komutlar ve çıkış kodları (hepsi `nice -n 19`, depo kökünden)

| Komut | Durum | Çıkış | Sonuç |
|---|---|---|---|
| `dotnet run --project unity/tools/SehirDokunmaTest -c Release` | yalnız UT4_test_sehir (önce) | 1 | 2 geçti, 1 düştü: `U4-1 … Web eşliği clanhq beklenen otag gelen destan` |
| `dotnet build unity/tools/SehirDokunmaTest -c Release` | + UT4_test_taslak, ürün yok | 1 | `CS0117 DefterDuzeni … TaslakKorunur` (beklenen bağımlılık) |
| `dotnet run --project unity/tools/SehirDokunmaTest -c Release` | 4 yama (sonra) | 0 | 4 geçti, 0 düştü (≈7–24 sn) |
| aynı, beş yama 1→UT7 temiz tabana uygulandıktan sonra | sonra | 0 | 4 geçti; U4-4 iptal 24/24 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --harita` | sonra | 0 | T37 31104 güvenli yerleşim |
| `… MotorTest -- --oturum` | sonra | 0 | eski ekran, FIFO GEÇTİ |
| `… MotorTest -- --oyuncu-turu` / `--rehber` | sonra | 0 / 0 | T17/T40 |
| `… MotorTest -- --topluluk` | sonra | 0 | T24/T45 |
| `… MotorTest -- --diyar` / `--otag` / `--destan` | sonra | 0 / 0 / 0 | |
| `… MotorTest -- --klan` / `--klan-yetki` | sonra | 0 / 0 | |
| `dotnet test unity/tools/ArayuzTest` | sonra | 0 | 231 geçti, 0 düştü |

Taban (yama öncesi) MotorTest `--harita --klan-yetki --klan --topluluk --diyar` çıkış 0 (önceki koşu).

## Olumsuz kontroller (geçici bozuldu, test düştü, geri alındı — `git diff` temiz)

| Kod | Geçici bozma | Test | Sonuç |
|---|---|---|---|
| N1 | `TaslakKorunur` klan dalı `false` | `--taslak` | çıkış 1 · `Klan adı reddi bad-name` |
| N2 | `YerelDunya.cs:148` çalışma anı ekran denetimi kaldırıldı | `--gecikme` | çıkış 1 · `Kuyrukta hiçbir eski okuma iptal edilmedi` |
| N3 | `SehirHaritasi.cs:96` `44/boy` → `40/boy` | `--alan` | çıkış 1 · `44 px altı 568×320 …` |
| N4 | `YerSec` içinden `case "k_av"` silindi | `--harita` | çıkış 1 · `YerSec ayrıştırılamadı · 19` |
| N0 | taban `clanhq → destan` (gerçek kusur) | `--harita` | çıkış 1 (yukarıda "önce") |

## Mevcut kapsam (baştan yapılmadı)

| Yol | Test | Sonuç |
|---|---|---|
| `unity/tools/MotorTest/HaritaTest.cs` | `--harita` T37 (6 şehir düğmesi, simetrik pay 31104 yerleşim, 44 px) | 0 |
| `unity/tools/MotorTest/MenuTest.cs` | `--oyuncu-turu`, `--rehber` (şehir menüleri, öğretici) | 0 |
| `unity/tools/MotorTest/YerelTest.cs` | `--oturum` T09 eski ekran, gecikmiş yanıt | 0 |
| `unity/tools/MotorTest/DiyarTest.cs` | `--diyar` | 0 |
| `unity/tools/MotorTest/ToplulukTest.cs` | `--topluluk` sohbet taslağı/kanal | 0 |
| `unity/tools/ArayuzTest` | `YaziGirisiTestleri` ve diğer 231 NUnit | 0 |

Yeni testler yalnız eksikleri kapsar: asimetrik çentik/jest çubuğu, web eşliği, klan adı taslağı, kuyruktaki şehir/öğretici komutu.

## Play Mode adımları (Astra · Editör gerektirir, burada "geçti" sayılmadı)

- **P4-1 Taslak:** Sentetik iki karakter, aynı halk, Sv25, 15000 Akçe; A "Ay Işığı" klanını kurar. B ile Sosyal → Klan kur → "Ay Işığı" yaz → onayla. Beklenen: ret bildirimi, yazı alanı açık, "Ay Işığı" yerinde, Akçe 15000. "Ay" → aynı. "Ay Işığı İki" → kurulur, Akçe 10000. Sohbet `chat-fast` reddi yalnız aynı kanalda açık kalır.
- **P4-2 Kral Otağı:** Başkent, iki halk: büyük çadır (Kral Otağı) levhası → Otağ penceresi; kral levhası → kral penceresinde "Destan" düğmesi Destan sayfasını açar; geri/dış dokunma kral penceresini kapatır, çift basma ikinci pencere açmaz.
- **P4-3 Eski HUD:** Elentha karakteriyle şehir → karakter seçimi → Kragmir karakteri → Diyar → şehre dön. Beklenen: hiçbir karede Elentha adı/Akçesi/şerit dokusu görünmez (gözlem 4).
- **P4-4 Dönem sınırı:** Otağ fermanı yazarken sistem saatini dönem sınırının 5 sn öncesine al; sınır geçince taslak korunuyor mu (gözlem 6).
- **P4-5 Çentik:** 568×320 ve 667×375, sol çentik + alt jest çubuğu (Device Simulator güvenli alan); levhalar ≥44 px, şerit ve izleyiciyle çakışmaz; iki halk.

## Açık kalanlar

Gözlem 3–6 ürün/Play Mode kararı bekler. Gerçek giriş, Android köprüsü ve fiziksel cihaz Astra'nın alanı; girilmedi.

## Fable bağımsız yeniden doğrulama (temiz kopya, 0d9687f6)
- Beş yama sırayla (UT4_taslak → UT4_kral_otagi → UT4_test_sehir → UT4_test_taslak → ../7_sosyal_klan/UT7_test_topluluk) `git apply --check` 0 ve `git apply` 0.
- Sonra: `dotnet run --project unity/tools/SehirDokunmaTest -c Release` 0 → 4 geçti (`fable_temiz_kopya_sonra.log`).
- Önce: yalnız `UT4_kral_otagi` geri alınınca çıkış 1 → `U4-1 … Web eşliği clanhq beklenen otag gelen destan` (`fable_temiz_kopya_once_kral_otagi_yok.log`).
- Web eşliği Fable tarafından kaynakta görüldü: `oyun-son/js/ui-hub.js:52` `{ id: 'clanhq', name: 'Kral Otağı', act: 'otag' }`.
- `Sahne/` değişiklikleri Unity Editör olmadan derlenmedi: Astra Unity derlemesi + P4-1…P4-5 Play Mode adımları. Geliştirici kanıtıdır, bağımsız kabul değildir.
