# Tur 3 başlangıç taban dokunma ölçümü (commit 20a7bd8 kopyası)

Araç: devir/araclar/olce.js + liste.js (59 ölçüm noktası: 45 ekran + 14 `_k_*` başkent/hub ölçümü), tools/p35/cek.js, CEKME=1, dpr=1, kaynak.html @ http://localhost:8790.
Durum: z_sancak.json / z_ocak.json origin `http://localhost:8765` → kopyası origin 8790 (taban_olcum/durum/z_*_8790.json). Orijinal durumla 8790'da "başkente girilemedi" (karakter oluşturmaya düşüyor) — doğrulandı.
İhlal anahtarı: `eylem|sınıf(30)|ETİKET` (olce.js/oz.js ile aynı). "ham" = ekran×öğe satırı; "tekil" = ekranlar arası tekilleştirilmiş anahtar.

## Kombinasyon başına

| Halk | Ölçü | Ham (ekran×öğe) | Tekil anahtar | İhlalli ekran | Ölçüm hatası |
|---|---|---|---|---|---|
| sancak (Elentha) | 880x406 | 53 | 16 | 21 | 0 |
| sancak (Elentha) | 667x375 | 87 | 22 | 23 | 0 |
| ocak (Kragmir) | 880x406 | 55 | 16 | 21 | 0 |
| ocak (Kragmir) | 667x375 | 87 | 22 | 23 | 0 |

Tüm kombinasyonlar birleşik tekil anahtar: **27**.

Not: olce.js her yönde en çok 40 px tarar; bu yüzden genişlik/yükseklik en çok 81 görünür ("81" = ≥81). Ham sayılar ekranlar arası tekrarı (ör. başkent HUD öğeleri 14 `_k_*` noktasında) içerir.

## Açılamayan / yanlış durumda açılan ekranlar

Ölçüm koşusu CEKME=1 olduğu için ayrı bir doğrulama koşusu yapıldı (sancak+ocak 880×406, görüntülü, durum betiği `taban_olcum/durum_olc.js`; çıktı `taban_olcum/dogrulama/`). 45 ekranın tamamı her iki halkta açıldı; JS sayfa hatası (pageerror) 0; ölçüm `hata` dönüşü 0.
- Açılamayan ekran: **yok**.
- Yanlış durumda açılan: **yok** (beklenen sekmeler doğrulandı: Ayarlar→Grafik, Başarım→Koleksiyon, Karakter/Yetenek, Meydan Savaş/Market/Şan, Kapı Bölgeler/Zindanlar/Etkinlikler, Takvim→Yedi Gün).
- Dikkat (hata değil, tasarım): `Harita` (ACT.diyarMap) = `ACT.otag({tab:'map'})` → "Otağ · Elentha/Kragmir" penceresinin Harita sekmesi; `VS` (stage 1-1) = openStageVs → "1. Küçük Bandikut" VS ekranı (görüntüyle doğrulandı); `Cevrimici`, `DiyarHal`, `Profil`, `Promo`, `Menu`, `Balik`, `Yashka` #modal olarak açılır; `Ahir`/`Han` #p28bina iç mekânı.
- Ortam notu: devir/durum/z_*.json origin'i `http://localhost:8765`; cek.js PORT ile origin'i çevirmez → 8790'da orijinal dosyayla "başkente girilemedi" (rc=1). Origin'i 8790'a çevrilmiş kopyalar kullanıldı.
- Kapanan 4 öğe görüntüyle doğrulandı (Premium "Al"/"Yakında" ve Pazar "AL" düğmeleri görünür ve büyük; başkentte kral etiketi artık "Kral Edran").

## Ekran başına ihlaller (4 kombinasyon)

### sancak 880x406

