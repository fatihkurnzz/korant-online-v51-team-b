# İş 10 · Kaynak ve otomasyon (UT10) · TESLİM

- **Uygulanacağı SHA:** Unity `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9` (dal `unity/v51-astra-27d44a44`, salt okunur taban).
- **Yama:** `UT10_kaynak_esleme_denetle.patch` (yalnız yeni dosya `unity/tools/kaynak_esleme_denetle.mjs`). Bağımlılık yok; İş 9 yamasıyla
  (`../9/UT9_metin_denetle.patch`) farklı dosya, sıra serbest. Ürün düzeltme yaması **yok** (gerçek kusur bulunmadı).
- **Ek:** `EKRANLAR.md` (37 ekran: Play Mode adımı, sentetik durum S0–S4, beklenen sonuç, mevcut MotorTest bayrağı),
  `olumsuz_kontrol.mjs` + `.log` (bozuk kopya kökleri), `kaynak_esleme_taban.{log,json}`.

## Araç ne yapar (var olanı tekrarlamadan)

Önce incelenen var olan üretici/doğrulayıcılar: `paket_dogrula.mjs`, `karakter_sahnesi.mjs` (T54: 683 REV04 + 16 NB3 + W041/W042/W046),
`esya_adlari.mjs`, `beceri_adlari.mjs`, `karakter_kimlikleri.mjs`, `destan_resimleri.mjs`, `varlik_cikar.mjs --paket-sina`, `js_esitle.mjs`,
`MotorTest --resim` (KorantFigur). Yeni araç `paket_dogrula.mjs`'i **içe aktarıp çağırır**, yeniden yazmaz. Kapattığı boşluklar:

| Kod | Boşluk | Neden var olan araç görmüyor |
|---|---|---|
| E1 | 702 kimlikte `:`→`_` dönüşümünün harf duyarsız tekilliği | `karakter_sahnesi` yalnız REV04 adlarında küçük harf çakışmasına bakar |
| E2 | Plan (NB3 > REV04 > korunan) **bellekte** kurulur; her kimliğin çalışma zamanı adıyla (`it.b.replace(/:/g,'_')`, `kitapResim`, `'KorantEsya/'+x.id`) **harf duyarlı** eşleşmesi, artık kaynak, gölgeleme | `karakter_sahnesi` küçük harfle karşılaştırır (`toLowerCase`); `--denetle` üretilmiş `Assets/_Korant/Karakter/` ister (`.gitignore`), tabanda ENOENT ile durur |
| E3 | Korunan 3 kimlik: tek satır, SHA, **geçerli görsel**, REV04/NB3 gölgesi yok, W046 ≠ s:asa (ayrı ad, ayrı bayt) | SHA var; görsel geçerliliği ve s:asa bayt ayrılığı yok |
| O1 | Parça SHA'sı olmayan parçalarda (1.752 parçanın **1.539**'u) sınır kayması: WebP RIFF boyu / PNG IEND / JPEG FFD9 = dizin uzunluğu; dizin `n` = dosya boyu; adres `?v=` = SHA öneki | `paket_dogrula` yalnız bitişiklik + paket SHA'sı; iki komşu parçanın sınırı birlikte kayarsa geçer (olumsuz kontrol N1) |
| K1 | MOBS `uniques` ⊆ 702; KorantSefer çalışma zamanı alanı (yaratık, `anit_<halk>`, `stone0..2`, `seal`, `gear`, `ZaferDoku`) | yoktu |
| K2 | `Resources.Load` sabit yollarının LİSTESİ (bilgi; üretici/dosya varlığı denetlenmez) ve boş dönüşe karşı görünür korumasız çağrı (sezgisel rapor) | yoktu |
| D1 | Üretilmiş çıktı varsa: PNG imzası, IHDR, parça CRC, png SHA, **liste `kaynak` SHA'sı = bugünkü paket parçası** (eski çıktı/kayık ofset) | `--denetle` tam JSON eşitliği ister, neden göstermez; bu makinede çıktı yok → ATLANDI |

## Komutlar ve çıkış kodları

| Komut (depo kökü, `nice -n 19`) | Çıkış | Sonuç |
|---|---|---|
| `node unity/tools/karakter_sahnesi.mjs --denetle` (taban) | 1 | ENOENT `Karakter/Resources/KorantEsya/a_mage_0_boots.png`: çıktı üretilmemiş (gitignore). Kusur değil; görsel üretim bu işte yapılmadı |
| `node unity/tools/esya_adlari.mjs --denetle` | 0 | 702 eşya, 606 Türkçe çeviri, 44 set |
| `node unity/tools/beceri_adlari.mjs --denetle` | 0 | 169 Türkçe beceri adı |
| `node unity/tools/karakter_kimlikleri.mjs --denetle` | 0 | güncel |
| `node unity/tools/js_esitle.mjs --denetle` | 0 | 81 dosya güncel |
| `node unity/tools/destan_resimleri.mjs --denetle` | 0 | 4 paket, 8 çizim |
| `node unity/tools/varlik_cikar.mjs --paket-sina` | 0 | 26 paket, 1.852 parça, 182 bozuk girdi doğrulandı |
| `git apply --check UT10_kaynak_esleme_denetle.patch` (temiz 0d9687f6) | 0 | |
| Uygula-doğrula: yeni dosya silindi → `git apply --check` → `git apply` → `cmp` yedekle aynı → yeniden koşum | 0, 0, aynı, 2 | sonuç değişmedi |
| `node unity/tools/kaynak_esleme_denetle.mjs --json …` (yama sonrası) | **2** | 0 hata, 2 uyarı (yalnız K2 raporu); 702/702 kimlik harf duyarlı eşleşti, 0 artık, 14 paket, 1.752 parça, 40 eşsiz ganimet, 153 KorantSefer adı, D1 ATLANDI |
| `node olumsuz_kontrol.mjs <worktree> <geçici>` | 0 | 6 bozuk kopyanın hepsi yakalandı (aşağıda) |

