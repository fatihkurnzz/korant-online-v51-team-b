# Savaş HUD verisi: alan → kaynak → biçim

Bu belge web savaş arayüzünün (3B sahnenin üstündeki 2B HUD) gösterdiği her veriyi ve o verinin motordan (`oyun-son/shared/battle.js`) nasıl türetildiğini listeler. C# HUD'u motor verisine bağlanırken bu tablo esas alınır. Motor API'si ve olay alanları için ayrıntı: `unity/tools/SAVAS_API.md`. Görünüş değerleri: `unity/tools/savas_jetonlari.json` (`SAVAS_JETONLARI.md`). Yerleşim: `unity/kabul/savas/savas_duzeni.json`.

Kaynak: `oyun-son/js/combat.js` (satır numaraları bu daldaki dosyaya göre), `oyun-son/js/ui-battle.js`, `oyun-son/js/engine3d.js`.

**Doğrulama:** Bu tablo kod okunarak çıkarıldı. Alanların ekranda göründüğü, gerçek yerel savaşın görüntüleriyle (`unity/kabul/savas/web/`) karşılaştırıldı. C# tarafında henüz hiçbir bağlantı denenmedi.

## 1. Temel kural: "gösterilen" değerler motorun değil, oynatılan olayların değeridir

- `battle.advance(choice)` bir adımın bütün olaylarını **hemen** hesaplar. Döndüğü anda `battle.units[]` içindeki `hp`, `mp`, `st` ve `skills[].cd` adım sonu değerleridir.
- Web HUD'u bu son değerleri doğrudan göstermez. Her birim için ayrı **gösterilen** değerler tutar ve olaylar oynatılırken, vuruş anında günceller:
  - `a.shown` (gösterilen can): `dmg/heal/det/guard/revive` fx satırının `hp` alanı; `turn.ticks[].hp`; `pot.hp`; `killed` olursa `0`. Kaynak: `combat.js:655-703, 890-930`.
  - `a.shownMp` (gösterilen mana): `turn.mp`, `skill.mp`, `pot.mp` (`combat.js:893, 910, 925`).
  - Her `play(events)` sonunda bütün canlı birimlerde `a.shown = u.hp` ve durum simgeleri yeniden çizilir (`combat.js:931`). Böylece oynatma sırasında kaçan bir değer adım sonunda düzelir.
- Can çubuklarında tween yok. Değer vuruş karesinde sıçrar; yumuşaklık yalnız CSS `transition` ile gelir (bkz. jetonlar, `transition-*`).
- **Unity:** Olay oynatıcı, `shownHp`/`shownMp` değerlerini olay alanlarından yazar. HUD yalnız bunları okur. `battle.units` yalnız adım sonu düzeltmesi ve durum listesi için kullanılır.

## 2. Birim kimliği ve sahne eşlemesi

| HUD | Kaynak | Not |
|---|---|---|
| birim → aktör | `u.id` (motor). `actors: Map<id, aktör>` (`combat.js:345`) | Dalga birimleri `wave.ids[]` ile doğar (`combat.js:869-888`). |
| oyuncunun kahramanı (`hero`) | `battle.units.find(x => x.side==='A' && !x.ai && (!coop \|\| String(x.ctl)===coop.me))` (`combat.js:510`) | Oyuncu kartı, beceri çubuğu ve iksirler bu birime bağlı. |
| sıradaki birim (`ui.active`) | `turn.u` olayı; adım sonunda `r.pending` (`combat.js:891, 944`) | Baş üstünde `.active`, sıra şeridinde `.now`, parti rayında `.now`. |
| oyuncu sırası | `battle.pending === hero` ve `askPlayer` açık (`combat.js:611-652`) | Beceri çubuğu yalnız bu durumda etkin. |

## 3. Oyuncu kartı (`#ystat`, sol üst) — `combat.js:512-524`

