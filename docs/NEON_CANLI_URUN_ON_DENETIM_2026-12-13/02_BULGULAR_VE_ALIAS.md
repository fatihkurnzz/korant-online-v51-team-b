# 02 — Bulgular, kök nedenler ve alias eşlemesi

Ürün SHA: `bd6491aca9c1eabffa1282868ceeeb4df7bd1720`. Bu belge yalnız bu denetimde canlı ya da kaynakta doğrulanan bulguları listeler. Aynı kökten gelen tekrarlar ayrı kusur sayılmaz; alias olarak bağlanır.

Kanıt türleri ayrı tutulur:
- **DOĞAL_CANLI**: gerçek Chromium, gerçek HTTP/PG, kurtarma yok.
- **KURTARMALI**: `?tut=0` vb. kurtarma sonrası; doğal FTUE başarısı sayılmaz.
- **FİKSTÜR_CANLI**: PG/HTTP ile hazırlanmış durum, sonra gerçek tarayıcı.
- **KAYNAK**: kaynak analizi.
- **BLOCKED**: denetlenemedi.

## Önem ölçeği
- **P1**: Yeni oyuncu doğal yoldan ilerleyemez.
- **P2**: İşlev bozuk ya da yanıltıcı, ama atlatılabilir.
- **P3**: Küçük yönlendirme veya metin sorunu.

---

## NEON-CANLI-F01 — Öğretici Adım 6 (Kuşan) doğal kilitlenme — **P1, YENİ KÖK**

**Kanıt (DOĞAL_CANLI):** 8/8 karakterde (2 halk × 4 sınıf, 880×406, tr-TR) yeniden üretildi.
- Kayıtlar: `kanit/02_ftue_devam/ftue_8_karakter.jsonl`, `trace_*.json`.
- Ekran görüntüleri: `ftue_equip_softlock_{sancak,ocak}.jpg`.
- Daha önce iki ön koşuda da görüldü: `kanit/02_ftue_sanity*`.
- Neon'un özgün kaydı (`kanit/02_ftue/`, `3fbb1f8`) korunur ve aynı köktür.

**Gözlem:**
1. "Adım 6/12" balonu "Ekipman sekmesine geç." der.
2. Spot ışığı zaten etkin olan **Karakter** sekmesinin üstündedir (`.tabs [data-id="eq"]`; sekme artık "Karakter" adını taşır).
3. Dört `.tblk` perdesi ekranın geri kalanını örter. `#page [data-a="kxPick"]` üzerindeki `elementFromPoint` sonucu `#tut .tblk` olur.
4. Kapat/atla düğmesi yoktur. Yeniden yükleme aynı adıma döner.

**Kök neden (KAYNAK):** `oyun-son/js/ui-kalicilik.js:561-571` eski Karakter düzeninin seçicilerini arar: `[data-a="equip"]`, `.ds[data-s="wr"]` ve `.tabs [data-id="eq"]`. Yeni Karakter ekranı (`ui-kahraman.js`) ise şunları kullanır: `.kx-slot`, `kxPick`, `kxEquip`.
- Delik yalnız etkin sekmede açılır, ayrıca ilerletici hedef bulunmaz.
- `hooks.tutSkip` (`ui-kalicilik.js:758`) yalnız orman sahnesinden çağrılır (`orman.js:179`).

**Alias (aynı kök, ayrı kusur değil):**
- `EQUIP_STEP_STALE_SELECTOR`
- `EQUIP_POINTER_INTERCEPTED_SOFTLOCK`
- Neon `ElSavas` adım 1-2-3-5-6, 242,44 sn kaydı

**Sonrası:** Kurtarma (`?tut=0` + `buyId` ile kuşanma) yapıldıktan sonra adım 7–12, Dev Solucan zaferi, Nessa kartı ve öğretici sonu 8/8 görüldü. Bunlar **KURTARMALI** sonuçlardır; doğal FTUE PASS değildir.

**Fable kabul ölçütü:** `08_FABLE_KABUL_SENARYOLARI.md` FK-01.

## NEON-CANLI-F02 — K11 katmanında öğretici hedefi bulunamıyor — **P2, F01'den ayrı kök (yönlendirme)**

**Kanıt (DOĞAL_CANLI):** Her karakterde 4–5 kez `K11_TUT_TARGET_MISSING` görüldü. Adımlar: 3 (Kapı), 6 (Karakter), 10 (Yetenek), 11 (Görevler).

**Kök neden (KAYNAK):** `ui-kalicilik.js` hedefleri eski dock seçicileridir: `.s2-dock [data-a="party"]`, `.dock [data-a="party"]`, `.s2-savas` vb. Görünür K11 düğmeleri ise `#hud` dışındadır.
- Hedef yoksa ve düğme de yoksa `place()` perde koymaz.
- Sonuç: metin yönlendirmesi vardır ama spot ışığı yoktur.

