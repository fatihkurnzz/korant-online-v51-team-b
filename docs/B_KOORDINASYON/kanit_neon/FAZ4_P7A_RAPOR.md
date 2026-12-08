# Faz 4 — P7-A sunucu / gerçek PostgreSQL 16 / güvenlik / yük (Madde 71–80 kapsamı)

- **Tarih:** 08.12.2026 · **Kaynak:** `team-b/batu-devam` (Faz 2 kapanış `a5cd693` + belge commit'leri; oyun kodu değişmedi) · **Yürüten:** Claude Opus 5.5 — geliştirici doğrulaması, `independent_acceptance:false`
- **Veritabanı:** yerel izole küme `test/sunucu/pg-hazirla.sh` → PostgreSQL **16.15**, `127.0.0.1:55432`, `korant_test` / `korant_test_b` (yalnız test; gerçek oyuncu verisi yok).
- Ham kanıt: [`p7a/`](./p7a/).

| Kapı | Depo | Sonuç |
|---|---|---|
| `test/sunucu/savas_otorite.test.mjs` | bellek | 4/4, atlanan 0 |
| `test/sunucu/guvenlik.test.mjs` (`DATABASE_URL=…/korant_test_b`) | bellek + dosya + **PG16** | 30/30, atlanan 0 |
| `test/sunucu/sunucu.test.mjs` (`DATABASE_URL=…/korant_test`, çoklu sunucu) | **PG16** | 8/8, atlanan 0 |
| `test/sunucu/guvenlik-yuk.mjs 50 40` | bellek, tek örnek | 3.800 istek / 3 sn (1.283 istek/sn), p50 31,5 ms, p95 78,4 ms, p99 113,7 ms, 5xx/ağ hatası 0, 4xx red 0, RSS +48,7 MB; loadavg 0,48→0,69 (4 çekirdek) |
| `test/tarayici/sunucu_kip.js` (Chromium, sunucu kipi) | dosya deposu | 18/18 adım: hesap→karakter→başkent→PvE 1-1 (15 `battle.act` sunucuda, finish kabul, ödül işlendi)→yeniden başlatma→Meydan (puan işlendi)→Nöbet kaydı; konsol/ağ hatası 0 |

**Sınır (şerh):** Tarayıcı uçtan uca akışı, yöntemi gereği (Sv.50 ön koşul yaması depo dosyasına yazılıyor) dosya deposuyla koşar; PostgreSQL kalıcılığı ve çoklu sunucu davranışı `sunucu.test` + `guvenlik.test` PG adımlarıyla gerçek PG16 üzerinde doğrulandı. Gerçek çevrimiçi/çoklu oyuncu ortamı değildir.
