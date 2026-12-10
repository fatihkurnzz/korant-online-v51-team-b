# Korant Online V51 — Fable teslim kaydı, gün sonu eki (10.12.2026)

Kip: geliştirici teslimi. **Bağımsız kabul değildir**; `independent_acceptance:false`, `p8_ready:false`. Bu ek, aynı günkü `TESLIM_2026-12-10.md` kaydını günceller; orada "açık" görünen 1, 3, 4, 5, 6 numaralı maddelerin güncel durumu aşağıdadır.

- Ürün kodu son değişikliği: `e8ca612` (`team-b/batu-devam`); Yapıta özel son değişiklik bu kaydın commit'indedir (`tools/yapit/ortam.js`).
- Özel Yapıt (herkese açık bağlantı): https://claude.ai/artifact/6FezVukRKdV2ibPHT8ZNXj — sürüm `1796904487-7e6f`, 475 dosya.
- Yapıt derlemesi: manifest `9d7c1b04…37b51f`, statik doğrulama hatasız, yeniden üretim bayt eş, tarayıcı 7/7 (iki halk; 1280×800, 667×375, 390×844, katı kip; PvE ve Meydan), 6 ZIP (`docs/fable/kanit/yapit/`).
- Regresyon `test/calistir.sh tarayici`: 60/60 geçti (`fc0a1fe` paketleriyle). Ondan sonraki tek ürün değişikliği (`e8ca612`, yalnız VS orta sütun CSS'i) için tam regresyon yinelenmedi; Yapıt 7/7 koşusu ve hedefli ölçüm yapıldı.

## Bu ekte kapananlar (geliştirici ölçümü)

| Konu | Durum | Kanıt / commit |
|---|---|---|
| HUD sohbet ve alt menü | iki halkta ≥90 | `hud11/SONUC.md` §5, `adff46e` |
| Hızlı Av jetonu | kaynak eklendi: günlük toplu ödül, tavan 5 (**geliştirici seçimi**; ekonomi etkisi ayrıca ölçülmedi) | `kalan/hizli_av/SONUC.md`, `8d65cbf` |
| Keşif | süre ağırlıkları kullanıcı kararıyla tersine çevrildi (kısa keşif saatlik daha cazip); XP payı akçe payından ayrıldı (xpShare 0,03; akçe 0,25) | `kalan/kesif_pay/SONUC_2.md`, `74604d5`, `4d94a0c` |
| K4a (D-1/S1) | Kül Öfkesi mekaniği ürüne eklendi; geliştirici ölçümünde geçti, marj dar | `kanit_fable/b6/D1_S1_SONUC_3.md`, `6ad2158` |
| NI-3 metinleri, ses manifesti | güncellendi | `kalan/ni3_k3_k4/`, `kalan/ses/`, `8d65cbf` |
| H1 16×64 + XP yeniden koşu (aday `4d94a0c`) | Kapı 1 ort. 0,2978, %95 GA [0,2961; 0,2996] ⊂ [0,285; 0,315]; XP 39,71/36,59/32,11/28,45 gün | `b2/h1_2026-12-10/` |
| Açılış | sunucu seçimi öğeleri kaldırıldı (açılış görseli + Oyuna gir); Elentha gümüş kuş+güneş arması paketten çıkarıldı | `05da583`, `adff46e` |
| Görsel kalite turu | iki halkta 268'er ekran çekildi ve tek tek incelendi; bulunan kusurlar düzeltildi (başlık çakışmaları, Otağ kartları, klan satırları, hava ipucu, VS koşul kutusu, İlk Alım Paketi taşması, Yapıt bandı altında Pazar sekmeleri) | `1c43395`, `48b3f00`, `fc0a1fe` |
| Yapıt açılış süresi | yerel sunucu + ağ/işlemci kısıtlaması, tek koşu: hızlı 4G soğuk 6,5 sn / sıcak 5,2 sn; yavaş 4G soğuk 15,7 sn / sıcak 3,5 sn | `yapit/acilis_2026-12-10/SONUC.md` |

## Açık kalanlar

1. **Gerçek dağıtım süresi ölçülmedi.** Yapıtın gerçek adresi bu ortamdan otomatik tarayıcıyla açılamıyor (bot denetimi; aşılmadı). 30/10 sn hedefi yalnız kısıtlı ağ benzetiminde karşılandı.
2. **Yayın sonrası tam çekim** `1796896268-5562` derlemesinde yapıldı (halk başına 272/273 ekran, JS/konsol/ağ hatası yok). O çekimde görülen VS Oto düğmesi kesilmesi sonradan düzeltildi; son yayın (`1796904487-7e6f`) yalnız VS ekranlarında hedefli ölçümle (iki halk, 4 VS türü, taşma 0) ve 7/7 koşuyla denetlendi, tam çekim yinelenmedi.
3. **Çekilemeyen ekranlar (iki halk):** Kademe, Kademe/Takvim Bilgisi, Mesaj Menüsü, Hediye, Takas, Ruh Çevirme (parametresiz çağrıda açılmıyor; oyun içi yol denenmedi). Sonuç ekranı 300 sn içinde gelmeyenler: Hisar Kuşatması, Sancak Savaşı, Oba Avı, Meydan düellosu, Baskın, Destan (Kragmir'de ayrıca Taş Yemini); neden doğrulanmadı. Dünya Baskını savaş çekimi tarayıcı saati cumartesiye alınarak yapıldı ve sahne boş geldi (düşman yok); bunun saat değişikliğinden mi gerçek bir kusurdan mı kaynaklandığı **doğrulanmadı**. Kül Kulesi çekimi Sv.65'e yükseltilmiş kayıtla alındı. Çekimler geliştirici kısayollarıyla hazırlanmış kayıtta yapıldı.
4. **Kapı 1 ortalaması** önceki koşuya göre 0,0024 düştü (yalnız Sv50+ baskın günleri; nedeni Kül Öfkesi olabilir, açık/kapalı nedensel koşu yapılmadı). GA alt ucu bant tabanının 0,011 üstünde.
5. **K4a marjı dar**; K1 Sv65 bandı sorusu P8'e açık.
6. **HUD `top_left_player`** oyun portresiyle 85–88 (referanstaki portre sabit çizim).
7. **Görsel notlar (değiştirilmedi):** Zafer/Yenilgi ekranındaki altın kanatlı güneş amblemi duruyor (kaldırılan gümüş kuş+güneş armasından farklı varlık; kaldırılması kullanıcı kararı); Kragmir klan sancağı/hazine portresinde insan figürü; şehir üstünde başarım/seviye bildirimi; ana ekranda "DENEME SÜRÜMÜ" etiketi.
8. LUFS yeniden ölçülmedi; gizli holdout ve bağımsız kabul P8 denetçilerinde.
