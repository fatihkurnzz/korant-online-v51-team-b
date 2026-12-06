# Ö2 — rahip kit seçicisi, ürün ve ölçüm sürümlemesi · B2 Opus

Durum: **geliştirici adayı** (kabul değil). Commit `10be043`. `smart` (savaş içi oto eylem) ve solo şifa katsayıları DEĞİŞMEDİ.

## 1. Tek kaynak ve sürümler
- `oyun-son/shared/kitsecici.js` `duelKit(açık, ctl, sürüm, kahraman, n)`: belirlenimci, saf işlev. `KIT_SURUMLERI = [1, 2]`,
  `KIT_URUN = 2` (ürün). v1 = eski doğrusal puanlayıcı **birebir** (dondurulmuş koşucunun satır içi ifadesi testte kaynaktan okunup
  864 hücrede karşılaştırılır). v2 yalnız Otacı/Bozan'da farklı; diğer altı uzmanlıkta v2 ≡ v1.
- Ürün: `bots.js botDuelBuild` → `duelKit(…, KIT_URUN, …)`. Ölçüm (deneysel): `tools/denge/meydan_kalibre_kit.mjs` = dondurulmuş
  `meydan_kalibre.mjs` + kit puanlayıcısı yerine aynı `duelKit(KIT_SURUM)`. **Dondurulmuş resmî koşucu ve SHA'sı değişmedi.**
- Eşitlik kanıtı: dondurulmuş koşucu ↔ deneysel koşucu (`KIT_SURUM=1`), Sv44, N=200, NT=10, OFF 862000000: çıktı **bayt bayt aynı**
  (`ea9c7ce4…c786`, iki dosya). Birim testi `test/birim/kitsecici.mjs` 6/6.

## 2. v2 kuralları (deneysel aday; REV02 §2 listesinden)
- Şifa puanı **etkin solo şifaya** göre: `min(şifa × solo çarpanı × (1+healPct), 0,10 × azami can)`; azami canın %2'sinden küçük
  şifa **işlevsiz** (0). Solo çarpanları motordakiyle aynı sabitler (Bozan 0,44, Otacı 0,29; yalnız okunur).
- Temsilî senaryo sabittir (eksik can payı 0,10, işlevsiz eşik 0,02); savaş durumundan okunmaz.
- Şifa ailesi tekrarı: düz şifa en çok 2 (kontrol kurulumu) / 1 (diğerleri). Açık yasal saldırı korunur: kitte en az 2 (kontrol) /
  3 (diğerleri) doğrudan saldırı (açıksa). İşlevsiz düz şifa kite girmez.
- Bu eşikler deneysel adaydır; kesin ürün kuralı değildir (REV02).

## 3. Kit özeti — 54 seviye × 8 uzmanlık × 3 profil (`tools/denge/kit_ozet.mjs`)
| Uzmanlık | v1→v2 değişen hücre | ≥2 ölü yuvalı kit | ölü yuva toplamı | saldırısız kit | ort. saldırı | ort. şifa |
|---|---|---|---|---|---|---|
| otaci | 162/162 | 72 → 6 | 317 → 52 | 12 → 0 | 1,81 → 2,00 | 1,96 → 0,32 |
| bozan | 162/162 | 24 → 0 | 219 → 27 | 0 → 0 | 3,10 → 3,33 | 1,35 → 0,36 |
| diğer 6 | 0/972 | değişmedi | | | | |
"Ölü yuva" Fable K2 tanımı: salt şifa ve etkin solo şifası azami canın %10'undan küçük.

## 4. Replay ve sunucu otoritesi (`world.js botFromId`)
- Meydan rakibi bot birimi savaş BAŞLARKEN kurulur (`pvpops.js findOpponents`/`botParty(…,'pvpSolo')`, `world.js feud.revenge →
  botFromId(id,'pvpSolo')`); savaş kurulumu (`setup.party/waves`) birimin tam yetenek listesini taşır ve sunucu tekrarı kurulumdan
  oynatır. Kimlikten yeniden kurulum yalnız YENİ savaş içindir; kayıtlı bir savaşın tekrarı bot kimliğinden yeniden kurulmaz.
- Kayıt izi: `botParty(…,'pvpSolo')` artık `kit: KIT_URUN` alanını taşır (rakip listesi/`p.arena.opp` kaydı). Alanı olmayan eski kayıt
  v1 dönemindendir; tekrar için gerekmez. Meydan dışı yapay oyuncu kaydı değişmez (test).
- 1.024 eski replay birebir (v93 çalışma ağacında 1024/1024).

## 5. Etki (geliştirici ölçümü)
- **Önemli:** dondurulmuş R28 ve R29 koşucularının `default` profili ürün botunu (`botPlayer(…,'pvpSolo')` → `botDuelBuild`) kullanır;
  bu yüzden ürün `KIT_URUN=2` resmî koşucunun `default` profilindeki rahip kitlerini de değiştirir (koşucu SHA'sı aynı kalarak).
  `alt`/`offense` profilleri koşucunun satır içi v1 puanlayıcısıyla kalır; bunları v2'ye taşımak koşucu değişikliğidir → karar kaydı
  (`O2_KOSUCU_KARAR.md`).
- Ölçüm sonuçları: `O2_OLCUM.md`.
