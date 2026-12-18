# İkinci tur iş 3 — B4 deneyi: yöntem (sonuçlardan önce kayıt)

Durum: yalnız deney. Ürün dalına, Yapıt paylaşımına ve web adayına (15e0e4a8) girmez. 30 sn soğuk başkent hedefi korunur; eşik
değişmez. Bu belge tam ölçüm koşusu başladıktan sonra, ama hiçbir tam koşu sonucu görülmeden yazıldı (yalnız kısıtsız ağda iki
duman denemesi görüldü: akış ve halk algılaması çalışıyor mu).

## Kopyalar (hepsi ayrı `git worktree`, tabanı 15e0e4a8, commit yok)

| Ad | İçerik |
|---|---|
| ürün (E0) | 15e0e4a8 olduğu gibi (ana web çalışma ağacı, değiştirilmedi) |
| E1 | önceki deney `ek/b4_deney/uygula.sh` (astra/kit çekirdek + başkentten sonra ertelenen) |
| E2 | bu tur: E1 + halka göre çekirdek + yeniden denenen ertelenen yükleme (`ek/ikinci/b4/uygula.sh`) |

## E2'nin değiştirdiği adım ve gerekçe

Önceki E1 şelalesinde (00ccf9f6, dönen oyuncu, soğuk) kalan en pahalı tek adım astra-c + kit-c çekirdeğidir (5,6 MB; 5→39 sn); oyun
modülü (pk-oyun) bunu bekler. Çekirdekte iki halkın da tam görselleri vardı. E2'de çekirdekteki halka özgü, yalnız CSS değişkeniyle
tüketilen parçalar (eşzamanlı dize tüketen aileler — kahraman:, durum:, simge:, npc:*-yuz, ui:prop_ — ve karşı halkın sonda
koşusunda görülen anahtarlar hariç) Elentha eki (cs) ve Kragmir eki (co) olarak ayrılır:

- dönen, kaydındaki bütün karakterleri tek halktan oyuncu: açılışta çekirdek + kendi eki; karşı ek ertelenenle birlikte başkentten sonra;
- yeni oyuncu ya da iki halklı kayıt: açılışta çekirdek + iki ek (E1 ile aynı bayt).

Görseller yeniden sıkıştırılmaz, boyutu küçültülmez: parçalar asıl paketlerin bayt dilimleridir (görsel kalite değişmez). Her parça
SHA-256 ile doğrulanır (rev04.js `dogrula`). Kendi halk eki inmezse çekirdekle aynı kural uygulanır: eksik görünüm yerine tam REV04
geri alma. Ertelenen/karşı ek inmezse oyun sürer; 5, 10, 20, 40, 60 sn sonra ve `online` olayında yeniden denenir; inen paketler
tekrar indirilmez.

## Ölçüm

- Araç: `tools/perf/acilis_olc.js`'in deney kopyası `olc2.js` (ürün aracı değiştirilmedi). Ek: `IRK` (0 Elentha, 1 Kragmir) ve
  sonraki menü ölçümü.
- Koşul (ürün ölçümleriyle aynı): sıkıştırmalı yerel sunucu (`DD_YEREL=1 node sunucu/sunucu.mjs`), yavaş 4G (1,6 Mbit / 750 kbit /
  150 ms), CPU 4×, 667×375, dpr 1, kalıcı profil (disk önbelleği), servis çalışanı engelli (HTTP önbelleği ölçülür), Chromium başsız.
- Yollar: dönen Elentha, dönen Kragmir, yeni oyuncu (Elentha; kayıtsız, oluşturma + öğretici atlama ölçülen yolda). Her biri 3 soğuk
  + 3 sıcak; ürün/E1/E2 her yolda art arda (aynı makine yükü aralığı). Makine yükü (loadavg) her koşuda kaydedilir; ölçüm sırasında
  başka tarayıcı işi koşulmaz.
- Anlar: ilk etkileşimli ekran, karakter seçimi, başkent (HUD + hub2d), bayt/istek toplamları (ilk ekrana, başkente).
- Sonraki menü: başkent görünür görünmez alt şeritteki ilk pencere düğmesi (Karakter/Çanta; yoksa ilk düğme) tıklanır; pencerenin
  bütün `<img>` ve CSS arka plan görselleri yüklenene ve `var(--a-…)/var(--r-…)` değişkeni tanımsız öğe kalmayana dek süre
  (`menu_ms`). Ayrıca ertelenen paketlerin başkentten sonra bitişine dek süre (`ertelenen_bitis_ms`; ürün için 0).
- İlk ekran kazancı daima sonraki menü beklemesiyle yan yana raporlanır.

## Karar ölçütü (önceden)

- E2, E1'e göre dönen oyuncu soğuk başkent medyanını düşürür ve sıcak açılışı, menü beklemesini ve yeni oyuncu yolunu kötüleştirmezse
  "deney başarılı, ürüne alınabilir aday" denir. Kötüleştirme eşiği: medyanda > 1 sn ya da > %10 (hangisi büyükse).
- 30 sn soğuk başkent hedefini karşılamıyorsa bu açıkça "hedef karşılanmadı" olarak yazılır; eşik gevşetilmez.

## Yükleme bütçesi önerisi (yavaş 4G, soğuk)

200 000 B/sn × 30 sn = 6,0 MB üst sınır; istek başına 150 ms gecikme ve CPU payı için ~%10 düşülür.

| Aşama | Süre hedefi | Aktarılan bayt | İstek |
|---|---|---|---|
| ilk etkileşimli ekran | ≤ 8 sn | ≤ 1,2 MB | ≤ 25 |
| karakter seçimi | ≤ 20 sn | ≤ 3,5 MB (toplam) | ≤ 35 |
| başkent | ≤ 30 sn | ≤ 5,5 MB (toplam) | ≤ 45 |
| başkentten sonra ilk menü | ≤ 3 sn (görseller tam) | — | — |
| ertelenen paketler | başkentten sonra ≤ 60 sn | sınırsız (arka plan) | — |

## Denetimler

İki halk; eski önbellekten yükseltme (aynı kökende önce ürün, sonra E2); internetsiz açılış (servis çalışanı açık, önceki çevrimiçi
oturumdan sonra); ertelenen paket hatası ve yeniden deneme (istek engellenir, sonra açılır); servis çalışanı; eksik görsel (bir anahtar
çıkarılır); Yapıt uyumu (`tools/yapit/uret.mjs` yalnız yerel çıktı, yükleme ve paylaşım yok, `yapit_cikti/` Git'e girmez).
