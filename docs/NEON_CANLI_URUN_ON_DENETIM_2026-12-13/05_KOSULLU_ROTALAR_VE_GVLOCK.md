# 05 — Koşullu rotalar, sınır durumları ve #gvlock (DEV-F-006)

Ürün SHA: `bd6491a`. Koşucu: `betik/03_kosullu_rotalar_ve_gvlock.py`. Ham kanıt: `kanit/03_kosullu/kosullu_ve_gvlock.json` ve ekran görüntüleri. Koşucu hatalı ilk ve üçüncü koşular `kanit/03_kosullu_ilk_kosu_kosucu_hatali/` ve `kanit/03_kosullu_ucuncu_kosu_kosucu_hatali/` altında saklıdır; sonuç olarak kullanılmaz. Son koşuda `kosucu_hatalari` boştur.

Koşucu düzeltmeleri: geç açılan bilgi modalının kapatılması; `closeWin` seçicisinin pencere başlığındaki düğmeye daraltılması; modal hayalet-tıklama koruması için 800 ms bekleme; yarım kalan bölümün oturumlarının kapatılması; oturum devralmada kilidin tıklamasız anında geldiğinin kaydı; PvP için Savaş → Meydan kartı yolu ve izole sunucu saatinin 13:05 TRT'ye kaydırılması.

## Sonuçlar

| Kontrol | Sonuç | Etiket |
|---|---|---|
| 7. kayıt denemesi | 6×200, 7.'de 429 `rate` | HTTP |
| `/api/pay/create` | 403 `pay-off` "Bu sürümde satın alma yok…" | HTTP |
| Bozuk localStorage | Giriş ekranına toparlanıyor, sayfa hatası 0 | Doğal tarayıcı (bozulma enjekte) |
| Yanlış şifre | "Kullanıcı adı ya da şifre yanlış." | Doğal tarayıcı |
| Aynı karakter adı | "Bu ad alınmış." | Doğal tarayıcı |
| Sv1 Klan | Pencere açılıyor, "Seviye 20 olunca açılır." | Doğal tarayıcı |
| Sv1 Posta | Hoş geldin postası (1 ek) | Doğal tarayıcı |
| Sv1 Posta yolu | Kısayollar → Posta: pencere açılıyor, **Kısayollar modalı üstte kalıyor** → NEON-CANLI-F04 | Doğal tarayıcı |
| Sv1 Çanta | Boş, 0/120 | Doğal tarayıcı |
| Sv1 Destek | Kısayollar'da yok; Menü'den açılıyor, "Henüz bir talebin yok" | Doğal tarayıcı |
| G-R067_01 dolu çanta 120/120 | Alt bilgi "120 / 120", uyarı sınıfı, Kapı uyarısı var | FIKSTUR_CANLI |
| G-R050_01 klansız lobi | Açıklama + "Klan kur (5.000 akçe)" | Doğal tarayıcı |
| G-R053_01 klan sancak sekmesi | Klan penceresi sekmelerinde yok; yalnız doğrudan sekme argümanıyla açılıyor | Doğal tarayıcı + kaynak |
| B01-sweep | Seri Savaş: 5 savaş · 5 zafer, ödül dökümü | FIKSTUR_CANLI |
| G-R043_02 repLog | Zafer modalında "Savaş dökümü" açılıyor, ayrıntılı döküm | Doğal tarayıcı |
| G-PVP-CANLI | Saat 13:05 TRT'de pencere açık; Sv25 hesapta Canlı Meydan **Sv30 kilidi** nedeniyle "Eşleş" pasif. Ürün metni: "Bu sürümde rakibi yapay zekâ oynar"; `live.find` tek oyunculu yapay zekâ rakibi seçiyor. İki gerçek istemcinin eşleştiği PvP üründe yok → BLOCKED (ürün kapsamında değil). Sv30 eşleşme `07` koşusunda ayrıca bakılır. | FIKSTUR_CANLI_SAAT_KAYDIRMALI |
| Geçici yasak | "Hesabın geçici olarak kapatıldı", geri sayım, "Şimdi denetle" | FIKSTUR_CANLI |
| Kalıcı yasak | "Hesabın kalıcı olarak kapatıldı", neden/bitiş metni | FIKSTUR_CANLI |
| G-K02-MUT sohbet susturma | Sohbet penceresinde "Sohbetin kapalı… Bitiş … Kalan" görünüyor; giriş kutusu etkin kalıyor (gönderim sunucuda reddediliyor). Gözlem, ayrı kusur sayılmadı. | FIKSTUR_CANLI |

## #gvlock (oturum devralma)

| Durum | Gözlem |
|---|---|
| Ana ekran | İkinci cihaz girince eski oturumda kilit **tıklama beklemeden** geliyor ("Hesabın başka bir cihazda açıldı"); z-index 25; ekran ortası kilitte; "Buradan devam et" geri alıyor. 409 bu yolda gözlenmedi (kilit istek gerektirmeden geliyor). |
| Açık pencere/modal | Kilit anında geliyor; ekran ortası kilitte (modal kapanıyor). |
| **Öğretici ormanı (DEV-F-006)** | Kilit z 25, `#p26orman` z 45. Ekran ortası ve orman düğmeleri **ormanın üstünde**; kilit ormanın altında kalıyor. Bu koşuda "Atla" tıklaması onay kutusunu açmadı (`underlying_p26orman_clickable_while_locked: false`); ilk koşuda açmıştı (`true`). Görsel/katman kusuru her iki koşuda yeniden üretildi. Ekran: `kanit/03_kosullu/dev_f006_gvlock_under_p26orman.jpg`. Sunucu tarafı (kilitli eski oturumun isteği) `09` koşusunda ayrıca ölçülür. |
