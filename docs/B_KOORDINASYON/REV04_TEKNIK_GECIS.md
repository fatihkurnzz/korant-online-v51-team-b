# REV04 — Teknik geçiş ve koordinasyon kaydı (08.12.2026)

Bu kayıt yeni bir görev/faz/ara onay kapısı değildir. [Onaylı özgün REV04](KORANT_ONLINE_V51_NIHAI_PLAN_VE_KABUL_REV04_SON.md) ve [yürürlük kararı](B2_KARAR_REV04_KABUL.md) esastır. Özgün belge 33.812 bayt; SHA256 c039f6a15a3127a8a76ce06a5b7d94e90abcac3c7b708504e582462c95b84bf4; Git blob fbe29caf3d4590739123653255a9884ac38a2ef5 (yerel ve uzak eşit). Kaynak belge içindeki "onay bekliyor/yazılmadı" ifadeleri tarihsel, yürürlük kaydı güncel.

## 1. Sahiplik ve mevcut kanıt

- Kullanıcı Neon'a REV04 geçiş talimatını gönderdiğini doğruladı. Neon V4'te 272.832 gerçek savaş bildirdi; ham dosyaları koordinatör henüz almadı. 15/15 manifest, 28 sentetik + 8008 JS doğrulama ve eski tohum kayıtları beyanı korunur. NT10/0-ihlal eski koşulara devam edilmez. Boran L37 yarım deney yaması ve çift alan otomatik ürüne alınmaz; eski ham kanıt saklanır. Neon: NT40 katman-ayrı tek deterministik min-regret, KS1, ham hassasiyet/küme SE, R28 ilk hamle, hedefli gerçek kusurlar; en fazla iki hedefli ve iki tam geliştirici koşusu sınırı. İzole destek, kendi katkısına bağımsız kabul yok. Gönderim var, yeni teslim veya PASS henüz yok.
- Ayrı GPT teknik desteği Köz/H1/ekonomi kapsamında sürer; S1 yeni boss geliştirmesi iptal. Aynı kod işi iki geliştiriciye verilmez. Bu kayıt ayrı teknik sohbete mesajın fiilen gönderildiği iddiası değildir.
- Batu son doğrulanan kaynak/devir dalı 30b462ad5be6f6cdcb03c07b0a1c8bb75cf1874a; mevcut görev grafik, açık iş kaydı, özel şerhli B6-Ara Yapıt. Yeni mekanik görev yok. Main/A/Opus korunur; Batu tek ürün entegratörü. Özel canlı Yapıt erişimi henüz teyit edilmemiştir.

## 2. Köz/H1/ekonomi — mevcut sayıların yeniden sınıflandırılması

Dayanak: Batu sabit SHA 30b462a, docs/B_KOORDINASYON/kanit_fable/b6/B2_DURUM_MATRISI.md ve D1_S1_SONUC_2.md; bunlar önceki geliştirici taraması, bağımsız kabul değil. Yeni simülasyon yapılmadı.

| Ölçüm | Mevcut kanıt | REV04 sınırı | Sayısal değerlendirme |
|---|---|---|---|
| Sv30 +7/+5 | 1,1616; GA [1,1529;1,1705] | [1,15;1,30] | İçeride |
| Sv50 +7/+5 | 1,1687; GA [1,1594;1,1787] | [1,15;1,30] | İçeride |
| Sv65 +7/+5 | 1,1007; GA [1,0921;1,1089] | [1,08;1,30] | İçeride |
| K2 en kötü alt grup | 1,496 | ≤1,53 | İçeride |
| H1 açık prova | 0,3004; GA [0,2976;0,3032] | [0,285;0,315] | İçeride |
| XP | 39,28/36,79/31,63/27,61 | 40/36/32/28 ±1 | İçeride |

Bunlar nihai PASS değildir. Önceki FAIL sonuçları değiştirilmez. S1 C1/C2 üretime alınmaz; C2'nin alt oranı yeni banda sığsa bile başarısız deney yeniden aday yapılmaz. Yeni Sv65 ürün ölçütü nedeniyle S1 geliştirmesi kapatıldı, D-1 geçerli birleşik K1/K2 kanıtıyla kapanır. Mevcut H1/XP eğrisi, Köz formülü, boss, ödül, 7 kaynak, bütçe, artı/Muska ve güvenlik kuralları değişmez. Defter 6/12 profil, 4/16 rota tarihsel kısmi kanıt; tamamlanmamış 6 profil/12 rota ve etkilenen kanıtlar gerçek birleşik adayda tamamlanır. Mevcut S1/H1 teknik teslim ve testlerini yeniden üretme.

