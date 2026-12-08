# B3 Tur 14 — 44×44 dokunma ölçümü özeti (olce.js, paketli oyun)

Koşu: 08.12.2026, bitiş 09:04 UTC, kabul çekimiyle AYNI koşu (HEAD b3de101 paketi): `python3 -m http.server 8790 -d oyun-son`, `tools/p35/b3_cek.js <halk> <çıkış> 880x406,667x375` + `OLCE=olce.js` (araçlar DEĞİŞTİRİLMEDİ); TR ve EN (`DIL=en`), iki halk. Betik: `K/t14_puan/olcum_kos/kos.sh`. Ham çıktı: `olcum_kos/{tr,en}/olcum_{sancak,ocak}.json`, ayrıştırılmış: `olcum_kos/ozet.json`. Her dilde 220 ölçüm (55 ekran × 2 halk × 2 ölçü). Tek koşu. Konsol: yalnız EN sancak'ta 1 `audio/intro.ogg net::ERR_ABORTED` (gürültü); diğerleri 0.

Ölçüt: öğenin merkezinden elementFromPoint ile sahip olunan alan en ya da boyda <43.5 px (her yöne en çok 40 px taranır; bu yüzden genişlik 81'de doyar).

## TR (220 ölçüm, 10 ihlal, 0 ölçüm hatası)

| Ekran | Halk | Ölçü | Öğe | Boyut | Metin |
|---|---|---|---|---|---|
| Savas_Oncesi_VS | Elentha | 880x406 | `sweep|btn vs2-b2|BUTTON` | 45x39 | ×10 |
| Savas_Oncesi_VS | Elentha | 880x406 | `vsForm|btn vs2-kr vs2-kr2|BUTTON` | 81x42 | Karakter |
| Savas_Oncesi_VS | Elentha | 667x375 | `sweep|btn vs2-b2|BUTTON` | 44x42 | ×10 |
| Savas_Oncesi_VS | Elentha | 667x375 | `vsForm|btn vs2-kr vs2-kr2|BUTTON` | 81x28 | Karakter |
| Savas_Oncesi_VS | Elentha | 667x375 | `vsStart|btn red big vs2-b1|BUTTON` | 81x43 | Başla  6 |
| Savas_Oncesi_VS | Kragmir | 880x406 | `sweep|btn vs2-b2|BUTTON` | 45x39 | ×10 |
| Savas_Oncesi_VS | Kragmir | 880x406 | `vsForm|btn vs2-kr vs2-kr2|BUTTON` | 81x42 | Karakter |
| Savas_Oncesi_VS | Kragmir | 667x375 | `sweep|btn vs2-b2|BUTTON` | 44x42 | ×10 |
| Savas_Oncesi_VS | Kragmir | 667x375 | `vsForm|btn vs2-kr vs2-kr2|BUTTON` | 81x28 | Karakter |
| Savas_Oncesi_VS | Kragmir | 667x375 | `vsStart|btn red big vs2-b1|BUTTON` | 81x43 | Başla  6 |

## EN (220 ölçüm, 6 ihlal, 0 ölçüm hatası)

| Ekran | Halk | Ölçü | Öğe | Boyut | Metin |
|---|---|---|---|---|---|
| Savas_Oncesi_VS | Elentha | 880x406 | `vsForm|btn vs2-kr vs2-kr2|BUTTON` | 81x42 | Character |
| Savas_Oncesi_VS | Elentha | 667x375 | `vsForm|btn vs2-kr vs2-kr2|BUTTON` | 81x28 | Character |
| Savas_Oncesi_VS | Elentha | 667x375 | `vsStart|btn red big vs2-b1|BUTTON` | 81x43 | Start  6 |
| Savas_Oncesi_VS | Kragmir | 880x406 | `vsForm|btn vs2-kr vs2-kr2|BUTTON` | 81x42 | Character |
| Savas_Oncesi_VS | Kragmir | 667x375 | `vsForm|btn vs2-kr vs2-kr2|BUTTON` | 81x28 | Character |
| Savas_Oncesi_VS | Kragmir | 667x375 | `vsStart|btn red big vs2-b1|BUTTON` | 81x43 | Start  6 |

## Açık yanıtlar

- **Savas_Oncesi_VS "Karakter"/"Character" düğmesi: İHLAL VAR**, iki halk, TR ve EN. Düğme kutusu 880×406'da 125×41, 667×375'te 102×28 px; yükseklik 44'ün altında (667'de 28 px). Ayrıca aynı ekranda "Başla/Start ⚡6" 667'de 43 px (kutu 44, ~1 px örtülü) ve TR'de "×10" 880'de 39 px / 667'de 42 px (kutu 44×44, altı örtülü) sınır ihlalleri.
- **Yetenekler_Agac (kaydırma ipucu "▼ N daha" çevresi): olce.js İHLAL YOK** (iki halk, TR+EN, iki ölçü). Ek ayrıntılı ölçüm (`ayrinti/`, `araclar/olce_ayrinti.js`, yalnız bu iki ekran, aynı paket): görünen tüm düğüm/düğmeler ≥44×44 sahip alana sahip. Merkezi başka öğenin altında kalan kilitli düğümler (`yt-n lock`; ör. 880'de 45/50/55/57/60, 667'de 30–60) ağaç kaydırma alanının dışına taşan, kaydırılınca görünen düğümlerdir (üstlerinde `yt-add`, `yt-pts`, `yt-bb` alt düğmeleri ya da pencere dışı); görünür dokunma hedefi değildir, ihlal sayılmadı. Görüntüde: 667'de "▼ 8 daha / ▼ 2 daha" hapı, "Yalnız Saldırgan/Tank uzmanlığında" kutusunun üst kenarına biniyor (görsel çakışma; dokunma ölçümünü etkilemiyor).

**Sonuç: 16 ihlal (TR 10 + EN 6), tamamı Savas_Oncesi_VS ekranında; başka ekranda ihlal yok.**
