# B3 — SES / ANİMASYON / EFEKT 1× DENETİMİ (av6)

Depo `/home/user/korant-online-v51-team-b`, dal `team-b/batu-devam`, HEAD `17f2825`. Entegratör Batu adına. (İlerledikçe yazılıyor.)

## 1. Kaynaklar — 115 / 32 listesi
- **BULUNDU.** 115 bulgu: `docs/B_TAKIP/115_SES_ANIM_TAKIP.csv` (115 satır; aynısı `docs/B_KOORDINASYON_ROL/codex/b3-test-hazirlik/SES_ANIM_MATRISI.csv`). Kaynak sütunu: `08_Gemini_Ses_Anim/KORANT_V51_BULGULAR.csv` (Gemini dinleme/izleme bulguları). Tümü `b_durum=acik`.
  - Dağılım: müzik paketi 32, ortam 22, SFX 39, NPC 7, açılış 1, video (sessiz savaş klipleri) 10, eksik kayıt 4. Önem: P0 4 · P1 32 · P2 28 · "-" 51. Karar: uygun 57 · düzeltme 53 · ölçülemedi 5.
- **32 kapanış:** `docs/B_TAKIP/32_KAPANIS_TAKIP.csv` (= `.../codex/b3-test-hazirlik/KAPANIS_MATRISI.csv`). Çoğu genel proje kapanışı (güvenlik, denge, R28/R29, HUD…); A/V ile doğrudan ilgili olanlar: KAPANIS-20 (Ses manifesti ve lisans, "Tamamlandı"), KAPANIS-21 (Dinleme kabulü, "Engellendi").
- Bağlayıcı metin: REV03 `docs/B_KOORDINASYON/KORANT_ONLINE_V51_NIHAI_PLAN_VE_PROMPTLAR_REV03.md:94,333`; `docs/B_KOORDINASYON/PROTOKOL.md:41`; `docs/B_KOORDINASYON/FAZ_KAPILARI.md:17` (`bt.victory` `ui-ses.js:150`/`audio.js:325-329`, `orient.js:149-151`).
- Önceki ses denetimi: `docs/fable/ses/SES_VE_LISANS_RAPORU.md` (+ `SES_MANIFEST.json`, `lisans_kayitlari/`, `test_kosu/`).

## 2. Önemli ortam notu
- `oyun-son/index.html` paketlenmiş `js/pk-oyun-27cfb1d9a7.js` (01:51) yükler; HEAD `17f2825` (07:43) kaynak değişiklikleri pakette YOK. Kaynak dosyalar `kaynak.html` ile yüklenir. Paketleme yasak → ölçüm kaynak (kaynak.html) üzerinde yapıldı; paket ile fark ayrıca belirtilir.

