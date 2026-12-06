# B3 devam kaydı — Batu (P5 sonrası tek B entegratörü) — 06.12.2026

Dal: `team-b/batu-devam` (taban `4aa1993`). Yetki ve Checkpoint 0: `BATU_DEVIR_MAKBUZU.md`. Aşağıdaki "Fable 1" bölümü tarihsel devir kaydıdır.

## Güncel durum (Batu)
| Aşama | SHA | Sonuç |
|---|---|---|
| Checkpoint 0 (temizlik + makbuz) | `e6646e2`, `9ba4d57` | tamam |
| Tur 3 başlangıç paketi | `20a7bd8` | taze; taban regresyon 45 geçti + 1 ortam kaynaklı (yeniden koşuda geçti); taban dokunma 27 tekil ihlal |
| Tur 3 kaynak (5 grup + entegrasyon + O-1 kamera) | `9e673bb`, `ab86fc0` | — |
| Tur 3 dondurulmuş paket | `4c570dc` (kaynak karması `82d254e73c0af2df`) | `bash test/calistir.sh tarayici` RC=0, 48 geçti, kalan/atlanan 0, gerçek PG; yayın 492/511; EN çevrilmemiş 0 |
| Tur 3 bağımsız puanlama (6 ayrı puanlayıcı) | `d40f544` → `kanit_fable/b3/tur3_puan.json` | ortalama **82,35** (tur 2: 78,71); ≥85: **43**; ≥90: 6; zorunlu ret: **25**; ≥85 ve retsiz: 39/108; yerleşim 400 / grafik 166 kusur |
| V15 listesi | `7215968` | TASLAK (20 satır; 35 kusur için kullanılmayan mevcut varlık adayı var) |
| Tur 4 ortak katman | `67cfb19` | `b3-fable.css`: arka sahne, başlık plakası, halk arması, Kragmir panel, kaydırma ipucu |
| Tur 4 grup düzeltmeleri | sürüyor | girdi: tur 3 puanları; öncelik 23 zorunlu ret (Ustalık hariç) |

**B3 kabulü VERİLMEDİ.** Tur 3 puanı geliştirici ara değerlendirmesidir (P8 bağımsız nihai kabulü değil).

## Açık FAIL / BLOCKED
- 25 zorunlu ret (`tur3_puan.json`): çoğu 667×375'te kesilme; Karakter_Ustalik (P35-041/042) kullanıcı kararı U-1'e bağlı, dokunulmadı.
- Paketlenmiş oyunda 44×44: yalnız Karakter_Ustalik ve Sohbet (667) ihlalli (`tur3/kabul/dokunma_OZET.md`).
- EN: bazı ekranlarda Türkçe kalan metin ("Akçe", sunucu seçimi başlıkları, "Otağ", "Kral Volgar"…) ve 667'de EN kesilmeleri (`tur3/kabul/OZET.md`). 412×915 dikey: döndürme uyarısı yok, düzen sıkışıyor.
- Yükleme ekranı: çubuk yarı doluyken etiket "%100".
- BLOCKED: özgün 1536×864 P35 ve V13/V14 (Drive erişimi yok) → referans yalnız `devir/cift2` üst yarıları; özgüne bağlı nihai kabul yapılamaz.
- Arşivsiz ağaçta `dosya_siniri` özgün bayt eşitliği ölçülemiyor (PASS sayılmaz).
- Ses/animasyon/efekt gerçek 1× A/V denetimi (115 bulgu), 21 tarihsel çekim, 17 doğru durum listesi bu turda YAPILMADI.
- B2'ye bağlı (Opus; yazılmadı): savaş birim ölçeği 1,6× (kamera ile yalnız ~%7–10 kazanıldı), boss konum/ölçeği (O-1a, `combat.js`), dalga arası düşman kartı, VS olası ganimet verisi, O-2/O-3 birleşik canlı doğrulama.
- Ürün kararı bekleyen: pencere adları ("Örs/Destan/Kapı"), Örs sekmeleri, Karaborsa Elentha tüccarı, ork teni yeşil olmayan özgün görseller, özgün iç mekân sahnelerinin değiştirilmesi.

## Kanıt
- Depoda: `kanit_fable/b3/tur3/` (grup raporları, taban ölçümü, kabul özeti, regresyon logu, puanlama eki), `tur3_puan.json`, `DEVIR_MANIFEST_SHA256.csv`.
- Depo DIŞI (büyük ham görüntüler; kamuya açık depoya konmadı, oturum geçici dizininde): kabul çekimleri TR/EN, 108 çift `cift3`, dikey çekimler. Yetkili özel teslim yeri tanımlı değil → açık.

