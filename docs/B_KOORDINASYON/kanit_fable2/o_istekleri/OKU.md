# B2 yanıtı · O-5…O-11 (Batu, `team-b/batu-devam` ORTAK_DOSYA_ISTEKLERI.md) — 07.12.2026

Grafik işleri (O-5, O-6, O-10) kullanıcı kararıyla Antigravity / Gemini Neon'a devredildi: `NEON_DEVIR_O5_O6_O10.md`.

| No | Durum | Uygulama | Gerçek test |
|---|---|---|---|
| O-5 | NEON'A DEVREDİLDİ | — | — |
| O-6 | NEON'A DEVREDİLDİ | — | — |
| O-7 | UYGULANDI (kod gerekti) | `js/combat.js syncSide`: canlı düşman yokken son hedef (`tgtId`, `actors`) can 0 ile kalır. O-2 yalnız birim üstü `.hud`'u tutuyordu; sağ üst `#btgt` son düşman ölünce `hidden` oluyordu (istekteki tespit doğru). | Tarayıcı, 1-3 (3 dalga), 880×406, `kaynak.html`: dalga geçişlerinde `#btgt` gizli örnek **önce 36 → sonra 0** (100 ms örnekleme; `cekim/once_1-3/olcu.json`, `cekim/sonra_1-3/olcu.json` `iz`). |
| O-8 | UYGULANDI | `js/combat.js`: açılış kartı `wave` n=0 dalında, düşmanlar yerleşip `KAM.settle` ve 0,5 sn giriş bittikten sonra; ilk olay grubunda dalga yoksa eskisi gibi hemen. Olay sırası/kurallar aynı; sunum ~0,5 sn kayar. | 1-3: önce kart 0,2 ve 0,8 sn'de düşman HUD'u **0** iken görünür; sonra kart yalnız 1,6–2,4 sn'de, düşman HUD'u 3 iken. 1-25 (boss): hata yok, kart 1,6–2,4 sn. Not: boss tanıtımı (~2,1 sn) ile kartın son ~0,5 sn'si üst üste gelebilir (`cekim/sonra_1-25/t2_4.png`); B3 rubriğiyle bakılmalı. |
| O-9 (a) | ZATEN UYGULANDI (O-3, B2 dalı) | `stageLootPreview`; ek düzeltme: `codex.stage` READ_ONLY değildi (her çağrı oyuncu kaydını yazıyordu) → READ_ONLY. | `test/birim/ganimet_onizleme.mjs` 100 aşama GEÇTİ; `zindan_onizleme.mjs` codex.stage kayıt sürümü değişmiyor. |
| O-9 (b) | UYGULANDI | `shared/drops.js dungeonLootPreview(mode, lvl, floor)` + salt okunur `codex.dungeon {mode, floor?}` → `{mode, floor, loot}`. Kipler depth/kule/well/rift/seal. Önce sabit ödül (climbRewards, kuleRewards, RULES.well taşları, rift parçası), sonra yalnız öldürme düşüşü açık kiplerde (kule, seal) havuzun dropRows satırları. Olasılık/akçe aralığı dönmez (Opus kararı: akçe her savaşta var, önizlemeye girmez). Yeni tipler: `yakut`, `parca`. | `test/birim/zindan_onizleme.mjs` 388 denetim GEÇTİ (her kayıt kaynak tabloda, ≤4, tekrar yok, zar çağrılmaz, READ_ONLY, hatalı kip/kat reddi). |
| O-10 | KÖK NEDEN DOĞRULANDI → NEON | Boss düzlemi arka plan perdesinin arkasında kalıyor (ayrıntı NEON_DEVIR). | Tarayıcı: yeniden üretildi; `depthTest=false` deneyiyle doğrulandı. |
| O-11 | UYGULANDI | `shared/world.js 'mail.delete' {id}`: yalnız kendi postası, ek verilmez, sayaç işlenmez, çanta doluyken çalışır. Pazar satış postası → `mail-listing` (akçe kaybı olmasın), hoş geldin/tek karakter iadesi → `mail-system`, ulus postası `f:` → gizlenir. READ_ONLY değil. Sunucu ayrı uyarlama istemez (aynı `dispatch`). Arayüz düğmesi B3'te (`ui-town.js`). | `test/birim/posta_sil.mjs` 19 denetim GEÇTİ (24 eşzamanlı silme → tek başarı). |

Arayüz bağlantıları (B3/Batu): `codex.dungeon` → Zindan ekranı ganimet şeridi; `mail.delete` → Posta "Sil" (onaylı); hata kodları
`mail-listing`, `mail-system`, `no-mail`.
Kaynak değişikliği paketlere yansımaz: entegrasyonda `node tools/paket/paketle.mjs` (B2 `pk-*` üretmedi/taşımadı).

## Regresyon (07.12.2026)
- `bash test/calistir.sh` @ `cc213a4` (PostgreSQL dahil, atlanan 0): 43 GEÇTİ, 2 KALDI → `regresyon/ozet_cc213a4.txt`.
  - **EN kaynak dizgi taraması KALDI → DÜZELTİLDİ:** O-11'in iki yeni hata iletisi EN sözlükte yoktu; `js/i18n/en-content.js`'e eklendi,
    yeniden koşu GEÇTİ (`regresyon/en_kaynak_duzeltme.json`).
  - **Paket tazeliği KALDI (beklenen, düzeltilmedi):** kaynak değişti, `pk-*`/`index.html` B2 tarafından üretilmez (entegrasyon notu).
    Ayrı kopyada `node tools/paket/paketle.mjs` (esbuild 0.28.2) hatasız üretti ve `paket_taze` GEÇTİ (`regresyon/paket_taze_yeniden_uretilmis_kopya.json`).
    **Batu için not (ölçüldü):** depodaki `index.html` import haritasında 230 girdi, bunların 12'si giriş paketinin modüllerini
    (`./js/audio.js`, `./js/i18n.js`, `./js/api.js` …) `data:` yeniden dışa aktarımla pakete bağlıyor; bu dalın `git archive` kopyasında
    `paketle.mjs` ile yeniden üretilen haritada 231 girdi var, `data:` eşlemesi **0**. Bu pakette test betiğinin `import('/js/ui-core.js')`
    yolu oyunun kendi modül örneğine ulaşmadı (`ACT.stage` yok, `run` başarısız). Neden (araç sürümü farkı mı, kopyada eksik girdi mi)
    araştırılmadı; paketler entegrasyonda depodaki paketleri üreten araçla üretilmeli. B2 bu yüzden paketli sürümde tarayıcı savaşı
    koşmadı; tarayıcı kanıtları kaynak sayfası `kaynak.html` iledir.
- Replay 1024/1024 eşit (`test/uyum/replay_kayit.mjs`, güncel motor 93).
- Birim: `posta_sil` 19, `zindan_onizleme` 388, `ganimet_onizleme` 100 aşama GEÇTİ (koşucunun birim döngüsünde de).