- **Harita** (1): `46x37 gate|[object SVGAnimatedString]|g "Kızıl Bahar Meydan"`
- **Karakter** (3): `38x37 kxSlot|kx-slot  |BUTTON "Baş"`; `42x22 sp|kx-plus|BUTTON "+"`; `50x39 kxPick|ivc  |BUTTON "+2"`
- **Profil** (1): `36x44 settings|pp-gear|BUTTON "Ayarlar"`
- **Siralama** (1): `81x33 pcard||BUTTON "4.YamanŞahinSv. 60"`
- **Sohbet** (3): `55x34 pcard|cav|BUTTON ""`; `81x17 pcard|cn|BUTTON "AlpPusat"`; `53x25 msgMenu|cmore|BUTTON "⋯"`
- **_k_Ahir** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Balik** (2): `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Ors** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **Ors** (3): `81x43 upgrade|btn green abtn|BUTTON "Onayla"`; `76x43 upClear|btn|BUTTON "İptal"`; `76x43 upPrev|btn|BUTTON "Önizleme"`
- **_k_Han** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Iksir** (2): `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Cark** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Karaborsa** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Otag** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **Otag** (1): `80x43 rVote|btn sm red|BUTTON "Oy ver"`
- **_k_Maden** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Pazar** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Yashka** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_TasYemini** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Tuccar** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_son** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`

### sancak 667x375

- **Rehber** (1): `81x28 rhSel||BUTTON "Yetenekler ve Uzma"`
- **Ayarlar** (1): `81x41 aySetGfx|pa-opt |BUTTON "YüksekEn keskin gö"`
- **Harita** (1): `37x47 gate|[object SVGAnimatedString]|g "Vahran Ovası"`
- **Karakter** (4): `34x33 kxSlot|kx-slot  |BUTTON "Baş"`; `41x22 sp|kx-plus|BUTTON "+"`; `36x44 kxF|on|BUTTON "Hepsi"`; `36x44 kxF||BUTTON "Silah"`
- **Profil** (2): `37x44 settings|pp-gear|BUTTON "Ayarlar"`; `81x42 pfGo|pq-kl|BUTTON "Klan: Klansız"`
- **Siralama** (1): `72x31 pcard||BUTTON "4.YamanŞahinSv. 60"`
- **Sohbet** (3): `54x34 pcard|cav|BUTTON ""`; `81x21 pcard|cn|BUTTON "YalınOzan"`; `52x29 msgMenu|cmore|BUTTON "⋯"`
- **Menu** (3): `81x43 settings|p23m-alt|BUTTON "Ayarlar"`; `81x43 fullscreen|p23m-alt|BUTTON "Tam Ekran"`; `81x43 charSwitchMenu|p23m-alt|BUTTON "Karakter Değiştir"`
- **_k_Ahir** (5): `81x42 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `48x29 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Balik** (5): `81x42 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `48x29 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Ors** (5): `81x42 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `48x29 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Han** (5): `81x42 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `48x29 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Iksir** (5): `81x42 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `48x29 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Cark** (5): `81x42 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `48x29 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Karaborsa** (5): `81x42 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `48x29 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Otag** (5): `81x42 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `48x29 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **Otag** (1): `80x28 rVote|btn sm red|BUTTON "Oy ver"`
- **_k_Maden** (5): `81x42 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `48x29 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Pazar** (5): `81x42 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `48x29 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Yashka** (5): `81x42 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `48x29 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_TasYemini** (5): `81x42 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `48x29 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Tuccar** (5): `81x42 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `48x29 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_son** (5): `81x42 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `48x29 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`

### ocak 880x406

