# İkinci tur iş 3 — B4 deneyi · SONUÇ (yalnız deney; ürüne alınmadı)

Web adayı `15e0e4a8…` değişmedi. Deney ayrı worktree'lerde (`E1`, `E2`, `E2b`) koşuldu; ürün dalına, Yapıta ve paylaşıma dokunulmadı.
Yöntem ve bütçe ölçümden önce kaydedildi: `../YONTEM_B4.md` (efadc255), `../YONTEM_B4_EK1.md` (fe9c692b). Bu sonuçlar geliştirici
ölçümüdür; bağımsız kabul değildir. **30 sn soğuk başkent hedefi KARŞILANMADI** (en iyi: 79,9 sn). Hedef korunur.

## Koşullar
Chromium (Playwright), kalıcı profil, `yavas4g` ağ kısıtı + CPU ×4 yavaşlatma, 667×375, sıkıştırmalı yerel sunucu (`sunucu/sunucu.mjs`,
br), hizmet çalışanı süre ölçümünde kapalı. Her küme 3 soğuk + 3 sıcak; medyan (min–maks). Yollar: dönen Elentha (`donen0`), dönen
Kragmir (`donen1`), yeni oyuncu (`yeni0`, karakter oluşturma dahil). **Yük uyarısı:** E2b ve E1b kümeleri paralel derleme yapan alt
çalışanlarla aynı anda koştu (loadavg 3,5–12; tablonun son sütunu). Bu yüzden aynı yük altında E1 yeniden koşuldu (E1b) ve kıyas onunla yapıldı.

## Deneyler
- **Ürün**: `15e0e4a8` olduğu gibi.
- **E1**: astra/kit tek büyük paketi yerine çekirdek (`-c`) + sonradan yüklenen kısım (önceki turdaki B4 kararı).
- **E2**: E1 + halka göre çekirdek ayrımı (`-cs` Elentha, `-co` Kragmir) + ertelenen ekler (`-e`, karşı halk) başkentten sonra.
- **E2b** (`yama/`): E2 + ertelenen paketler **sıralı**, `fetch(…,{priority:'low'})`, tetikten 1,5 sn sonra / `requestIdleCallback`.
  Görsel kalite aynı (aynı WebP baytları, yalnız paketleme ve zamanlama farklı; `bol2.mjs` bayt birebir böler).

## Medyanlar (soğuk; sn) — tam tablo `kanit/medyan_tablosu.md`
| Yol | Küme | İlk ekran | Karakter | **Başkent** | Başkente MB / istek | **Sonraki menü** | Başkent + menü | Ertelenen bitiş (başkentten) |
|---|---|---|---|---|---|---|---|---|
| dönen Elentha | Ürün | 8,3 | 114,9 | **139,8** | 33,3 / 120 | 40,3 | 180,1 | — (yok) |
| | E1 | 8,2 | 56,3 | 87,5 | 22,2 / 124 | 69,1 | 156,6 | ölçülmedi* |
| | E1b (yük altında) | 8,5 | 57,8 | 89,6 | 33,9 / 124 | 69,6 | 159,2 | 114,9 |
| | E2 | 8,2 | 47,7 | 79,3 | 33,9 / 130 | 80,8 | 160,1 | 121,7 |
| | **E2b** | 8,3 | 48,0 | **79,9** | 20,5 / 126 | **44,8** | **124,7** | 128,4 |
| dönen Kragmir | Ürün | 8,2 | 115,1 | 146,5 | 33,8 / 122 | 40,2 | 186,7 | — |
| | E1 | 8,3 | 56,3 | 87,7 | 22,1 / 124 | 64,9 | 152,6 | ölçülmedi* |
| | **E2b** | 8,2 | 49,3 | **80,6** | 20,7 / 122 | **42,5** | **123,1** | 122,6 |
| yeni oyuncu | Ürün | 8,2 | 121,3 | 158,9 | 35,4 / 98 | 40,4 | 199,3 | — |
| | E1 | 8,3 | 62,8 | 100,0 | 23,8 / 100 | 54,2 | 154,2 | ölçülmedi* |
| | **E2b** | 8,2 | 62,5 | **99,6** | 24,1 / 102 | **41,8** | **141,4** | 109,2 |

