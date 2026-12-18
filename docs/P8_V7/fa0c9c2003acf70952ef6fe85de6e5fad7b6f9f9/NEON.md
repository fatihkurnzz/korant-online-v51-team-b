# P8 V7 · Neon Canlı Ürün Raporu (V3)

## 1. Kimlik

- **Rol:** Antigravity Neon (Canlı ürün — V3 iki kısa canlı akış)
- **Tarih:** 18.12.2026
- **Dondurulmuş Ürün SHA'sı:** `fa0c9c2003acf70952ef6fe85de6e5fad7b6f9f9` (`team-b/batu-devam` dalının doğrulanmış atası; kontrol anında `team-b/batu-devam` ucunda +1 belge/kayıt commit'i `e9ad90a250dcac41e0ac26bc390669865b82cd97` mevcuttu, V3 gereği inceleme yalnız sabit aday SHA'sında yürütüldü)
- **Koordinasyon Referansları:**
  - Başlama kaydı ve dizin: `team-b/p8-v7-fable@be6d836deec269a1392613af389f4317d476348c` → `docs/P8_V7/ADAY.md`, `docs/P8_V7/fa0c9c2003acf70952ef6fe85de6e5fad7b6f9f9/FABLE.md`
  - Koordinasyon hükümleri: `team-b/integration@718af64ee4a3725ec2a2be7e54c240343455290e` → `docs/B_KOORDINASYON/GUNCEL_REFERANS.md`, `GUNCEL_BAGLAYICI_TALIMAT.md`, `FABLE_GRAFIK_SONRASI_ANA_IS_LISTESI.md`, `P8_NIHAI_DENETIM_PLANI_2026-12-09.md`
  - Ürün kararları: `fa0c9c2003acf70952ef6fe85de6e5fad7b6f9f9:tools/astra/KARARLAR.md`
- **Kullanılan Ortam:** Temiz seyrek yerel kopya (`oyun-son/`, `http://127.0.0.1:8765/`), Antigravity yerleşik webview tarayıcısı; tek yatay mobil profil `667×375` (yalnız etkilenen yerleşim adımlarında koşullu `880×406` doğrulaması).
- **Erişim Durumu:** `team-b/p8-v7-neon` dalına Git yazma erişimi var. Özel Claude Yapıtı sahibiyle sınırlı olduğu için (`FABLE.md` §3) yetkili Yapıt erişimi yok; fiziksel telefon yok. Tarayıcı korumalı ortamı doğrudan `localStorage` dışa aktarmayı desteklemediğinden kayıt kalıcılığı oyun içi UI, `Ayarlar → Kayıt` ve tam sayfa yenileme ile doğrulandı.
- **Önceki Katkılar:** Önceki `team-b/neon-canli-urun-on-denetim`, `team-b/neon-mekanik-on-denetim`, `team-b/neon-o5-o6-o10` ve `team-b/neon-test-destek` dalları yalnız denetim/test ön hazırlığıdır; aday `fa0c9c2003acf70952ef6fe85de6e5fad7b6f9f9` altındaki `oyun-son/` ürün koduna katkım yoktur (katkı çakışması yok).

## 2. Kapsam Tablosu

