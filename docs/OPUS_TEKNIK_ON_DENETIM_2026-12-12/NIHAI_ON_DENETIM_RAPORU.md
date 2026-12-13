# Korant Online V51 — Opus ağır teknik ön denetim (birleşik rapor)

12.12.2026 · Yürütücü: Claude Opus (koordinatör + ana inceleme) ve 9 alt iş kolu (7 Opus, 2 Sonnet alt ajanı; 17:40–21:50 UTC arası kullanım sınırı kesintisi, sonra kaldığı yerden sürdürüldü; Sonnet yalnız test/ölçüm, oyun kodu değiştirmedi).
**13.12 güncellemesi:** ürün başı `bd6491aca9c1eabffa1282868ceeeb4df7bd1720`; NBT/HSR/UZN ve ek kapsam tamamlandı (§8). Fable iş listesi: [`FABLE_TEKNIK_IS_LISTESI.md`](FABLE_TEKNIK_IS_LISTESI.md); kontrol durumu: [`KONTROL_DURUMU.md`](KONTROL_DURUMU.md).
**Bu belge P8 kabulü DEĞİLDİR.** P8 teknik yükünü azaltmak için yapılmış bağımsız ön denetimdir. Ölçülmemiş hiçbir şeye PASS verilmedi.

## 0. Kimlik ve sınırlar
| Alan | Değer |
|---|---|
| Aday kaynak (sabit) | `team-b/batu-devam` = **`d80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a`** (2026-12-12 16:04 UTC, "REV04: Yemin Pazarı 6 / Klan Obası 8 …") |
| Koordinasyon tabanı | `team-b/integration` = `efbc9bd2b819a30a688281627ab2bf446307abc9` (plan: `docs/B_KOORDINASYON/P8_NIHAI_DENETIM_PLANI_2026-12-09.md`) |
| Rapor dalı | `claude/clever-mayer-klxexg`, klasör `docs/OPUS_TEKNIK_ON_DENETIM_2026-12-12/` |
| Fable dalı | Dokunulmadı (aday salt okunur, ayrı çalışma kopyalarında incelendi). Oyun kodu değiştirilmedi; mutasyon/hata enjeksiyonu yalnız geçici kopyalarda yapıldı ve geri alındı (sha256/diff ile kanıtlı). |
| Gizli holdout | Açılmadı, erişilmedi. |
| Kapsam dışı (Fable REV04 sürüyor) | Grafik, ekran tasarımı, yeni görseller, animasyon/efekt, canlı ses-efekt uyumu, oynanış hissi, nihai Yapıt performansı, paketleme/yüklemenin nihai kabulü. Yarım entegrasyon kusur sayılmadı. |
| Ortam | Node 22.23.5, PostgreSQL 16 (izole yerel kümeler, her iş koluna ayrı port), Chromium/Playwright, ffmpeg/ffprobe, .NET SDK 8.0.134 (Jint MotorTest). |

## 1. Alt raporlar (ayrıntı, tekrar adımları, ham kanıt)
| Klasör | Kapsam | Önek |
|---|---|---|
| [`opus_cekirdek/`](opus_cekirdek/RAPOR.md) | Mimari, dispatch, depo anlamı, HTTP, yetki, fuzz, PG çekişme, Unity Jint eşdeğerliği | OPUS- |
| [`ekonomi/`](ekonomi/RAPOR.md) | Atomiklik, yarış, çift ödül/harcama, pazar/posta/Örs/klan, çoklu sunucu PG | EKO- |
| [`kayit/`](kayit/RAPOR.md) | Kayıt, göç, veri kaybı, kopma/yeniden bağlanma, kurtarma | KAY- |
| [`savas/`](savas/RAPOR.md) | Savaş determinizmi, replay, sunucu otoritesi, ortak oda | SAV- |
| [`istemci/`](istemci/RAPOR.md) | Depolanmış XSS (gerçek tarayıcı), jeton/SW/CSP, hesap işlemleri, yasak kapsamı | IST- |
| [`ses_bellek/`](ses_bellek/RAPOR.md) | Değişmeyen ses dosyalarının teknik ölçümü; sunucu/istemci bellek sızıntısı | SES-, BEL- |
| [`odul/`](odul/RAPOR.md) | Ödül talepleri, hafta/sezon dönümü dağıtımları, ulufe, hisar havuzu — 2 sunucu, mem+PG | ODL- |
| [`seri/`](seri/RAPOR.md) | Seri/otomatik savaş (sweep, depth.sweep, quick.run), 17 kipte kaçış tablosu, DD_KOR | SRI- |
| [`klan_fren/`](klan_fren/RAPOR.md) | Klan/ittifak yetki matrisi (38 işlem × 9 aktör), yaşam döngüsü yarışları, istemci istek hızı ve CGNAT/fren | YTK- |
| [`meydan/`](meydan/RAPOR.md) | 13.12: Canlı Meydan eşleşmesi (2 sunucu, PG), yan hesap, sezon dökümü ve ilk-100 ödülü | MYD- |
| [`nobet/`](nobet/RAPOR.md) | 13.12: Kristal Nöbeti ortak oda — kopma, çekilme, ödül, `nobet.claim`, gerçek Chromium kopma | NBT- |
| [`hisar/`](hisar/RAPOR.md) | 13.12: Hisar gerçek penceresi, PG/FileStore klan yarışları, hisar/vergi yetkisi | HSR- |
| [`uzun/`](uzun/RAPOR.md) | 13.12: 33 dk istemci, gerçek ağ kopması, 429 sonrası savaş, kaynak.html, ferman/ulus XSS | UZN- |
| [`ek_kapsam/`](ek_kapsam/RAPOR.md) | 13.12: PG güvenlik alt testi, çok sunucu freni, JSC/SpiderMonkey, ses yeniden üretimi | FRN-, SES-11 |
| [`opus2/`](opus2/RAPOR.md) | 13.12 OPUS2: DeepSeek DS-12/14/21/22/23 öncül doğrulama, Nöbet ücret/yeniden katılım, kişisel posta, işlem kurtarma, UZN-05 kökü | NBT-04/05, PST-01, KRT-01 |
| [`opus3/`](opus3/RAPOR.md) | 13.12 OPUS3: kanıt koşucusu güvenilirliği (sessiz SKIP, P8U-001 kapı, RC, manifest, holdout ön kontrol) | KSU- |
| [`regresyon/`](regresyon/RAPOR.md) | Tam regresyon (`test/calistir.sh` ± tarayıcı), PG sunucu testleri, test güvenilirliği, mutasyon | REG- |

