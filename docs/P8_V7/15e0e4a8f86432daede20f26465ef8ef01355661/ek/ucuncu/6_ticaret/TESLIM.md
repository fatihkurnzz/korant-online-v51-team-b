# İş 6 · Ticaret ve eşya yönetimi · TESLİM (önek UT6)

- **Uygulanacağı taban:** `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9` (dal `unity/v51-astra-27d44a44`). Web referansı `15e0e4a8…` yalnız okundu.
- **Yama:** `UT6_ticaret_testleri.patch`. Yalnız test içerir, bağımlılığı yok. Ürün düzeltme yaması **yok**, çünkü kanıtlanmış kusur bulunmadı.
- **Çanta önerisi:** `UT6_canta_onerisi.patch` **yok**. Çanta tarafında kusur bulunmadı. `Motor/Canta.cs`, kayıt ve öğretici koduna dokunulmadı.
- **Değişmeyenler:** ekonomi değerleri, eşikler, `oyun-son/shared` ve `StreamingAssets/js/shared`, mevcut testler ve test girişleri (`MotorTest/Program.cs` dahil), savaş motoru ve savaş arayüzü.
- **Web eşliği:** Unity'deki `StreamingAssets/js/shared` kopyası web `oyun-son/shared` (15e0e4a8) ile aynı. Tek fark Unity'de fazladan bulunan `ad-zar.js`.

## Değişen yollar (hepsi yeni)
`unity/tools/UT6TicaretTest/` altında şu dosyalar var:
- `UT6TicaretTest.csproj`: net8, C# 9, Jint 4.18.2. `Motor/*.cs` kaynaklarını MotorTest ile aynı biçimde bağlar.
- `Program.cs`: çalıştırma girişi.
- `TicaretTest.cs`: `Dunya` yardımcısı. Sentetik kayıt kurar. Akçe defterini tutar (cüzdanlar + iki ırk hazinesi + bekleyen vergi payı + postadaki Akçe). Eşya kopyalarını tohum (`x`) ile sayar: çanta + ilan + posta.
- `PazarSenaryo.cs`: P1–P4.
- `Diger.cs`: S, K, O.
- `UlufeMekan.cs`: U, M.
- `Gozlem.cs`: G.

## Komutlar ve çıkış kodları
Tümü `nice -n 19` ile koşuldu. Unity Editör kullanılmadı.

| Komut (depo kökünden) | Çıkış | Sonuç |
|---|---|---|
| `git apply --check UT6_ticaret_testleri.patch` (temiz 0d9687f6) | 0 | |
| `git apply UT6_ticaret_testleri.patch` | 0 | |
| `dotnet build unity/tools/UT6TicaretTest -c Release` | 0 | 0 uyarı, 0 hata |
| `dotnet unity/tools/UT6TicaretTest/bin/Release/net8.0/UT6TicaretTest.dll` | 0 | `UT6 · 915 denetim GEÇTİ` (`ut6_dogrulama.log`) |
| `… --pazar` / `--sayfa` / `--kervan` / `--ors` / `--ulufe` / `--mekan` / `--gozlem` | 0 | Bölüm bölüm de koşulabilir |
| `MotorTest --pazar` | 0 | Mevcut test, değişmedi |
| `MotorTest --dukkan` | 0 | Mevcut test, değişmedi |
| `MotorTest --otag` | 0 | Mevcut test, değişmedi |
| `MotorTest --mekan` | 0 | Mevcut test, değişmedi |
| `MotorTest --yemin` | 0 | Mevcut test, değişmedi |
| `MotorTest --ocak` | 0 | Mevcut test, değişmedi |
| `MotorTest --canta` (Çanta + Örs + Kuşanma zinciri) | 0 | Mevcut test, değişmedi |

**Önce/sonra:** Ürün kodu değişmediği için "önce düşen" test yok. UT6, taban 0d9687f6 üzerinde doğrudan geçiyor (915 denetim).