| Ölçüt / Akış | Sonuç | Kanıt / Gözlem Özeti | Doğrulama Türü |
|---|---|---|---|
| **Elentha yeni karakter → öğretici → 1-1 savaş → ödül → başkente dönüş** (`667×375`, yerel kopya) | **GEÇTİ** | Temiz `0/3` başlangıçtan `Yılmira` (Elentha · Savaşçı · Kadın, slot `1/3`) oluşturuldu. Öğretici Adım `1/13` ve `1-1 Kül Kurdu` savaşı (`3/3 ★`) tamamlandı, başkente dönüldü (`Vahran Ovası 3/75 ★`, `1-2` açıldı). | Yeni canlı çalıştırma (`127.0.0.1:8765`) |
| **Elentha ödül tekil uygulanması ve ilerleme** (`1-1` ve takip eden `1-2`) | **GEÇTİ** | `1-1` öncesi: Sv. 1, XP `%0`, Akçe `500`, 0 eşya. Zafer ödülü: `+116 Akçe`, `+155% XP`. Başkentte: Sv. 2, XP `24/100`, Akçe `616` (`500+116`), Enerji `234/120`. Öğretici `3/13` yönlendirmesiyle girilen `1-2` elle tamamlandığında `+174 Akçe`, `+72% XP` tek kez işlendi (`616→790 Akçe`, `%24→%96 XP`, Enerji `228→222`). | Yeni canlı çalıştırma (`127.0.0.1:8765`) |
| **Kragmir kayıt kopyası → Çanta → Örs → çıkış → yeniden açılış** (`667×375`, yerel kopya) | **GEÇTİ** | Yeni slotta (`2/3`) `Durkoz` (Kragmir · Savaşçı · Erkek) ile Adım `1/13` atlanıp başkente geçildi (`Sv. 3`, Akçe `1.500`, Enerji `160/120`, Yakut `30`), sayfa yenilenerek mevcut kayıt olarak açılışı doğrulandı. `Çanta` (`2/120`, `Kuşan`, `Örs'te bas`, `Parçala`, `Sat`, `Toplu sat/parçala`) ve `Örs` (yalnız `+Basma`; eski Örs Tozu/üretim yok) çalıştı. `Kısa Kılıç +1 → +2` basıldı (`1.500→1.356 Akçe`, `8→7 Kaba Bileği Taşı`). Kapatıp sayfa yeniden açıldığında `Sv. 3`, `1.356 Akçe`, `Kısa Kılıç +2`, `7× Kaba Bileği Taşı` eksiksiz korundu (`0` konsol hatası). | Yeni canlı çalıştırma (`127.0.0.1:8765`) |
| **Yatay mobil dokunma ve yerleşim engelleri** (`667×375`, etkilenen adımda `880×406`) | **KALDI** | `667×375`'te Sefer ekranında Öğretici `4/13` spot ışığı `Kapat ✕` düğmesini örttü; Kragmir `Çanta` sağ detayında yatay kaydırma/kırpılma (`"≈0,3 İnce Bileği Taşı"`) oluştu (`880×406`'da temiz); savaşta `"Otomatik"` dairesel düğme metni kırpıldı (`"Otomati"`) ve `1-2` hazırlığında ipucu `"Oto ✓"`/`"Sv. 2"` üstüne bindi (`880×406`'da temiz). | Yeni canlı çalıştırma (`667×375` + `880×406`) |
| **Yetkili özel Yapıt üzerinde canlı çalıştırma** | **DOĞRULANAMADI** | Özel Claude Yapıtı sahibiyle sınırlı olduğu (`FABLE.md` §3) ve bu ortamda Yapıt erişimi/bağlantısı bulunmadığı için V3 kuralı gereği temiz yerel kopyadaki sonuç ayrıca sunuldu. | Erişim sınırı |
| **Genel regresyon, B4 serisi, kaynak taraması, denge, grafik puanlama, P9-D** | **KAPSAM DIŞI** | V3 görev dağılımında bu alanlar Fable, Astra 2, Max ve yetkili P9-D muhafızına aittir; `FABLE.md` kanıt diziniyle eşlenir. | V3 rol sınırı |

## 3. Bulgular

| Kimlik | Önem / Durum | Ekran / Hedef | Tekrarlama Koşulu | Beklenen vs. Gözlenen | Etki ve En Küçük Uygun Çözüm |
|---|---|---|---|---|---|
| **NEON-V3-01** | **Yüksek · Yeni** (Astra 2 / Fable yönlendirmeli) | `1-2 Vahran Ovası 2 · Küçük Bandikut` (`js/pk-oyun-81bdbaaa3c.js:330`) | Elentha `1-1` sonrası Öğretici `3/13` yönlendirmesiyle `1-2` savaşına girip `Otomatik` kipi açık bırakma. | **Beklenen:** 3 dalganın `Otomatik` modda tamamlanması. **Gözlenen:** Dalga `2/3`'te `Uncaught (in promise) TypeError: Cannot read properties of undefined (reading 'position')` hatası fırlıyor; beceri düğmeleri kilitleniyor (yalnız `Savaştan çekil` çalışıyor). Elle saldırıda savaş hatasız bitiyor. | Oyuncu öğreticinin yönlendirdiği `1-2`'de otomatik savaşla takılıyor (`Enerji` düşüyor). Kaynak kodu taraması Neon kapsamı dışında olduğundan kök neden incelemesi Astra 2'ye, düzeltme Fable'a yönlendirilir. |
| **NEON-V3-02** | **Orta · Yeni** | Sefer modalı · Öğretici Adım `4/13` (`667×375`) | Elentha `1-2` zaferi sonrası başkente dönüp öğretici yönlendirmesiyle Sefer ekranına girme. | **Beklenen:** Öğretici adımı sırasında veya sonrasında modalın `Kapat ✕` düğmesinin erişilebilir kalması. **Gözlenen:** `667×375`'te spot ışığı katmanı `Kapat ✕` düğmesini örtüyor; ekrandan çıkmak için sayfa yenileme gerekti. | Kullanıcı Sefer ekranında sıkışıyor. En küçük çözüm: spot ışığı/overlay katmanında `Kapat ✕` hedefine tıklanabilir geçiş veya öğretici adımı çıkış izni eklemek. |
| **NEON-V3-03** | **Orta/Düşük · Yeni** | Çanta detay bölmesi & Savaş HUD (`667×375`) | `667×375` yatay mobil görünümde Kragmir `Çanta` eşya seçimi veya savaş ekranı açılışı. | **Beklenen:** Yatay taşma ve metin kırpılması olmaması. **Gözlenen:** Çanta sağ panelinde `"≈0,3 İnce Bileği Taşı"` sağdan kırpılıyor ve `"+3'te bir yan stat güçlenir"` üstünde yatay kaydırma çubuğu çıkıyor (`880×406`'da sorun yok). Savaşta `"Otomatik"` dairesel düğmesi `"Otomati"` olarak kırpılıyor; `1-2` hazırlığında Adım `3/13` baloncuğu `"Oto ✓"`/`"Sv. 2"` üstüne biniyor (`880×406`'da sorun yok); Dalga `3/3`'te 3 düşman isimliği sprite arkasında çakışıyor. | Dar yatay mobilde okunabilirlik/dokunma netliği düşüyor. En küçük çözüm: `<=700px` genişlikte Çanta detay paneline `min-width: 0` / satır kaydırma ve savaş dairesel düğme metnine dar ekran ölçeği uygulamak. |

## 4. Açıklar ve Alan Sonucu

- **Kapsam / Erişim Açıkları:**
  1. **Özel Yapıt erişim engeli:** Canlı özel Yapıt üzerinde çalıştırılamadı (`DOĞRULANAMADI`); tüm gözlemler sabit SHA `fa0c9c2003acf70952ef6fe85de6e5fad7b6f9f9` temiz yerel kopyasındadır.
  2. **Gerçek cihaz ve kayıt kopyası sınırı:** Fiziksel mobil cihaz yerine Chromium yerleşik webview (`667×375`, koşullu `880×406`) kullanıldı. Ayrıca `Ayarlar → Kayıt` ekranında JSON dışa/içe aktarma bulunmadığı ve korumalı tarayıcı ortamı doğrudan `localStorage` kopyalamaya kapalı olduğu için Kragmir akışı ayrı slotta (`2/3`) temiz yeni kayıt oluşturularak ve yenilemeyle mevcut kayıt olarak yeniden açılışı sınanarak doğrulandı.
  3. **Diğer role yönlendirme:** `NEON-V3-01` (`pk-oyun-81bdbaaa3c.js:330` `Otomatik` savaş kilitlenmesi) teknik kök neden için **Astra 2**'ye ve düzeltme için **Fable**'a yönlendirilir.
- **Neon Alanı Kabul Görüşü:**
  - Temel V3 Neon akışları (`1-1` Elentha yeni karakter/öğretici/savaş/tekil ödül/başkent dönüşü ve Kragmir Çanta → Örs yalnız `+Basma` → çıkış/yeniden açılış kalıcılığı) temiz yerel kopyada **çalışıyor** ve ödül/harcama tutarlılığı korunuyor.
  - Buna karşın `667×375` profilinde öğretici spot ışığının `Kapat ✕` düğmesini engellemesi (`NEON-V3-02`), dar yatay mobil taşmaları (`NEON-V3-03`), öğretici akışının hemen devamındaki `1-2` `Otomatik` çökmesi (`NEON-V3-01`) ve özel Yapıt erişim boşluğu nedeniyle Neon canlı ürün alanı sonucu **KOŞULLU / KISMEN KALDI** olarak değerlendirilmektedir; belirtilen düzeltmeler sonrası yalnızca etkilenen adımların (ve erişim sağlanırsa özel Yapıtın) P9-R'de yeniden doğrulanması önerilir.