Her bulgunun dosya:satır, tekrar komutu, beklenen/gerçek, ham kanıt yolu, kök neden ve öneri ayrıntısı ilgili alt rapordadır. Koordinatör doğrulamaları her alt raporun sonunda "Koordinatör doğrulaması" bölümündedir.

## 2. Tekilleştirilmiş bulgu listesi (önem sırasıyla)
KRITIK bulgu yok. Ölçülen kapsamda **para/eşya çoğaltma, çift ödül veya çift harcama açığı bulunmadı.** (13.12: sezon ilk-100 ödülünün yan hesapla manipülasyonu ve boş döküm ayrı YÜKSEK bulgulardır, çift ödeme değildir.)

| # | ID(ler) | Önem | Durum | Kısa tanım | Yer (aday SHA'da) | REV04 etkisi |
|---|---|---|---|---|---|---|
| 1 | OPUS-01, EKO-02, ODL-01, KAY-14(PG) | **YUKSEK** | FAIL (canlı, PG, 2 sunucu) | Sıcak paylaşılan belgede eşzamanlı yazım: dolu genel kanalda aynı anda yazan 30 oyuncunun %80'i, aynı klana 8 üye×4 bağışta %59–81'i, **hafta dönümünde (Pzt 00:00 UTC+3) ilk isteğini yapan 40 oyuncunun %75'i (nüfus sayacı `nufus.js:69-82`; 7 dalgada geçti)** `conflict` reddi alıyor; istemci yeniden denemiyor, mesaj/işlem kayboluyor | `shared/world.js:369-370` (sohbet budaması), `world.js:577` (beklemesiz 4 deneme), klan belgesi | HAYIR |
| 2 | KAY-02 | **YUKSEK** | FAIL (canlı, dosya+PG) | İstek kimliği (idempotency) yok: yanıtı kaybolan Tüccar alımı yeniden gönderilince iki kez uygulanıyor (iksir +20, akçe −300) | `sunucu/sunucu.mjs:105-110`, `js/api.js` | HAYIR |
| 3 | SAV-01 | **YUKSEK** | FAIL (koşu) | Anıt savaşında hamle kaydı tavanı 100 008; bitmiş savaşa çöp hamle kabul ediliyor → oyuncu kaydı 1,7 MB, her istek 80–145 ms (tek hesapla kaynak tüketimi) | `shared/game.js:234`, `shared/modes.js:628` | HAYIR |
| 4 | KAY-01 | **YUKSEK** | FAIL (canlı) | Yerel kip: ikinci sekme eski dünyayla karakter seçince birinci sekmenin ilerlemesini siliyor (F-021 testi yalnız uyarıya bakıyor) | `js/api.js:134-154,176` | HAYIR |
| 5 | KAY-03, KAY-04 | YUKSEK* | FAIL (canlı) | FileStore: onaylanmış işlem 200 ms erteleme yüzünden SIGKILL'de kayboluyor; bozuk `dunya.json` ikinci açılışta boş dünya kuruyor (adlar başkasına kaydolabilir). *Üretim PG ise ORTA; `DATABASE_URL`siz varsayılan depo FileStore | `sunucu/store-file.mjs` | HAYIR |
| 6 | EKO-01 | ORTA | FAIL (canlı, mem/file/pg; koordinatör yeniden koştu) | Hayalet klan üyeliği: kabul edilmiş başvuru varken `clan.join/create` → oyuncu iki klanın listesinde; reislik hayalete geçip klan sahipsiz kalıyor | `shared/clanrules.js:204-225,278,298` | HAYIR |
| 7 | OPUS-02, IST-01, IST-03 | ORTA | FAIL (canlı HTTP) | Yasak ve susturma karakter başına; "Hesabın kapatıldı" denmesine karşın aynı hesapta diğer/yeni karakterle oynamaya devam | `shared/guard.js:46,74`, `shared/account.js:90,120`, `social.js:68` | HAYIR |
| 8 | OPUS-08, ODL-02 | ORTA | FAIL (canlı HTTP) | Başbuğ seçimi oyu "hesap başına" denmesine karşın karakter başına (3 karakter → 3 oy); Başbuğ ulufeyi kendi alt karakterine verebilir | `shared/realmops.js:297-311` | HAYIR |
| 9 | SAV-02 | ORTA | FAIL (koşu) | Puanlı Meydan'da "çekilme = yenilgi" eksik hamleli `battle.finish` ile aşılıyor; yeni hesapta ilk 5 kaçış puansız | `shared/game.js` battle.finish, `guard.js:146` | HAYIR |
| 9b | SRI-01 | ORTA | FAIL (canlı, mem+PG) | Kristal Nöbeti'nde `battle.abandon` ile cezasız çekilme: parti kaybı/kişisel kayıp/hile puanı yazılmıyor; dürüst oyuncu 3 yenilgide düşerken çeken oyuncu 8 çekilmeden sonra ayakta | `shared/game.js:40`, `shared/nobet.js:264-277` | HAYIR |
| 9c | YTK-01, YTK-02, YTK-03 | ORTA | FAIL (canlı, Chromium + HTTP) | Adres başına fren: aynı adresten 60 rastgele adla yanlış şifre o adresteki herkesin doğru girişini 15 dk kilitliyor; API freni (25 rps/80) CGNAT arkasında tipik kullanımda ~60, boşta ~95 oyuncuda 429 başlatıyor (ölçüm: 60 oyuncuda %4,1, 90'da %28,8); `ui-kesif.js havBilgi` hata alınca beklemesiz yeniden deniyor (1,5 sn'de 17 ardışık 429); 429 alan `battle.start` başlamıyor, istemci yeniden denemiyor | `sunucu/auth.mjs:7,26,65`, `sunucu/sunucu.mjs:84-86,122`, `js/ui-kesif.js:113-129` | HAYIR (YTK-03: BELKI) |
| 9d | MYD-02 | **YUKSEK** | FAIL (canlı HTTP, PG) | `feud.revenge` karşılaşılmamış herhangi bir kimliği kabul ediyor; aynı hesabın karşı ırk karakteri yan hesap olarak ana karaktere günde +18 Meydan puanı taşıyor (3 zafer + 3 kasıtlı savunma yenilgisi) → sezon ilk-100 ödülü manipüle edilebilir | `shared/world.js:289-295` | HAYIR |
| 9e | MYD-04 | **YUKSEK** | FAIL (canlı HTTP, PG) | Sezon dökümü ve `season.view` ham puana göre ilk 200 kaydı alıp eleyiciyi SONRA uyguluyor; bırakan oyuncuların eski kayıtları pencereyi doldurunca döküm boş (`top=[]`), ilk-100 ödülü kimseye verilmiyor | `shared/pvpops.js:146`, `:198` | HAYIR |
| 9f | MYD-03, MYD-01 | ORTA | FAIL (canlı HTTP) | `battle.abandon` yayımlanmış Meydan kaydını tazelemiyor (10. maçı çekilme olan dökümden düşer); Canlı Meydan eşzamanlı değil, sonuç tek taraflı, "Ayrı sıralama" metni yanlış (puan hiçbir yerde sıralanmıyor) | `game.js:271`, `pvpops.js:187-191`, `modes.js:450` | Metin: BELKI |
| 16d | MYD-05..08 | DUSUK/BILGI | Ölçüm | Eşit puanda kimlik metinsel karşılaştırılıyor (pid 10 < 9); yasaklıya sezon postası; sezon sonu ms sınırı açık risk; sezon dönümünde 244 eşzamanlı ilk isteğin 110'u conflict (ödül kaybı yok) | `pvpops.js:146` | HAYIR |
| 9g | HSR-01 | ORTA | FAIL (canlı, mem/file/pg) | Hisar sahipliği güç sıralı ilk 200 klandan seçiliyor: puansız 200 güçlü klan varken en yüksek puanlı klan sonuca girmiyor (sahipsiz ya da yanlış sahip) | `hisarops.js:71,75,82-92` | HAYIR |
| 9h | UZN-03 | ORTA | FAIL (canlı HTTP, kaynak doğrulandı) | Susturulmuş Başbuğ ulus postası gönderebiliyor (`mail.nation` susturma denetlemiyor); OPUS-02 yaptırım ailesi | `world.js:130-136` | HAYIR |
| 9i | UZN-01 (= KAY-07/12 canlı teyit) | ORTA | FAIL (gerçek Chromium + PG) | 60 sn çevrimdışı / 20 sn sunucu kesintisinde bağlantı dönse de istemci savaşı bırakıp ana ekranda terk ediyor, enerji yanıyor | `ui-battle.js:300-306`, `ui-hub.js:283` | HAYIR |
| 10 | SAV-04 | ORTA | FAIL (koşu) | `battle.act` hamleyi motorda doğrulamadan kalıcı yazıyor; uyumsuzlukta dürüst oyuncu ödülsüz kalır + 30 hile puanı | `shared/game.js:228-238` | BELKI (combat.js) |
| 11 | SAV-05 | ORTA | FAIL (koşu) | `coop.act` istemci `c` dizisini normalize etmeden yazıyor; hamle başına ~60 KB, oda ≤~25 MB | `shared/coop.js:275` | HAYIR |
| 12 | SAV-03, REG-03 | ORTA | FAIL (koşu) | Replay fikstürleri v11/19/82/90; güncel v91–v93 ve kör tohum dallarına enjekte edilen hatalar hiçbir uyum testinde yakalanmadı; canlı replay adımı (5c) bu depoda hep sessizce atlanıyor | `test/uyum/`, `test/calistir.sh` 5c | HAYIR |
| 13 | REG-02 | ORTA | FAIL (koşu) + yanlış PASS yolu (okuma) | `arena_liste_esit` kalıcı kırık; referans yoksa kendisiyle karşılaştırmaya düşüyor | `test/birim/arena_liste_esit.mjs:4,24-26` | HAYIR |
| 14 | KAY-05 | ORTA | FAIL (canlı) | Kuşanılı eşyanın tabanı içerikten kalkarsa hesap kilitleniyor (`itemScore` null), sunucuda `/api/me` 500 | `shared/items.js:721` | **BELKI** (REV04 eşya kimlikleri) |
| 15 | KAY-06, KAY-07, KAY-08 | ORTA | FAIL (canlı) | Yerel kipte 250 ms içinde kapanışta kayıp; `battle.start` yanıtı kaybında kilit + sessiz terk (enerji yanar); bozuk kayıt kopyaları birikiyor | `js/api.js` | HAYIR |
| 16 | REG-01 | ORTA | FAIL (koşu) | Paket tazeliği, stil eşdeğerliği, ses_denetim (4 NPC bina) kırmızı — REV04 ara durumu | `tools/paket`, `test/birim/ses_denetim.mjs` | **EVET** |
| 16b | SRI-02 | DUSUK | FAIL (ölçüm) | `quick.info` (salt-okur, bedelsiz) her çağrıda 5 tam savaş oynatıyor: 10–23 ms/istek; tek adres freni içinde 0,3–0,5 CPU-sn/sn | `shared/kesifops.js:73-89` | HAYIR |
| 16c | YTK-04..07 | DUSUK | FAIL (canlı) | Kayıt freni 6/saat/adres (CGNAT); atılan üyede `p.clan` ve karargâh bonusları bir sonraki ping'e dek kalıyor; dağılan klan ittifakta yer tutuyor; dolu yardımcı yuvasında devir metni yanlış ("Yardımcı olacaksın" → Kıdemli) | `auth.mjs:30`, `clanrules.js`, `hisarops.js`, `js/ui-klan.js:189` | HAYIR |
| 16e | HSR-02, FRN-01, UZN-02, UZN-04, UZN-05 | DUSUK | FAIL (canlı) | Hisar çözüm anı finish↔settle yarışı (PG 12/15); frenler örnek başına — 2 örnekte kayıt 6→12, hatalı giriş 8→16, API 80→163; çevrimdışı bildirim seli; yasaklı Başbuğ görevde; oturum devrinde asılı `run()` | `modes.js:608`, `auth.mjs:17-31`, `sunucu.mjs:84-86`, `js/api.js` | HAYIR |
| 9k | NBT-04 | ORTA | FAIL (canlı, mem+PG) | Kazanılmış ama alınmamış nöbet sandığı yeni nöbete katılınca kayboluyor (arayüz 6 sa sonra bu yolu sunuyor) | `nobet.js:263,300-311,328-339` | HAYIR |
| 9l | PST-01 | ORTA | FAIL (canlı, mem+PG) | Kişisel posta susturma, engel listesi ve spam denetimini aşıyor | `world.js:118-129,142-153` | HAYIR |
| 2b | KRT-01 (= KAY-02 kapsamı) | YUKSEK | FAIL (canlı, mem+PG) | Yanıt kaybı/zaman aşımında yeniden gönderilen 14 işlemin 8'i iki kez uygulanıyor (iksir, Tüccar, dükkân, Han, çark, örs taşı, klan bağışı) | `sunucu.mjs:105-110`, `api.js:51`, `ui-core.js:73` | HAYIR |
| 9j | NBT-02 | ORTA | FAIL (canlı, mem+PG, 2 sunucu) | Lobiden çekilen oyuncunun kahramanı odada yapay müttefik olarak savaşırken oyuncu eşzamanlı tekli nöbet savaşları açıyor; ikisi de partiye yazılıyor (dürüst `pw`=3 → 12, enerji 0). Ödül çoğaltmıyor, nöbet katkısını katlıyor | `coop.js:300`, `nobet.js:264-276,290-295` | HAYIR |
| 16f | NBT-01, NBT-03, SES-11, HSR-04..06 | DUSUK/BILGI | Ölçüm | AFK ortak oda üyesine tam pay; ortak odada `dd_oto` uygulanmıyor; Neon teslimindeki 4 NPC sesi karması farklı; karakter başına hisar hakkı | `coop.js:287-300`, `modes.js:506-520` | HAYIR |
| 17 | OPUS-03/EKO-04/IST-04 | DUSUK | Canlı doğrulandı | Tek oturum/eski sürüm kilidi başlıksız istekte atlanıyor (tasarım) | `shared/guard.js:93-99` | HAYIR |
| 18 | OPUS-04 | DUSUK | Okuma + ölçüm | `meta/champ` ve meydan bildirim sayacı koşulsuz yazım (kayıp güncelleme, kozmetik) | `world.js:466-474`, `metaops.js:318` | HAYIR |
| 19 | OPUS-05, BEL-02, YTK-09 | DUSUK | Okuma + ölçüm | Fren tabloları kapasitede toplu siliniyor → tüm adreslerin sayaçları sıfırlanır | `sunucu.mjs:86`, `auth.mjs:27,30` | HAYIR |
| 20 | OPUS-09, SAV-06 | DUSUK | Okuma + ULP ölçümü | Motor/yerel ayara bağlı sıralama (`sort(()=>rand()-0.5)`, yerel ayarsız `localeCompare`), `Math.log/exp`; ±1 ULP ölçümde sonucu değiştirmedi | `pvpops.js:29`, `bots.js:32`, `coop.js:134`, `battle.js:190` | HAYIR |
| 21 | IST-02 | DUSUK | Başlıklar canlı ölçüldü | CSP/HSTS yok, jeton localStorage'da 30 gün | `sunucu.mjs:68` | BELKI |
| 22 | EKO-03 | DUSUK | Depo düzeyi FAIL, oyun yolu yok | Aynı commit'te aynı belgeye iki `ver:null`: Memory true, PG false | `store-pg.mjs`, `memstore.js` | HAYIR |
| 23 | KAY-09..13 | DUSUK | FAIL/ACIK_RISK | Yapısal normalleştirme yok; 401'de giriş ekranı yok; kota durumunda yedek ezme; finish başarısızlığında terk; gelecek sürüm durumu sunucuda işleniyor | `js/api.js`, `shared/state.js` | HAYIR |
| 24 | SES-03..07, SES-09 | DUSUK | Ölçüm/okuma | 3 belgeli TP istisnası; eskimiş ses belgeleri; intro sonunda 2,6 sn sessizlik (döngüdeyse boşluk); ham dikiş sıçramaları (yazılımda yumuşatılıyor); MIME'da wav/opus/aac yok | `oyun-son/audio`, `js/audio.js:543` | HAYIR (dosyalar 30.11'den beri değişmedi) |
| 25 | SRI-03, REG-05, IST-05, IST-06, OPUS-06, OPUS-07, SAV-07 | BILGI | — | Etiket sayısı; ham metin saklama; SW önbelleği birikmesi; guard.js sunuluyor/CSP; nüfus kapısı TOCTOU; rakip anlık görüntüsü | — | çoğu HAYIR |

