# Hızlı Av jetonu (token) — onaylı kaynak araştırması (09.12.2026; geliştirici incelemesi, kabul değil)

**Sonuç: onaylı kurallar jeton için hiçbir KAYNAK tanımlamıyor. Kod değişikliği yapılmadı; kaynak uydurulmadı.** Bu bir ürün kararı açığıdır.

## Kanıt
Onaylı tek bağlayıcı uygulama talimatı: nihai uygulama paketi `FABLE_UYGULAMA.md` (09.12.2026; sha256 `aa2218cf…7d56`, paketin `SHA256SUMS.txt` satır 50 ile aynı).
Paket depoda değildir; entegratör oturumunun çalışma alanındaki kopyadan okundu (`…/scratchpad/nihai/`).

| Kaynak | Satır | İçerik |
|---|---|---|
| `FABLE_UYGULAMA.md` | 6 | "Başarılı Hızlı Av sonrası normal savaş ve Hızlı Av için ortak 300 saniye bekleme; beklemeyi **1 takas edilemez token** veya Premium günlük 3 birikmeyen ücretsiz hak ile kaldırma. Bekleme yokken hak tüketme." — jetonun **nereden kazanıldığı yazmıyor**. |
| `FABLE_UYGULAMA.md` | 20 | "**Yeni bir ürün kuralı, ödeme yöntemi veya ödül kaynağını onaylanmış varsayma**; uygulanabilir mevcut kaynakları esas al, çözülemeyen ürün kararı varsa açıkça kaydet." |
| `02_TEKNIK_HAZIRLIK/ENTEGRASYON_KONTROL.md` | 6 | "token envanteri … Token/hak yalnız aktif beklemeyi başarılı kaldırmada bir kez düşer." — yalnız tüketim kuralı; kaynak yok. Dosya kendini "ek ürün kuralı değildir" diye tanımlar. |
| `03_ARSIV/DANISMA_KAYDI/KORANT_V51_DANISMA_SONUC.md` | karar matrisi "Token / Premium" | "1 token, takas yok; günlük 3 Premium hak, devretmez" — kaynak yok. (Danışma kaydı; ürün talimatı değil.) |
| Özgün sanat paketi `…HIZLI_AV_VE_KESIF_GRAFIK_PAKETI.zip` `05_RAPOR_VE_MANIFEST/MANIFEST.json` satır 247 | | Token ikonunun kullanım yeri "Envanter + Hızlı Av paneli" — yalnız gösterim yeri. |
| `…SEFER_HARITASI_VE_REV03_NIHAI_PAKETI.zip` `TESLIM_RAPORU_REV03.md` satır 17 | | Mockup'ta "`1 Token Kullan (4)`" örnek sayısı. Talimat: "Mockup'lardaki … sayı, kota ve bonusları kopyalama". |
| Depo: `docs/B_KOORDINASYON/**`, `CLAUDE.md`, `FABLE_DEVIR_BASLA.md`, REV03 planı | — | "token/jeton" + Hızlı Av geçen tek kayıt devir raporunun açık maddesi (`kanit_neon/FABLE_DEVIR_2026-12-09.md` §8 "Açık kalanlar" 3) ve `KATKI_MATRISI.json:193`; kaynak tanımı yok. |

## Koddaki durum (değiştirilmedi)
- `oyun-son/shared/state.js:56` `avTok: 0` (yeni/eski kayıt varsayılanı). `oyun-son/shared/kesifops.js:107` `quick.skip via:'tok'` jetonu **yalnız düşürür**; `shared/` içinde `avTok` artıran işlem yok (`grep -rn avTok oyun-son/shared` → 4 satır: state.js:56, kesifops.js:87/107/111).
- Tüketim kuralı onaylı kurala uygun ve testli: `test/birim/kesif_hizliav.mjs` 122 denetim geçti (rc=0; `birim_kesif_hizliav.txt`): bekleme yokken düşmez (`hav-nocd`), jeton yokken `no-token`, 8 eşzamanlı istekte tek düşüş.

## Arayüzde yanıltıcı/boş kalan (yalnız bildirim; `ui-kesif.js` entegratörün dosyası, dokunulmadı)
1. `oyun-son/js/ui-kesif.js:131` — bekleme sırasında düğme: "Bekleme mm:ss / **Kaldır · Token: 0**". Jeton kazanılamadığı için Premium olmayan oyuncuda düğme **her zaman devre dışı**; "Kaldır" vaadi hiçbir zaman gerçekleşemez.
2. `oyun-son/js/ui-kesif.js:209` — Avantajlar panelinde Hızlı Av satırı: "… · **Token: 0**" (hep 0).
3. `oyun-son/js/ui-kesif.js:147` ve `en-ui.js:4843` — "Token kullanıldı: bekleme kalktı." metni oyuncu için erişilemez yol.
4. Rehber'de Keşif/Hızlı Av maddesi yok (NI-3 V7; `../ni3_k3_k4/`).

