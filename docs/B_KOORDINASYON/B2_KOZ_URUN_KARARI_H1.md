# B2-02 Köz Ekonomisi — Kesin Ürün Kararı (H1) ve Kabul Kapıları

> **08.12.2026 — REV04 YÜRÜRLÜKTE (kullanıcı onayı).** [Bağlayıcı REV04 kararı](B2_KARAR_REV04_KABUL.md), bu dosyadaki çelişen R28/R29/NT/0-ihlal/S1/Köz/yetki hükümlerine üstün gelir. Eski kayıtlar tarihsel korunur. KS1 ve R29 v2 teknik uygulaması henüz tamamlanmadı; yeni ölçüm sonucu veya PASS iddiası yok. Batu yalnız grafik + açık iş kaydı + özel şerhli B6-Ara Yapıt; Opus kapalı, Batu tek entegratör, izole teknik destek. B3/B4/B5/B6 ve bağımsızlık, güvenlik, yayın sınırları korunur.


- **Karar Tarihi:** 2026-12-03
- **Karar Sahibi:** Kullanıcı / GPT (kesin ürün kararı)
- **Ortak Kayıt:** Neon (`team-b/integration`, belge-only; B2-02 ve B2 kabulü **AÇIK** kalır, bu ürün kararıyla B2 kapatılmaz)
- **Doğrulanan Dayanak:** Neon `fe5459336d825205a7b559f2b4d2a42064f16a37` + Codex `865c5291e9f5da3fd9aa98bead94f20aafa6efce` (ham arşiv SHA-256 + 268 iç dosya, 256 yörünge / 54.618 savaş) ve `oyun-son/shared/items.js` Örs kodu.

## 1. Kesin Ürün Kararı: H1 (`0,30` Tav Közü / Oyuncu / 65 Gün)

- **Seçilen Hedef:** **`0,30` Tav Közü / oyuncu / 65 gün** (`19,20` Köz / 64 oyunculuk tam katmanlı blok).
- **H2 (`0,15`) Reddedildi.**
- **Kapsam Sınırı:** Bu hedef **yalnız Dünya Baskını'nın kişisel katkı birikimi** için geçerlidir.
  - Kesirli birikim ölçüme dahildir.
  - Harcanabilir tam Köz ve ortak baskın baraj postası **ayrı sayılacaktır**.
- **Ortalama Hız Uyarısı:** Sabit hızda `0,30` Köz/65 gün ortalama `217` gün/Köz (H2 `433` gün/Köz) eder; bunlar **bireysel garanti değildir**. Yalnız mevcut katsayıyı H1'e ölçeklemek `Sur 0,386` vs `Alaz 0,196` (`1,97×`) uzmanlık farkını kapatmamaktadır.
- **Örs ve Kaynak Kuralları:**
  - Örs'te Köz zorunlu ödeme değildir; deneme başına `1` adet tüketilip başarı olasılığını `×1,2` artırır (`+5→+7`: `1,85` Köz, `+5→+8`: `6,79` Köz; sis ve Muska yokken yalnız `+6` ve üstünde kullanıldığında).
  - Közsüz yükseltme mümkündür; taş, akçe, Muska ve başarısızlıkta seviye kaybı **ayrı ölçülecektir**.
  - **Kaynak miktarı veya Örs kuralı değiştirilmeyecektir.**
  - Önceki Rev. 2'deki `~28–100+ Köz` kaba tahmini **doğrulanmış oyuncu arzı değildir** (ortak baraj `0` kalabilir ve Akın ödülü haftalık sabit değildir); geliştirici hibeleri arz defteri dışındadır.

## 2. Zorunlu Kabul Kapıları (B2-02 Köz)