**Etki:** Adım 3/10/11'de kilit yok; oyuncu metni okuyup ilerleyebiliyor.
- Adım 3 doğal olarak geçildi.
- Adım 10 ve 11 yalnız kurtarmalı akışta geçildi.
- Adım 6'da F01 ile birleşir. Hub tarafında F02 vardır (spot yok); Karakter penceresinde F01 vardır (kilit).
- F01 düzeltilse bile F02 ayrı düzeltme ister.

## NEON-CANLI-F03 — Bran diyaloğunda yanıltıcı öğretici balonu — **P3, YENİ**

**Kanıt (DOĞAL_CANLI + KURTARMALI başlangıç):** `kanit/02_ftue_sanity2/bran_probe*`.

**Gözlem:** Adım 7'de Bran'ın diyaloğu açıktır.
- Sayfa 1–2'de balon "Pencereyi kapat: Küçük Bran sana sesleniyor." der (`hubOr` uzak metni).
- Bu öneriye uyulursa diyalog kapanır ve döngü oluşur.
- Sayfa 3'te balon doğru olarak "Göreve çık'a dokun" der.
- `.tblk` yoktur (blk=0), yani kilit değildir. Yeniden yüklemeden sonra öğretici doğru yönlendirir.

## NEON-CANLI-G01 — Kaldırılmış Çevrimiçi Liste hâlâ erişilebilir — **ALIAS: Antigravity DEV-F-004 / X03**

`onlineOpen` HUD'da ve çekmecede görünür. Bu, 07.12 kullanıcı kararıyla (U-2/K-12/O-4) kapsamdan çıkarılan işlevdir. Yeni kök değildir; DEV-F-004 açık kalır.

## NEON-CANLI-F04 — Menü/Kısayollar öğesi pencereyi açıp modalı üstte bırakıyor — **P2, YENİ**

**Kanıt (DOĞAL_CANLI):**
- Menü → Takvim: 4/4 vaka (`kanit/04_gpt16/gpt_16_canli.json` → `menu_modali_gozlem_NEON_CANLI_F04`).
- Kısayollar → Posta: Sv1 (`kanit/03_kosullu/kosullu_ve_gvlock.json` → `mail_kisayollar_modali_ustte_kaldi: true`) ve Sv25 TR/EN (`kanit/10_ai_studio_canli/ai_studio_canli.json` → `kisayollar_modali_ustte_kaldi_F04: true`, `F04_posta_ustu_modal_{tr,en}.jpg`).

**Gözlem:** Pencere arkada açılıyor, modal üstte kalıyor; oyuncu modalı ayrıca kapatmak zorunda. Arka plandaki pencereye tıklanamıyor.

**Kök neden (KAYNAK):** Menü öğeleri `ACT.<x>`'i doğrudan çağırıyor (`ui-hub.js:683-690`, K11 kısayolları `ui-hub.js:544`). `ACT.calendar`, `ACT.notifs`, `ACT.achs` (`ui-kalicilik.js:137,188,269`) ve `ACT.mail` (`ui-town.js:384`) `openWin` öncesi `closeModal()` çağırmıyor. Bildirimler ve Başarımlar için yalnız kaynak çıkarımıdır.

## NEON-CANLI-F05 — TR modunda pazar satış postasında eşya adı İngilizce — **P3, YENİ (AIS-ESY-10 ile ilişkili)**

**Kanıt (FİKSTÜR_CANLI + HTTP/PG):** `kanit/10_ai_studio_canli/` — gerçek `market.sell` + `market.buy` (izole saat +4 gün, hesap yaşı kapısı için). TR arayüzde posta: "Satıldı: **Short Sword** +1"; EN: "Sold: Short Sword +1".

**Kök neden (KAYNAK):** Posta metni sunucuda yazılıyor: `shared/world.js:226,258` `Satıldı: ${itemName(...)}`; `itemName` (`shared/items.js:722`) taban (İngilizce) adı kullanıyor. İstemci yalnız "Satıldı: {0}" kalıbını çeviriyor; eşya adı TR dil katmanından (`adlar-tr.js`) geçmiyor. Kullanıcı kararı "TR seçiliyken her şey Türkçe" ile çelişir.

## NEON-CANLI-F06 — EN modunda "Topuz" silah türü "Bun" olarak çevriliyor — **P3, YENİ**

**Kanıt (DOĞAL_CANLI, hesap fikstürü):** Ansiklopedi → Eşyalar, EN: silah türleri listesinde "Topuz" → **"Bun"** (`kanit/10_ai_studio_canli/codex_esya_en.jpg`, `ai_studio_canli.json` → `esyalar_ornek`). "Çift El Topuz" doğru ("Two-Handed Mace").

