# 08 — Fable kabul senaryoları

Ürün SHA (denetlenen): `bd6491aca9c1eabffa1282868ceeeb4df7bd1720`. Bu belge bulgu düzeltildikten sonra **Fable'ın yeni aday SHA üzerinde** koşacağı kabul senaryolarını tanımlar. Bu denetim düzeltme yapmaz, PASS vermez; bu bir P8 değildir.

## Katkı sınırı (zorunlu okuma)

Bu denetimi yürüten oturum daha önce Fable/Batu entegratörü olarak REV04 entegrasyonunu (`team-b/batu-devam` `838032c`) yazdı; `838032c`, `bd6491a`'nın atasıdır. Bu nedenle:

- REV04'ün dokunduğu alanlarda (simge/paket katmanı, yaratık ve kahraman 2B çizimi, VFX, `icons.js`, `sahne.js`, `savas-birim2d.js`, `combat.js` çizim katmanı ve REV04 diff'indeki diğer dosyalar) bu denetimin hükmü **bağımsız PASS sayılmaz**; yalnız gözlem kaydıdır. Bu alanların kabulü REV04'e katkısı olmayan bir denetçiye aittir.
- FTUE dosyaları `ui-kalicilik.js`, `ui-kahraman.js`, `ui-party.js` bu oturumca değiştirilmedi; F01/F02 için hüküm bağımsızdır.
- Aynı oturumun Fable olarak düzeltme yapması hâlinde, kendi düzeltmesinin kabulünü kendisi veremez: aşağıdaki senaryolar katkısız denetçi (P9-R) tarafından yeniden koşulmalıdır.

## Genel kurallar

- Her senaryo yeni aday SHA'da, izole PG + değiştirilmemiş `sunucu.mjs`, gerçek Chromium 880×406 (ek: 667×375, 412×915), iki halk ile koşulur.
- Kanıt türleri ayrı kaydedilir: DOĞAL_CANLI, FİKSTÜR_CANLI, ENJEKSİYON, HTTP/PG, KAYNAK. FİKSTÜR veya ENJEKSİYON ile alınan sonuç doğal oynanış başarısı yerine geçmez.
- `?tut=0`, `tut.skip` API'si, `ACT` doğrudan çağrısı veya PG ile öğretici bitirme FTUE PASS'ı sayılmaz.
- Koşucular `betik/` altında hazırdır; aynı veritabanında paralel koşturulmaz (TRUNCATE).

## Senaryolar

