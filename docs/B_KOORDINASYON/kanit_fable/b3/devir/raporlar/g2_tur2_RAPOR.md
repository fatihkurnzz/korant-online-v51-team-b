# B3 Grup 2 düzeltme raporu (06.12)

Ölçüm: 880×406 ve 667×375, iki halk; her ekranda `<44 px düğme = 0`, `taşan = 0` (akis.js ölçümü). Commit/push yok.

## 1. Ekran başına

**Savaş Sonucu Zafer (çekirdek)** — Zorunlu ret: YOK. Tahmin 86–88.
- Yapıldı: yarı saydam halk renkli panel (sahne arkadan görünür), CSS köz zerreleri, başlık 48u Cinzel, 42u yıldız, alt başlık serif ≥13 px; ödül kartları 158×128 sütun düzeni (ikon üstte, değer altta), CSS yeşil XP kalkanı; düğmeler 44 px (Devam 50 px/18 px, ortada geniş), 3 ve 4 düğmeli ızgara, çok ganimet ve yenilgi durumu. Gerçek akışla (1-1, Kragmir 880) ve sahte sonuçla (iki halk, iki ölçü, 3/4 düğme, yenilgi) görüldü.
- Açık: 880'de `.p25r-ek` ek satırı varken düğme sırası sıkışık (kırpılma yok); simgesiz malzemede (Örs Tozu) eşya yuvası boş (eşya simgesi verisi, mevcut davranış).

**Savaş Öncesi VS** — Ret: YOK. Tahmin 84–86.
- Yapıldı: iki kart aynı kit çerçevesi, başlık şeridi (ad + alt satır), sağda Güç/Can/Saldırı satırları (gerçek veri; ui-battle.js `vsStat`), Karakter düğmesi 44 px kit ikincil, VS arması 104 px, koşul paneli kit panel, alt şerit dalga kartları + Başla 48 px. 667'de taşma yok.
- Açık: "Olası Ganimet" şeridi yapılmadı (stage verisinde belirlenimci ganimet önizlemesi yok → uydurma veri olurdu); bel üstü portre yerine mevcut tam boy.

**Savaş İçi Minimum HUD** — Ret: YOK. Tahmin 80–83.
- Yapıldı: çıkış 44×44, yetenek yuvaları 50 px (667: 44), Oto/İksir/Hız tek satır 56 px (667: 50), dalga afişi yukarı alındı (boss 30%), 667'de yetenek şeridi ortalama ve can/mana yazısı.
- Açık: birim ölçeği/kamera (referanstan ~%55 küçük) ve dalgalar arasında düşman çerçevesinin kaybolması combat.js/world.js işi; dokunulmadı.

**PVE Bölgeler** — Ret: YOK. Tahmin 86–88.
- Yapıldı: 4 bölge resimli kart (yıldız toplamı etiketiyle), seçili bölgenin sahnesi panel zemini, başlık + zorluk çipleri (kilitliler çip olarak; ui-pvp.js `tierBar`), açıklama 2 satır, aşama karoları ≥44 px ızgara (kapı altın / boss kızıl kenar), sayfa kaydırmasız (304/304, 273/273).
- Açık: karo yıldızları DPR 1'de soluk; kalkan biçimli aşama rozeti yeni grafik ister.

**PVE Zindanlar** — Ret: YOK. Tahmin 84–86.
- Yapıldı: mod şeridi sıkı ızgara, Düzenler 44 px kit ikincil; zindan kartları yatay kaydırmalı (snap), sahne + 3 satır açıklama + çipler + 44 px düğme; sayfa dikey kaydırmasız.

**PVE Dünya Baskını** — Ret: YOK. Tahmin 84–86.
- Yapıldı: sahne üstünde Karadun çizimi (mevcut G3, `mobImg`), altın Cinzel başlık, sayaç sol altta; ortak hasar çubuğu → 3 baraj kartı (erişilen altın + ✓) → Irk katkısı + çipler + Saldır (46 px) ilk görünümde; kurallar metni açılır "Baskın ve Köz kuralları" kutusuna alındı (metin aynı); sıralama aşağıda kaydırmayla.