| Alan | Kaynak | Biçim |
|---|---|---|
| portre | `portraitOf(hero)` → `yuzOf`: `charLookFor(u)` + `karakter-png.js yuzUrl(race, gender, face)`; yoksa `heroImg(cls,…)` (`combat.js:478-480`) | `img.pt.hero.yuz2b` |
| seviye rozeti | `hero.lvl` | `i.ylv` sayı |
| ad satırı | `"Sv." + hero.lvl` + `hero.name` | `<em class="ysv">Sv.3</em> Ardanver`. Büyük harf CSS ile (`text-transform`). |
| can çubuğu | `100 * shownHp / hero.maxHp` % | `s` (iz) ve `i` (dolu) aynı genişlik; `.low` sınıfı can < %30 |
| can yazısı | `sayiB(shownHp) + " / " + sayiB(hero.maxHp)` | `sayiB`: `toLocaleString('tr-TR')` → binlik nokta (EN: virgül) (`combat.js:197`) |
| mana çubuğu/yazısı | `shownMp / hero.maxMp`, aynı biçim | Yalnız `hero.maxMp > 0` ise var. |

Değer yalnız `can:mana` anahtarı değişince yeniden yazılır (`SB.k`).

## 4. Hedef çerçevesi (`#btgt`, sağ üst) — `combat.js:555-567`

Seçim sırası (her 6 karede bir, `syncSide`):
1. Ekranda canlı bir boss varsa boss.
2. Yoksa sırası gelen düşman (`ui.active`).
3. Yoksa son gösterilen hedef (`tgtId`).
4. Yoksa ilk canlı düşman.
5. Dalga arasında son hedef can 0 ile kalır.

"Canlı" = `side B|N`, aktör `gone` değil, `shown > 0`.

| Alan | Kaynak | Biçim |
|---|---|---|
| ad | `u.name` | `.bt-info > b` |
| can çubuğu | `shown / u.maxHp` % | `s` + `i` |
| can yazısı | `sayiB(round(shown)) + " / " + sayiB(u.maxHp)` | `em` |
| alt satır | `"Sv. " + u.lvl` + (boss ise `" · Boss"`) | `small` |
| portre | `portraitOf(u)`: yaratıkta `b2dPortre(u)` (2B poz paketinden) ya da `mobImg(u.mob)` | `.bt-port > img` |
| boss görünümü | `u.boss` → kökte `class="boss"` | |

Birincil "Saldır" düğmesi düşman hedefinde bu çerçevedeki birimi kullanır (`combat.js:631-637`).

## 5. Dalga göstergesi ve başlık — `combat.js:469-473`

| Alan | Kaynak | Biçim |
|---|---|---|
| başlık (`#btitle`) | `title` = `battle.start` kaydının `b.title` (`ui-battle.js:293`) | "Vahran Ovası 1 · Küçük Bandikut". HUD11 düzeninde gizli olabilir; bkz. görüntüler. |
| dalga | `w` = `wave.n` olayı (ilk: `battle.wave`); `n = setup.waves.length` | `n > 1`: "Dalga {w+1} / {n}", yoksa "Savaş" |
| noktalar | `i < w` → `.done`, `i == w` → `.on` | `n` tane `i` |
| sayaç | `"{w+1}/{n}"` | |

## 6. Sıra şeridi (`#border`) — `combat.js:481-498`

Motordaki sıra çubuğunun **benzetimi**. Yalnız gösterimdir; hız değişikliğini öngörmez.
- Liste: canlı ve sahnedeki birimler. Varsa başta şu anki birim (`ui.active`, `.now`).
- Sonra 7 kayıt dolana dek: `tm` (sıra çubuğu) ≥ 1000 olan en büyük `tm`'li birim seçilir ve `tm -= 1000`. Yoksa herkese `tm += max(1, u.spd || 100)` eklenir.
- Her kayıt: `span.bo.{side}` (+ `.now`, + `.boss`), portre `portraitOf(u)`, `i` = `u.lvl`, `title` = `u.name`.
- Yeniden çizim: `turn`, `skill`, `pet` ve `wave` olaylarında.
- **Unity:** Aynı benzetim C#'ta yazılabilir; yalnız `u.tm`, `u.spd`, `u.alive` gerekir. Ya da Jint'te küçük bir yardımcı çağrılır.