\* E1/E2 `olc2.js` E1'in ertelenen bitişini okuyamıyordu (EK-1); E1b `olc3.js` ile düzeltildi.
"Sonraki menü" = başkente varıştan Karakter penceresinin bütün görselleri çizilene dek. Sıcak açılış (aynı profil): ürün 6,1 / E1 6,3 /
E1b 8,5 (yük 12) / E2b 7,5 (yük 6,7) dönen Elentha; E2b 5,8 dönen Kragmir, 6,2 yeni oyuncu; sıcak menü E2b 1,3–2,0 sn.

## İlk ekran kazancı ile sonraki menü birlikte
- İlk kullanılabilir ekran (giriş/yükleme ekranı) tüm kümelerde ~8,2–8,5 sn: bu aşamaya deney dokunmadı (0,95 MB, 8 istek).
- Başkent: E2b ürüne göre **−60 sn** (dönen), **−59 sn** (yeni). Ama sonraki menü ürüne göre **+1,4…+4,5 sn** (en çok dönen Elentha,
  +%11): ertelenen paketler menüyle bant paylaşıyor. Başkent + menü toplamında E2b ürüne göre **−55…−64 sn** ve E1'e göre **−13…−32 sn**.
- E2 aynı başkent kazancını menüde +11,7 sn kayıpla ödüyordu (ölçüte göre başarısız); E2b'nin tek değişikliği (sıralı/düşük öncelik) bu
  kaybı kapattı: menü E1'e göre −22…−25 sn.

