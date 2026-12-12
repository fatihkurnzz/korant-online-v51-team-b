# YTK — Klan/İttifak/Hisar yetki matrisi + Hız freni ve paylaşılan adres (CGNAT)

- Aday kaynak SHA: **d80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a** (izole kopya `k-klan`, oyun kodu DEĞİŞTİRİLMEDİ)
- Yöntem: bütün sonuçlar **gerçek HTTP** ile (iki `createServer` örneği aynı MemoryStore'a bağlı; ölçümlerde gerçek `node sunucu/sunucu.mjs` süreci + Chromium). Ön koşullar (seviye, akçe, hesap yaşı, klan hazinesi/seviyesi) depo yamasıyla hazırlandı; denenen her işlem HTTP'den yapıldı.
- Önceki bulgular tekrarlanmadı: EKO-01 (hayalet üyelik), EKO-02 (PG sıcak belge çekişmesi). PG koşusu yapılmadı (gerekmedi; yarış senaryoları mem'de sürüm denetimli commit yolunu sınar — bkz. "Yapılamayanlar").

## Özet bulgu tablosu

| ID | Önem | Durum | Tek satır |
|---|---|---|---|
| YTK-01 | ORTA | FAIL (canlı) | Giriş freni adres başına 60 hata/15 dk: aynı adresteki (CGNAT) tek kişi 60 rastgele kullanıcı adıyla tüm adresin **doğru şifreli girişlerini** 15 dk kilitliyor; her 15 dk yinelenebilir |
| YTK-02 | ORTA | FAIL (canlı) | API freni adres başına 25 rps/80 patlama: ölçülen gerçek istemci hızıyla tek adres arkasında **~55–60 tipik / ~95 boşta oyuncuda 429** başlıyor; 429 savaş başlangıcını/hamlesini/sonucunu düşürüyor; tek kötü niyetli istemci aynı adresteki herkesi kilitleyebilir |
| YTK-03 | ORTA | FAIL (canlı) | `ui-kesif.js havBilgi` hata (429/ağ) aldığında beklemesiz yeniden deniyor: savaş öncesi ekranında ~85 ms aralıkla `quick.info` seli (1,5 sn'de 17 ardışık 429) — freni besleyen pozitif geri besleme |
| YTK-04 | DUSUK | FAIL (canlı) | Kayıt freni adres başına 6/saat: CGNAT/okul/kafe arkasında 7. yeni oyuncu 1 saat kayıt olamıyor |
| YTK-05 | DUSUK | FAIL (canlı) | Atılan üyenin kaydında `p.clan`/`clanTag.f` (karargâh bonusları: talim +%, demirhane −%) ping/clan.view gelene kadar kalıyor; atılan oyuncu bonusları kullanmaya devam ediyor |
| YTK-06 | DUSUK | FAIL (canlı) | Dağılan klan ittifak belgesinde kalıyor; 3 klanlık ittifakta bir yuvayı kalıcı işgal ediyor (ittifak bozulana dek) |
| YTK-07 | DUSUK | FAIL (canlı) | Devirde yardımcı yuvaları doluysa eski reis Kıdemli oluyor; onay kutusu "sen Yardımcı olacaksın" diyor |
| YTK-08 | BILGI | PASS | 38 işlem × 9 aktör = 342 çağrılık yetki matrisi kaynak/arayüz beklentisiyle **birebir** (sapma 0, 5xx 0); 13 yarış/yaşam döngüsü senaryosu PASS |
| YTK-09 | BILGI | ACIK_RISK (okuma) | Hile puanı `rate` türü tanımlı (guard.js:17,27,60) ama hiçbir yerde üretilmiyor: 429 yasak/puan doğurmuyor (CGNAT için iyi; "ısrarlı sel" cezası da yok). Fren sunucu örneği başına bellekte ve tam adrese (IPv6 /128) bağlı |

---

## Görev 1 — Yetki matrisi

### Rütbeler ve yetkiler (kaynak: `oyun-son/shared/clan.js:35-54`)
Reis (3, en çok 1) · Yardımcı (2, en çok 2) · Kıdemli (1, en çok 6) · Üye (0). `can(rank, perm)` = sıra ≥ `PERMS[perm].min`:
invite 1 (davet, başvuru kabul/ret) · hunt 1 · hq 2 (karargâh + ittifak işleri, hisarops.js:192) · kick 2 · rank 2 · notice 2 (duyuru/alım/en düşük güç) · banner 3 · transfer 3. kick/rank ayrıca yalnız **kendinden düşük** rütbeye (clanrules.js:198), verilen rütbe kendi rütbesinden düşük olmalı (498), `reis` rütbesi verilemez (495). `clan.mail` yalnız `d.leader` (352). Bağış, görev, dükkân, sandık, yardım isteme/etme: her üye. Arayüz (`js/ui-klan.js:163-189`, yetki tablosu 169-170) aynı tabloyu gösteriyor.

### İşlenen işlemler
clanrules.js: clan.search/create/join/apply/unapply/decline/mail/leave/view/page/claim/accept/reject/invite/kick/rank/transfer/settings/banner/donate/hqup/quest/buy/hunt, siege.top · hisarops.js: hisar.view, ally.list/invite/accept/decline/leave, help.ask/give, dev.hisar (yalnız ctx.dev).

### Matris (gerçek HTTP; İ = izin, r = ret; `!` olsaydı sapma) — `kanit/01_matris.log`
Aktörler: A klanı R(reis) Y(yardımcı) K(kıdemli) U(üye); B klanı (yabancı) R2, U2; A'nın müttefiki C klanı RC, UC; N klansız.

```
işlem                              R   Y   K   U   R2  U2  RC  UC  N
clan.kick U(A)                     İ   İ   r   r   r   r   r   r   r
clan.kick K(A)                     İ   İ   r   r   r   r   r   r   r
clan.kick Y(A)                     İ   r   r   r   r   r   r   r   r
clan.kick R(A)                     r   r   r   r   r   r   r   r   r
clan.kick U2(B)                    r   r   r   r   İ   r   r   r   r
clan.kick UC(C,müttefik)           r   r   r   r   r   r   İ   r   r
clan.rank U→kidemli                İ   İ   r   r   r   r   r   r   r
clan.rank U→yardimci               İ   r   r   r   r   r   r   r   r
clan.rank U→reis                   r   r   r   r   r   r   r   r   r
clan.rank Y→uye                    İ   r   r   r   r   r   r   r   r
clan.rank R→uye (reisi düşür)      r   r   r   r   r   r   r   r   r
clan.rank kendini→yardimci         r   r   r   r   r   r   r   r   r
clan.rank U2(B)→kidemli            r   r   r   r   İ   r   r   r   r
clan.transfer →U(A)                İ   r   r   r   r   r   r   r   r
clan.transfer →kendisi             r   r   r   r   r   r   r   r   r
clan.transfer →U2(B)               r   r   r   r   İ   r   r   r   r
clan.settings open / notice        İ   İ   r   r   İ   r   İ   r   r
clan.banner                        İ   r   r   r   İ   r   İ   r   r
clan.hqup talim                    İ   İ   r   r   İ   r   İ   r   r
clan.hunt diff1                    İ   İ   İ   r   İ   r   İ   r   r
clan.accept N2 (A başvurusu)       İ   İ   İ   r   r   r   r   r   r
clan.accept N3 (B başvurusu)       r   r   r   r   İ   r   r   r   r
clan.reject N2                     İ   İ   İ   r   r   r   r   r   r
clan.invite T                      İ   İ   İ   r   İ   r   İ   r   r
clan.invite O (öbür ırk)           r   r   r   r   r   r   r   r   r
clan.mail                          İ   r   r   r   İ   r   İ   r   r
clan.donate 1000                   İ   İ   İ   İ   İ   İ   İ   İ   r
clan.leave                         İ   İ   İ   İ   İ   İ   İ   İ   İ (klansızda işlemsiz ok)
clan.view / hisar.view             İ   İ   İ   İ   İ   İ   İ   İ   r
clan.unapply / decline (yok)       r   r   r   r   r   r   r   r   r
ally.invite B                      İ   İ   r   r   r   r   İ   r   r
ally.accept B (teklif yok)         r   r   r   r   r   r   r   r   r
ally.decline B                     İ   İ   r   r   İ   r   İ   r   r (teklif olmasa da işlemsiz ok)
ally.leave                         İ   İ   r   r   r   r   İ   r   r
help.ask (iş yok)                  r   r   r   r   r   r   r   r   r
```
Ret kodları doğru nedeni veriyor (`kanit/01_kodlar.log`): yetkisiz → `no-perm`, başka klanın üyesi → `no-member`, başka klanın başvurusu → `no-apply`, klansız → `no-clan`, reis rütbesi → `bad-rank`. `clan.hqup` bedeli yalnız klan hazinesinden düştü (1 000 000 → 985 000), işlemi yapanın akçesi değişmedi (Δ=0) → "ödemeyi başkasına yükleme" yok. **Beklenmeyen izin: 0. Beklenmeyen ret: 0.**

### Yarış ve yaşam döngüsü (`betik/yaris.mjs`, `kanit/02_yaris_mem.log`, her biri 15 tekrar, iki sunucu örneği)
| Senaryo | Sonuç | Dağılım |
|---|---|---|
| S1 reis aynı anda iki kişiye devreder | PASS (tek reis) | ok/no-perm ×15 |
| S2 devir + aynı hedefi atma | PASS | ok/no-perm ×15 |
| S3 reis Y'yi düşürürken Y, K'yı atar (kayıp güncelleme) | PASS | ok/no-perm ×15 |
| S4 son yardımcı yuvasına iki eşzamanlı terfi | PASS (≤2) | ok/rank-full ×15 |
| S5 aynı başvuruyu iki yetkili kabul | PASS (tek kayıt) | ok/no-apply ×15 |
| S6 reis ayrılırken devir | PASS (tek reis, ayrılan üyelikte yok) | ok/no-clan ×15 |
| S7 reis ayrılınca devir en yüksek rütbeye | PASS | Y reis |
| S8 devirde yardımcı yuvaları dolu | **FAIL → YTK-07** | eski reis = kidemli |
| S9 son üye ayrılınca klan + ad kilidi silinir, ad yeniden alınır (yeni kimlik) | PASS | |
| S9b eski klana katılım / eski davet görünürlüğü | PASS | no-clan, davet yok |
| S9c ölü klan ittifak yuvası | **FAIL → YTK-06** | |
| S10 atılan üye | **FAIL → YTK-05** | |
| S11 yardım yetkisi (kendi/müttefik/yabancı/klansız, ittifak sonrası) | PASS | self/ok/ok/not-ally/no-clan, helped, not-ally |
| S12 2/3 ittifaka iki klan aynı anda katılır | PASS (≤3) | ok/ally-full ×8 |
| S13 atma + rütbe + kendi ayrılması aynı anda | PASS | |
| S14 bayat ittifak teklifi → dolu ittifak | PASS | ally-full |

### YTK-05 (DUSUK) — Atılan üyenin bayat klan etiketi ve karargâh bonusu
- Dosya: `oyun-son/shared/clanrules.js:180-184` (`mine` → `clearClan`, ardından `fail` → kayıt yazılmaz), `clanrules.js:625-631` (`after` yalnız `ping` ve koşullu `battle.finish`), `clan.js:181` (`hqPct` `p.clan && p.clanTag` ile okur), istemci `ping`'i yalnız karakter seçiminde ve haftalık bölge eşitlemesinde atar (`js/api.js:176`, `js/ui-dunya.js:85`).
- Tekrar: `cd k-klan/_opus_denetim/betik && node bayat.mjs`
- Beklenen: atılma sonrası oyuncunun klan bonusları sona ermeli.
- Gerçek: atıldıktan sonra mail.who/mail.list/clan.donate(no-clan)/hisar.view(no-clan)/arena.list sonrası kayıtta `p.clan` duruyor, `hqPct(talim)=6`, `hqPct(demirhane)=-6`; yalnız `ping` temizliyor. `kanit/03_bayat.log`.
- Kök neden: üyelik eşitlemesi hata fırlatan yolda yazılmıyor; savaş/örs bonusu belgeyi değil kayıttaki önbellek etiketi okuyor.
- Çözüm: `mine` boş dönünce temizliği `fail`'den bağımsız kalıcılaştır (ör. `mustMine` yerine `{gone:true}` döndür veya dispatch'te üyelik temizliğini hata durumunda da ayrı commit et); `hqPct`/talim için savaş başlangıcında belge doğrulaması; istemci `ping`'ini periyodik yap.
- Fable REV04'ten etkilenir mi: HAYIR.

### YTK-06 (DUSUK) — Dağılan klan ittifak yuvasını işgal ediyor
- Dosya: `clanrules.js:369` (son üye ayrılınca `del clan` + `clanname`; ally belgesine dokunulmuyor), `hisarops.js:197,274` (`clans.length >= allyMax` ölü kimliği sayar).
- Tekrar: `node yaris.mjs mem` (S9c).
- Gerçek: A–C ittifakında A dağıldı → ittifak belgesi `[A(ölü), C]`; C bir klan daha alabildi, ikincisi `ally-full` (ölü klan 3 yuvadan birini tutuyor). Görünümde ölü klan listelenmiyor (hisar.view atlar) → oyuncu neden dolu olduğunu göremez.
- Çözüm: klan silinirken `d.ally` varsa ittifaktan çıkar (ally.leave mantığı); `join`/`ally.invite` sayımında var olmayan klanları ayıkla.
- Fable REV04: HAYIR.

### YTK-07 (DUSUK) — Devir metni
- `ui-klan.js:189` "sen Yardımcı olacaksın"; sunucu `clanrules.js:512-513` yuva doluysa Kıdemli/Üye yapar. S8: 2 yardımcı varken devir → eski reis `kidemli`. Çözüm: metni koşullu yaz ya da onay kutusunda gerçek sonucu göster. REV04: BELKI (arayüz metni).

### Kaynak okumasıyla notlar (ACIK_RISK değil, BILGI)
- `clan.page` başka klanın `leader` kimliğini döndürüyor (clanrules.js:422); oyuncu kimlikleri zaten kartlarda açık, risk düşük.
- `ally.accept` davet eden klanın **o anki** ittifakına katar (hisarops.js:290); davet sonrası F başka ittifaka geçtiyse kabul eden farklı bir ittifaka girer (doluysa S14'teki gibi reddedilir). Tasarım sorusu.
- `ally.decline` var olmayan teklif için de `ok` döner ve klan belgesini yazar (işlemsiz yazım; EKO-02 çekişmesini gereksiz artırır).

---

## Görev 2 — Hız freni ve paylaşılan adres

### 2a. Gerçek istemcinin istek hızı (Playwright, sunucu kipi, `DD_API_RPS=0`) — `betik/istek-olc.mjs`, `kanit/04_istek_olcum.json`
İstemci istekleri **sekme başına sıraya** koyuyor (`js/api.js:193-201`, eşzamanlılık 1).

| Faz | Süre | İstek | Ort. rps | Tepe/1 sn | Baskın türler |
|---|---|---|---|---|---|
| Açılış (giriş→ana ekran) | 48,5 sn | 10 | 0,21 | 5 | /api/me, char.select/list, chat.peek, mail.list… |
| Ana ekran boşta | 60 sn | 15 | **0,25** | 2 | chat.peek (5 sn, `ui-social.js:89`), notif.peek (30 sn), online.tick (60 sn) |
| Sohbet şeridi klan sekmesi | 30 sn | 9 | 0,30 | 2 | chat.list |
| Pencere aç/kapa (klan, posta, sıralama, bildirim ×4) | 41,6 sn | 35 | **0,84** | 3 | mail.list, clan.view, notif.peek, rank.* |
| Sohbet penceresi | 30 sn | 10 | 0,33 | 1 | chat.list (3,5 sn, `ui-social.js:130`) |
| Savaş 1-1 (oto) + bekleme | 41,8 sn | 16 | 0,38 | 3 | battle.start, **battle.act ×8** (hamle başına bir istek), battle.finish |
| Savaş sonrası boşta | 20 sn | 8 | 0,40 | 2 | chat.peek |
Tipik karışım (boşta→şerit→pencere→sohbet→savaş→boşta, 222,6 sn) = 93 istek → **0,418 rps/oyuncu**.

### 2b. Kaç oyuncuda 429? Hesap ve gerçek deney
Hesap: sürekli doluluk N·r > 25 rps; patlama 80 jeton geçişi (80/(N·r−25)) sn erteler.
- Boşta (0,25–0,27): N ≈ **93–100**. Tipik (0,418): N ≈ **60**. Yoğun menü gezintisi (0,84): N ≈ **30**.

Deney (`betik/cgnat.mjs`: N sanal istemci, tek adres 127.0.0.1, ölçülen istek dizisini rastgele evreyle yeniden oynatır, 60 sn, gerçek fren 25/80) — `kanit/05_cgnat.jsonl`:

| N | Desen | Gerçek rps | 429 | Oran | İlk 429 |
|---|---|---|---|---|---|
| 30 | tipik | 12,97 | 0 | 0 | – |
| 50 | tipik | 20,62 | 0 | 0 | – |
| 60 | tipik | 27,37 | 67 | %4,1 | 28,7 sn |
| 70 | tipik | 27,50 | 76 | %4,6 | 33,9 sn |
| 90 | tipik | 36,95 | 639 | %28,8 | 6,6 sn |
| 100 | boşta | 26,95 | 48 | %3,0 | 34,1 sn |
| 120 | boşta | 32,12 | 351 | %18,2 | 11,2 sn |
Hesap ile uyumlu (ilk 429 anları patlama tükenme süresiyle örtüşüyor). Not: deneyde istekler gövdesiz (`{type}`) oynatıldığından kural reddi (200 ok:false) payı var; fren her isteği saydığı için sonuç değişmez.

### 429 alan istemci ne yapıyor (gerçek tarayıcı, fren 0,3 rps/4 patlama) — `kanit/06_fren_ui.json`, `kanit/08_vs_dongu.json`
- `ApiError('rate')` → `ui-core.js:73 run` "Çok hızlı istek. Biraz yavaşla." bildirimi; **yeniden deneme yok** (yalnız `network` kodu yeniden denenir).
- **battle.start 429 → savaş başlamadı** (gözlendi). Kaynak okuması: `battle.act` 429 → `ui-battle.js:296` `toast` + `null` (hamle kaybı/savaş kopuk), `battle.finish` 429 → `ui-battle.js:303` döngü kırılır, sonuç ekranı yok, `ACT.hub()` (sunucu savaşı açık kalır; sonraki giriş/yeniden deneme davranışı ölçülmedi).
- `online.tick` 429 → o dakikanın çevrimiçi süresi yazılmaz (`ui-cevrimici.js:28`, okuma).
- **YTK-03**: `quick.info` 429 → `havBilgi` finally → `redraw` → `hooks.vsHav` → `!HV.info` → yeniden `havBilgi`: 06'da 1,5 sn içinde 17 ardışık 429 (~85 ms aralık) ve döngü yalnız ekran değişince durdu; 08'de (fren 3 rps + aynı adreste 4 rps'lik ikinci istemci) 429'dan hemen sonra beklemesiz ikinci istek gözlendi.
- Hile puanı: `rate` işareti hiçbir yerde üretilmiyor (`guard.js:130-135 flagOf` yalnız `e.flag`/dev; fren dispatch'ten önce `sunucu.mjs:122`). **429 hile puanına bağlı DEĞİL** (okuma; canlıda 429 sonrası `guard` kaydı oluşmadı — ayrıca doğrulanmadı → ACIK_RISK/BILGI YTK-09).

### YTK-01 (ORTA) — Paylaşılan adreste giriş kilidi (hedefli DoS)
- Dosya: `sunucu/auth.mjs:7` (`maxFailIp: 60`, `failWindowMs: 15 dk`), `auth.mjs:26` (`throttle` şifre doğrulamasından ÖNCE adres sayacına bakar), `auth.mjs:65`.
- Tekrar: `cd k-klan/_opus_denetim/betik && node giris-kilit.mjs`
- Beklenen: başka kullanıcıların hatalı denemeleri doğru şifreli meşru girişi engellememeli (B-25 yorumu da bu ilkeyi söylüyor, `auth.mjs:24`).
- Gerçek: aynı adresten 61 farklı (var olmayan) kullanıcı adıyla yanlış şifre → `401×60, 429×1`; ardından başka bir meşru kullanıcının doğru şifreli girişi **429 "Çok fazla hatalı deneme"**. `kanit/07_giris_kilit.log`. 60 istek 25 rps freninin patlamasına sığıyor (≈3 sn); pencere sabit (ilk hatadan 15 dk) → saldırgan her 15 dk'da 60 istekle adresi sürekli kilitli tutar. Mobil CGNAT'ta bir genel IPv4 arkasında yüzlerce–binlerce abone olabilir.
- Kök neden: adres-tek sayacı kimlik doğrulamasından önce ve doğru şifreyi de engelleyecek biçimde uygulanıyor.
- Çözüm: adres sayacına takılınca doğru şifreyi engelleme yerine maliyet ekle (kademeli gecikme/CAPTCHA/iş ispatı); adres sayacını yalnız *var olan* kullanıcı adlarındaki hatalarla besle veya eşiği yükselt + kayan pencere; başarılı girişte aynı adres için ayrı "güvenilir cihaz" jetonu; IPv6'da /64 anahtarı.
- Fable REV04: HAYIR.

### YTK-02 (ORTA) — API freni CGNAT arkasında meşru oyuncuları 429'a düşürüyor
- Dosya: `sunucu/sunucu.mjs:84-86` (adres başına jeton kovası 25 rps / 80), `sunucu.mjs:122` (bütün /api uçlarında, kimlik doğrulamadan önce).
- Tekrar: `node betik/istek-olc.mjs` (desen) → `node betik/cgnat.mjs 90 60 tipik` (ve 30/50/60/70, `100/120 … bosta`).
- Beklenen: aynı genel adresi paylaşan olağan oyuncular freni tetiklememeli; tek bir istemcinin seli başkalarını etkilememeli.
- Gerçek: tipik kullanımda ~60, boşta ~95 oyuncudan sonra 429 başlıyor; 90 tipik oyuncuda isteklerin %28,8'i reddedildi. 429 savaş başlatmayı engelliyor (gözlendi) ve kaynak okumasına göre hamle/sonuç isteğini düşürüyor. Aynı adresteki tek bir istemci 25 rps göndererek kovayı boşaltır ve o adresteki herkesi (CGNAT'ta tüm operatör abonelerinin bir kısmı) kilitler; YTK-03 bu etkiyi büyütür.
- Risk değerlendirmesi (CGNAT): Türkiye mobil operatörleri IPv4'te yaygın CGNAT kullanır; bir genel adres onlarca–yüzlerce eşzamanlı aboneye paylaştırılabilir, bu oyunun eşzamanlı oyuncusu aynı adreste toplanmaz ama okul/yurt/kafe/kurumsal NAT ve popüler bir saatte aynı CGNAT havuzu birkaç düzine eşzamanlı oyuncuya kolayca ulaşır. IPv6 kullanan abonelerde sorun yok (ama /128 anahtarı aşmayı kolaylaştırır). Çok sunucu örneğinde kova her örnekte ayrı (bellekte) → dengeleyiciye göre etkin sınır değişken, öngörülemez. **Sonuç: ilk sürüm ölçeğinde olası ama orta etkili; kötü niyetli tek komşu ile kesin hizmet kesintisi.**
- Çözüm: frenin anahtarını kimlik doğrulanmış isteklerde **hesap/oturum** yap (adres anahtarı yalnız kimliksiz uçlar ve auth için); adres sınırı yüksek tutulsun (ör. 200–500 rps) ya da adres+hesap iki katmanlı kova; savaş uçlarını (battle.act/finish) frenden muaf tut veya ayrı kovaya al; 429'da `Retry-After` gönder ve istemci kritik uçlarda (battle.*) üstel geri çekilmeyle yeniden denesin; çok örnekte paylaşılan sayaç (Redis/PG) ya da dengeleyicide yapışkan oturum.
- Fable REV04: HAYIR.

### YTK-03 (ORTA) — `quick.info` hata durumunda beklemesiz yeniden deneme döngüsü
- Dosya: `oyun-son/js/ui-kesif.js:113-117` (`havBilgi`: başarısızlıkta `HV.at` güncellenmiyor, finally'de `redraw`), `ui-kesif.js:128-129` (`!I` iken her çizimde `havBilgi(true)`).
- Tekrar: `cd _opus_denetim && FREN_RPS=0.3 FREN_BURST=4 PORT=8822 ETIKET=06_fren_ui node betik/istek-olc.mjs` → `kanit/06_fren_ui.json` içinde `savas_1-1_oto` fazında 208 892–210 423 ms arası 20 `quick.info` (17'si 429).
- Beklenen: hata sonrası en az 2,5 sn bekleme (yorum satırı 127 bunu amaçlıyor).
- Gerçek: ~85 ms aralıkla sürekli istek; döngü yalnız ekran değişince bitiyor. Aynı yol ağ hatasında da (`run` → null) çalışır (okuma; çevrimdışı denenmedi).
- Kök neden: `HV.at` yalnız başarıda yazılıyor; `uyumsuz && !I` dalı zaman denetimini atlıyor.
- Çözüm: `finally` içinde `HV.at = now()` (başarısızlıkta da) ve `!I` dalında da 2,5 sn sınırı; hatada redraw etme.
- Fable REV04: BELKI (ui-kesif.js arayüz dosyası; REV04 dokunuyorsa).

### YTK-04 (DUSUK) — Kayıt freni 6/saat/adres
- `auth.mjs:7,30`; `giris-kilit.mjs`: aynı adresten 8 kişi → `200×6, 429×2`. CGNAT/okul/kafe/fuar tanıtımında yeni oyuncu kaydı bir saat kapanır. Çözüm: eşiği yükselt + CAPTCHA/iş ispatı, IPv6 /64. REV04: HAYIR.

### YTK-09 (BILGI / ACIK_RISK, okuma)
- `guard.js:15-27,60` `rate` türü ve ağırlığı var ama üretici yok → ısrarlı sel cezalandırılmıyor (CGNAT kullanıcıları için olumlu; kötü niyetli sele karşı yalnız fren var).
- `sunucu.mjs:86` kova haritası 100 000 adresi aşınca **tümüyle temizleniyor**: çok adresli (IPv6) saldırgan haritayı doldurup herkesin kovasını sıfırlayabilir (fren atlatma). Canlı denenmedi.

---

## Yürütülen komutlar ve RC
| Komut (cwd `k-klan/_opus_denetim/betik` aksi belirtilmedikçe) | RC | Kanıt |
|---|---|---|
| `node hiz.mjs` (ortam sınaması) | 0 | – |
| `node matris.mjs` | 0 | kanit/01_matris.log, 01_matris.json, 01_kodlar.log |
| `node yaris.mjs mem` | 0 | kanit/02_yaris_mem.log/.json |
| `node bayat.mjs` | 0 | kanit/03_bayat.log |
| `node betik/istek-olc.mjs` (cwd _opus_denetim, PORT 8821) | 0 | kanit/04_istek_olcum.json/.log, 04_olcum_son.jpg |
| `node cgnat.mjs {30,50,70} 60 tipik` | 0 | kanit/05_cgnat.jsonl |
| `node cgnat.mjs 60/90 60 tipik; 100/120 60 bosta` | 0 | kanit/05_cgnat.jsonl |
| `FREN_RPS=0.3 FREN_BURST=4 PORT=8822 ETIKET=06_fren_ui node betik/istek-olc.mjs` | 124 (timeout 420 sn; ölçüm tamamlanıp JSON yazıldıktan sonra kapanışta takıldı) | kanit/06_fren_ui.json |
| `node giris-kilit.mjs` | 0 | kanit/07_giris_kilit.log |
| `FREN_RPS=2/3 … ETIKET=08_vs_dongu node betik/vs-dongu.mjs` (iki koşu, 8823/8824) | 0 / 124 (son koşu kapanışta timeout; JSON yazıldı) | kanit/08_vs_dongu.json |

## Yapılamayanlar / başlanmayan kapsam
- PG ve file depoda yarış senaryoları koşulmadı (süre). Senaryolar `node yaris.mjs file|pg` ile koşulabilir; pg için `nufus` temizliği mem'e özgü olduğundan yaris.mjs'te `st.docs` yerine farklı ırklara dağıtma gerekir. EKO-02 nedeniyle PG'de `conflict` oranı yüksek olacaktır.
- Hisar kuşatma savaşı (battle `hisar` kipi, hak/tries) ve vergi dağıtımının (payout) yetki yönü denenmedi; yalnız hisar.view/ittifak/yardım.
- 429 sonrası açık kalan savaşın sonraki girişte nasıl kapandığı ölçülmedi (battle.finish/act 429 tarayıcıda canlı yakalanmadı; kaynak okuması).
- Gerçek mobil ağ/CGNAT ölçümü yok (tek makine, 127.0.0.1 = tek adres benzetimi). Çok sunucu örneğinde fren davranışı denenmedi.
- İzole PG kümesi açılmadı (durdurulacak küme yok). Sunucu portları 8821–8824 kullanıldı; tüm süreçler kapandı.

## Koordinatör doğrulaması (Opus)
- YTK-01 kaynaktan doğrulandı: `sunucu/auth.mjs:65` `login` önce `throttle(u, ip)` çağırır; satır 26 `hit('i|'+ip, maxFailIp=60)` doluysa doğru şifre denenmeden 429. KABUL.
- YTK-09 = OPUS-05/BEL-02 (tekil). YTK-02 OPUS-05 ile aynı fren tasarımı ailesi.
