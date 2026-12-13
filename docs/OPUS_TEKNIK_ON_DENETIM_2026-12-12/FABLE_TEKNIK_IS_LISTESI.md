# Fable — teknik iş listesi (Opus ağır teknik ön denetimden, mükerrersiz)

> **13.12 OPUS3 deltası:** yeni **T23** (KSU-01..09, kanıt koşucusu güvenilirliği; P8U-001/DS-20 sentetik doğrulandı). Ayrıntı `opus3/RAPOR.md`.
> **13.12 OPUS2 deltası:** T01 (DS-21 seçim belgesi), T02 (KRT-01: 8/14 işlem yeniden gönderimde çift), T09 (PST-01 kişisel posta), T10 (DS-23 klan gücü), T13 (UZN-05 → BILGI), **yeni T22** (NBT-04/05). Çürütülenler en sonda. Ayrıntı `opus2/RAPOR.md`.

13.12.2026 · Kaynak: `claude/clever-mayer-klxexg` → `docs/OPUS_TEKNIK_ON_DENETIM_2026-12-12/`. **P8 kabulü değildir.** Düzeltme yapılmadı; bu liste Fable'ın grafik tesliminden sonraki grafik dışı geliştirme görevine doğrudan eklenmek içindir.

## Kaynak SHA ve geçerlilik
- Ürün: `team-b/batu-devam` = **`bd6491aca9c1eabffa1282868ceeeb4df7bd1720`**.
- Ölçüm SHA'ları: 12.12 bulguları `d80a31e1…` üzerinde; MYD/PGB/NBT/HSR/UZN `838032c7…`; ek kapsam (FRN, JSC/SM, PG güvenlik, ses) doğrudan bd6491ac.
- Geçerlilik koşulu (13.12'de doğrulandı): `git diff --name-only d80a31e1 bd6491ac -- oyun-son/shared sunucu test/sunucu test/uyum` → **0 dosya**; 838032c7 ↔ bd6491ac `oyun-son/ sunucu/ test/ tools/` ağaçları özdeş. Bulgulara konu olan istemci dosyaları (`js/api.js`, `ui-battle.js`, `ui-hub.js`, `ui-kesif.js`, `ui-klan.js`, `ui-nobet.js`) d80a31e1 ↔ bd6491ac aynı. Değişen yalnız REV04 dosyaları (`combat.js`, `icons.js`, `iksir.js`, `rev04*.js`, `sahne.js`, `savas-birim2d.js`, paketler, `test/birim/ses_denetim.mjs`, `test/calistir.sh`) → yalnız #T13 (SAV-04 istemci yolu) ve #T19 (REG-01) yeniden doğrulama ister.
- Her düzeltmeden sonra: aynı tekrar komutu FAIL→PASS olmalı ve `bash test/calistir.sh tarayici` (PG ile) gerilemesiz geçmeli.

## Biçim
Her iş: **Bulgular** (alt rapor kimlikleri) · **Önem** · **Yer** · **Beklenen / Gerçek** · **Tekrar** (cwd: ilgili alt raporun izole kopyası; betikler alt rapor `betik/` klasöründe; bütün listelenen koşular RC=0 ile bitti, FAIL hükmü çıktıdaki ölçümden) · **Kanıt** · **Çözüm önerisi** · **Bağımsızlık** (bu Opus oturumu ilgili ürün kodunu yazmadı; bulgular tekilleştirilmiştir).

---

### T01 — Sıcak paylaşılan belgede çakışma ve kayıp işlem (YUKSEK)
- Bulgular: OPUS-01, EKO-02, ODL-01, KAY-14(PG), HSR-03 (Hisar etkisi), MYD-08 (sezon dönümü).
- Yer: `oyun-son/shared/world.js:369-370` (sohbet budaması), `world.js:577-617` (beklemesiz 4 deneme), klan belgesi (`clanrules.js` flush), `nufus.js:69-82`, istemci `js/ui-battle.js:300-306` (yalnız `network` yeniden denenir).
- Beklenen: eşzamanlı meşru işlemler kaybolmamalı. Gerçek (PG, 2 sunucu): dolu kanalda 30 eşzamanlı yazanın %80'i, klana 8×4 bağışta %59–81, hafta dönümünde 40 ilk isteğin %75'i, Hisar penceresi sonunda 20 üyeden 14'ü `conflict`; istemci yeniden denemiyor → mesaj/bağış/hisar puanı kayıp (HSR-03: 20 savaşın 16'sı terk, hak yandı).
- Tekrar: `opus_cekirdek/` `sohbet_cekisme.mjs 30`; `ekonomi/` `eko-cekisme.mjs pg`; `odul/` `odl-hafta-yuk.mjs pg 40`; `hisar/` `hsr-sicak.mjs pg 20 [istemci]`.
- Kanıt: `opus_cekirdek/kanit/`, `ekonomi/kanit/08_cekisme_pg.log`, `odul/kanit/`, `hisar/kanit/sicak_pg_*.json`.
- Çözüm: sunucuda artan rastgele bekleme + daha çok deneme; sayaç/budama/klan katkısını sıcak belgeden ayır (ekleme-yalnız alt belgeler, `tax` deseni); istemcide `conflict`'i yeniden dene (özellikle `battle.finish`).
- **OPUS2 (13.12) yeni senaryo — DS-21 seçim belgesi:** `elect/<hafta>:<ırk>` (`realmops.js:297-311`) aynı sıcak belge davranışında: PG 2 sunucuda 30 eşzamanlı oyun 17'si, tek yeniden denemede 9'u daha, hafta dönümünde 18/30 `conflict` (bütünlük PASS). Tekrar: `opus2/` `node betik/ds21_oy.mjs pg 30`; kanıt `opus2/kanit/ds21_oy_pg.log`. Fable sonrası: `conflict` = 0 ya da istemci yeniden denemesiyle bütün oylar sayılmalı.