## Kullanıcı kararı gereken seçenekler (hiçbiri uygulanmadı; öneri sırası yok)
- (a) Jeton için onaylı bir kaynak tanımlanır (hangi mevcut sistemden, kaç adet, tavan) → `shared/` + TR/EN + birim testiyle uygulanır.
- (b) Kaynak tanımlanana dek jeton düğmesi/sayacı arayüzde gizlenir (kural ve kayıt alanı kalır; yalnız Premium hakkı görünür).
- (c) Jeton özelliği kapsamdan çıkarılır (danışma kaydındaki Opus görüşü; ürün kararıdır).
Karar gelene kadar gerçek davranış: Premium olmayan oyuncu 300 sn beklemeyi kaldıramaz; Premium oyuncu günde 3 kez kaldırır.

## Ek (10.12.2026) — jeton kaynağı tanımlandı ve uygulandı (geliştirici uygulaması + geliştirici testi; bağımsız kabul DEĞİL)
Karar (entegratör; kullanıcı talimatı "eksiği gider, ara onay isteme"): yukarıdaki (a) seçeneği. **Kaynak = günlük görevlerin toplu ödülü.**
Bu, onaylı pakette yazılı bir kural değildir; açık kalan ürün kararını kapatan entegratör kararıdır ve öyle kaydedilir.

| Kural | Değer | Yer |
|---|---|---|
| Sabit | `HIZLI_AV_JETON = { kaynak: 'gunluk_tum', n: 1, tavan: 5 }`, `havTokGain(p)` | `oyun-son/shared/content.js` (QUEST_ALL'ın altı) |
| Veriliş | `quest.bonus` (günlük toplu ödül) alınırken +1 `p.avTok`; sonuçta `avTok`, `avTokCap`, `avTokNow` | `oyun-son/shared/daily.js` |
| Tavan | 5; tavandaysa token verilmez, ödülün geri kalanı (15 Yakut) verilir ve ödül alınmış sayılır. Tavan üstü eski/elle kayıt kırpılmaz | aynı |
| Başka kaynak / takas | yok: `shared/` içinde `avTok` yalnız content.js (kural), daily.js (kaynak), kesifops.js (harcama), state.js (varsayılan 0) dosyalarında geçer | test 6. bölüm |
| Harcama | değişmedi (`quick.skip via:'tok'`, kesifops.js; bu görevde dokunulmadı) | — |

Arayüz (TR + EN): Görevler › Günlük toplu ödül satırında "+1 Hızlı Av Tokeni" önizlemesi (tavandayken "Token tavanda (5/5): verilmez" notu);
ödül bildirimi "+ 15 Yakut, 1× Hızlı Av Tokeni"; Rehber › Görevler tablosu ve yeni "Keşif ve Hızlı Av" bölümü kaynağı ve tavanı sabitten okur.
`ui-kesif.js` değiştirilmedi: mevcut "Token: N" metinleri artık gerçek değeri gösterir (terim "Token" korundu; EN "Token").
Yukarıdaki "Arayüzde yanıltıcı/boş kalan" 1–4 maddeleri bu ekle kapanır.

Kanıt:
- `test/birim/hizliav_jeton.mjs`: **40 denetim geçti** (rc=0): ödülle +1; görevler bitmeden/tek tek görev ödülünde token yok; ikinci talep `claimed`; 8 eşzamanlı
  talepte tek token; ertesi gün yeniden (birikir); tavanın altında +1 → 5; tavanda 0 + ödülün kalanı; tavan üstü kayıt; uçtan uca
  toplu ödül → Hızlı Av → 300 sn ortak bekleme → tokenle kaldırma → yeniden av; başka kaynak olmadığı (kaynak taraması).
- `test/birim/kesif_hizliav.mjs` (dokunulmadı): 158 denetim geçti (bu çalışma ağacında, başka görevlinin süren değişiklikleriyle).
- Gerçek Chromium (Playwright, `kaynak.html`, 880×406 dpr 2, Elentha, TR ve EN): `ekran/{tr,en}/*.webp` (880×406; betik `ekran/tur.js`), `ekran/{tr,en}/sonuc.json`. Akış: yeni karakter →
  Rehber bölümü → Görevler önizleme → (yalnız günlük SAYAÇLAR yerel kayıtta hedefe getirildi: test fikstürü) → görev ödülleri ve toplu ödül arayüz düğmeleriyle
  alındı → kayıt `avTok: 1` → Avantajlar paneli "Token: 1". JS/konsol/ağ hatası 0.

Sınırlar: (1) Paketli yayın (`index.html` + `js/pk-*.js`) yeniden üretilmedi (`tools/paket/paketle.mjs` entegratörde); tarayıcı doğrulaması kaynak kipindedir.
(2) Bekleme sırasında hazırlık ekranındaki "Kaldır · Token: N" düğmesi tarayıcıda tıklanarak denenmedi (kuralı birim testi kapsar). (3) Tokenin ekonomiye etkisi
(günde en çok 1 bekleme kaldırma, 5 birikim) ölçülmedi; değerler ilk değerdir. (4) Düşük seviyede "gerekli görev" sayısı 6'dan azdır (mevcut dönem muafiyeti);
toplu ödül ve token o durumda da gerekli görevler bitince verilir — mevcut `periodBonusReady` kuralı, değiştirilmedi.
