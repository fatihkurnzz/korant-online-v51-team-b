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

---

(Sonraki bölümler koşucu 02b2/03/04/05/06/07/09 sonuçlarıyla eklenir.)
