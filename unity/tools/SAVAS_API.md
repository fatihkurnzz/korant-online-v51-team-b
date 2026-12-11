# Savaş motoru API'si (oyun-son/shared/battle.js) — Unity/Jint için kısa başvuru

Motor sürümü `ENGINE_V = 93`. Belirlenimci: aynı `setup` + aynı seçim dizisi (+ aynı `nz` dizisi) = bit bit aynı olaylar.
Örnek veri: `unity/KorantKesit/Assets/StreamingAssets/kesit/{kurulum,kurulum_meta,ornek_kayit}.json` (üretici: `node unity/tools/kesit_kurulum.mjs`).

## 1. Yükleme: içe aktarma kapanışı ve global bağımlılıklar

`battle.js` → `rng.js`, `skills.js`, `content.js`, `items.js`, `rules.js`, `mana.js`, `paths.js`, `meydan-denge.js`;
`items.js` → `clan.js`, `items-var.js` (+ content, rng); `skills.js` → content, items, paths; `clan.js` → content.
**Toplam 11 dosya** (hepsi `oyun-son/shared/`): battle, rng, skills, content, items, rules, mana, paths, meydan-denge, clan, items-var.
Hepsi ES modülü (`import/export`), dinamik `import()` yok, paket (bare) içe aktarma yok.