### T02 — İstek kimliği (idempotency) yok; yanıtı kaybolan işlem iki kez uygulanıyor (YUKSEK)
- Bulgular: KAY-02 (+ KAY-06, KAY-08 aynı aile).
- Yer: `sunucu/sunucu.mjs:105-110`, `js/api.js`.
- Gerçek: yanıtı düşen Tüccar alımı yeniden gönderilince iksir +20, akçe −300 iki kez. Tekrar: `kayit/` `SPORT=18436 node betik/t4_sunucu_ag.js . out.json` (PG: `DATABASE_URL=…`). Kanıt: `kayit/kanit/`.
- Çözüm: istemci her `act` için istek kimliği üretsin; sunucu oyuncu başına son N sonucu saklayıp tekrarı aynı yanıtla dönsün.
- **OPUS2 (13.12) kapsam genişlemesi — KRT-01:** yanıt kaybı/20 sn zaman aşımı sonrası yeniden gönderimde **8/14 işlem ikinci kez uygulanıyor**: `npc.pot`, `npc.buy` (malzeme ve silah), `shop.buy`, `han.drink`, `wheel.spin`, `anvil.craft`, `clan.donate`; kimliğe bağlı `karaborsa.buy`, `daily.gift`, `item.sell`, `item.dismantle`, `market.sell`, `mail.claim` tek. Tekrar: `opus2/` `node betik/kurtarma.mjs mem|pg` (RC 0/0); kanıt `opus2/kanit/kurtarma_*.json`. Fable sonrası: bütün satırlar TEK; ölçülmeyenler (`ahir.feed`, `npc.scroll`, `clan.buy`, `anvil.upgrade/reforge`, `skill.add`, `market.buy`) eklenmeli.

### T03 — Savaş/oda hamle kaydı tavansız ve doğrulamasız (YUKSEK/ORTA)
- Bulgular: SAV-01 (YUKSEK), SAV-04, SAV-05, SAV-02.
- Yer: `shared/game.js:228-238,234`, `shared/modes.js:628`, `shared/coop.js:275`, `guard.js:146`.
- Gerçek: Anıt savaşında 100.008 hamle, bitmiş savaşa çöp hamle → kayıt 1,7 MB, her istek 80–145 ms; `battle.act` hamleyi motorda doğrulamadan yazıyor (uyumsuzlukta dürüst oyuncuya +30 hile puanı); `coop.act` `c`'yi normalize etmiyor (hamle başı ~60 KB); Puanlı Meydan'da eksik hamleli `battle.finish` ile çekilme cezası aşılıyor.
- Tekrar: `savas/` `cd sunucu && node ../betik/act_buyuk.mjs [pg]`, `http_savas.mjs [pg]` (adım 2, 6/6b), `coop_cop.mjs`. Kanıt: `savas/kanit/`.
- Çözüm: kip başına hamle tavanı; `battle.act`'ta sunucuda ön oynatma (geçersizi reddet, yazma); `c`'yi `[string,int]`e indir; bitmiş savaşa `act` reddi; `finish`'te eksik hamle = yenilgi.
- Not: SAV-04'ün istemci yolu `js/combat.js` REV04'te değişti → düzeltmeden sonra istemci hamle gönderimi yeniden doğrulanmalı.

