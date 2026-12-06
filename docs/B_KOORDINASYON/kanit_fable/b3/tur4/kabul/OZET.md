# B3 Tur 4 — kabul çekimi (paketlenmiş oyun `oyun-son/`, kapı 8781)

- Depo /home/user/korant-online-v51-team-b, dal `team-b/batu-devam`. Görev başında HEAD c677ef3 ("B3 tur 4: dondurulmuş kaynaktan paket").
  Çekim sırasında (22:14) başkası 3c4520e işledi: yalnız `docs/B_KOORDINASYON/ORTAK_DOSYA_ISTEKLERI.md` (+17); `oyun-son/` ve `tools/paket/` DEĞİŞMEDİ.
  Son HEAD: 3c4520eaaf20bd7879ae7d7f14f833bc11a558c2.
- Paket kaynak karması (`tools/paket/durum.json` kaynak_karmasi): eea33553f71ce5a5e678a00eaad8e7bc137fe5a65492c9fa6c615c5a15c6eee2
- Regresyon `t4_regresyon/tam.log` → `RC=0` (22:23:49) görüldükten sonra tarayıcı çekimleri başladı (22:23:51).
- Depoda hiçbir dosya değiştirilmedi (git status temiz); git yazma yok; paket üretilmedi. 8765/8795'e dokunulmadı; 8781 kapatıldı.
- Referans: `t3_kabul/ref` (108) yeniden kullanıldı.