## Olumsuz kontrol
Kod geçici olarak bozuldu, UT6 düştü, sonra `git checkout` ile geri alındı. Günlükler `olumsuz1..5.log`.

| # | Geçici bozma | Komut | Çıkış | Düşen denetim |
|---|---|---|---|---|
| 1 | `world.js` `market.cancel` ilan belgesini silmiyor | `--pazar` | 1 | P4 · ikinci geri çekme "no-listing" yerine başarı verdi (eşya iki kez döner) |
| 2 | `world.js` `market.buy` vergisi alıcının ırkına gidiyor | `--pazar` | 1 | P1 · "Vergi satıcının ırkına, alıcı ırkına değil" |
| 3 | `DunyaMotoru.Dukkan.cs` seçim yokken "Henüz seçim yok." satırı kaldırıldı (satırlar kayar) | `--sayfa` | 1 | S · "Seçimden sonra satır ve sayfa sabit" |
| 4 | `DunyaMotoru.Pazar.cs` `pazarTeklif` aynı tabanın ilk örneğini seçiyor | `--pazar --sayfa` | 1 | P1 · ikinci örnek yerine ilk örneğin teklifi (yanlış bant, komut yok) |
| 5 | `world.js` `market.mine` süresi dolan ilanı çanta doluyken de siliyor (eşya kaybı) | `--pazar` | 1 | P4 · "Dolu çantada süre dolumu: ilanda bekler, postaya düşmez" |

## Yeni testlerin kapsamı (UT6)
Her senaryo iki başkentte koşuldu (Elentha `sancak`, Kragmir `ocak`). Botlar açık; bu, yerel kipin gerçek ortamı (`YerelDunya`, `Botlar=true`).

| Kod | Ne denetlenir |
|---|---|
| P1 | **Çapraz başkent satışı.** Aynı tabandan iki örnek var; teklif ikinci örneğe (`#51`, su verilmiş) gider. İlan ücreti bir kez alınır ve satıcının ırk hazinesine geçer. Alıcı bir kez öder. Vergi satıcının ırkına gider, alıcınınkine gitmez. Net tutar tek posta olarak gelir. Eşyanın nitelikleri korunur (b, g, p, r, sv, x). Alıcıya yeni ve tekil kimlik verilir. Akçe defteri her adımda değişmez. İkinci satın alma reddedilir (`no-listing`). Satılmış ilan bayat komutla geri çekilemez (`no-listing`). Posta iki kez tahsil edilemez (`no-mail`). Yuva ödeme alınana kadar dolu kalır, sonra boşalır. |
| P2 | **Yapay alıcı.** 45 sn dolmadan almaz. Sonra tek "Satıldı" postası düşer. Defter yalnız yapay alıcının ödediği fiyat kadar artar (net + vergi). 5 kez yeniden açmak ve yeniden yüklemek ikinci posta üretmez. Bayat geri çekme eşya döndürmez. Tahsilat bir kez yapılır. |
| P3 | **Yapay satıcı.** 24 ilanın hepsi tam ve sonlu fiyatlı, hepsi bant içinde: görünümde "Satın al" çıkar, "Kapalı" çıkmaz. Her iki ırktan birer yapay ilan satın alınır. Vergi (>0) yalnız ilanın ırkının hazinesine gider; öbür hazine değişmez. Yapay satıcıya posta oluşmaz. Tek eşya gelir. İkinci alım reddedilir. |
| P4 | **Geri çekme.** (a) İki kez geri çekme tek eşya verir; ücret iade edilmez. (b) Süre dolduktan sonra bayat komutla geri çekip listeyi açmak tek eşya verir. (c) Önce liste iade edip sonra bayat geri çekmek reddedilir. (d) Çanta 120/120 doluyken düğme kapalıdır ve `bag-full` döner. Süre dolsa da eşya ilanda bekler: **postaya düşmez, kaybolmaz.** Yer açılınca tam bir kez iade edilir. |
| S | **15 ve 16 aynı tabanlı eşya.** Satış listesinde son örnek son sayfadadır, 4 ve 5 satırlık düzende de. Teklif yalnız o örneği ilana koyar; diğerleri yerinde kalır. Tüccara satışta seçim satırları kaymaz ve sayfa değişmez. Son ve ilk örnek seçilip satılır. Özet tutar ödemeye eşittir ve yalnız seçilenler gider. Aynı komut ikinci kez ödenmez. Bayat seçimde komut kalmaz. |
| K | **Kervan.** 5 ürün günlük sınırına kadar alınır, her alımda tek Yakut kesilir. Bilet +5 Meydan hakkı verir. Sınıra gelince "Tükendi" görünür ve `daily-limit` reddi gelir. Yeni günde sayaç sıfırlanır. Yetersiz Yakut reddedilir ve depo değişmez. |
| O | **Örs yeniden denemesi.** Taş eksikliği (`no-stone`) ve Akçe eksikliği (`no-akce`) reddi bedel almaz. Kaynak tamamlanınca aynı teklif bir kez ücretlenir. Aynı tabandaki diğer örnek değişmez. |
| U | **Ulufe (botlar açık).** Sentetik kral kullanılır; seçim akışı OtagTest'te. Normal oyuncuya "Ulufe dağıt" çıkmaz, `realm.grant` reddedilir (`not-ruler`). Kraldan oyuncuya 500: hazineden tek düşüm, tek posta, defter korunur. 60 sn içinde tekrar `grant-wait` döner. Posta iki kez tahsil edilemez. Kraldan yapay alıcıya 300: "Posta oluşmaz" önizlemesi, hazineden tek düşüm, posta yok, tek defter satırı. Tekrar `grant-wait`, 60 sn sonra `recipient-wait` döner. |
| M | **Han ve Ahır.** Akçe ve Yakut 0 iken Han'ın 4 içeceği, Ahır açma ve besleme reddedilir; depo değişmez, bedel alınmaz. |
| G | **Gözlem.** Postada 70 yeni posta varken satış postasının görünürlüğü ve bedelin korunması (aşağıda G-1). |