- **Harita** (1): `46x37 gate|[object SVGAnimatedString]|g "Kızıl Bahar Meydan"`
- **Karakter** (3): `38x37 kxSlot|kx-slot  |BUTTON "Baş"`; `42x22 sp|kx-plus|BUTTON "+"`; `50x39 kxPick|ivc  |BUTTON "+2"`
- **Profil** (1): `36x44 settings|pp-gear|BUTTON "Ayarlar"`
- **Siralama** (1): `81x33 pcard||BUTTON "4.YamanŞahinSv. 60"`
- **Sohbet** (3): `55x34 pcard|cav|BUTTON ""`; `81x17 pcard|cn|BUTTON "SarpBilek"`; `53x25 msgMenu|cmore|BUTTON "⋯"`
- **_k_Ahir** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Balik** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Ors** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **Ors** (3): `81x43 upgrade|btn green abtn|BUTTON "Onayla"`; `76x43 upClear|btn|BUTTON "İptal"`; `76x43 upPrev|btn|BUTTON "Önizleme"`
- **_k_Han** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Iksir** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Cark** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Karaborsa** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Otag** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **Otag** (1): `80x43 rVote|btn sm red|BUTTON "Oy ver"`
- **_k_Maden** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Pazar** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Yashka** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_TasYemini** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_Tuccar** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`
- **_k_son** (3): `81x42 building|blabel s2 s2y  s2-clanhq|BUTTON "Kral Otağı"`; `45x43 cbTab|on|BUTTON "Genel"`; `45x43 cbTab||BUTTON "Irk"`

### ocak 667x375

- **Rehber** (1): `81x28 rhSel||BUTTON "Yetenekler ve Uzma"`
- **Ayarlar** (1): `81x41 aySetGfx|pa-opt |BUTTON "YüksekEn keskin gö"`
- **Harita** (1): `37x47 gate|[object SVGAnimatedString]|g "Vahran Ovası"`
- **Karakter** (4): `34x33 kxSlot|kx-slot  |BUTTON "Baş"`; `41x22 sp|kx-plus|BUTTON "+"`; `36x44 kxF|on|BUTTON "Hepsi"`; `36x44 kxF||BUTTON "Silah"`
- **Profil** (2): `37x44 settings|pp-gear|BUTTON "Ayarlar"`; `81x42 pfGo|pq-kl|BUTTON "Klan: Klansız"`
- **Siralama** (1): `72x31 pcard||BUTTON "4.YamanŞahinSv. 60"`
- **Sohbet** (3): `54x28 pcard|cav|BUTTON ""`; `81x21 pcard|cn|BUTTON "KocaBilek"`; `52x29 msgMenu|cmore|BUTTON "⋯"`
- **Menu** (3): `81x43 settings|p23m-alt|BUTTON "Ayarlar"`; `81x43 fullscreen|p23m-alt|BUTTON "Tam Ekran"`; `81x43 charSwitchMenu|p23m-alt|BUTTON "Karakter Değiştir"`
- **_k_Ahir** (5): `81x35 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `52x40 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Balik** (5): `81x35 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `52x40 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Ors** (5): `81x35 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `52x40 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Han** (5): `81x35 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `52x40 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Iksir** (5): `81x35 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `52x40 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Cark** (5): `81x35 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `52x40 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Karaborsa** (5): `81x35 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `52x40 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Otag** (5): `81x35 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `52x40 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **Otag** (1): `80x28 rVote|btn sm red|BUTTON "Oy ver"`
- **_k_Maden** (5): `81x35 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `52x40 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Pazar** (5): `81x35 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `52x40 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Yashka** (5): `81x35 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `52x40 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_TasYemini** (5): `81x35 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `52x40 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_Tuccar** (5): `81x35 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `52x40 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`
- **_k_son** (5): `81x35 building|blabel s2 s2y  s2-iksir|BUTTON "İksir ve Parşömen"`; `52x40 building|blabel s2 s2y  s2-han|BUTTON "Han"`; `28x44 diyarMap|s2-rb s2-rb-harita|BUTTON "Harita"`; `44x43 cbTab|on|BUTTON "Genel"`; `44x43 cbTab||BUTTON "Irk"`

## Tekil ihlal tablosu (anahtar → kombinasyon: ekranlar)