Önerilen ortak düzeltme aileleri: (F) #9c → hesap/oturum anahtarlı fren, giriş kilidinde adres sayacını doğru şifreyi engellemeyecek biçimde ayırma, savaş uçları için ayrı kova, `Retry-After` ve istemcide artan bekleme; (A) #1 → çakışmada artan rastgele bekleme + budama/sayaçları sıcak belgeden ayırma; (B) #2, #15 → istemci istek kimliği + sunucuda son sonuç önbelleği; (C) #3, #9, #10, #11 → `battle.act`/`coop.act` için kip başına tavan + sunucuda ön oynatma/normalizasyon; (D) #7, #8 → hesap düzeyi yaptırım/oy defteri; (E) #12, #13 → v93 replay fikstürleri, referanssız testi KALDI saymak.

## 3. Gerçek koşuyla PASS verilenler (yalnız ölçülen)
- **Determinizm:** 1.320 gerçek `battle.start` kurulumu, 11 kip, 28.401 hamle; 5 ayrı süreç (normal×2, `--jitless`, `--no-opt`, `--predictable`, farklı TZ/LANG), nonce açık/kapalı, JSON gidiş-dönüş ve savaş ortası sürdürme → toplam sha aynı, 0 uyuşmazlık.
- **Unity Jint köprüsü:** `dotnet run --project unity/tools/MotorTest -c Release` → "SONUÇ: GEÇTİ (hepsi bit bit aynı)"; ArayuzTest 133/133.
- **Sunucu otoritesi:** tohum/gelecek zar sızıntısı yok; 20 paralel `battle.start` → 1 geçer, enerji tek düşer; 20 paralel `battle.finish` + 5 `abandon` → tek sonuç (mem+PG); ortak odada çift ilerleme 0 (18+24 tur), `coop.done` 8 paralel → tek ödül.
- **Ekonomi yarışları (mem/file/pg, 2 sunucu):** pazar (2 alıcı, iptal↔alım, `market.mine`, posta 24 paralel talep, tam bakiyeyle iki ilan), posta talep↔silme, aynı eşyaya sat/parçala/ilan/kuşan/Örs yarışı, klan bağış↔hqup korunumu, `daily.gift`/`zafer.claim`/karşılama postası/`cal.claim` 30 paralel tam bir kez.
- **Meydan (MYD, 13.12, PG 2 sunucu):** aynı rakiple günlük 3 sınırı; 12 paralel eşleş/başlat/bitir+4 çekilme → tek savaş, tek sonuç, hak bir kez; savunma puanı 14 paralelde çift sayılmadı; sıra ödülü postası oyuncu başına 1 ve tutar doğru (800/600/500/400/350); sezon içi yasaklı dökümde yok; 9 maçlık dökümde yok; bitişten 185 sn önceki zafer güncel puanla; dönüm sonrası 60 tekrar istekte çift posta yok; dökümde bot yok.
- **Ödül yarışları (ODL, 22 senaryo × mem+PG, 2 sunucu, 24–54 eşzamanlı):** quest/weekly/monthly claim+bonus, collection, online, kesif, mq, clan.claim, quick.run/skip, ulufe (24 eşzamanlı → 1), hazine hafta dönümü (depozito postası aday başına 1), Meydan sezon postası oyuncu başına 1, hisar havuzu tek dağıtım — çift ödül 0, 500 yok.
- **Seri/otomatik savaş (SRI):** sweep/depth.sweep/quick.run sonucu tamamen sunucuda; 11 düşmanca tekrar sayısı `bad-count`; boss/geçilmemiş/`__proto__` reddi; paralel ×30 (1 ve 2 sunucu) çift ödül/eksik enerji 0; DD_KOR zayıf kip istemciden seçilemiyor; hiçbir kipte çekilmede hak/enerji iadesi yok.
- **Klan yetki matrisi (YTK):** 342 canlı çağrı; PERMS tablosu ve arayüz metinleriyle beklenmeyen izin 0, beklenmeyen ret 0, 5xx 0; karargâh bedeli yalnız hazineden; 10 yaşam döngüsü yarışı ×15 tekrar ×2 sunucu temiz.
- **Koşulsuz yazım envanteri:** ödül/kaynak veren hiçbir yol sürüm denetimsiz paylaşılan belgeye yazmıyor (yalnız oyuncu kaydını değiştiren ödüller oyuncu sürümüyle yapısal olarak tek kez).
- **Bulanık sağlamlık:** 3 tohum × 104.607 dispatch (197 tür): 0 çökme (500), 0 durum bozulması.
- **Görünüm çekişmesi:** 20 görünüm işlemi × 20 eşzamanlı oyuncu × 2 sunucu PG: 0 conflict, 0 500.
- **Depolanmış XSS:** 5 yük × 35 yazım, 20+ ekran gerçek Chromium'da: `window.__xss=0`; 128 HTML yazma noktası `esc()`'li; eval yok; SW `/api` önbelleğe almıyor; şifre değişimi/logout/oturum devri doğru.
- **Kayıt:** `upgradeState` idempotent; PG eşzamanlı v1→v6 göçü tek kez; 222 KB durum bayt bayt geri; derleme değişince 409 stale; yerel kayıt sunucuya sızmıyor.
- **Statik sunum:** yol kaçışı 4 vektörde 404; Range 206/416 doğru.
- **Ses dosyaları:** 90/90 manifestle SHA/boyut/kodek/LUFS/dBTP eşit; kırpma 0.
- **Bellek:** sunucu ~190 bin istek, doğrusal sızıntı yok (RSS ~300 MB plato); istemci 12 pencere döngüsü + 6 savaş plato.
- **Regresyon:** `bash test/calistir.sh` 58/61, `… tarayici` 66/70 (kalanlar #13, #16); PG sunucu testleri savas_otorite 4/4, guvenlik 30/30, yaris 14/14, sunucu 8/8 (skip 0); replay 1024/1024; P35 274/274; R5 40/40; duman taze.
- **Test güvenilirliği (mutasyon):** günlük ödül tek-sefer, Örs ücret düşümü, replay kritik hasar ve olay alanı, sunucunun istemci listesine güvenmesi, hamle kilidi — 5 mutasyonun hepsi yakalandı. Not: V36 Örs ücretini ölçmüyor (V22 ölçüyor).

## 4. İstenen dört ayrım
### 4.1 Nihai adayda geçerliliği korunabilecek teknik kanıtlar
Koşul: nihai adayda `git diff --stat d80a31e1 <final> -- oyun-son/shared sunucu test/sunucu test/uyum unity` boş (ya da ilgili dosyalar değişmemiş) olmalı. O durumda: determinizm/replay ve otorite koşuları, ekonomi yarış PASS'leri, fuzz, PG çekişme ölçümleri, koşulsuz yazım envanteri, XSS'in sunucu tarafı, kayıt göçü/PG koşuları, Jint MotorTest (CI da aynı koşulda geçerli), ses dosyası ölçümleri (ses dosyaları değişmezse), sunucu bellek ölçümü ve bütün sunucu/kural FAIL bulguları (#1–#13, #17–#23) aynen geçerlidir.

### 4.2 Fable değişikliklerinden etkilendiği için yeniden doğrulanması gerekenler
- #16 REG-01 (paket tazeliği, stil eşdeğerliği, ses_denetim NPC bina eşlemesi) — REV04 bitince `node tools/paket/paketle.mjs` sonrası tam `calistir.sh tarayici`.
- #14 KAY-05 — REV04 eşya kimlik/ikon eşlemesi bir taban kimliği kaldırırsa tetiklenir; eski kayıtlarla ping denetimi.
- #10 SAV-04 istemci tarafı (combat.js hamle gönderimi), #21 IST-02/IST-06 (paketleyici/SW çıktısı).
- BEL-03 istemci bellek ve XSS istemci tarafı (yeni UI şablonları `esc()` kullanıyor mu: 128 noktalık statik tarama yeniden).
- Ses: dosyalar değişirse SES-01 karşılaştırması (`ses_bellek/betik/`).

### 4.3 Gerçek engel nedeniyle tamamlanamayanlar (BLOCKED)
- ~~Ortak oda (Nöbet) ortasında kopma~~ → 13.12 NBT ile PASS (oda gerçek akışla kuruldu).
- ~~Başbuğ fermanı/ulus postası canlı XSS~~ → 13.12 UZN ile gerçek seçim akışında PASS.
- ~~Tarayıcı motorları arası (JSC/SpiderMonkey) determinizm~~ → 13.12 Ubuntu deposundaki JSC 2.52.6 ve SpiderMonkey 115 ile PASS; Apple/ARM libm BLOCKED (cihaz yok).
- `test/ses/ses_manifest.py`, `yeniden_uret.sh` — 13.12 gerçekten koşuldu: ölçüm aşaması PASS (90 dosya fark 0), lisans/zip aşaması RC=1, girdiler yok → BLOCKED (`ek_kapsam/`).
- Ses dinleme, Safari/iOS, gerçek mobil cihaz, gerçek kota doldurma — ortamda yok / kapsam dışı.

### 4.4 Açık kapsam (12.12 sonu durumu; 13.12 devam işleri §7'de)
| Madde | 12.12 sonu durumu | Kanıt |
|---|---|---|
| `test/sunucu/guvenlik-yuk.mjs` | **TAMAMLANDI** (50×40 ve 200×40, RC=0, 0 hata) | `opus_cekirdek/kanit/guvenlik_yuk_50x40.json`, `…200x40.json` |
| `test/pve/EKONOMI_65.mjs` | KAPSAM DIŞI (Opus): denge/ekonomi simülasyonu Neon kapsamı; teknik/güvenlik negatifleri EKO/ODL'de | — |
| Klan yetki matrisi | **TAMAMLANDI** bellek deposunda (38 işlem × 9 aktör, 342 çağrı, beklenmeyen izin/ret 0) | `klan_fren/` |
| CGNAT / ortak adres freni | **TAMAMLANDI** (istemci hızı ölçüldü; 429 eşikleri gerçek deneyle; YTK-01..03 FAIL) | `klan_fren/kanit/` |
| Klan yarışları PG/FileStore; hisar savaş/vergi yetkisi; Hisar gerçek penceresi | **TAMAMLANDI (13.12)**: HSR-01 ORTA, HSR-02 DUSUK FAIL; yarışlar S1–S14 file+PG, yetki Y1–Y7 PASS | `hisar/` |
| Nöbet ortak odası kopma/çekilme/ödül, `nobet.claim` | **TAMAMLANDI (13.12)**: K1–K4, C1–C3, O1–O3, Chromium B1 PASS; NBT-02 ORTA FAIL; NBT-01/03 BILGI | `nobet/` |
| Canlı Meydan iki istemci; sezon ilk-100 | **TAMAMLANDI (13.12, 838032c7, PG 2 sunucu)**: MYD-02/04 YÜKSEK, MYD-03/01 ORTA FAIL; L2a/L2b/L4a/L4b/S2/S4a/S5a/S5c/S7/S8 PASS. İki Chromium istemcisi koşulmadı (mimaride oyuncu-oyuncu mesajı yok) → ölçülmedi | `meydan/` |
| 30+ dk istemci, gerçek ağ kopması, 429 sonrası açık savaş, `kaynak.html`, ferman/ulus postası canlı XSS | **TAMAMLANDI (13.12)**: 33 dk PG oturumu, 429, kaynak.html, XSS PASS; UZN-01/03 ORTA, UZN-02/04/05 DUSUK | `uzun/` |
| PG altında uzun süreli sunucu belleği | **TAMAMLANDI (13.12)**: 40 oyuncu × 25 dk, 215.081 istek, 5xx/ağ/conflict 0; heap 17–19 MB düz, RSS 214 MB'ta yataylaşıp yük sonrası 160 MB'a indi; havuz bekleyen 0 → PASS | `pg_bellek/` |
| Çok sunucu örneğinde fren | **ÖLÇÜLDÜ (13.12)**: iki süreçte bütün sınırlar ikiye katlanıyor → FRN-01 DUSUK | `ek_kapsam/` |
| Yapıt iframe ortamı, gerçek mobil cihaz, Safari | P7/özel Yapıt gelince; fiziksel cihaz kapsam dışı (H-7) | — |

## 5. Yeniden koşma
- Aday ağacı: `git worktree add --detach <dizin> d80a31e1` (ya da nihai SHA); `cd sunucu && npm ci`.
- İzole PG: `PGDIR=/tmp/pgk/<ad> PGPORT=<port> bash test/sunucu/pg-hazirla.sh` (PGDIR postgres kullanıcısının erişebildiği bir yolda olmalı; `/tmp/claude-*` altında initdb izin hatası verir).
- Her alt raporun `betik/` klasöründeki betikler aday ağacında `_opus/` ya da `_opus_denetim/betik/` altına konup çalıştırılır (göreli yollar `../test/sunucu/…`, `../oyun-son/shared/…`). Komutlar ve RC'ler alt raporların tablolarında.
- Tam regresyon: `DATABASE_URL=… bash test/calistir.sh tarayici` (~20 dk).

## 6. Bağımsızlık ve katkı beyanı
Bu denetim oturumu adayın hiçbir commit'ini yazmamış, aday dalına yazmamıştır (başka Opus oturumlarının tarihsel katkıları ayrıca katkı matrisinde izlenmelidir). Önceki Opus katkıları (R28/R29 dengesi, `team-b/opus-balance`) savaş dengesi alanındadır; bu raporda denge hükmü verilmedi (Neon kapsamı). Alt ajanlar aynı oturumun parçasıdır; ayrı bağımsız imza sayılmaz.

## 7. 13.12 devamı (P7 öncesi, ara aday)
- Fable ara ürünü `838032c7fb0c1309d8942c4b77d17b9a8b303c00`. `git diff --name-only d80a31e1 838032c7 -- oyun-son/shared sunucu test/sunucu test/uyum` **boş** → §2–§3'teki sunucu/kural kanıtları etkin girdi eşitliğiyle 838032c7 için de geçerli. Fark: `unity/` (51 dosya, arayüz testleri) ve REV04 istemci dosyaları (`js/combat.js`, `icons.js`, `iksir.js`, `rev04*.js`, `sahne.js`, `savas-birim2d.js`, paketler) → istemci tarafı kanıtlar (BEL-03, XSS istemci, KAY istemci yolları) nihai adayda yeniden doğrulanacaklar listesinde kalır.
- P7 hazır değil (`p8_ready:false`); AV/oynanış raporu ve gerçek Yapıt/B4 incelemesi P7 adayına bırakıldı.
- Devam işleri ve sonuçları aşağıya işlenir.
- **MYD (13.12, tamam):** `meydan/` — 2 YÜKSEK (MYD-02 yan hesapla puan, MYD-04 boş sezon dökümü), 2 ORTA, 4 DÜŞÜK/BİLGİ; 10 senaryo PASS. Koordinatör MYD-02/04'ü kaynakta doğruladı.
- **PGB (13.12, tamam):** `pg_bellek/`: PG altında 25 dk bellek sızıntısı yok (PASS, ölçüldü).
- **Kota kesintisi (13.12 ~02:10 UTC):** NBT/HSR/UZN alt ajanları 5 saatlik sınıra takılıp rapor yazamadan durdu (sıfırlanma 03:00 UTC). Model değiştirilmedi. Bu üç madde §4.4'te AÇIK kalır; sınır kalkınca aynı ajanlar SendMessage ile sürdürülecek (çalışma kopyaları `scratchpad/k2-{nobet,hisar,uzun}`).

## 8. 13.12 sonuçları (ürün bd6491ac) — NBT / HSR / UZN / ek kapsam
- Yarım kalan alt ajan çalışmaları `scratchpad/k2-{nobet,hisar,uzun}` altından eksiksiz kurtarıldı (commit `cd408818`); izole kopyaların ürün ağaçları bd6491ac ile `diff -r` boş. Tamamlanmış koşular tekrarlanmadı; yalnız RC=124 ile kalan Nöbet tarayıcı koşusu (betik eksiği) düzeltilip yeniden koşuldu.
- Etkin girdi: `git diff --name-only d80a31e1 bd6491ac -- oyun-son/shared sunucu test/sunucu test/uyum` → 0 dosya; bulgu konusu istemci dosyaları da aynı. 12.12 kanıtları bd6491ac için geçerli; REV04'e bağlı yeniden doğrulamalar `KONTROL_DURUMU.md` §E.
- **NBT** (`nobet/`): Ortak oda gerçek akışla kuruldu ve nöbet 19 odada gerçekten kazanıldı. Kopma/yeniden bağlanma, çekilme cezası (ortak odada SRI-01 karşılığı **yok**), `nobet.claim`/`coop.done` 8–20 paralel × 2 sunucu tam bir kez, tekrar/yanlış talepler ret, gerçek Chromium çevrimdışı/dönüş → PASS. **NBT-02 ORTA** (13.12 ölçüldü: lobiden çekilen oyuncunun kahramanı odada yapay olarak savaşırken paralel tekli savaşlar da partiye yazılıyor, `pw` 3 → 12); NBT-01/03 BILGI.
- **HSR** (`hisar/`): HSR-01 ORTA (ilk-200 güç sorgusu), HSR-02 DUSUK (çözüm anı yarışı), HSR-03 = T01'in Hisar etkisi; FileStore ve 2 sunuculu PG klan yarışlarında yeni FAIL yok; hisar/vergi yetkisi PASS.
- **UZN** (`uzun/`): 33 dk PG oturumu bellek plato, 429 sonrası savaş PASS, kaynak.html eşdeğer, ferman/ulus XSS PASS. UZN-03 ORTA (susturulmuş Başbuğ ulus postası), UZN-01 ORTA (KAY-07/12 canlı teyit), UZN-02/04/05 DUSUK.
- **Ek kapsam** (`ek_kapsam/`): PG güvenlik alt testi 30/30 skip 0; FRN-01 DUSUK; JSC/SpiderMonkey determinizmi PASS; ses yeniden üretimi ölçüm PASS / tam üretim BLOCKED; SES-11 BILGI.
- Yeni KRITIK/YUKSEK bulgu yok. Yeni ORTA: HSR-01, UZN-01, UZN-03, NBT-02. Bağımsızlık: bu oturum NBT/HSR/UZN/FRN konusu ürün kodunu yazmadı; geçmiş Opus savaş/denge katkılarına (team-b/opus-balance) bağımsız kabul verilmedi ve bu raporda denge hükmü yok.

## 9. OPUS2 (13.12, ürün bd6491ac) — DeepSeek öncülleri ve açık sınırlar
- Görev `team-b/integration` `DEEPSEEK_26_HIPOTEZ_VE_DEVAM_GOREVLERI_2026-12-13.md` §OPUS2; pinler doğrulandı; önceki ölçümler yeniden başlatılmadı.
- **Çürütülen öncüller:** DS-12 (ortak RNG yok; 35 savaşta ödül akışı savaşı değiştirmedi), DS-14 "iadesiz" (sözleşme), DS-22 (farklı kipler, `api.js:188`), DS-23 sezon kısmı (sezon bireysel).
- **Yeni gerçek bulgular:** NBT-04 ORTA, NBT-05 DUSUK (T22), PST-01 ORTA (T09), KRT-01 YUKSEK kapsam (T02).
- **Mevcut işlere yeni senaryo:** DS-21 → T01 (seçim belgesi `elect`, PG %57–60 `conflict`, bütünlük PASS); DS-23 → T10 (hayalet üye gücü iki klanda).
- **Düzeltilen:** UZN-05 → BILGI (tasarım, `api.js:38-41,62`).
- KRITIK yok; ölçülen kapsamda para/eşya çoğaltma veya çift ödül yok (KRT-01 çift harcama + çift ürün: oyuncu aleyhine, istem dışı).

## 10. OPUS3 (13.12, ürün bd6491ac, koordinasyon 2cd91ee2) — kanıt koşucusu güvenilirliği
- Gerçek `calistir.sh` satırları ve açık araçlar izole kopyada sentetik fikstür ve pozitif kontrolle koşuldu; ürün/test dosyaları değişmedi; gizli holdout girdisine erişilmedi.
- **Yeni bulgular (T23):** KSU-01 ORTA sessiz SKIP (4 adım), KSU-02 ORTA P8U-001 doğrulandı (eski süreç/ham ağaç kabul), KSU-06 ORTA holdout `--taahhut` geçersiz kılma ile `holdout_sayilir=true`; KSU-03/04/05/07/08 DUSUK, KSU-09 BILGI.
- **PASS:** duman taze kanıt temel sözleşmesi, `bekci` RC, paket tazeliği bayat/SHA/manifest, gerçek paket kapsamı 241/241, holdout ön kontrolü 12/14 kapalı hüküm.
- KRITIK/YUKSEK yok; P8 kabulü değildir.

## 11. OPUS4 (13.12, ürün bd6491ac, koordinasyon 6652f099) — çapraz kanıt ve çelişki denetimi
Ayrıntı: [opus4/RAPOR.md](opus4/RAPOR.md), `CELISKI_SICILI.csv` (33), `OZ_GOREV_KAYNAK_DELTA.csv` (12), `KABUL_MATRISI_DELTA.csv` (20), `KATKI_MATRISI.csv` (26).
- **Öz-düzeltme (X16):** `.gitignore` `*.log` kuralı Opus ham loglarını Git dışında bırakmıştı (GPT TUR10 "404" doğru). `2f844583` ile 243 dosya eklendi; manifestteki 34 eksik kaydın karması 34/34 eşleşti.
- **Katkı (X17/X18):** Opus PASS'lerinin bir kısmı Opus yazımı kodda/testte: guvenlik.test.mjs %97,2 (PG 30/30), paket_taze %100, bekci %83,3, kule %40,7 (DS-12). Bunlar ön denetim kanıtıdır, bağımsız kabul değildir. 106 takipte 21–38/41–105 geliştirici kanıtı Opus yürütücülü.
- **Çelişkiler:**
  - Köz Sv65: defter "1,15–1,30" eski; REV04 + KS1 [1,08;1,30] ve nominal 1,10 üstün (X09).
  - NEON:ETK-02 iade kısmı oyuncuya gösterilen sözleşmeye uygun, yeniden giriş kısmı = NBT-05 (X06).
  - N2-TEST-01 teyit edildi (X04).
  - Grok 07/08'deki biçim ve ölçüt hataları: X10–X12, X15, X29.
- **BLOCKED / karar:**
  - 71–105 bireysel tanım Git'te yok; kaynak Git dışı devir ZIP'i (X30). 39–40 faz boşluğu (X31).
  - POLICY_CAP 70 (referans) ↔ 100 (tavan) tanımı: Opus hakem değil (X08).
  - P8 aktör tablosu ve ürün alanının katkısız yürütücüsü (X13/X32).
- Yeni ürün kusuru yok; T listesine yalnız alias/kabul notları eklendi.