### T04 — Yerel kip ikinci sekme ilerlemeyi siliyor (YUKSEK)
- Bulgular: KAY-01. Yer: `js/api.js:134-154,176`. Gerçek: ikinci sekme eski dünyayla karakter seçince ilk sekmenin ilerlemesi siliniyor (F-021 testi yalnız uyarıya bakıyor). Tekrar: `kayit/` `ONLY=s2 PORT=18434 node betik/t2_yerel.js out.json`. Çözüm: yazmadan önce depolanmış sürüm karşılaştırması (CAS) + sekmeler arası kilit; testi veri korunumunu ölçecek şekilde genişlet.

### T05 — FileStore dayanıklılığı (YUKSEK*, üretim PG ise ORTA)
- Bulgular: KAY-03, KAY-04. Yer: `sunucu/store-file.mjs`. Gerçek: 200 ms ertelemeli yazımda SIGKILL onaylı işlemi kaybediyor; bozuk `dunya.json` ikinci açılışta boş dünya kuruyor. Tekrar: `kayit/` `node betik/t3_dosya_sigkill.mjs . out.json`. Çözüm: üretimde FileStore'u kapat ya da onaydan önce fsync + geçici dosya/rename; bozuk dosyada açılışı durdur.

### T06 — Meydan sezonu manipülasyonu ve boş döküm (YUKSEK)
- Bulgular: MYD-02, MYD-04, MYD-03, MYD-01 (ORTA), MYD-05..07 (DUSUK).
- Yer: `shared/world.js:289-295` (`feud.revenge` karşılaşılmamış kimliği kabul), `shared/pvpops.js:146,198` (önce ilk 200 ham puan, sonra eleme), `game.js:271`, `pvpops.js:187-191`, `modes.js:450`.
- Gerçek: aynı hesabın karşı ırk karakteri ana karaktere günde +18 puan taşıyor; bırakan oyuncuların kayıtları pencereyi doldurunca `top=[]`, ilk-100 ödülü kimseye gitmiyor. Tekrar: `meydan/` `myd-canli.mjs pg`, `myd-yan.mjs pg`, `myd-sezon.mjs pg`. Kanıt: `meydan/kanit/`.
- Çözüm: `feud.revenge` yalnız gerçek saldırgana; aynı hesabın karakterleri arası Meydan eşleşmesini engelle; dökümde önce eleme sonra sıralama (ya da etkin oyuncu dizini); `battle.abandon`'da kaydı tazele; "Ayrı sıralama" metnini düzelt.

### T07 — Hisar sahipliği güç sıralı ilk 200 klandan seçiliyor (ORTA)
- Bulgular: HSR-01. Yer: `shared/hisarops.js:71` (`order:'-n1', limit:200`, n1=güç), `:75` puan sonradan eleniyor, `settle :82-92`.
- Gerçek: 200 güçlü puansız klan varken 750 puanlı gerçek klan tabloya girmiyor → `owner:null`; güçlü klanların 100'er puanı varsa sahip 100 puanlı klan. Tekrar: `hisar/` `node betik/hsr-ilk200.mjs mem|file 200 0`, `DATABASE_URL=… node betik/hsr-ilk200.mjs pg 200 0`. Kanıt: `hisar/kanit/ilk200_*`.
- Çözüm: hafta puanını ayrı dizinle (`n2`) yaz, settle'ı `order:'-n2'` ve `week===W` ile yap; puansız klanlar sorguya girmesin. `siege.top` aynı deseni taşıyor (`clanrules.js:617`).

