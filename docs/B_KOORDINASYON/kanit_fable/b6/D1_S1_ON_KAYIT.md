# D-1 / S1 — Sv65 baskını kontrollü hayatta kalma baskısı: ÖN KAYIT (sonuç görülmeden, 07.12.2026)

Yetki: `BATU_SON_DEVIR_HAZIRLIK.md` §11.1 (S1 yetkili; S2/S3/S4/S5 RED), §4 "Sv65 D-1 — KARAR KAPALI, UYGULAMA/TEST AÇIK", §14
(Batu: D-1/S1; `shared/battle.js`, `meydan-denge.js`, `kitsecici.js`, `bots.js`, `tools/denge/**`, `test/denge/**` Opus'ta).
Bu belge ölçüm/ürün değişikliğinden ÖNCE yazıldı. Bu oturumda S1 adaylarının hiçbir ölçüm sonucu görülmedi. Önceden bilinen
(tarihsel) sonuçlar yalnız kaynakla anılır: resmî Sv65 +7/+5 = 1,10616 [1,10199; 1,11045], Sv30 1,15506, Sv50 1,15916
(Codex `koz-h1-duzeltme`, eski motor); Sv65 baskınında ölüm %0,12 (Opus `kanit_fable2/sv65/NEDENSEL_TESHIS.md`). Motor şimdi v93
olduğundan bunlar taban yerine geçmez; taban bu kayıttaki ölçümle yeniden alınır. Gizli holdout kullanılmaz/istenmez.

## 1. Mevcut davranış (koddan, `d91d79e`)
- Kurulum `oyun-son/shared/modes.js` `baskin.build`: tek dalga `[mobUnit('karaduman', p.lvl)]`, `turnCap: BASKIN.turns = 60`,
  `opts: { kz: 1 }` (katkı kaydı). **`enrageTurn` verilmez (0)** → öfke yok. Açılış Sv15, günlük hak `BASKIN.tries = 3`.
- Boss `zones.js MOBS.karaduman`: `k = {hp 420, atk 1,3, def 1,25}`, hız 100, kritik %12, zayıflık buz, yetenekler
  `x_hit (1,0×)`, `x_fire (1,3× ateş + yanık, cd3)`, `x_firestorm (0,75× + yanık, cd5)`, `x_smash (1,7×, cd3)`,
  `x_roar (0,5× + Atak Kırığı, cd5)`; evreler canın %66 ve %33'ünde (kalıcı `atkUp`, kötü etkileri siler, bekleme sürelerini sıfırlar).
  `BOSS_BUFF {hp 1,25, atk 1,2, def 1,1}`; tek kahraman ölçeği `solo.js SOLO.event = {hp 0,3, atk 0,55}` (Oba Avı ile ortak);
  kahramana `eventPath`/`baskinPath` uzmanlık payları.
- Sonuç: kazanma/kaybetme yok (`out.win = true`); 60 tur dolunca ya da kahraman ölünce biter. Ölüm ek ceza vermez, yalnız hasar
  süresini kısaltır. Köz payı `katki.js kozPay`: `taban 1960/1024 + 441944/1024·(1−e^{−(sc−0,03)/30})` (değişmez), sc = D/bHp +
  tavanlı destek (H/A/M/C). Pasif DEF/CAN önlemesi M'ye girmez. Geçerlilik: ≥5 hamle, etkinlik ≥0,6, D>0, sc ≥0,03.
- Motor öfke yolu (`battle.js`, v1'den beri, Opus dosyası — DEĞİŞTİRİLMEZ): `startTurn` içinde `u.boss && enrageTurn &&
  turns > enrageTurn` ise boss'un her kendi turunda `enrage++`; boss hasarı `× (1 + 0,5·enrage)`. `turns` iki tarafın toplam tur
  sayacıdır (tavan 60). Savaş kaydı `enrageTurn`'ü saklar (`setupOf`) → eski kayıtların tekrarı değişmez.

## 2. S1 tanımı ve seçilen mekanizma
§11.1: "Sv65 baskınında gerçek savunma/şifa kararlarına değer kazandıran kontrollü baskı (örn. kademeli öfke veya önlenebilir dönemsel
ağır vuruş)". Yasak: zayıf/yeni oyuncuyu tek vuruşla öldürme, ek kayıp/ceza, Sv65'e özel ödül katsayısı, sonuca göre fikstür, ödeme
eğrisi taraması, H1/eşik/ödül gevşetme.

**Aday mekanizma: kademeli öfke**, mevcut motor yolu ile. Tek ürün değişikliği (Opus dosyası dışında):
`baskin.js BASKIN.enrageTurn = E` ve `modes.js baskin.build` dönüşüne `enrageTurn: BASKIN.enrageTurn`. Bütün seviyelerde aynı
(Sv65'e özel değildir; baskın tek bir içeriktir). Motor, kit, ödeme, fikstür, H1 tanımı, eşikler değişmez.
"Önlenebilir dönemsel ağır vuruş" ya da öfke eğimi/tavanı motor/YZ değişikliği gerektirir (`battle.js`, Opus) → bu oturumda
uygulanmaz; gerekirse `OPUS_ARAYUZ_ISTEKLERI.md`'ye kesin parametreli istek.

**Aday merdiveni (sabit, sonuçtan önce):** E ∈ {50, 44, 38} (toplam tur sayacı; tavan 60). **Seçim kuralı:** üçü aynı tarama
setinde ölçülür; tarama ölçütlerinin TAMAMINI geçenler arasında **en az baskı** (en büyük E) seçilir. Hiçbiri geçmezse S1/öfke
**FAIL**: ürün değişikliği uygulanmaz (varsayılan 0 bırakılır ya da geri alınır), sonuç ve Opus isteği yazılır. Seçilen aday yeni
tohumlarla doğrulama setinde yeniden ölçülür; doğrulama kalırsa FAIL (sonuç gördükten sonra başka aday denenmez).

## 3. Hedef ölçütler (değişmez eşikler)
| # | Ölçüt | Eşik | Ölçüm |
|---|---|---|---|
| K1 | Nadir +7 / Nadir +5 Köz payı oranı Sv30, Sv50, Sv65 (eşit yasal bütçe planı `PLANS_R33.json` rare7; rare5 = aynı plan +5'e kırpılmış) | her seviyede %95 GA (eşlenmiş bootstrap, 4000) **tamamı [1,15; 1,30]** | `test/pve/koz_olc.mjs` + `b2_koz_ozet.gear` |
| K2 | Uzmanlık oranı (eşit yasal bütçe; en yüksek/en düşük uzmanlık ortalama ödemesi) | ≤ 1,50 (genel ve her seviye/katman) | `test/pve/b2_h1_equal.mjs` (H1_EQUAL_N=8) + `b2_h1_gates.exact_role_budget`; ayrıca gear dosyasında rol oranı |
| K3 | H1 Kapı 1: kişisel birikim, 16 blok × 64 yörünge, günlük hak 3 | blok GA (t, 15 sd) **tamamı [0,285; 0,315]** | İŞ 1 açık provasının (N=64) ekonomi anlık görüntüleri üzerinde baskın yeniden koşulur (ekonomi baskına girmez → anlık görüntüler S1'den bağımsız). Tarama N=8 (tohum ön ek özelliği: ilk 8 savaş N=64 koşusuyla aynı tohum), doğrulama N=64 |
| K4a | Baskı gerçek mi (S1 tanımı) | Sv65 rare5 ölüm oranı ≥ taban + 5 puan | K1 koşusundan (`deaths`) |
| K4b | Karşılanabilir | rare7 hayatta kalma ≥ %50 her seviyede | K1 koşusundan |
| K4c | Tek vuruş yasağı | tam candan tek boss vuruşuyla ölüm = 0; en büyük tek boss vuruşu < kahraman azami canı (tüm ölçülen savaşlar, zayıf oyuncular dahil) | olay akışından (`tools/kabul/d1/s1_olc.mjs`) |
| K4d | Zayıf/yeni oyuncu (botPlayer kalite 0,3; Sv15/30/50/65) ek kayıp yok | öfke başlamadan (tur ≤ E) ölüm oranı ≤ taban + 1 puan; geçerli katılım (`ok`) oranı ≥ taban − 2 puan | `s1_olc.mjs` zayıf kipi |
| K5 | Regresyon | `test/uyum/replay_kayit` 1024/1024; ilgili birim testleri (katki, ls93_olay, cekilme_yenilgi, posta_sil vb.) ve `node --test test/pve/*.test.mjs` geçer; baskın dışı modların kurulumu değişmez (statik fark) | |

Bilgi amaçlı (kapı değil): uzmanlık başına Sv65 +7/+5 oranı ve savunma bütçesi payı yüksek uzmanlıkların (agu/bozan/otaci/yaran)
tabana göre değişimi; ortalama tur, ölüm turu, H/A/M payları.
Bu oturumda ölçülemeyenler (açık kalır, PASS sayılmaz): XP/65/180/365 defter ve baraj (uzun defter koşusu), gerçek PostgreSQL tam
regresyon, PvE/boss/grup tam regresyonu, H1'in bağımsız kabulü (muhafız yok → BLOCKED), R28/R29 (Opus) etkileşimi.

## 4. Ölçüm planı ve açık geliştirici tohumları (300M–899M; depo taramasında 560M–575M kullanılmamış)
1. **Taban (E=0, ürün değişmeden):** tarama gear `OFF=561000001`, N=64/hücre (3 seviye × 3 eşya × 8 uzmanlık = 4.608 savaş),
   bootstrap `561000002`; zayıf kip `OFF=563000001`, Sv15/30/50/65 × 8 uzmanlık × 32; eşit bütçe (sabit araç tohumları
   `465000+k`, `1853000001+k`, `1855000001`); H1 = İŞ 1 provası (N=64) ve onun N=8 ön eki.
2. **Tarama (E=50/44/38):** aynı tohumlarla aynı ölçümler; H1 N=8.
3. **Doğrulama (yalnız seçilen aday ve taban):** gear `OFF=571000001`, N=256/hücre (18.432 savaş; resmî ölçüm boyutu),
   bootstrap `571000002`; zayıf kip `OFF=573000001`; H1 N=64 (kaynak izin verirse; vermezse N=8 sonucu "doğrulanmadı" diye yazılır).
4. Ürün değişikliği önce varsayılan `enrageTurn = 0` ile eklenir; taban çıktısının değişikliksiz ağaçla **bayt eşit** olduğu doğrulanır;
   adaylar ölçüm aracında `BASKIN.enrageTurn` çalışma anı ataması ile koşulur. Seçilen değer ancak doğrulama geçerse kaynağa yazılır.
Bu tohumlar bu belgeyle açık/yanmış sayılır; holdout olarak kullanılamaz.

## 5. R28/R29 bağımlılığı
Ölçümler mevcut ürün motoru v93 ve ürün kit sürümüyle (`kitsecici.js KIT_URUN`) yapılır. Opus'un R28/R29 / Ö2 / D-2 teslimi motoru
(battle.js) ya da kahraman kurulumunu değiştirirse K1–K4 birleşik adayda yeniden ölçülmelidir; bu oturumun sonucu nihai değildir.
