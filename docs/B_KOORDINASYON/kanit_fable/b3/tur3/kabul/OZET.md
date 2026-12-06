# B3 Tur 3 — kabul çekimi (paketlenmiş oyun `oyun-son/`, kapı 8781)

- Depo: /home/user/korant-online-v51-team-b, dal `team-b/batu-devam`. Görev başında HEAD 4c570dc. Çekim sırasında (18:54) başkası
  7215968 "B3: V15 ihtiyaç listesi taslağı" işlemesini yaptı (yalnız `docs/B_KOORDINASYON/kanit_fable/b3/V15_IHTIYAC_LISTESI.md`;
  `oyun-son/` değişmedi). Son HEAD: 721596801b5c11e1782867fd341d9af8c44ee3cf.
- Paket kaynak karması (`tools/paket/durum.json` kaynak_karmasi): 82d254e73c0af2df3d721060dda4814ecf58fda08a4d14c18c835dfbb00468e3
- Regresyon (t3_regresyon/tam.log) `RC=0` / "TÜMÜ GEÇTİ" görüldükten sonra tarayıcı çekimleri başladı (18:52).
- Depoda değişen tek dosya: `tools/p35/b3_cek.js` (işlenmedi; diff: b3_cek.diff). 8765/8795 kapılarına dokunulmadı; 8781 kapatıldı.

## 1. Referans kökü
`docs/.../devir/cift2/*.jpg` 108 dosya, hepsi 1000×1067. b3_cift.py düzeni: 20 px şerit + ref (1000×h) + 24 px şerit + oyun 880×406→1000×461.
h = 1067−20−24−461 = 562; piksel satırlarıyla doğrulandı (satır 19 beyaz, 20 koyu; 581 koyu, 582 beyaz). Kırpım (0,20,1000,582).
Çıktı `ref/Elentha` 53, `ref/Kragmir` 53, `ref/Ortak` 2 = **108**. 3 görsel açıldı: yalnız referans kalmış, şerit/oyun kalıntısı yok.

## 2–3. Çekim sayıları (her biri 55 ekran)
| | sancak 880×406 | sancak 667×375 | ocak 880×406 | ocak 667×375 |
|---|---|---|---|---|
| TR `cek/` | 55 | 55 | 55 | 55 |
| EN `cek_en/` | 55 | 55 | 55 | 55 |
Denetim JSON: `cek/denetim_{sancak,ocak}.json`, `cek_en/denetim_*.json`. **ERR sayısı: dördünde de 0**; tüm `sonuc` = ok;
"savaş sonucu true". YALNIZ ile yeniden deneme gerekmedi (çekilemeyen ekran yok).
Not: denetimin kendi bulguları (bilgi): Oyuncu_Pazari `kesik` (TR 667: 12, EN 667: 12), Karakter_Ustalik/Yakut_Al 30px kucukDokunma, iç mekânlarda `ortulu` 12 (NPC balonu/arka plan; sayım).

## 6. Doğruluk taraması (puanlama değil)
55 ekran × (ref + 880 + 667) × iki halk bileşik görsellerle açıldı (`tarama/`, `tarama2/`). İki halk doğru (sancak: Ardanver/Elentha mavi; ocak: Thrak/Kragmir kırmızı) — tümünde.
Boş/hata/yükleniyor/yanlış sekme/üstte kalan pencere-öğretici **görülmedi**. Durum notları:
- **Kristal_Nobeti faz uyuşmazlığı**: TR sancak dakika 57 → "KAYIT AÇIK · 10 NÖBETÇİ"; TR ocak dakika 6 → "NÖBET SÜRÜYOR 7. dakika".
  İki halk farklı fazda. Ek çekim `cek_yeniden/` (YALNIZ=Kristal_Nobeti, sancak, dakika 2 → "NÖBET SÜRÜYOR 3. dakika", ERR 0) — iki halkı aynı faza getirmek için;
  `cek/` ve `cift3/` içindeki sancak çekimi DEĞİŞTİRİLMEDİ (gerekirse elle değiştirilsin). EN: sancak dk 48 → görsel "WATCH ACTIVE · MINUTE 9" (sürüyor); ocak dk 57 (48/57 mod 20 → ocak kayıt fazında olmalı; EN ocak Kristal görseli açılmadı).