### Kapı 1 — Kişisel Katkı Arzı (`[0,285; 0,315]`)
- Başlangıç bakiyesi `0` iken, dondurulmuş 65 günlük referans kohortunda kişisel katkı ortalamasının **blok bazlı `%95` güven aralığının tamamı `[0,285; 0,315]`** içinde olacaktır (`±%5`).
- Eski `%50` hasar eşiği kuralı eşlenmiş raporda **kalacaktır**; yeni ödeme eski kurala bağlanmayacaktır.

### Kapı 2 — Uzmanlık Adaleti (`≤ 1,50`), Eşya Avantajı (`[1,15; 1,30]`) ve XP (`40/36/32/28 ± 1`)
- Eşit yasal donanım bütçesi ve katılım fırsatında **en yüksek / en düşük uzmanlık ortalaması `≤ 1,50`** olacaktır.
- Sekiz uzmanlığın dört premium kademesi ve iki halktaki dağılımı **ayrı gösterilecektir**.
- Değişmezler zorunludur: geçerli katkıya pozitif taban, eşit puana eşit ödeme, içbükey azalan getiri, `D/H/A/M/C`, AFK ve çift ödeme korumaları, sabit noktalı iç birikim (`1 Köz = 1.024.000`, `kozp` korunur) ve eski kayıt uyumu.
- **Sv30 / Sv50 / Sv65 Nadir `+7/+5`** oranlarının her `%95` güven aralığı **`[1,15; 1,30]`** içinde olacaktır.
- **XP ilerlemesi `40 / 36 / 32 / 28 ± 1` gün** korunacaktır.

### Kapı 3 — 65 / 180 / 365 Gün Kaynak–Harcama–Bakiye Defteri ve Tekrarlanabilir Normal Oyuncu Rotası
- **Bot katkısı olmadan** düşük / orta / yüksek katılımlı sunucularda, **Normal ve premium** için **65 / 180 / 365 gün** kaynak–harcama–bakiye defteri çıkarılacaktır.
- **Arz defterine girecek tüm meşru kaynaklar** (geliştirici hibeleri hariç):
  1. Dünya Baskını kişisel katkı birikimi (kesirli birikim ve harcanabilir tam Köz ayrı),
  2. Dünya Baskını ortak baraj postası (katılan oyuncuya kapanışta `0 / 2 / 7`),
  3. Aylık görevler 6/6 (`+2`),
  4. Akın `≥ 500` (`+1` / başarılı koşu),
  5. Yeraltı Ocağı son kat (`+1` / dönem),
  6. Kristal Nöbeti sandıkları (`+1 / +3`),
  7. Azılı / kaptan / boss düşümleri (`drops.js`).
- **Ayrı raporlanacak çıktılar:** İlk harcanabilir Köz günü, sıfır alan payı, `+7 / +8 / +9 / +10` erişimi, taş/akçe/Muska ve başarısızlıkta seviye kaybı.
- **Tekrarlanabilir Normal Oyuncu Rotası:** Ortak barajın **hiç açılmadığı** senaryoda Normal oyuncunun **65 günde, premium veya grup ödülü varsaymadan, mevcut kurallarla en az `1` tam Köz'e** ulaşabileceği tekrarlanabilir rota kanıtlanacaktır. Kaynak miktarı veya Örs kuralı değiştirilmez; **rotanın kanıtı yoksa erişim kapısı açık kalır.**

## 3. Bağımsız Doğrulama Protokolü (Sonnet Alt Ajanı)

- **Örneklem:** Birleşik aday SHA'sı, koşucular, takvim, ağırlıklar ve ölçütler dondurulduktan sonra Sonnet **`16` yeni bağımsız blok × `64` = `1.024` yörünge** (`8` uzmanlık × `4` premium × `2` halk) çalıştıracaktır.
- **Gerekçe:** Muhafazakâr `CV = 0,035` ve `%1` sapmada `8` blok yalnızca `%77,7` güç verirken, `16` blok **`%98,9`** güç sağlar.
- **Birim ve Gizlilik:** Güven aralığının birimi **blok**tur; tekil savaşlar bağımsız oyuncu sayılmaz. Holdout'a bakıp katsayı, eşik veya örneklem değiştirilmez; tohumlar gizli kalır (`02835df` taahhüdü geçerlidir).

