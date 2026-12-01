# Nihai teslim: kalan eksikler (SON, 1 Aralık 2026)

Dal `fable/son`, çalışma ağacı `wt/son`. `shared/battle.js`, `meydan-denge.js`, `bots.js` ve `tools/denge` değişmedi.
Kanıtlar `docs/fable/kanit/son/` altında (toplam ≈1,5 MB). Makine yüklüydü (2 çekirdek; ölçüm sırasında load average 2,3–4,7).
Dışarıdan bir çalışma da makineyi kullanıyordu.

| # | Madde | Durum |
|---|---|---|
| 1 | P35'in 14 açık kusuru (B-22) | **Yapıldı.** 6 arayüz kusuru × 2 halk düzeltildi. Kalan 2 kayıt Yashka'ydı (madde 2). |
| 2 | Şaman Yashka portresi (B-23) | **Yapıldı.** Kanıta dayalı tek kimlik seçildi, öğretici orman ona uyduruldu. |
| 3 | Sunucu kipinde uçtan uca tarayıcı testi | **Yapıldı, sınırlı.** Kalıcı test geçiyor. Savaşlar test içinden istemcinin kendi `api.js`'i ve motoruyla oynatılıyor. Arayüzden (canlandırmalı) oynanan savaş da geçiyor (`sunucu_kip_arayuz.js` 6/6). **B-28** bir test hatasıydı, kapandı. Kristal ortak odasında savaş hamlesi **denenmedi**. |
| 4 | İstemci performans ölçümü | **Yapıldı (yalnız rapor).** Bellek sızıntısı yok. Yavaş ağda açılış uzun ama küçük bir düzeltmeyle giderilemiyor. |
| 5 | Küçük güvenlik notları (B-25) | **Büyük kısmı yapıldı.** 413, IP+ad kilidi, ölü kodun kaldırılması tamam. Kayıtta ad sayımı yalnız sınırlandı. |
| 6 | İngilizce kalanlar | **Görünen ekranlarda yapıldı.** Kaba derlemde ~2000 Türkçe parça kalıyor (geç oyun ekranları ve kayıtlar). |

Commit'ler: `bfea5e6` (1+2), `48e55d5` (5), `0528e20` (3), `c7f7c5e` (6). Belgeler, performans aracı ve kanıtlar son commit'te.

---

## 1. P35 açık kusurları (B-22)

Her kusur iki halkta (sancak/ocak), 667×375 ve 880×406'da yeniden çekildi ve görüntüye tek tek baktım. DOM ölçümüyle de denetlendi:
11 px altı yazı, üç noktayla kısalma, `scrollWidth > clientWidth` ve düğmenin `elementFromPoint` ile erişilebilir olması.
Düzeltmeler `css/v51-neon-p35-screens.css` sonundaki "SON eksikler" bloğunda. Pazar ve orman için JS değişti.

| Kusur | Düzeltme | Doğrulama |
|---|---|---|
| Zafer, 667: "Bölge hâkimiyeti" satırı 9,1 px | `.p25r-ek p` → `max(11px, 1em)` | 667'de satır 11 px; `zafer_sancak_667.jpg` (ocak'ta o savaşta bölge bonusu yoktu, satır çıkmadı) |
| Kristal Nöbeti: sınıf rozetleri 9,5 px | `.nb-mm i` 11 px, daire 18→20 px | iki halk, 667/880'de 11 px altı yazı yok |
| Örs, 667: Onayla/İptal/Önizleme ilk görünümde altta | kısa ekranda sol panel pencereye sığar, düğme satırı `position: sticky; bottom: 0` | 667'de Onayla `top 267, bottom 316 < 375`, `elementFromPoint` düğmenin kendisi; iki halk |
| Karakter Seç, 667: "ARDAN…" | dar ekranda ad 22 px / harf aralığı .02em; liste kartında ad 13 px, liste sütunu 224 px | "ARDANVER", "THRAK" tam; kartlarda kısalma yok (iki halk) |
| Diyarın Hâli, 880+: "Maden +%10 · akçe -%5" üç noktayla kısalıyor | tahmin hücresindeki bonus metni her genişlikte alt satıra kayar | 880'de kısalma yok (iki halk) |
| Oyuncu Pazarı, 880: süzgeç satırı sağdan taşıyor | nadirlik/sınıf/sıralama düğme grupları **açılır liste** (`ui-town.js pzSel`) oldu, satır kırılabilir | 880'de tek satır (`sw = cw = 785`), 667'de iki satır. Tamamı görünür. Seçim çalışıyor: Nadir süzgeci 8 ilan, "Fiyat ↑" artan sırada |