- **Ortak_Yukleme**: `.ready`=false (hazır olmadan çekildi, betik G4 kuralı) fakat görüntüde çubuk dolu, "%100 / HAZIR..." yazıyor; referans ise "%78 yükleniyor". YUKLE_MS=0 ile ek çekimde (cek_yeniden) çubuk ~%45 dolu iken etiket yine "%100" — çubuk doluluğu ile yüzde etiketi tutarsız görünüyor (oyun davranışı; kayıt).
- Savas_Ici_Minimum_HUD: 880 çekimi Dalga 1/3, 667 çekimi Dalga 2/3 + "KÜÇÜK BANDİKUT PUSU" afişi (savaş sürerken ardışık çekim; betik tanımı gereği).
- Ogretici_Orman: Yashka 1/4 + İleri (doğru durum, iki halk). Saman_Yashka_Diyalogu 1/2. Savas_Sonucu_Zafer: Zafer 3 yıldız.
- Betikte bekleme/tıklama düzeltmesi YAPILMADI (gerek görülmedi). Karakter_Ustalik'e dokunulmadı.

## 5. Çiftler
`python3 tools/p35/b3_cift.py t3_kabul/ref t3_kabul/cek t3_kabul/cift3` → **108**, EKSIK yok (`cift3/liste.json`).

