# KORANT ONLINE — KALICI VE GENEL KULLANICI KARARI (3 Dakika Süre Kısıtının Kaldırılması)

**Karar Tarihi:** 2026-12-03  
**Kapsam:** Tüm B Ekibi ajanları ve alt ajanları (**Neon, Codex, Opus, Sonnet, Gemini, Dot, GPT-6.2**) — geçmiş, mevcut ve gelecekteki bütün kapsam içi çalışmalar.

1. **Üç dakika (180 saniye) çalışma ve test süresi kısıtı tamamen kaldırılmıştır.**
2. Bu kısıtı içeren bütün aktif talimatlar, görev belgeleri, protokoller, test koşucuları (`test/calistir.sh` dahil) ve yapılandırmalar güncellenir.
3. Karar geçmiş, mevcut ve gelecekteki bütün kapsam içi çalışmalar için geçerlidir.
4. Süre kısıtı nedeniyle atlanan, yarım bırakılan, küçültülen veya başarısız kabul edilen görevler tespit edilir ve tamamlanır:
   - R28/R29 tam denge koşuları (54 seviye × 200 bağımsız tohum, 45 aktör hamlesi sınırı)
   - Tam tarayıcı regresyon paketi (`test/calistir.sh tarayici`, 47/47 kontrol)
   - Yavaş 4G / 4× CPU performans medyanları (3 tekrar, soğuk/sıcak önbellek)
   - 108/108 P35 ekran ve 17 doğru durum çekimi
5. Uzun işlemlerde **kayıt noktaları (checkpoint)** ve **kaldığı yerden devam mekanizmaları** kullanılır.
6. **Görevin eksiksiz tamamlanması, yapay süre sınırlarından önceliklidir.**
7. Bu kısıt gelecekteki hiçbir görevde yeniden uygulanmaz; tüm alt ajanlara da aktarılır.
8. **Oyun içi süreler, 45 aktör hamlesi sınırı, simülasyon kapsamı, tohum sayıları ve kabul kriterleri değişmeyecektir.**
9. **A ve B ekiplerinin bağımsızlığı korunacaktır.**

> Bu karar önceki çelişkili talimatların tamamının yerine geçer. Diğer görev ve faz onay kuralları (B1 geliştirme izni dahil) yürürlükte kalır.
