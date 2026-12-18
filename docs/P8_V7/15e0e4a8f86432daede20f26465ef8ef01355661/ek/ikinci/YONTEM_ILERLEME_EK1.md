# İş 1 · yöntem eki EK-1 (v3 koşusundan ÖNCE)

`YONTEM_ILERLEME.md` (c799cb44) geçerlidir. Bu ek, ilk iki koşucu sürümünde görülen **koşucu politikası** eksiklerini v3 koşusu başlamadan kaydeder.
Kural, tohum düzeni, saat ve yasaklar değişmez. Kayıt düzenleme, kayda geri dönme, dev.* yoktur.

## v1/v2'de görülen (sonuç değil, koşucu davranışı)
1. **v1:** Olağan 4-25 bitince koşucu hiç savaşmadı (Çetin/Yaman ve 65'e çıkış yolu yazılmamıştı). 59. seviyede 10 gün durgun → durdu. Oyun engeli değil.
2. **v2:** Günlük 100 sefer sınırı reddi (`farm-daily-cap`) cepheyi kayıp gibi kilitliyordu. Ön kayıt kilidi yalnız kayıptan sonra öngörür. Sonuçlar yine yasal oyundur, ama cephe deneme zamanlaması ön kayıttan saptı.
3. **v2:** 65. seviye tavanında "seviye veya ekipman değişince yeniden dene" kuralı hiç tetiklenmiyor. Politika Örs'ü kullanmadığından ekipman da değişmiyor. Kazanılamayan ilk üst kademe denemesinden sonra cephe bir daha denenmedi; 10 gün sonra durgun.

## v3 değişiklikleri (yalnız koşucu politikası; oyunun izin verdiği komutlar)
- `farm-daily-cap` reddi oturumu bitirir, cepheyi kilitlemez (v1 davranışı, ön kayda uygun).
- 65. seviyede kayıptan sonra cephe kilidi **bir oyun günü** sürer. Sonra aynı cephe bir kez daha denenir (yeni gün, yeni enerji; kayda dönme yok).
- **Örs (EK-1):** Her gelişim adımında önce kuşanılı silah, sonra öbür kuşanılı eşyalar `anvil.upgrade` ile +7'ye kadar yükseltilir. Şartlar: gereken bileği taşı var; akçe ≥ bedel + 5.000; +6 ve üstünde Uğur Muskası varsa kullanılır. Oturum başına en çok 10 deneme. Tav Közü kullanılmaz.
- Koşucu `EK1=0` ile v2 politikasına döner (karşılaştırma için).
- Sınıf kapsamı: Kragmir savaşçı (sur) ve Elentha büyücü (alaz) ana koşu; ek riskli geçiş koşuları Kragmir suikastçı (agu) ve Elentha rahip (otaci). Tohum formülü aynı. Sınır 240 oyun günü ya da 10 gün durgunluk; seviye artışı ilerleme sayılır.

## Raporlamada
v1, v2 ve v3 sonuçları ayrı gösterilir. v1/v2'de durgunluk nedenleri "koşucu politikası (yanlış/eksik strateji)" diye sınıflanır, oyun kusuru sayılmaz.