## Mevcut kapsam (yeniden yapılmadı, kaynak gösteriliyor)

| Satır | Dosya · test | Sonuç |
|---|---|---|
| Pazar: 3 gün kapısı, bant sınırları, bağlı eşya, eski +3, ücret, tek ödeme, 48 saat, son milisaniye, tam çantada iade, çift satın alma, posta tekrarı (botlar kapalı) | `unity/tools/MotorTest/PazarTest.cs` · `PazarTest.Dene` | `--pazar` GEÇTİ |
| Pazar süzgeç, arama, sıralama ve seçim sayfası | `PazarTest.Suzgec` | GEÇTİ |
| Çantada satış ve parçalama kimliği; 0/1/15/16/119/120 eşya; toplu satış ve parçalama; yanlış yüzük; eski dokunuş | `CantaTest.cs` | `--canta` GEÇTİ |
| Örs: onay, vazgeç, eski dokunuşun iptali, 4 sonuç, iki yönlü sayfa, muska ve köz reddi, tek ödeme | `OrsTest.cs`, `CantaTest.cs` (T41/T53) | `--canta` GEÇTİ |
| Tüccar, iksir, parşömen, maden, takas, çoklu satış ve tek ödeme | `DukkanTest.cs` | `--dukkan` GEÇTİ |
| Han (içecek, çorba), Ahır (yoldaş, yem, seviye), Karaborsa (9 raf, dolu çanta, iki para birimi) | `MekanTest.cs` | `--mekan` GEÇTİ |
| Kral seçimi, depozito, ferman. Ulufe: yalnız kral, `not-ruler`, `self-grant`, `other-faction`, sınır, bekleme, tek posta, defter. Eski kral yetkisizdir. | `OtagTest.cs` | `--otag` GEÇTİ |
| Taş Yemini | `YeminTest.cs` | `--yemin` GEÇTİ |
| Yeraltı Ocağı | `OcakTest.cs` | `--ocak` GEÇTİ |
| Yemin Pazarı (iki halkın ortak pazar kasabası): Tüccar ve tezgâhlar, Karaborsa, İskele, oyuncu ilanları | `DukkanTest.cs`, `MekanTest.cs`, `IskeleTest.cs`, `PazarTest.cs` + UT6 P1–P4, S, M | GEÇTİ. `DunyaMotoru.Yemin.cs` ise Taş Yemini'dir. |
| Ulufe, yapay alıcı: yalnız önizleme ("Posta oluşmaz") | `OtagTest.cs:136-140` | GEÇTİ. Gerçek gönderim UT6-U'da eklendi. |

