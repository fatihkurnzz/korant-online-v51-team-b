# B2 (Opus) — ortak dosya istekleri ve B3 isteklerinin değerlendirmesi

Kural (B2_DEVIR_TESLIM §1): sahibi olmayan oturum değişikliği yapmaz; kapsam ve sözleşme buraya yazılır. Ortak
`docs/B_KOORDINASYON/ORTAK_DOSYA_ISTEKLERI.md` Fable 1'indir; bu dosya B2 tarafının yanıtı ve istekleridir.

## A. B3 → B2 istekleri (O-1…O-4, `413b03c` sürümü) — değerlendirme

| No | Mekanik değişmez etkisi | Kapsam / sahiplik | Karar | Uygulama |
|---|---|---|---|---|
| O-1 Savaş ölçeği/kamera | Yok (yalnız çizim). Hasar, sıra, süre, olay akışı aynı. | Ölçek sabitleri `js/savas-birim2d.js` `OLCU` (satır 62–65), kadraj `js/savas-kamera.js`; ikisi de animasyon/çizim modülü → **Fable 1**. `combat.js`/`world.js` sabit konum tutmuyor (22 Kas: kadraj savas-kamera.js'te). | KABUL — B2 itirazı yok; B2 dosyası değişikliği gerekmiyor. | Fable 1 kendi dosyasında `DD_SAVAS_GORUNUM` ile yapabilir. `combat.js` kancası gerekirse sözleşme: `world.js`/`combat.js` yalnız okur, varsayılan = bugünkü değer. |
| O-2 Dalga arası düşman çerçevesi | Yok (DOM güncellemesi; yeni olay yok). | `js/combat.js` `ev.t === 'wave'` dalı (satır 716–731) → B2 dosyası. | KABUL — **UYGULANDI** | `combat.js` `wave` dalı: eski düşman çerçeveleri (`a.hud`) yeni dalganın birimleri yerleşene dek DOM'da kalır, sonra kaldırılır; yalnız çizim sırası (mantık/olay/süre aynı). Paket (`pk-*`) entegrasyonda yeniden üretilir; B3 çekimiyle hedefli doğrulama Fable 1'de. |
| O-3 `stageLootPreview(stageId)` | Yok koşuluyla: düşme tablosu ve RNG çağrı sırası değişmez; salt okunur türetme. | `shared/drops.js` → B2. | KABUL — **UYGULANDI** | `shared/drops.js stageLootPreview(stageId, tier=0)` → `[{id, tip, derece}]` (≤4; tip: essiz/esya/tas/koz/muhur/muska/toz/nisan; olasılık yok). İstemci erişimi (drops.js istemciye açılmaz): salt okunur işlem `codex.stage {stage, tier}` → `{stage, tier, loot}` (`shared/game.js`). Test `test/birim/ganimet_onizleme.mjs` (100 aşama). Arayüz çağrısı Fable 1'de. |
| O-4 Sohbet "Çevrimiçi" listesi | Sunucu kipinde gerçek varlık (presence) izleme yok → **yeni çok oyunculu altyapı** gerekir. | sunucu + `shared/` | **Sunucu kipi: RED** (istek metnindeki koşul). Yerel kip: gerçek olmayan "çevrimiçi" oyuncu göstermek ürün dürüstlüğü sorunu; ürün kararı gerektirir → B2 uygulamaz, Fable 1'e/kullanıcıya bırakılır. | — |

## B. B2 → B3 istekleri (Opus)

| No | Dosya | İstek | Sözleşme | Neden | Durum |
|---|---|---|---|---|---|
| B-1 | `docs/B_KOORDINASYON/PROTOKOL.md` §5 | Tek satır atıf: "06.12.2026 kullanıcı talimatı: ikinci B2 geliştiricisi Fable 2 yerine Opus 5.5; kayıt `kanit_fable2/YETKI_KAYDI.md`; Batu Fable gerektiğinde devralır." | Yalnız yetki atfı; teknik hüküm değişmez. | Kullanıcı: yetki etkin koordinasyon kaydına işlenmeli; ortak dosya sahibi Fable 1. | AÇIK |
| B-2 | (Ö1/Ö2 sonrası) Rehber metni NI-3 | Ö1 v93 oyuncuya görünen kuralı değiştirmez ("eşit raunt, aşırı hasar kıyası"); metin isteği gerekirse Ö1 tesliminde yazılır. | — | — | BEKLEMEDE |

## C. B3 → B2 istekleri O-5…O-11 (Batu, `team-b/batu-devam` 8e54eeb) — B2 yanıtı (07.12.2026)
Ayrıntı ve test kanıtı: [`o_istekleri/OKU.md`](o_istekleri/OKU.md). Grafik işleri kullanıcı kararıyla Neon'a: [`o_istekleri/NEON_DEVIR_O5_O6_O10.md`](o_istekleri/NEON_DEVIR_O5_O6_O10.md).

| No | Karar |
|---|---|
| O-5, O-6 | NEON'A DEVREDİLDİ (B2 kodu değişmedi) |
| O-7 | UYGULANDI (`combat.js syncSide`; dalga arası `#btgt` gizli 36 → 0, tarayıcı) |
| O-8 | UYGULANDI (`combat.js` açılış kartı ilk dalga yerleşiminden sonra; tarayıcı) |
| O-9 | (a) zaten UYGULANDI + `codex.stage` READ_ONLY düzeltmesi · (b) UYGULANDI `dungeonLootPreview` / `codex.dungeon` (birim 388) |
| O-10 | KÖK NEDEN DOĞRULANDI (boss arka plan perdesinin arkasında; `depthTest` deneyi) → düzeltme NEON |
| O-11 | UYGULANDI `mail.delete` (birim 19) |
