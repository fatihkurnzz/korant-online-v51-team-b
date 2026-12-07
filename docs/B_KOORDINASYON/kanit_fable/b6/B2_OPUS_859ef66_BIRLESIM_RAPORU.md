# B2 birleşim (859ef66 → team-b/batu-devam @ d09c56f) — entegrasyon raporu

Tarih: 07.12.2026 · Depo: /home/user/korant-online-v51-team-b · Durum: `git merge --no-ff --no-commit 859ef66` (commit EDİLMEDİ).
Git yazma komutu çalıştırılmadı (add/commit/checkout/reset yok). Tek istisna not: 5. iş için `git fetch origin claude/opus-55-developer-prep-5qkdws`
çalıştırıldı (yalnız uzak izleme ref'i/FETCH_HEAD; çalışma ağacı ve index etkilenmedi).

## 1. combat.js çatışması
Ölçüm: `git diff 57b04f1 859ef66 -- combat.js` ile `git diff 57b04f1 a89b311 -- combat.js` aynı (a89b311 ↔ 859ef66 combat.js farkı 0).
Opus'un combat.js katkısı yalnız 3 hunk: O-7 (dalga arası hedef çerçevesi `|| (tgtId != null && actors.get(tgtId))`),
O-2 (`eskiHud`, eski dalga HUD'u yeni birimler yerleşince kaldırılır), O-8 (açılış kartı wave n=0 dalında; başlangıçta yalnız dalga yoksa).
Neon (d09c56f) bu üç hunk'ı zaten almış ve üstüne O-5/O-6/O-10/hudAyir ile O-8'i genişletmişti.

Tek çatışma bloğu (wave dalı, `const rest …` → O-8 satırı):
- HEAD (Neon): `hasBoss` + `place(..., hasBoss)` (O-5 boss eşlik dizilimi) ve `openDone = openCard(...)` (açılış kartı Promise; boss tanıtımı kart bitince başlar — sonraki satırdaki `if (openDone) await openDone;` HEAD'den otomatik gelmişti).
- 859ef66 (Opus): aynı satırların hasBoss'suz, `openCard(...)` dönüşü kullanılmayan eski O-8 biçimi.
- KARAR: HEAD tarafı alındı. Gerekçe: Opus tarafı HEAD'in alt kümesi (O-2 `eskiHud` kaldırma ve O-8 çağrısı HEAD'de aynen var); Opus'u almak O-5 boss dizilimini kırar ve bir alt satırdaki `openDone` başvurusunu tanımsız bırakırdı. Tekrarlanan hunk yok.
- Sonuç: çözülmüş combat.js = d09c56f combat.js (`git diff d09c56f -- oyun-son/js/combat.js` boş). Denetim: "O-7 (B3 isteği)" 1 kez, "O-2 (B3 isteği)" 1 kez, `openCard(title` 3 kez (tanım + wave n=0 + dalga yoksa yedek). Çatışma işaretleri kaldırıldı; dosya hâlâ index'te UU (git add sizde).
- Batu O-1 `savas-kamera.js` ve `sfx.js` Opus tarafından değiştirilmedi; çalışma ağacında HEAD ile aynı.

## 2. O-12 kararı: UYGULANMADI
- `sfx.js:624` `end() { this.over = true; this.speed = 1; this.onScene?.(); }` — parametre ALMIYOR. `SFX.end(r.over)` yazmak tek başına etkisiz (no-op) olurdu; amaç (ezgi bantla birlikte başlasın) için sfx.js'te end'in ezgi çalması gerekir.
- Zafer/yenilgi ezgisi şu an `sfx.js:518` `ACTION_SFX['battle.finish']` (sunucu yanıtı; `r.win`) ve `:521` `coop.done` ile çalıyor. end() da çalarsa ÇİFT ÇALMA riski var: `bt.victory`/`bt.defeat` için `gap: 3000` ms (`audio.js:47-49` gate.allow). combat.js bitişte `endCard` + `wait(1.6)` + `onDone` → sunucu yanıtı; ağ ≥ ~1,4 sn ise aynı ezgi ikinci kez çalar. İstemci `r.over` ile sunucu `r.win` ayrışırsa (ör. kör tohum/sunucu reddi) ikisi de (farklı adlar) çalar. Klan avında (clanboss) sunucu `ui.reward` çalıyor; end(r.over) zafer ezgisi eklerdi. Beraberlik ('D') için ezgi tanımsız.
- ORTAK_DOSYA_ISTEKLERI.md O-12 satırı da "Ezginin sunucu doğrulamasından önce çalması kullanıcı kararıdır (karar verilmedi)" diyor.
- Öneri (uygulanmadı): kullanıcı kararı verilirse `end(over)` → `over==='A'|'B'` için ezgi + `this.ezgiAt=now`; `battle.finish`/`coop.done` eşlemesinde `SFX.ezgiAt` son ~10 sn içindeyse ve sonuç aynıysa null döndür; clanboss/D hariç.

## 3. Otomatik birleşen dosyaların semantik denetimi
Opus'un ürün dosyaları çalışma ağacında 859ef66 ile birebir (combat.js ve en-content.js hariç hepsi `git diff --quiet 859ef66` temiz). Batu/Opus ortak değiştirilen ürün dosyası yalnız combat.js ve en-content.js.
- `i18n/en-content.js`: Batu (B3 en6: "Premium para (Faz 2)." → "Yakut, …") + Opus 2 yeni anahtar ("Sistem postası silinemez; …", "Satış postası silinemez; …") birlikte duruyor. Yinelenen anahtar 0 (anahtar listesi `uniq -d` boş). world.js'teki diğer posta/codex hata metinleri ("Bu posta bulunamadı.", "Geçersiz istek.", "Bu kahraman bu eşyayı kuşanamaz.") önceden mevcut.
- `shared/world.js`: O-11 `async 'mail.delete'(ctx, p, { id })` eklendi (satır ~170). READ_ONLY'ye `codex.stage`, `codex.dungeon` eklendi. Bulgu: `mail.list` dönüşünde `listing` işareti yok → arayüz satış postasını önceden ayırt edemez, yalnız `mail-listing` hatasıyla öğrenir (sistem postalarında `system:1` var).
- `shared/drops.js`: `stageLootPreview(stageId, tier=0)`, `dungeonLootPreview(mode, lvl, floor=1)`, ortak `killPreview`; yeni importlar (zones/pvp/kule) çözülüyor (importlar.mjs 272 modül / 0 hata). drops.js başlığına göre istemci bunu doğrudan içe aktarmamalı → `codex.stage` / `codex.dungeon` (game.js) üzerinden.
- `shared/game.js`: `codex.stage`, `codex.dungeon` işleyicileri; `item.equip`'e `equipPlusCap` artı tavanı kapısı (`over-plus`).
- `shared/items.js`: `KO_LEGACY_PLUS=3`, `equipPlusCap` (itemStats değişmez).
- Motor: `battle.js ENGINE_V = 93` (v93 B2 Ö1 "tek öldürücü olay", tüm yeni davranış `this.v >= 93` kapılı; `LS93` deney anahtarları varsayılan açık). Yeni savaşlar `modes.js`/`coop.js` üzerinden ENGINE_V alır. Replay: 1024/1024 eşit, `guncel_motor: 93`. Kodda başka sabit sürüm kapısı (=== 92 vb.) yok; `savas_otorite.test.mjs` yalnız `ENGINE_V >= 91` arar.
- Opus sahipli dosyalar (battle.js, kitsecici.js, bots.js, tools/denge/**) 859ef66 hâliyle alındı, değiştirilmedi.
  - Bildirim (sorun değil, dikkat): `kitsecici.js KIT_URUN = 2` ve `bots.js` artık ürün Meydan botu için kit v2 kullanıyor (ürün semantiği değişimi, tablo değil). Opus'un a44873b ön kaydı kit v2'de "imza eşit / kit farklı = 138" kusurunu (D-2 kök nedeni) ve kit v1'e dönüş olasılığını kaydediyor — R28/R29 kapanana kadar kit sürümü açık bağımlılık.

## 4. Ürün tablosu / deney tablosu doğrulaması
- `git diff 57b04f1 859ef66 -- oyun-son/shared/meydan-denge.js` → BOŞ. Çalışma ağacındaki meydan-denge.js = HEAD (d09c56f).
- `oyun-son/shared/` altında `T4_6` / `a43f8f3a` geçen dosya yok. Opus'un değiştirdiği shared dosyaları yalnız: battle, bots, drops, game, items, kitsecici (yeni), world. Deney tabloları yalnız `tools/denge/**` ve docs kanıtlarında.
- Sonuç: 859ef66 ürün eşleşme tablosunu DEĞİŞTİRMEDİ (doğrulandı). Ancak motor v93 ve kit v2 ürün davranışı olarak geldi (yukarıda).

## 5. Testler (tarayıcısız, tek tek; NODE_PATH ayarlı)
Sözdizimi: 57b04f1'e göre değişen 38 oyun-son JS (pk-* hariç) `.mjs` kopyasında `node --check` → 38/38 OK.
| Test | Sonuç |
|---|---|
| birim/arena_liste_esit | GEÇTİ (77 sn) |
| birim/arti_tavani | GEÇTİ (5 test) |
| birim/cekilme_yenilgi | GEÇTİ 7/0 |
| birim/en_tamamlama | GEÇTİ ok 662 bad 0 |
| birim/f002_dev_kapisi | PASS 8 |
| birim/ganimet_onizleme | GEÇTİ (100 aşama) |
| birim/katki | GEÇTİ 36/0 |
| birim/kitsecici | GEÇTİ (6 test) |
| birim/ls93_olay | GEÇTİ (11 test) |
| birim/posta_sil | GEÇTİ (19 denetim) |
| birim/ses_denetim | GEÇTİ 1057/0 |
| birim/v51_ses | GEÇTİ 301/0 |
| birim/v51_yaratik | GEÇTİ 420/0 |
| birim/xp_goc | PASS 1541 |
| birim/zindan_onizleme | GEÇTİ (388 denetim) |
| statik/importlar | GEÇTİ (272 modül, 0 hata) |
| statik/dosya_siniri | GEÇTİ (493/511 yayın) |
| statik/paket_taze | KALDI — beklenen: "PAKET BAYAT (kaynak karması b4cb1f7b0571 ≠ dba6e90df192)". Kök neden: pk-*/index.html birleşik kaynaktan yeniden üretilmedi (talimat gereği dokunulmadı). Birleşim hatası değil. |
| uyum/replay_kayit | GEÇTİ 1024/1024, güncel motor 93 |
| dil/en_kaynak | GEÇTİ, cevrilmemis = 0 (kalan 116 parça tamamı kapsam dışı) |
| test/pve/*.test.mjs (node --test) | 13/13 |
| test/denge/kabul_test.py | 8 test OK |
Çalıştırılmayanlar: tam calistir.sh, a01 kabul, P35/R5, icerik/*, sunucu testleri, tarayıcı.

## 6. UI bağlantı envanteri (uygulanmadı)
**O-3 VS "Olası Ganimet"** — istemci çağrısı: `run('codex.stage', { stage, tier })` → `{ stage, tier, loot: [{ id, tip, derece }] }` (en çok 4; olasılık yok).
`tip`: 'essiz' (id = 'u:<taban>', derece 2) | 'esya' (id 'gear', derece 0/1) | 'tas' (stone0/1/2) | 'koz' | 'muhur' | 'muska' | 'toz' | 'nisan'. Hata: `bad-stage` ("Geçersiz istek."); bilinmeyen aşama → `loot: []`.
Bağlanacak yer: `oyun-son/js/ui-battle.js:197-203` `openStageVs` (yalnız aşama VS'i; `VS.args.stage/tier`) — veri burada istenip `VS.loot`'a yazılıp redraw; çizim `renderVs` `:166-183`, öneri: `:179` `vs2-extra` satırından sonra / `:180` dalga şeridi (`vs2-alt`) üstüne şerit. Mod VS'leri (MODE_VS `:211-224`) için O-9 kullanılır.
**O-9 Zindan "Muhtemel ganimetler"** — `run('codex.dungeon', { mode, floor? })` → `{ mode, floor, loot }`; mode ∈ depth|kule|well|rift|seal; floor verilmezse depth: p.depth+1, kule: p.kule+1, diğer 1. Ek tipler: 'yakut', 'parca' (shard). Hatalar: `bad-mode`, `bad-floor` (ikisi de "Geçersiz istek."); depth floor > CLIMB.floors → `[]`. Seviye sunucuda p.lvl.
Bağlanacak yer: `oyun-son/js/ui-zindan.js:57-61` `card()` (chips/zbody içine şerit) veya `:86-90` seçili kart (`sec.html`, `ZSEL`); `:93` `ACT.zSec` seçimde mod başına önbellek (Map) doldurup redraw. İsteğe bağlı: ui-battle.js `ACT.mode` `:228` VS'ine de aynı veri.
**O-11 posta sil** — `run('mail.delete', { id })` → `{ ok: 1 }`. Ekler VERİLMEZ. Hatalar: `mail-system` ("Sistem postası silinemez; …" — hoş geldin / solo-iade), `no-mail` ("Bu posta bulunamadı."), `mail-listing` ("Satış postası silinemez; önce akçeyi al."). `f:` ulus postası gizlenir (ok:1).
Bağlanacak yer: `oyun-son/js/ui-town.js:367` `mbtns` — şu an ek yoksa "Postayı sil" `mailClaim` (claim ile silme) çağırıyor; ekli ve `!open.system` postaya ikinci "Sil" düğmesi (`data-a="mailDelete"`), onay modalı (geri dönüşsüz ek kaybı); işleyici `:397` `ACT.mailClaim` yanına `ACT.mailDelete = async d => { const r = await run('mail.delete', { id: d.id }); if (r) MAILV.open = null; reload(); }`. Not: `mail.list` `listing` alanı döndürmediği için satış postası önceden gizlenemez (world.js `:135` map'ine `listing:1` eklenmesi Batu alanında küçük iş). sfx: `mail.delete` ACTION_SFX'te yok (sessiz; hata `ui.error`).

## 7. Opus dalı 859ef66 sonrası (ALINMADI)
`859ef66..origin/claude/opus-55-developer-prep-5qkdws` = tek commit `a44873b` (07.12 13:51): 5 dosya, +68 satır, yalnız
`docs/B_KOORDINASYON/kanit_fable2/r2829_v2/{ON_KAYIT.md, imza_kitv1_54sv.json.gz, imza_kitv2_54sv.json.gz, imza_sayim.txt}` ve `tools/denge/imza_tani.py`.
Ürün kaynağı değişmedi. İçerik: R28/R29 yeni dönem ön kaydı (Sv12/30/40/46/50/58/63/64/65, tohum R29 680M/690M, R28 680M; varyant A=kit v2+T4_6, B=kit v1+T4_6, C=kit v1+ürün tablosu cd7997; başarı ölçütü) ve statik imza teşhisi (kit v1: imza eşit/kit farklı 0; kit v2: 138).

## 8. Değiştirdiğim dosyalar
- `oyun-son/js/combat.js` — yalnız çatışma işaretleri kaldırıldı, HEAD bloğu tutuldu (içerik = d09c56f).
- Bu rapor ve `log/` (scratchpad).
Başka ürün/test dosyası değiştirilmedi.
