# B3 Dalga 1 — Rev2 Toplu Çekirdek Teslimi ve Checkpoint (Neon)

- **Tarih:** 4 Aralık 2026
- **Düzeltme Dalı:** `team-b/b3-dalga1-rev2` (dondurulmuş `team-b/b3-dalga1` @ `bc7ed84` üzerinden ayrı dal; Dalga 2–3 hazırlık dalı `team-b/b3-dalga2-hazirlik` @ `2b09488` %100 korundu)
- **Dayanak:** GPT `07e6422` (`B3_DALGA1_NIHAI_RET_VE_TOPLU_DUZELTME.md`) · Sonnet `1a9b3d9` (`B3_NIHAI_BAGIMSIZ_CEKIRDEK_DENETIMI.md`)
- **Tek Kaynak Değişikliği:** `oyun-son/css/p35-kit.css` (`?p35=0` tam rollback uyumlu, `esbuild` 0 uyarı, `index.html` / `pk-*` / JS / B2 / A / B4-B5 dokunulmadı)
- **Yayın Manifesti:** [`b3_dalga1_kanit/rev2/PUBLICATION.sha256`](./b3_dalga1_kanit/rev2/PUBLICATION.sha256) — doğrudan `yayin.mjs kopya` çıktısı üzerinden **487 dosya** (eski 991 kaynak listesi farkı giderildi)

## 6 Çekirdek Ekran Toplu Revizyon Özeti
1. **Çanta (`P35-009` Elentha / `P35-010` Kragmir):**
   - Referans hiyerarşisine geçildi: **solda eşya ızgarası (`.ivmain`)**, **sağda seçili eşya ve işlemler (`.ivside`)**.
   - Tüm çözünürlüklerde **2 sütunlu eylem düzeni** (`>=44×44`, 5. düğme tam genişlik): `Forge at the Anvil`, `List on Market`, `Örs'te bas`, `Pazara koy` **0 taşma / 0 kırpılma**.
   - 6 filtre sekmesi (`Hepsi/Silah/Zırh/Takı/Boşta/Kuşanılı` & `All/Weapon/Armor/Jewelry/Unequipped/Equipped`) `667×375 EN` dâhil ilk karede **6/6 tam görünür**.
   - Kompakt pencere + hafifletilmiş perde ile başkent sahnesi görünürlüğü artırıldı; `v2` 9-slice çerçeve + `v3` köşe süsleri + `v5` iç kart çerçevesi + seçili yuva halkası bağlandı.
2. **Büyük Örs (`P35-019` Elentha / `P35-020` Kragmir):**
   - Gerçek iç mekân (`.icm-bg`) ve **Mekânı gör** (`.icm-goz`, `44×44`) korundu.
   - Portrait `412×915` ve dar ekranlarda `.wres` kaynak sayaçları (`overflow: visible`, kompakt rozet/başlık) **7/7 eksiksiz görünür (0 kesilme)**.
   - Ocak sahnesi + dövme platformu + ayrışmış başlık/oran (`.ors-line`), maliyet (`.ors-cost`), kural notu (`.arisk`) ve `667×375 EN` dâhil kaydırmasız tam görünür `ONAYLA / İPTAL / ÖNİZLEME` (`44×44`) düğmeleri.
3. **Savaş Sonucu — Zafer / Yenilgi (`P35-089` Elentha / `P35-090` Kragmir):**
   - `max-height: calc(var(--lh) - 10px)` + `margin-top: 0` + sıkılaştırılmış üst/kart/ek ritmiyle Elentha `412×915 TR` (eski `34,70 px`) ve `880×406 EN` (eski `41,83 px`) taşmaları tamamen giderildi; **0 px taşma**, tüm etkin dokunma hedefleri **`>=44×44`**, `Level up` + `Zone control` satırları eksiksiz görünür.
   - Büyütülmüş kanatlı zafer arması + çevre ışığı, `v5` 9-slice zafer/yenilgi çerçeve ve dikey ödül kartı ayrımı, parlak `Devam` hero CTA ve soğuk gümüş/kurşun gerçek yenilgi kimliği.

## Doğrulama Sonuçları (Bağımsız `geometry.cjs` / `vis.cjs` / `son-hedefli.mjs`)
- **Çanta & Örs (`12/12` bağlam — `sancak/ocak` × `880×406, 667×375, 412×915` × `tr/en`, `412×915` döndürülmüş padding negatif kontrolü dâhil):** `12/12` **`small: 0, clip: 0, tclip: 0, leak: [], errs: []`** ([`rev2/dom/vis_all12.log`](./b3_dalga1_kanit/rev2/dom/vis_all12.log)).
- **Gerçek Zafer (`win/sancak/412x915/tr`, `win/sancak/880x406/en`):** Her iki eski P1 taşma bağlamı **`PASS`** ([`rev2/live/`](./b3_dalga1_kanit/rev2/live/)).
- **Gerçek Yenilgi (`loss/sancak/412x915/tr`, `loss/ocak/667x375/tr`):** Görsel ve yerleşim doğrulandı (sıfır ödül, gri arma, tam görünür düğmeler).
- **Referans Provenans Notu:** Bağımsız denetimde doğrulandığı üzere 6 özgün `1536×864` JPG devir manifestiyle `6/6` SHA-256 eşleşmektedir; eski CSV `.png` baytları mevcut repoda bulunmadığından görsel karşılaştırma yetkili devir JPG'leri esas alınarak yürütülmüştür.

## Yeni Oturum / Bağımsız Denetim İçin Devir
- **Bağımsız ACCEPT bekleniyor.** Dalga 2 canlı uygulamasına geçilmedi.
- Kabul sonrası sıradaki adım: `team-b/b3-dalga2-hazirlik` (`2b09488`) dalındaki Dalga 2–3 hazırlıklarını bu onaylı çekirdek üzerine rebase edip canlı uygulamaya geçmek.
