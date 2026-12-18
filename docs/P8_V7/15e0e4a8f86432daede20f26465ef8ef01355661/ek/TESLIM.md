# P8 V7 · Ek görev teslimi: aday `15e0e4a8f86432daede20f26465ef8ef01355661`

Tarih: 18.12.2026. Hazırlayan: Fable.
Bu bir geliştirici teslimidir. Bağımsız kabul, P9-R, P9-D veya nihai onay değildir.
Unity yamaları (UC-01 … UC-04) Fable'ın geliştirici katkısıdır. Bu yüzden Fable bunlar için bağımsız inceleme hükmü veremez.

## 0. Kimlikler

| Ne | Değer |
|---|---|
| Web ürün dalı | `team-b/batu-devam` |
| Yeni web adayı | **`15e0e4a8f86432daede20f26465ef8ef01355661`** (önceki aday `e28ff7a34637dd27bcb8da4672e15560d99c424b`) |
| Unity dalı (salt okunur, değişmedi) | `unity/v51-astra-27d44a44` **`6456a881c3e1770062e822b72c0bbfae95f9f278`** |
| Birleşme provası | Unity `6456a881…` + web `15e0e4a8…`; ortak ata `27d44a448225adf16a67db23b720cfaf95604191`; beklenen ağaç **`5c45c88fb9267d3229dc2f4fb38bfd0ad9de3f6d`** |
| Hedeflenmeyen | `70ddd412` ara sürümü. Bu teslimde hiçbir iş ona dayanmıyor. |
| Önceki Unity yamaları | [`docs/P8_V7/unity_yamalar/`](../../unity_yamalar/README.md): UC-03, UC-02 |

İnceleme için tek web SHA'sı `15e0e4a8`'dir. Rapor ve Unity yamaları için web SHA'sı değiştirilmedi.
`15e0e4a8`, `00ccf9f6`'dan yalnız iki test dosyasında ayrılır: `test/birim/han_arsiv.mjs` ve `test/calistir.sh`. `oyun-son`, `tools` ve `unity` ağaçları iki SHA'da aynıdır (`8b8cca40…`, `0c0b112d…`, `f7641c00…`). Temiz klon sonucu `bba78bb9` üzerinde koşuldu (§1, §5; `web/temiz_klon_ozet.txt`). Değişen test ayrıca temiz `git clone` ve git'siz `git archive` kopyasında olumsuz kontrollerle koşuldu (`web/temiz_bba78bb9.txt`).

## 1. Web değişiklikleri (`e28ff7a3..15e0e4a8`, 7 kayıt)

