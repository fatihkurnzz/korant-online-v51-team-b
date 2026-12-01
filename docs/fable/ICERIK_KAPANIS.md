# İçerik kapanışı: Yashka, İngilizce, içerik yükümlülükleri, HUD (1 Aralık 2026)

Dal `f3/f_icerik`, çalışma ağacı `wt3/f_icerik`, taban `d4a1dc4`. Push yapılmadı.
Dokunulmayanlar: `shared/battle.js`, `meydan-denge.js`, `items.js`, `hero.js`, `skills.js`, `bots.js`, `solo.js`, `modes.js` ve
`index.html` yükleme düzeni. `shared/` içinde yalnız `destan.js`'te bir anlatı cümlesi değişti (salt metin).
Kanıtlar `docs/fable/kanit/{yashka,dil2,icerik2}/` altında. Makine 2 çekirdekliydi; ölçüm sırasında yük ortalaması 5–8 arasındaydı.
Tarayıcı turları tek Chromium örneğiyle, sırayla koşturuldu (yerel kip, `python3 -m http.server 8805 -d oyun-son`).

| # | İş | Durum |
|---|---|---|
| 1 | Şaman Yashka tek kimlik (yaşlı ork kadın) | **Yapıldı.** 2 kusur düzeltildi. Varsayılan çarşı fotoğrafında ayrı figür yok, aşağıda yazılı. |
| 2 | İngilizce | **Yapıldı.** 911 yeni karşılık eklendi. Statik taramada çevrilmemiş arayüz dizgisi 0. 281 dizgi gerekçeli kapsam dışı. İki halkta 25'er ekranda korunan adlar dışında Türkçe 0 kaldı. |
| 3 | İçerik yükümlülükleri | **Tablo aşağıda.** 5 açık tasarım maddesine karar verildi. 2 bağlantı kusuru düzeltildi (6 durum görseli, Son direniş olayı). Dinleme ve gerçek cihaz hâlâ kanıtsız. |
| 4 | HUD kısa regresyonu (iki halk) | **Geçti.** P35 DOM ölçümleriyle aynı. |

## 1. Şaman Yashka

Karar `SON_EKSIKLER.md §2`'deki kanıta dayanır: **Yashka, Kragmir'in yaşlı ork kadın şamanıdır.** Bu turda o kimliğin
geçmediği yerler arandı. Arama `rg -i yashka` ile yapıldı (`oyun-son/js`, `shared`, `css`, `i18n`). Yeni görsel üretilmedi.

