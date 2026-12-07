# Grafik devri: O-5, O-6, O-10 → Antigravity / Gemini Neon (07.12.2026, kullanıcı kararı)

Kullanıcı: "Grafiksel işleri Antigravity Gemini Neon'a aktaralım, gerisini sen yap." Bu üç istek Neon'a geçti; B2 (Opus) bu
konuda kod DEĞİŞTİRMEDİ. Aşağıdakiler Neon'un tekrar araştırma yapmaması için ölçülmüş bulgulardır. İstek metinleri:
`origin/team-b/batu-devam:docs/B_KOORDINASYON/ORTAK_DOSYA_ISTEKLERI.md` (O-5, O-6, O-10).

## Değişmezler (B2 sınırı)
- Yalnız çizim katmanı: `js/combat.js` `spot()` / `place()` / ilk dalga kamera kestirimi (satır ~103–110, 245–280), `js/savas-arka.js`,
  `js/savas-birim2d.js` (`OLCU`), `js/savas-kamera.js`. `shared/**` (savaş mantığı, hasar, sıra, süre, olay akışı) DEĞİŞMEZ.
- Doğrulama: oyun `index.html` ile paketli `js/pk-*.js` yükler; kaynak değişikliği yalnız `kaynak.html` ile görülür. Çekim
  `kaynak.html` üzerinden yapılmalı, paket entegrasyonda `node tools/paket/paketle.mjs` ile yeniden üretilir (`pk-*` taşınmaz).
- B2 aynı dosyada iki küçük değişiklik yaptı (O-7 `syncSide` hedef çerçevesi, O-8 açılış kartı sırası; bkz. `OKU.md`); çakışmamak için
  bu satırlara dokunmayın.

## O-10 · 1-25 Kurtadam görünmüyor — KÖK NEDEN DOĞRULANDI (düzeltme Neon'da)
- Yeniden üretildi: Elentha, Sv30 (dev.unlock/dev.level), 1-25, 880×406. Ekranda yalnız iki kurt; boss HUD'u ve üst boss çubuğu var
  (`cekim/once_1-25/t3_5.png`).
- Sahne dökümü (`cekim/o10_sahne/olcu.json`, 3. sn): boss düzlemi VAR, `visible`, `opacity 1`, doku yüklü (448×448, `b2d-y1 kurtadam`),
  dünya konumu `(-5.5, 0.1, -6.19)`, ölçek 0,92, izdüşümü ekran içinde (~597, 209). Kamera ≈ `(10.2–11.2, 3.0–3.2, 2.4–3.9)`.
- Ayırt edici deney: yalnız boss malzemesinde `depthTest = false` → Kurtadam görünür (`cekim/o10_sahne/depthtest_kapali.png`).
  **Kök:** boss, `savas-arka.js buildBackdrop` içindeki arka plan geometrisinin (zemin + "zemin kenarının yere değdiği uzaklıkta
  kavisli dikey perde", `ShaderMaterial depthWrite: true`, satır ~197–205) ARKASINA düşüyor; `spot()` boss için x = −5,5, z = −6,2·kz.
  Kurtadam'a özgü değil: aynı boss yerleşimini kullanan, perdenin yakın durduğu her arka planda olabilir (diğer bosslar denenmedi).
- Öneri (Neon kararı): O-5'teki gibi bossu perdenin önüne almak (z ≈ 4,8 ve/veya x'i öne çekmek) ya da perde uzaklığını boss
  konumuna göre kurmak. `depthTest=false` yalnız teşhis içindir, çözüm değildir (boss önündeki birimlerin üstüne çizilir).
- Kabul önerisi: bütün boss aşamaları (her bölgenin x-5/x-25 kapıları + ana bosslar) 880×406'da boss düzlemi ekranda görünür.

## O-5 / O-6 · boss konumu ve birim ölçeği — ölçülmedi, yalnız gözlem
- Baz çekimler: `cekim/once_1-3/`, `cekim/once_1-25/` (paket öncesi kaynak, 880×406). Sahne ölçümü komutu aşağıda.
- `spot()` boss z = 6,2·kz (kz = min(1, ekran oranı/2,17)); 2B yaratık ölçeği `0.8 * SCALE_MOB * (elite ? 1.2 : 1)` satır 255'te
  `Math.min(…, 1.9)` boss sınırını geçersiz kılar (istekteki tespit doğru). İlk dalga kamera kestirimi (satır ~277) boss için 1,6 çarpanı
  kullanıyor; ölçek değişirse birlikte güncellenmeli (aksi halde `KAM.begin` kadrajı yanlış).
- 1,6× / %60 hedefi Batu'nun grup ölçümü; B2 ölçmedi.

## Çekim aracı
`savas_cekim.js` (Playwright): taze oyuncu → dev.unlock + dev.level → VS → OTO savaş; 0,2–7 sn çekimler + HUD/`#btgt`/`.bopen`
ölçümü, dalga geçişinde `#btgt` görünürlüğü 100 ms aralıkla.
```
python3 -m http.server 8765 -d oyun-son &
SAYFA=kaynak.html node savas_cekim.js sancak 1-25 <çıktı> [W H Sv]      # SAHNE=1: 2B düzlem dökümü, DT0=1: boss depthTest kapalı çekim
```