## Komutlar
```
export NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global
node tools/paket/paketle.mjs && node test/statik/paket_taze.mjs oyun-son
env -u DATABASE_URL PORT=8795 bash test/calistir.sh tarayici        # DATABASE_URL verilmez; PG'yi betik kurar
python3 -m http.server 8781 -d oyun-son &
PORT=8781 [DIL=en] [OLCE="$(cat docs/B_KOORDINASYON/kanit_fable/b3/devir/araclar/olce.js)"] node tools/p35/b3_cek.js <sancak|ocak> <çıktı> 880x406,667x375
python3 tools/p35/b3_cift.py <ref kökü> <çekim> <çıktı>
```

## Kaldığım yer
Tur 4 grup düzeltmeleri → entegrasyon → paket → regresyon → kabul çekimi → bağımsız puanlama (`tur4_puan.json`) → V15 listesini dondur → B3 geliştirici ara SHA.

---

# TARİHSEL — B3 devam kaydı (Fable 1 / Sarı) — 06.12.2026

Dal: `claude/korant-online-v51-delivery-ix3sco`. Bu dosya her anlamlı aşamada güncellenir; yeni oturum buradan sürer.

## DEVİR NOTU (06.12, oturum kullanım sınırına takıldı; başka bir Claude oturumu sürdürecek)
- Üçüncü düzeltme turu YARIM: beş grup ajanı sınır nedeniyle durdu. Yarım değişiklikleri `oyun-son/css/b3-g1..g5.css` ve bazı `ui-*.js` dosyalarında commit'li (sözdizimi denetimi geçti; görsel doğrulama ve regresyon YAPILMADI; paket yeniden ÜRETİLMEDİ, yani `index.html`/`pk-*` tur 2 durumundadır).
- Bitenler (ajan beyanı, bağımsız doğrulanmadı): grup 4 Başarımlar; grup 5 Maden, Han, Ahır. Diğer ekranlarda durum bilinmiyor → her grubun ekranlarını yeniden çekip bakmak gerekir.
- Eski oturumun geçici dizini kayboldu; gereken her şey `kanit_fable/b3/devir/` altına kopyalandı:
  - `TALIMAT3.md` (grup düzeltme talimatı; içindeki `/tmp/claude-0/…/scratchpad/b3/…` yolları artık yok → aşağıdaki eşlemeyi kullan), `DUZELTME_TALIMATI.md`, `TALIMAT2.md` (puanlama).
  - `raporlar/grup3_<G>.json` (grup başına tur 2 bulguları = tur 3 girdisi), `raporlar/g<G>_tur2_RAPOR.md`, `raporlar/g<G>_tur3_RAPOR_yarim.md`.
  - `cift2/<Ekran>_<Halk>.jpg` (üst = P35 hedef referansı, alt = tur 2 oyun çekimi; P35 referansının depodaki tek kopyası budur, küçültülmüş).
  - `durum/z_sancak.json`, `durum/z_ocak.json` (Sv53 eşyalı yerel kayıt; `cek.js cek` için, origin `http://localhost:8765`).
  - `araclar/olce.js` (44 px gerçek isabet alanı ölçümü; `OLCE="$(cat …/olce.js)"`), `araclar/liste.js` (45 ekranlık ACT listesi; iç mekânlar sonda ve arada kapatılır), `araclar/oz.js` (özet), `dokunma_olcum_ozet.txt` (tur 3 ÖNCESİ 30 ihlal).
  - `tur2_grafik_kusurlari.txt` (144 grafik kusuru; V15 listesinin ham girdisi).
