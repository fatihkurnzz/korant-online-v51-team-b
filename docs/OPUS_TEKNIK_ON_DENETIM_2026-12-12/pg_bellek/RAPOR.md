# PGB: PostgreSQL altında uzun süreli sunucu belleği (13.12, koordinatör)

- **Kaynak:** 838032c7; sunucu ve kural tarafı d80a31e1 ile aynı.
- **Kurulum:**
  - Depo: PgStore, izole PG16 (`/tmp/pgk/pgbel`, 55445).
  - Sunucu: `betik/pg_sunucu.mjs` (8871, `--expose-gc`, botlar açık); 30 sn'de bir, çöp toplama sonrası ölçüm yazar.
  - Yük: `betik/pg_yuk.mjs 8871 40 25`. 40 oyuncu 25 dk karışık işlem yaptı (sohbet, savaş başlat/hamle/terk, pazar, sıralama, posta, günlük hediye, meydan, hızlı av bilgisi).

## Sonuç: PASS (ölçüldü)
- **İstek sayısı:** 215.081 istek; 100.927'si `ok`. Kalanlar oyun kuralı redleri (`no-energy`, `daily-limit`, `too-new`, `locked`, `claimed`, `chat-fast`).
- **Hatalar:** 5xx 0, ağ hatası 0, `conflict` 0 (RC=0).
- **Yük altında (t = 30 → 1500 sn):**
  - heap 17,2–19,3 MB, doğrusal artış yok;
  - RSS 209 → 214 MB'ta yataylaştı;
  - PG havuzu 5–9 bağlantı, bekleyen 0;
  - belge sayısı 274'te sabit (sohbet budaması çalışıyor).
- **Yük bittikten sonra (t ≥ 1800 sn):** RSS 160 MB'a indi, heap 18,0 MB, havuz 2 bağlantıya döndü.
- **Ham kanıt:** `kanit/pg_bellek.csv`, `kanit/pg_yuk.json`.
- **Sınır:** Tek sunucu süreci ve 25 dk ölçüldü. Saatler süren koşu ve çok sunucu örneği ölçülmedi.
