# B3 Tur 15 — 44×44 dokunma ölçümü özeti (olce.js, paketli oyun)

Koşu: 08.12.2026, bitiş 09:37 UTC, kabul çekimiyle AYNI koşu (HEAD 0dd79b1 paketi): `python3 -m http.server 8790 -d oyun-son`, `tools/p35/b3_cek.js <halk> <çıkış> 880x406,667x375` + `OLCE=olce.js` (araçlar DEĞİŞTİRİLMEDİ); TR ve EN (`DIL=en`), iki halk. Betik: `K/t15_puan/olcum_kos/kos.sh`. Ham: `olcum_kos/{tr,en}/olcum_{sancak,ocak}.json`, ayrıştırılmış: `olcum_kos/ozet.json`. Her dilde 220 ölçüm. Tek koşu. Konsol: yalnız EN ocak'ta 3 ses ERR_ABORTED (`audio/intro.ogg` ×1, `m02_kragmir_baskent.ogg` ×2; gürültü); diğerleri 0.

Ölçüt: öğenin merkezinden elementFromPoint ile sahip olunan alan en ya da boyda <43.5 px.

## TR (220 ölçüm, 4 ihlal, 0 ölçüm hatası)

| Ekran | Halk | Ölçü | Öğe | Boyut | Metin |
|---|---|---|---|---|---|
| Savas_Sonucu_Zafer | Kragmir | 880x406 | `again|p25b k-btn2|BUTTON` | 81x33 | Tekrar |
| Savas_Sonucu_Zafer | Kragmir | 880x406 | `next|p25b k-btn2 k-btn1 on|BUTTON` | 81x36 | Devam |
| Savas_Sonucu_Zafer | Kragmir | 880x406 | `repLog|p25b k-btn2|BUTTON` | 81x33 | Savaş dökümü |
| Savas_Sonucu_Zafer | Kragmir | 880x406 | `hub|p25b k-btn2|BUTTON` | 81x33 | Klan toprağı |

## EN (220 ölçüm, 0 ihlal, 0 ölçüm hatası)

İhlal yok.

## Not

- Puanlanan 8 ekran (Yetenekler_Agac, Kristal_Nobeti, Savas_Oncesi_VS, Tas_Yemini × Elentha/Kragmir) TR+EN temiz. **Savas_Oncesi_VS'deki Tur 14 ihlalleri (Karakter, Başla, ×10) kapanmış.**
- Tek ihlal kümesi **Savas_Sonucu_Zafer_Kragmir TR 880×406**: bu koşuda rastgele ganimet 4 satır düştü, EŞYA kalkanı uzadı ve Tekrar/Devam/Savaş dökümü/Klan toprağı satırı ekranın altına itilip kırpıldı (yükseklik 33–36 px). Ganimete bağlı (Tur 14'te 1 eşya / "düşmedi" durumunda temizdi); kod değişikliği değil, veri bağımlı taşma. Puanlama kümesi dışında.

**Sonuç: 4 ihlal (TR), 0 (EN); puanlanan 8 ekranda 0.**