## Bulgular
**Kritik (hak, para veya eşya kaybı, çökme, dokunma engeli): YOK.** Ticaret ve eşya yolları kanıtlı biçimde tekil:
- İlan, satın alma, geri çekme, iade ve tahsilat yolları.
- Tüccar, Kervan ve Örs yolları.

Akçe defteri ve eşya kopya sayısı her adımda korundu.

- **G-1 · Düşük · gözlem · sahibi Topluluk/posta arayüzü (iş 6'nın dosyası değil).**
  - **Sorun:** Unity posta görünümünde silme satırı yok. `DunyaMotoru.Topluluk.cs:436-441` yalnız "Teslim al" gösterir. Kural ise en yeni 30 postayı listeler (`StreamingAssets/js/shared/world.js:145`, `limit: 30`). Eki olmayan metin postaları (oyuncu postası `world.js:129`, klan kabul/çıkarma `clanrules.js:450,489`) teslim alınamaz ve Unity'de silinemez. Bunlar 30'u aşarsa daha eski "Satıldı" postası listeden çıkar ve bedele erişilemez.
  - **Para kaybolmaz:** belge depoda kalır.
  - **Kanıt:** `Gozlem.cs` UT6-G. 70 yeni posta eklenince satış postası GÖRÜNMEZ oldu. Gürültü `mail.delete` ile silinince posta göründü ve bedel bir kez tahsil edildi.
  - **Web karşılaştırması:** web arayüzünde silme var (`oyun-son/js/ui-town.js:760-772`, O-11). Kuralda da var (`world.js:180-188`).
  - **Öneri:** posta görünümünün sahibi, web O-11 eşliğinde eki olmayan postaya "Sil" (`mail.delete`) satırı eklesin.
  - **Olasılık:** yerel kipte düşük.
  - Kodda değişiklik yapılmadı.
- **G-2 · Bilgi (kusur değil).** Kervan görünümü günlük sayacı ping olmadan eski günle gösterir. Arayüz `Getir` her açılışta önce aynı saatle ping gönderdiği (`YerelGiris.Defter.cs:263-272`) için sayaç güncel görünür. Kervan penceresi gece yarısı açık kalırsa etiket yeniden açılana dek "Tükendi" kalabilir. Hak kaybı yok: kural, alımı yeni günde doğru sayar.
- **G-4 · Bilgi (kusur değil).** `DunyaMotoru.Mekan.cs` (gözden geçirildi) Han içeceği, Ahır açma ve beslemede bakiyeyi denetlemez; düğme Akçe/Yakut yetmezken de görünür. Kural reddeder ve bedel almaz (UT6-M). Yalnız kullanıcı deneyimi: Pazar ve Dükkân'daki "Akçe yetersiz" etiketinin karşılığı burada yok. Ekonomi ve kural değişmediği için dokunulmadı.
- **G-3 · Test notu.** `w:sword:0` en az +1 olur (`minPlus`). Sentetik +0 kayıt ilk işlemde +1'e göçer. Testlerde +1 kullanıldı.
- **Sahiplik notu.** Görev metnindeki "DunyaMotoru.Ocak.cs (Örs/Han/Ahır)" ifadesi kodla örtüşmüyor:
  - `DunyaMotoru.Ocak.cs` Yeraltı Ocağı'dır.
  - Örs teklifi `DunyaMotoru.Menuler.cs` içindedir (`orsTeklifi`, 95-123).
  - Han, Ahır ve Karaborsa `DunyaMotoru.Mekan.cs` içindedir.

  İkisine de dokunulmadı.

## Unity'de açık kalan Play Mode adımları (Astra)
`YerelGiris.*` Unity dışında derlenmiyor; bu adımlar "geçti" sayılmadı. Hepsi sentetik kayıtla yapılır: iki karakter, biri Elentha biri Kragmir; hesap 3 günlük (`createdAt` −3 gün); 1.000.000 Akçe. Ekran 880×406.

1. **İlan ayrıntısında çift dokunuş.**
   - Adım: Pazar → Oyuncu ilanları → ilan seç → "Satın al" onayına hızlıca iki kez dokun.
   - Beklenen: bir kez ödenir, bildirim "Eşya çantana eklendi."
   - Dayanak: `Calistir`/`mesgul` kilidi.
2. **Dolu çantada geri çekme.**
   - Adım: çantayı 120/120 doldur → İlanlarım.
   - Beklenen: ilan satırı "Çanta dolu" ve pasif; "Çantada yer aç" bağlantısı görünür. Bir eşya satılınca İlanlarım'da ilan tek eşya olarak döner.
3. **Tüccara sat, 16 aynı kılıç.**
   - Adım: Tezgâhlar → Demirhan → "Çantadan sat". 4 ve 5 satırlık düzende (güvenli alana göre) son sayfada `#215`'i seç. Ardından ilk sayfada `#200`'ü seç → Sat → onay.
   - Beklenen: seçimde sayfa değişmez; özet "2 eşya · N Akçe"; bildirim "2 eşya satıldı · +N Akçe"; liste ilk sayfaya döner.
4. **Fiyat girişi.**
   - Adım: Satışa çıkar → "Fiyat gir" → önce aralık dışı bir sayı, sonra geçerli bir sayı gir → Vazgeç.
   - Beklenen: aralık dışında "Geçerli aralık · a–b Akçe"; geçerli fiyatta önizleme (ücret, 48 saat, net); vazgeçince Akçe ve çanta değişmez.
5. **Örs.**
   - Adım: Kaba Bileği Taşı 0 iken eşya seç, onay düğmesine bak. Kervan'dan veya sentetik olarak taş ekle → Örs'ü yeniden aç → onay.
   - Beklenen: taş yokken onay pasif, eksik bildirimi görünür; taş eklendikten sonra tek ücret alınır ve bildirim "#id · … · Harcanan …" olur.
6. **Otağ.**
   - Adım: kral olmayan karakterle Kral Otağı'na gir.
   - Beklenen: "Ulufe dağıt" görünmez; "Ulufeyi yalnızca seçilmiş kral dağıtır." yazar.
   - Adım: kral karakterle ulufe ver, ardından 60 sn içinde aynı alıcıya tekrar dene.
   - Beklenen: "Bekle" etiketi görünür, ikinci ödeme yok.

## Temizlik
Kendi worktree'mde `unity/tools/UT6TicaretTest/{bin,obj}` ve `unity/tools/MotorTest/{bin,obj}` silindi. Ham büyük günlük konmadı.

## Fable bağımsız yeniden doğrulama (temiz kopya)
- Kaynak: `unity/v51-astra-27d44a44` = `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9`, ayrı temiz worktree.
- `git apply --check` 0 · `git apply` 0 · `dotnet build unity/tools/UT6TicaretTest -c Release` 0 (0 hata) · test koşusu 0 → `UT6 · 915 denetim GEÇTİ` (`fable_temiz_kopya_dogrulama.log`).
- Bu, çalışanın kendi testinin yeniden koşusudur; bağımsız kabul değildir.