**Kristal Nöbeti** — Ret: KAPANDI (Katıl/Nöbete gir, sayaç, sandıklar iki ölçüde ilk görünümde). Tahmin 85–87.
- Yapıldı: afiş 80/70 px, solda koyu geçiş + 27/23 px altın Cinzel başlık, alıntı okunur; altında 3 sütun kit kartı: kurallar | durum (sayaç 36 px, dalga çubuğu 18 px/11,5 px, 44 px düğme) | Mavi/Yeşil sandık; Kragmir kızıl-demir (`--k-card2`); partiler/sıralama/dip not kaydırınca. "Sürüyor" durumunda düğme çubuğun hemen altına alındı (sığsın diye).
- Açık: başlıktaki enerji hapı (ortak pencere başlığı, ui-core); "sürüyor + kayıtlı + boss" durumu yalnız CSS mantığıyla doğrulandı, o durumda ekran görüntüsü alınamadı (çekimde faz "kayıt açık" idi; önceki çekimde "sürüyor/kayıtsız").

**Taş Yemini** — Ret: KAPANDI (667'de heykel kaidesi, Kartını aç, Sıralama tam görünür ve yan yana; başlık özeti başlıkla çakışmıyor). Tahmin 84–86.
- Yapıldı: "Üstün Irk: … · puan" özeti başlığın sağında dengeli 2 satır 11 px; heykel 112/96 px, kaide kart genişliğinde; bilgi kutuları sıkı, açıklama 3 satır, düğmeler 44 px yan yana; Şampiyon rozeti koyu-altın kit görünümü; sayfa kaydırmasız (263/263, 253/253).
- Açık: Lider Klan/Başbuğ/Üstün Irk sekmeleri bu turda yeniden çekilmedi (`.mon` kuralları Lider Klan'ı da etkiler; kontrol önerilir).

## 2. Değişen dosyalar
- `oyun-son/css/b3-g2.css` (tamamı benim; 8 bölüm)
- `oyun-son/js/ui-battle.js` (renderVs: `vsStat`, `<i>Güç</i>`; gateZones: `.zr-yil` yıldız toplamı)
- `oyun-son/js/ui-pvp.js` (yalnız `tierBar` ilk satırı: kilitli kademeler çip olarak)
- `oyun-son/js/ui-baskin.js` (mobImg, gövde sırası, `.bk-alt`, `details.bk-info`; metinler aynı)
Üçü de `.mjs` kopyasıyla `node --check` geçti.

## 3. Ortak dosya istekleri
- `combat.js`/`world.js`: savaşta birim ölçeği/kamera; dalga arasında düşman çerçevesinin sabit kalması.
- `shared/` (stage tanımı): VS "Olası Ganimet" için ganimet önizleme verisi.
- `ui-core.js`: Nöbet penceresi başlığındaki enerji hapının gizlenmesi; pencere adı "Kapı" → "PVE" (ürün kararı).

## 4. Doğru çekim durumu
- VS: `ACT.stage({id:'1-1'})`; Savaş: ardından `ACT.vsStart()` + 3,5–4,5 sn; Zafer: `localStorage dd_oto='1'` ile `.p25bres` görünene kadar bekle (~70 sn, tek tarayıcı).
- Bölgeler/Zindanlar/Baskın: `ACT.gate({tab:'zones'|'dungeons'|'events'})`; Nöbet: `ACT.nobet()` (faz saate bağlı: bekleme/kayıt/sürüyor); Taş Yemini: `ACT.monument()` (varsayılan sekme champ).
- Betik: `/tmp/claude-0/s/333146627877/scratchpad/b3/g2/akis.js` (+ `ek.js` sahte sonuç anahtarları mzafer, mzafer3, mzafer4, myenilgi).

## 5. Grafik bağımlılar
- Mevcut varlıkla çözülen: bölge kartları ve bölge paneli zemini = `sahneler/savas_*.webp`; Baskın bossu = G3 Karadun çizimi; XP kalkanı, köz zerreleri, baraj/rozet süsleri = yalnız CSS; paneller = `--k-card`/`--k-card2`, düğmeler `--v13-buton-ikincil`.
- Gerçekten yeni grafik isteyen: yetenek simgeleri (savaş HUD), kalkan biçimli aşama rozetleri, süslü ilerleme çubukları, Nöbet ödül ikonları ve daha parlak afiş, VS bel üstü portreleri, Şampiyon nişi/parşömen paneli, Taş Yemini arka sahnesi, simgesiz malzeme ikonları (Örs Tozu).