## 3. Ayrı Köz teknik desteği için kaynak düzeyi uygulama

Sabit Batu SHA 30b462a üzerinden incelendi:
- test/pve/b2_koz_ozet.py:72, blob 819b7f43555392fe478a844116f1e17c8494508b — gear() her seviyede status(ci,1.15,1.30) sabit. KS1 economy.gear_ratio_ci95_inclusive ile seviye bazlı tek tanım; tarihsel tanım açıkça ayrı sürümde kalır.
- test/pve/b2_h1_gates.py:156–173,176–196, blob 484f7259249009eb350ec1f6b2fc830238dabd40 — equipment() K1 bütün GA için seviyeye özel bant, exact_role_budget() genel ≤1,50 ve altı seviye/katman ≤1,53. Merkezi KS1 tanımını oku; eşik dosyası yok/bozuksa fail-closed, eski sabite sessiz geri dönüş yok. Eski Köz diagnostik 'belirsiz' statüsü ürün kabulü değildir. Geçerli tam GA bandı dışında FAIL; sıfır payda/eksik/bozuk kanıt PASS olmaz. H1, N8 grid, bütçe, XP ve diğer değişmezleri değiştirme.
- test/pve/b2_h1_dogrulayici_test.py:222–268, blob 582c07db80f68f4f936ac0319cf152f8e82eea87 — mevcut testleri koru; Sv65 alt 1,08 dahil ve 1,08 altı, Sv30/50 1,15 altı, üst 1,30, tam GA sınırı, genel 1,50/alt 1,53 farkı, eksik/yan seviye, NaN/sonsuz/sıfır payda ve eksik/bozuk tanım negatifleri. Gerçek dosya çağıranları (Köz özet, kabul, H1/defter, h1_dogrula) tara; aynı değerleri iki ayrı sabit halinde bırakma. N32, yeni çapraz-mod test veya boss deneyini otomatik açma. Mevcut araç testlerini çalıştır; tam birleşik motor koşusu doğru aday bekler.
- Bu kaynak haritası S1 teknik GPT'nin mevcut yetkili çalışmasına yön verir; genel koordinasyon aynı kaynakları paralel değiştirmez.

## 4. Holdout ve etkin girdi — tamamlanacak zorunlu uyum

Sabit Batu SHA 30b462a:
- tools/kabul/holdout_on_kontrol.py blob c057fe8ccb2fcba3142f058fe208e82d2ae7b9b7: 38–51 donmuş eski SHA'lar ve NT10; 104–177 belge tablosu/AST sabitleri; 181+ seçim/ölçüm seed aralıkları. Mevcut taahhüt ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75 korunur. Yeni seçicinin gerçek koşucu SHA'ları ve seed aralıkları teslim edilmeden donmuş pin uydurulmaz; eski ön kontrol geçerli REV04 aracı sayılmaz. Yeni sürümde NT40, 54 seviyede gerçek seçim/ölçüm/katman akışı, kaynak ve iki JSON tanımı eşleşmesi, kayıtlı açık seed çakışmaları (Neon V4 kullanılmış tohumlar dahil), eksik/tekrar/yan seed, aday SHA temizliği denetlenir. Katmanlar aynı seed kümelerini eşlenmiş olarak paylaşacaksa bu açıkça tanımlanır ve gerçek bağımlılık korunur; ayrık domain ise çakışma denetlenir. Muhafız taahhüt kapsamını ve gerekiyorsa yeni sürümü gizli sonuç görülmeden sağlar; geliştiriciye gizli seed yok. Yeni tanım/araç/manifest eksikse REV04 P9-D BLOCKED. Eski dondurulmuş doğrulayıcıyı/taahhüdü silme.
- tools/kabul/b2_girdi_esitligi.py blob 5b288e00f9ecff7c7b6c1a088eaebb107968ac06: DOSYALAR 18–26 yeni KS1/R29 v2 ve Neon'un eklediği yardımcılar yok; kume() 33–42 eksik sabit dosyada null kaydı, eksik dizinde sessiz boş tarama; denetle() 55–61 iki tarafta aynı null/eksik değeri eşit sayabiliyor. Yeni sözleşmede zorunlu girdilerin tam varlığı (null ve eksik dizin/manifest reddi), yeni ölçüt+seçici+test+Köz doğrulayıcılarının gerçek dosya kapsamı, şema sürümü ve hash eşitliği; eski manifest tarihsel korunur. Aynı eksik kaynak her iki tarafta da varsa PASS olmaz. Bu araç için ayrı teknik yama gerekli; yeni koşucu bağımlılıkları final teslimde eklenir.
- Yeni tohum/ölçüt hash geçişi P9-D öncesi yapılır. B2 ürün kaynağı dondurulmadan ve etkin girdi eşitliği ispatlanmadan eski kanıt yeni PASS olmaz. B3/B4/B5/B6 güvenlik ve bağımsızlık aynı.