| Kod | Bulgu | Senaryo | Geçme ölçütü | Kanıt türü |
|---|---|---|---|---|
| FK-01 | NEON-CANLI-F01 (P1) | Yeni hesap, 2 halk × 4 sınıf = 8 karakter; öğretici yalnız ekrandaki düğmelerle (kurtarma, yeniden yükleme, `?tut=0` yok) Adım 1→12, Dev Solucan zaferi, Nessa kartı ve öğretici sonuna kadar. Koşucu: `betik/02_ftue_8karakter.py` (kurtarma bayrağı kapalı). | 8/8 karakter Adım 12 + öğretici sonu; Adım 6'da hedef düğme görünür ve tıklanabilir (`elementFromPoint` hedefin kendisi); hiçbir adımda `.tblk` hedefi örtmez; sayfa hatası 0. Yeniden yüklemede aynı adım tekrar tamamlanabilir. | DOĞAL_CANLI |
| FK-02 | NEON-CANLI-F02 (P2) | Aynı koşuda K11 ana ekranında Adım 3, 6, 10, 11 hedefleri. | Her adımda spot ışığı görünür K11 düğmesinin üstünde; `K11_TUT_TARGET_MISSING` olayı 0. | DOĞAL_CANLI |
| FK-03 | NEON-CANLI-F03 (P3) | Adım 7 Bran diyaloğu sayfa 1–3. | Balon diyaloğu kapatmayı önermez ya da diyalogla tutarlı metin gösterir; döngü yok. | DOĞAL_CANLI |
| FK-04 | NEON-CANLI-F04 (P2) | Menü → Takvim, Bildirimler, Başarımlar; Kısayollar → Posta (Sv1 ve Sv45). | Pencere açıldığında `#modal` kapalı; tek kapatma pencereyi kapatır. | DOĞAL_CANLI |
| FK-05 | DEV-F-006 | İkinci cihaz girişi, eski oturum öğretici ormanındayken. Koşucular `03`, `09`. | `#gvlock` ormanın (`#p26orman`) üstünde; ekran ortası ve orman düğmeleri kilitte; eski oturumdan gelen istek PG'yi değiştirmez. | DOĞAL_CANLI + HTTP/PG |
| FK-06 | P8U-002 | Takvim → Etkinlikler → Günlük/Haftalık/Aylık "Git". | Günlük → Görevler **Günlük** sekmesi; TR/EN, iki halk. | DOĞAL_CANLI |
| FK-07 | P8U-005 | 0/6/7/10/tümü alınmış günlük görev durumları. | HUD rozeti = sekme sayacı = alınabilir ödül sayısı (toplu ödül dahil, tek kural). | FİKSTÜR_CANLI |
| FK-08 | P8U-006 | Görev "Git" m02, m03, m14, m38, m60. | m03 Karakter→Nitelik/stat alanı; m38 Pazar **Sat** alt sekmesi; m60 doğru kademe. | FİKSTÜR_CANLI |
| FK-09 | P8U-007 (+CANCEL takma adı) | İki istemci keşif yarışı: eski ekranda "Ödülü Al" ve "Erken Dön". | Sunucu istemcinin gönderdiği keşif kimliğini doğrular; eski kimlikle yeni keşif ödülü/iptali yapılamaz (hata + UI yenilenir). | FİKSTÜR_CANLI + HTTP/PG |
| FK-10 | GPT2-002 | Sohbet gönderimi gecikmeli başarı. | Gönderim sırasında yazılan yeni taslak korunur. | ENJEKSİYON |
| FK-11 | GPT2-003 | Gece yarısı açık Zafer Lütfu penceresi. | Pencere gün değişince yenilenir ya da "Ödülü Al" etkinleşir; tek ek hak. | FİKSTÜR_CANLI |
| FK-12 | GPT2-004 | Destan çözümü gecikirken Vazgeç. | Vazgeç sonrası savaş açılmaz ya da sunucu savaşı başlatmaz; durum tutarlı. | ENJEKSİYON + HTTP/PG |
| FK-13 | GPT2-005 | 61/201 etkin ilan. | Liste ve süzgeçler tüm uygun ilanları kapsar (sayfalama/sunucu süzgeci). | FİKSTÜR_CANLI |
| FK-14 | GPT2-006 | Karaborsa onayı açıkken dönem değişimi. | Onaylanan teklif değil başka teklif alınamaz; dönem değiştiyse ret + yenileme. | FİKSTÜR_CANLI |
| FK-15 | GPT2-007 | Sıralama 29/30/59/60 karşı halk önde. | "Irkım" kapsamı her dönemde kendi halkının satırlarını gösterir; boş liste yalnız gerçekten satır yoksa. | FİKSTÜR_CANLI |
| FK-16 | GPT2-008 | Cumartesi 20:30–20:45 ve sonrası Hisar ekranı. | Sonuçlandırma durumu/metni gösterilir. | FİKSTÜR_CANLI |
| FK-17 | P8U-003, GPT2-001, GPT2-009 | Canlıda üretilemedi; kaynak riski açık. | ±2 sn sınır anı ve `W.data` iç durumu katkısız denetçi tarafından ölçülür; üretilemezse AÇIK kalır, PASS verilmez. | ENJEKSİYON + KAYNAK |
| FK-18 | DEV-F-004 / NEON-CANLI-G01 | HUD ve çekmece. | `onlineOpen` ve Çevrimiçi Liste bağları yok (U-2/K-12/O-4). | DOĞAL_CANLI |
| FK-20 | NEON-CANLI-F05 (P3) | TR arayüzde pazar satışı sonrası satıcı postası. | Eşya adı TR dil katmanından geçer; TR modunda İngilizce taban ad görünmez; EN modunda İngilizce. | FİKSTÜR_CANLI + HTTP/PG |
| FK-21 | NEON-CANLI-F06 (P3) | EN Ansiklopedi → Eşyalar, Karakter oluşturma saç seçenekleri. | Silah türü "Topuz" → Mace; saç modeli "Topuz" → Bun; iki bağlam ayrı. | DOĞAL_CANLI |
| FK-22 | NEON-CANLI-F07 (P3) | Ansiklopedi → Canavarlar boss türleri TR/EN. | Karadun = Dünya Baskını, Lav Yürek = Kristal Nöbeti, Dev Solucan = öğretici, Tepegöz = Klan avı. | DOĞAL_CANLI |
| FK-19 | 06/07 kapsamı | Yeni adayda `06` yasal HTTP rotası (Sv1→65) ve 07 üst kapsam yeniden koşulur. | Sv65'e `dev.*` ve PG yazımı olmadan ulaşılır; 07 alt senaryoları bu denetimdeki sonuçlarla tutarlı. Doğal tarayıcı oynanışıyla Sv65 bu denetimde ölçülmedi; P8'de ayrı ölçülür. | HTTP/PG |

## Kabul dışı

- P8U-001 yönetişim/gerçek parite şartı ve P8U-004 katkı şerhleri bu senaryolarla kapanmaz; ayrı yönetişim kaydıdır.
- Grafik/estetik/SSIM, mekanik denge, ekonomi ve gizli holdout bu belgenin dışındadır.
- Gerçek ödeme ve kamu yayını yapılmaz; promosyon kodunun başarı yolu yalnız yetkili izole test koduyla sınanabilir (şu an BLOCKED).
