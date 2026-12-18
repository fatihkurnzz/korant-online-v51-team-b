# UT5 · İş 5 — Görev ve profil (Unity kesiti, saf C# + Jint)

- Taban: `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9` (dal `unity/v51-astra-27d44a44`), çalışma kopyası `scratchpad/aj5` (ayrık worktree). Commit/push/dal yok.
- Web karşılaştırma tabanı (yalnız okundu): `15e0e4a8…` `oyun-son/`.
- Bellekten bilgi kullanılmadı.

## Yamalar ve sıra

| Sıra | Dosya | İçerik | Bağımlılık |
|---|---|---|---|
| 1 | `UT5_test_gorevProfil.patch` | Yeni ayrı proje `unity/tools/GorevProfilTest/` (csproj, Program.cs, Oyun.cs, Agac.cs, YonlendirmeTest.cs, BasarisizlikTest.cs, ProfilYuvaTest.cs, Is3KayitTest.cs, Olumsuz.cs). Motor/*.cs bağlantıyla, Jint 4.18.2. | yok |
| 2 | `UT5_duzeltme_klan_kur.patch` | Ürün düzeltmesi: `unity/KorantKesit/Assets/Scripts/Motor/DunyaMotoru.Klan.cs` `klanBul` sonuna 2 satır (yorum + "Klan kur" satırı). | 1 olmadan da uygulanır; testin geçmesi için gerekir |

Mevcut test giriş dosyaları (`unity/tools/MotorTest/*`) ve mevcut testler değişmedi. Ortak kural dosyaları (`StreamingAssets/js/shared/*`) değişmedi.

**Ortak ürün dosyası uyarısı:** `DunyaMotoru.Klan.cs` klan/sosyal alanıdır (aj4 şehir/menü+sosyal ile çakışabilir). Değişiklik yalnız `klanBul` fonksiyonunun `return`'ünden önce eklenen iki satırdır; teslim3/2 yaması bu dosyaya dokunmuyor (yalnız `Sahne/YerelGiris.Topluluk.cs`). Birleştirmede aj4 yamasıyla aynı bölgeyi değiştirip değiştirmediğine bakın.

## Komutlar ve çıkış kodları (depo kökünden; hepsi `nice -n 19`)

| Komut | Ağaç | Çıkış | Sonuç |
|---|---|---|---|
| `dotnet build unity/tools/GorevProfilTest -c Release` | 0d9687f6 + yama 1 | 0 | derlendi |
| `dotnet run … GorevProfilTest -- --yonlendirme` | 0d9687f6 + yama 1 (**önce**) | **1** | `SONUÇ: KALDI · m15 Klan kur` |
| `dotnet run … GorevProfilTest -- --yonlendirme` | + yama 2 (**sonra**) | **0** | GEÇTİ |
| `dotnet run … GorevProfilTest` (bayraksız; İş 3 değişkenleriyle) | yama 1+2 | 0 | 16 bölüm satırı GEÇTİ + 2 GÖZLEM satırı + 29 İş 3 kaydı, ~75 sn |
| `dotnet run … GorevProfilTest -- --is3` (değişkensiz) | yama 1+2 | 0 | `UT5-G … ATLANDI` |
| `dotnet run … GorevProfilTest -- --olumsuz` (İş 3 değişkenleriyle) | yama 1+2 | 0 | 7/7 bozma yakalandı |
| `dotnet run … GorevProfilTest -- --olumsuz` (değişkensiz) | yama 1+2 | 0 | 6/6 yakalandı, İş 3 bozması ATLANDI |
| `dotnet run … MotorTest -- --klan --klan-yetki --topluluk --bildirim --siralama --ana-gorev --gorev --profil --uzman --meydan --diyar --erisim` (her biri ayrı) | yama 1+2 (son hâl) | 0 ×12 | klan sayfasını açan/satır sayan mevcut testler (KlanTest, KlanYetkiTest, BildirimMerkeziTest) dahil, düzeltmeden sonra geçiyor |
| `dotnet run … MotorTest -- --ana-gorev --gorev --profil --uzman --destan --basarim --meydan --canta --iksir` | 0d9687f6 (düzeltmesiz) | 0 ×9 | mevcut kapsam (aşağıda) |
| `git apply --check` yama 1, sonra yama 2 | temiz 0d9687f6 | 0, 0 | uygulanan ağaç çalışılan ağaçla aynı (index satırları dışında birebir) |

İş 3 kayıtları yamaya konmadı; ortam değişkeniyle okunur:
`KORANT_IS3_KAYIT=<ikinci/ kökü>` (içindeki `k_*` dizinleri) ve `KORANT_IS3_EK=<ek kayıt dosyası>` (bu koşuda `ucuncu3/is3/k12/kayit_003_son.json`). Yoksa bölüm "ATLANDI" der, çıkış 0. Not: `ikinci/` altında 8 değil 4 karakter dizini var (k_ocak_agu, k_ocak_savasci, k_sancak_buyucu, k_sancak_otaci) + k12 → 29 kayıt.

## Yeni testler (yalnız boşluklar)

| Bölüm | Ne doğrular |
|---|---|
| UT5-C `--yonlendirme` (ağaç) | 64 tekil düğüm; Adsız (m56) zorunlu kapanışı yalnız `sefer` grubu (19); kapanışta m15/m28 yok; 31 `istege_bagli` görevin bağımlısı yok; m24 ön koşulu m28 içermez; m57–64 kapıları m52/m56; metindeki "(N. seviye" = `mqMinLevel`. |
| UT5-A/B `--yonlendirme` (iki halk) | 64 görevin her biri için: ön koşullar alınmış, seviye = asgari → tek "Git"; hedef web GO tablosuyla aynı (çanta/`asama:0:z`/`sefer`/menü); hedef sayfa gerçekten açılır ve içerik doğru (zindan girişleri, arena rakipleri, klan arama + kurma, Şan Dükkânı, uzmanlık seçimi, Destan bölümü, pazar ya da yaş kilidi, çark, karakter, çanta eşyası, 25 aşama). 21 ana yol görevinde Defter/HUD takibi/Görev özeti aynı hedefi gösterir. Kapalı bölgede `sefer`. 16 seviye kapısında Sv.−1'de Git yok, "Görev hedefi N. seviyede açılır." ve hedef sayfada gerçek kilit. m32/m43: önceki Destan eksikken gerekçe + Destan sayfasında "Önce …"; bölüm bitince tek teslim; ön koşulsuz kilitli + "Önce ·" bağlantısı. |
| UT5-A m15 uçtan uca | Git → `klan` → "Klan kur · 5000 Akçe" → `clan.create` (arayüzdeki YeniKlan biçimi) → akçe düşer, klan kurulur → "Ödülü al" tek kez, ikinci `mq.claim` = `claimed`; klanlı oyuncuya kurma satırı yok. |
| UT5-C isteğe bağlı dallar | Sv. 19 (klan kapalı) ve m15/m28 alınmamışken m24, m32, m33, m56 açılır/teslim edilir, m57–64 kilitsiz. |
| UT5-D `--basarisizlik` | Gerçek Örs sonucu (tohum taraması): `fail` (+4 kalır) ve `drop` (+6→+5) → m05 hazır, tek ödeme (+2 taş), m16/m27/m42 ve diğer 63 görev değişmez. Gerçek Meydan yenilgisi (otomatik savaş, iki halk): `losses=1`, m13 hazır ve tek ödeme, m17 1/3, m34/m55 0, başka görev değişmez. |
| UT5-F `--profil` | (GÖZLEM satırı: aynı kayıtla Sıralama'daki kendi satırı yazdırılır, bkz. Bulgu 2.) Kazanılmamış unvan (`upok`) ve kazanılmamış çerçeve (`ty`) kayıtta olsa bile profil/HUD/unvan listesi/çerçeve listesinde görünmez, seçilemez (`title-locked`, `bad-frame`); yükleme ve web aktarımında ({v:2,dump}) aynı, ham veri korunur; kazanılmış seçimler korunur. 2 halk × 4 sınıf × 2 uzmanlık: uzmanlık seçimi, 12 adımda +5 beceri öğrenme (192 adım) → açık aktif satırlar = `unlockedSkills`; 5 aktif doluyken 168 "Dolu" satırı komutsuz + "Önce bir yetenek çıkar", düzen değişmez, yüklemede korunur; 68 geçersiz `loadout.set` (6 aktif, yinelenen, pasif, başka sınıf, öbür yol) → `bad-loadout`, düzen değişmez. |
| UT5-G `--is3` | 29 İş 3 kaydı web aktarımıyla açılır: 64 görev durumu ağaçla tutarlı, kilitlide "Önce" bağlantıları, seviye/Destan gerekçesi, Git hedefleri açılır; menü gezintisi kaydı (mq, lvl, akçe, yakut, eşya, aşama, destan, başarım, rk, kahraman) değiştirmez. m56 öncesi 4 kayıtta: +120 yakut tek ödeme, m57–64 kilitsiz, Adsız 25. Boss satırı ve önizleme (savaş başlamaz). 5 son kayıtta izleyici "Ana sefer tamam" → ana, Defter sıradaki yan görev (web `ui-hub.js` ile aynı). İş 3'ün kanıtladıkları (m56 `claimed`, m57–64 açık, Destan VIII first=false, 4-25 yeniden giriş) tekrarlanmadı. |

## Olumsuz kontrol

`--olumsuz` ortak kuralların **bellekteki kopyasını** bozar (dosyalara dokunmaz), ilgili bölümü koşar; bölüm düşmezse çıkış 1.

| Bozma | Dosya | Yakalayan |
|---|---|---|
| m24 ön koşuluna m28 | anagorev.js | "Adsız kapanışı" |
| `UNLOCK.clan` 20 → 1 | content.js | "m15 metin seviyesi (20. seviye ≠ 1" |
| `anvilTried` upFail'i saymaz | anagorev.js | "Örs başarısızlığı m05'i tamamlamalı (fail)" |
| `arenaPlayed` yenilgiyi saymaz | anagorev.js | "Yenilgi m13'ü tamamlar…" |
| `title.set` kazanılma şartı yok | metaops.js | `title.set upok` → beklenen title-locked |
| `loadout.set` 5 aktif sınırı yok | game.js | 6 aktif → beklenen bad-loadout |
| m56 ödülü 120 → 100 yakut | anagorev.js | İş 3 bölümü: `k_ocak_agu/kayit_028_once_m56_odul.json m56 ödülü` (kayıtlar yoksa ATLANDI) |

Elle C# bozmaları (geri alındı): `DunyaMotoru.Diyar.cs:88` `hall:'sanDukkan'`→`'pazar'` → `--yonlendirme` çıkış 1 `m18 (hall) → pazar beklenen sanDukkan`; klan düzeltmesi geri alınınca çıkış 1 `m15 Klan kur`.

## Mevcut kapsam (değiştirilmedi, yeniden yazılmadı; 0d9687f6'da hepsi çıkış 0)

| Yol | Test | Kapsadığı |
|---|---|---|
| `unity/tools/MotorTest/AnaGorevTest.cs` | `--ana-gorev` | 16 bölüm/64 görev, Sv. 12 kapısı, m56 altı ön koşul ve tek ödeme, m06/m35 çanta |
| `unity/tools/MotorTest/GorevTest.cs` | `--gorev` | günlük yollar, kilitler, çark havuzları, gün devri |
| `unity/tools/MotorTest/ProfilTest.cs` | `--profil` | 7 çerçeve, `bad-frame` (ty), `title-locked` (upok), sezon unvanı, 3 yükleme |
| `unity/tools/MotorTest/UzmanlikTest.cs` | `--uzman` | 4 sınıf × 2 yol × 2 halk, Dolu satırlarında komut yok, 5 aktif, elle düzen |
| `unity/tools/MotorTest/BeceriBilgisiTest.cs` | `--iksir` | 191 beceri açıklaması |
| `unity/tools/MotorTest/DestanTest.cs`, `BasarimTest.cs`, `MeydanTest.cs` | `--destan`, `--basarim`, `--meydan` | Destan bölümleri, başarımlar, Meydan sayaçları |
| `unity/tools/MotorTest/OrsTest.cs` | `--canta` | Örs (Tohum=1 fail) + kuşanma |
| `unity/tools/MotorTest/WebKaydiTest.cs` | `--aktar` | web kaydı aktarımı (bu turda koşulmadı) |

## Bulgular

1. **KUSUR (düşük, düzeltildi):** m15 "Oba Ateşi — Bir klana katıl ya da klan kur" görevinin "Git"i Unity'de `klan` (Klan bul) sayfasını açıyor (`DunyaMotoru.Diyar.cs:88` `clan:'klan'`), ama klan kurma satırı yalnız `sosyal` sayfasındaydı (`DunyaMotoru.Topluluk.cs:432`). Web'de aynı hedef "Klan Bul ve Kur" penceresi ve kurma sekmesidir (`oyun-son/js/ui-klan.js:65,135`). Sonuç: yönlendirme yarım; botlu ortamda katılınabilir klan olduğu için çıkmaz değil, botsuz/eşleşmesiz durumda görev sayfasından tamamlanamaz. Şehirdeki "Klan" düğmesi de aynı sayfayı açar (`Sahne/YerelGiris.Sehir.cs:155`). Düzeltme: `DunyaMotoru.Klan.cs` `klanBul` sonunda klansız ve Sv. ≥ `UNLOCK.clan` oyuncuya `sosyal`dekiyle birebir aynı "Klan kur" satırı. Kural/ekonomi değişmedi (maliyet `CLAN.cost`, kurma işlemi mevcut `clan.create`).
   Arayüz akışı okundu (Editörsüz): `yaz:` hedefleri sayfadan bağımsız anahtarla dağıtılır (`Sahne/YerelGiris.Defter.cs:683` → `YazAc`), satırın 5. alanı kurma onay metni olarak saklanır (`Sahne/YerelGiris.Topluluk.cs:146`, `:182-185` `YeniKlan`), `yaz:klan` arama gibi ön doldurulmaz (`:164`); kurma başarılı olunca `klan` sayfasından da `k_hq` açılır (`Sahne/YerelGiris.Defter.cs:1021`). Sahne dosyalarına dokunulmadı. Test `clan.create` komutunu doğrudan gönderir; `!p.clan` koşulu `sosyal` ile eşlik içindir, testle ayırt edilmiyor (klanlı oyuncu kontrolü koşulsuz da geçiyordu).
2. **BULGU (düşük, ortak kural, düzeltilmedi):** Kayıtta kazanılmamış unvan varsa (elle bozulmuş/eski/aktarılmış kayıt; `title.set` bunu engellediği için normal oyunda oluşmaz) profil, HUD ve unvan listesi onu doğru gizler, ama Meydan kaydı ortak `world.js:441` `faceOf` ile `ti`'yi kontrolsüz yayar (`world.js:268` `arena.list`) ve Unity Sıralama satırı onu gösterir: `DunyaMotoru.Siralama.cs:58` → ölçülen satır `#1 · Er [Çekiç Ustası] Deneme · Sen · Şampiyon` (iki halk). Web de aynı `ti` alanını arkadaş/sohbet/sıralama satırlarında gösterir (`oyun-son/js/pk-oyun-*.js` `mr(name,ti,rk)`), yani web ile eşlik var. Düzeltme yeri ortak kural (`faceOf` içinde `achHeld` kontrolü) olduğu için yapılmadı; Unity'ye özel kısmi bir gizleme web'den ayrışırdı ve sezon unvanlarını da gizleyebilirdi. Karar Fable'ın. Unity Motor/*.cs'te `ti` gösteren başka yüzey grep ile bulunmadı (yalnız `DunyaMotoru.Siralama.cs:58`); kart menüsü unvan göstermez.
3. Gözlemler (kusur değil, değiştirilmedi): m14 Pazar `mqMinLevel` 1 olduğu hâlde hesap yaşı kapısıyla "Kilitli" görünebilir (ortak kural; Git yine pazar). m28 `sefer` grubunda ama hiçbir görev ona bağlı değil ve Adsız kapanışında yok. Ana yol bitince izleyici "Ana sefer tamam", Defter sıradaki yan görevi gösterir — web `ui-hub.js` ile aynı.

## Play Mode adımları (Astra; Editör burada yok, "geçti" sayılmadı)

1. **m15 Klan kur (düzeltme):** Sentetik kayıt: Sv. 20, klansız, ≥5000 Akçe, m12 ve m13 alınmış. Görevler → Ana görevler → Oba Ateşi → **Git**. Beklenen: "Klan bul" sayfasında listenin altında "Klan kur · 5000 Akçe · Ad seç" satırı; dokun → ad gir → onay penceresi "<ad> · 5000 Akçe karşılığında klan kurulsun mu?" → onay. Klan kurulur, akçe düşer, klan merkezi (k_hq) açılır; Oba Ateşi "Ödülü al" olur; ikinci kez alınamaz. Aynı sayfayı Sv. 19'da açınca ve klanlıyken satır görünmemeli.
2. **Git hedefleri:** Sv. 65, tüm ön koşulları alınmış sentetik kayıtta Defter'den birkaç görevin Git'i (m18 Şan Divanı → Şan Dükkânı sayfası, m17 Meydan, m21 Uzmanlık Yolu, m32 Destan, m06 çanta, bölge aşaması görevi) ilgili ekranı açmalı. Sv. asgari−1'de satır "Görev hedefi N. seviyede açılır." göstermeli, Git olmamalı.
3. **Dolu yuva:** Uzmanlık seçili, 5 aktif takılı karakterde Beceriler → açık ama takılı olmayan beceri satırına dokun. Beklenen: "Dolu · Önce bir yetenek çıkar", düzen değişmez, hata/boş pencere yok.
4. **Kazanılmamış unvan/çerçeve:** Kayıtta `ach.title='upok'` (kazanılmamış) ve `rk.sel='ty'` olan sentetik kayıt yükle. Profil "Unvan · Yok", "Çerçeve · Otomatik"; HUD ve kartta unvan/çerçeve yok; Unvan listesinde Çekiç Ustası "Kilitli". Bilinen bulgu: Meydan'ı açtıktan sonra Sıralama'daki kendi satırında `[Çekiç Ustası]` görünür (Bulgu 2).

## Teslim dizini

`UT5_test_gorevProfil.patch`, `UT5_duzeltme_klan_kur.patch`, `TESLIM.md`, `SHA256SUMS`. Çalışma kopyasında `bin/`, `obj/` silindi.

## Fable yeniden doğrulaması (temiz kopya `0d9687f6`, 18.12.2026 ~23:40 UTC)
| Adım | Çıkış |
|---|---|
| yama 1 `--check` + uygula; `--yonlendirme` (önce) | 0; **1** (`KALDI · m15 Klan kur`) |
| yama 2 `--check` + uygula (yalnız `DunyaMotoru.Klan.cs` +2); `--yonlendirme` (sonra) | 0; **0** |
| bayraksız tam koşu, `KORANT_IS3_KAYIT=<scratchpad>/ikinci` (29 kayıt) | 0 |
| `--olumsuz` aynı değişkenlerle | 0 (7/7) |
| MotorTest `--klan`, `--siralama`, `--ana-gorev` | 0 ×3 |

Fable notu (test zayıflığı, kusur değil): `KORANT_IS3_KAYIT` yanlışlıkla `k_*` dizini içermeyen bir köke verildiğinde yalnız EK kaydı (1 kayıt)
okunuyor, tam koşu yine GEÇTİ diyor ve `--olumsuz` m56 bozmasını kaçırıyor (çıkış 1). Doğru kökle 7/7. İş 3 bölümünün kayıt sayısı < 29
ise ATLANDI/uyarı vermesi önerilir. Çakışma: `DunyaMotoru.Klan.cs` başka hiçbir üçüncü tur yamasında yok (4 ve 7 dokunmuyor).