## 5. Kapanış durumu

Yönetim ve tanım yürürlükte. Neon yeni teknik teslimi bekleniyor; S1 teknik GPT güncel talimatı henüz gönderim teyidi yok. Holdout pin/seed geçişi gerçek teslim/muhafız kapsamı bekler. Aktif Batu dalına yazılmadı. Yeni savaş koşusu ve nihai PASS yok. Teknik REV04 geçişi tamamlanmış değildir.

## 6. Etkin girdi koruma yaması — kaynak teslimi

- Yama: [rev04_destek/b2_girdi_esitligi_rev04.patch](rev04_destek/b2_girdi_esitligi_rev04.patch), 4.633 bayt. SHA-256 4fe293a4ce92b5473529e6e4ca10599d1e099f5d2bc1e1b547bcf8df069f9759; Git blob 262739b37ee601c026b842751b1893d2b1637eee (yerel/uzak eşit).
- Taban özgün Git blob 5b288e00f9ecff7c7b6c1a088eaebb107968ac06; yama sonucu 9efea3d2f1189121621647b80c786bdeec70ba39. Yerel birebir kaynak kopyasında git apply --check, git apply ve sonuç karşılaştırması başarılı.
- Sentetik 15/15: eksiksiz manifest üretimi/eşitlik; eksik zorunlu dosya; değişen kaynak; boş/eksik dizin; eski şema; null hash; eksik/fazla anahtar; yanlış sayaç; geçersiz hash; tekrar anahtar; bozuk JSON; simgesel bağlantı dosyası. Yeni 2 JSON, doğrulayıcı testleri, doğrulayıcının kendisi ve üç zorunlu fikstür açık listede. Şema v2; eski v1 tarihsel kalır. Eksik aynı girdi iki tarafta da bulunmasa bile geçmez.
- Yama henüz canlı araçta veya Batu dalında uygulanmadı; sentetik test gerçek birleşik aday kabulü değildir. Neon'un yeni yardımcı kaynakları, gerçek tüm bağımlılık listesi ve holdout yeni pin/seed sözleşmesi teslimden sonra eklenir; eski pin ve gizli taahhüt korunur. Bu kaynak teslimi tek entegratörün birleştirme işine yöneliktir, yeni bağımsız geliştirme görevi değildir.

## 7. Yeniden üretilebilirlik kaydı

- Etkin girdi yamasının 15 senaryolu test kaynağı: [test_b2_girdi_esitligi_rev04.py](rev04_destek/test_b2_girdi_esitligi_rev04.py); Git blob cc4a43bca7c457420e830920edc9ae230bcde2ff. Yerel test 15/15, GitHub blob eşit. İzole ağaçta yama uygulandıktan sonra `python3 docs/B_KOORDINASYON/rev04_destek/test_b2_girdi_esitligi_rev04.py tools/kabul/b2_girdi_esitligi.py` ile çalıştırılır. Gerçek ürün koşusu değildir.
- Merkezi KS1 ve R29 v2 JSON tanımlarında 17/17 yapı ve karar tutarlılığı kontrolü geçti: kapsam, sayım, mutlak bant, yoğunluk, rol sınırları, örneklem, seçici, H1/Köz/XP, fren değişmezleri ve tekrar yasağı. Bu kontrol gerçek çalışan KS1 doğrulayıcı veya savaş sonucu değildir. Yeni teknik teslim, tam bağımlılık taraması ve muhafızın dondurması beklenir.
- Ayrı Köz/S1/H1 GPT'ye güncel talimat aktarımı henüz teyitli değil. Eski S1 deneyine devam edilmez; §3 aynı görev içindeki REV04 uyarlamasıdır.
