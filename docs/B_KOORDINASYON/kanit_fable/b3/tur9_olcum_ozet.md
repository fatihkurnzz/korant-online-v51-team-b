# B3 Tur 9 — 44×44 dokunma ölçümü özeti (olce.js, paketli oyun)

Koşu: 08.12.2026 00:40–00:50 UTC, kabul çekimiyle AYNI koşu (HEAD 1ec407f paketi): `python3 -m http.server 8790 -d oyun-son`, `tools/p35/b3_cek.js <halk> <çıkış> 880x406,667x375` + `OLCE=olce.js` (araçlar DEĞİŞTİRİLMEDİ); TR ve EN (`DIL=en`), iki halk. Betik: `K/t9_puan/olcum_kos/kos.sh`. Ham çıktı: `olcum_kos/{tr,en}/olcum_{sancak,ocak}.json`, ayrıştırılmış: `olcum_kos/ozet.json`. Her dilde 220 ölçüm (55 ekran × 2 halk × 2 ölçü).

İlk koşuda TR+EN `PVE_Bolgeler` 880×406 (iki halk) aşama düğmesi `.st` "4" 43×48 ölçüldü (karo 44.4 px, ama komşu kapı aşaması 5'in `scale(1.16)` büyümesi sütun aralığını aşıp ~1 px alıyordu) → `css/b3-g2.css` 13 sütunlu `:not(.narrow) .zbg > .stg` kuralı yerinde düzeltildi (sütun aralığı 4 px, ızgara .zbg dolgusuna 8'er px taşar → karo ≈44.7 px); ayrıca 667'de "▾ 19–25" ipucu hapı karoların altına (çerçeve alt bandı, sağ köşe) alındı. Yeniden paketlendi (paket_taze, dosya_siniri temiz), `PVE_Bolgeler` (iki halk, 880+667, TR+EN) yeniden çekildi/ölçüldü (01:08, `olcum_kos/pve_yeniden/`), sonuçlar ham çıktıya birleştirildi. Kural yalnız `.zbg > .stg`/`.stg-ipucu`'yu etkiler (yalnız PVE Bölgeler görünümü, `js/ui-battle.js`), diğer ekranlar yeniden ölçülmedi. Son durum aşağıda.

Ölçüt: öğenin merkezinden elementFromPoint ile sahip olunan alan en ya da boyda <43.5 px.

## TR (220 ölçüm, 0 ihlal, 0 ölçüm hatası)

İhlal yok.

## EN (220 ölçüm, 0 ihlal, 0 ölçüm hatası)

İhlal yok.

**Sonuç: 0 ihlal (TR ve EN, iki halk, iki ölçü).**