- `pcard||BUTTON` "4.YamanŞahinSv. 60" — S880 81x33: Siralama | S667 72x31: Siralama | O880 81x33: Siralama | O667 72x31: Siralama
- `msgMenu|cmore|BUTTON` "⋯" — S880 53x25: Sohbet | S667 52x29: Sohbet | O880 53x25: Sohbet | O667 52x29: Sohbet
- `settings|pp-gear|BUTTON` "Ayarlar" — S880 36x44: Profil | S667 37x44: Profil | O880 36x44: Profil | O667 37x44: Profil
- `kxSlot|kx-slot  |BUTTON` "Baş" — S880 38x37: Karakter | S667 34x33: Karakter | O880 38x37: Karakter | O667 34x33: Karakter
- `rVote|btn sm red|BUTTON` "Oy ver" — S880 80x43: Otag | S667 80x28: Otag | O880 80x43: Otag | O667 80x28: Otag
- `gate|[object SVGAnimatedString]|g` "Kızıl Bahar Meydan" — S880 46x37: Harita | S667 37x47: Harita | O880 46x37: Harita | O667 37x47: Harita
- `pcard|cav|BUTTON` "" — S880 55x34: Sohbet | S667 54x34: Sohbet | O880 55x34: Sohbet | O667 54x28: Sohbet
- `cbTab||BUTTON` "Irk" — S880 45x43: 14 ekran | S667 44x43: 14 ekran | O880 45x43: 14 ekran | O667 44x43: 14 ekran
- `sp|kx-plus|BUTTON` "+" — S880 42x22: Karakter | S667 41x22: Karakter | O880 42x22: Karakter | O667 41x22: Karakter
- `pcard|cn|BUTTON` "AlpPusat" — S880 81x17: Sohbet | S667 81x21: Sohbet | O880 81x17: Sohbet | O667 81x21: Sohbet
- `cbTab|on|BUTTON` "Genel" — S880 45x43: 14 ekran | S667 44x43: 14 ekran | O880 45x43: 14 ekran | O667 44x43: 14 ekran
- `pfGo|pq-kl|BUTTON` "Klan: Klansız" — S667 81x42: Profil | O667 81x42: Profil
- `upClear|btn|BUTTON` "İptal" — S880 76x43: Ors | O880 76x43: Ors
- `kxF|on|BUTTON` "Hepsi" — S667 36x44: Karakter | O667 36x44: Karakter
- `kxPick|ivc  |BUTTON` "+2" — S880 50x39: Karakter | O880 50x39: Karakter
- `rhSel||BUTTON` "Yetenekler ve Uzma" — S667 81x28: Rehber | O667 81x28: Rehber
- `building|blabel s2 s2y  s2-iksir|BUTTON` "İksir ve Parşömen" — S667 81x42: 14 ekran | O667 81x35: 14 ekran
- `charSwitchMenu|p23m-alt|BUTTON` "Karakter Değiştir" — S667 81x43: Menu | O667 81x43: Menu
- `building|blabel s2 s2y  s2-han|BUTTON` "Han" — S667 48x29: 14 ekran | O667 52x40: 14 ekran
- `diyarMap|s2-rb s2-rb-harita|BUTTON` "Harita" — S667 28x44: 14 ekran | O667 28x44: 14 ekran
- `building|blabel s2 s2y  s2-clanhq|BUTTON` "Kral Otağı" — S880 81x42: 12 ekran | O880 81x42: 14 ekran
- `upPrev|btn|BUTTON` "Önizleme" — S880 76x43: Ors | O880 76x43: Ors
- `fullscreen|p23m-alt|BUTTON` "Tam Ekran" — S667 81x43: Menu | O667 81x43: Menu
- `upgrade|btn green abtn|BUTTON` "Onayla" — S880 81x43: Ors | O880 81x43: Ors
- `settings|p23m-alt|BUTTON` "Ayarlar" — S667 81x43: Menu | O667 81x43: Menu
- `kxF||BUTTON` "Silah" — S667 36x44: Karakter | O667 36x44: Karakter
- `aySetGfx|pa-opt |BUTTON` "YüksekEn keskin gö" — S667 81x41: Ayarlar | O667 81x41: Ayarlar

## Tur 3 öncesi (devir/dokunma_olcum_ozet.txt, 30 tekil, yalnız Elentha) ile karşılaştırma

