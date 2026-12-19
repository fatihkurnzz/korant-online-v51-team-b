# UT8 — İş 8: Etkinlik ve takvim (Unity kesiti)

Taban SHA: `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9` (çalışma kopyası `aj8`, commit/push yok). Web referansı 15e0e4a8 (yalnız okundu).

## 0. Önce dikkat: mevcut bir test kırılıyor (Fable kararı)
`UT8_duzeltme_kesif.patch` uygulanınca `unity/tools/MotorTest/HizliAvTest.cs:89` düşer (`--hizli-av` çıkış 134):
`Yap(don,"kesif-done")` bir önceki keşfin ekranından kalan **kimlikli** `kesif.cancel` komutunu yeni keşfe gönderiyor; artık kural doğru biçimde `kesif-id` ("Bu keşif artık etkin değil") döndürüyor. Test eski kusurlu davranışa dayanıyordu. Mevcut test dosyası kurallar gereği değiştirilmedi. Önerilen tek satır (geçici uygulandı, `--hizli-av` iki halkta çıkış 0, sonra geri alındı):
```diff
-        Yap(don,"kesif-done");
+        Yap("{\"type\":\"kesif.cancel\",\"id\":"+(int)ikinci["id"]+"}","kesif-done");
```
(alternatif: `Yap(don,"kesif-id");`). Bu satırın yerini tutan "bitiş anında güncel kimlikle erken dön → kesif-done" denetimi UT8 `KesifTest`'te var.

## 1. Yamalar ve sıra
| Sıra | Dosya | İçerik | Bağımlılık |
|---|---|---|---|
| 1 | `UT8_test_takvim_etkinlik.patch` | Yeni ayrı proje `unity/tools/TakvimEtkinlikTest/` (csproj, Program, Dunya, SaatTest, AyTest, KesifTest, KilitTest, BayatTest) | yok; tek başına uygulanır (düzeltmesiz düşer) |
| 2 | `UT8_duzeltme_kesif.patch` | `unity/KorantKesit/Assets/Scripts/Motor/DunyaMotoru.Sefer.cs` (kesifPanosu) | yok |
| 3 | `UT8_duzeltme_hisar_kilit.patch` | `DunyaMotoru.Topluluk.cs` (kusatma, k_av Oba Avı) + `DunyaMotoru.Takvim.cs` (yenilemeAni k_av) | yok |

**Ortak ürün dosyaları değişti:** `DunyaMotoru.Sefer.cs`, `DunyaMotoru.Topluluk.cs`, `DunyaMotoru.Takvim.cs` (yalnız menü/bağdaştırıcı JS dizgeleri). Savaş motoru, `shared/` web kuralları, MotorTest dosyaları değişmedi. aj2/4/5/6/9 dosyalarına dokunulmadı.

## 2. Saat kaynağı (desteklenen test saati)
Desteklenen test saati = `DunyaOrtami.Simdi` (dispatch `env.now`) ve `Menu(durum,key,now)` `now` parametresi; **yalnız ileri alınır**. Menüler duvar saatini okumaz (test: `Date.now` sabitlenince çıktı aynı). Geri alınan saat desteklenmez: önceki güne dönülünce `daily.gift` yeniden kabul edilir (BİLGİ olarak kayıtlı, kusur sayılmadı).

