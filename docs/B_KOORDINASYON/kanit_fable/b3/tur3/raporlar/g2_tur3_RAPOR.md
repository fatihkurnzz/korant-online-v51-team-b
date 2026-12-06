# B3 Tur 3 — Grup 2 raporu (Batu devam, 06.12)

Özet: 8 ekran × 2 halk × 2 ölçü son çekimde (`t3/son/`, Nöbet `t3/c9/`) görüldü. OLCE 4 kombinasyonda BOŞ (başlangıçtaki 667 savaş 43×44 temel saldırı ihlali kapandı). Zorunlu ret beklenmiyor. Önceki yarım tur 3'ün koyduğu 4 metin gizleme/kısaltma kuralı kaldırıldı (Bölgeler açıklama + ipucu, Zindanlar bilgi + etki satırı + kart açıklaması kısaltması, Nöbet sandık koşul yazısı).

### Puan tahmini (dürüst, iki halk aynı kök)
| Ekran | Tur 2 | Tahmin | Ret | OLCE (4 komb.) |
|---|---|---|---|---|
| Kristal Nöbeti | 71 | 85–88 | yok | boş |
| Savaş Öncesi VS | 71–76 | 84–87 | yok | boş |
| Savaş İçi HUD | 74–75 | 80–83 (birim ölçeği ortak dosya işi) | yok | boş |
| Zafer | 87 | 87–89 | yok | boş |
| Bölgeler | 77 | 83–86 (kalan düşüm grafik) | yok | boş |
| Zindanlar | 75 | 83–86 | yok | boş |
| Dünya Baskını | 81 | 86–88 | yok | boş |
| Taş Yemini | 76 | 84–87 | yok | boş |


## Kristal Nöbeti
- Yapıldı: pencere ekranı dolduruyor (derli çerçeve 860×tam yükseklik, ortalı); kayıtsız "sürüyor" durumunda orta kartta "Sıradaki nöbet (Sv. 46–59) · HH:MM · Kayıt mm:ss sonra açılır" plakası (ui-nobet.js; var olan dizgiler yeniden kullanıldı); sandık koşul yazısı ("Parti hasarında üst/alt yarı") yeniden görünür (önceki `display:none` metin gizlemesi kaldırıldı); Kragmir afiş zemini kızıl-demir.

