# İkinci tur iş 3 — B4 yöntem eki EK-1 (E2b; E2b sonuçlarından önce)

E2'nin dönen Elentha (3 soğuk + 3 sıcak) sonucu görüldükten sonra, E2b sonuçlarından önce yazıldı.

## Görülen (E2, dönen Elentha, medyan)
- Soğuk başkent 79,3 sn (E1 87,5 sn): beklenen kazanç geldi (−8,2 sn). Hedef 30 sn karşılanmadı.
- Sonraki menü 80,8 sn (E1 69,1 sn): +11,7 sn kötüleşme. Sıcak başkent 7,6 sn (E1 6,3 sn): +1,3 sn. YONTEM_B4.md ölçütüne göre E2 bu
  hâliyle **başarısız**.
- Şelale: tetikte (data-hub2d) dört ertelenen paket (karşı halk ekleri + astra-e + kit-e, 13,4 MB) aynı anda başlıyor; başkentten sonra
  menünün ve oyunun kendi dosyaları (kisi.bin, kd-sancak.bin, pk-gorsel…) bant genişliğini ve bağlantıları onlarla paylaşıyor.
- Ölçüm aracı uyarısı: E1'de `ertelenen_bitis_ms` = 0 değeri GEÇERSİZ (olc2 yalnız E2'nin işaretini okur). E1 soğuk koşuda ertelenen
  paketler ölçüm penceresinde bitmediği için E1 sıcak koşusu ertelenenleri önbellekte bulmuyor; gerçek dönen oyuncuya göre E1 sıcak
  değeri iyimser.

## E2b (tek değişiklik: ertelenen yüklemenin zamanlaması)
- Ertelenen paketler sırayla (karşı halk ekleri → kit-e → astra-e), `fetch(…, { priority: 'low' })` ile; ilki tetikten 1,5 sn sonra ve
  `requestIdleCallback` (en geç 3 sn) ile başlar. Paket bölümü, bayt, halk ipucu ve yeniden deneme E2 ile aynı.
- Ölçüm: `olc3.js` = olc2 + ertelenen bitişi `DD_R4.durum()` ile (E1 dahil, bütün B4 paketleri hazır olana dek).
- Koşular: E2b dönen Elentha, dönen Kragmir, yeni oyuncu; ayrıca E1 dönen Elentha olc3 ile yeniden (E1b) — sıcak açılış ertelenenler
  önbellekteyken.
- Ölçüt YONTEM_B4.md ile aynı (E1'e göre; menü ve sıcak başkentte > 1 sn ya da > %10 kötüleşme yok). Kıyas E1b ile yapılır.
