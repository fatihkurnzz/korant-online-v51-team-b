# B3 Tur 4 — grup ajanı talimatı (Batu, 06.12.2026)

Önce `/tmp/claude-0/s/353143847047/scratchpad/b3/TUR3_BATU.md` dosyasını ve işaret ettiği `TALIMAT3.md` + `RUBRIK.md`'yi oku: dosya sahipliği, yasaklar, kilit kuralı, ortam, çekim/ölçüm ve rapor biçimi AYNEN geçerli. Aşağıdakiler onun üstüne gelir (K = /tmp/claude-0/s/353143847047/scratchpad/b3).

## Tur 3 sonucu (bağımsız puanlama; 108 ekran)
Ortalama 82,35; ≥85: 43; zorunlu ret: 25. Önceki tur ajanlarının kendi tahminleri İYİMSERDİ: özellikle 667×375'te kesilen metin/ızgara/sekme yazıları ve paketlenmiş oyundaki dokunma ihlalleri gözden kaçtı. Bu turda her "düzeldi" iddiası 4 kombinasyonun (iki halk × 880×406, 667×375) AÇILMIŞ görüntüsüne dayanmalı.

## Girdilerin
- Güncel bulguların (TEK kaynak): `K/t3_puan/grup4_<G>.json` (`bulgular[]`: ekran×halk başına `puan`, `alt`, `zorunlu_ret`, `kusurlar[]` — `tur: yerlesim` senin işin; `tur: grafik` → önce mevcut varlıkla çözülebilir mi bak, değilse V15'e raporla).
- Güncel çiftler (üst = P35 hedef, alt = TUR 3 oyun 880×406, paketten): `K/t3_kabul/cift3/<Ad>.jpg`; 667: `K/t3_kabul/cek/<Ekran>_<sancak|ocak>_667x375.jpg`. NOT: bunlardan SONRA ortak katman (aşağıda) değişti; ilk işin ekranlarını şimdiki hâliyle yeniden çekmek.
- Önceki raporun: `docs/B_KOORDINASYON/kanit_fable/b3/tur3/raporlar/g<G>_tur3_RAPOR.md`.
- Kullanılmayan MEVCUT varlıklar (yeni grafik istemeden önce bunları dene): `docs/B_KOORDINASYON/kanit_fable/b3/V15_IHTIYAC_LISTESI.md` → "koşullu ek" (A01…A21) içinde grubunun ekranlarına düşen satırlar (ör. Kader Çarkı gövde/merkez/ibre, parşömen sayfa, ödül sandıkları, sezon madalyası, kemerli karakter kartı, örs ocağı sahnesi, yetenek bağlantı çizgileri; Yakut Al paket görselleri `gp-p27-yakut.js` içinde büyük hâliyle var). Varlık CSS değişkeni/sınıfı olarak erişilebiliyorsa kullan; erişmek için yasak bir dosyada (ui-core.js, kaplama/yükleyici, kaynak.html) değişiklik gerekiyorsa TAM değişikliği "ortak dosya isteği" olarak yaz.
- Çalışma dizinin `K/g<G>/t4/`, rapor `K/g<G>/RAPOR4.md`. Kilit dizini `K/kilit4/` (yeni tur, kilitler sıfırlandı; kural aynı: `mkdir K/kilit4/ui-X.js`).

## Ortak katman bu turda DEĞİŞTİ (tekrar etme, bozma)
Entegratör `css/b3-fable.css` (ve gerekirse `ui-core.js`) içinde ortak düzeltme yaptı; özeti `K/ortak4/OZET.md` dosyasında — ÖNCE ONU OKU. Kapsadıkları: pencere arkası karartma/sahne görünürlüğü, başlık plakası hizası, pencere tepe halk arması, Kragmir ortak panel/yuva paleti, kaydırma ipucu. Bunlar için kendi dosyana yeni kural yazma; ortak katmanla çakışan/çift arma yapan eski kuralın varsa KENDİ dosyanda düzelt. Ortak katmanın senin ekranında yarattığı bir bozulma görürsen kendi seçicinle telafi et ve raporla.

## Öncelik
1. `zorunlu_ret` dolu her ekran (Karakter_Ustalik HARİÇ — dokunma). Her ret metnini tek tek kapat ve 4 kombinasyonda görüntüyle doğrula.
2. Paket farkı dersi: Sohbet'te kaynakta 0 ölçülen dokunma ihlali pakette çıktı. Dokunma düzeltmelerini seçici özgüllüğüne/yükleme sırasına bağımlı bırakma; ölçümü sayfayı YENİDEN yükleyip ekrana doğrudan girerek de tekrarla.
3. 85 altı ekranlarda `yerlesim` kusurları, büyük `dusum` önce: referanstaki eksik hiyerarşi öğeleri (ör. "Seçili Eşya" ayrıntı paneli, sütun başlıkları, sekme/özet şeritleri) gerçek oyun verisiyle kurulabiliyorsa KUR (JS + yeni dizgiler serbest; uydurma veri, sahte oyuncu, mekanik değişikliği yok; veri yoksa kurma ve raporla).
4. Mevcut varlıkla çözülebilen grafik kusurları (yukarıdaki koşullu ek).
5. 85–89 → 90.
- 667×375 kuralı: hiçbir metin "…" ile ya da kenarda kesilmeyecek, hiçbir satır/kart yarım kalmayacak (tam satıra yuvarla ya da belirgin kaydırma ipucu), sol sekme yazıları tam okunacak. Metni gizleme/kısaltma YASAK; yeniden yerleştir, sar ya da yazı/sütun genişliğini ayarla (yazı ≥11 px).
- Ürün kararı / B2 gerektirenler (pencere adları "Örs/Destan/Kapı", Örs sekmeleri, savaş birim ölçeği ve dalga arası düşman kartı, VS olası ganimet verisi, Ustalık): YAPMA, raporla.

## Rapor
TUR3_BATU.md'deki 6 başlık + "7. Kapatılan zorunlu retler (ret metni → kanıt görsel yolu, 4 kombinasyon)". Tahmin şişirme: emin olmadığını düşük yaz.