## Savaş Öncesi VS
- Yapıldı: kahraman çizimi kart içinde bel üstü kadraja yakınlaştırıldı (scale 1.8, kart sınırında kırpılır; Kragmir'de yeşil tenli ork yüzü belirgin); 667'de dalga kartları + Seri ×5/×10/Oto/Başla tek satır (dalga metni akar, kesilmez/kısaltılmaz), kartlar ~45 px uzadı, "Saldırı" satırı artık kırpılmıyor; 667'de ad şeridi üst çerçeveye binmiyor.

## Savaş İçi Minimum HUD
- Yapıldı: çıkış düğmesi halk kitinin kapatma görseli (`--k-close`; düz siyah kare kalktı), "Dalga 1 / 3" sayacı HUD ad plakası (`--k-pill`) üstünde Cinzel; sayaç ile çıkış arası açıldı (667'de çakışma yok); 667'de temel saldırı yuvasının 43×44 isabet ihlali kapandı (yuva aralığı 5 px).

## Taş Yemini
- Yapıldı: derli pencere ekranı dolduruyor (üstteki boş siyah bant ve pencere dışında kalan HUD düğmesi kalktı; başlık özeti tek satır); 880'de heykel 176 px, sütun 210 px; bilgi kutuları 50 px / 15 px değer, içerik dikeyde ortalı; ad başlığı panel kenarına binmiyor (üst boşluk 12 px). Lider Klan / Başbuğ / Üstün Irk sekmeleri de çekildi, kırpılma yok.

## PVE Bölgeler
- Yapıldı: önceki turda gizlenen iki metin geri geldi (metin gizleme kaldırıldı): "Bir aşamaya dokun… (eşsiz eşya ve iz verir)." ipucu sol sekme sütununun boş altında kit kartı (iki ölçüde; sol sütun boşluğu doldu); 667'de bölge açıklaması yeniden görünür, satır kısaltması (line-clamp) kaldırıldı; 667'de pencere içi tek dikey kaydırma (aşama ızgarasının iç kaydırması kalktı; 25 aşamanın hepsi kaydırınca görünür, ilk satır ilk görünümde). Bölge kartları 667'de 46 px.

## PVE Zindanlar
- Yapıldı: gizlenen/kısaltılan metinler geri: genel bilgi cümlesi ("Zindanlar enerji yerine…") sol sekme sütununun boş altında kit kartı (sol sütun boşluğu doldu); "Yaratıkların canı %10 fazla · …" 667'de de görünür; zindan açıklamaları kısaltılmıyor (Kül Kulesi "Katlar sıfırlanmaz." dahil tam). 880'de 3 tam kart, 667'de 2 tam kart + kaydırma oku (önceki tur 3 kuralı korundu), 5 zindanın hepsi yatay kaydırmayla.

## PVE Dünya Baskını
- Yapıldı: "Baskın ve Köz kuralları" açılır kutusu sol sekme sütununun boş altında kit kartı (açılınca kart içinde kaydırılır; metin aynı); ilk görünüm alt kenarda yarım satırla bitmiyor (sıralama başlığı kaydırınca); 667'de "Açık / Bugün 0/3" çipleri Saldır düğmesinin üstünde tek satır (sıkışma kalktı). Simgeli baraj kartları ve büyük boss çizimi (önceki tur) korundu.

## Savaş Sonucu Zafer
- Bu turda değişiklik yok (önceki yarım tur 3 kuralları doğrulandı): "Örs Tozu" artık siyah kare değil (mevcut `--c-toz` simgesi), kalkanlar sıkı üçlü, başlıklar çerçeve içinde, yıldızlar parlak altın. Sahte sonuçla (Örs Tozu / Kaba Bileği Taşı / çoklu ganimet) iki halk, iki ölçüde çekildi; düğmeler 44/50 px, OLCE boş.

## Hâlâ açık yerleşim kusurları (neden)
- Savaş HUD: birimler referanstan ~%40 küçük; dalga geçişinde düşman kartı kayboluyor — `combat.js`/`world.js` (yasak), ortak istek.
- VS: "Olası Ganimet" şeridi yok (stage verisinde belirlenimci ganimet önizlemesi yok; uydurma veri olur).
- Nöbet: "sürüyor + kayıtsız" durumunda düğme yok (kayıt yalnız kayıt evresinde açık; mekanik) → bilgi plakası. "Kayıt açık" evresi son çekimde görüldü (Katıl · 100.000 akçe ilk görünümde); dip not boşluk düzeltmesinden sonra bu evre yeniden çekilmedi (faz saate bağlı).
- Pencere açıkken ana HUD gizli (ortak karar, −2 her ekranda).
- Bölgeler/Zindanlar/Baskın: sol sütun bilgi kartı `position:fixed` ile `.wbody` bağlamına konumlanır (çerçeve/gövde transform taşıyor); ortak pencere düzeni değişirse kart yeri kayabilir.

## 2. Değiştirilen dosyalar + kilitler
- `oyun-son/css/b3-g2.css` (sona "ÜÇÜNCÜ TUR — devam" bölümü: 7d, 2d, 3d, 8d, 4d, 5d, 6d; önceki kurallara dokunulmadı, yalnız üstüne yazıldı)
- `oyun-son/js/ui-nobet.js` (1 satır: kayıtsız "sürüyor" durumunda `.nb-sira` plakası) — `.mjs` kopyasıyla `node --check` geçti.
- Kilit: `/tmp/claude-0/s/353143847047/scratchpad/b3/kilit/ui-nobet.js` (g2).

## 3. Ortak dosya istekleri
- `js/combat.js` / `js/world.js`: savaş kamerası/birim ölçeği ~1,6× (kahraman ekran yüksekliğinin ~%60'ı); dalga arasında sağ üst düşman kartının son düşmanla kalması; dalga afişinin (overlay .banner) baş üstü çubuklarla çakışmaması için afiş konumunun HUD'dan sonra hesaplanması. Neden: referans ölçek/kadraj, sahne −5.
- `shared/zones.js` (stage tanımı): VS "Olası Ganimet" için aşama başına olası ganimet listesi (akçe aralığı, TP, eşya türü). Neden: referans satırı; uydurma veri yasak.
- `js/ui-core.js`: Kapı pencere adı "Kapı" → "PVE" (ürün kararı, önceki turdan).

## 4. Yeni/değişen görünür TR dizgiler
- Yeni dizgi YOK. `ui-nobet.js` plakası var olan dizgileri yeniden kullanır: `Sıradaki nöbet (${ad})`, `Kayıt ${mm:ss} sonra açılır` (bekleme evresindekiyle aynı kalıp). Hiçbir cümle bölünmedi.

## 5. Doğru çekim durumu
- VS: `ACT.stage({id:'1-1'})`; Savaş: ardından `kapatma:true` + `ACT.vsStart()` 4,2 sn.
- Zafer: `import('/js/ui-battle.js').then(B=>B.showResult({ref:'1-1',title:'1. Küçük Bandikut',opts:{}},{mode:'stage',win:true,stars:3,akce:154,xp:120,loot:[{t:'dust',n:12}],title:'Vahran Ovası 1 · Küçük Bandikut'},{stage:'1-1'},false))` (gerçek akış: dd_oto=1 ile ~70 sn).
- Bölgeler/Zindanlar/Baskın: `ACT.gate({tab:'zones'|'dungeons'|'events'})`; Nöbet: `ACT.nobet()` (faz saate bağlı: dakika 0–15 "sürüyor", 15–20 "kayıt açık"; "bekleme" evresi pratikte oluşmaz); Taş Yemini: `ACT.monument()` + önce `binaKapat`.
- Betikler: `/tmp/claude-0/s/353143847047/scratchpad/b3/g2/t3/` (`cek.sh`, `liste.js`, `l_*.js`, `pr.sh`).

## 6. V15 grafik ihtiyacı
- Ortak (tek satır): pencere üst-orta halk arması (Elentha altın kartal / Kragmir kızıl göz) + başlık plakası; pencere arkası sahne koyuluğu.
- Savaş HUD: boyalı yetenek kartı simgeleri (kılıç darbesi vb.), 64×64, opak, halka göre çerçeve rengi; mevcut simgeler küçük/koyu. Öncelik yüksek.
- VS: bel üstü kahraman portreleri (4 sınıf × 2 cinsiyet × 2 halk, ~3:4, şeffaf); şimdilik tam boy çizim CSS ile yakınlaştırılıyor. Orta.
- Bölgeler: kalkan/madalyon aşama rozeti (normal/kapı/boss, 64×72, şeffaf) + zincir bağlantısı; boss kızıl madalyonu. Orta.
- Zindanlar: seçili zindan büyük önizleme sahneleri (5 adet, 16:9). Düşük.
- Nöbet: ödül simgeleri (sandık), daha geniş/parlak kristal afişi (yatay 4:1). Düşük.
- Taş Yemini: kemerli niş + kaide (şeffaf, ~1:1,6), parşömen bilgi paneli. Orta.
- Baskın: afişi dolduran büyük Karadun boss kompozisyonu (4:1). Düşük.
- Mevcut varlıkla çözülenler: savaş çıkışı `--k-close`, dalga sayacı `--k-pill`, sol sütun bilgi kartları `--k-card`/`--k-card2`, Zafer Örs Tozu `--c-toz` (önceki yarım tur).
