# Batu → Opus arayüz istekleri (R28/R29 sahiplik alanı: `shared/battle.js`, `meydan-denge.js`, `kitsecici.js`, `bots.js`, `tools/denge/**`, `test/denge/**`)

Dayanak `BATU_SON_DEVIR_HAZIRLIK.md` §14 L181: Batu bu dosyalara yazmaz; gerekirse gerekçeli istek kaydeder. Her istek kimlik, durum,
kesin dosya/satır ve kabul ölçütü taşır. Opus kabul/ret/erteleme kararını teslim notunda bildirir.

## OA-1 · D-1/S1 — motor değişikliği İSTENMİYOR; baskın/Köz yolunu etkileyen değişikliklerin bildirimi (07.12.2026)
- Durum: **AÇIK (bildirim/koordinasyon isteği)**. Ürün kaynağında S1 değişikliği yapılmadı.
- Gerekçe: S1 adayı (kademeli öfke) mevcut motor yoluyla (`battle.js` `startTurn` öfke artışı ve hasar formülündeki
  `if (u.enrage) dmg *= 1 + 0.5 * u.enrage;`, `setupOf` → `enrageTurn`) **yalnız veri/kurulum düzeyinde** (`modes.js baskin.build`)
  uygulanabildiği için Opus dosyasına ihtiyaç yoktu. Önceden kayıtlı E ∈ {50, 44, 38} taramasında Sv65 +7/+5 GA alt sınırı ≤ 1,108
  kaldı (eşik 1,15) → `D1_S1_SONUC.md` FAIL. Ön kayıt dışı keşif (scratch kopyada `battle.js` öfke eğimi/tavanı parametreli ve
  veri düzeyinde dönemsel ağır vuruş) de Sv65 GA alt sınırını en çok ≈1,126'ya çıkarabildi; bu düzeyde ölüm oranları %40–100 ve
  ödeme düşüşü (H1'e etkisi) büyüktü. Bu nedenle parametreli öfke (enrageStep/enrageCap) için **uygulama** isteği yapılmıyor:
  ölçülen etki kapıyı kapatmaya yetmiyor. Kesin tanımı ileride kullanılmak üzere OA-2'de kayıtlıdır (uygulama onayı yok).
- İstek (bildirim): R28/R29 / Ö1 / Ö2 / D-2 tesliminde aşağıdakilerden biri değişirse teslim notunda açıkça yazılması; Batu H1 (N=64
  açık prova) ve D-1/S1 ölçümlerini birleşik adayda yeniler:
  1. `battle.js` hasar formülü, öfke yolu (`enrage`), evre (`phases`) işleyişi, mob YZ yetenek seçimi (uzun bekleme süreli saldırı
     önceliği), `kz` karşı-olgusal önleme hesabı ya da `ENGINE_V`/sürüm kapıları (baskın savaşlarının sonucu değişir);
  2. `bots.js`/`kitsecici.js` değişikliğinin `test/pve/ortak.mjs botOf/oyuncu` üzerinden H1/S1 fikstür oyuncusunun yetenek/kit
     kurulumunu değiştirmesi (ürün kit sürümü `KIT_URUN`);
  3. `test/denge/TOHUM_KAYDI.json` ve `test/denge/kabul.py` (H1 koşucusunun etkin girdisi ve koşucu kimliğindedir: değişirse H1
     aday manifesti yeniden üretilir).
- Kabul ölçütü: teslim notunda (1)–(3) için "değişti/değişmedi" satırı ve değiştiyse SHA'lı fark. Ek motor işi beklenmiyor.
- Not: S2–S5 kullanıcı kararıyla RED; Sv65 kapısının kapanması için yeni ürün/ölçüm kararı gerekirse bu Batu → kullanıcı kaydıdır,
  Opus'tan istenmez.

## OA-2 · D-1/S1 mekanik çözüm — parametreli baskın öfkesi kancası (07.12.2026)
- Durum: **KAYITLI, UYGULAMA İÇİN HENÜZ ONAYLI DEĞİL (Batu'nun yeni ön kayıtlı mekanik tasarımına bağlı)**. Yönetim notu
  (07.12.2026): GPT+Neon teslimine göre 2.400 savaşlık statik saldırı çarpanı teşhisi BAŞARISIZ; statik çarpan taraması
  tekrarlanmayacak; S1 kontrollü **mekanik** çözüm olarak açık; ortak motor gerekiyorsa SHA'lı istek. Bu kayıt, Batu'nun
  incelediği mekanizmalar içinde motor değişikliği gerektiren TEK yolu tam tanımlar. Ancak ölçülen etkisi **tek başına Sv65 kapısını
  kapatmıyor** (aşağıda). Opus bunu kendiliğinden uygulamamalı. Batu, birleşik bir mekanik tasarımı yeni ön kayıtla seçerse
  durumu "UYGULA" yapar ve kesin parametreleri yazar.
- Taban: dal `team-b/batu-devam` @ `9da483830539864f608bb28aa07594624f314020` (ürün kaynağı `d91d79e` ile aynı);
  `oyun-son/shared/battle.js` SHA-256 `fd4b680d8d159e4f96b6f23c650fe2009565b1244e72c6527ebca65bbc4b43e9` (git blob `25148ed3`),
  `ENGINE_V = 93`.
- Dosya/satır:
  - `battle.js` L105 kurucu: yeni isteğe bağlı alanlar `enrageStep` (varsayılan 0,5) ve `enrageCap` (varsayılan ∞).
  - L356: öfke artışı değişmez.
  - L1187: `if (u.enrage) dmg *= 1 + 0.5 * u.enrage;` → `1 + this.enrageStep * Math.min(u.enrage, this.enrageCap)`.
  - `modes.js` L684/L687 (`battle` kaydı ve `setupOf`): Batu tarafı. Alanlar yalnız `b.opts` içinde açıkça verilirse kayda geçer,
    böylece eski kayıtlar etkilenmez.
- Gerekçe: mevcut öfke eğimi (0,5/tur) sabit. Ön kayıtlı E ∈ {50,44,38} taraması (`D1_S1_SONUC.md`) ya Sv65 baskısını
  yetersiz bıraktı (E=50: Nadir+5 ölüm %7) ya da Sv30/50 Nadir+7 ölümünü ve tek vuruşu kabul dışına itti (E=38). Bu bir statik
  saldırı çarpanı değil, zamanla artan, tavanlı ve kontrollü bir baskıdır.
- Beklenen davranış:
  - (1) Alan verilmezse bayt-eşit v93 davranışı (bütün mevcut kayıtlar, `test/uyum/replay_kayit` 1.024/1.024).
  - (2) Verilirse boss hasarı `1 + step·min(enrage, cap)` olur.
  - (3) Sunucu tekrarı `setupOf` üzerinden aynı değerleri kullanır.
  - (4) Sürüm kapısı Opus'un kararıdır (v94 ya da alan-varlığı kapısı). Değişiklik replay uyumunu bozmamalı.
- Ölçülen etki (ön kayıt DIŞI keşif, `D1_S1_SONUC.md` §4, ham veriler `d1_s1/kesif/`, scratch farkı `scratch_fark.diff`).
  Sv65 +7/+5 ve %95 GA:
  - en iyi durum E=2, step 0,2, cap 10: 1,139 [1,126; 1,152]. Bu durumda Sv65 Nadir+7 ölüm oranı %41, Sv30 Std+4 ölüm oranı %100.
  - E=20, step 0,1: 1,129 [1,117; 1,140].
  - Hiçbir değer alt sınırı 1,15'e taşımadı. Veri düzeyinde dönemsel ağır vuruş (motor gerektirmez) da en çok 1,127.
  - Sonuç: bu kanca tek başına yeterli değil. Yararı ancak başka bir mekanikle birleşik, yeni ön kayıtlı bir tasarımda olabilir.
- Hedefli test (Opus tarafında; ad önerisi `test/birim/battle_ofke_param.mjs`):
  - (a) alansız kurulum: v93 ile aynı özet ve olay akışı (sabit tohumlu 3 baskın + `replay_kayit` tam koşusu);
  - (b) `enrageStep=0.2, enrageCap=10`: kontrollü 1v1 boss vuruşunda hasar = taban × (1+0,2·min(k,10)), k = 1, 5, 10, 15;
  - (c) `setupOf` → `replay` aynı sonucu verir;
  - (d) geçersiz değerler (negatif, NaN) reddedilir ya da varsayılana düşer, davranış belgelenir.
- Batu tarafı (Opus teslimi sonrası):
  - `modes.js baskin.build` ile parametrelerin bağlanması (yalnız yeni ön kayıt seçerse);
  - S1 tarama/doğrulama araçları (`tools/kabul/d1/`);
  - H1 K3 yeniden ölçümü.

### OA-2 eki (07.12.2026, S1 ikinci deneme) — durum DEĞİŞMEDİ: UYGULAMA İSTENMİYOR
- `D1_S1_ON_KAYIT_2.md` / `D1_S1_SONUC_2.md`: iki ön kayıtlı aday denendi. C2 "Aşınan Can" motor gerektiriyordu (`battle.js hurt`,
  `t.hp -= taken` sonrası: boss → kahraman net can hasarının %25'i kadar azami can kalıcı düşer, taban başlangıcın %50'si; scratch farkı
  `b2_tur2/s1/scratch_fark_tur2.diff`). Tarama sonucu FAIL (Sv65 +7/+5 1,0996 [1,0910; 1,1078]; K2 1,524; K4a %0,4) → **Opus'tan
  uygulama istenmiyor.** C1 "Kül Yarası" veri düzeyindeydi (mevcut `rot` durumu; Opus dosyası gerekmez) ve o da FAIL.
- OA-1 bildirim isteği aynen geçerli. Opus tarafında S1 için bekleyen iş yok.