## 7. Parti rayı (`#bparty`) — `combat.js:547-554`

`side === 'A'` aktörlerin her biri için `span.bp`: `.dead` (can ≤ 0), `.now` (sırası), `.me` (oyuncunun kahramanı), portre, `em` = `u.lvl`, `i` genişliği = can %. Tek kahramanlı savaşta CSS rayı gizleyebilir; görüntülerde görünmüyor.

## 8. Boss can çubuğu (`#bboss`) — `combat.js:533-545`

Yalnız ekranda canlı bir boss varsa görünür. `#battleUI.bossf` sınıfı açılır; bu sınıf başka öğelerin yerini değiştirir.

| Alan | Kaynak | Biçim |
|---|---|---|
| ad | `u.name` | `.bb-top > b` |
| evre | `u.phase` (0 tabanlı), `u.phases.length` | "Evre {ROMAN[ph]} / {ROMAN[n]}"; evresizse "Boss". `data-ph = min(2, ph)` |
| yüzde | `ceil(100 * shown / maxHp)` | `em` "%55"; `s` ve `i` genişliği |
| eşik çizgileri | `u.phases[].at` (zones.js; motor evreyi bu canda açar) | `u` öğesi, `left = at*100 %` |

`phase` fx'i (`f.k==='phase'`): duyuru bandı (`f.text`, alt yazı birim adı, taraf B), parlama, efekt.

## 9. Baş üstü göstergeler (`#overlay > .hud`) — `combat.js:363-371, 430-460`

Her aktör için bir tane (her iki taraf).

| Alan | Kaynak | Biçim |
|---|---|---|
| ad (yalnız boss/kaptan/anıt) | `u.name` | `b.nm` |
| seviye | `u.lvl` | `i.lv` |
| can | `round(1000 * max(0, shown) / maxHp) / 10` % | `.hp > div` ve iz `.hp > b.tr` aynı genişlik; `.low` < %30 |
| mana | `shownMp / maxMp` % | yalnız `maxMp > 0` |
| sıra dolumu | `round(min(100, u.tm / 10))` % | `.tm > div` (motor `tm` değeri, canlı) |
| durumlar | `u.st[]` → `<i class="{good? '' : 'bad'}" title="{STATUS[s].name}">{STATUS[s].icon}</i>` | anahtar `s+t` değişince yeniden çizilir (`combat.js:422-427`); simge PNG'leri `Sprites/Savas/Durum/<s>.png` |
| sınıflar | `.A/.B`; `.boss` (`u.boss \|\| u.captain \|\| mon`); `.mon`; `.big` (boss, B tarafı); `.active` (`ui.active`); `.targetable` (seçim açık, hedef yasal, B/N); `.ally` (seçim açık, hedef yasal, A) | |
| opaklık | ölü ve `shown ≤ 0` → 0 | |
| konum | baş noktasının ekran izdüşümü, `translate(-50%,-100%)`; çakışma çözücü `hudAyir` (`combat.js:198-247`) | 3B'de dünya→ekran; ekran kenarına kıstırma |

Dokunma: `.hud` tıklanınca `tapUnit` (`combat.js:595`); asıl yol 3B birime dokunmaktır.

## 10. Beceri çubuğu (`#skills`) — `combat.js:569-592`

Çubuk her zaman görünür. Oyuncu sırası değilse bütün düğmeler `disabled` olur.

`turn = usable != null && battle.pending === hero`. Burada `usable = battle.usable(hero)`: bekleme 0, mana yeten ve hedefi olan beceri kimlikleri.