## 4. Dosya Sahipliği ve V4.2 Hükümleri

- `DOSYA_SAHIPLIK.csv` hedefli atamaları (`katki.js`, `modes.js` L542–548, `state.js` L30 → Codex; `meydan-denge.js` → Opus) geçerlidir.
- NI-2(a) `0c24d83` dondurulmuş koşucuları, ikame holdout `02835df`, B4/B5 kullanıcı izin kapısı ve diğer tüm V4.2 hükümleri aynen geçerlidir.

## 5. Codex B2-02 Geliştirici Adayı Neon İnceleme ve Birleşim Kaydı (`516f610` / `c3e0bed`)

- **Mühürlü kaynak commit'i:** `516f61017790711528f212aa52b144ef6d45434e` (`ADAY_DOSYALARI.sha256`: **`1.071/1.071 OK`**)
  - `oyun-son/shared/katki.js`: `7f279ebe2af4327487a41c8e861700b42d6cb3a2fb492f6e52e3e1fe8e3d63f8`
  - `oyun-son/shared/modes.js`: `b39a0999fd178229061b92e9c11ce862a25047a1cb3b1083742501a02aed95c8` (yalnız Dünya Baskını `settle` L542–548)
  - `oyun-son/shared/state.js`: `6e93f0fd40edaa015ed99eab4080aefe3ddb162c50c6e9b608282ad1ca9fd411` (yalnız `kozr: 0` L30)
  - Dosya sahipliği ihlali yok; `pk-*`, `index.html`, `durum.json` ve Opus savaş dosyalarına dokunulmadı.
- **Kanıt ve rapor commit'i:** `c3e0bed1cac6c2a8faaf628712fe609d063ae1cc` (`koz-h1-kanit/SHA256SUMS`: **`57/57 OK`**; `516f610..c3e0bed` arası kod farkı `0`).
- **İki Eski Birim Testi Uyarlaması Denetimi (`NEON_H1_BIRIM_UYUM.patch`, SHA-256 `402e7be3b89f319dbba3a80ec67fe48757d2abf6b94067b5a7a0268a17750edf`):**
  1. `test/birim/katki.mjs`: Eski binde tam sayı (`pay % 1000`) beklentisini yeni sabit-nokta ölçeğine (`p.kozp * 1024 + p.kozr === payUnits % 1024000`, bozuk `kozp`/`kozr` sıfırlama koruması) uyarlar ve 6 katkı noktasında bağımsız H1 formül doğrulaması ekler. **Kabul şartı gevşetmesi yok — birleşimde Neon tarafından uygulanacak.**
  2. `test/birim/xp_goc.mjs`: Eski kayıt göçünde `xp/xpCurve` dışında yalnız yeni `kozr: 0` varsayılan alanına izin verir (`eq(p.kozr, eski.kozr ?? 0)`). **İdempotency ve tüm diğer alan değişmezliği korunuyor — birleşimde Neon tarafından uygulanacak.**
- **PostgreSQL Tam Regresyon Kaydı:** Codex'in geçici geliştirici ağacındaki standart tam regresyon koşusu sistem PostgreSQL atlaması nedeniyle çıkış kodu `1` döndürmüştür (gömülü gerçek PG hedefli koşusu `48/48`, atlama `0` geçmiştir). **Birleşik adayda gerçek PostgreSQL dahil eksiksiz standart tam regresyon (`0` atlama, `RC=0`) zorunludur.**
- **Birleşik Kabul Kilidi:** Opus (`team-b/opus-balance`, `0dd53d9`) mühürlü adayını teslim edene kadar birleşik kabul başlatılmaz; H1 bağımsız `16×64 = 1.024` doğrulaması ve diğer tüm V4.2 kabul kapıları açık kalır.

