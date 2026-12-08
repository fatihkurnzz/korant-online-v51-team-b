# P7/P8/P9-D kanıt güvenilirliği — kaynak ön incelemesi (08.12.2026)

Kapsam: salt okunur inceleme, yeni test kampanyası/holdout/ürün değişikliği yok. Ürün SHA 40a059d4367711a120ff1e65d1b50568ce6f8de9; Opus SHA 1ce335953a18a866d6a0c9e3b6e2cb760217316f (tamamlanmış son teslim değil). Aşağıdakiler kaynak düzeyinde tespitler; gerçek ürün ortamında yeniden üretilmiş kusur hükmü veya bağımsız kabul değildir. Eski ölçüm kanıtları silinmez.

## 1. Regresyon: eski duman çıktısı ve gerçek süreç sonucu

Kaynak: test/calistir.sh blob 4fafa1e406f0c59dcf85ab98a3749c1153b085f4. Başlangıçta ozet.txt ve atlanan.txt sıfırlanıyor, ancak duman_sancak.json/duman_ocak.json temizlenmiyor. Tarayıcı bölümünde duman.js çalıştırılıyor; bir sonraki komut doğrudan eski/yeni JSON içindeki err, savas.sonuc, adim.hub üzerinden hüküm veriyor. duman.js'nin RC değeri hükme bağlanmamış. Önceki başarılı JSON kalır ve yeni süreç yazmadan başarısız olursa yanlış GECTI olasılığı vardır. Ayrıca dışarıdan hazır HTTP sunucu için yalnız index.html eşitliği kontrolü tüm yayın ağacının doğru aday olduğunu tek başına ispatlamaz.

Önerilen hedefli çözüm (tek entegratör Neon; mevcut zorunlu regresyon kapsamında, yeni faz değil): her duman koşusunun benzersiz/taze çıktı yolu veya eski JSON'un önceden kaldırılması; süreç RC=0 ve taze, geçerli JSON birlikte; başarısız/eksik/bozuk çıktıda KALDI. Nihai koşuda gerçek yayın kümesini izole sunucu ve port üzerinden sun; komut, aday, log ve yayın manifestini bağla. Negatif: eski başarılı JSON + yeni RC!=0; RC0 ama çıktı yok/bozuk; gerçek yeni başarılı çıktı. Mevcut 56/56 tarihsel rapor bu olasılık nedeniyle otomatik geçersiz ilan edilmez; gerçek yeni aday kanıtı gerekir. Testleri koşmadım.

## 2. Holdout: hazır olma ile resmî geçerliliğin ayrımı

Kaynak: tools/kabul/holdout_on_kontrol.py blob b54d38c0a041e5ceef4c901317f611d320328ed7; test blob 7680414ab3d3e5ceb4da81bd6797ff466ba75b0d.

- Satır 99–114: denetle_git, git status dönüş kodunu okumadan stdout boşluğunu temiz ağaç olarak kullanabilir. Komut hatası UNKNOWN/FAIL olmalı; gerçek temizliği ispatlamaz.
- Satır 350–359: taahhüt dosyasının ham hash'i beklenen hash'le karşılaştırılıyor; tohum girdisinin aynı taahhütlü baytlarla bağı bu fonksiyonda kurulmuyor. Muhafızın özgün serileştirme, kapsam ve bayt bağı teyidi gereklidir. TAAHHUT kendiliğinden değiştirilemez; hash'i eşleşen ilgisiz dosya ile bağımsız kabul verilmez.
- Satır 413–434 ve 508: kalan listesi yalnız KALDI olanları kapsıyor. BILINMIYOR olduğunda kosuya_hazir true, komutlar üretilmiş ve RC0 olabilir. holdout_sayilir ayrı olarak tüm kontroller GECTI koşuluna bağlı. Mevcut test satır 53–58 bu taahhütsüz davranışı bilinçli olarak bekliyor. Bu tarihsel teşhis davranışını tek başına resmi PASS sayma; açık deneme ile resmî muhafız koşusu ayrı. P9-D resmî yürütücüsü her BILINMIYOR veya KALDI durumunda fail-closed, ayrı aday/taahhüt/kapsam doğrulaması, holdout_sayilir true ve gerçek tüm kabul kapıları olmadan ilerlememeli. Yalnız RC0 yetersiz.
- Satır 148–168: yeni REV04 araçları için yalnız dosya varlığı ve gerçek hash kaydı var; nihai muhafız pin karşılaştırması daha sonra yapılmalı.
- Satır 363–390, 394–426, 478–508: gizleme opsiyonel; resmî muhafız ortamında çıktıların gizli girdiyi göstermemesi ve süreç argümanları/logları/komutların geliştiriciye ulaşmaması zorunlu. Gizli girdi ya da yeni seed üretmedim.
- Satır 387–389: H1 araçları manifestte developer calibration only yazıyor, gerçek holdout kipi ve tam ekipman/eşit bütçe girdileri ayrı. Sadece ön kontrol komut şablonu resmî H1/P9-D koşusu değildir. Mevcut N64 kararı ve bağımsız doğrulama sözleşmesi nihai araçlara bağlanmalı.
- Satır 345: geçmiş açık tohum kaydı eksik olabilir notu engellemiyor. Muhafız NT40 seçim/ölçüm/katman domain ve tüm gerçek kullanılmış açık tohum kayıtlarını tamamlanmış Opus teslimi üzerinden kontrol etmeli; eksik kayıt resmi kabul için BLOCKED.

Bunların bir kısmı araç tasarımının açıkça bıraktığı muhafız sorumluluğudur, bir kısmı olası fail-open riskidir; tek başına geçmiş Opus teknik sonuçlarının yanlış olduğunu göstermez. Son teslim SHA ve nihai kabul aracı geldiğinde kesin kaynak üzerinden hedefli pozitif/negatif testler gerekir. Yeni araç yazıp Opus'un aktif alanıyla çakışma oluşturmadım. P9-D şu an BLOCKED; gizli taahhüt kapsamı ve muhafız/ortam henüz doğrulanmadı.

## 3. Teslim ve sıra

P8_KAPSAM_ENVANTERI_HAZIRLIK.md (ef871cb) 108/108 tekil ekran ve 8 ekran dışı kapsam başlığı içerir. Yeni kapsam/denetçi eklenmedi. B2 R29 FAIL açıkken diğer yetkili geliştirici hazırlıkları sürdürülebilir; şerhli geliştirici teslimi temiz P8 hazır aday değildir. Rutin yeni prompt gerekmez; bu ön inceleme bir sonraki kaynak entegrasyonunda kullanılır. Gerçek bağımsız denetim yalnız temiz P7 sonrasında başlar.