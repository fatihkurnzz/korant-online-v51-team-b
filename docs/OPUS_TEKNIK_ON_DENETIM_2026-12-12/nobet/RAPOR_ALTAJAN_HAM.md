# NBT — Kristal Nöbeti ORTAK ODA denetimi (coop.js / nobet.js / ui-nobet.js)

- Denetçi: Opus alt ajanı · Tarih: 2026-12-12/13 · İzole kopya: `/tmp/claude-0/s/123195740413/scratchpad/k2-nobet`
- Aday: `838032c7fb0c1309d8942c4b77d17b9a8b303c00` (Fable ara ürün `team-b/batu-devam`). Önceki aday `d80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a`.
  **İki SHA ilişkisi:** `oyun-son/shared`, `sunucu`, `test/sunucu` bayt bayt aynı (ORTAK2); ayrıca `git diff d80a31e1 838032c7 -- oyun-son/js/ui-nobet.js oyun-son/shared/coop.js oyun-son/shared/nobet.js` BOŞ ve izole kopyadaki `ui-nobet.js`/`coop.js` 838032c7'deki ile birebir (`git show 838032c7:… | diff`). Paketli istemcideki (`js/pk-oyun-ee4cfa9676.js`) `nbGo`/`nbLobbyOff`/`coop.leave` mantığı kaynakla aynı. → **Aşağıdaki bütün sonuçlar iki SHA için geçerlidir.**
- Oyun kodu değiştirilmedi. Yalnız `_opus_denetim/` altına yazıldı. Grafik/görsel hüküm yok (REV04).
- Ortam: Node 22, PostgreSQL 16 izole küme (`PGDIR=/tmp/pgk/nobet2 PGPORT=55441`), Playwright Chromium. **İki sunucu örneği** (`createServer`+`listen`) aynı depoya: `mem` = tek MemoryStore nesnesi; `pg` = iki ayrı `PgStore` havuzu tek veritabanına. Düzenek: önceki EKO `ortam.mjs` (kopyası `betik/ortam.mjs`, yalnız sabit port seçeneği eklendi).

## 1. Oda kurulumu — ÇALIŞTI (PASS, koşu)

Önceki engeller ("nöbet odası açılamadı" — KAYIT raporu; "nöbet zafer durumu kurulamadı" — ODUL/EKO) **çözüldü**. Kök neden okuma ile bulundu:
- `nobet.join` yalnız `slotOf(br, now).phase === 'reg'` iken açık (`nobet.js:302-303`): başlangıç her 20 dakikanın katı, kayıt başlangıçtan 5 dk önce. Önceki denemeler gerçek saatte pencere dışında çağrılmış → `closed`. Çözüm: sunucuya `opts.now` ile sahte saat (`saat.T = START − 60 sn`).
- Zafer: `stateOf` zaferi `doc.boss && quotasDone` ile verir (`nobet.js:206-207`). Sunucuda `bots:false` → partiler yalnız gerçek kayıtlılardan; tek partide pay = 54 dalga (55 − Lav Yürek; `base 5,4 + extra 48,6`). Her kazanılan oda 3 dalga yazar (`coop.js resultOf`) → **18 oda + 1 Lav Yürek odası** gerçekten oynanarak nöbet kazanılır (kayıt yamasıyla nöbet belgesi YAMALANMADI).

Yeniden kullanılabilir yol (`betik/nb.mjs`, duman koşusu `betik/kurulum.mjs`):
1. `ortam(tur)` → iki HTTP sunucu örneği, sahte saat `saat.T`.
2. Oyuncu: HTTP `/api/auth/register` + `/api/char char.create` (ırk `sancak`).
3. Ön koşul kayıt yaması: `botPlayer(seed, 55, 1, 'sancak')` → `lvl/xp/heroes/items/nextItem`; akçe 1e6; hesap yaşı 10 gün; `tut.end='skip'`. Sınıf seçimi tohumla (`seedFor`). Parti kuralı: aynı ırk, rahip sayısı kadar parti → ≤1 rahip = tek parti.
4. `saat.T = START − 60000` (START = `2026-12-13T12:20:00+03:00`, 20 dk katı) → her oyuncu HTTP `nobet.join` (100.000 akçe düştü: 1.000.000 → 900.000).
5. `saat.T = START + 1000` → her oyuncu HTTP `coop.join`; ilk çağrı lobiyi açar (`coop/<br>:<start>:<parti>:<seq>`, `coopidx/<br>:<start>:<parti>`); partinin bütün gerçek üyeleri gelince `maybeStart` odayı hemen `run` yapar (eksik üye varsa `startAt` = +8 sn sonra ilk yoklamada/süpürmede başlar, eksik üye yapay müttefik).
6. Oynatma (`oynat`): odayı depodan okuyup `replay` → `b.pending.ctl` sahibi HTTP `coop.act {id, i: acts.length, c: autoChoice()}`; kopuk sayılan oyuncunun sırasında saat `turnAt+1`'e alınır ve bağlı bir üye `coop.view` yoklar (sunucu zaman aşımı yapay hamlesini yazar).

Kanıt: `kanit/kurulum_mem.log` (4 oyuncu, 4/4 join, oda `run`, 13 insan hamlesi, kazanıldı, `pw {0:3}`, her oyuncu `coop.done` 227 akçe).