## 3. Ölçüm koşuları (ara kayıt)
- Araç: `av6/av.js` (Playwright Chromium, kaynak.html, 1× — `dd_speed=1`, `#bspeed`="1x", engine3d `clock.scale` ∈ {1, 0.25 yavaş çekim}), çözümleyici `av6/analiz.py`. Kayıt `durum/{ocak,sancak}.json` (Sv53 savaşçı, tek kahraman; taban_olcum kayıtları 8765'e uyarlandı).
- Yöntem: `AudioScheduledSourceNode.start` + `AudioBufferSourceNode.start` sarıldı (zaman, `when−currentTime`, tampon süresi), `audio.js setPlayHook` ile ses adı, `SFX.fx/skill/event/end` sarılarak savaş olay anı, MutationObserver ile `.float/.p26vfx/.flash/.banner/.p25bres` ekleme/kaldırma, rAF kare zamanları, engine3d `particleCount()`; ana çıkış ScriptProcessor(512) ile blok RMS/tepe/örnek sıçraması.
- Koşular: ocak 1-1 ZAFER (36,7 sn), ocak 4-25 YENİLGİ, sancak 4-25 YENİLGİ, sancak 4-20 YENİLGİ, ocak 4-12 YENİLGİ. Arena (opp=0) başlamadı (rakip listesi yok) — 6 dk boşa, kayıt `kosu/ocak_arena`.
- ERKEN BULGU F1: `bt.victory`/`bt.defeat` ilk çalışta `s01_zafer`/`s02_yenilgi` dosyası DEĞİL sentez yedeği çalıyor (kaynaklar `osc`); dosya ancak o çağrıda indirilmeye başlıyor (`fileStats` sonrası listede `muzik/s02_yenilgi.ogg`). Nedeni `audio.js play()` dosya inmemişse sentez çalar; `ui-ses.js` yalnız `audio/v51/sfx` önyükler.

- Ek koşular: ocak 1-1 kare serili ZAFER, sancak 4-20 kare serili YENİLGİ (meteor+şifa+kritik), DÜZELTME SONRASI: sancak 4-20 880×406 YENİLGİ (meteor), ocak 1-1 667×375 ZAFER; hareket azaltma (`reducedMotion: reduce`) sancak 1-1 ZAFER; En Düşük kademe (`?gfx=min`) sancak 1-1 ZAFER. Toplam 11 geçerli savaş (5 zafer / 6 yenilgi; iki halkta en az birer zafer ve yenilgi), hepsi 1× (`#bspeed`="1x", `clock.scale` yalnız oyunun kendi yavaş çekimi 0,25).
- Kare serisi: hedef 90 ms, gerçekleşen ort. 134–157 ms (880×406), ~90 ms (667×375) — Playwright ekran çekimi süresi sınırı; her karede ±yarı çekim süresi belirsizliği yazılı.

## 4. Sonuç tablosu (11 savaş, 169 savaş olayı; ortanca [min–maks])
| olay | n | ses çağrı (ms) | ses duyulur* (ms) | görsel ilk kare (ms) | görsel ömür (ms) | senkron ses−görsel (ms) | ses süresi (ms) |
|---|---|---|---|---|---|---|---|
| dmg | 82 | 0 [0–0] | 46 [34–46] | 28 [15–58] | 1132 [1099–1272] | 18 [-12–31] | 500 [500–2000] |
| heal | 6 | 0 [0–0] | 46 [43–46] | 38 [25–46] | 1136 [1115–1183] | 8 [-0–19] | 1450 [1450–1450] |
| kritik | 17 | 0 [0–0] | 46 [46–46] | 27 [16–52] | 1132 [1116–1216] | 19 [-6–30] | 550 [550–2000] |
| olum | 36 | 0 [0–0] | 46 [43–46] | 16 [15–54] | 1133 [1099–1289] | 30 [-8–31] | 700 [700–2000] |
| resist | 4 | 0 [0–0] | 46 [43–46] | 29 [25–32] | 1136 [1130–1187] | 17 [11–21] | 380 [380–380] |
| st | 20 | 0 [0–0] | 46 [46–46] | 33 [24–48] | 1141 [1100–1182] | 14 [-2–22] | 1550 [850–2000] |
ölüm erime başlangıcı (parçacık): 767 [752–1012]

\* "ses duyulur" = olay çağrısı → `start(when)` öne zamanlaması (4 ms) + `baseLatency` 10 ms + `outputLatency` 32 ms (başsız Chromium'un sahte çıkış aygıtı; gerçek telefonda farklıdır). "görsel ilk kare" = DOM efektinin (hasar yazısı/`.p26vfx`) eklenmesinden sonraki ilk rAF. Ses ve görsel AYNI JS adımında tetikleniyor (`combat.js:526` SFX.fx → 530–546 floatText/fx); senkron farkı ±31 ms içinde (≤ 1–2 kare).
- Ana çıkış ölçümü: her olayda ses başlangıcından sonraki 200 ms tepe, önceki 150 ms'den yüksek (ör. vuruş 0,19→0,43) → ses grafiğe gerçekten ulaşıyor (dinleme değildir).
- Ölüm: vuruş sesi + ölüm sesi (+120 ms, `sfx_oyuncu_olum_dirilis` 1,5 sn / `sfx_yaratik_olum` 0,7 sn); görsel düşme 0–450 ms, erime (parçacık) 752–1012 ms'de başlar, 0,9 sn sürer; birim gizlenir (takılan yok).
- Hasar yazısı ömrü ~1,1 sn (`engine3d.js floatText` 1,1 sn), `.p26vfx` 716–724 ms'de DOM'dan kalkar (CSS animasyonu 0,36–0,5 sn). Takılan/bitmeyen DOM efekti: 0 (her ekleme için kaldırma kaydı var).
- Meteor (önce): yetenek başı +198 ms `cast.*` + `bt.meteor` (0,35 sn sentez ıslık, +0,22 gecikmeli → +418…+770 ms); düşen mermi izi (parçacık) +768…+1146 ms; çarpma sesi `imp.fire` +1138 ms ↔ çarpma parçacığı +1146 ms. **Islık, mermi görünmeden bitiyordu (~350 ms erken).** Sonra: `bt.meteor` +741 ms, mermi +704/799…+1189 ms, çarpma sesi +1183 ms → ıslık düşüşle örtüşüyor.
- Zafer/yenilgi çıkışı: "ZAFER/YENİLGİ" bandı combat sonunda (SFX.end) görünür; sonuç ekranı +1,62–1,72 sn sonra (battle.finish yanıtı), ezgi sonuç ekranıyla aynı anda (−2…−6 ms). Sonuç ekranından ana üsse: `stop(bt.victory, 0.35)` + başkent müziği baştan (0,5 sn'de currentTime 0,5) 2,5 sn açılma. Panolar: düşen/sıkışan katman yok; arma parıltısı döngüsü sürüyor (tasarım).
- Müzik geçişleri (kod+ölçüm): müzik açılma `fade` 2,5 sn (doğrusal), kapanma `setTargetAtTime τ=0,625 sn`, 2,6 sn'de durdurma (o anda ≈ −36 dB'den kesilir); ortam 1,5 sn açılma / τ=0,2 sn, 0,9 sn'de durdurma (≈ −39 dB). Savaş→sonuç: savaş müziği (m05/m07) ≤1,5 sn içinde bırakılıyor; sonuçta yalnız ortam + ezgi. Üst üste binen/susmayan kaynak: sonuç+10 sn'de `active=[]`, medya öğeleri boş.
- Sekme gizleme (`visibilitychange` öykünmesi): bağlam `suspended`, çalan medya duraklar; görünür olunca `running`. Sessize alma (`mute(true)`): döngüler 0, medya bırakılır; açınca başkent döngüleri geri gelir.
- Müzik döngü dikişi (`test/tarayici/ses_dongu.js` çalıştırıldı, çıktı `av6/ses_dongu.json`): 22 ortam + 4 kısa ezgi + 3 sprite .ogg/.m4a çözme hatası 0, `dikisKotu` 0; 14 müziğin HTMLMediaElement `loop` dönüşünde **9,2 ms (.ogg) / 12,1 ms (.m4a) sessiz aralık** (|x|<1e-4) — m08 .ogg 6,5 ms.
- Hareket azaltma: `.p26vfx` 0,28 sn sakin solmaya iniyor (`css/p26-savas.css:15`), DOM ömrü aynı; ancak kamera sarsıntısı (`engine3d.js:386`, yalnız `A11Y.noShake`), boss evre parlaması (`.flash`, yalnız `.a-nofl`), vuruş duraklaması (`hitStop`, yalnız `A11Y.noStop`) ve yavaş çekim OS `prefers-reduced-motion`'a BAĞLI DEĞİL.
- Efekt kademesi `?gfx=min`: 1-1'de tepe parçacık 20 (mid ile aynı; bu savaşta havuz sınırına ulaşılmadı), DOM efektleri aynı. Kademeler arası fark bu ölçümle ayırt edilemedi (zor savaşta yinelenmeli).

## 5. Bulgular ve sınıf
| # | Bulgu | Kanıt | Sınıf | Durum |
|---|---|---|---|---|
| F1 | `bt.victory`/`bt.defeat`/`ui.levelup` ilk çalışta `s01_zafer`/`s02_yenilgi`/`s03_seviye_atlama` DOSYASI değil sentez yedeği çalıyordu (dosya yalnız o anda inmeye başlıyor; `audio.js:430-433`). 5/5 önce-koşusunda kaynak `osc`. | `kosu/ocak_1-1_kare/analiz.json → son`, `kosu/*4-2*/analiz.json` | (a) B3 | **DÜZELTİLDİ** `ui-ses.js` (savaş/boss yerinde `preloadFiles`). Sonra: zafer ve yenilgi `buf` 9,5 sn (`kosu/sonra_*`). |
| F2 | Meteor ıslığı (`bt.meteor`) mermi görünmeden ~350 ms önce bitiyor. | §4, `pano/sancak_4-20_kare_meteor.jpg`, `pano/meteor_yakin.jpg` | (a) B3 | **DÜZELTİLDİ** `sfx.js` SFX.actor: `bt.meteor` raiseArms sözü çözülünce (skyStrike başı) çalar; hız/yavaş çekimden bağımsız. Sonra: `pano/sonra_sancak_4-20_meteor.jpg`. |
| F3 | ZAFER/YENİLGİ bandı ~1,6–1,7 sn sessiz; ezgi sonuç ekranıyla başlıyor (sunucu yanıtı bekleniyor). | §4, `pano/*zafer_cikis.jpg`, `*yenilgi_cikis.jpg` | (b) B2 isteği + (d) | İstek B2-1 |
| F4 | OS hareket azaltma sarsıntı/parlama/vuruş duraklamasını kapatmıyor (yalnız ayrı erişilebilirlik anahtarlarıyla). | §4 | (d) kullanıcı kararı (varsayılanı değiştirmek ürün kararı) | Açık |
| F5 | Müzik döngü dönüşünde 9–12 ms sessizlik (HTMLMediaElement loop; 14/14 parça, iki biçim). Duyulur mu bilinmiyor. | `ses_dongu.json` | (c) kulak + (d) (AudioBuffer döngüsüne geçmek bellek/indirme kararı) | Açık |
| F6 | `bt.special` (= `sfx_savasci_hucum`, savaşçı hücum sesi) HER `cd>0` yetenekte çalıyor: yaratık büyüleri (Lamia `x_hex`, ejder `x_firestorm`, tarikat lideri `x_rage`) dahil. | `kosu/*/analiz.json → yetenekler` | (d) ses tasarımı (`sfx.js` V51_SFX_ESLEME/SFX.skill) | Açık |
| F7 | Yaratık asa vuruşu `hit.staff` V51 eşlemesinde yok → sentez (2 sn gürültü katmanı) çalıyor; `bt.meteor`, `bt.start`, `bt.wave` de dosyasız sentez. | src kayıtları | (d)/(c) (yeni ses üretimi yasak; eşleme kararı) | Açık |
| F8 | Blok/emilme (`bt.absorb`, `.shield` yazısı, `vfx26 kalkan`) 11 savaşta HİÇ oluşmadı (tek kahraman savaşçı; kalkanlı rakip yok) → canlı ölçülemedi. Kod yolu vuruşla aynı adımda (`combat.js:526,536-538`). | — | ölçülemedi | Açık |
| F9 | Savaş başında "Otomatik açık" ipucu kutusu 1. dalgada sağdaki yaratığın üstünü kapatıyor (vuruş/ölüm efekti onun altında kalıyor). | `kosu/ocak_1-1_kare/kare/0010.jpg`, `0012.jpg` | (a) B3 (arayüz) — bu turda dokunulmadı (A/V dışı, yerleşim kararı) | Açık |

## 6. B2 istek metinleri (DÜZELTİLMEDİ)
- **B2-1** `oyun-son/js/combat.js:804` — mevcut: `SFX.end();` (sonuç bilgisi geçmiyor) · istenen: `SFX.end(r.over)` (A/B/D) — böylece B3 `sfx.js` zafer/yenilgi ezgisini ZAFER/YENİLGİ bandıyla aynı anda başlatabilir (sunucu sonucu farklı gelirse sonuç ekranında düzeltilir) · neden: ölçülen 1,62–1,72 sn sessiz band (F3). Kullanıcı kararı da gerekir (ezgi sunucu doğrulamasından önce çalsın mı).
- (Bilgi) `combat.js:614` `slowmo()` yetenek başında `clock.scale=0,25` yapabiliyor; ses gerçek saatle zamanlandığından yavaş çekimde vuruş sesleri görüntüye göre erken kalabilir. F2 düzeltmesi meteor için bunu söz zinciriyle aşıyor; genel çözüm B2/B3 ortak kararı.

## 7. Lisans zinciri (karar verilmedi)
Kaynak: `docs/fable/ses/SES_VE_LISANS_RAPORU.md:219-229`, `docs/fable/ses/lisans_kayitlari/*`, `masters/OKU.md:1-9`.
- 128 kimlik: BELGELI 70 (22 ortam + 48 SFX, üretici beyanı "CC0/procedural", `ortam_sfx_LICENSE_MANIFEST.json`) · KISMI 20 · LISANS_BELIRSIZ 38.
- Eksikler: (1) **36 NPC repliği** — `npc_LICENSE_MANIFEST.json` "ACE-Step/MIT" der, `ortam_sfx_…NPC_SESLENDIRME_SENARYO_VE_KAYIT_PLANI.json` "URETILMEDI" der (çelişki), seslendiren/ses hakkı yok (risk yüksek). (2) `arka-plan`, `boss` (yedek müzik) kayıt yok. (3) **Özgün açılış `intro`**: kaynak belgeli (`masters/OKU.md:2`, SHA-256 9fabfbc0…e63a5d), besteci/hak metni yok. (4) `kizil-goz` hak kaydı yok. (5) 18 V51 müzik: yalnız modelin MIT lisansı; çıktı hakkı kaydı yok; FLAC masterlar depoda değil (`masters/OKU.md:8`).
- Açılış müziği ve mevcut ses varlıklarına dokunulmadı.

## 8. 115 / 32 listesiyle eşleme (bu denetimin katkısı; hiçbiri "kapatıldı" işaretlenmedi — bağımsız doğrulayıcı gerekli)
- #115 (savaş eksik olaylar senkron): şifa, ölüm, kritik, direnç, durum, meteor CANLI ölçüldü (§4); blok ölçülemedi (F8).
- #30/#31 (s01_zafer/s02_yenilgi canlı): F1 bulundu ve düzeltildi; artık dosya çalıyor (ölçüm). Tür/beğeni (#31 blues) kulak/kullanıcı kararı.
- #32 (s03 seviye atlama): F1 düzeltmesiyle dosya önden iniyor; canlıda seviye atlama oluşmadı (Sv53).
- #3,5,7,9,11,13,15,17,19,21,23,25,27,29 (ham dikişler): canlı oyunda müzik döngüsü 9–12 ms sessiz dönüşle sarılıyor (F5); ham birleşim örnekleri oyunda yok.
- #34–55 (ortam): çözme ve dikiş testi temiz (`ses_dongu.json`, 40 ms dikiş yumuşatma kodda). İçerik/tür bulguları (#35,39,43,44,47,52…) kulak + yeni varlık → (c)/(d).
- #4,#18,#22 (P0 tür uyumsuzluğu), #8, #60–#94 SFX tını bulguları, #95–#101 NPC: yalnız kulak/kullanıcı kararı; yeni ses üretimi yasak → (c)/(d).
- #102–#111 (sessiz video bulguları: ayak kayması, sırt dönme, boss başlık kesilmesi): bu turda yalnız iki halkın savaşçısıyla 1-1/4-x izlendi; zafer çıkışı temiz (#110/#111 ile uyumlu). Diğerleri sınıf/mod gerektiriyor → yapılmadı.
- #112 (Yashka sesi yok), #113 (Örs canlı senkron), #114 (Başkent→Han→Başkent): ölçülmedi (süre; Örs/Han akışı bu turda koşulmadı).
- 32 kapanış: KAPANIS-20 (lisans) için §7 eksikleri; KAPANIS-21 (dinleme kabulü) hâlâ ENGELLİ — insan kulağı gerekiyor.

## 9. Düzeltmeler ve doğrulama
- Değişen dosyalar: `oyun-son/js/sfx.js` (+5/−1), `oyun-son/js/ui-ses.js` (+3/−1). `node --check` (`av6/mjs/*.mjs`) geçti; `test/birim/ses_denetim.mjs` 1057/0.
- 880×406 ve 667×375 savaş + sonuç panoları bozulmasız (`pano/sonra_*`).
- **PAKET UYARISI:** `index.html` paketli `pk-oyun-27cfb1d9a7.js` kullanır; düzeltmeler yalnız kaynakta (`kaynak.html`). Yayına girmesi için entegratörün `tools/paket/paketle.mjs` ile yeniden paketlemesi gerekir (bu görevde paketleme yasak).

## 10. İnsan kulağı/gözüyle doğrulanacaklar
1. F1 sonrası zafer/yenilgi ezgisinin (s01/s02) sonuç ekranıyla uyumu ve ana üsse dönüşte 0,35 sn kısılmanın temizliği. 2. F2 sonrası meteor ıslığı–düşüş uyumu. 3. Müzik döngü dönüşündeki 9–12 ms boşluk duyuluyor mu (F5). 4. Müzik 2,6 sn'de −36 dB'den kesilmesi duyuluyor mu. 5. `bt.special`'ın büyü yeteneklerinde savaşçı hücum sesiyle çalması (F6). 6. 115 listesindeki tüm tını/tür bulguları (müzik P0'lar, SFX P1'ler, NPC). 7. Gerçek telefonda çıkış gecikmesi (burada sahte aygıt 32 ms).

## 11. Yapılamayanlar
- Blok/emilme canlı ölçümü (oluşmadı); arena/kip savaşları (arena başlamadı); Örs, Han geçişi, NPC replik senkronu; seviye atlama anı; tam 130 sn müzik döngüsünün oyun içinde dinlenmesi; gerçek cihaz. Kare aralığı 60–100 ms hedefinin 880×406'da tutturulamaması (134–157 ms).

## 12. Kanıt yolları
`av6/kosu/<koşu>/{sonuc.json,iz.json,analiz.json,kare/}`, `av6/pano/*.jpg`, `av6/ozet_tablo.txt`, `av6/ses_dongu.json`, araçlar `av6/av.js`, `av6/analiz.py`, `av6/pano.py`.