### T08 — Hisar çözüm anında finish ↔ settle yarışı (DUSUK)
- Bulgular: HSR-02. Yer: `modes.js:608`, `hisarops.js:82-98`, `clanrules.js:169-173`. Gerçek: PG'de yapay gecikme olmadan 15 denemenin 12'sinde puan klana yazıldı ama sonuca girmedi; yavaş commit'te sahiplik yanlış klana gitti. Tekrar: `hisar/` `node betik/hsr-pencere.mjs mem|file|pg` (P7), `DATABASE_URL=… node betik/hsr-sinir.mjs pg 15`. Çözüm: flush'ta `hisar/<ırk>` belgesini okuyup sürümle dokun (çakışma algılansın) ya da settle'ı `resolveAt + pay` sonrası yap.

### T09 — Yaptırımlar hesap düzeyinde değil; susturma ulus postasını kapsamıyor (ORTA)
- Bulgular: OPUS-02, IST-01, IST-03, OPUS-08, ODL-02, HSR-04 (BILGI), **UZN-03 (yeni)**, UZN-04 (DUSUK).
- Yer: `shared/guard.js:46,74`, `shared/account.js:90,120`, `social.js:68`, `realmops.js:297-311` (oy karakter başına), `modes.js:598` (hisar hakkı karakter başına), **`world.js:130-136` (`mail.nation` `mute` denetlemiyor)**.
- Gerçek: yasaklı hesap diğer/yeni karakterle oynuyor; 3 karakter → 3 Başbuğ oyu; **susturulmuş Başbuğ bütün ırka ulus postası gönderdi** (aynı anda `realm.announce` ve sohbet `muted`); yasaklı Başbuğ görevde kalıyor.
- Tekrar: `istemci/` `timeout 300 node betik/hesap.mjs`; `opus_cekirdek/` `oy_hesap.mjs`; `uzun/` `DATABASE_URL=… PORT=8862 node betik/ferman.mjs` → `yetki.susturulmus_mailnation ok:true`. Kanıt: `istemci/kanit/hesap.json`, `uzun/kanit/ferman/ferman.json`.
- Çözüm: yasak/susturma/oy/hisar hakkı için hesap anahtarlı kayıt; `mail.nation` başına `mute` denetimi; yasakta Başbuğluğu düşür (ürün kararı).
- **OPUS2 (13.12) yeni bulgu — PST-01 (ORTA):** kişisel posta `mail.send` (`world.js:118-129`) susturma, engel listesi ve spam denetimini uygulamıyor; `mail.list` engellenen göndereni süzmüyor. Susturulmuş oyuncu 12/12 posta gönderdi; engellenen oyuncunun postası ulaştı ve listede görünüyor; aynı metin 8 kez cezasız (mem+PG). Tekrar: `opus2/` `node betik/mail_susturma.mjs mem|pg` (RC 0/0). Çözüm: `mail.send`/`mail.nation` için `chatGate` benzeri ortak kapı (`social.js:64-90`), `mail.list`'te `blockedIds` süzgeci; hangi denetimin postaya uygulanacağı ürün kararı.

### T10 — Hayalet klan üyeliği (ORTA)
- Bulgular: EKO-01. Yer: `shared/clanrules.js:204-225,278,298`. Gerçek: kabul edilmiş başvuru varken `clan.join/create` → oyuncu iki klan listesinde, reislik hayalete geçiyor. Tekrar: `ekonomi/` `node betik/eko-s5-sirali.mjs mem`; `eko-saldiri.mjs <mem|file|pg> S5`. Çözüm: katılımda bekleyen başvuruları geçersiz kıl, üyelik tek kaynaktan (oyuncu `p.clan`) doğrulansın.
- **OPUS2 (13.12) yeni senaryo — DS-23:** hayalet üyenin gücü iki klanın gücüne de ekleniyor (X +1.148, Y +1.154; `clanrules.js:46-47` `clanPower`), klan sıralaması ve Hisar aday sorgusu (`hisarops.js:71`, T07) bu değeri kullanıyor. Meydan sezonu bireysel; sezon çift sayımı yok (DS-23 öncülü çürüdü). Tekrar: `opus2/` `node betik/ds23_klan.mjs mem|pg` (RC 0/0). Fable sonrası: hayalet üye oluşmamalı; oluşmuş kayıtlar göçle tek klana indirilmeli.

