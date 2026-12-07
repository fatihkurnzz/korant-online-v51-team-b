# B3 Tur 5 — kabul çekimi (paketlenmiş oyun `oyun-son/`, kapı 8781)

- Depo /home/user/korant-online-v51-team-b, dal `team-b/batu-devam`, HEAD a6fab73758608ed6292c16a50ad79a710998f987 (başta ve sonda aynı).
- Paket kaynak karması (`tools/paket/durum.json`): d18951a2dfbca27619d62453efacdb78deceee3fc63ffe85caa4fb36a933925e
- Regresyon `t5_regresyon/tam.log` → `RC=0` (00:37:51). Çekimler 00:37:58'de başladı (önce değil).
- Depoda dosya değişmedi (git status temiz), git yazma yok, paket üretilmedi. 8765/8795'e dokunulmadı; 8781 kapatıldı.
- Referans: `t3_kabul/ref` (108). Yöntem Tur 4 ile aynı (`kos.sh`, `kos2.sh`, `tarama.py` t4'ten kopyalandı, yollar t5).

## Çekim sayıları — her biri 55 ekran; ERR 0; tüm `sonuc`=ok; "savaş sonucu true"
| | sancak 880 | sancak 667 | ocak 880 | ocak 667 |
|---|---|---|---|---|
| TR `cek/` (+OLCE) | 55 | 55 | 55 | 55 |
| EN `cek_en/` | 55 | 55 | 55 | 55 |
YALNIZ ile yeniden deneme gerekmedi (ERR yok). Ek: `cek_kristal/` (YALNIZ=Kristal_Nobeti, iki halk, ERR 0; `cek/` DEĞİŞTİRİLMEDİ).
Denetim (bilgi, TR): `kesik` yalnız Tas_Yemini 880 (`.wctx` "Üstün Irk: Elentha · 69 …"; görselde metin tam okunuyor). kucukDokunma: Karakter_Ustalik 5/12, Yakut_Al 6/6, İksirci 1/1, Savas_Oncesi_VS 667 1 (t4 ile aynı).
EN ek kesik (denetim): Ansiklopedi 880, Başarımlar 880/667 (liste, kaydırma alanı), PVE_Bolgeler 667, PVE_Zindanlar 667 (`.zname` Hunter Expedition), Tas_Yemini 880/667.

## Kristal_Nobeti dakikaları
- Ana koşu: sancak 00:43 (dk mod 20 = 3) → "NÖBET SÜRÜYOR · 4. DAKİKA" (880 11:54 Dalga 11/55; 667 11:49);
  ocak 00:52 (mod 20 = 12) → "NÖBET SÜRÜYOR · 13. DAKİKA" + "LAV YÜREK GELDİ · Ateş direnci önemli" bandı (880 2:35 Dalga 48/55; 667 2:30). **Faz aynı (sürüyor)** → değiştirme gerekmedi.
- Ek doğrulama (`kos2.sh`, dk mod 20 ∈ 1..6): sancak 01:21 → "3. DAKİKA", ocak 01:22 → "4. DAKİKA"; dört kombinasyon tam (`hud_kirp/kristal_ek.jpg`).
- **Yeni bulgu:** ocak 667 ana çekimde Lav Yürek bandı varken orta sütunda "Sıradaki nöbet" plakası alttan kesik ("04:00" yarım) ve sol listede "Parti hedefi: dalgaların %10'u" yarım (`hud_kirp/kristal_ocak_667_alt.png`). Bantsız ek çekimde aynı kombinasyon tam → bant yüksekliğinin 667'de sütunu taşırması.
- EN: sancak dk 1 ("WATCH ACTIVE · MINUTE 2"), ocak dk 10.

## Savas_Ici_Minimum_HUD
İki halk, 880 ve 667: **DALGA 2/3**, "KÜÇÜK BANDİKUT · PUSU" bandı, Küçük Bandikut Sv.1 (ref Dalga 1/3 Kül Şövalyesi). Görüntüler açıldı + kırpım `hud_kirp/HUD_4.png`:
4 kombinasyonda bant en yakın can çubuğunun ("1" rozetli) ALTINDA; **can çubuğu/rozetle kesişme yok**. Bant oyuncu figürünün alt gövdesi ve bir bandikutun üstünde (figür canvas; g2 raporunda bilinen açık).

## Çiftler
`python3 tools/p35/b3_cift.py $B/t3_kabul/ref $K/cek $K/cift5` → **108**, EKSIK 0 (`cift5/liste.json` 108 ad).

## Doğruluk taraması (puanlama değil) — `tarama/<Ekran>.jpg` (ref | 880 | 667, iki halk), notlar `tarama_notlar.txt`
55 ekranın hepsi açıldı. İki halk doğru (sancak Ardanver/Elentha mavi; ocak Thrak/Kragmir kızıl).
Boş/hata/yükleniyor/üstte kalan pencere/istenmeyen öğretici **görülmedi**. Yanlış durum görülmedi (Kristal fazı aynı).
Bilinen durum farkları (t4 ile aynı): Ortak_Yukleme %100 HAZIR (ref %78); Ayarlar Otomatik/En Düşük (ref Yüksek); Çevrimiçi ilk sandık sayaçta (ref AL); Diyarın Hâli gerçek saat 03:41/03:50 Gece; Sohbet Çevrimiçi sütunu yok; Karakter_Seçme Sv.1; Karakter_Ustalik "Karakter" sekmesi.

### Tur 4 zorunlu ret metinleri — 667'de hâlâ görünüyor mu?
| Ret | Durum | Görsel |
|---|---|---|
| Basarimlar_Koleksiyon yarım satır | **YOK** — 4 kart + düğme satırı tam; kayıt listesi ilk görünümde yok | tarama/Basarimlar_Koleksiyon.jpg |
| Diyarin_Hali yarım tahmin satırı | **YOK** — 667 Bugün 4 dilim tam + "4 dilim daha ▾"; dipnot tam (iki halk, saat 03:4x dilimi) | tarama/Diyarin_Hali.jpg |
| Karakter_Olusturma "Ad uygun" çerçeve çakışması | **YOK** — "Ad uygun (8/12)/(5/12)" kutunun üstünde ayrık hap | tarama/Karakter_Olusturma.jpg, cek/Karakter_Olusturma_ocak_667x375.jpg |
| PVE_Dunya_Baskini geri sayım × boss | **YOK** — "Cumartesi 00:00'a 4g 20sa" afişin sağ üstünde, boss solda | tarama/PVE_Dunya_Baskini.jpg |
| Savas_Ici_Minimum_HUD bant çakışması | **YOK** (can çubuğu/rozet) — bant figür gövdesinin üstünde (bilinen) | hud_kirp/HUD_4.png, tarama/Savas_Ici_Minimum_HUD.jpg |

### Yapısı değişenler
- PVE_Zindanlar: "Haftanın düzeni: Kızgın Sürü" şeridi + 5'li seçim şeridi (Avcı Seferi seçili; Yeraltı Ocağı 1/60; Kül Kulesi kilitli Sv.65; Gök Yarığı Açık; Mühürlü Oda 3 Mühür Taşı) + ayrıntı kartı (sahne, 10 dalga yolu, Bugün 0/2, En iyi 0/10, GİR). 4 kombinasyon tam. Ref'teki Muhtemel Ganimetler yok (veri yok).
- Oyuncu_Pazari: Satın al / Sat·İlan aç / İlanlarım sekmeleri başlık şeridinde; tek süzgeç satırı; 880 5 satır (1/5), 667 4 tam satır (1/6), 24 ilan; Seçili Eşya + SATIN AL + "Bugünkü işlem 0/20". Yarım satır yok.
- Kader_Carki: çark dilimlerinde ödül simgeleri + oranlar (%2/%30/%25/%22/%15/%6) iki halk/iki ölçü görünür; Kor/Ayaz/Şimşek "30 parça · kırma 10 · DOKUN: KIR". "Çarkı Çevir" yok (ürün kararı).
- Yetenekler_Agac: Öfke (kilitli) ağacında alt şerit +1/+5; 667'de üç ağaçta 6 düğüm; Vuruş Düzende detay. Boş/hata yok.
- Kral_Otagi: Taht boş kartı büyük; 3 aday + OY VER; yarım "Aday ol" yok (3. aday sözü kaydırma ipucuyla soluk); 667'de kral/ork kral sağda görünür.
- Ek: Ahır alt boşluğu kalktı (satırlar panele yayıldı); Ayarlar 5 kademe kaydırmasız.
Kalan küçük durum: Bagimsiz_Canta 667 detayda 4. stat ("Hız +6") ▾ altında yarım (kaydırma; t4'te de vardı).

## Dokunma 44×44 — `dokunma/OZET.md` (+ olcum_*.json)
55 × 2 ölçü × 2 halk, ölçüm hatası 0. Tekil ihlal: sancak 880: 3, sancak 667: 4, ocak 880: 3, ocak 667: 4 — **hepsi Karakter_Ustalik** (`kxSlot` 38×37/34×33, `kx-plus` 42×22/41×22, `kxPick` 50×39 yalnız 880, `kxF` 36×44 yalnız 667). **Tur 4 ile birebir aynı**; yeni ihlal yok.

## EN hızlı tarama — `tarama_en/*.jpg` (880 | 667), notlar `en_notlar.txt`
| Tur 4 kalanı | T5 | Görsel |
|---|---|---|
| Profil 667 "MEMBERSHIP: NO…" | DÜZELDİ ("MEMBERSHIP: NONE" tam) | sancak_00_Profil |
| Takvim "Claim Reward" altında kesik ödül | DÜZELDİ (880/667 tam) | sancak_00_Profil (alt) |
| Meydan 667 lig satırı kesik | DÜZELDİ ("50 pts to the Silver league · 0 W / 0 L / 0 D" tam) | sancak_01_Meydan_Dovus |
| "10/10 hak" | DÜZELDİ ("10/10 tokens") | sancak_01_Meydan_Dovus |
| Han 667 enerji metni kesik | DÜZELDİ ("Instant +35 Energy (up to max energy)") | sancak_01 (alt) |
| Ayarlar çipleri Türkçe | DÜZELDİ (Shadow: Ground blot / Bloom: Off / Effects: Off) | sancak_02_Ayarlar |
| "OYNA" | DÜZELDİ ("PLAY") | sancak_02 (alt) |
| "Kral Volgar" etiketi | DÜZELDİ ("King Volgar") | ocak_00_Baskent |
Yeni/kalan EN kesilmeleri: PVE_Zindanlar 880 şeritte "HUNTER EXPEDITI" sağdan kesik, 667 kartta "HUNTER EXPEDIT…" (YENİ, yapı değişikliği ile); Başarımlar 880 başlık sağı "20/119 TIER…" plakanın altına biniyor (YENİ, küçük); PVE_Bolgeler 667 "VAHRAN PLAIN · Lv. 1-20 · 75/…" ve "Crimson Spring Fi…"; Ansiklopedi 880 "146 CREATURE · 1,247 I…" (t4 denetiminde de vardı); Tas_Yemini "Superior Race: Elentha · 75" (denetim kesik). Türkçe kalan: Otağ aday sözleri (içerik), "Ak Kuleler salutes you.", "Kragmir Dağ Salonları", "Yakut" para adı.
Korunan terimler (bilinen, not): Akçe, Otağ, Başbuğ, Demirdiş VAR. Sunucu seçimi panel görseli bilinen durum (bu turda ayrıca açılmadı).

## Komutlar (kök depo; NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global; B=…/b3, K=$B/t5_kabul)
```
python3 -m http.server 8781 -d oyun-son
PORT=8781 OLCE="$(cat docs/B_KOORDINASYON/kanit_fable/b3/devir/araclar/olce.js)" node tools/p35/b3_cek.js {sancak|ocak} $K/cek 880x406,667x375
DIL=en PORT=8781 node tools/p35/b3_cek.js {sancak|ocak} $K/cek_en 880x406,667x375
YALNIZ=Kristal_Nobeti PORT=8781 node tools/p35/b3_cek.js {sancak|ocak} $K/cek_kristal 880x406,667x375   # ek, 01:21/01:22
python3 tools/p35/b3_cift.py $B/t3_kabul/ref $K/cek $K/cift5
python3 $B/araclar_t3/dokunma_ozet.py $K/cek   (→ dokunma/OZET.md)
python3 $K/tarama.py $B/t3_kabul/ref $K/cek $K/tarama ; python3 $B/araclar_t3/en_mont.py $K/cek_en $K/tarama_en <halk> <ekranlar>
```
Kayıtlar: `kos.log`, `kos2.log`, `cek_*.log`, `cek_en_*.log`, `cek_kristal_*.log`, `http.log`.