Ek gözlem: Karakter Seç'te "Sv." rozeti 9 px ve gizli "Ares" sunucu etiketi 7,9 px. Listede yoktu, düzeltilmedi.
Nöbet parti satırındaki sınıf harfleri İngilizce kısaltmalarla yazılıyor (W = Savaşçı). İçerik kararı, dokunmadım.
Kanıt: `kanit/son/b22/*.jpg` (ors, nobet, diyar, pazar, zafer, secme × halk × boyut).

## 2. Şaman Yashka (B-23)

**Karar: Yashka, Kragmir'in yaşlı ork kadın şamanıdır (G4 portresi `gorsel-png.js 'yashka'`).** Öğretici ormanda artık bu portre
çıkıyor (`js/orman.js`, `sahne.js gorselYukle`). Yeni görsel eklenmedi.

Gerekçe, istenen kanıt sırasıyla:
- (a) P35 referansları kendi içinde çelişiyor. `Saman_Yashka_Diyalogu_{Elentha,Kragmir}.jpg` yaşlı ork kadın (yeşil ten, sivri
  kulak, kemik okuyucu). `Ogretici_Orman_Elentha.jpg` ise kukuletalı yaşlı insan erkek. Bu yüzden (a) tek başına karar vermiyor.
- (b) Metin: `shared/destan.js` "Kragmir'in şamanı Yashka", Thrak'ın sözü "Şamanım Yashka…". Ocak Destan savaşında Yashka
  ork partinin şifacısı. Yani Yashka bir ork; ormandaki insan erkek portresi buna uymuyor. Yashka'ya ait NPC ses repliği yok
  (`npc-ses.js` 6 kişi, Yashka yok). Bu yüzden ses kanıtı çıkmadı.
- (c) Çoğunluk: G4 diyalog portresi, `yashka-yuz` yüz karesi ve Elentha çarşısındaki `npc-yashka` figürü aynı kadın ork.
  Ormandaki erkek tek başına kalıyor.