### T11 — Çekilme kaçışları (ORTA)
- Bulgular: SRI-01 (tekli Kristal Nöbeti `battle.abandon` cezasız), MYD-03, **NBT-02 (ORTA, 13.12 ölçüldü)**.
- Yer: `shared/game.js:40`, `shared/nobet.js:264-277,290-295`, `coop.js:300`, `modes.js:506-520`.
- Gerçek: tekli nöbette çeken oyuncu 8 çekilmeden sonra ayakta; ortak odada çekilme cezası **doğru** (NBT C1/C2 PASS); lobiden çekilen oyuncunun aynı kahramanı odada tam güçlü yapay müttefik olarak savaşırken oyuncu eşzamanlı tekli nöbet savaşları açıyor ve ikisi de partiye yazılıyor: dürüst oda `pw`=3, çekilme + 3 tekli savaş `pw`=12, enerji 0 (mem+PG).
- Tekrar: `seri/` `cd sunucu && node ../betik/nobet_kacis.mjs [pg]`; `nobet/` `node betik/cekilme.mjs mem|pg` (C3), `node betik/nbt02.mjs mem|pg 3` (RC 0; kanıt `nobet/kanit/nbt02_*.log`).
- Çözüm: `battle.abandon` = kayıp (parti kaybı + kişisel kayıp); odanın `setup.party`'sinde (yapay müttefik olarak da) yer alan oyuncuya tekli nöbeti `in-battle` ile kapat ya da çekilenin kahramanını odaya koyma; `nobet.sync` ret metnini ("…veya lobiden ayrıl") düzelt. Düzeltme sonrası `nbt02.mjs` S senaryosunda tekli `start` reddedilmeli ya da `pw` T ile orantılı kalmalı.

### T12 — Adres başına fren: CGNAT, giriş kilidi, çok sunucu (ORTA/DUSUK)
- Bulgular: YTK-01, YTK-02, YTK-03, YTK-04, OPUS-05/BEL-02/YTK-09, **FRN-01 (yeni, DUSUK)**.
- Yer: `sunucu/auth.mjs:7,17-31,65`, `sunucu/sunucu.mjs:84-86,122`, `js/ui-kesif.js:113-129`.
- Gerçek: aynı adresten 60 rastgele adla yanlış şifre o adresteki herkesi 15 dk kilitliyor; CGNAT'ta ~60 oyuncuda 429 başlıyor; `havBilgi` beklemesiz yeniden deniyor; tablolar kapasitede toptan siliniyor; **iki sunucu örneğinde bütün sınırlar ikiye katlanıyor (kayıt 6→12, aynı kullanıcıya hatalı giriş 8→16, API patlaması 80→163)**.
- Tekrar: `klan_fren/` `node betik/giris-kilit.mjs`, `node betik/cgnat.mjs 90 60 tipik`; `ek_kapsam/` `node betik/coklu_fren.mjs <kopya> <DATABASE_URL> out.json`. Kanıt: `klan_fren/kanit/`, `ek_kapsam/kanit/coklu_fren.json`.
- Çözüm: hesap/oturum anahtarlı fren, doğru şifreyi adres kilidinden ayır, savaş uçlarına ayrı kova, `Retry-After` + istemcide artan bekleme; sayaçları paylaşılan depoda (PG) ya da vekilde tut; LRU tahliye.

### T13 — Kesintide açık savaş kaybı ve istemci hata yolu (ORTA)
- Bulgular: KAY-07, KAY-12, **UZN-01 (canlı ağ teyidi)**, UZN-02, UZN-05, KAY-09..11, KAY-13, YTK-03 (429 metni).
- Yer: `js/ui-battle.js:300-306`, `js/ui-hub.js:283` (ana ekranda otomatik `battle.abandon`), `js/api.js` (yoklama, 401, 409 `session`).
- Gerçek: 60 sn çevrimdışı ya da 20 sn sunucu kesintisinde bağlantı dönse de istemci savaşı bırakıyor, ana ekranda terk ediyor (enerji yanıyor); çevrimdışıyken 60 sn'de 23 bildirim, 5 dk'da 77 istek; oturum devrinde bekleyen `run()` 25 sn dönmüyor; 401'de giriş ekranı yok; 429'da "Sunucuya ulaşılamadı".
- Tekrar: `uzun/` `DATABASE_URL=… SPORT=8863 node betik/ag.js out.json s5,s6,s2,s3,s8`; `kayit/` `t4_sunucu_ag.js`. Kanıt: `uzun/kanit/ag/ag.json`, `kayit/kanit/`.
- Çözüm: savaşı kesinti boyunca koru ve kuyruğu sürdür; otomatik terk yerine "Savaşa dön / Terk et"; çevrimdışı algısı + artan bekleme + tek şerit; 401'de giriş ekranı; 409/429'a özgü metin ve bekleyen sözlerin çözülmesi.
- **OPUS2 (13.12):** UZN-05 kök satırı `api.js:38-41,62,197,216` — kilitte bekleyen çağrılar bilerek `never()` ile asılı; **BILGI'ye indirildi (tasarım)**, iş gerektirmez.