**Kök neden (KAYNAK):** `js/i18n/en-ui.js:543` saç modeli sözlüğünde `'Topuz': 'Bun'`; sözlük düz anahtarlı olduğu için silah türü "Topuz" da aynı karşılığı alıyor.

## NEON-CANLI-F07 — Ansiklopedi'de etkinlik bosslarının türü yanlış — **P3, YENİ (AIS-PVE-01/02 ile ilişkili)**

**Kanıt (DOĞAL_CANLI + KAYNAK):** Ansiklopedi → Canavarlar, TR/EN: Kül Ağası Karadun "Klan avı yaratığı / Clan Hunt creature" olarak etiketli (`ai_studio_canli.json` → `canavar_filtreleri`). Karadun yalnız Dünya Baskını bossudur (`shared/baskin.js:15`; 07 koşusunda "Dünya Baskını · Kül Ağası Karadun").

**Kök neden (KAYNAK):** `js/ui-esya.js:133` `mobKind`: `boss && event` → her zaman "Klan avı yaratığı". `event: true` taşıyan bosslar: Dev Solucan (öğretici, `modes.js:392`), Tepegöz (klan avı — doğru), Lav Yürek (Kristal Nöbeti, `nobet.js:29`), Karadun (Dünya Baskını). Dev Solucan ve Lav Yürek için yalnız kaynak çıkarımıdır.

## DEV-F-006 (Antigravity) — #gvlock öğretici ormanının altında — **ALIAS, yeniden üretildi**

- Görsel/katman: `kanit/03_kosullu/dev_f006_gvlock_under_p26orman.jpg` (kilit z 25, orman z 45; ekran ortası orman katmanında). 09 koşusunda da ekran ortası `p26o-bg`.
- Sunucu tarafı (09, DOĞAL_CANLI iki istemci + HTTP/PG): eski oturumdan giden istek **409**; PG `tut` değişmedi. Yani etki yalnız görsel/katman; veri bozulması gözlenmedi.
- Yeni kök değildir; Antigravity DEV-F-006 açık kalır.

## GPT 16 kimlik — canlı sonuç ve alias eşlemesi

Ayrıntı: `04_GPT_16_BULGU_CANLI.md`. Aynı kök birleştirmeleri:

| GPT kimliği | Canlı sonuç | Kök/alias notu |
|---|---|---|
| P8U-001 | Teknik Gate 1 kanıtlı; parite/yönetişim açık | Gate 1 (`kanit/01_ilk_kontrol/gate1_rapor.json`) |
| P8U-002 | DOĞRULANDI | Takvim "Git" yönlendirme kökü; P8U-006 ile aynı aile (yanlış sekme hedefi) ama ayrı çağrı yeri |
| P8U-003 | Canlıda üretilemedi (±30 dk); ±2 sn AÇIK | — |
| P8U-004 | Yönetişim açık | Opus4 katkı şerhleri |
| P8U-005 | DOĞRULANDI | — |
| P8U-006 | KISMEN DOĞRULANDI (m03, m38) | P8U-002 ile aynı aile |
| P8U-007 | DOĞRULANDI | Keşif kimliği doğrulanmıyor (`kesif.claim`, `kesif.cancel`) |
| P8U-007-CANCEL | P8U-007 takma adı | Ayrı kök değil |
| GPT2-001 | Canlıda üretilemedi | Kaynak riski açık |
| GPT2-002 | DOĞRULANDI (tam sohbet) | — |
| GPT2-003 | DOĞRULANDI | — |
| GPT2-004 | DOĞRULANDI | — |
| GPT2-005 | DOĞRULANDI | 60 satır kesimi kökü; GPT2-007 ile aynı aile (kesim sonrası süzgeç) |
| GPT2-006 | DOĞRULANDI | — |
| GPT2-007 | DOĞRULANDI | GPT2-005 ile aynı aile; ayrı çağrı yerleri (`world.js:309-311`, `rankper.js:80-81`) |
| GPT2-008 | DOĞRULANDI | — |
| GPT2-009 | Canlıda üretilemedi (DOM) | Kaynak riski açık |

## Koşucu kaynaklı olup ürün kusuru SAYILMAYANLAR

- 07'de ilk koşudaki `battle-too-fast` retleri: izole saat sabitken gerçek bekleme sunucu saatini ilerletmiyordu (koşucu düzeltildi, ürün koruması doğru çalışıyor).
- 07 `clan.hunt diff=1` → `hunt-started`: av başladıktan sonra kademe değişimi ürün kuralı ("kademe yarın değiştirilebilir").
- 07 `title.set` → `title-locked`: fikstür unvanı kazanmamıştı; başarı yolu ölçülmedi (AÇIK).
- 10 ilk koşuda `bad-price`: koşucu fiyatı ürünün fiyat bandı dışındaydı.