**Yuvalar:** `hero.skills[0]` (temel) + `LOADOUT_ACTIVES = 5` aktif yuva (`shared/hero.js:14`). Boş aktif yuvalar sırayla:
- kilitli: `baseActives(hero.cls)` içinden, `lvl > hero.lvl` olan ve donanmamış beceriler;
- yoksa boş.

| Alan | Kaynak | Biçim |
|---|---|---|
| ikon | `skillIcon(id)` (`js/skill-icons.js:224`): REV04 `yetenek.bin` → G6 → SVG | `Sprites/Savas/Beceri/<id>.png` (203 ikon) |
| ad | `skillName(id, hero.wt)` (`shared/skills.js:369`): temel saldırıda silah türüne göre ad (`BASIC_BY_WT`), diğerinde `SKILLS[id].name` | Türkçe adlar `js/adlar-tr.js` `SKILL_TR` ile çalışma anında yazılır. Jint'te yalnız `skills.js` yüklenirse adlar İngilizce kalır; `kurulum_meta.json` ya da `SKILL_TR` kullanılmalı. `small` (HUD11'de gizli). |
| tür | `SKILLS[id].type === 'basic'` → `.basic`, değilse `.act` | |
| seçili | `ui.selected === id` → `.sel` | Varsayılan: `battle.autoChoice()[0]` kullanılabilirse, yoksa `usable[0]` (`combat.js:615`) |
| etkin | `turn && usable.includes(id) && !potLock()` | yoksa `disabled` |
| bekleme | `hero.skills[i].cd > 0` → `<em>{cd}</em>` | kalan kendi turu |
| mana yetmiyor | `cd == 0 && cost > 0 && maxMp > 0 && cost > mp` → `<em class="dry">MP</em>` | `mp` = motor `u.mp`; çizim anındaki değer |
| mana bedeli | `battle.costOf(hero, id)` (`u.mpc[id]`) > 0 → `<i class="mpc">{c}</i>` | |
| kilitli yuva | `svg('lock')` + `<i class="lv">Sv. {L.lvl}</i>` + `L.name` | `button.skill.lock[disabled]` |
| boş yuva | `button.skill.empty[disabled]`, ad "Boş yuva" | |

**İksirler** (`pot(k)`, `k = hp | mp`):

| Alan | Kaynak | Biçim |
|---|---|---|
| ikon | `potSvg(k)` → `esyaUrl('iksir-can' \| 'iksir-mana')` | img |
| kalan | `battle.potLeft(hero, k)` (`potHp`/`potMp`); bu savaşta iksir yoksa (`potHp === undefined`) "–" | `i.pn` |
| bekleme | `hero.cdHp` / `hero.cdMp` > 0 → `em` | |
| etkin | `turn && battle.canDrink(hero, k)` | |
| ad | `POT[k].name` ("Can İksiri" / "Mana İksiri", `shared/mana.js:24-27`) | |

Seçim:
- Düğme → `ui.pickSkill(id)`.
- Hedef gerektirmeyen beceride ikinci dokunuş kullanır.
- `enemy/ally` hedefte düşmana veya müttefike dokunulur (`ui.legal = battle.targetsFor(hero, id)`).
- İksir: `['@hp', 0]`.
- Seçim biçimi: `SAVAS_API.md` §4.

## 11. Bilgi satırı (`#bwho`) — `combat.js:621-628`