### T14 — Eksik içerik kimliğinde hesap kilidi (ORTA, REV04: BELKI)
- Bulgular: KAY-05. Yer: `shared/items.js:721`. Gerçek: kuşanılı eşyanın tabanı içerikten kalkarsa `itemScore` null, `/api/me` 500. Tekrar: `kayit/` `node betik/b1b_yigin.mjs oyun-son`. Çözüm: bilinmeyen tabanı güvenli yer tutucuya göç ettir. REV04 eşya kimlikleri kaldırılırsa tetiklenir → grafik tesliminden sonra eski kayıtlarla `ping` denetimi.

### T15 — Replay/uyum test kapsamı (ORTA)
- Bulgular: SAV-03, REG-03, REG-02. Yer: `test/uyum/` (fikstür v11/19/82/90; güncel v91–v93 yok), `test/calistir.sh` 5c (sessiz atlama), `test/birim/arena_liste_esit.mjs:4,24-26`.
- Gerçek: v91–v93 ve kör tohum dallarına enjekte edilen hata hiçbir uyum testinde yakalanmadı; `arena_liste_esit` referans yoksa kendisiyle karşılaştırıyor. Tekrar: `savas/` RAPOR §3 (mutasyon `sed … battle.js; node test/uyum/replay_kayit.mjs oyun-son` → 0, geri al). Çözüm: v93 fikstürleri, kör tohum dalı fikstürü, referanssız testi KALDI say, 5c adımını görünür ATLANDI/KALDI yap.

### T16 — `quick.info` her çağrıda 5 tam savaş oynatıyor (DUSUK)
- SRI-02 · `shared/kesifops.js:73-89` · `seri/` `seri_cpu.mjs [pg]` · önbellek/sonucu sakla.

### T17 — Klan küçük kusurları (DUSUK)
- YTK-04..07 (kayıt freni, atılan üyede bayat `p.clan`/bonus, dağılan klan ittifak yuvası, dolu yardımcı yuvasında yanlış devir metni `js/ui-klan.js:189`), HSR-05/06 (BILGI). Tekrar: `klan_fren/` `node betik/bayat.mjs`, `node betik/yaris.mjs mem` (S8/S9c/S10); `hisar/` `yaris-hsr.mjs pg`.