- Grup → ekran ve dosya sahipliği: `TALIMAT3.md` + bu oturumun ajan istemleri: G1 Çanta/Örs/Karaborsa/Halvor/Maelis/Pazar/Yakut Al/Premium/Promosyon; G2 VS/Savaş HUD/Zafer/Bölgeler/Zindanlar/Dünya Baskını/Kristal Nöbeti/Taş Yemini; G3 Meydan (4)/Sıralama/Klan/Kral Otağı/Arkadaşlar/Sohbet/Posta/Profil; G4 Karakter/Yetenekler/Karakter Oluşturma/Seçme/Ayarlar/Menü/Bildirimler/Duyurular/Rehber/Başarımlar/Destan/Sunucu Seçimi/Yükleme/Öğretici Orman; G5 Ahır/Han/Balık/Maden/Çark/Çevrimiçi Ödüller/Takvim/Diyar Haritası/Diyarın Hâli/Yashka/üç HUD.
- Mevcut varlıkla çözülebilir "grafik" kusurları (ajanlara ek görev verilmişti, durumu bilinmiyor): Zafer'de "Örs Tozu" ikonu siyah kare; Bölgeler küçük resimleri/manzara şeridi çok koyu; savaş HUD ilk iki yetenek yuvası okunmaz; Sohbet ifade düğmesinde sistem emojisi; Meydan Marketi ürün simgeleri küçük/koyu; Halvor ürün simgeleri beyaz zeminli; Örs/çanta yuvalarında derece rengi; Maelis başlık ikonu; Yakut Al paket görselleri küçük.
- Geri alınan deneme: `ui-core.js DERLI`'ye 'Meydan' eklemek 667×375'te rakip kartlarını kırptı.
- Yeni dizgi kuralı: JS'e eklenen her görünür Türkçe metin `oyun-son/js/i18n/en-ui.js`'e eklenir; denetim `node test/dil/en_kaynak.mjs oyun-son` (çıkış 0 olmalı).

## Durum
- **Tur 1 (taban):** 108 ekran ortalama 66,7; ≥85: 2; zorunlu ret: 88 ekran (`kanit_fable/b3/tur1_puan_taban.json`).
- **Tur 2 (beş grup düzeltmesi sonrası, bağımsız yeniden puanlama):** ortalama 78,7; ≥85: 21; ≥90: 2; zorunlu ret: 28 ekran (`kanit_fable/b3/tur2_puan.json`).
- **Tur 3 (YARIM):** bkz. Devir Notu. Tamamlanınca paket yeniden üretilir, 108 ekran yeniden çekilir ve bağımsız puanlanır.
- B3 kabulü VERİLMEDİ (108 ekranın tamamı ≥85 değil). Grafik bağımlı ekranlar AÇIK kalır; V15 listesi tur 3 puanlamasından sonra dondurulur.
- Regresyon (`bash test/calistir.sh`): son tam koşuda yalnız "EN kaynak dizgi taraması" kalmıştı; 21 dizgi sözlüğe eklendi, tarama tek başına GEÇTİ (`57ed2e0`). Tam koşu tur 3 birleşiminden sonra yinelenecek.
- Yayın paketi 492/511 dosya: V15 grafikleri yeni dosya olarak değil, mevcut gömülü paketlere eklenmeli (19 boş yuva).

## Açık kusurlar (özet)
- 28 ekranda zorunlu ret (kesilen metin/düğme, 667×375 taşmaları, <44 px dokunma alanı); ayrıntı `tur2_puan.json` → `zorunlu_ret`.
- Ortak: pencere arkası sahne gece tonunda çok koyu; başlık plakası/halk arması eksikliği (grafik); gri ikincil düğmeler halk kitinden kopuk.
- B2 sahipliğinde bekleyenler: `ORTAK_DOSYA_ISTEKLERI.md` O-1…O-4.

## Araçlar
- Geliştirme çekimi: `PORT=8765 node tools/p35/cek.js cek <durum.json> <çıktı> <act,act|@liste.js> W H dpr` (`python3 -m http.server 8765 -d oyun-son` açık olmalı).
- Kabul çekimi: `node tools/paket/paketle.mjs` → `python3 -m http.server 8781 -d oyun-son` → `PORT=8781 node tools/p35/b3_cek.js <sancak|ocak> <çıktı> 880x406,667x375`.
- Çift üretimi: `python3 tools/p35/b3_cift.py <referans kökü> <çekim> <çıktı>`; puanlama talimatı `kanit_fable/b3/PUANLAMA_TALIMATI.md`, rubrik `RUBRIK.md`.

## Doğrudan devam komutu
"`docs/B_KOORDINASYON/B3_DEVAM.md` ve `PROTOKOL.md` §5'i oku. B3'ü sürdür: tur 3 düzeltmelerini birleştir (`oyun-son/css/b3-g1..g5.css`, `ui-*.js`), `bash test/calistir.sh` koş, paketle, `b3_cek.js` ile iki halkı iki ölçüde çek, 108 ekranı rubriğe göre bağımsız puanlat, sonucu `kanit_fable/b3/tur3_puan.json` olarak kaydet; ardından tekilleştirilmiş V15 listesini (`kanit_fable/b3/V15_IHTIYAC_LISTESI.md`) yaz ve B3 ara teslim SHA'sını dondur. B2 dosyalarına (`shared/**`, `combat.js`, `world.js`) dokunma; istekleri `ORTAK_DOSYA_ISTEKLERI.md`'ye yaz."