| Durum | Metin |
|---|---|
| oyuncu sırası | `<b>{hero.name} — {skillName(sel)}</b> · <span>{describe(SKILLS[sel])}{cost ? " Mana {cost}." : ""}</span> <i>{yönerge}</i>`. Yönerge: düşman hedefinde "Hedefe dokun."; müttefikte "Müttefike dokun." ya da tek kahramanda "Kendine dokun ya da tekrar dokun."; hedefsizde "Kullanmak için tekrar dokun." |
| süreli kip | başta `<em id="btimer">⏱ {kalan}</em>`; her saniye azalır, 0 olunca `battle.autoChoice()` (`combat.js:619-620`) |
| öğretici iksir kilidi | "Önce bir iksir iç! · Sağdaki Can ya da Mana iksirine dokun." (`combat.js:68`) |
| ortak savaş, arkadaşın sırası | `<b>{pu.name}</b> · <span>hamlesini seçiyor…</span>` (`combat.js:948`) |
| yoldaş hamlesi | `<b>{ev.tag}</b> · <span>{PET_MOVE}</span>` (`combat.js:723`) |
| Oto İksir / hız düğmesi | açıklama metinleri (`combat.js:989-990`) |
| hamle seçilince | boşaltılır |

`describe(S)` metni `shared/skills.js:398`'den gelir (örnek: "Tek düşman: saldırı × 0.7 hasar; %20 şansla 1 tur Sersemlem…").

## 12. Kontroller — `combat.js:984-991`