## Çekim sayıları (her biri 55 ekran) — ERR hepsinde 0, tüm `sonuc`=ok, "savaş sonucu true"
| | sancak 880 | sancak 667 | ocak 880 | ocak 667 |
|---|---|---|---|---|
| TR `cek/` (+OLCE) | 55 | 55 | 55 | 55 |
| EN `cek_en/` | 55 | 55 | 55 | 55 |
YALNIZ ile yeniden deneme gerekmedi (ERR yok). Ek: `cek_kristal/` (YALNIZ=Kristal_Nobeti, iki halk, ERR 0).
Denetim (bilgi): Oyuncu_Pazari `kesik` artık 0 (t3: 667'de 12). TR'de kalan: Karakter_Ustalik kucukDokunma 5/12, Yakut_Al 6/6,
İksirci 1/1, Savas_Oncesi_VS 667 1, Tas_Yemini 880 kesik 1. EN'de ek kesik: Ansiklopedi 880, Başarımlar 880/667, PVE_Bolgeler 667, PVE_Zindanlar 880, Tas_Yemini 880/667.

## Kristal_Nobeti dakikaları
- Ana koşu: sancak dk 28 → "NÖBET SÜRÜYOR · 9./10. DAKİKA"; ocak dk 38 → "KAYIT AÇIK · 12 NÖBETÇİ". **Faz farklı.**
- Yeniden çekim (`kos2.sh`, dk mod 20 ∈ 1..9 bekledi): sancak dk 2 (23:01) → "NÖBET SÜRÜYOR · 3. DAKİKA" (880 ve 667);
  ocak dk 3 (23:02) → "NÖBET SÜRÜYOR · 4. DAKİKA". İkisi de "sürüyor" → `cek/` içindeki 4 Kristal görseli bunlarla DEĞİŞTİRİLDİ
  (eskiler `cek_kristal_eski/`), `cift4` ve `tarama` yeniden üretildi.
- EN: sancak dk 47, ocak dk 56 (EN Kristal görselleri açılmadı).

## Savas_Ici_Minimum_HUD (kayıt)
İki halk, 880 ve 667: **DALGA 2/3** + "KÜÇÜK BANDİKUT · PUSU" afişi, 3 Küçük Bandikut (Sv.1). (t3: 880 Dalga 1/3, 667 Dalga 2/3.) Referans Dalga 1/3, Kül Şövalyesi.

## Çiftler
`python3 tools/p35/b3_cift.py t3_kabul/ref t4_kabul/cek t4_kabul/cift4` → **108**, EKSIK 0 (Kristal değişiminden sonra yeniden koşuldu).

## Doğruluk taraması (puanlama değil) — `tarama/<Ekran>.jpg` (ref | 880 | 667, iki halk); notlar `tarama_notlar.txt`
55 ekranın hepsi açıldı. İki halk doğru (sancak Ardanver/Elentha mavi; ocak Thrak/Kragmir kırmızı).
Boş/hata/yükleniyor/üstte kalan pencere/öğretici **görülmedi**. Yanlış durum: yalnız Kristal faz uyuşmazlığı (düzeltildi, yukarıda).
Tur 4 yapısı değişen ekranlar:
- Oyuncu_Pazari: SATIN AL sekmesi açık, tablo dolu (sancak "Usta Gölge Çizme +3", ocak "Zırhdelen Balta +5" seçili; 880 1/6, 667 1/8, 24 ilan); Seçili Eşya + SATIN AL görünür. Stat listesi kaydırma alanında alttan kesik (aşağı ok).
- Bagimsiz_Canta: Hepsi sekmesi, Kabuk Savaşçı Miğfer +7 seçili, detay + Kuşan/Örs'e Bas/Pazara Koy/Parçala/Sat, 107/120. Detayda 4. stat satırı yarım (kaydırma).
- Basarimlar_Koleksiyon: "Vahran Koleksiyonu" sekmesi (Eşyalar 105/698, Yaratıklar 122/122, Bosslar 23/23, Destan 0/8); alt liste kaydırmada kesik.
- Kader_Carki: çark + Kor/Ayaz/Şimşek "30 parça · kırma 10 · DOKUN: KIR"; ref'teki "Çarkı Çevir/Günlük hak" yok (tasarım farkı, hata değil).
- Diyar_Haritasi: Otağ → Harita sekmesi; sancak 1/4, ocak 3/4 bölge; harita + puan çubuğu. Doğru.
- Ahir_Ic_Mekan: 3 binek/yoldaş satırı + "AÇ · 2.500 AKÇE"; ref'teki Binekler/Yoldaşlar sekmeleri yok; 880'de liste altında boş çerçeve alanı.
- Iksirci_Maelis: İksirler + Parşömenler açılır, Can/Mana kartları ×1/×5/×10, Maelis portresi. Doğru.
- Yetenekler_Agac: Yetenek(88) sekmesi, Hücum/Siper/Öfke ağaçları, Vuruş detayı. Doğru.
- Karakter_Secme: tam belirmiş (logo, liste, bilgi paneli, OYUNA GİR opak; yarı saydam öğe görülmedi). Karakter Sv. 1 (ref Sv. 53; veri farkı).
Diğer durum notları: Ortak_Yukleme "%100 HAZIR" (ref %78; t3 ile aynı). Ayarlar: Otomatik/En Düşük seçili (ref Yüksek). Çevrimiçi Ödüller: ilk sandık sayaçta 2:28 (ref AL hazır). Diyarın Hâli: gerçek saat 01:27 Gece. Sohbet: sağ "Çevrimiçi" sütunu yok. Ogretici_Orman: Yashka 1/4 + İleri; Saman_Yashka 1/2; Zafer 3 yıldız.

## Dokunma 44×44 — `dokunma/OZET.md` (olcum_*.json; `araclar_t3/dokunma_ozet.py`)
55 ekran × 2 ölçü × 2 halk ölçüldü, ölçüm hatası 0. Tekil ihlal: sancak 880: 3, sancak 667: 4, ocak 880: 3, ocak 667: 4. **Hepsi Karakter_Ustalik**:
`kxSlot` 38×37 (667: 34×33), `sp` kx-plus 42×22 (667: 41×22), `kxPick` ivc 50×39 (yalnız 880), `kxF` filtre 36×44 (yalnız 667, on + boş).
**t3 farkı:** Sohbet 667 ihlalleri (`pcard` cn 81×36, `pcard` cav 54×41, `msgMenu` cmore 52×40) **kalktı** (667: 7→4 / 6→4). Karakter_Ustalik aynen duruyor.

## EN göz taraması — `tarama_en/*.jpg` (880 | 667), notlar `en_notlar.txt`
t3 bulguları:
| Bulgu | T4 | Görsel |
|---|---|---|
| "Akçe" para birimi | VAR (Bounty +10% Akçe, DRINK · 600 AKÇE, 434 Akçe, Battle Akçe +8%) | sancak_00_Karakter_Olusturma, sancak_05_Han, sancak_04_Oyuncu_Pazari |
| Sunucu seçimi "SUNUCU SEÇİMİ / Sunucu Adı / Durum / Nüfus" | VAR | sancak_00_Karakter_Olusturma (alt satır) |
| "Otağ" (OTAĞ düğmesi, "OTAĞ · ELENTHA/KRAGMIR") | VAR | sancak_01_Diyarin_Hali, ocak_00 (Kral_Otagi) |
| "Kral Volgar" (ocak başkent) | VAR | ocak_00_Baskent_Ana_Ekran_HUD |
| "OYNA" (Vahran Destanı) + "Demirdiş" | VAR | sancak_02_Vahran_Destani |
| "Başbuğ" | VAR (Taş Yemini ve Otağ sekmesi) | sancak_02 (Tas_Yemini), sancak_01 (Kral_Otagi) |
| Profil 667 "MEMBERSHIP: NO…" | VAR (880 tam) | sancak_03_Profil |
| Takvim "3× Coarse Whets…" CLAIM REWARD altında | VAR (880 ve 667) | sancak_03_Profil (Takvim satırı) |
| Pazar çipleri kesik | YOK (çipler tam; yapı değişti) | sancak_04_Oyuncu_Pazari |
| Meydan sol sekmeler kesik | YOK ("Those who beat you", "Permanent bonus" tam) | sancak_04 (Meydan_Dovus satırı) |
| Taş Yemini başlığı "…perior Race" | YOK ("Superior Race: Elentha · 34" tam) | sancak_02 (Tas_Yemini satırı) |
Ek: Ayarlar "Shadow: Zemin lek…/Zemin lekesi", "Efektler: Off" Türkçe (VAR, sancak_05 alt satır). YENİ kesilmeler: Meydan 667 "50 pts to the Silver league · 0 G / 0 M /" sağda kesik ve "10/10 hak" (Türkçe "hak"); Han 667 "Instant +35 Energy (does not exceed max e…" düğme altında kesik. Otağ aday sözleri Türkçe (içerik).
Görsel yolları: /tmp/claude-0/s/353143847047/scratchpad/b3/t4_kabul/tarama_en/

## Komutlar (kök: depo; NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global) — betikler `kos.sh`, `kos2.sh`, kayıt `kos.log`, `kos2.log`, `cek_*.log`
```
python3 -m http.server 8781 -d oyun-son
PORT=8781 OLCE="$(cat docs/B_KOORDINASYON/kanit_fable/b3/devir/araclar/olce.js)" node tools/p35/b3_cek.js {sancak|ocak} $K/cek 880x406,667x375
DIL=en PORT=8781 node tools/p35/b3_cek.js {sancak|ocak} $K/cek_en 880x406,667x375
YALNIZ=Kristal_Nobeti PORT=8781 node tools/p35/b3_cek.js {sancak|ocak} $K/cek_kristal 880x406,667x375   # dk 2/3
python3 tools/p35/b3_cift.py $B/t3_kabul/ref $K/cek $K/cift4
python3 $B/araclar_t3/dokunma_ozet.py $K/cek   (→ dokunma/OZET.md)
python3 $K/tarama.py $B/t3_kabul/ref $K/cek $K/tarama ; python3 $B/araclar_t3/en_mont.py $K/cek_en $K/tarama_en <halk> <ekranlar>
```