Önce/sonra: düzeltme yaması olmadığı için "önce düşen test" yok; araç tabanda temiz (0 hata).

## Olumsuz kontrol (geçici bozuk KOPYA kökler; gerçek dosyalara sembolik bağ, yalnız bozulan dosya kopya; worktree temiz kaldı)

| Bozulma | Araç çıkışı | Yakalayan satır |
|---|---|---|
| N1 `rev04-dizin.js`: `esya:w:sword:1` +16 bayt, komşusu −16 (bitişik, paket SHA aynı) | 1 | `O1 r4.esya / esya:w:sword:1: WebP RIFF boyu 5564 ≠ parça 5580` ve `w:sword:2 görsel imzası yok`. **Var olan `paket_dogrula.mjs` aynı dizinde GEÇTİ** (boşluk kanıtı) |
| N2 `esya2.js` W046 base64'ünde 1 harf | 1 | `E3 W046 w:staff:0: SHA-256 2a0fbec9cc59… ≠ 3726f125a51a…` |
| N3 REV04 anahtarı `esya:w:Sword:2` | 2 | `E2 w:sword:2: Resources adı yalnız harf duyarsız eşleşiyor (w_Sword_2)` |
| N4 adres `esya.bin?v=0123456789` | 1 | `O1 r4.esya: adres sürüm eki … paket SHA öneki değil` |
| N5 `ZaferDoku`'ya `"anit_kayip"` | 1 | `K1 … ZaferDoku "anit_kayip" KorantSefer'de üretilmiyor` |
| N6 sahte `Karakter/liste.json` (CRC bozuk PNG, eski kaynak SHA) | 1 | `D1 … IHDR CRC bozuk`, `D1 … SHA-256 liste.json ile tutmuyor`, `D1 … liste "kaynak" SHA'sı bugünkü paketteki … değil` |

## Bulgular (kanıtla)

- **Kusur yok** (702 eşya, 3 korunan kimlik, 14 paket, KorantSefer alanı). Ürün düzeltmesi yapılmadı.
- **Boşluk (araçla kapatıldı):** REV04 dizinlerinde parça SHA'sı yok (`oyun-son/js/rev04-dizin.js` biçimi `[anahtar, ofset, uzunluk]`); `paket_dogrula.mjs:13-26`
  bitişik iki sınır kaymasını geçirir (N1).
- **Bilgi:** `karakter_sahnesi.mjs:83,89` 702 yolu küçük harfle karşılaştırır; harf duyarlı eşleşme bu tur 702/702.
- **Bilgi:** `Assets/_Korant/**` için `.meta` dosyaları depoda yok (`git ls-files … '*.meta'` = 2): GUID'ler Editör'de üretilir; sahne başvuruları
  `YerelKurulum.cs` ile yeniden kurulur. Araç `.meta` denetlemez.
- **K2 raporu (kusur değil):** `YerelSes.cs:69` (ses — Astra alanı; `o.klip` sonra `if(!o.klip)` ile yeniden yüklenir), `SavasArenasi.cs:70` (`KorantArazi/Yuzey` depoda var).

## Unity'de açık kalan Play Mode adımları

`EKRANLAR.md` tablosu (37 satır) — hepsi AÇIK. Kaynak eşlemesi için en kısa adım: üretimden sonra `node unity/tools/kaynak_esleme_denetle.mjs`
(D1 dahil 0 hata) → Play → S2 kaydı → Çanta'da 8 sayfa + Ansiklopedi'de bir eşsiz eşya + Sefer VS ekranı: boş simge yok.

**EKRANLAR.md düzeltmeleri (kaynaktan doğrulandı):** savaş girişleri başkentte "Kapı" değil alt sağ **Savaş** düğmesi (`YerelGiris.Sehir.cs:179`
→ `yol`; dört kart Sefer/Keşif/Zindanlar/Meydan, `DunyaMotoru.Diyar.cs:215`); Mühürlü Oda Zindanlar menüsünde (`Diyar.cs:268-269`); `gate` yalnız
Oba'da. S4: kurtarma yalnız iki yuva da okunamaz ya da çatışma varsa açılır (`YerelGiris.Kurtarma.cs:10`, `YerelGiris.cs:326`). S2: Editör'de
aktarım `OpenFilePanel` ile `.json` (`Aktar.cs:92-94`); depodaki tek doğrulanmış sentetik zarf `MotorTest/web_kaydi.mjs` yalnız düşük seviyeli dünya
verir (koşuldu: 1 ve 3 karakter, boş çanta) → Sv. 40/dolu çanta S2'si **kurulum doğrulanmadı**; S2/S3 satırları buna bağlı AÇIK.

**Geç yüklenen kaynak:** araç K2'de `Resources.Load` sabit yollarını yalnız LİSTELER ve görünür koruması olmayan çağrıyı raporlar; yükleme
ZAMANLAMASI (açılışta mı, ekran açılınca mı, ilk karede boş doku) statik olarak denetlenmez → Play Mode'da AÇIK (EKRANLAR.md satır 11, 27, 30:
ilk açılışta boş simge/doku görülmemeli).

## Fable yeniden doğrulaması (temiz kopya `0d9687f6`, 18.12.2026 23:2x UTC)
UT9+UT10 birlikte uygulandı (0/0). `node unity/tools/kaynak_esleme_denetle.mjs --json …` çıkış **2**: 0 hata, 2 uyarı, 702 kimlik, 14 paket,
1752 parça; JSON yalnız `ozet.kok` yolunda farklı. `SHA256SUMS` doğrulandı (çıkış 0).