(2 Ara 2026: kapandı. `npc-saman-kragmir` yayından çıkarıldı. Bkz. `YASHKA_GORSEL_SARTNAME.md`.) Kalan risk: Kragmir çarşısındaki dünya figürü `npc-saman-kragmir` sakallı erkek ork şaman. Halka özgü onaylı NPC varyantı olduğu
için değiştirmedim; kullanıcı kararı gerekir (`hub2d.js` 161'de `npc-yashka` yazmak yeter). `p26-orman-png.js`'teki eski
`yashka` görseli (51 KB) artık kullanılmıyor. Otomatik üretilen dosya olduğu için silmedim.
Kanıt: `kanit/son/b23/orman_{sancak,ocak}_{880,667}.jpg`, `yashka_portreleri_*.jpg` (soldan: eski orman, G4, yüz, Elentha
çarşı, Kragmir çarşı).

## 3. Sunucu kipinde uçtan uca tarayıcı testi

`test/tarayici/sunucu_kip.js`, `test/calistir.sh tarayici` bölümüne tek satır (SPORT 8896). Gerçek sunucu **ayrı süreçte**
çalışıyor (`node sunucu/sunucu.mjs`, geçici dosya deposu, DD_KOR ve DD_BOTS varsayılan). Chromium istemciyi oradan yüklüyor.

Doğrulananlar (son koşu `kanit/son/sunucu_kip/sunucu_kip_gecti.json`, 18/18 adım):
- Açılış → sunucu seç → giriş ekranı (`DD_LOCAL === false`) → **Hesap aç** formu → karakter oluşturma (depoda karakter var) →
  öğreticiyi atla (sunucuda `tut.end`) → başkent.
- **PvE 1-1:** `battle.start` 1/1, `battle.act` 8/8 kabul (kör kip, her hamle sunucu nonce'u ile), `battle.finish` 1/1 kabul.
  Akçe 1500 → 1640 ve XP 0 → 104. İstemci ile sunucu deposu eşit, açık savaş yok.
- **Meydan:** kayıt yaması Sv. 50 (dev.* sunucuda kapalı olduğu için sunucu durdurulup depo dosyasına yazıldı, sunucu yeniden açıldı).
  İstemci aynı jetonla yeniden bağlandı, rakip listesi geldi. `battle.act` 8/8, `battle.finish` 1/1. Puan 1000 → 1003, depo ile eşit.
- **Kristal Nöbeti:** `nobet.view` ve `nobet.join` sunucuya gitti. Kayıt penceresi kapalıydı (`closed`). Nöbet zamanlanmış başlıyor;
  test süresinde ortak oda savaşı açılmadı. **Savaş hamlesi denenmedi.**
- Konsol/JS hatası 0, API 4xx/5xx 0.

**Sınır:** Testteki savaşları sayfa içinden istemcinin kendi `api.js` `act()`'i ve `shared/battle.js` motoru oynatıyor. Ağ kaydı
gerçek, oyuncunun yolu ile aynı. Ama canlandırmalı arayüz bu yoldan geçmiyor. Arayüz yolu `UI_SAVAS=1` ile ayrıca deneniyor.
**B-28 (kapandı, oyun kusuru değil; 1 Ara):** sunucu kipinde arayüzden (OTO) oynanan savaşın "1–3 hamleden sonra askıda kalması"
testin bekleme hatasıydı. `test/tarayici/sunucu_kip.js` içindeki `sonuc(ms)` döngüsü `i < ms / 1000` idi; çağıran saniye verdiği için
(150 → 0,15) döngü bir kez dönüyor, arayüz savaşına toplam ~18 sn tanınıyordu. Yüklü 2 çekirdekli makinede canlandırmalı 8–10 hamlelik
savaş 40–58 sn sürüyor (~5–6 sn/hamle). Test 3–4 hamle görüp vazgeçiyor, sayfa içi sürücüyle yeni `battle.start` gönderiyor ("Önce devam
eden savaşı bitir") ve Meydan için sunucuyu durduruyordu. Bu yüzden sonraki `battle.act` "hiç gönderilmiyor" gibi görünüyordu.
- Ölçüm (askı sanılan anda, 3 sn arayla): motor saati ~2,9 sn, kare sayacı ~22/sn ilerliyor. Tween dizisindeki öğeler değişiyor (eski
  tween takılmıyor). `api.js` kuyruğunda bekleyen işlem yok. `clearTweens` savaş içinde çağrılmıyor. Tween `update` istisnası yok.
  Varsayımlar 1–5 bu ölçümlerle elendi.
- Düzeltme: `sonuc(sn)` saniye birimine çevrildi. `arena_puan_islendi` yenilgide puanın değişmemesini kabul ediyor (`ARENA_PTS.kLoss = 0`;
  eski koşul yenilgide yanlışlıkla düşüyordu).
- Yeni kalıcı test `test/tarayici/sunucu_kip_arayuz.js`: arayüzden OTO, 4 PvE + 2 Meydan ardışık savaş. İlerleme sayacı tutar
  (90 sn yeni `battle.act` yoksa askı). Sonuç **6/6** (yük ortalaması ~7). `sunucu_kip.js` varsayılan ve `UI_SAVAS=1` ile geçti.
- Oyun kodunda değişiklik gerekmedi. Gerçek cihazda sunucu kipinde bir savaş yine de oynanmalı.

## 4. İstemci performans ölçümü

Araç: `kanit/son/araclar/performans.js`. Sonuçlar: `kanit/son/performans/perf_{masaustu,mobil}.json`.
Yerel statik sunucu kullanıldı. Hazırlık bağlamında açılan karakterin kaydıyla, boş HTTP önbelleğinden soğuk açılış yapıldı
(service worker engelli). Örnekler 30 sn, 1 sn aralıkla JS yığını, kare süresi `requestAnimationFrame` ile.

| | 1440×900 (kısıtsız) | 667×375 (4× CPU, RTT 150 ms, 1,6 Mbit/sn) |
|---|---|---|
| load average (baş → son) | 4,19 → 4,08 | 4,08 → 4,74 |
| DOMContentLoaded | 0,9 sn | **40,6 sn** |
| Karakter seçimine | 4,6 sn | **75,9 sn** |
| "Oyuna gir" → etkileşimli başkent | 1,1 sn | 1,5 sn |
| Aktarılan (başkent + 3 sn) | 17,1 MB / 328 istek | 14,1 MB / 277 istek |
| Başkent kare süresi ort. / p95 | 48 / 100 ms (20,7 fps) | 21 / 34 ms (48 fps) |
| Savaş kare süresi ort. / p95 | 145 / 217 ms (6,9 fps) | 67 / 133 ms (15 fps) |
| Başkent yığını | 17–22 MB | 16–20 MB |
| Savaş yığını | 27–29 MB | 20–27 MB |
| GC sonrası yığın, 3 savaş↔başkent döngüsü | 27,7 → 27,8 → 28,1 MB | 29,0 → 28,4 → 28,6 MB |

Değerlendirme:
- **Bellek sızıntısı yok.** Savaştan dönüşte yığın ~8 MB yüksek kalıyor (savaş çizim önbellekleri) ama döngüler arasında büyümüyor.
- **Yavaş ağda açılış uzun.** DCL'yi ~200 statik ES modülü ve 45 CSS dosyasının istek şelalesi belirliyor (RTT 150 ms). En büyük
  paketler (`kd-png.js` 1,8 MB, `karakter-png-veri.js` 1,7 MB, `portre-png.js`) zaten tembel `import()` ile geliyor. Açılış ekranı
  karakter seçiminden önce bunları bilerek bekliyor (`main.js` P28 yuk-2). `audio/intro.ogg` (1,1 MB) açılış müziği.
  Gereksiz bir ön yükleme bulmadım. Asıl iyileştirme modülleri derleme adımıyla paketlemek (ör. tek dosya + önbellek).
  Bu büyük bir yapı değişikliği; küçük düzeltme sınırını aşıyor, **yapılmadı**.
- Kare süreleri başsız Chromium'un yazılımsal WebGL'iyle (GPU yok) ve yüklü 2 çekirdekte ölçüldü. Gerçek cihazı temsil etmez:
  1440×900 savaşta 7 fps tamamen yazılımsal çizimden geliyor. Telefonda ölçülmedi.

## 5. Küçük güvenlik notları (B-25)

| Not | Yapılan | Test (`test/sunucu/guvenlik.test.mjs`) |
|---|---|---|
| 64 KB üstü gövdede bağlantı kesiliyordu | 413 `too-large` + `Connection: close` döner. Fazlası 1 MB'a dek okunup atılır. 1 MB'ı aşan ya da `Content-Length` ile öyle bildirilen gövdede bağlantı kesilir. | e) 70 KB → 413. f) B-25: kimliksiz uçta 65 KB → 413, 1,1 MB → 413/kesik, sunucu ayakta |
| Kullanıcı adı sayımı | Girişte zaten aynı kod/ileti/maliyet. Kayıtta `user-taken` kaldı, çünkü kayıt akışı için gerekli (kaldırmak oyun akışını bozar). Alınmış ad yeni ad gibi scrypt maliyeti ödüyor ve adres başına 6/saat frenine sayılıyor. **Sayım yalnız sınırlandı, ortadan kalkmadı.** | f) B-25: alınmış adla 7 deneme → 6×409 + 429. Süre oranı denetimi |
| 30 hatalı giriş hesap sahibini de kilitliyordu | Yalnız-kullanıcı kilidi (`maxFailUser`) kaldırıldı. Kilit kullanıcı+adres (8) ve adres (60) bileşiminde. | f) B-25: 40 adresten 80 + tek adresten 9 hatalı denemeden sonra sahibi kendi adresinden girer. Saldırgan adresi 429 alır. Adres kilidi ad değiştirmeyle aşılamaz |
| `guard.js checkShape` ölü kod | **Kaldırıldı** (ve `GUARD.req`). Bağlamak meşru istekleri kırma riski taşıyordu. İşleyiciler kendi türlerini denetliyor; prototip kirletme testi (e) geçiyor. `settings.js` açıklaması düzeltildi. | f) B-25: `'checkShape' in guard` yanlış |
| Balık zamanlaması (`fish.reel`) ve `DD_BOTS` varsayılanı | Tasarım kararı. **Dokunulmadı**, `GUVENLIK_DENETIMI.md`'de işaretlendi. | — |

