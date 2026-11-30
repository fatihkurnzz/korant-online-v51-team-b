# Korant Online — hikâye ve içerik verisi denetimi (Fable, 2026-11-30, dal `fable/icerik`)

Taban: `868623c`. Kapsam: ana görevler (`shared/anagorev.js`), Destan (`shared/destan.js`), bölge/aşama/yaratık (`shared/zones.js`,
`bestiary.js`), günlük/haftalık/aylık görevler ve başarımlar (`content.js`, `meta.js`), NPC sözleri (`js/npc-soz.js`, `js/ui-hub.js`
kral sözleri), rehber ve öğretici metinleri (`js/ui-rehber.js`, `js/ui-kalicilik.js`), zindan/etkinlik tabloları (rules, pvp, baskin,
nobet, kule, yemin, anit, npc). Onaylı kimlik korundu: hiçbir karakter, yaratık, boss, eşya, yer, yetenek, sunucu ya da halk adı
değişmedi (`test/icerik/adlar.mjs`: `shared/` içindeki 549 `name:` geçişi, 523 tekil, tabanla birebir). Kural sayısı değişmedi.

## Kalıcı testler (`test/icerik/`, `bash test/calistir.sh` 5a adımında koşar)
| Betik | Ne denetler | Denetim sayısı | Taban (868623c) | Şimdi |
|---|---|---|---|---|
| `butunluk.mjs` | 64 görev/16 bölüm şekli, önkoşul kimlikleri, döngü yok, 'Git' eylemi ve bölgesi, ödül türleri, ilerleme kaynağının başvurduğu aşama/bölge/Destan/başarım kimlikleri, hedefin tavanı (dalga, kat, artı, yıldız, eşsiz), metindeki sayı = hedef, metindeki açılış seviyesi = `mqMinLevel`; Destan sırası, seviyeler, iki halkın anlatısı, bulmaca cevapları, boss, iki halk için savaş kurulumu ve yoldaşın halkı; 100 aşama, kapı yaratıkları, yetenek/eşsiz başvuruları; günlük/haftalık/aylık görev sayaçlarının gerçekten artması ve ad↔hedef; başarım kademeleri; takvim/çevrimiçi/dükkân ödülleri; NPC söz anahtarları; UNLOCK aralığı | 1944 | 0 KALDI | 0 KALDI |
| `ilerleme.mjs` | 2 halk × 4 sınıf, 1→65 seviye benzetimi (gerçek `mqState`, `mq.claim`, `destan.solve`, `finishChapter`): 64 görevin ve 8 Destan bölümünün hepsi bitiyor mu, Destan açılış seviyesinde oynanıyor mu, görev 'Git' kilidinden önce bitemiyor mu, zamanlama halka/sınıfa göre ayrışıyor mu | 168 | 0 KALDI, 2 UYARI | 0 KALDI, 2 UYARI |
| `metin.mjs` | 182 dosyadaki 7513 Türkçe dize: EXP yok, para birimi Akçe/Yakut, eski terimler (Rahibe, Dipsiz Kuyu), sabit açılış seviyeleri = kural, azami seviyeyi aşan örnek yok, XP eğrisi ve maden bedeli metni = kural, temel yetenek seviyeleri, Destan'da karakterin ilk geçtiği yerde tanıtılması (iki halk ayrı), eğik çizgili ad yer tutucusu, görev metninde tek halka özgü ad, Taş Yemini kronolojisi, "kor katı" tanımı, kral/NPC sözlerinin halk bakışı | 30239 | **20 KALDI** | 0 KALDI |
| `adlar.mjs` | `shared/` ad tabanı (`ad_tabani.json`, 868623c'den) | 1046 | 0 | 0 |
| `en_anahtar.mjs` | Yalnız rapor: EN sözlüklerindeki bayat Türkçe anahtarlar (başarısızlık döndürmez) | — | — | — |

Ölçüm (`docs/fable/kanit/icerik/`): `bash test/calistir.sh` → TÜMÜ GEÇTİ (P35 görev kabulü 274, R5 40, replay v11/v19, sunucu+PostgreSQL dahil;
`calistir_ozet.txt`). Tabanın `metin.mjs` çıktısı: `metin_taban_868623c.log`. Tarayıcı testleri koşulmadı (kapsam dışı).

## Bulunan ve düzeltilen kusurlar (25)
Mekanik test yakaladı (20 KALDI satırı, 13 kusur):
1. `shared/anagorev.js:80` m25 — "Thrak/Bran sınır karakolunda…": iki halkın adı eğik çizgiyle birleşmiş yer tutucu; Bran Yemin Pazarı'ndaki çocuk (Elentha'nın izcisi Corin), Elentha oyuncusu Thrak'ı henüz tanımıyor. → "Sınır karakolunun izcileri gri cübbeli gölgeler görmüş."
2. `anagorev.js:95` m37 — "Taş Yemini çatlıyor": taş Destan II'de Kızıl Ay gecesi yarıldı (kronoloji). → "Kızıl Ay gecesi yarılan Taş Yemini’nin sırrı seni bekliyor".
3. `anagorev.js:107` m47 ve 4. `:127` m63 — "Kor katlarında 25./50. kata in": kor katları 50'den sonrası (`pvp.js CLIMB.deep`); doğru yer adı Yeraltı Ocağı (başarım metniyle aynı). → "Yeraltı Ocağı’nda N. kata in."
5. `anagorev.js:28` bölüm 5 açıklaması "Divan, kuyu ve çark" — Dipsiz Kuyu artık Avcı Seferi. → "Divan, sefer ve çark" (`desc`, ad değil).
6. `shared/content.js:28,31` nitelik açıklamalarında "Rahibe" — sınıf Şifacı (Kragmir'de Şaman). → "Şifacı/Şaman".
7–8. `js/ui-rehber.js:83` XP metni "50 × seviye + 8 × seviye²" kuraldaki `XP_CURVE_R20` ile 20. seviyeden sonra uyuşmuyor ve 8. örnek azami seviyenin (65) dışında "79. seviye". → eğri tarifi + `GAME.maxLevel - 1` örneği (sayılar `xpNeed`'den).
9. `ui-rehber.js:144` maden yükseltme bedeli "seviye² × 500" — kural `MINE.upCost = 650 × seviye²`. → `${MINE.upCost(1)}`.
10. `js/ui-kalicilik.js:559` öğretici: "6 aktif ve 1 pasif… altı temel yetenek 1, 2, 4, 6, 9 ve 12. seviyede" — kural: savaş çubuğunda en çok `LOADOUT_ACTIVES`=5 aktif, pasifler düzene alınmaz (hepsi etkin), temel yetenekler sınıfa göre 3/5/8/10 (Savaşçı), 3/5/8 (Suikastçı, Şifacı), 3/5 (Büyücü). → metin kuraldan üretiliyor (`baseActives(clsOf(S))`, `LOADOUT_ACTIVES`, `SKILL_POINTS_FROM_LEVEL`).
11. `shared/destan.js:24,26` II: Dorrak ve Seraine iki halkta da tanıtılmadan geçiyor → "Kragmir hükümdarı Dorrak", "Elentha hükümdarı Seraine" (II'nin sonu zaten "iki hükümdar" der).
12. `destan.js:32` III (Kragmir) ve `:34` III (Elentha): Yashka tanıtılmıyor → "Şaman Yashka" / "Kragmir’in şamanı Yashka".
13. `destan.js:58` V (Elentha): Thrak ilk kez adıyla geçiyor → "Kragmir izcisi Thrak".

Okuyarak bulunan (test penceresi yetmedi ya da test kapsamı dışı), elle düzeltildi:
14. `destan.js:34` III (Elentha): Ugrath ve Volgar ilk kez tanıtımsız → "Ork savaşçısı Ugrath düşer; oğlu Volgar, bugünün Kragmir kralı, …".
15. `destan.js:43` IV (Kragmir): sahne Elentha sarayında geçiyor ama Kragmir anlatısında bakış belirtilmiyordu; Edran tanıtılmıyordu → "Ovanın öbür ucunda, Elentha kralı Edran’ın taç giydiği gece…".
16. `destan.js:45` IV (Elentha) ve 17. `:63` VI (Kragmir): Marven unvansız ilk geçiş → "Mareşal Marven".
18. `destan.js:83` VIII (Elentha): Adsız tanıtılmıyordu (Kragmir anlatısında tanıtılıyor) → "Küllerin Tarikatı’nın lideri Adsız".
19. `destan.js:68` VII bulmaca yorumu "rün eşle" diyordu; veri soru-cevap. Yorum düzeltildi.
20. `js/ui-hub.js:86` Kral Edran: "Lira … tutanak buldu" — Destan IV'te tutanağı Edran ve Lira birlikte bulur → "Lira ile … bulduk".
21. `anagorev.js:73` m22 Mühür Kıran Sv.20'de açılıyor, Mühürlü Oda Sv.30 (`UNLOCK.seal`); metin seviyeyi söylemiyordu (m18/m19 söylüyor) → "(30. seviye, Kapı → Zindanlar)". Metin/kural testi artık bunu da sınar.
22. `ui-rehber.js:221` Akın satırı sabit `12` → `UNLOCK.arena` (kural Akın'ı `need(p,'arena')` ile açar; değer aynı, kayma önlendi).
23. `ui-rehber.js:92` "altı temel yeteneği vardır" → "temel yetenekleri vardır (tablo)" (sınıfa göre 2–4).
24. `anagorev.js:43` bölüm şekli yorumu ("sonraki bölümün a'sı bu bölümün d'sine bağlanır") P35'ten beri yanlış; düzeltildi.
25. `ui-kalicilik.js:25` "OTO 10. seviyede açılır" yorumu; `OTO.lvl` 1 (combat.js'e dokunulmadı, yalnız yorum).
Testler: yukarıdaki kusurların her sınıfı için kalıcı denetim eklendi ve `calistir.sh`'e bağlandı.

## Açık bırakılanlar (neden)
- **Destan VII Kragmir yoldaşı Şaman Yashka** (`destan.js:96` `case 7`): anlatıda taşta Thrak ve Lira var, Yashka yok; Elentha'da yoldaş Lira (rogue). Yashka kendi halkından, metin bu çatışmayı "oynanış sınaması" diye işaretliyor. Thrak'a çevirmek yoldaşın sınıfını (priest→rogue) ve Kragmir'in VII zorluğunu değiştirir → denge/oynanış kararı; düzeltilmedi, öneri.
- **İsteğe bağlı görevlerin erken açılması** (UYARI): m18 Şan Divanı Sv.12'de açılır, Sv.25 ister; m22 Sv.20'de açılır, Sv.30 ister. Metin seviyeyi söylüyor, 'Git' düğmesi kilitli ve sebebi yazıyor; ağaç P35 kabul testiyle sabit olduğu için önkoşul değiştirilmedi.
- **Zorunlu yolda seviye sıçraması**: benzetimde m24 Sv.40, m41/m45 Sv.60, m56 Sv.65'te alınıyor (aşamaların seviyesi böyle). m44 "Seviyeni 50’ye çıkar" önkoşulu m41 yüzünden fiilen Sv.60'ta alınır; m49 (58) ve m53 (62) de önkoşul nedeniyle 60/64'te. Metin yanlış değil ama hedef sayıları anlamını yitiriyor; ödül/ağaç P35 testiyle kilitli → tasarım kararı.
- **Yaratık adlarında büyük/küçük harf tutarsızlığı** ("Giant golem", "Tree ghost King", "LICH", "Death knight"): onaylı adlar; değiştirilmedi.
- **Başarım `well` adı/unvanı "Dipsiz Yürek"/"Kuyu Bekçisi"**, eski Dipsiz Kuyu'dan kalma; ad/unvan kimliği olduğu için değiştirilmedi.
- **Ödül dengesi**: görev ödülleri komşularla kabaca orantılı; açık bir yazım hatası bulunmadı (değiştirilmedi; P35 testi `reward`ı sabitler).
- **Rehber dışı başka diller/ekranlar**, tarayıcıda görsel doğrulama yapılmadı.

## Bayat İngilizce anahtarlar (js/i18n'e dokunulmadı; sahibi başka işçi)
Bu değişiklikle bayatlayan (yeni Türkçe metnin EN karşılığı yok, eski anahtar artık kullanılmıyor):
- `en-content.js`: "Savaşçı ve Rahibe saldırı. Öbür sınıflara etkisi yok." · "Bütün sınıflara mana; Rahibe ayrıca büyü gücü."
- `en-ui.js`: "6 aktif" · "Karakterin savaşa temel saldırı, " · " ve 1 pasif yetenekle girer; altı temel yetenek 1, 2, 4, 6, 9 ve 12. seviyede açılır. 10. seviyeden sonra gelen puanları ağaçlara dağıtır, güçlü yetenekleri yuvalara koyarsın." · "Divan, kuyu ve çark" · "Mühürlü Oda’yı bir kez kazan (Kapı → Zindanlar)."
Ayrıca değişen m25/m37/m47/m63, Destan anlatıları, Rehber XP/maden satırları ve Edran sözü için EN sözlükte zaten kayıt yoktu (çeviri eksik, bayat değil).
Önceden var olan: `en-content.js` 2283 anahtarın 824'ü güncel kaynakta geçmiyor (tabanda 822; kaba eşleme — `{n}` parçaları gevşek aranır,
üretilen bölüm kaba sayılabilir). Örnekler: eski yetenek/eşya adları ("Dağ Yaran", "Kor Seli", "Tunç Yürek", "Bozkır Akıncısı"), eski nitelik
açıklamaları ("Yakın dövüş saldırısı."). Tam liste: `kanit/icerik/en_content_bayat_tumu.txt`; fark: `kanit/icerik/en_anahtar_fark.txt`.
