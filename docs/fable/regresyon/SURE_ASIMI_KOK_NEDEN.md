# Süre aşımı kök neden raporu (4 regresyon adımı)

Dal `f4/o_reg`, taban `31d04f8`. Oyun kodu, veri ve testler değiştirilmedi. Bu dizindeki dosyalar yalnız ölçüm araçları ve kayıtlardır.
Ham ölçümler: `ham.json` (özet), `ham_kayit/` (her koşunun günlüğü ve `olc.tsv`). Araçlar: `olc.sh` (duvar/CPU/load kaydı), `yuk.sh` (CPU yakıcı + kendi PID'lerini kapatma), `duman_olc.js`, `sunucu_kip_olc.js` (testlerin ilerleme/zaman damgalı kopyaları), `pvp_tek_olcum.mjs`, `api_cpu_olcum.mjs`, `botinband_olcum.mjs`, `topla.mjs`.

## 0. Ölçüm koşulu hakkında dürüst not

Makine 2 çekirdek ve ölçüm boyunca başka işlerin yükü hiç inmedi (load 5 ile 29 arası, çoğunlukla 17–25). "Sakin koşul" elde edilemedi. Bunun yerine iki yol izlendi:

1. Yükten bağımsız ölçü olarak **CPU süresi** (`user+sys`, `process.cpuUsage`, `/proc/PID/stat`) kaydedildi. Duvar saati ≈ CPU süresi / CPU payı.
2. Her koşuda load average (`load0` başta, `load1` sonda) ve CPU payı (`cpu/wall`) yazıldı. "0 yakıcı" koşular aslında "ortam yükü ≈ 18" koşularıdır. 2 ve 4 yakıcı bunun üstüne eklendi.

Sonuç: duvar saatleri yük ile 3 ila 30 kat şişiyor, CPU süreleri sabit kalıyor. Sınırların hepsi duvar saati. Bu, dört adımın ortak nedenidir.

## 1. Süre sınırları: nerede, kaç, neye göre

| Adım | Sınır | Yer | Gerekçe kaydı |
|---|---|---|---|
| KORANT_V11_PVP_DISPATCH | `timeout 420` (tüm test) | `test/calistir.sh:29` | Gerekçe yok. `0631ad8` (30 Kas) ile geldi. Eski notlar: 170 sn'de bitmedi, tek başına 138–148 sn (DOSYA_SINIRI.md:126, SES_DENETIMI.md:341, HUD_V21.md:194). 420 ≈ 3× "sakin" süre. |
| Tarayıcı duman sancak/ocak | `timeout 175` (tüm betik) ve savaş için `for i<50` × 1 sn = **50 sn** | `calistir.sh:86`, `duman.js:64` | Gerekçe yok. HUD_V21.md:194 "50 sn'lik savaş beklemesi doldu" diye bilinen bir yük hassasiyeti olarak not düşmüş. |
| Tarayıcı sunucu kipi | `timeout 560` (tüm betik), arena rakip listesi için **sabit `waitForTimeout(3500)`** sonra tek okuma | `calistir.sh:90`, `sunucu_kip.js:114-115` | Gerekçe yok. B-28 (SON_EKSIKLER.md:77-88) aynı dosyadaki bir önceki bekleme hatasını (ms/saniye karışıklığı) kapatmıştı. |

## 2. KORANT_V11_PVP_DISPATCH

| Koşul | Duvar | CPU | CPU payı | load (baş→son) |
|---|---|---|---|---|
| tam test (N=8), ortam | 344 sn | 126,1 sn | 0,37 | 4,8 → 12,7 |
| tam test, ortam | 499 sn | 125,8 sn | 0,25 | 12,7 → 21,4 |
| tam test, ortam | 702 sn | 124,9 sn | 0,18 | 21,4 → 19,8 |
| N=1, ortam ×3 | 135 / 120 / 108 sn | 22,3–23,1 | 0,17–0,21 | ~18 |
| N=1, +2 yakıcı ×3 | 361 / 391 / 366 sn | 23,8–24,9 | 0,063–0,068 | 17–21 |
| N=1, +4 yakıcı ×2 (3. durduruldu) | 884 / 699 sn | 26,4 / 25,1 | 0,030 / 0,036 | 23–27 |

Geçme oranı **gerçek 420 sn sınırıyla**: tam testte 3 koşudan 1 geçerdi (344 sn); 499 ve 702 sn aşardı. Test üç koşuda da kendi içinde rc=0 ve 7168/7168 eşit verdi (sınırı 900 yaptığım için).
Ölçeklenme (N=1, aynı CPU): ortam 1× (≈120 sn), +2 yakıcı ≈ 3,1×, +4 yakıcı ≈ 6,6×. CPU sabit, duvar saati ≈ CPU / pay.

**İlerleme kanıtı.** Test sonuna kadar hiçbir şey yazmıyor (`console.log` tek satır, en sonda), bu yüzden süre aşımında günlük boş kalıyor (olay günlüğündeki 0 baytlık `KORANT_V11_PVP_DISPATCH.log` bununla uyumlu). Ara çıktı olmadığı için "askı" kanıtı doğrudan alınamaz. Dolaylı kanıt: `--cpu-prof` (N=1) profili boyunca süre `battle.js` `smart/perform/applyFx/fork` içinde geçiyor (yani döngü ilerliyor); `/proc` CPU sayacı koşu boyunca ilerliyor. Hiçbir koşuda takılma olmadı, 8 tam/kısmi koşunun hepsi rc=0.

**İşin boyutu.** Test 7168 hücrelik bir matris (4 seviye × 2 katman × paths çiftleri × N=8 × 2×2×2) ve 12544 gerçek dispatch + 7168 ek autoPlay/replay yapar, toplam ≈ 125 CPU-sn. Bir dispatch'in tek başına maliyeti (`pvp_tek_olcum.mjs`, 100 maç/seviye, `process.cpuUsage`):

| Seviye | battle.start | autoPlay (istemci) | replay | battle.finish (sunucu, replay içerir) |
|---|---|---|---|---|
| 12 | 0,7 ms ort | 5,8 ms ort (p95 21) | 3,0 | 3,3 ms (p95 10,5) |
| 50 | 0,5 | 4,8 (p95 14,9) | 2,3 | 2,3 (p95 9,0) |
| 65 | | 5,0 (p95 14,3) | | |

En kötü dispatch tek başına ≤ 45 ms (maks). 4× yavaş cihazda bile ≈ 20 ms ort / 60–180 ms en kötü. Tek PvP işlemi için bu makul.

**Hüküm: (a) test aracı.** Tek dispatch ucuz (≈4 ms sunucu). Test bilerek 125 CPU-sn'lik toplu matris. 420 sn duvar saati sınırı, CPU payı 0,30'un altına düştüğünde (load ≳ 6 / 2 çekirdek, bu ölçümde payı 0,25 ve 0,18 olan iki koşu) kaçınılmaz geçilir. Takılma yok (c değil), oyun kodunda ölçeklenme sorunu yok (b değil).

**Öneri (uygulama ana oturumda).**
1. `calistir.sh:29`: duvar saati `timeout 420` yerine **CPU süresi sınırı** kullan: `( ulimit -t 400; FIXED=1 node ... )` (RLIMIT_CPU: 125 sn ölçülen CPU'nun yaklaşık 3,2×; yükten bağımsız; sonsuz döngüyü yine yakalar) ve yalnız yedek olarak çok geniş bir duvar saati sınırı (ör. `timeout 3600`).
2. Test dosyasına (yalnız yazım, mantık değişmeden) her (L, katman) bloğundan sonra `process.stderr.write` ile bir kalp atışı satırı ekle; böylece askı ile yavaş ayrışır ve süre aşımında günlük boş kalmaz. Bekçi: "N sn boyunca hem çıktı hem alt sürecin CPU sayacı ilerlemediyse öldür".
3. İsteğe bağlı: matrisi `N`/`OFF` ortam değişkenleriyle (testte zaten var) 2–4 adıma böl; her adım CPU sınırı ile.

## 3. Tarayıcı duman sancak ve ocak

Ölçüm `duman_olc.js` (duman.js kopyası; yalnız savaş bekleme döngüsü saniyelik ilerleme örneklemesine ve 300–600 sn tavana çevrildi; ek: `THROTTLE` ile CDP `Emulation.setCPUThrottlingRate`). Aynı akış: 1-1 aşaması, OTO, `vsStart`.

| Koşul (ocak, aksi belirtilmedikçe) | Savaş süresi (50 sn sınırı) | Kare/sn | Oyun saati sn/sn | Savaş bitti? | load |
|---|---|---|---|---|---|
| ortam ×3 | 128 / 130 / 126 sn | 5,5–6,1 | 0,26–0,29 | evet (3/3) | 16–22 |
| sancak, ortam ×1 | 162 sn | 4,2 | 0,20 | evet | 23 |
| +2 yakıcı ×3 | 114 / 120 / 163 sn | 4,7–6,6 | 0,22–0,31 | evet | 21–25 |
| +4 yakıcı ×3 | 108 / 83 / 104 sn | 5,7–9,3 | 0,27–0,44 | evet | 20–25 |
| CDP 4× CPU yavaşlatma ×3 | 113 / 115 / 100 sn | 6,3–7,0 | 0,30–0,34 | evet | 19–23 |

Özet: 13 koşunun **13'ünde de** savaş 83–163 sn'de bitti, yani 50 sn sınırıyla 13/13 KALIRDI. Hub açılışı 43–56 sn (olay günlüğü: 42,4 / 45,7), savaş eklenince tüm betik 130–220 sn; `timeout 175` de birkaç koşuda aşılırdı. Yük kademeleri (2×/4× yakıcı, 4× throttle) ortam yükünün (~18–25, sürekli dalgalı) gürültüsünü aşmadı: bu makinede yük ölçeklenmesi bu testte çözülemedi (not: ortam yükü zaten Chromium'a ≈ %10 CPU bırakıyor). 4× throttle'ın etkisiz görünmesi de aynı nedenle, kare hızı ortamda zaten 5–7.

**İlerleme kanıtı (hepsi koşuda).** Saniyelik örnekleme: çizilen kare sayısı (`DD_GFX.frameNo()`), motor saati (`engine3d.js` `clock.time`), savaş şeridi imzası (`#bwho|#border|#bwave`).
- En uzun "kare sayısı değişmedi" süresi: **0 sn** (13/13 koşu).
- Motor saati her örnekte ilerledi (azami adım 0,73–1,94 sn), 19–28 sn'den 54–64 sn'ye: savaş ≈ 33–36 oyun-saniyesi sürüyor.
- Savaş imzası 20–22 farklı değer aldı; "Dalga 1/3 → 3/3" sırayla ilerledi; her koşu `.p25bres` ile bitti.
Yani askı yok, ilerleme sürüyor.

**Neden yavaş: mekanizma.** `oyun-son/js/engine3d.js:368`: `realDt = Math.min(0.05, rawMs / 1000)` ve animasyon `tween` ilerlemesi `dt = realDt * clock.scale`. Kare süresi 50 ms'yi aşınca (20 kare/sn altı) oyun saati duvar saatinin gerisinde kalır. Savaş ≈ 33–36 oyun-sn olduğundan duvar süresi ≈ 34 / min(1, 0,05 × kare/sn). Headless Chromium'da (yazılımsal GL) yük altında kare hızı 4–9: 34 / (0,05×6) ≈ 113 sn, ölçümle uyumlu. 50 sn içinde bitmesi için ≥ 13,6 kare/sn gerekir; "sakin makinede geçiyordu" bu eşiğin hemen üstündeki bir koşuldu: sınır sakin makinede bile ~%30 marjla geçiyordu.

**Gerçek kullanıcı koşulu.** Gerçek cihaz 30 kare/sn sınırında (`FPS_CAP.battleLow`) ve ≥ 20 kare/sn ise savaş gerçek zamanlı (~35 sn; OTO 2×/3× ile 12–18 sn). Kare 10/sn'ye düşen zayıf cihazda ≈ 68 sn; bu tasarım gereği "zamanı yavaşlat, sıçratma" davranışı ve oyuncu hızlandırma düğmesiyle (dd_speed) telafi edilebilir. Kabul edilemez bir işlem değil. Ayrıca `gfx` yönetimi (frameSample/pauseGovernor) düşük kare hızında kademeyi düşürüyor.

**Hüküm (ikisi için): (a) test aracı**: sabit 50 sn duvar saati, kare hızına bağlı bir olayı bekliyor; ayrıca `timeout 175` aynı varsayımı taşıyor. (b) değil: oyun işlemi orantısız uzun değil, süre kare hızı × sabit oyun saati. (c) değil: 0 sn donma.

**Öneri.**
1. `duman.js:64`: `for (i<50)` yerine ilerleme tabanlı bekleme: her saniye `{frame: DD_GFX.frameNo(), saat: (await import('/js/engine3d.js')).clock.time}` oku; **kare sayısı 30 sn boyunca ya da motor saati 60 sn boyunca ilerlemediyse** KAL ("askı"); aksi hâlde `.p25bres` gelene dek bekle. Yalnız yedek olarak çok geniş bir tavan (ör. 900 sn).
2. Savaş süresini kare hızından bağımsızlaştırmak için testte `localStorage.dd_speed = 3` (PvE'de `clock.scale` 3×) kullanılabilir; bu aynı zamanda savaşın oyun saatini ~12 sn'ye indirir. Bu, sınırı büyütmek değil bekleme ihtiyacını azaltmaktır.
3. `calistir.sh:86`: betik toplamı için `timeout 175` yerine betiğin kendi ilerleme bekçisine güven; dış sınır yalnız yedek (ör. 900) olsun.
4. Oyun kodu için değişiklik gerekmiyor. İsteğe bağlı: `engine3d.js:368` sabiti ürün kararıdır (daha büyük sınır düşük kare hızında atlayış yapar).

## 4. Tarayıcı sunucu kipi

Bu adım **süre aşımıyla kalmıyor**. 12 koşunun hiçbiri `timeout 560`'a yaklaşmadı (150–235 sn); hepsi onaylamalarda KALDI ya da GEÇTİ. Olay günlüğü de (`son-kosu/sunucu_kip.json`) aynı imzayı taşıyor: `arena_rakip_listesi=false`, `ag_hatasi_yok=false`, `net::ERR_CONNECTION_REFUSED` (`/api/act`).

Ölçüm `sunucu_kip_olc.js` (sunucu_kip.js kopyası, mantık aynı; ek: istek süreleri, aşama zaman damgaları, sunucu sürecinin CPU sayacı, `arena_rakip_listesi` başarısızsa rakip listesinin sayfada belirdiği an).

| Koşul | Geçme | arena.list sayfaya varış (çağrıdan sonra) | ERR_CONNECTION_REFUSED / ağ hatası | load |
|---|---|---|---|---|
| ortam ×6 (iki seri) | 2/6 | geçen 2 koşuda ≤ 3,5 sn; kalan 3 koşuda 5,8 / 9,3 / 9,9 sn (C_y0_1 listeyi zamanında aldı, ağ hatasıyla kaldı) | 1/6 | 14–25 |
| +2 yakıcı ×3 | 0/3 | 11,1 / 14,2 / 15,0 sn | 2/3 | 17–24 |
| +4 yakıcı ×3 | 0/3 | 15,4 / 16,5 / 21,5 sn | 2/3 (biri 4 ağ hatası) | 24–30 |
| Toplam | **2/12** | | 5/12 | |

Her başarısızlıkta kalan ölçüt `arena_rakip_listesi` (ve ona bağlı 4 ölçüt: `arena_sonuc`, `_hamleler_sunucuda`, `_finish_kabul`, `_puan_islendi`); ek olarak 5/12'de `konsol_hatasi_yok` + `ag_hatasi_yok`. PvE (8 hamle, `battle.act` 8/8 ok, `battle.finish` 1/1) 12/12 başarılı.

**İlerleme kanıtı.** Sunucu süreci her koşuda yaşıyor ve istekleri yanıtlıyor; `arena.list` yanıtı (ok) geç de olsa her koşuda geliyor (`rakip_gec_sn` 5,8–21,5). Rakip listesi her koşuda sonunda belirdi. İlerleme duruyor değil, geç.

**Kök neden 1: sabit bekleme.** `sunucu_kip.js:114`: `ACT.meydan` çağrısından sonra `waitForTimeout(3500)`, `:115` listeyi tek kez okuyor. Yanıt 3,5 sn içinde sayfaya ulaşmazsa liste boş. `arena.list` en ağır API çağrısı (aşağıda); yükte CPU payı ~%10'a inince 0,3–0,8 sn CPU işi 6–20 sn sürüyor. Aynı varsayım dosyanın başka yerlerinde de var (3500/4000/5000/6000 ms sabit beklemeler).

**Kök neden 2: sunucu yeniden başlatma yarışı.** `sunucu_kip.js:107` Sv. 50 yaması için sunucuyu durduruyor ve yeniden açıyor; sayfa açık kalıyor ve istemci her birkaç sn `chat.peek`/`notif.peek` yoklaması yapıyor. Kapalı pencereye (yükte 1–5 sn, `sunucu_durdur_basla → sunucu_hazir`) düşen yoklama `ERR_CONNECTION_REFUSED` üretip `requestfailed` olarak `ag_hatasi_yok` ve `konsol_hatasi_yok`'u düşürüyor. Olasılık pencere uzunluğuyla artıyor (yük). Test bunu "hata" sayıyor, oysa beklenen davranış.

**(b) ile ilgili ölçüm: arena.list'in sunucu CPU maliyeti** (`api_cpu_olcum.mjs`, aynı süreçte gerçek HTTP, 8 tekrar, `process.cpuUsage`):

| Çağrı | CPU ort | p95 |
|---|---|---|
| battle.act | 2,3–2,8 ms | 4–9 ms |
| battle.start / finish (PvE) | 4,7 / 4,1 ms | 15 / 8 ms |
| arena.battle.finish | 11 ms | 26 ms |
| **arena.list (ilk, önbelleksiz)** | **312 ms** | **575 ms** |
| **arena.list (yenile)** | **258 ms** | **338 ms** |
| arena.list (önbellekten) | 3 ms | 4 ms |

Sunucu sürecinin kendi sayacı da uyumlu: yeniden başlatmadan sonraki yeniden bağlanma + `arena.list` patlaması ≈ 0,4–0,8 CPU-sn. Profil: `arena.list → PVP.findOpponents → botInBand` (`oyun-son/shared/pvpops.js:29-47`). Kayıtlı rakip yoksa 3 yapay rakip için `botInBand` eşya seviyesi aralığı ve **ırk süzgeci** (`if (foe && b.faction !== foe) continue;`, :40) yüzünden her rakip için ≈ 60 tam `botParty` kurar (`botinband_olcum.mjs`: botParty 1,2 ms, botInBand p50 72 ms / p95 163 ms). Her `botParty` tam kahraman kuruyor (`partyPower/itemLevel/unlockedSkills/heroStats`) ve yarısı ırk süzgecinde atılıyor.

Bu bir (b) bulgusudur ama **ikincil**: arena.list bir kez yapılıp `A.opp`'ta önbelleğe alınıyor (ikinci çağrı 3 ms); gecikme tek başına 0,3 sn CPU. Ancak senkron çalışıyor (olay döngüsünü tutuyor) ve çok oyunculu sunucuda her "yenile" 0,26 sn CPU ve ücretli akçe; gerçek oyuncu sayısı artarsa botlu dünyada ölçeklenmez.

**Hüküm: (a) test aracı** (kalıcı kanıt: 12 koşuda sabit 3,5 sn bekleme ve restart penceresindeki yoklama hatası), **ikincil (b)**: `botInBand` brute-force'u. (c) değil: sunucu ve istemci ilerliyor, tüm yanıtlar ok.

**Öneri.**
1. `sunucu_kip.js:114-115`: sabit bekleme yerine koşul beklemesi: `await p.waitForFunction(() => import('/js/api.js').then(A => (A.S.arena?.opp||[]).length>0), …)` yerine sayfa içinde `C()` ile 1 sn aralıkla okuyan, **ilerleme tabanlı** bir döngü: yeni `/api/act` yanıtı ya da kare/sunucu CPU ilerlemesi sürdükçe bekle, 45 sn hiç yeni yanıt yoksa KAL. Aynı yapıyı diğer sabit beklemelere (dosyada 20'den fazla sabit `waitForTimeout`: ör. :60-62, :65, :110-112, :120) uygula.
2. `sunucu_kip.js:107`: yeniden başlatma öncesi sayfayı durdur (`p.goto('about:blank')`) ya da `requestfailed` olaylarını `[durdur_basla, hazir]` penceresinde yok say; yeniden bağlanmayı mevcut `reload`'dan sonra yap.
3. Oyun tarafı (ayrı iş, isteğe bağlı): `pvpops.js` `botInBand`: ırk koşulunu `botParty`'den **önce** tohumdan türet (`botFromId` zaten ırkı tohumdan türetiyor) ve ırk eşleşmeyen tohumlar için tam parti kurma; ya da seviye/q başına `il` değerini önbelleğe al. Hedef: arena.list ≲ 50 ms CPU. Davranış (hangi rakip çıkar) değişebileceğinden tohum akışı korunmalı (rastgele sayı tüketimi aynı kalacak biçimde).

## 5. Özet hüküm tablosu

| Adım | Hüküm | Kanıt | Düzeltme |
|---|---|---|---|
| KORANT_V11_PVP_DISPATCH | (a) | CPU 125 sn sabit; duvar 344–702 sn yükle; tek dispatch ≈ 4 ms | `ulimit -t` CPU sınırı + kalp atışı çıktısı |
| duman sancak | (a) | 13/13 koşu bitti (83–163 sn), 0 sn donma; kare hızı 4–9, `engine3d.js:368` dt tavanı | ilerleme tabanlı bekleme (kare/motor saati), dd_speed=3 |
| duman ocak | (a) | aynı | aynı |
| sunucu kipi | (a), ikincil (b) | 2/12 geçti; hepsi `arena_rakip_listesi` sabit 3,5 sn; restart penceresi; arena.list 0,26–0,31 CPU-sn (`botInBand`) | koşul beklemesi + restart penceresi + (ops.) botInBand |

Hiçbir adımda (c) oyun içi kilitlenme kanıtı yok. Gerekçesiz sınır artışı önerilmedi: öneriler sınırı ilerleme/CPU göstergesine bağlar.
