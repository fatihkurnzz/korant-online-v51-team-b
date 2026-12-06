# B3 Tur 5 — grup ajanı talimatı (Batu)

Önce `/tmp/claude-0/s/353143847047/scratchpad/b3/TUR4_BATU.md` ve onun işaret ettiği `TUR3_BATU.md` + `TALIMAT3.md` + `RUBRIK.md`'yi oku: dosya sahipliği, yasaklar, ortam, çekim/ölçüm AYNEN geçerli. Aşağıdakiler üstüne gelir (K = /tmp/claude-0/s/353143847047/scratchpad/b3).

## Tur 4 sonucu (bağımsız; 108 ekran)
Ortalama 83,94; ≥85: 58; zorunlu ret 12 (2'si Karakter_Ustalik = kullanıcı kararı, 1'i Yükleme arması = kullanıcı kararı; DOKUNMA). Kalan 9 ret hep 667×375'te yarım satır/çakışma. Bu tur DAR ve HEDEFLİ: iyi olan ekranı bozma; ≥85 ve retsiz ekranlara ancak açık bir kusur için dokun.

## Girdilerin
- Bulgular (TEK kaynak): `K/t4_puan/grup5_<G>.json`.
- Çiftler (üst = P35 hedef, alt = Tur 4 oyun 880×406): `K/t4_kabul/cift4/<Ad>.jpg`; 667: `K/t4_kabul/cek/<Ekran>_<sancak|ocak>_667x375.jpg`. Bunlar GÜNCEL koddur (Tur 4'ten beri kaynak değişmedi).
- Önceki raporun: `docs/B_KOORDINASYON/kanit_fable/b3/tur4/raporlar/g<G>_tur4_RAPOR.md`.
- Çalışma dizinin `K/g<G>/t5/`, rapor `K/g<G>/RAPOR5.md`. Kilit dizini `K/kilit5/` (`mkdir K/kilit5/ui-X.js`).

## Öncelik
1. Her `zorunlu_ret` (Karakter_Ustalik ve Ortak_Yukleme arması HARİÇ). 4 kombinasyonda AÇILMIŞ görüntüyle doğrula. 667'de yarım satır kuralı: liste/ızgara yüksekliğini tam satıra yuvarla (Tur 4'te Sohbet için `ui-social.js fitRows()` örneği) ya da düzeni değiştir; çakışan öğeyi yeniden yerleştir.
2. Puanı <85 ekranlarda `yerlesim` kusurları, büyük `dusum` önce. Gerçek oyun verisiyle kurulabilen eksik hiyerarşi öğelerini kur; veri yoksa kurma, raporla.
3. 85–89 → 90 yalnız risksiz küçük düzeltmelerle.
- Ürün kararı / B2 / yeni grafik gerektirenleri YAPMA; raporda "V15" ya da "B2/kullanıcı kararı" altında yaz.
- Kabul çekimi PAKETTEN ve betikle (`tools/p35/b3_cek.js`) alınır: düzeltmen sayfa yeniden yüklenip ekrana doğrudan girildiğinde ve farklı kaydırma konumunda da tutmalı. Savaş HUD dalga afişi gibi zamana bağlı öğelerde her dalga/afiş metni uzunluğunda çakışma olmamalı.

## Rapor (RAPOR5.md + son mesaj, kısa)
1. Ekran × halk: yapılan, hâlâ açık (neden), dürüst tahmin, ret durumu, OLCE (4 kombinasyon).
2. Değişen dosyalar + kilitler. 3. Ortak dosya istekleri (dosya + TAM değişiklik). 4. Yeni/değişen görünür TR dizgiler (aynen). 5. Çekim durumu notları. 6. V15 / B2 / kullanıcı kararı kalanları. 7. Kapatılan retler → kanıt görsel yolları.