## 3. EN çekimi — b3_cek.js'e eklenen dil seçeneği ve bulgular
- `DIL=en` → `?lang=en` (i18n.js `pickLang(stored, query)`: geçerli query önce gelir; `setLang(l,{save:true})`). Varsayılan (DIL yok) URL'ler aynı.
- İlk EN koşusu HATALIYDI (`cek_en_ilk_hatali/`): "Geç"/"Atla" düğme aramaları Türkçe metne bağlıydı → fragman/öğretici atlanmadı, ekranlar kaydı (Ogretici_Orman = fragman, Baskent_HUD = öğretici). Düzeltme: aranan sözcükler ayrıca `DD_I18N.t(<sözcük>)` ile de eşleşiyor (TR'de t() kaynağı döndürür → TR davranışı aynı). Sonra EN yeniden çekildi: ERR 0.
- Göz taraması (sancak: 20 ekran, ocak: 8 ekran; iki ölçü). Kalan Türkçe:
  - Karakter_Olusturma: "Bounty +15% XP · +10% **Akçe**" (Akçe para birimi adı olarak tüm EN'de kalıyor: Han "DRINK · 600 AKÇE", Pazar "1,498 Akçe", Zafer "Zone control: Gold +15%" ile tutarsız — Zafer'de "Gold", başka yerlerde "Akçe").
  - Sunucu seçimi: başlık "SUNUCU SEÇİMİ" ve sütun başlıkları "Sunucu Adı / Durum / Nüfus" Türkçe (satır "Active/High" çevrilmiş).
  - Ayarlar: "Shadow: **Zemin lekesi**", "**Efektler**: Off".
  - Diyarin_Hali / Kral_Otagi: "**OTAĞ**" düğmesi, başlık "Otağ · Elentha"; Baskent: "**Kral Volgar**" (Elentha'da "King Edran" çevrili → ocak'ta tutarsız).
  - Vahran_Destani: bölüm "Demirdiş" ve düğme "**OYNA**" Türkçe.
  - Tas_Yemini: "**Başbuğ**". Yakut_Al başlığı "Get Yakut" (Yakut çevrilmemiş, muhtemelen bilinçli).
  - Sohbet: oyuncu mesajları Türkçe (içerik; beklenen). Karakter_Ustalik "Items Lv. 0".
  - Yükleme ipucu ve öğretici diyalogları İngilizce (iyi).
- Taşma/kesilme (EN):
  - Karakter_Ustalik 880 ve 667: çanta sekmeleri "Unequipped" kesik; 667'de "Weapo/Armor/Jewelr/Unequip" sıkışık kesik.
  - Profil 667: "MEMBERSHIP: NON…" düğme yazısı kesik.
  - Takvim 880/667: "3× Coarse Whets…" ödül metni "CLAIM REWARD" düğmesinin altında kesik.
  - Oyuncu_Pazari 667: "Lv. 50 · Defense 40…", "Crit" çipleri kesik; denetim `kesik` 667'de 12.
  - Meydan_Dovus 667: sol sekme "Those who beat y…", "Permanent bonu…" kesik.
  - Savas_Oncesi_VS 667: "ELITE SMALL BANDICO…" kesik.
  - Han 667: "The Innkeeper's Hot Soup" satırı alttan kesik (TR'de de 4. satır kısmen; kaydırma alanı).
  - Diyarin_Hali 667: 3. bonus satırı alttan kesik (kaydırma alanı, TR'de de aynı).
  - Tas_Yemini 880: başlıktaki "Superior Race: none…" sol kenarda "…perior Race" olarak kırpık.
  - Zafer 667: "Battle breakdown" iki satıra kırılıyor (taşma değil).

## 4. Dikey 412×915 (yalnız kayıt) — `dikey/`, özet görsel `dikey/dikey_ozet.jpg`
Döndürme uyarısı **görünmedi**; oyun yatay düzeni dikey ekrana yerleştiriyor:
- Baskent_Ana_Ekran_HUD: sahne ortada ~412×180 bant (üst/alt geniş siyah), HUD üst ve alt kenarda; üst barda oyuncu adı enerji simgesinin altında kalıyor ("A"/"T" görünüyor); alt menüde Karakter düğmesi ekran dışı (denetim: `[party] -30,838,20,893` taşan), yalnız "Kervan" ve SAVAŞ görünüyor. ERR 0.
- Bagimsiz_Canta: pencere ~300×300 ortada; çanta ızgarası tek sütun, sekmeler "Hepsi / Silah" dışında kesik.
- Savas_Ici_Minimum_HUD: savaş sahnesi tüm yüksekliğe yayılıyor (kırpılmış genişlik); ocak'ta oyuncu karakteri sol kenarda kesik/ekran dışında; beceri çubuğu ve oto düğmeleri altta görünür.

## 7. Dokunma 44×44 (olce.js, paketlenmiş oyun) — `dokunma/`, özet `dokunma/OZET.md`
b3_cek.js'e `OLCE=<js ifadesi>` kancası eklendi (cek.js örneği: her ekran × ölçüde `p.evaluate(OLCE)`, Yükleme ve Savaş içi dahil; sonuç `olcum_<halk>.json`).
Komut: `OLCE="$(cat docs/.../devir/araclar/olce.js)"`. 55 ekran × 2 ölçü × 2 halk ölçüldü, ölçüm hatası 0.
Tekil ihlal sayısı: sancak 880: 3, sancak 667: 7, ocak 880: 3, ocak 667: 6. Hepsi Karakter_Ustalik ve Sohbet'te:
- Karakter_Ustalik: `kxSlot` kuşanma yuvası 38×37 (667: 34×33), `sp` kx-plus 42×22 (667: 41×22), `kxPick` ivc 50×39 (880), `kxF` filtre 36×44 (667).
- Sohbet 667: `pcard` cn 81×36, `pcard` cav 54×41 (yalnız sancak), `msgMenu` cmore 52×40.

## Kullanılan komutlar (kök: depo; NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global)
```
python3 -m http.server 8781 -d oyun-son
PORT=8781 node tools/p35/b3_cek.js {sancak|ocak} $K/cek 880x406,667x375
DIL=en PORT=8781 node tools/p35/b3_cek.js {sancak|ocak} $K/cek_en 880x406,667x375
YALNIZ=Baskent_Ana_Ekran_HUD,Bagimsiz_Canta,Savas_Ici_Minimum_HUD PORT=8781 node tools/p35/b3_cek.js {sancak|ocak} $K/dikey 880x406,412x915
OLCE="$(cat docs/B_KOORDINASYON/kanit_fable/b3/devir/araclar/olce.js)" PORT=8781 node tools/p35/b3_cek.js {sancak|ocak} $K/dokunma 880x406,667x375
YUKLE_MS=0 YALNIZ=Ortak_Yukleme,Kristal_Nobeti PORT=8781 node tools/p35/b3_cek.js sancak $K/cek_yeniden 880x406,667x375   # dk 2'de
python3 tools/p35/b3_cift.py $K/ref $K/cek $K/cift3
```
Betikler: kos.sh, kos2.sh (aynı dizinde). Kayıtlar: cek_*.log, kos.log, kos2.log.

## b3_cek.js değişiklik özeti (11+ / 7−; tam: b3_cek.diff; `node --check` OK)
1. `DIL` → `Q='?lang=<DIL>'`, iki `goto` adresine eklenir (yoksa boş).
2. `OLCE` → `OLC(sayfa, ekran, W, H)` yardımcı; cek(), Yükleme ve Savaş içi döngüsünde AUDIT'ten sonra çağrılır; sonunda `olcum_<halk>.json` (yalnız OLCE varsa).
3. "Geç" ve atla/onay düğme aramaları ayrıca `DD_I18N.t(sözcük)` karşılığını kabul eder (TR'de birebir eski davranış).