### T18 — Koşulsuz yazımlar, depo anlam farkı, motor/yerel ayar bağımlılığı (DUSUK)
- OPUS-04 (`world.js:466-474`, `metaops.js:318`), EKO-03 (`ver:null` Memory≠PG), OPUS-09/SAV-06 (`sort(()=>rand()-0.5)`, yerel ayarsız `localeCompare`, `Math.exp/log`; **13.12: V8/JSC/SpiderMonkey'de 1.320 savaş birebir aynı** → yalnız ARM/Apple libm açık), IST-02 (CSP/HSTS yok, jeton localStorage), OPUS-03/EKO-04/IST-04 (başlıksız istekte oturum kilidi atlanıyor). Tekrar: ilgili alt raporlar; `ek_kapsam/` `node|jsc -m|gjs -m betik/det_motor.mjs`.

### T19 — REV04 ara durumuna bağlı test kırmızıları (ORTA, REV04: EVET)
- REG-01 (paket tazeliği, stil eşdeğerliği, `ses_denetim` NPC bina eşlemesi). bd6491ac'de `ses_denetim.mjs` (ESKI_NOKTA) ve `calistir.sh` (rev04_negatif) değişti → grafik tesliminden sonra `node tools/paket/paketle.mjs` + `bash test/calistir.sh tarayici` ile yeniden.

### T20 — Ses araçlarının yeniden üretilebilirliği (DUSUK)
- Bulgular: SES-03..07, SES-09 (önceki), **SES-11 (yeni, BILGI)**. `test/ses/yeniden_uret.sh`/`ses_manifest.py` `/home/claude/...` girdilerine bağlı; girdi yokken RC=1 (`ses_manifest.py:331`), ölçüm kısmı yeniden üretilebilir (90 dosya fark 0). `teslim_butunlugu.npc_neon` 4 NPC dosyasında karma farkı belgelenmemiş. Çözüm: girdi yollarını ortam değişkenine çevir, girdisiz kipte lisans aşamasını açık ATLANDI ile geç; teslim zip'lerini sha256 listesiyle arşivle; 4 NPC farkının hangi sürümün onaylı olduğunu yaz.

### T21 — Nöbet ortak oda küçükleri (DUSUK/BILGI)
- NBT-01 (kopuk/AFK üye tam pay + sandık; ürün kararı), NBT-03 (ortak odada `dd_oto` Otomatik'i açmıyor). Tekrar: `nobet/` `kopma.mjs mem|pg` (K1), `tarayici_kopma.mjs` vs `tarayici_kopma2.mjs`.


### T22 — Kristal Nöbeti: alınmamış sandık yeni katılımda kayboluyor; yeniden katılım sınırları (ORTA) — OPUS2 yeni
- Bulgular: **NBT-04 (ORTA)**, **NBT-05 (DUSUK)**. Kaynak SHA bd6491ac (ölçüm doğrudan bu ağaçta).
- Yer: `shared/nobet.js:300-311` (`nobet.join` önceki `p.nobet`'i koşulsuz ezer), `:328-339` (`nobet.claim` yalnız güncel kayıt), `:263` (`mySlot` 6 sa penceresi), `js/ui-nobet.js:38,43-45`.
- Beklenen: kazanılmış sandık yeni nöbete katılımda kaybolmamalı; arayüz kuralı ("her 20 dakikada bir") ile katılım olanağı tutarlı olmalı.
- Gerçek (mem+PG, 2 sunucu): S1 gerçekten kazanıldı; sandığını almadan S2'ye katılan A'nın mavi sandığı kayboldu (talepler S2'ye gidiyor); 6 sa 15 dk sonra arayüz eski sandığı gizleyip yeni kaydı sunuyor, bu yolu izleyen D'nin sandığı kayboldu (C yalnız API ile alabildi). Arayüz nöbet sonrası 6 sa 15 dk katılım sunmuyor, API 20 dk'da kabul ediyor; bırakılan kayıt aynı dilime "zaten kayıtlısın" ile geri alınamıyor. 12 paralel katılımda ücret tek (PASS); iadesizlik sözleşme gereği (`ui-nobet.js:64`).
- Tekrar: `opus2/` `node betik/nbt_ucret.mjs mem` / `DATABASE_URL=… node betik/nbt_ucret.mjs pg` (RC 0/0); kanıt `opus2/kanit/nbt_ucret_*.log`.
- Çözüm: `nobet.join`'de alınmamış kazanılmış sandığı önce ver/postala ya da `pending-chest` ile reddet; görünüm alınmamış sandığı süresiz göstersin; sonuç ekranında "Sıradaki nöbet" katılımı (ürün kararı); bırakılan kayıt için açık ret metni. Fable sonrası: U3/U4'te A ve D sandığını alabilmeli.
- Bağımsızlık: bu oturum nöbet kodunu yazmadı.


### T23 — Kanıt koşucusu güvenilirliği: sessiz SKIP, index-only kapı, kendini onaylayan manifest, holdout taahhüt geçersiz kılma (ORTA) — OPUS3 yeni
- Bulgular: **KSU-01 (ORTA)** sessiz SKIP (`calistir.sh:50,51,54,78`), **KSU-02 (ORTA)** = P8U-001/DS-20 kapıda eski süreç yalnız index paritesiyle kabul (`calistir.sh:99-101`), **KSU-03 (DUSUK)** kapı/yayın RC yutulması (`:100`), **KSU-04 (DUSUK)** duman JSON'u koşuya bağlı değil (`duman_kos.sh`), **KSU-05 (DUSUK, gizli)** eksik ama tutarlı `durum.json` yanlış PASS (`paket_taze.mjs`), **KSU-06 (ORTA)** `holdout_on_kontrol.py --taahhut` ile holdout kipinde `holdout_sayilir=true` (`:73,520,469-470`), **KSU-07 (DUSUK)** git yokken rapor yazılmadan çöküş (`:105-106`), **KSU-08 (DUSUK)** `test/pve` çağrı dizinine bağlı (`ortak.mjs:12-14`), KSU-09 (BILGI) `bekci.mjs` yanlış tanı etiketi.
- Kaynak SHA bd6491ac (blob listesi `opus3/RAPOR.md`); izole kopyada gerçek koşucu satırları + sentetik fikstür + pozitif kontroller; bütün betikler RC 0.
- Tekrar: `opus3/betik/s1_duman.sh`, `s2_rc_skip.sh`, `s2b_bekci.sh`, `s3_paket.mjs`, `s3b_kapsam.mjs`, `s4_p8u001.sh`, `s5_holdout.sh` (`<kopya_kök> <kanıt>`).
- Doğrulanan PASS'ler (yeniden açılmaz): duman taze kanıt temel sözleşmesi (geliştirici testi 34/34 + bağımsız N1/N2/N5), `bekci.mjs` RC aktarımı, `paket_taze` bayat/yanlış SHA/eksik/bozuk manifest, gerçek ağaçta paket kapsamı 241/241, holdout ön kontrolü 12/14 kapalı hüküm senaryosu.
- Çözüm (öneri, düzeltme emri değil): `skipped 0`/`todo 0` denetimi bütün `node --test` ve unittest adımlarına; kapıda süreç varsa reddet ya da tam yayın listesi bayt paritesi + duman JSON'una kapı/karma; koşu kimliği; paket girdi kapsamını import kapanışıyla denetle; holdout kipinde CLI taahhüdünü reddet ve `taahhut_kaynagi` alanı; `git()` OSError yakalama; `yukle()` dosya göreli.
- F07 kabul senaryoları: `opus3/RAPOR.md` §F07.
- Bağımsızlık: bu oturum koşucuları yazmadı.

### Çürütülen DeepSeek öncülleri (iş açılmaz) — OPUS2
- DS-12 ortak RNG: savaş ve ödül bağımsız kaynaklar; 35 savaşta ödül akışı ve ek çekilişler savaşı değiştirmedi (`opus2/kanit/ds12_rng.json`).
- DS-14 "100k iadesiz": sözleşme gereği; ücret paralelde tek.
- DS-22 FileStore + ikinci sekme: farklı kipler (`api.js:188`); T04 ve T05 ayrı kalır.
- DS-23 sezon çift sayımı: sezon bireysel; gerçek bağ klan gücünde (T10 senaryosu).

---
Kapsam dışı (bu listede yok): grafik, SSIM, görsel puan, ses dinleme/oynanış hissi, gerçek Yapıt ve B4 performansı (nihai ürün adayında).

### OPUS4 deltası (13.12) — yeni iş yok, yalnız alias ve kabul notu
- **T22:** NEON:ETK-02'nin yeniden giriş kısmı = NBT-05 (aynı kök). "100k iade" kısmı iş değildir; `ui-nobet.js:64` sözleşmesi (X06).
- **T23:** N2-TEST-01 (`referans.mjs` EKSIK varken RC=0) Opus tarafından teyit edildi. KSU-03 ile aynı "RC yutma" ailesinde; kabul ölçütü: negatif fikstürde RC≠0 (X04).
- **T02:** anvil.craft F01'de kaldırılırsa KRT-01'in o ölçümü düşer. Toz göçü N2-EKO-01 ile birlikte yapılmalı (X25).
- **T07 / T06 / GPT2-005/007 (ilk-N):** tek yardımcı düzeltme deseni, ayrı kabul (X19).
- **T02 / GPT2-006 / P8U-007 (işlem kimliği):** ortak "işlem kimliği + nesne sürümü" sözleşmesi önerisi (X20).
- **Kabul notu (tüm T'ler):** Opus yazımı kod/testteki Opus PASS'leri bağımsız kabul değildir (KATKI_MATRISI.csv). Düzeltme sonrası kabulü katkısız denetçi (GPT/Neon) verir.
