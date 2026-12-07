# B3 son5 — hedefli iki düzeltme (Kristal_Nobeti olay bandı, Bagimsiz_Canta Seçili Eşya)

Depo /home/user/korant-online-v51-team-b, dal team-b/batu-devam (HEAD a6fab73, commit yok). Çekimler kaynaktan (8765, `tools/p35/cek.js`, dpr 1). Paket üretilmedi, git yazma yok.

## 1. Kristal_Nobeti — ZORUNLU RET kapandı (iki halk, 880×406 ve 667×375)
**Neden:** "Lav Yürek geldi · Ateş direnci önemli" bandı (`ui-nobet.js`, `D.bossReady` iken `.nb-st` içindeki `.nb-boss`) orta sütunda yaklaşık 36 px yer alıyordu. 667'de 2. ızgara satırı uzayınca sol listedeki son kural, "Sıradaki nöbet" plakası ve sağdaki Yeşil Sandık'ın son satırı ilk görünümün altında kalıyordu. Kayıtlıyken açılan "Nöbete gir" + parti payı çubuğu durumunda da "Güçlendirme" satırı kesiliyordu.
**Düzeltme (yalnız CSS, `oyun-son/css/b3-g2.css` sonu, "5s-Kristal Nöbeti"):** bant akıştan çıkarıldı. `.nb` konumlandırıldı, `.nb-st.run` statik kaldı. Bant artık üst afişin sağ alt köşesinde, sahne görselinin üstünde duruyor: 880'de `top:84px`, 667'de `top:71px`, `translateY(-100%)`. Afiş yüksekliği sabit (92/78 px). Bandın genişliği başlık yazısının sağında kalacak biçimde sınırlı (880: `49% - 18px`, 667: `43% - 14px`). Bant gerekirse iki satıra sarılıyor, metin kısaltılmıyor. Kızıl zemin, turuncu kenar ve parıltı var. Yazı 13/12 px (667: 12/11,5 px).
**Benzetim (`son5/l_nb.js`):** pencerenin `load()` işlevi sarıldı ve gerçek `nobet.view` verisinin üstüne faz ile olay yazıldı (5 sn'lik tazelemede de korunuyor). Denenen durumlar:
- `run_bant`: sürüyor, 13. dk, Dalga 48/55, Lav Yürek, kayıtsız
- `run_bant_kayitli`: Lav Yürek + kayıtlı + parti payı + "Nöbete gir"
- `run_bantsiz`, `run_bantsiz_kayitli`
- `reg` (Katıl), `reg_kayitli` (Kaydı bırak), `wait`

**Ölçüm (`son5/kes.js`):** her durumda `.nb-rules span`, `.nb-st > *`, `.nb-sira > *` ve sandık satırları `#page` içinde kaldı mı, bant afişin içinde mi, bant `.nb-hd` yazısıyla kesişiyor mu, en küçük yazı kaç px, bunlara bakıldı. 4 kombinasyon × 7 durumun hepsinde KESİK 0, BANT AFIŞ DIŞINDA 0, ÇAKIŞMA 0, en küçük yazı 11 px. Denetimin gerçekten yakaladığı da doğrulandı: eski düzen geri enjekte edilince (`l_val.js`) ret metnindeki 4 kesik bulundu ("Parti hedefi… %10'u", plaka, 04:44, "Kayıt … açılır").
**En uzun bant metni:** EN "Lava Heart has arrived · Fire resistance matters" iki satıra sarılıyor. Afiş içinde kalıyor, başlık yazısına binmiyor, alttaki içerik kesilmiyor (`kanit/m_en.jpg`). TR metin 4 kombinasyonda tek satır.
**OLCE (dokunma):** 4 kombinasyon × 7 durumda boş. Gerçek veriyle (`Kristal_gercek`) de boş.
**Tahmin:** ret kalkar. Puan Tur 5 bandsız hâline eşit ya da biraz üstünde (bant artık afişte bir olay duyurusu olarak duruyor).

## 2. Bagimsiz_Canta — "Seçili Eşya" yarım stat satırı kapandı
**Neden:** `.ivbody` esnek yükseklikte kayıyordu. 667'de 3. stat satırı ("Hız +6") ▾ ipucunun altında yarım kalıyordu, 880'de de bazı eşyalarda aynısı oluyordu (Kuşak "Hız +10", Yüzük "Hız +4", Kolye "Hız +5").
**Düzeltme:** gövde, görüntü alınıp ölçüldükten sonra sığan son TAM satırın altında kesiliyor (Sohbet `fitRows` / Pazar `pzOlc` yaklaşımı). Satır adayları: `.ivhead, .ivmeta, .cmpl, .esx > *, .sbx > *, .stx > *`. Kalan boşluk ▾ ipucuna kalıyor, düğmeler panelin dibinde (`margin-top:auto`). Kesilen gövdede alt solma maskesi kalkıyor. ▾ ipucu (kaydırma zaman çizgisi) olduğu gibi duruyor.
- **Dosya notu:** çanta `js/ui-envanter.js` içinde (`itemCard`) çiziliyor ve bu dosya yazma iznimde YOK. Ölçücü bu yüzden izinli `js/ui-esya.js` dosyasına kondu. Bu dosya `ui.js` ile her zaman yükleniyor. Ölçücü kendi kendine çalışıyor: `#win` üzerinde bir MutationObserver var, rAF ile tetikleniyor, `resize`'da yeniden ölçüyor. Yalnız `#win[data-scr="canta"] .ivside .ivinfo > .ivbody` üzerinde iş görüyor (Pazar, Örs ve kx-card modalı etkilenmiyor). Node ortamında `document`/`MutationObserver` yoksa hiçbir şey yapmıyor.
- **Öneri (entegratöre):** bu bloğu `ui-envanter.js` içine, çanta çiziminin hemen ardına taşıyın (ör. `redrawBag` ve `ACT.bag` render sonrası `requestAnimationFrame(ivFit)`). Davranış aynı kalır.
- CSS: `oyun-son/css/b3-g1.css` sonu (`.ivbody.ivfit`: esnemez, `border-box`, maske yok; `.ivinfo:has(> .ivbody.ivfit) > .ivacts { margin-top:auto }`).
**Deneme:** 7 eşya (Kabuk Savaşçı Miğfer +7, Ak Dirim Kuşağı +8, Ebedi Rün Yüzüğü +2, Atiklik Tılsımı +2, Kabuk Savaşçı Eldiven +7, Kızıl Kurt Kolye +2, Mezar Küpesi +2), farklı direnç rozeti ve set/yan stat düzenleriyle, 4 kombinasyonda. `son5/bkes.js` (alt kenarı >1 px kesen satır) sonucu: TR 0 yarım, EN 0 yarım. Görsel montajlar `kanit/mb_*.jpg`.
**OLCE:** 4 kombinasyonda boş.
**Tahmin:** sınırdaki kusur kalkar.

## 3. Gerileme kontrolü (4 kombinasyon, OLCE boş)
Pazar (Satın al), Tüccar Halvor, Örs, Kristal (gerçek veri, bant yok) ve Kristal'in kayıt/bekleme fazları görüldü (`kanit/mr_*.jpg`, `kanit/m1_*.jpg`). Gerileme yok.
Not (bu değişiklikten bağımsız, önceden var): ocak 880 Pazar'da "Seçili Eşya" gövdesinde ▾ ipucunun altında yarım bir satır görünüyor (`kanit/mr_ocak880.jpg`). Bu `ui-town.js` alanı olduğu için dokunmadım.

## Değişen dosyalar
- `oyun-son/css/b3-g2.css` (+18 satır, sona)
- `oyun-son/css/b3-g1.css` (+4 satır, sona)
- `oyun-son/js/ui-esya.js` (+20 satır, sona; `node --check` `son5/ui-esya.mjs` GEÇTİ). Kilit: `K/kilit5/ui-esya.js` (sahip son5).
- `ui-nobet.js` değişmedi.

## Yeni görünür dizgi
YOK. Yalnız yorum satırları ve CSS eklendi. Mevcut "Lav Yürek geldi" / "Ateş direnci önemli" düğümleri aynı.

## Ortak dosya isteği
`js/ui-envanter.js`: `ui-esya.js` sonundaki ivFit bloğunu taşıyın (isteğe bağlı, işlev aynı).

## Kanıt
`/tmp/claude-0/s/353143847047/scratchpad/b3/son5/kanit/` dizini:
- `Kristal_bant_<halk>_<WxH>.png`, `Kristal_bant_kayitli_*`, `Kristal_bantsiz_*`, `Kristal_kayit_*`
- `Canta_<halk>_<WxH>.png`
- montajlar `m1_*.jpg`, `mb_*.jpg`, `mr_*.jpg`, `m_en.jpg`
- yakın kırpım `k1_ocak667_bant.png`

Ham çekim ve ölçümler: `son5/son/` (OLCE), `son5/k1/` (kesik denetimi), `son5/ken/` (EN bant), `son5/b3/` ve `son5/ben/` (çanta TR/EN). Öncesi: `son5/once/`, `son5/b0/`.