Ödünleşim: yalnız-kullanıcı kilidinin kalkmasıyla, birçok adresten tek hesaba dağıtılmış kaba kuvvete karşı yalnız scrypt maliyeti,
adres başına API freni (25 istek/sn) ve adres başına 60 hatalı giriş/15 dk kalıyor. Gerekirse sonraki adım hesap başına artan gecikme.

## 6. İngilizce

- Tarayıcı taraması (`test/tarayici/dil.js`, EN, 72 ekran) önce iki halkta yapıldı, düzeltmeden sonra yalnız sancak'ta yinelendi
  (düzeltmeler halktan bağımsız; ocak yeniden taranmadı).
  Görünen çevrilmemiş metinler bulundu ve düzeltildi:
  - **"undefined" etiketi:** Ayarlar › Seslendirme satırının açıklaması yoktu (`BUS_NOTE.voice`). TR'de de "undefined" yazıyordu.
    Açıklama eklendi, EN karşılığı yazıldı.
  - **Ten rengi `Açık` ipucu "On" çıkıyordu:** çeviri motorunun bağlam kuralı artık `title`/`aria-label`/`placeholder`
    özniteliklerinde de çalışıyor (`i18n.js attrs`). `Açık` → `.vz-pill` içinde "Light". EN'de doğrulandı.
  - Nitelik açıklamaları "Savaşçı ve Şifacı/Şaman saldırısı…" ve "Bütün sınıflara mana; Şifacı/Şaman…": güncel metnin EN karşılığı
    yoktu, eklendi.