| Yer | Önce | Şimdi | Kanıt |
|---|---|---|---|
| Öğretici orman portresi (`orman.js`, G4 `yashka`) | yaşlı ork kadın (SON'da düzeltildi) | aynı | `kanit/yashka/1_ogretici_orman_ocak.jpg` |
| Öğretici anlatıcı simgesi (`ui-kalicilik.js NARR.ocak`) | G4 yüz karesi `yashka`. Yedek SVG "kemik takılı kadın şaman" | aynı (zaten tutarlı) | kaynak |
| Yemin Pazarı diyaloğu (`ui-anit.js ACT.yashka`, G4 portre) | yaşlı ork kadın | aynı | `3_diyalog_portresi_*.jpg` |
| **Çarşı dünya figürü, Kragmir** (`hub2d.js NPC_HAR['carsi-ocak']`) | `npc-saman-kragmir` (sakallı erkek ork şaman) | **`npc-yashka`** (Elentha çarşısındaki onaylı kadın figürün aynısı) | `2_carsi_dunya_figuru_ocak.jpg`, `2c_figur_varliklari_yeni_solda_eski_sagda.jpg` |
| Çarşı dünya figürü, Elentha | `npc-yashka` | aynı | `2_carsi_dunya_figuru_sancak.jpg` |
| **Destan VII savaşındaki yoldaş "Şaman Yashka"** (`savas-birim2d.js`) | cinsiyet addan karma ile seçiliyordu. "Şaman Yashka" **erkek** Şifacı çizimiyle çıkıyordu. Aynı kusur Lira (Destan VI, erkek), Volgar ve Edran'da (Destan VIII, kadın) da vardı | adı bilinen hikâye karakterleri kanonik cinsiyetle çizilir (`KANON_CINS`). Yashka → Kragmir **kadın** Şifacı çizimi (`b2d-ocak sifaci-kadin`) | `4b_destan7_savas_yoldas_ocak.jpg`, `4c_savas_yoldas_kirpim_ve_cizimler_kadin_erkek.jpg` (soldan: savaştaki yoldaş, kadın çizimi, eski erkek çizimi) |
| Destan VII (Kragmir) anlatısı | yoldaş Yashka anlatıda hiç geçmiyordu | bir cümle eklendi: Yashka izcilerin ardından taşa gelir, sınamada yanında savaşır (metin; sınıf/zorluk aynı) | `shared/destan.js`, test `icerik/metin` geçer |
| Ses repliği eşlemesi (`npc-ses.js`) | Yashka'nın repliği yok. `yashka` binası hiçbir sese bağlı değil | değişmedi (yanlış eşleme yok) | kaynak |
| Ansiklopedi / Rehber | Yashka maddesi yok | — | kaynak |
| Kristal Nöbeti / Anıt NPC adı, ana görev m29/m30, Destan III/IV metinleri | yalnız ad, zamir yok | aynı | kaynak |
| EN metinleri ve zamirler | Yashka için zamir geçmiyordu | Thrak'ın sözünde kadın zamiri: "…neither an orc's hand nor a human's, *she* says. *Her* bones have grown old…" | `js/i18n/en-ui.js` |
| 3B otağ (`town.js BUILD.yashka`) | çadır + totem, figür yok | — | kaynak |

> **Güncelleme (2 Ara 2026, `f4/q_yashka`):** aşağıdaki sınırlar `YASHKA_GORSEL_SARTNAME.md`'de kapatıldı ya da şartnameye bağlandı. Varsayılan çarşı fotoğrafına onaylı `npc-yashka` figürü ayrı katman olarak eklendi. Erkek `npc-saman-kragmir` ve eski orman portresi yayın kümesinden çıkarıldı. Savaş çizimi yeni çizim bekliyor. Denetim: `test/icerik/yashka_kimlik.mjs`.

Kalan uyumsuzluk ve sınırlar:
- **Varsayılan Yemin Pazarı tek parça boyalı fotoğraftır** (P28 kararı, `hub2d.js s2Kur`). Bu sahnede ayrı NPC figürü çizilmez, Yashka'nın
  yerinde yalnız etiket durur (`2_carsi_varsayilan_foto_*.jpg`). Fotoğrafta o noktada belirgin bir Yashka figürü yok. Yeni görsel
  gerektirdiği için dokunulmadı. Figürler yalnız yedek sahnede çizilir (`?sehir=0` / `dd_sehir='0'`); yukarıdaki düzeltme o sahneye ait.
- Savaştaki yoldaş çizimi, halkın genel **kadın Şifacı** çizimidir (genç görünümlü, boynuzlu miğferli ork kadın). Yaşlı ork kadına özgü
  bir savaş çizimi yok. Cinsiyet artık doğru ama yaş uyumsuzluğu kalıyor. Gidermek için yeni çizim gerekir (VARLIK_GEREKLI). En az müdahale bu.
- `npc-saman-kragmir` görseli (p23-npc-png.js) ve SON'da kullanımdan kalkan eski orman portresi (`p26-orman-png.js 'yashka'`) artık
  kullanılmıyor. Dosyalar otomatik üretildiği için silinmedi.

## 2. İngilizce

### Kural
Türkçe kanonik adlar ve kimlikler değişmedi. `test/icerik/adlar.mjs` 549 ad tabanla birebir aynı. Çeviri yalnız görüntü katmanında
(`js/i18n/en-ui.js` `EN_EXTRA` sonundaki "İÇERİK KAPANIŞI" bölümü) yapıldı. Korunan terimler `test/dil/suz.py` kuralıyla aynı:
Akçe, Yakut, Başbuğ, Otağ, Ares, Elentha, Kragmir, Vahran, Demirdiş, Tepegöz, rütbeler (Yalın, Onbaşı, Çavuş, Yüzbaşı, Binbaşı),
kişi ve yer adları ve yapay oyuncu adları. İçerik adlarının EN karşılığı (ör. Kül Kurdu → Ash Wolf, Dev Solucan → Giant Worm) mevcut
`en-content.js` terimleriyle aynı.

### Yapılan
- 911 yeni karşılık. Kapsam: Rehber/Ansiklopedi'nin tamamı (195 madde). Öğretici ve orman. Geç oyun ekranları: Sancak, Anıt, Hisar ve
  ittifak, Kristal Nöbeti, Kül Kulesi, Gök Yarığı, Avcı Seferi, Dünya Baskını, Örs, Premium, Klan, Sezon, Han, Ahır, Destan, Mini Dizi.
  Savaş sonucu, Nöbet ve Anıt şeritleri. Sunucu ve kural iletileri (`shared/*` `fail()` metinleri, `errText` önce iletinin çevirisine bakar).
  Haftalık düzen satırları, bot klan ilanları, kral sözleri, hikâye cümleleri.
- Bot klan adının yarı çevrilmesi ("Sarp Raiders") önlendi: `ui-hisar.js` ittifak satırında ad `translate="no"`.
- **Otomatik denetim, statik:** `test/dil/en_kaynak.mjs` (`calistir.sh` 5a2 adımı). Küçük bir JS sözcük çözümleyicisi kullanır
  (iç içe şablon, yorum, düzenli ifade). Her dizgiyi HTML parçalarına ayırır, sonra EN sözlüğünden (adlar-tr dahil) geçirir. Sözlük
  anahtarlarıyla joker eşlemesi yalnız `{n}` ya da sayı benzeri değerlere izin verir. Türkçe harfi olmayan Türkçe sözcükler de yakalanır
  ("Seviye ve Statlar" → "Level ve Statlar" böyle bulundu). Kalan dizgi `test/dil/EN_KAPSAM_DISI.json`'daki dosya ya da dizgi
  gerekçelerinden birine uymalıdır, yoksa test KALDI verir.
- **Otomatik denetim, tarayıcı:** `test/tarayici/kapanis.js dil <halk>`. EN kipinde, `dev.level 60` + `dev.gear/give/unlock` + `clan.create`
  ile hazırlanmış kayıtla 21 ekran açılır (sekmeleriyle). Ardından 1-1 savaşı OTO oynanır: VS, savaş içi, sonuç ve **Savaş dökümü**
  (`ACT.repLog`, 39 satır).

### Sonuç ve kalan sayım
| Ölçüm | Önce | Sonra |
|---|---|---|
| Statik: çevrilmemiş arayüz dizgisi (kapsam dışı hariç) | 1198 (tarayıcı sürümü), kaba derlemde 2030 | **0** (7808 parça tarandı) |
| Tarayıcı, sancak: korunan adlar dışında Türkçe metin (25 ekran) | 26 (ilk koşu) | **0** (16 yapay oyuncu adı + "Kragmir Dağ Salonları"nın 200 karakterde kesilmiş hâli) |
| Tarayıcı, ocak (25 ekran) | — | **0** (aynı 17 özel ad) |
| Konsol/JS hatası (iki halk, dil turu) | — | 0 |

Kapsam dışı 281 dizgi (gerekçe `EN_KAPSAM_DISI.json`, sayım `kanit/dil2/en_kaynak.json`):
| Gerekçe | Sayı |
|---|---|
| GPT NPC replikleri, EN'de gösterilmez (`npc-soz.js`, P33 kuralı "çeviri gelene dek boş") | 100 |
| NPC ses altyazısı; ses yalnız TR'de çalar (`ses-v51-harita.js`) | 34 |
| Yükleme ekranı metinleri, EN'de gösterilmez (`yukleme-metin.js`) | 28 |
| Ad zarı hece havuzu (oyuncu adı) | 27 |
| Başlık ikonu anahtar sözleri (görünmez) | 23 |
| Küfür süzgeci sözcükleri (görünmez) | 23 |
| `describe()` parçaları (tam yetenek cümleleri `en-content.js` yetenek-aciklama bölümünde; `yetenek_en.mjs --kontrol` 186/186) | 20 |
| Geliştirici konsol iletileri | 10 |
| Yapay oyuncu/klan adı parçaları | 7 |
| Ekran klavyesinin Türkçe harf düzeni | 3 |
| Veri anahtarı / CSS sınıfı / ses anahtarı | 3 |
| Sunucu denetim günlüğü satırı (oyuncuya gösterilmez) | 1 |
| Çözümleyici yanılgısı (kod yorumu; `<` karşılaştırması) | 2 |

**Çevrilmeyen ama ekranda olmayan:** NPC replikleri (100) ve yükleme metinleri (28) EN'de bilerek gösterilmiyor. Bunları çevirip
göstermek P33 kuralını değiştirir. Bu ürün kararı, yapılmadı.
**Sınırlar:** Statik tarama kabadır. Koşullu HTML'in böldüğü cümleler ve çalışma anında birleşen metinler ancak tarayıcıda görülür.
Tarayıcı turu 25 ekranla sınırlı. Hisar/Sancak/Anıt/Kristal gibi kiplerin **savaş içi** ekranları EN'de oynanmadı; yalnız giriş ve VS
ekranları görüldü. Türkçe harfsiz Türkçe sözcük denetimi bir sözcük listesine dayanır.

## 3. İçerik yükümlülükleri kapanışı

Kaynak: `/home/claude/korant_src/TUM/00_FABLE_NIHAI_GOREV.md` (`p01/` kopyasıyla birebir). §6 "Hikâye, içerik, bölgeler ve özellikler",
"Görsel kalite", "Müzik, ses, animasyon ve efektler" ve §2/§11 kimlik maddeleri madde madde ayrıldı. Kayıtlarla karşılaştırıldı:
`ICERIK_DENETIMI.md`, `FABLE_EKRAN_KABUL.json`, `P35_KARSILASTIRMA.json`, `SES_DENETIMI.md`, `FABLE_TUM_HATALAR.json`.
Durumlar: **doğrulanmış** (kanıt var, bu turda yeniden yapılmadı ya da bu turda kapatıldı) · **açık** · **kanıtsız**.

| # | Madde (§) | Kanıt | Durum |
|---|---|---|---|
| 1 | Ana hikâye: 8 Destan bölümü, iki halk anlatısı (§6) | `icerik/butunluk` (1944), `metin` (30 447), `ilerleme` 2×4 sınıf 1→65 (8 bölümün hepsi biter) | doğrulanmış |
| 2 | Halk geçmişi ve motivasyonlar, kral/NPC sözlerinin halk bakışı (§6) | `metin.mjs` halk bakışı denetimi, ICERIK 14–20 | doğrulanmış |
| 3 | Kronoloji (Taş Yemini, Kızıl Ay) (§6) | `metin.mjs` kronoloji denetimi, ICERIK 2 | doğrulanmış |
| 4 | Görev ağacı: 64 ana görev, önkoşul, ulaşılabilirlik (§6) | `butunluk`, `ilerleme`, P35 görev kabulü 274 | doğrulanmış |
| 5 | Günlük/haftalık/aylık döngü, başarımlar (§6) | `butunluk` sayaç ve kademe denetimleri | doğrulanmış |
| 6 | NPC bağlantıları (söz anahtarları, diyaloglar, ekranlar) (§6) | `butunluk` NPC söz anahtarları; P35 108 referans (Halvor, Maelis, Yashka diyaloğu) | doğrulanmış |
| 7 | NPC kimlik tutarlılığı: Yashka (B-23 kalanı) | §1 bu tur | doğrulanmış (bu tur kapatıldı; varsayılan çarşı fotoğrafı sınırı yazılı) |
| 8 | Hikâye karakterlerinin savaş çizimi doğru cinsiyette (Destan yoldaşları) | §1 bu tur: `KANON_CINS`, Destan VII çekimi | doğrulanmış (bu tur bulundu ve düzeltildi) |
| 9 | Boss ve yaratık bağlantıları (aşama/kapı yaratığı, boss) (§6) | `butunluk` 100 aşama, 146 yaratık; `efekt_animasyon` 146 yaratık → çizim | doğrulanmış |
| 10 | Bölgeler, geçişler, erişim koşulları (UNLOCK) (§6) | `butunluk` UNLOCK aralığı; `metin` açılış seviyesi = kural (8) | doğrulanmış |
| 11 | Binalar, depolama, üretim (maden, han, ahır) (§6) | P35 Maden/Han/Ahır ekranları; `metin` maden bedeli = kural; bu tur Han/Ahır EN | doğrulanmış |
| 12 | Klan, sosyal sistemler, sıralamalar (§6) | P35 Klan/Sıralama/Arkadaşlar/Sohbet; bu tur Klan + Hisar/ittifak (iki halk, EN) | doğrulanmış |
| 13 | Eksik/işlevsiz içerik: ICERIK'te açık 5 tasarım maddesi (B-27) | aşağıda "5 tasarım maddesi" | doğrulanmış (karar verildi; 1'i metinle çözüldü) |
| 14 | Türkçe ve İngilizce anlatım ve terminoloji (§6; B-15) | §2 bu tur | doğrulanmış (savaş içi kip ekranları hariç; madde 25) |
| 15 | Mevcut adlara dokunmama (§2, §11) | `icerik/adlar` 549/523 tabanla aynı (bu turda yeniden koşuldu) | doğrulanmış |
| 16 | Sınıf/halk/cinsiyet ayrımı: kahraman çizimleri (§6 görsel) | `efekt_animasyon`: 2 halk × 4 sınıf × 2 cinsiyet = 16 çizim; bekleme, saldırı hazırlık/vuruş, vurulma, yere düşüş, büyü, zafer 16/16 | doğrulanmış |
| 17 | Canavar/boss çizimleri tanımlı ve yüklenebilir (§6 görsel) | `efekt_animasyon`: 146 türün hepsi eşlemeli, paket/anahtar var, bekleme pozu geçerli WebP. Saldırı ve vurulma 148/148 (halk paketi iki kez sayılır) | doğrulanmış |
| 18 | Ölüm animasyonu (§6 "bekleme/saldırı/vurulma/ölüm") | Kahramanda `yere-dusus` 16/16. Yaratıklarda ayrı ölüm pozu yok; ölüm `EVENT_FX.kill` → `dissolve` şeridiyle çizilir (uygulanmış, şerit WebP) | doğrulanmış (yaratık ölümü efektle; ayrı poz yok, tasarım) |
| 19 | Yetenek efektleri tanımlı ve yüklenebilir (§6 animasyon/efekt) | `efekt_animasyon`: 203 yetenek, 191 etkin; anim ∈ ANIM_FX; element ∈ ELEMENT_FX; 28 efekt adı `fx.js`'te uygulanmış; 21 şerit `vfx-png.js`'te WebP; 4 P26 VFX | doğrulanmış. **Bu turda kusur bulundu:** 6 durumun (armorUp, hpUp, strUp, resUp, weakP, hpDown) görseli yoktu (`statusMark` sessiz geçiyordu). Mevcut işaretlerle bağlandı |
| 20 | Motor olayı → animasyon bağlantısı (§6 senkron) | `efekt_animasyon`: `battle.js` her olay türü `combat.js`'te oynatılıyor. **Bu turda kusur:** `lastStand` (Son direniş) oynatılmıyordu (SES_DENETIMI §6 "gözlem"). Yüzen yazı ve `resist` efekti eklendi | doğrulanmış |
| 21 | Animasyon–ses senkronu (§6) | SES_DENETIMI §6. A-05 (Boss kükremesi zamanlaması) ve A-07 (bannerPoint, bdw raunt, yoldaş şeridi sessiz) tasarım kararı olarak açık | açık (ses tarafı; animasyon doğrulanmış) |
| 22 | Müzik, ortam, SFX ve NPC replik tetikleyicileri (§6) | SES_DENETIMI: 70 dosya + 36 NPC repliği bağlı; S-01…S-12 düzeltildi | doğrulanmış (bağlantı) |
| 23 | Ses kalitesi, Türkçe NPC telaffuzu, dinleme kabulü (§6) | B-24: dinleme yapılamadı | kanıtsız |
| 24 | Açılış müziğinin özgün kaydının korunması (§2) | SES_DENETIMI (`mus.intro` korunan), B-11 | doğrulanmış |
| 25 | Zindan, boss, Dünya Baskını, Sancak, Anıt, Hisar, Kristal **savaş içi** ekranları (§6 UI; FABLE_EKRAN_KABUL "doğrulanamayan") | Bu turda giriş/VS ekranları iki halkta EN çekildi (`kanit/dil2`). Savaş içi yalnız 1-1 ve Destan VII | kanıtsız (savaş içi) |
| 26 | Lisans ve kullanım hakkı kayıtları (§6) | A-09, B-24: teslimde yok | kanıtsız (dış bağımlılık) |
| 27 | İki halkın görsel kimliği, armalar, sancaklar, HUD (§2, §11) | P35 108 referans; bu tur HUD regresyonu (§4) | doğrulanmış |
| 28 | Gerçek cihaz/telefon | yapılmadı (ana görev §9: zorunlu değil) | kanıtsız (kapsam dışı) |