## Önceden kaydedilen ölçüte göre karar (E2b ↔ E1/E1b)
| Koşul | Sonuç |
|---|---|
| Soğuk başkent iyileşiyor | evet: −9,7 (E1b), −7,1 (Kragmir), −0,4 (yeni; eşit) |
| Sıcak başkent > 1 sn / %10 kötüleşmiyor | evet: 7,5 vs 8,5 (E1b, aynı yük), 5,8 vs 6,0, 6,2 vs 6,8 |
| Menü kötüleşmiyor | evet: soğuk −22…−25 sn; sıcak 2,0 vs 3,0 / 1,3 vs 1,6 / 1,7 vs 1,9 |
| Yeni oyuncu kötüleşmiyor | evet (99,6 vs 100,0; menü 41,8 vs 54,2) |
**E2b ölçütü karşılar** (yük uyarısıyla: dönen Elentha sıcak değeri yalnız aynı yükteki E1b ile karşılaştırıldığında geçer; E1 düşük
yükteki 6,3 sn'ye göre +1,2 sn). Ürüne alma kararı bu deneyin kapsamında değil.

## Bütçe (YONTEM_B4.md) ve açık
| Aşama | Bütçe | E2b (dönen Elentha) | Durum |
|---|---|---|---|
| İlk ekran | ≤ 8 sn, ≤ 1,2 MB, ≤ 25 istek | 8,3 sn, 0,95 MB (tamamlanan) / 4,86 MB (başlamış), 8–14 istek | süre +0,3 sn; bayt, tamamlanan istekle sayılırsa içinde |
| Karakter | ≤ 20 sn, ≤ 3,5 MB, ≤ 35 | 48,0 sn, +7,1 MB, 30 | **aşıyor** |
| Başkent | ≤ 30 sn, ≤ 5,5 MB, ≤ 45 | 79,9 sn, 20,5 MB, 126 | **aşıyor** (en büyük açık) |
| Sonraki menü | ≤ 3 sn | 44,8 sn soğuk / 2,0 sn sıcak | soğukta **aşıyor** |
| Ertelenen bitiş | başkentten ≤ 60 sn | 128 sn | **aşıyor** |

Aşama dökümü (`kanit/parca.md`, istek bitiş zamanına göre): E2b'de karakter aşamasının en pahalı parçaları `astra-c.bin` 1,65 MB,
`kahraman.bin` 1,35 MB (47,6 sn'de biter), `kit-cs.bin` 0,94 MB, `pk-oyun` 0,86 MB; başkent aşamasında `vahran.bin` 0,67 MB,
ortam sesi `amb_elentha_gece.ogg` 0,54 MB, P35 `v13/v15` ortak/halk paketleri. Yeni oyuncuda `form.bin` 1,16 MB ve `hikaye-png.js`.

## Kalan en pahalı adım için öneri (ölçülmedi; uygulanmadı)
1. Ortam sesini (amb_*) başkent görünür olduktan sonraya ertele (başkentten önce ~0,5 MB ve bağlantı).
2. `kahraman.bin` (1,35 MB) sınıfa göre böl: dönen oyuncu yalnız kendi sınıfını çeker.
3. P35 `v13/v15/v16` paketlerini E2'deki gibi halka göre ayır; karşı halk kısmı ertelenen kuyruğuna.
4. Ertelenen kuyruğu menü açıkken duraklat (menü bekleme farkı +1,4…+4,5 sn'yi kapatmak için).
Bunlar ayrı, önceden kaydedilmiş bir deneyle ölçülmeden ürün kararı olarak kullanılmamalı.

## İşlev denetimleri (`arac/denetim.js`; ham sonuç `kanit/denetim_*.json`; kısıtsız yerel ağ, yeni profiller)
| Denetim | E2b | Ürün karşılaştırması | Değerlendirme |
|---|---|---|---|
| İki halk (yeni + dönen yeniden açılış) | Elentha ve Kragmir başkente vardı, ertelenen tamamlandı, menü 16 görsel, kırık 0, JS hatası 0 | — | GEÇTİ |
| Ertelenen dosyanın indirilememesi ve yeniden deneme | engel varken oyun sürdü (çekirdekler hazır, 8 "Failed to fetch"), engel kalkınca 3,2 sn'de tamamlandı (`ertHata` 2 → hazır) | ürün ertelenen kullanmıyor | GEÇTİ |
| Kendi halk ekinin indirilememesi (`-co`) | oyun açıldı, menü açık; R4 görünümü bütünüyle eski görünüme döndü (`geri:true`), boş `src`li 1 görsel | ürün tek pakette: ürün aynı durumda paket hatasında da `geri:true` (aşağıdaki satır) | Ürünle aynı geri dönüş; kalite düşüşü yalnız hata hâlinde |
| Eksik görsel (`kisi.bin` + `E-U01.png` 404) | oyun açıldı, `geri:true`, menü açık | **ürün aynı** (`geri:true`, aynı boş görsel) | Ürünle aynı (önceden var olan davranış) |
| Eski önbellekten yükseltme (SW açık; ürün → aynı kökende E2b) | eski sürüm SW denetiminde → yenisi açıldı, giriş paketi değişti (`e671392b3b` → `74bc751614`), kayıt korundu, ertelenen bitti, ikinci açılış hatasız | — | GEÇTİ |
| Hizmet çalışanı | kayıt ve denetim var ("denetliyor") | aynı | GEÇTİ |
| Çevrimdışı açılış | yeniden yükleme `net::ERR_FAILED` | **ürün aynı** | Önceden var olan: `sw.js` `DD_BUILD = null` → yalnız ağ öncelikli çalışma önbelleği; ilk gezinme SW denetiminden önce olduğu için belge önbellekte yok (sw.js:1-5 kendi notu). B4 gerilemesi değil; ayrı ürün kararı |
| Yapıt uyumu (yalnız yerel) | `tools/yapit/uret.mjs` 0 → `partiler.mjs` 0 → `dogrula.mjs` **0**: statik GEÇTİ, 458 dosya, 240,4 MiB, 5 parti, gizli bilgi 0, eksik başvuru 0, yeniden üretim aynı | — | GEÇTİ. Yükleme/paylaşım yapılmadı; çıktı yerelde (Git'e konmadı) |

## Yeniden üretme
```
git worktree add --detach <W> 15e0e4a8f86432daede20f26465ef8ef01355661
NODE_PATH=/opt/korant-tools/node_modules sh yama/uygula.sh <W>      # yama + bol2 + paketle (üretilmiş pk-* elle düzenlenmez)
(cd <W> && DD_YEREL=1 PORT=8814 node sunucu/sunucu.mjs)
NODE_PATH=<playwright> KALICI=1 AG=yavas4g CPU=4 VW=667x375 YENI=0 IRK=0 node arac/olc3.js http://localhost:8814/ e2b_donen0.json 3
node arac/ozet.js ; python3 -I arac/parca.py <olcum.json>
NODE_PATH=<playwright> node arac/denetim.js http://127.0.0.1:8814/ d.json halk0 halk1 internetsiz ertelenen_hata kendi_ek_hata eksik_gorsel
YUKSELT_ESKI=<ürün kökü> YUKSELT_YENI=<W> node arac/denetim.js http://127.0.0.1:8819/ y.json yukseltme
```
Taze worktree + `uygula.sh` ile üretilen dosyaların (bin, pk-*, index.html, git durumu) deney kopyasıyla birebir aynı olduğu doğrulandı.
Ham ölçüm JSON'ları (13 dosya, ~2,1 MB) toplu ham günlük olarak gönderilmedi; SHA-256'ları `kanit/ham_olcum.sha256`.