- Düzeltmeden sonra sancak taramasında kalan Türkçe harfli metinlerin hepsi korunan adlar: Akçe, Yakut, Başbuğ, Otağ, Ares,
  rütbe/yer/boss adları, yapay oyuncu adları ve yapay oyuncuların Türkçe sohbet satırları. Kanıt: `kanit/son/dil/dil_sancak_sonra.json`.
- **Sınır:** kaba derlem karşılaştırmasında (`test/dil/derlem.py` + `derlem_karsilastir.mjs`) özel adlar çıkarıldıktan sonra
  2031 → 2028 parça Türkçe kalıyor. Bunlar 1. seviye taramanın açamadığı geç oyun ekranları, savaş kayıtları ve sunucu hata
  iletileri. Bu turda yapılmadı. 498 içerik adı ve korunan terimlere dokunulmadı.

## Son testler

- `node test/statik/dosya_siniri.mjs`: geçti (yeni yayın dosyası eklenmedi; 502/511).
- `bash test/calistir.sh` (tarayıcısız): **TÜMÜ GEÇTİ**, çıkış 0. 30 satır; PostgreSQL ve canlı Replay v11/v19 dahil, `guvenlik.test` yeni B-25 testiyle birlikte.
- `test/tarayici/sunucu_kip.js`: geçti (18/18).

## Kalan riskler

1. ~~B-28~~ kapandı (test bekleme hatası). Sunucu kipinde gerçek cihazda bir savaş yine de oynanmalı.
2. Kristal Nöbeti ortak oda savaşı tarayıcıda hiç oynanmadı (zamanlanmış başlangıç).
3. Yavaş mobil ağda ilk açılış ~76 sn. Paketleme gerekir.
4. Kayıtta kullanıcı adı varlığı hâlâ öğrenilebiliyor (6/saat/adres ile sınırlı).
5. Kragmir çarşısındaki Yashka figürü erkek ork. Kullanıcı kararı gerekir.
6. EN: geç oyun ekranlarında çevrilmemiş metin kalıyor.
7. Telefon testi ve dinleme kabulü yapılmadı (önceki turdan devam).