### 5 tasarım maddesi (ICERIK_DENETIMI "Açık bırakılanlar", B-27): kararlar
1. **Destan VII Kragmir yoldaşı Yashka anlatıda yok.** Karar: yoldaş Yashka kalır. Thrak'a çevirmek sınıfı (priest → rogue) ve VII
   zorluğunu değiştirirdi. Anlatıya tek cümle eklendi (`destan.js` VII ocak intro 3. satır), EN karşılığı da yazıldı.
   `butunluk`, `metin` ve `adlar` testleri geçer. Savaş çizimi de artık kadın (§1).
2. **İsteğe bağlı m18/m22'nin erken açılması.** Karar: değişmez. Metin seviyeyi söylüyor. "Git" kilitli ve kilidin nedeni yazıyor
   (`ui-anagorev.js` `mqMinLevel` satırı). Ağaç P35 kabulüyle (274) sabit; önkoşulu değiştirmek onaylı ağacı bozar.
3. **Zorunlu yolda seviye sıçraması (m44 "50'ye çık" fiilen Sv.60'ta).** Karar: değişmez. Görev o an kendiliğinden tamamlanır, ilerleme
   engeli yok. Hedef sayıları ve ödüller P35 testiyle kilitli.
4. **Yaratık adlarında büyük/küçük harf** ("Giant golem", "LICH"). Karar: değişmez. Ana görev §2 adların yazımını da korur.
5. **Başarım `well`: "Dipsiz Yürek" / "Kuyu Bekçisi".** Karar: ad ve unvan değişmez (kimlik). Açıklama metni zaten doğru:
   "Avcı Seferi’nde n dalga temizle".

### Animasyon/efekt denetimi
`node test/icerik/efekt_animasyon.mjs oyun-son` (`calistir.sh` içerik adımına eklendi): **1368 denetim, 0 KALDI, 0 UYARI.**
Ham çıktı `kanit/icerik2/efekt_animasyon.json`. Örnek ekranlar: savaş içi `kanit/dil2/Savas_Ici_*.jpg`, Destan VII
`kanit/yashka/4b_*.jpg`. Denetimin sınırı: "yüklenebilir" WebP başlığı ve bağlantıyla ölçülür. Her karenin gözle incelenmesi değildir.

## 4. HUD kısa regresyonu (iki halk)

`test/tarayici/kapanis.js hud <halk>`: Sv.60 kayıtla, 880×406 (başkent ayrıca 667×375).
- İki halkta da `html.h21` (V2.1 HUD) ve `.s2hud` etkin. Elentha ve Kragmir aynı HUD sistemini kullanıyor; renk/arma halka göre.
- Başkent HUD, kompakt Menü çekmecesi, Klan (sancak/arma), Karakter (portre, 122 resim), Profil: **kırık resim 0, taşan düğme 0,
  kesik metin 0.** 11 px altı yazı sayıları P35'teki ölçümle aynı: başkent 4, pencereler 5.
- `ortulu` sayısı (31–32), pencerenin arkasında kalan HUD düğmeleridir. P35 bu sayıyı 12'de kesiyordu, karşılaştırılamaz. Başkentte 0.
- Çekimler gözle incelendi (`kanit/icerik2/hud/*.jpg`). Gerileme görülmedi. 108 P35 düzeltmesinin hepsi yeniden çekilmedi. Bu kısa bir
  regresyondur.

## Testler
- `node test/statik/dosya_siniri.mjs`: geçti (yeni yayın dosyası yok).
- `bash test/calistir.sh` (tarayıcısız): **TÜMÜ GEÇTİ**, çıkış 0. 32 satır, yeni iki adım dahil (`icerik/efekt_animasyon`, `EN kaynak dizgi taraması`). P35 274, R5 40, replay v11/v19/v82/v90, sunucu, güvenlik ve PostgreSQL de geçti. Özet `kanit/icerik2/calistir_ozet.txt`.
- `test/icerik/{butunluk,metin,adlar,efekt_animasyon}`: 0 KALDI. `test/dil/en_kaynak.mjs`: 0 çevrilmemiş.
- Tarayıcı: `kapanis.js` dil ×2, hud ×2, yashka ×2 halk. Konsol hatası 0.

## Yapılamayanlar
- Varsayılan Yemin Pazarı fotoğrafında Yashka'ya özgü figür yok. Yeni görsel gerekir; konsept üretilmedi.
- NPC replikleri ve yükleme metinlerinin EN çevirisi yapılmadı (P33 kuralı; ürün kararı).
- Geç oyun kiplerinin savaş içi ekranları EN'de oynanmadı. Dinleme kabulü, lisans kayıtları ve gerçek cihaz yok.
