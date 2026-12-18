# UT7 · Sosyal ve klan, yerel kip sınırı

- Unity tabanı: `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9`. Commit/push/dal yok. Yalnız sentetik geçici dünya; gerçek kişiye ileti gönderilmedi.
- **Ürün kusuru bulunmadı; ürün yaması yok.** Yalnız yeni test projesi.

## Yama

| Sıra | Yama | Tür | Yol | Bağımlılık |
|---|---|---|---|---|
| UT4 yamalarından sonra (bağımsız) | `UT7_test_topluluk.patch` | test | `unity/tools/ToplulukYerelTest/{ToplulukYerelTest.csproj,Program.cs}` | yok; UT4 ile ortak dosya yok |

Doğrulama: temiz taban → UT4_taslak, UT4_kral_otagi, UT4_test_sehir, UT4_test_taslak, UT7_test_topluluk sırasıyla `git apply --check` + `git apply`; iki test projesi koşuldu, ikisi de çıkış 0.

## Yeni testler (her biri iki halkta; reddedilen her komutta bütün depo `DepoJson` önce/sonra eşit)

- **U7-1 Geçersiz oturum/kimlik:** pid 99, 0, -1, int.Max ile ping, klan başvuru/bağış/çıkarma/devir, arkadaşlık, sohbet, engel → hepsi `auth` reddi, depo aynı. Var olan oyuncudan var olmayan alıcıya özel ileti `no-player`, davet `no-player`/kendine `bad-target`.
- **U7-2 Yetki kaybı, çıkarılma, dağılma:** yardımcıyken hazırlanmış kabul/ret/davet/ayar komutları rütbe düşünce `no-perm`; çıkarılan üyenin bağış, dükkân (`tas0`), görev, posta, klan sohbeti, çıkarma, rütbe, devir, tesis komutları reddedilir; Akçe yalnız ilk geçerli bağışla düşer, nişan korunur. Son üye ayrılınca klan kovası boşalır; eski reisin bütün klan komutları ve dağılan klana başvuru/katılım reddedilir.
- **U7-3 Bayat kabul:** başvuran başka klana katıldıktan sonra eski klanın kabulü `no-apply` (depo aynı; `gone` yolu da kabul edilir, üyelik vermemeli); B'den çıkarılınca da dirilmez.
- **U7-3b Çift kabul:** başvuran iki kapalı klana başvurur, iki lider başvuranın eşitlemesinden önce kabul eder. Eşitleme öncesi başvuran iki klanın üye listesindedir; ilk ping'te `resolveApps` (`clanrules.js:204-218`, `:212`) fazlasını siler → tek klan. İki halkta geçti.
- **U7-3c Çift üyeye reislik devri:** aynı durumda B reisi eşitlenmemiş başvurana devreder (kabul edilir); eşitlemeden sonra B'nin reisi yine üye listesinde ve tek reis var (lidersiz klan oluşmuyor). İki halkta geçti.
- **U7-4 Arkadaşlık:** geri çekilen isteğe bayat kabul/ret `no-request`; tekrarlanan kabul `no-request`; çıkarılmış arkadaşı çıkarma `not-friend`; engel sonrası `blocked`/`you-blocked`; engelleyene özel ileti `blocked`.
- **U7-5 Karakter değişimi (sosyal komutlar):** `YerelDunya` kuyruğunda 16 okuma + arkadaşlık isteği, genel ileti, özel ileti, engel varken `YeniEkran`; dört sosyal komut çalışmaz; yeni ekranda istek, engel ve genel ileti yok.
- **U7-6 Gözlem:** engelleyen oyuncuya klan daveti (aşağıda bulgu 1); üyelik kendiliğinden verilmez.

Yardımcı not: bellek deposu bir okumada boş belge kovası açabiliyor (`social.js:68` `store.get('mute')` → `["mute",[]]`). Boş kova hak/içerik taşımadığından karşılaştırmada çıkarıldı ve sayıldı; dolu kova değişimi test düşürür.

## Bulgular