| Düğme | Gösterilen | Kaynak |
|---|---|---|
| `#bauto` "Otomatik" | `.on` = `ui.auto`; gizli: `!OTO.ok()` | tercih `localStorage dd_oto` |
| `#bspeed` | `"{ui.speed}x"`; `.off` = `ui.fast === false` (ortak savaş, PvP: `FAST_OFF`) | tercih `dd_speed` (2/3); erişilebilirlik `A11Y.speed` |
| `#bapot` "Oto İksir" | `.on` = `dd_autopot !== '0'`; görünür: `OTO.ok() && ui.hasPot` (PvE ve A tarafında iksir varsa, `combat.js:342`) | |
| `#bexit` ✕ | her zaman; `onExit` → çekilme onayı (`ui-battle.js:306`) | |
| `#bprim` "Saldır/Kullan" | `hidden` (HUD11'de görünmüyor); etiket temel → "Saldır", aktif → "Kullan" | `combat.js:982` |

## 13. Uçan sayılar (`.float`) — `engine3d.js:296-318`, `combat.js:655-703, 890-930`

Her biri `floatText(baş noktası, metin, sınıf, alt)`.

| Olay / fx | Metin | Sınıf |
|---|---|---|
| `dmg` (kalkan hepsini emdi: `abs ≥ amt`) | "◈ Emildi" | `shield` |
| `dmg` | `(weak ? "ZAYIF! " : "") + (crit ? "KRİTİK " : "") + (amt − abs) + (cut ? " ▼" : "")`; alt yazı `abs ? "◈ −{abs}"` | `dmg` / `crit`, + ` weak` |
| `dmg` + `efx` (silah efekti) | `"{WEAPON_FX[el].icon} {amt}"` (+ " ▼") | `dmg efx efx-{el}` (`poison/flame/lightning/glacier`) |
| `heal` (`amt > 0`) | "+{amt}" | `heal` |
| `st` | `"{STATUS[s].icon} {STATUS[s].name}"` | `st shield` / `st good` / `st bad` |
| `resist` | "Direndi" | `miss` |
| `cleanse` | "Arındı" | `st good` |
| `revive` | "Dirildi" | `heal` |
| `det` | `"{simgeler} −{amt}"` | `dot det {s[0]}` |
| `guard` | `abs ≥ amt` ise "◈ Emildi", değilse `"{guard.icon} {amt−abs}"` (+ alt yazı) | `shield` / `dmg guard` |
| `strip` | `"{simgeler} Söküldü"` | `st bad` |
| `ward` | `"{ward.icon} Savuşturdu"` | `st good` |
| `turn.ticks` | regen: "+{amt}" (`heal`); diğer: `"{icon} −{amt}"` (`dot {s}`) | |
| `turn.enrage` | "ÖFKE ×{n}" ya da "KÜL ÖFKESİ {min(n,c)}/{c}" (`u.ofke`) | `crit` |
| `turn.skip` | `"{icon} {name}"` | `st bad` |
| `pot` | `"{POT[k].name} +{amt}"` | `heal` (can) / `st good` (mana) |
| `lastStand` | "Son direniş" | `st good` |
| `bdw rise / mend` | "Döndü" / "+{amt}" | `heal` |
| yoldaş `pet` | "▲ Saldırı +%{v}" / "▼ Saldırı −%{v}" | `st good` / `st bad` |

Canlandırma (gerçek zaman, savaş hızından bağımsız):
- Süre: 1,1 sn.
- Yükselme: 70 px (doğrusal).
- Yatay kayma: ±15 px (rastgele).
- Ölçek: ilk %15'te 0,6 → 1,2, sonra 1,0.
- Opaklık: son 0,3 sn'de sönme.
- Satırlama: aynı noktada son 0,3 sn içinde doğan sayı varsa her yeni sayı 21 px aşağı iner.
- Üst sınır: ekran yüksekliğinin %20'si + 12 px.

Ayrıntı: `savas_jetonlari.json` → `genel.animasyonlar_js.ucan_sayi`.

## 14. Duyurular ve kartlar

| Öğe | Tetik | Metin |
|---|---|---|
| `.banner` (1,5 sn) — `combat.js:275-282` | özel yetenek (`S.cd > 0`) | büyük: `S.name`; küçük: `A.unit.name` (usta yetenekte " · Usta yetenek"); taraf = vuranın tarafı |
| | boss yeteneği | "⚠ {S.name}" / "{ad} güçlü bir yetenek hazırlıyor", `.p33-uyari` (`combat.js:761`) |
| | `wave` (n > 0) | "Dalga {n+1}/{of}" ya da "Raunt …" / "Yeni düşmanlar" ya da "Tarafın yenilendi" (`combat.js:873`) |
| | `setup.lead`, ilk dalga | "Açılış turu" / "Önce sen oynarsın" |
| | `phase` | `f.text` / birim adı (B) |
| | kaptan girişi | birim adı / "Kapı kaptanı" |
| | yoldaş | `"{tag} {PET_MOVE}"` |
| | `bannerPoint` | "Kontrol noktası {n+1}" / Kazanıldı · Kaybedildi · Berabere |
| `.bopen` açılış kartı — `combat.js:286-301` | ilk dalga yerleşince | `"{waves} dalga"` ya da "Tek dalga" / `title` / "Savaş başlıyor"; süre 2100/hız ms |
| `.bosscard` — `combat.js:309-323` | boss girişi | `MOBS[mob].title` ya da "Boss" / `u.name` / `"Sv. {lvl} · Zayıflığı: {EL_NAME[weak]} · {phases+1} evre"` |
| `.bend` — `combat.js:302-306` | `r.over` | A: "Zafer" / "Düşman dize geldi"; B: "Yenilgi" / "Geri çekil, güçlen, yeniden dene"; D: "Beraberlik" / "Tur sınırında kazanan yok". 2,6 sn; 1,6 sn (oyun saati) sonra `onDone` |
| `.mvig.A\|B` | usta yetenek (`S.master \|\| S.pm`) | 1,4 sn kenar karartma |
| `.flash.p26-faz` | özel yetenek hasarı, evre | 450 ms |
| `#bdwbar` | Anıt Savaşı (`battle.bdw`) | puanlar, raunt, hasar payı (`combat.js:413-418`) |
| `#p28brz` | PvE tek oyunculu + `hooks.p28Hud()` | Han/Zafer güçlendirme rozeti |

## 15. Sonuç paneli (`#modal > .box.p25bres`) — `ui-battle.js:330-386`

Veri motordan gelmez; sunucunun `battle.finish` yanıtından (`r`) gelir. Yerel kipte aynı dağıtıcı tarayıcıda çalışır.

| Alan | Kaynak | Biçim |
|---|---|---|
| sınıf | `won` = `r.win` (ya da klan boss / baskın kipi) → `.zafer` / `.yenilgi` | |
| başlık | "ZAFER" / "YENİLGİ" / "BERABERLİK" / "AV BİTTİ" / "BASKIN BİTTİ" / avcı kipi metinleri | `.p25r-t` |
| arma | CSS `--p25d-zafer` (`p25-d-png.js`, `p25dArma`) | `.p25r-arma` |
| yıldızlar | `r.stars` (yalnız aşama kipi ve zaferde) | 3 × `i` (`.on` ≤ stars), P25_STAR SVG |
| alt yazı | `"{r.title \|\| b.title} · {stars} Yıldızla Tamamlandı"` / " · Savaş tamamlandı" / " · Bu savaş burada sona erdi" | |
| Akçe kartı | `"+" + fmt(r.akce)`, ikon `riBuyuk('akce')`; `r.first` → "İlk geçiş ödülü dahil" | `.p25r-card.ak` |
| Deneyim kartı | `xpGain(r.xp, S.lvl − r.levels)` (yüzde olarak "+%38 XP"); `r.premium` notu | `.p25r-card.xp` |
| Eşya kartı | `tekOdul(r.loot)` ya da `lootBox(r.loot)`; boşsa "Bu sefer düşmedi" / "—" | `.p25r-card.es` |
| puan (PvP) | `r.rating`, `S.arena.rating/live` | `.p25r-puan` |
| ek satırlar | `r.cleared, floor, damage, clan, points, pointResults, score, nobet, anit, mod, destan, chapter, frame, raid, katki, bossDamage, pots`; `r.levels` → seviye notu; yenilgi/yıldız ipuçları | `.p25r-ek > p` |
| düğmeler | Tekrar / Sonraki kat / Sonraki dalga (`again`), Devam (`next`, vurgulu), Meydan, Klan, Savaş dökümü (`repLog`), ana üs (`hub`, yer adı) | `.p25b.k-btn2`; vurgulu `.k-btn1.on` |

## 16. Dil ve sayı biçimi

- HUD metinleri `combat.js` içinde Türkçe sabitlerdir. İngilizce kipte `js/i18n.js` sözlüğüyle çevrilir (TR metin anahtarlı; ayrıntı `GECIS_REHBERI.md` "Yazı ve dil").
- Sayılar: oyuncu ve hedef kartı `sayiB` (binlik ayırıcı). Uçan sayılar ham tamsayıdır (ayırıcı yok). Sonuç paneli `fmt`.
- Büyük harf CSS `text-transform` ile yapılır. Unity'de tr-TR kültürüyle kodda yapılmalı ("i" → "İ").

## 17. Unity bağlantısı için en küçük veri kümesi

Her `advance` sonrası ve her olayda HUD'un gereksinimi:
- Birim başına: `id`, `side`, `name`, `lvl`, `maxHp`, `maxMp`, `shownHp`, `shownMp`, `tm`, `spd`, `st[]` (s, t), `boss`, `captain`, `mon`, `phase`, `phases[].at`, `alive`, `cls`/`mob` (portre), `faction` (portre).
- Kahraman için ek: `skills[] (id, cd)`, `mpc` (`costOf`), `potHp`, `potMp`, `cdHp`, `cdMp`, `wt` (temel saldırı adı).
- Savaş: `wave`, `waves.length`, `pending`, `title`, `usable(hero)`, `targetsFor(hero, id)`, `canDrink(hero, k)`, `autoChoice()`.
- Statik: `SKILLS` (ad, tür, hedef, `describe`), `STATUS` (ad, simge, iyi/kötü), `POT`, `LOADOUT_ACTIVES`, `baseActives(cls)` (kilitli yuvalar), `MOBS[mob].title` (boss kartı).