## 3. Bulgular
1. **Keşif erken dönüş komutu kimliksiz (orta).** `DunyaMotoru.Sefer.cs:34` `{type:'kesif.cancel'}` gönderiyordu; web `oyun-son/js/ui-kesif.js:140` `{id: S.kesif?.id}` gönderir, kural `oyun-son/shared/kesifops.js:45` yalnız kimlik varsa eskiyi reddeder (V7 F02). Sonuç: eski ekrandan kalan/yinelenen "Erken dön" onayı **yeni başlatılan keşfi ödülsüz bitiriyordu** (dispatch ve `YerelDunya` yazım kuyruğu düzeyinde kanıtlı). Düzeltme: `id:k.id`.
2. **Kuşatma ve Oba Avı girişi kilitliyken etkin görünüyor (düşük).** `DunyaMotoru.Topluluk.cs` `kusatma()` ve `case 'k_av'` savaş/nöbet/keşif sürerken "Savaş" düğmesi sunuyordu; kural `oyun-son/shared/modes.js:686–689` `in-battle`/`nobet`/`kesif` ile reddediyor (depo değişmez, hak kaybı yok; yanıltıcı düğme + onay + hata). Düzeltme: diğer etkinlik menüleriyle aynı gerekçeler ("Savaş sürüyor", "Nöbet sürüyor", "Keşif sürüyor").
3. **Bağlı yenileme anı (2'nin parçası).** `DunyaMotoru.Takvim.cs` `yenilemeAni` `k_av`: keşif/nöbet kilidi bitince açık menü yeniden çizilsin diye `p.kesif.end` ve nöbet yuvası sonu eklendi (olmadan 2. düzeltme açık menüde bayat "Keşif sürüyor" bırakır).

Gözlemler (kusur değil, düzeltilmedi): nöbet sonuç ekranı yuva bitişinden 6 sa sonra menüden kalkar (`nobet.js mySlot` kural tasarımı; eski komut zararsız). Oba sandığı satırları bot katkısıyla gün içinde değişir (botsuz taramada tam geçti). Geri alınan saat desteklenmez.

## 4. Komutlar ve çıkış kodları
Tüm komutlar `nice -n 19`, depo kökünden. Kayıtlı koşu: `KORANT_UT8_KAYIT=<iş 3 Sv65 web kaydı, ör. .../ucuncu3/is3/k12/kayit_003_son.json>`; yoksa web kaydı alt testleri "atlandı". `KORANT_UT8_ANAHTAR=<anahtar>` bayatlık taramasını tek menüye daraltır. Bayraklar: `--saat --ay --kesif --kilit --menu` (yoksa hepsi).

| Komut | Durum | Sonuç | Çıkış |
|---|---|---|---|
| `dotnet build unity/tools/TakvimEtkinlikTest -c Release` | yalnız test yaması | 0 hata | 0 |
| `dotnet run --no-build --project unity/tools/TakvimEtkinlikTest -c Release` (kayıtlı) | **önce** (yalnız test yaması, temiz ağaçta `git apply`) | 64 geçti, **8 kaldı** (keşif 6, kilit 2), 2 atlandı | 1 |
| aynı (kayıtlı) | **sonra** (3 yama) | 72 geçti, 0 kaldı, 2 atlandı | 0 |
| aynı (kayıtsız) | sonra | 63 geçti, 0 kaldı, 2 atlandı | 0 |
| `MotorTest --meydan`, `--klan`, `--klan-yetki` | sonra | geçti | 0 |
| `MotorTest --hizli-av` | sonra | HizliAvTest.cs:89 `kesif-id` | **134** (bkz. §0) |
| `MotorTest --hizli-av` + önerilen satır (geçici) | sonra | iki halk geçti | 0 |

Önce/sonra (kayıtlı) satırları temiz ağaçta `git apply` ile uygulanmış yamalardan alındı (§8).

## 5. Olumsuz kontroller (her biri sonrasında dosya geri yüklendi)
| Bozma | Komut | Sonuç |
|---|---|---|
| Kesif düzeltmesi yok | tam koşu (önce) | 6 KALDI, çıkış 1 |
| Kuşatma/Oba kilidi yok | tam koşu (önce) | 2 KALDI, çıkış 1 |
| `Takvim.cs` k_av keşif/nöbet yenile sınırı kaldırıldı | `KORANT_UT8_ANAHTAR=k_av --menu` | 2 KALDI (16 + 2 bayat an), çıkış 1 |
| Keşif kural satırına `Date.now()%7` (duvar saati) | `--saat --ay` | "menü duvar saatine bağlı" KALDI, çıkış 1 |
| `monthly` yenile `nextMonthAt(now)` (p35MonthClock'suz) | `--saat --ay` | "eski kayıt yenile 03:00" iki halk KALDI, çıkış 1 |
| `anit` yenile +1 sa | `KORANT_UT8_ANAHTAR=anit --menu` | haklar bitmiş cumartesi 6 bayat an KALDI, çıkış 1 |

## 6. Mevcut kapsam (yeniden koşulmadı/çoğaltılmadı; taban koşuları, hepsi çıkış 0)
| Yol | Bayrak | Kapsam |
|---|---|---|
| MotorTest/Takvim | `--takvim` | T23/T44 iki halk 31 gün, 7/28 takvim, tek teslim, hafta/ay devri, eski saat görünümü |
| MotorTest/Nobet | `--nobet` | T25/T40 parti/lobi 7999/8000 ms, eski oda, Lav Yürek, tek teslim |
| MotorTest/Anit | `--anit` | iki halk, 13 savaş, 106 adım, kayıt dönüşü, ödül, seviye/hak sınırı |
| MotorTest/Baskin | `--baskin` | iki halk 94 işlem, ortak hasar, haftalık posta, tek teslim |
| MotorTest/Zindan | `--zindan` | Gök Yarığı/Kül Kulesi hafta sonu, üç giriş, tekrar reddi, sezon |
| MotorTest/Akin | `--akin` | ilk on, kayıt dönüşü, tek ödeme |
| MotorTest/ZaferAniti | `--zafer-aniti` | TSİ gün/hafta, altı teslim, tekrar reddi |
| MotorTest/Meydan | `--meydan` | Hisar iki sayaç, 500 puan, 20.00/20.30/20.45, hafta devri; siege tek ödeme |
| MotorTest/Sefer | `--sefer` | seri, günlük sınır, çift onay, gün değişimi |
| MotorTest/Bildirim | `--bildirim` | üç takvim, iki eşik |
| MotorTest/HizliAv | `--hizli-av` | keşif erken dönüş, 15 dk/24 sa, tek teslim |
| MotorTest/Oda | `--oda` | Mühürlü Oda tek taş tek sonuç |
| MotorTest/Oturum | `--oturum` | FIFO, eski ekran, kapanış |
| MotorTest/Sure | `--sure` | 120 dk, gün geçişi |
| MotorTest/Gorev | `--gorev` | gün devri, üç dönem |
İş 3'ün kanıtladıkları (farm-daily-cap 99→100→101, haftalık görev pazar/pazartesi, m56, Destan VIII) tekrarlanmadı.

**UT8'in eklediği boşluklar:** yıl sonu/artık yıl/pazar→pazartesi; menülerin duvar saatinden bağımsızlığı; `p35MonthClock` eski/yeni kayıt ay geçişi (00:30 eski ay, 03:00 tek geçiş, dönem başına tek `monthly.claim`); keşif eski kimlik + yinelenen istek + `YerelDunya` kuyruğu + eski ekran kimliği; Anıt/Mühürlü Oda/VS/Baskın/Keşif/Nöbet/Anıt(monument)/Hisar/Oba kilit matrisi (savaş/keşif/nöbet), çift dokunma tek taş; 10 menü × 413 an açık menü bayatlığı (gece yarısı, 03:00, hafta, etkinlik pencereleri; keşif, nöbet kaydı ve haklar bitmiş durumları).

## 7. Play Mode adımları (Astra; Editör burada yok, "geçti" sayılmadı)
1. **Keşif eski onay:** Sv yeterli karakterle keşif başlat → "Erken dön" → onay penceresini açık bırak/ikinci kez dokun → keşif biter; yeni keşif başlat → eski onaya dokun. Beklenen: yeni keşif sürer, "Bu keşif artık etkin değil" uyarısı; ödül verilmez, yeni keşfin süresi değişmez.
2. **Keşif ödülü çift dokunma:** keşif bitince "Ödülü al"a iki kez hızlı dokun. Beklenen: tek ödeme.
3. **Oba Avı / Hisar kilidi:** klanlı karakter, keşif başlat → Klan → Oba Avı (k_av). Beklenen: kuşatma ve Oba Avı satırlarında "Keşif sürüyor", düğme etkin değil; menü açıkken keşif bitince satır kendiliğinden "Savaş"a döner. Aynısı nöbete kayıtlıyken "Nöbet sürüyor".
4. **Gece yarısı:** Anıt/VS/Mühürlü Oda menüsü 23:59 TSİ'de açıkken 00:00'ı geç. Beklenen: menü yenilenir, haklar yeni güne döner; ödül tek alınır.
5. **Ay geçişi (eski kayıt):** ay ödülü alınmış eski kayıtla 1. gün 00:30'da menü eski ayı gösterir; 03:00'te yeni ay, tek ödül.

## 8. Uygulama doğrulaması
Temiz `aj8` (`git checkout -- . && git clean -fd`), üç yama `git apply --check` = 0, test yaması `git apply` = 0, derleme 0, önce koşusu çıkış 1 (8 KALDI); düzeltmeler `git apply` = 0/0, derleme 0; sonra koşusu (kayıtlı) **72 geçti, 0 kaldı, 2 atlandı, çıkış 0**. Kayıtsız koşu ve MotorTest `--meydan/--klan/--klan-yetki/--hizli-av` sonuçları (§4) aynı yama içeriğiyle doğrulama öncesi çalışma ağacında alındı; temiz ağaç doğrulamasında süre nedeniyle yeniden koşulmadı.

## 9. Açık kalanlar
- `HizliAvTest.cs:89` (§0) Fable kararı.
- Web kaydında klan yok → hisar/k_av web kaydı taraması ATLANDI (sentetik klanlı tabanda geçti).
- Kesif kusurunun gerçek dokunuşla üretilebilirliği Play Mode'da (§7.1) doğrulanmalı.

## Fable kararı ve yeniden doğrulama (temiz kopya `0d9687f6`, 19.12.2026)
- `HizliAvTest.cs:89` için **ayrı test uyum yaması** `UT8_test_hizliav_uyum.patch` (4. sıra, yalnız test; beklenen sonuç `kesif-done`
  aynı kalır, yalnız komut güncel keşfin kimliğini taşır — web istemcisinin gönderdiği biçim). Oyun kuralı, beklenen sonuç ve eşik değişmedi.
  Bu satırın kusuru yakalama görevi yok; eski kimlikli komutun reddi `TakvimEtkinlikTest --kesif` ile sınanır. Astra isterse alternatif
  `Yap(don,"kesif-id")` seçilebilir.
| Adım | Çıkış |
|---|---|
| `SHA256SUMS` (alt çalışan) | 0 |
| 1 `--check`/uygula; `TakvimEtkinlikTest` (kayıtlı, önce) | 0; **1** — 64 geçti, 8 kaldı, 2 atlandı |
| 2, 3 `--check`/uygula; `TakvimEtkinlikTest` (sonra) | 0/0; **0** — 72 geçti, 0 kaldı, 2 atlandı |
| `MotorTest --hizli-av` (1–3) | **134** (`HizliAvTest.cs:89`, bekleniyordu) |
| + 4 `UT8_test_hizliav_uyum.patch`; `--hizli-av` | 0 (iki halk) |
| uyum yamasıyla, keşif düzeltmesi geri alınmış; `--hizli-av` | 0 (uyum satırı düzeltmeden bağımsız; olumsuz kontrol TakvimEtkinlikTest'te) |