1. **Düşük · Engel klan davetini durdurmuyor (yalnız rapor, kural değişikliği yasak).** `clanrules.js:460-479` `clan.invite` engel listesine bakmaz; `social.js:61 blocksMe` yalnız sohbet (`:77`) ve arkadaşlıkta (`:203`) kullanılır. Engellenmiş oyuncu engelleyene klan daveti gönderebiliyor (U7-6, iki halkta `KABUL EDİLDİ`). Davet üyelik vermez, hak değişmez; taciz/gürültü riski. Karar ürün sahibinde.
2. **Düşük (gözlem) · Üyelik tembel eşitlenir; geçici çift üyelik.** U7-3b/3c: iki lider aynı başvuranı eşitlemeden önce kabul edebilir; başvuran bir süre iki klanın üye listesinde görünür (üye sayısı/kontenjan B'de geçici dolu), devir bile kabul edilir. İlk ping'te giderilir; kalıcı çift üyelik, lidersiz klan veya hak artışı gözlenmedi. Yerel kipte karakter değiştirerek ulaşılabilir; ürün kararı için yalnız raporlanır.
3. **Düşük (gözlem) · Eşitlenmemiş ayrılma.** Kabul/çıkarmadan sonra oyuncu belgesindeki `clan` alanı o oyuncunun bir sonraki ping'inde (`clanrules.js after/resolveApps`) güncellenir. Eşitlenmemiş üyenin `clan.leave` komutu (`clanrules.js:361-376`) klan belgesine dokunmadan başarı döner; klandan çıkmış sayılmaz. Arayüzde ulaşılamaz: sahne her okumadan önce ping atar (`YerelGiris.Getir`) ve yerel kipte aynı anda tek karakter etkindir. Testte zararsızlığı ayrıca doğrulandı (klan kovaları ve diğer oyuncular aynı, kendi Akçe/nişan/seviye aynı).

## Yerelde yok (sunucu varmış gibi sonuç verilmez)

| İşlev | Yerel durum | Kanıt |
|---|---|---|
| Gerçek başka oyuncu, cihazlar arası klan/arkadaş/özel ileti | Yok; bütün "diğer oyuncular" aynı cihazdaki yerel karakterler veya yapay oyuncu | `Assets/Scripts` içinde ağ istemcisi yok; `UnityWebRequest` yalnız StreamingAssets okur (`Sahne/Yukleyici.cs:1,32`) |
| Yapay oyuncuya özel ileti | Yok, `no-player` | `world.js:365`; `MotorTest/ToplulukTest.cs:114` "Yapay alıcı" |
| Çevrimiçi oyuncu listesi | Ürün kapsamından çıkarıldı (07.12 kullanıcı kararı) | CLAUDE.md U-2/K-12/O-4 kaydı; `online.*` yalnız oyun süresi ödülü (`Motor/OyunSuresi.cs:3-6`) |
| Klan postası | Yalnız gerçek (yerel) üyelere, cihaz içi posta | `clanrules.js:349-359` `realMembers` |
| Şikâyet/moderasyon | Yerel depoya yazılır, dışarı iletilmez | `social.js:146` `put(ctx,'report',…)` |
| Susturma | Yerel spam sayacı; moderatör yok | `social.js:84-87` |

## Komutlar ve çıkış kodları (`nice -n 19`, depo kökünden)

| Komut | Durum | Çıkış | Sonuç |
|---|---|---|---|
| `dotnet run --project unity/tools/ToplulukYerelTest -c Release` | temiz taban + yalnız UT7 (ürün değişikliği yok, önce=sonra) | 0 | 16 geçti, 0 düştü, 170 reddedilen komutta depo aynı (11 sn) |
| aynı, beş yama (UT4 dört + UT7) temiz tabana uygulandıktan sonra | sonra | 0 | 16 geçti (11 sn) |
| `dotnet run --project unity/tools/MotorTest -c Release -- --klan` | sonra | 0 | |
| `… -- --klan-yetki` | sonra | 0 | |
| `… -- --topluluk` | sonra | 0 | |
| `… -- --otag` | sonra | 0 | |

## Olumsuz kontroller (geri alındı)

| Kod | Geçici bozma | Test | Sonuç |
|---|---|---|---|
| N7a | `clanrules.js` `clan.accept` içinden `allow(me,'invite')` silindi | `--yetki` | çıkış 1 · `Bayat veya geçersiz komut kabul edildi · 2 {"type":"clan.accept","id":3}` (iki halk) |
| N7b | `YerelDunya.cs:148` çalışma anı ekran denetimi kaldırıldı | `--ekran` | çıkış 1 · `Kuyrukta hiçbir eski okuma iptal edilmedi` (iki halk) |

## Mevcut kapsam (tekrarlanmadı)

| Yol | Test | Sonuç |
|---|---|---|
| `unity/tools/MotorTest/KlanYetkiTest.cs` | `--klan-yetki`: başvuru, ret, kabul tekrarı `no-apply`, düşen yetkiyle eski onay `no-perm`, davet, `in-clan`, devir tekrarı `no-perm`, çıkarma tekrarı `no-member`, son üye, süresi biten davet `clan-closed`, yapay üyeye devir `bad-target`, tesis, Oba Avı, sancak | 0 |
| `unity/tools/MotorTest/KlanTest.cs` | `--klan`: bağış, görev ödülü bir kez, klan dükkânı on alış, haftalık devir | 0 |
| `unity/tools/MotorTest/ToplulukTest.cs` | `--topluluk`: kanallar, özel ileti, `chat-fast`, engel, arkadaşlık, yapay oyuncu, susturma | 0 |
| `unity/tools/MotorTest/YerelTest.cs` | `--oturum`: eski ekran, FIFO | 0 |

Yeni testlerin katkısı: retlerde bütün deponun değişmediği, geçersiz kimlik, çıkarılan/dağılmış klanın eski oturumu, başka klana geçmiş başvurana bayat kabul, karakter değişiminde kuyruktaki sosyal komutlar.

## Play Mode adımları (Astra)

- **P7-1:** İki yerel karakter, aynı halk. A klan kurar, B'yi kabul edip yardımcı yapar. B Klan → Başvurular sayfasını açık bırakır; karakter A'ya geçip B'yi üyeye düşür; B'ye dönüp açık kalan "Kabul" düğmesine bas. Beklenen: yetki yok bildirimi, başvuru bekler.
- **P7-2:** B çıkarıldıktan sonra B'de önceden açılmış Klan Hazinesi/Dükkân ekranında bağış veya alışa bas. Beklenen: harita/klan bul sayfası, Akçe değişmez.
- **P7-3:** Klan menüsü açıkken (bekleyen istek) karakter seçimine dönülür. Beklenen: yeni karakterde eski ekranın sonucu çizilmez, istek gitmez.

## Açık kalanlar

Bulgu 1 (davet/engel) ve 2 (geçici çift üyelik) ürün kararı; bulgu 3 bilgi amaçlı. Gerçek çevrimiçi altyapı kapsam dışı.

## Fable bağımsız yeniden doğrulama (temiz kopya, 0d9687f6, UT4 yamalarıyla birlikte)
- `dotnet run --project unity/tools/ToplulukYerelTest -c Release` 0 → 16 geçti, 170 reddedilen komutta depo değişmedi (`fable_temiz_kopya.log`).
- Ürün yaması yok. Web kural gözlemleri (engellenen oyuncunun klan daveti; iki liderin eşzamanlı kabulü) ürün kararı bekler. Bağımsız kabul değildir.
