# 10 — Açık ve BLOCKED kalanlar

Ürün SHA `bd6491a`. Bu listedeki hiçbir madde yapılmış sayılmaz.

## BLOCKED (bu denetimde yapılamaz; gerekçe kural ya da ürün kapsamı)

| Madde | Neden |
|---|---|
| B01-payCard / gerçek ödeme | Gerçek ödeme yasak; üründe `/api/pay/create` 403 `pay-off`. |
| Promosyon kodu başarı, tekrar, ikinci karakter | Yetkili izole test kodu yok; gerçek kod çözülmez/kullanılmaz. Yalnız red yolu ölçüldü. |
| G-PVP-CANLI (iki gerçek istemcili PvP) | Üründe yok; Canlı Meydan rakibi yapay zekâ (`live.find`). |
| Gizli holdout, kamu yayını | Kural gereği yapılmaz. |
| Grafik/estetik/SSIM, denge/ekonomi resmî koşusu | Bu denetimin dışında (kullanıcı talimatı). |
| REV04'e dokunan alanlarda bağımsız hüküm | Katkı sınırı (`08_FABLE_KABUL_SENARYOLARI.md`); yalnız gözlem. |

## AÇIK (ölçülmedi ya da kısmen ölçüldü)

| Madde | Durum |
|---|---|
| P8U-003 | ±2 sn sınır anı ölçülmedi; ±30 dk'da üretilemedi. |
| P8U-006 m60 | Kademe hedefi ayırt edilemedi. |
| GPT2-001, GPT2-009 | Canlı DOM'da üretilemedi; kaynak yarış riski ve `W.data` iç durumu ölçülmedi. |
| GPT2-002 | K11 ana ekran alt şerit girişi gizli; yalnız tam sohbet yolu ölçüldü. |
| GPT2-007 | Klan kapsamları canlı ölçülmedi. |
| Opus 14: `coop.act/done/join/leave`, `nobet.claim` | Canlı ölçülmedi (çok istemcili nöbet oturumu); yalnız Opus4 kurtarılmış günlüğü + katkı şerhi. |
| 213 işlemin 166'sı | GPT arşivi kanıtı korundu; bu denetimde canlı yeniden koşulmadı. |
| B01-rGrant, B01-rVote tarayıcı formları | HTTP/PG doğrulandı; tarayıcı UI ölçülmedi. |
| `title.set` başarı yolu | Fikstürde kazanılmış unvan yoktu. |
| G-R067_01 zayıf ağ bildirimi | Çanta dolu ölçüldü; ağ kartı ölçülmedi. |
| G-HISAR-SAVAS | Pencere/zaman ekranları ölçüldü; çok klanlı gerçek kuşatma savaşı ölçülmedi. |
| AIS-PVE boss ayrıntı kartları | Liste ölçüldü; ayrıntı kartı açılmadı. |
| Ücretli ikinci uzmanlık değişimi | Ölçülmedi. |
| EN metin eksiksizliği | Yalnız örneklendi (posta, Ansiklopedi, Rehber); tam döküm yok. |
| Doğal tarayıcı oynanışıyla Sv25+/Sv65 | 06 yasal HTTP rotasıdır; tarayıcı oynanışı yalnız FTUE ve fikstürlü ekranlarda. |
| Doğal FTUE sonu (Adım 7–12) | F01 nedeniyle doğal yoldan ulaşılamıyor; yalnız kurtarmalı gözlendi. |
| Bildirimler/Başarımlar menü modalı (F04) | Yalnız kaynak çıkarımı. |
| F07 Dev Solucan / Lav Yürek etiketi | Yalnız kaynak çıkarımı (Karadun canlı). |

## Yönetişim (bu denetimle kapanmaz)

- P8U-001 gerçek parite/yönetişim şartı; 769 dosyalık tüm ağaç envanteri resmî 511 yayın filtresi değildir.
- P8U-004 Opus4 katkı şerhleri.
- Favicon 404=2 ve intro `ERR_ABORTED` kaydı (Gate 1) korunur; "sıfır ağ hatası" iddiası yoktur.
