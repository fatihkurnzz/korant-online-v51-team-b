# Tur 4 ortak katman özeti (oyun-son/css/b3-fable.css — entegratörün; grup ajanları YAZMAZ)
1. Pencere/kutu arkası: karartma ve gece tonu yerine halkın başkent sahnesi (sahneler/baskent_elentha.webp / baskent_kragmir.webp) + %14–36 halk tonlu perde. Hariç: iç mekân pencereleri (.icm-var), #p28bina üstü kutular, savaş içi, pencere üstü kutular. Menü çekmecesi artık siyah değil. Pencere kenar payları DEĞİŞMEDİ: tam ekran pencerelerde (Meydan, Kapı, Pazar, İksir, VS, Taş Yemini) sahne yalnız ince kenar olarak görünür → içerik sığıyorsa kendi ekranında kenar payı açmak GRUBUN işi.
2. Başlık plakası: yazı alanı 3 px aşağı, yanlardan içeri (76 px), yazı 17 px; .full:not(.derli) için küçük ölçek.
3. Tepe halk arması: #win:not(.icm-var) h2::after ile --amb-sancak/--amb-ocak madalyonu (30 px / 24 px). Kutulara (#modal) ve iç mekân pencerelerine uygulanmaz. Kendi dosyanda #win başlığına ayrıca arma EKLEME.
4. Kragmir: #win section.page iç dolgusu lacivert yerine kızıl-demir. İkincil gri düğmeler ve nadirlik renkleri DEĞİŞMEDİ (ikincil düğmenin Kragmir tonu grubun işi).
5. Kaydırma ipucu: taşan kaplarda alt kenarda 30 px soluk geçiş (#page, #pzlist, .board.faces, .kb-grid, .g2-iksir, #chlist, .kx-grid, .ivg, .rh-page, #modal .box.pq-box); sona inince kalkar. Klan hariç (kendi ipucu var).
6. Küçük yazılar: ortakta yapılmadı. Ekrana özgü <11 px yazılar grubun işi: .wctx 9,6–10,5 px (b3-g4.css:250,252,498: Rehber, Başarımlar, Takvim), Çanta .sub button 9,5 px ve .ivacts .btn.sm 10 px (G1), Örs .ors-pair .btn 10,5 px.
Artık etkisiz/çakışan grup kuralları (sahibi temizlesin): b3-g5.css:172 (Takvim perdesi), b3-g4.css:503 (Bildirimler/Duyurular sabit alt maske — ortak animasyonlu maskeyle çakışıyor).
Kanıt: /tmp/claude-0/s/353143847047/scratchpad/b3/ortak4/{cift,once,sonra}/