Kullanılan yerleşikler (Jint'te bulunmalı):
- `Math.imul` (rng.js mulberry32, rekey), `Math.floor/round/min/max/abs`, `Math.log` (yalnız v≥91 birim imzası gx/gq; sonuca yalnız tekli PvP'de girer), `Math.exp` (meydan-denge.js; yalnız tekli PvP).
- ES2022–23: `Object.hasOwn`, `Array.prototype.at`, `Array.prototype.findLast` (content.js, clan.js), `||=` (clan.js), `?.`, `??`, spread, sınıflar, `Object.fromEntries`, `flatMap`, `Map`, `Set`, `Object.freeze/create/assign`.
- `Date.UTC` (content.js modül yüklenirken), `toLocaleString('tr-TR')` (items.js `oneIn`, motor çağırmaz).
- **Yok:** `crypto`, `performance`, `structuredClone`, `Math.random`, `Date.now`, `window/process/globalThis`, zamanlayıcı. Tüm rastgelelik `rng(seed)` (mulberry32, 32 bit tamsayı).
- `Array.prototype.sort` **kararlı** olmalı (ES2019); YZ eşit puanlı birimleri sıralıyor (ör. can oranı eşit).

## 2. Kurucu: `new Battle(setup)`

| alan | anlam |
|---|---|
| `party` | A tarafı birim şablonları (kahramanlar). Sırayla id 1..n alır. |
| `waves` | `[[şablon…], …]` B tarafı dalgaları. Dalga 0 kurucuda doğar; dalga bitince sonraki doğar, id'ler devam eder. |
| `seed` | 32 bit tohum. |
| `v` | motor sürümü; **ENGINE_V (93) ver**, verilmezse 1 (eski kurallar). |
| `lead` | `true`: PvE açılışı, her kahraman düşmandan önce bir kez oynar. |
| `turnCap` | tur sınırı (v≥11 aşılırsa B kazanır; `drawOnCap` ise 'D'). |
| `enrageTurn` | >0 ise boss bu turdan sonra her turunda öfke (+%50 hasar) biriktirir. |
| `restoreOnWave`, `bannerRounds`, `bdw`, `drawOnCap`, `race`, `kz`, `damp` | PvP/özel kipler; PvE'de `false/null`/yok. |

Şablon alanları (motorun okudukları): `name, cls|mob, lvl, maxHp, atk, mag, def, spd, crit, critDmg, skills:[id…]` (ilki temel saldırı), `maxMp, mpr` (tur başı mana), `mpc:{id:bedel}`, `wt` (silah sınıfı), `res, pen, weak, ccRes, mods, boss, phases, focus, pot:{hp,mp}` (iksir hakkı), `ai:true` (müttefiği YZ oynar, pending olmaz). Kurulum düz JSON'dur.

## 3. `advance(choice?, nz?)` ve dönüş değeri

```
advance() → { events: [...], pending: <birim id> | null, over: null | 'A' | 'B' | 'D' }
```
- İlk çağrı **seçimsiz**: ilk dalga olayı + ilk oyuncu sırasına kadar her şey.
- Sonra `pending` doluyken `advance(choice)`. Bir sonraki oyuncu kararına ya da savaş sonuna kadar YZ hamleleri dahil ilerler; `events` yalnız bu çağrının olaylarıdır (her çağrıda yeni dizi).
- `over` doluysa savaş bitti; `summary()` → `{ winner, turns, wave, deaths, kills:[{mob,rank,lvl}], hpFrac, bossDamage, pots?:{hp,mp} }`.
- `nz` (isteğe bağlı, v≥91): sunucunun hamle başı nonce'u (kör tohum). Çevrimdışı/kesitte verme.
- Geçersiz seçim `BattleError` fırlatır (`e.code`): `bad-choice, skill-not-equipped, skill-on-cooldown, no-mana, no-target, bad-target, no-potion, potion-cooldown, bad-nonce`. Durum değişmez; tekrar dene.

## 4. `pending` ve seçim biçimi

`r.pending` = hamlesi beklenen A birimi **id**'si (`battle.pending` ise birim nesnesi). Hep `side==='A'` ve `!ai`.

Seçim: **`[yetenekId, hedefId]`**
- `hedef: 'enemy' | 'ally' | 'dead'` → hedefId, `battle.targetsFor(u, id)` listesinden biri.
- `enemies | allies | self | random` → hedefId `0` (`targetsFor` `[0]` döner; ikinci eleman atlanabilir).
- İksir: `['@hp', 0]` / `['@mp', 0]` — **serbest hamle**: tur bitmez, aynı birim yine `pending`. Koşul `battle.canDrink(u, 'hp'|'mp')` (hak `potHp/potMp`, bekleme `cdHp/cdMp`=POT.cd 3 kendi turu, savaş başı en çok 2). Tam canda içmek de geçerli (amt 0).

Yasal liste yardımcıları (web istemcisi `js/combat.js askPlayer` bunları kullanır):
- `battle.usable(u)` → bekleme 0, mana yeten ve hedefi olan yetenek id'leri.
- `battle.targetsFor(u, id)` → yasal hedef id'leri (kışkırtma/taunt ve `pve` kısıtı dahil) ya da `[0]`.
- `battle.costOf(u, id)` mana bedeli; `u.skills[i].cd` kalan bekleme; `SKILLS[id].target/cd/name` (skills.js).
- `battle.autoChoice()` → oto mod seçimi (iksir dahil; `autoRand` ayrı akış, ana zarı tüketmez).
Yardımcılar: `autoPlay(setup)` → `{summary, actions}`; `replay(setup, actions, sink?, nz?)` → `{ok, summary}|{ok:false, reason}`.

## 5. Olaylar (`events[]`, `t` alanına göre)

| `t` | alanlar | anlam |
|---|---|---|
| `wave` | `n, of, ids[], restore` | dalga n doğdu (ids yeni B birimleri) |
| `turn` | `u, ticks[], mp?, enrage?, skip?` | u'nun turu başladı. `ticks`: `{s:'burn'|'poison'|'bleed', amt, killed, hp}` ya da `{s:'regen', amt, hp}`. `mp` tur başı yenilenmiş mana. `skip`: sersemletici etki adı → bu tur hamle yok |
| `skill` | `u, skill, target, fx[], mp?` | u yeteneği kullandı (target id ya da 0); `mp` bedel sonrası mana |
| `pet` | `u, pet, name, tag, kind, fx[]` | Ahır yoldaşı hamlesi (fx skill ile aynı biçim) |
| `pot` | `u, k:'hp'|'mp', amt, hp, mp?, left` | iksir içildi |
| `lastStand` | `u, overkill` | son karşılık (yalnız tekli PvP) |
| `bdw` / `bannerPoint` | … | Anıt / Sancak kipleri (PvE'de yok) |
| `end` | `winner` | savaş bitti |

`fx[]` öğeleri (`k`):
- `dmg {u, amt, abs, crit, killed, hp, weak, cut?, combo?, mit?, el?, efx?}` — vuruş. `amt` kalkandan önceki hasar, `abs` kalkanın emdiği, `hp` hedefin yeni canı, `killed` ölüm, `weak` zayıflık çarpanı, `efx` silah efekti ek vuruşu.
- `guard {u, for, amt, abs, killed, hp}` — himaye eden u, `for` adına hasar aldı.
- `heal {u, amt, hp}` — şifa / can çalma. `revive {u, hp}` — diriltme.
- `st {u, s, t, v?, by?}` — durum eklendi/yenilendi (s: content.js STATUS anahtarı, t: tur). `resist {u, s}` — tutmadı. `ward {u, s}` — Sakınma savuşturdu.
- `strip {u, s[]}` — güçlendirmeler söküldü. `cleanse {u}` — zararlılar temizlendi. `det {u, s[], amt, killed, hp}` — süren hasar patlatıldı. `mpBurn {u, n}`. `tm {u, v}` — sıra çubuğu itildi. `phase {u, text}` — boss evresi. `pet {u, s, v, t}`.

Notlar: **Iska (miss) yok** (yalnız durumlar için `resist`). Ayrı ölüm olayı yok: `killed:true` (dmg/det/guard/ticks). Süresi dolan durumlar için olay yok → her `advance` sonrası `u.st`'yi önceki ile karşılaştır.

## 6. Birim durumu: `battle.units[]` (ya da `battle.get(id)`)

`id, side ('A'|'B'|'N'), slot, wave, name, cls | mob, rank, boss, lvl, hp, maxHp, mp, maxMp, alive, st:[{s, t, v, fresh, by?}], skills:[{id, cd}], tm` (sıra çubuğu, 1000'de oynar), `potHp, potMp, cdHp, cdMp`, `specPath`, `wt`, `wm` (silah görünüşü), `enrage, phase`.
Durum adları/iyi-kötü/cc: `STATUS` (content.js) — kurulum_meta.json `durumlar` içinde kopyası var. Görünen Türkçe yetenek adları istemcide `js/adlar-tr.js SKILL_TR` ile gelir (motor adları İngilizce olabilir); meta dosyasında hazır.