| Kayıt | İş | Test |
|---|---|---|
| `f452a423` | NEON-V3-03: VS öğretici balonu Oto/Sv. düğmelerinin üstüne binmez; Otomatik yazısı 11 px | `test/tarayici/neon_v3_03.js` (667×375, iki halk, doğal akış, kayıt değiştirmeden); 390×844 ve 1280×800 regresyonu; grafik kademesi değişimi (`GECIS=1`). Son koşu: `web/neon_v3_03_son_kosu.txt`, iki halk GEÇTİ, JS hatası 0, `/api` isteği 0 |
| `b4455957` | A2-03: önerilen düzende etkin ağaç önceliği; eski düzen, silah ve şifa regresyonu | `node test/birim/a2_03_agac.mjs` (12 test) |
| `22178fe2` | A2-07: Han arşivleyicisi depoya alındı (`tools/kabul/han/han_arsivle.py`). `kesif` alanı kaybı giderildi; eksik alan sıfır sayılmıyor | `node test/birim/han_arsiv.mjs`; tam arşiv `docs/fable/kanit/v7/f04/han/kosular_tam.jsonl.gz` + `SHA256SUMS.ek` |
| `00ccf9f6` | EN taraması ve sunucu kipi neden ayrımı | `test/dil/en_kaynak.mjs --bekleyen test/dil/EN_BEKLEYEN.json` (562 kayıtlı bekleyen). Yeni parça çıkarsa KALDI, yalnız kayıtlılar kalırsa **AÇIK** (geçti sayılmaz). Sunucu kipi **ERTELENDİ** (14.12 kararı: istemci yerel, `LOCAL=true`). Yerine `test/tarayici/yerel_koruma.js` yanlışlıkla uzak kipe dönüşü yakalar |
| `03a47411` | A2-07 testi temiz klonda: mühürlü listedeki `han_zaman.log` kökteki `.gitignore` (`*.log`) yüzünden depoya hiç girmemişti; test temiz klonda ENOENT ile KALDI. Artık yalnız depoda izlenmeyen eksik `*.log` atlanır ve bu yazılır | `node test/birim/han_arsiv.mjs`. Olumsuz: `ozet.json` +1 bayt → rc 1; `kosular.jsonl.gz` silinince rc 1 |
| `bba78bb9` | Aynı test `.git` olmayan kaynak kopyasında (`git archive`) da çalışır; izlenen küme diskteki dosyalardan alınır | Olumsuz (git'siz kopyada): `ozet.json` +1 bayt, `kosular.jsonl.gz`, `SONUC.md` veya `durum.json` yokluğu → her biri rc 1; geri yükleyince rc 0 |
| `15e0e4a8` | `calistir.sh`: P8 efekt ışığı testi (`p8_isik.js`) kaynak modülleri yükler; temiz klonda yayın kümesini sunan kapıya gittiği için KALDI veriyordu. Adım kaynak ağacını sunan `STIL_PORT` bloğuna taşındı; test ve beklenen sonuç aynı | `web/p8_isik_kosucu.txt`: yayın kapısı rc 2, kaynak kapı rc 0. Olumsuz: `fx.js` iki imleç koruması kaldırılınca rc 1 (`position` hatası) |

Testler susturulmadı. `PORT=<kapı> bash test/calistir.sh tarayici` EN "AÇIK" ve tarayıcı sunucu kipi "ERTELENDİ" satırlarında `HATA=1` bırakır (ERTELENDİ satırı yalnız `tarayici` bağımsız değişkeniyle çalışan 7. bölümdedir). Bu yüzden çıkış kodu tasarım gereği 1'dir.
`yerel_koruma.js` için olumsuz kontrol yalnız istek izleme tarafında var: sayfaya `/api/deneme` isteği eklendi, sonuç KALDI (`web/yerel_koruma_olumsuz.json`, betik `web/yerel_koruma_olumsuz.js`).
`LOCAL === true` denetiminin olumsuz kontrolü yok. Paketli kodda değeri çevirme denemesi tutmadı (çıktıda `LOCAL: true`), uzak kipli bir derleme de bu ortamda üretilmedi.

NEON-V3-03 olumsuz kontrolü (`web/neon_v3_03_once_sonra.jsonl`, ekran görüntüleri `web/once_*`, `web/sonra_*`):
- Önceki aday `e28ff7a3`'te iki halk KALDI. Otomatik yazısı 9,5 px; VS balonu Oto 2816 px² ve Sv. 1248 px² örtüyor.
- `00ccf9f6`'da 667×375 iki halk, 390×844 ve 1280×800 GEÇTİ. Yüksek → Orta kademe değişimi de GEÇTİ (`web/gecis_yuksek_orta.png`).

**Temiz klon doğrulaması** (`15e0e4a8`, tüm dalları getiren yeni klon; `web/temiz_klon_ozet.txt`):
- `paketle` → rc 0, `git status` temiz (fark 0).
- `ek_a_denetim` → rc 0 (50 dosya bayt bayt aynı).
- Yapıt `uret` / `partiler` / `dogrula --tarayici` ve tam regresyon `PORT=8891 bash test/calistir.sh tarayici`: sonuçlar §5.1'de.

Önceki temiz klon koşusu `00ccf9f6` üzerindeydi ve tarayıcı bölümü olmadan (`tarayici` bağımsız değişkeni verilmeden) yapıldı. Orada `birim/han_arsiv` KALDI (temiz klonda olmayan `han_zaman.log`; `03a47411` ile giderildi) ve iki `Replay uyumu` satırı ATLANDI oldu (klon yalnız yerel dalları almıştı; gereken eski kayıtlar `origin/f3/*` dallarında). Diğer 75 satır GEÇTİ, EN AÇIK. Bu koşu `bba78bb9` koşusunun yerine sayılmaz.

## 2. A2-04 / B4: ölçüm ve deney

Ayrıntı: [`B4.md`](B4.md); ham ölçümler `b4/`; deney yaması `b4_deney/`.

- **İlk ekran:** dönen oyuncu soğuk 8,3 sn, yeni oyuncu 8,2 sn. 10 sn hedefi karşılanıyor, ideal 6 sn karşılanmıyor.
- **Kullanılabilir başkent:** soğuk koşuda dönen oyuncu 140 sn, yeni oyuncu 159 sn. 30 sn hedefi **karşılanmıyor**. Sıcak koşuda 6,9 ve 6,0 sn ile karşılanıyor.
- **Çekirdek/ertelenen deneyi** (`b4_deney/`, ürüne alınmadı):
  - Soğuk başkent dönen oyuncuda 81,5 sn, yeni oyuncuda 100,3 sn. Kazanç yaklaşık 59 sn, ama 30 sn hedefi yine karşılanmıyor.
  - Yeni oyuncuda ekrana çizilen REV04 anahtarları değişmedi.
  - Ertelenen paket engellendiğinde geri alma olmuyor ve başkent açılıyor.
  - Çekirdek paket engellendiğinde tam geri alma oluyor. Bu bilinen davranış ve olumsuz kontrol olarak kullanıldı.
  - Çevrimdışı açılış, eski önbellek, `sw.js` ön yükleme listesi, Yapıt ve kayıt testleri deneyde **koşulmadı**.
  - Ertelenen paket gelmeden açılan bir pencere karışık görünüm gösterebilir.
  - Öneri: deneyi bu hâliyle ürüne almamak. Paket bütçesi veya ayrım kararı gerekiyor (§7).
- **Uygulama:** `b4_deney/uygula.sh <web-klonu>` şunları yapar: temiz ağaç, `00ccf9f6` atası, `sha256sum -c SHA256SUMS`, `git apply --check`, `bol.mjs --yaz`, `paketle`. Temiz kopyada rc 0 verdi ve çıktılar deneyle bayt bayt aynıydı (`b4_deney/uygula_sinama.txt`).

## 3. A2-06 … A2-09: analiz (karar gerekiyor)

Ayrıntı: [`ANALIZ_A2_06_09.md`](ANALIZ_A2_06_09.md), [`r29_fark.txt`](r29_fark.txt).
Ekonomi, haklar, denge ve resmî eşikler değiştirilmedi. `git diff e28ff7a3 15e0e4a8 -- oyun-son/shared test/denge` boş.

- **A2-06:** yalnız kapsam farkı kaydedildi; resmî tur açılmadı. 94 girdinin 38'i aynı, 53'ü farklı, 3'ü eksik. ENGINE_V 93 → 94; Ustalık kaldırıldı; K-01/K-02 ve rünler değişti. Ölçüt ve koşucu değişmedi.
- **A2-07:** öneri seçenek 1. Hedefin Keşif'siz oyuncu için tanımlandığına dair karar kaydı.
- **A2-08:** öneri önce seçenek 3, sonra seçenek 1; ön kayıtlı yapılmalı.
- **A2-09:** öneri seçenek 1 + 2.

## 4. Unity

### 4.1 Birleşme provası (6456a881 + 15e0e4a8)

**Sayılar:**
- Ortak atadan bu yana Unity 298, web 274 yolu değiştirdi. Unity `oyun-son/` altında değişiklik yapmadı.
- İki tarafta değişen yol sayısı **12**. Astra'nın "38 ortak yol" sayısı burada bulunan sayıyla uyuşmuyor; bulunan sayı kaydedildi.
- Bu 12 yolun 4'ünde çakışma çıktı. Dördü de üretilmiş dosya:
  - `StreamingAssets/js/shared/content.js`
  - `StreamingAssets/js/shared/meta.js`
  - `_Korant/Savas/Efekt/efekt_eslemesi.json`
  - `unity/tools/act_listesi.json`

**Çözüm:** elle birleştirme yapılmadı.
- Çakışan dört dosyada `git checkout --theirs` uygulandı.
- Ardından şu üreteçler koşuldu:
  - `node unity/tools/js_esitle.mjs`
  - `node unity/tools/act_listesi.mjs`
  - `node unity/tools/EfektTest/efekt_eslemesi.mjs`
  - `node unity/tools/karakter_kimlikleri.mjs`
- `karakter_kimlikleri.json` çakışmadığı hâlde eskimişti (motor 93 → 94). Bu, `yerel_dogrula.sh` ile yakalandı ve adımlara eklendi.

**Korunan:** Unity'ye özgü değişen dosyalar aynı kaldı. Web tarafı dosyalar web ile aynı.
- Yeniden üretilen `StreamingAssets` kopyası web `oyun-son/shared` ile aynı (`js_esitle --denetle`: 81 dosya güncel).

**Beklenen özetler:** `unity/birlesim_beklenen.sha256`.

**Yeniden kurma:**

```sh
git clone <depo> korant && cd korant
git fetch origin unity/v51-astra-27d44a44 team-b/batu-devam
bash <ek>/unity/birlesim_kur.sh . /gecici/birlesim
```

Betik şunları denetler:
- iki SHA'nın varlığı;
- ortak atanın `27d44a44…` olması;
- çakışma kümesinin tam bu 4 dosya olması;
- altı `--denetle` adımı;
- son ağacın `5c45c88f…` olması.

Kayıt SHA'sı zaman damgasına bağlıdır, ağaç SHA'sı değildir. Bu ağaç iki bağımsız kurulumda aynı çıktı: `uygula_ek.sh` içindeki kurulum ve ayrı `birlesim_kur.sh` koşusu (`unity/kanit/birlesim_kur_kosu.txt`). Ara web SHA'ları `03a47411` ve `bba78bb9` için de prova kuruldu (ağaçlar `edb136c0…` ve `0b4cdb58…`); `bba78bb9` ağacında bütün yamalar ve testler geçmişti. Web `00ccf9f6` ile aynı prova ağaç `84a31257cad48f903fb6a4b4465ad677b2c41a07` verir; iki ağacın farkı yalnız `test/birim/han_arsiv.mjs` ve `test/calistir.sh` dosyalarıdır.

### 4.2 Yamalar

| Sıra | Yama | Taban | SHA-256 | Önkoşul |
|---|---|---|---|---|
| 1 | `unity_yamalar/UC-03_bozuk_kayit_koru.patch` | 6456a881 ya da birleşik ağaç | `81beb84904e937919e0fd374b043b94848dd8cf0ab11c5223a4417ad768b42f4` | yok |
| 2 | `unity_yamalar/UC-02_kayit_kurtarma.patch` | + UC-03 | `e6b99f17164ce0e947e48b0bc60744925f07874bffd7297ec0737d4de2703f93` | UC-03 |
| 3 | `unity/UC-01_web_guncel_kayit.patch` | birleşik ağaç `5c45c88f…` | `900e796511d9f5f821c88a44d81d86e1c2ff0cb42b9d44215cb5b230aa0031c6` | birleşme provası (güncel `oyun-son` kuralları) |
| 4 | `unity/UC-04_yerel_dogrula_jvm.patch` | birleşik ağaç | `58d93031df2037161d4ddc73e2bd1e4da8d6d9c8cfebf614018cc1dabb3d7ab8` | yok |

UC-01 ve UC-04 hem tek başına hem de UC-03 → UC-02 ardından `git apply --check` geçer.
Tek komutla uygulama: `bash <ek>/unity/uygula_ek.sh <depo> <ek> <unity_yamalar> [hedef]`. Bu komut birleşmeyi kurar, dört özeti denetler, sırayla `--check` ve uygulama yapar, sonra testleri koşar.

**UC-01: güncel web dışa aktarım yolundan sentetik kayıt** (`MotorTest --web-guncel`, varsayılan koşuda da var).

Üretim (`unity/tools/MotorTest/web_guncel.mjs`):
- Kayıt, birleşik ağaçtaki `oyun-son/shared` kurallarıyla Node'da üretilir.
- Zarf, web istemcisinin yazdığıyla aynıdır: `{v: SAVE_V, dump}`, `api.js`.
- `api.js` dışa aktarım satırı değişirse üretici çıkış 3 ile durur. Böylece test eski biçimi sessizce sınamaz.
- Beklenen değerler Unity kopyasından türetilmez.

İçerik: Türkçe adlı üç karakter (Şule, Çağan, İlkayIşıl).
- 1: Motor 94 ile açık 1-1 savaşı.
- 2: F01 öncesi Örs Tozu 57 ve süren Örs Bakımı.
- 3: Seviye 25'te açık Avcı Seferi (Derin Av rotası).
- Eski eşya: `sv` alanı yok, yan statında Hız var. Yanında aynı tohumla `sv:2` ikizi.

Sınananlar:
- Unity'de `WebKaydi.Hazirla` → `Aktar` (çift aktarım `AyniKayit`).
- Her adım ayrı açılışla yürütülür; her açılış diskten yeniden yükleme sınar. Adımlar:
  - `char.list`;
  - Türkçe ad tekliği (`ŞULE`, `şule`, `ÇAĞAN`, `ilkayışıl`, `İLKAYIŞIL` dolu sayılır, `Ömer` boş);
  - iki giriş (F01 tek dönüşüm: toz 0, bakım iadesi, ikinci girişte F01 alanları aynı);
  - iki savaşın devamı;
  - her savaş için çift `battle.finish` (ikincisi `no-battle`, ödül alanları aynı).
- Her adımda sonuç JSON'u ve tam depo JSON'u Node ile **bayt bayt** aynı olmalı.
- Savaşlarda Jint `OtoSecim` her hamlede Node `autoChoice` ile, hamle tohumu (`nz`) Node ile aynı olmalı. Toplam 16 hamle.
- Son durumda akçe, XP, seviye, taşlar ve Avcı günlük hakkı Node değerleriyle aynı olmalı. Avcı hakkı içe aktarılan kayıttaki değerle de aynı olmalı (1).
- Eşya ayrıntısında yan statlar Node `subsOf`/`fmtSub` ile aynı olmalı. Eski eşyada "Hız +2 · askıda", `sv:2` ikizde Hız yok ama yan stat dolu.
- Son açılışta aynı kaydın yeniden aktarımı `Dolu` döner ve depo değişmez.

Türkçe metinde `localeCompare` eşliği bu testte değil, MotorTest [6] `uyum_sina.js` içinde sınanır. Kart sırası oluşturma sırasıdır.
Olumsuz kontrol: Unity'deki `StreamingAssets/js/shared/items.js` içinde "askıda" yazısı bir harf değiştirildi. Test "Yan stat 1/3" ile kırmızı oldu (`unity/kanit/uc01_olumsuz.txt`).

**UC-04: `yerel_dogrula.sh` Android kural testlerini koşar.**
- Yeni `unity/tools/AndroidTest/jvm_sina.sh`, `KorantDosya.java` ve `KorantUyari.java` içinden Android API'si kullanmayan `BelgeOkuma` (belge seçimiyle açılan dosyanın okunması: boyut sınırı, iptal, geç sonuç) ve `UyariKurali` sınıflarını her seferinde kaynaktan çıkarır.
- Çıkarılan sınıfta `android.` sızarsa betik durur.
- `BelgeTest` ve `UyariTest` JVM'de koşulur.
- Olumsuz kontrol: boyut sınırı bir bayt gevşetildi. `BelgeTest.buyukBelge` kırmızı oldu, rc 1 (`unity/kanit/uc04_olumsuz.txt`).
- Bu bir **masaüstü JVM sonucudur**. Android belge seçicisinin cihazdaki davranışının yerine geçmez.

**Kayıt kurtarma:** UC-03/UC-02 testleri (`--koru`: `KayitKoruTest`, `KurtarmaTest`) birleşik ağaçta yeniden koşuldu (§5).
Android'de kurtarma ham dışa aktarımı için belge oluşturma (`ACTION_CREATE_DOCUMENT`) **bağlanmadı**. Bu köprü burada derlenemez ve cihazda sınanamaz; bu yüzden yama olarak verilmedi ve açık kalıyor (§6).

## 5. Test sonuçları

Birleşik ağaç (Unity `6456a881` + web `15e0e4a8`, ağaç `5c45c88f…`) + UC-03 → UC-02 → UC-01 → UC-04, `uygula_ek.sh` ile baştan kurulan kopyada (`unity/kanit/uygula_ek_kosu.txt`, rc 0). Aynı dizi `00ccf9f6` tabanlı `84a31257…` ağacında da baştan sona geçmişti:

| Kontrol | Sonuç |
|---|---|
| `birlesim_kur.sh` (yeniden kurulum, çakışma kümesi, 6 `--denetle`) | ağaç `5c45c88f…` beklenenle aynı |
| 4 yama SHA-256 ve sırayla `git apply --check` + `git apply` | hepsi OK |
| `MotorTest -- --koru` (UC-03, UC-02) | GEÇTİ |
| `MotorTest -- --web-guncel` (UC-01) | GEÇTİ: 9 adım, 16 hamle |
| `yerel_dogrula.sh`: `js_esitle`, `act_listesi`, `beceri_adlari`, `esya_adlari`, `karakter_kimlikleri`, `efekt_eslemesi` `--denetle`; varlık ve karakter sahnesi denetimleri | hepsi 0 |
| MotorTest tam (varsayılan; WebKaydiTest v1/v2, UC-03/02/01 ve tüm sistem testleri dahil) | "SONUÇ: GEÇTİ (hepsi bit bit aynı)" |
| SavasTest | 185039 denetim, GEÇTİ |
| EfektTest | 3448 denetim, 0 hata, GEÇTİ |
| ArayuzTest | 231/231 |
| SavasArayuzTest | 116/116 |
| Java (JVM): BelgeTest, UyariTest (UC-04 ile `yerel_dogrula.sh` içinde) | geçti. Bu bir cihaz sonucu değildir. |
| Olumsuz kontroller | UC-01 kırmızı (`unity/kanit/uc01_olumsuz.txt`); UC-04 kırmızı (`unity/kanit/uc04_olumsuz.txt`). İkisi `84a31257…` ağacında üretildi; Unity tarafı `5c45c88f…` ile aynıdır (`unity/` ağacı `f7641c00…` iki web SHA'sında aynı, fark yalnız web `test/` altındaki iki dosya) |

`yerel_dogrula.sh` ilk denemede `karakter_kimlikleri.json güncel değil` ile durdu. Bu, birleşme adımlarına eklenen yeniden üretimle giderildi (§4.1); testler gevşetilmedi.

Ayrı kayıtlar:
- **Node–Jint eşliği:** MotorTest [0]–[6] "bit bit aynı" ve UC-01'in 16 hamlelik OtoSecim/tohum eşliği.
- **JS tazeliği:** `js_esitle --denetle`: 81 dosya güncel (web `oyun-son/shared` ile).
- **Efekt eşlemesi:** `efekt_eslemesi --denetle`: güncel (476 anahtar, 65 tanım, 22 şerit).

### 5.1 Web: temiz klon (`15e0e4a8`)

Ayrıntı: `web/temiz_klon_ozet.txt`. Klon bütün uzak dalları getirdi.

| Kontrol | Sonuç |
|---|---|
| `node tools/paket/paketle.mjs` | rc 0; `git status` temiz (fark 0) |
| `node tools/v7/ek_a_denetim.mjs` | rc 0 (50 dosya aynı) |
| Yapıt `uret` / `partiler` / `dogrula --tarayici` | rc 0 / 0 / 0; 7 tarayıcı satırı `gecti:true`, 0 `false`, JS/CSP/ağ hatası 0 |
| `PORT=8891 bash test/calistir.sh tarayici` | 95 GEÇTİ; KALDI 0; ATLANDI 0 (Replay v11/v19 GEÇTİ). GEÇTİ dışında yalnız EN **AÇIK** (562 kayıtlı bekleyen, yeni 0) ve tarayıcı sunucu kipi **ERTELENDİ**; bu yüzden rc 1 tasarım gereği |

Önceki iki temiz koşu (`00ccf9f6` tarayıcısız, `bba78bb9` tarayıcılı) kusur buldu ve bunlar `03a47411`, `bba78bb9` ve `15e0e4a8` ile giderildi (§1). O koşular bu sonucun yerine sayılmaz.

## 6. Açık kalanlar

| Konu | Durum |
|---|---|
| Unity Editor'de oynatma; `Sahne/` (UC-02 kurtarma paneli dahil) derlemesi | Açık. Bu ortamda Unity Editor 6000.0.47f1 yok. |
| Android APK (`yerel_dogrula.sh --android`), cihazda belge seçici, kurtarma dışa aktarımı (`ACTION_CREATE_DOCUMENT`) | Açık. Android SDK ve cihaz yok. JVM sonucu cihaz sonucu sayılmaz. |
| Türkçe Windows'ta MotorTest | Açık. Makine yok. |
| Gerçek telefon | Açık. |
| B4 soğuk başkent 30 sn | Karşılanmıyor (ürün ve deney). |
| P9-D | BLOCKED. Fable gizli girdiye erişmedi, tohum ya da taahhüt üretmedi, gizli koşu başlatmadı. |
| Özel Yapıt | Güncellenmedi. Son kontrolde paylaşım durumu herkese açık göründü. Yükleme yalnız sahip talimatıyla ve hedef özel doğrulandıktan sonra yapılır. `15e0e4a8` derlemesi hazır tutuluyor, yüklenmedi (`oyun-son` ağacı `00ccf9f6` ile aynı). Yeniden üretmek için: `node tools/yapit/uret.mjs oyun-son <çıktı>`, `node tools/yapit/partiler.mjs <çıktı>`, `node tools/yapit/dogrula.mjs <çıktı> --tarayici`. |

## 7. Karar gereken

- A2-07, A2-08 ve A2-09 için seçenek seçimi (§3).
- B4: paket bütçesi ve çekirdek/ertelenen ayrımının ürün kararı. Deney 30 sn hedefini tek başına karşılamıyor.