Karşılaştırma Elentha (sancak) 880+667 birleşimiyle yapıldı (eski özetin ölçüsü belirtilmemiş; oz.js dizindeki tüm *_olcum.json'ları birleştirir).

- Kapanan: **4**
  - `81x37 premBuy|btn red|BUTTON` "Al" (Premium)
  - `81x39 shop|btn red|BUTTON` "Yakında" (Premium)
  - `81x29 building|blabel s2 s2y  s2-king|BUTTON` "Kral Volgar" (_k_Balik)
  - `53x38 marketBuy|btn sm green|BUTTON` "Al" (Pazar)
- Kalan: **26**
  - `building|blabel s2 s2y  s2-iksir|BUTTON` "İksir ve Parşömen" eski 81x35 (14 ekran) → şimdi 667x375:81x42
  - `building|blabel s2 s2y  s2-han|BUTTON` "Han" eski 52x40 (14 ekran) → şimdi 667x375:48x29
  - `diyarMap|s2-rb s2-rb-harita|BUTTON` "Harita" eski 28x44 (14 ekran) → şimdi 667x375:28x44
  - `cbTab|on|BUTTON` "Genel" eski 44x43 (14 ekran) → şimdi 880x406:45x43, 667x375:44x43
  - `cbTab||BUTTON` "Irk" eski 44x43 (14 ekran) → şimdi 880x406:45x43, 667x375:44x43
  - `building|blabel s2 s2y  s2-clanhq|BUTTON` "Kral Otağı" eski 81x34 (14 ekran) → şimdi 880x406:81x42
  - `rhSel||BUTTON` "Yetenekler ve Uzma" eski 81x28 (Rehber) → şimdi 667x375:81x28
  - `aySetGfx|pa-opt |BUTTON` "YüksekEn keskin gö" eski 81x41 (Ayarlar) → şimdi 667x375:81x41
  - `kxSlot|kx-slot  |BUTTON` "Baş" eski 34x33 (Karakter) → şimdi 880x406:38x37, 667x375:34x33
  - `sp|kx-plus|BUTTON` "+" eski 41x22 (Karakter) → şimdi 880x406:42x22, 667x375:41x22
  - `kxF|on|BUTTON` "Hepsi" eski 36x44 (Karakter) → şimdi 667x375:36x44
  - `kxF||BUTTON` "Silah" eski 36x44 (Karakter) → şimdi 667x375:36x44
  - `settings|pp-gear|BUTTON` "Ayarlar" eski 37x44 (Profil) → şimdi 880x406:36x44, 667x375:37x44
  - `pfGo|pq-kl|BUTTON` "Klan: Klansız" eski 81x42 (Profil) → şimdi 667x375:81x42
  - `pcard||BUTTON` "4.YamanŞahinSv. 60" eski 72x31 (Siralama) → şimdi 880x406:81x33, 667x375:72x31
  - `pcard|cav|BUTTON` "" eski 54x34 (Sohbet) → şimdi 880x406:55x34, 667x375:54x34
  - `pcard|cn|BUTTON` "SarpOzan" eski 81x21 (Sohbet) → şimdi 880x406:81x17, 667x375:81x21
  - `msgMenu|cmore|BUTTON` "⋯" eski 52x29 (Sohbet) → şimdi 880x406:53x25, 667x375:52x29
  - `settings|p23m-alt|BUTTON` "Ayarlar" eski 81x43 (Menu) → şimdi 667x375:81x43
  - `fullscreen|p23m-alt|BUTTON` "Tam Ekran" eski 81x43 (Menu) → şimdi 667x375:81x43
  - `charSwitchMenu|p23m-alt|BUTTON` "Karakter Değiştir" eski 81x43 (Menu) → şimdi 667x375:81x43
  - `rVote|btn sm red|BUTTON` "Oy ver" eski 80x28 (Otag) → şimdi 880x406:80x43, 667x375:80x28
  - `kxPick|ivc  |BUTTON` "+2" eski 50x39 (Karakter) → şimdi 880x406:50x39
  - `upgrade|btn green abtn|BUTTON` "Onayla" eski 81x43 (Ors) → şimdi 880x406:81x43
  - `upClear|btn|BUTTON` "İptal" eski 76x43 (Ors) → şimdi 880x406:76x43
  - `upPrev|btn|BUTTON` "Önizleme" eski 76x43 (Ors) → şimdi 880x406:76x43
- Yeni (Elentha'da eski özette olmayan): **1**
  - `46x37 gate|[object SVGAnimatedString]|g "Kızıl Bahar Meydan"`

Kragmir (ocak) 880+667 birleşimi: 27 tekil; eski Elentha listesinde de olan 26, Elentha (şimdi) ile ortak 27, yalnız Kragmir'de 0:
