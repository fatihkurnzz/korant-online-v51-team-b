# REV04 — Teknik geçiş ve koordinasyon kaydı (08.12.2026)

Bu kayıt yeni bir görev/faz/ara onay kapısı değildir. [Onaylı özgün REV04](KORANT_ONLINE_V51_NIHAI_PLAN_VE_KABUL_REV04_SON.md) ve [yürürlük kararı](B2_KARAR_REV04_KABUL.md) esastır. Özgün belge 33.812 bayt; SHA256 c039f6a15a3127a8a76ce06a5b7d94e90abcac3c7b708504e582462c95b84bf4; Git blob fbe29caf3d4590739123653255a9884ac38a2ef5 (yerel ve uzak eşit). Kaynak belge içindeki "onay bekliyor/yazılmadı" ifadeleri tarihsel, yürürlük kaydı güncel.

## 1. Sahiplik ve mevcut kanıt

- Kullanıcı Neon'a REV04 geçiş talimatını gönderdiğini doğruladı. Neon V4'te 272.832 gerçek savaş bildirdi; ham dosyaları koordinatör henüz almadı. 15/15 manifest, 28 sentetik + 8008 JS doğrulama ve eski tohum kayıtları beyanı korunur. NT10/0-ihlal eski koşulara devam edilmez. Boran L37 yarım deney yaması ve çift alan otomatik ürüne alınmaz; eski ham kanıt saklanır. Neon: NT40 katman-ayrı tek deterministik min-regret, KS1, ham hassasiyet/küme SE, R28 ilk hamle, hedefli gerçek kusurlar; en fazla iki hedefli ve iki tam geliştirici koşusu sınırı. İzole destek, kendi katkısına bağımsız kabul yok. Gönderim var, yeni teslim veya PASS henüz yok.
- Kullanıcı sorumluluğu düzeltti: Köz/S1/H1/ekonomi teknik desteğini bu genel koordinasyonu yürüten GPT bizzat yapar; başka GPT'ye yeni görev yok. S1 yeni boss geliştirmesi iptal. Bu GPT kendi teknik katkısına bağımsız kabul veremez. Yeni teknik kaynak teslimi §10'da.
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
- Bu kaynak haritasını genel koordinasyonu yürüten GPT izole Köz teknik görevi kapsamında uyguladı; Neon ve Batu kaynaklarına müdahale edilmedi.

## 4. Holdout ve etkin girdi — tamamlanacak zorunlu uyum

Sabit Batu SHA 30b462a:
- tools/kabul/holdout_on_kontrol.py blob c057fe8ccb2fcba3142f058fe208e82d2ae7b9b7: 38–51 donmuş eski SHA'lar ve NT10; 104–177 belge tablosu/AST sabitleri; 181+ seçim/ölçüm seed aralıkları. Mevcut taahhüt ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75 korunur. Yeni seçicinin gerçek koşucu SHA'ları ve seed aralıkları teslim edilmeden donmuş pin uydurulmaz; eski ön kontrol geçerli REV04 aracı sayılmaz. Yeni sürümde NT40, 54 seviyede gerçek seçim/ölçüm/katman akışı, kaynak ve iki JSON tanımı eşleşmesi, kayıtlı açık seed çakışmaları (Neon V4 kullanılmış tohumlar dahil), eksik/tekrar/yan seed, aday SHA temizliği denetlenir. Katmanlar aynı seed kümelerini eşlenmiş olarak paylaşacaksa bu açıkça tanımlanır ve gerçek bağımlılık korunur; ayrık domain ise çakışma denetlenir. Muhafız taahhüt kapsamını ve gerekiyorsa yeni sürümü gizli sonuç görülmeden sağlar; geliştiriciye gizli seed yok. Yeni tanım/araç/manifest eksikse REV04 P9-D BLOCKED. Eski dondurulmuş doğrulayıcıyı/taahhüdü silme.
- tools/kabul/b2_girdi_esitligi.py blob 5b288e00f9ecff7c7b6c1a088eaebb107968ac06: DOSYALAR 18–26 yeni KS1/R29 v2 ve Neon'un eklediği yardımcılar yok; kume() 33–42 eksik sabit dosyada null kaydı, eksik dizinde sessiz boş tarama; denetle() 55–61 iki tarafta aynı null/eksik değeri eşit sayabiliyor. Yeni sözleşmede zorunlu girdilerin tam varlığı (null ve eksik dizin/manifest reddi), yeni ölçüt+seçici+test+Köz doğrulayıcılarının gerçek dosya kapsamı, şema sürümü ve hash eşitliği; eski manifest tarihsel korunur. Aynı eksik kaynak her iki tarafta da varsa PASS olmaz. Bu araç için ayrı teknik yama gerekli; yeni koşucu bağımlılıkları final teslimde eklenir.
- Yeni tohum/ölçüt hash geçişi P9-D öncesi yapılır. B2 ürün kaynağı dondurulmadan ve etkin girdi eşitliği ispatlanmadan eski kanıt yeni PASS olmaz. B3/B4/B5/B6 güvenlik ve bağımsızlık aynı.

## 5. Kapanış durumu

Yönetim ve tanım yürürlükte. Neon yeni teknik teslimi bekleniyor; Köz/H1 teknik sorumluluğu genel GPT'de; izole teslim §10'da. Holdout pin/seed geçişi gerçek teslim/muhafız kapsamı bekler. Aktif Batu dalına yazılmadı. Yeni savaş koşusu ve nihai PASS yok. Teknik REV04 geçişi tamamlanmış değildir.

## 6. Etkin girdi koruma yaması — kaynak teslimi

- Yama: [rev04_destek/b2_girdi_esitligi_rev04.patch](rev04_destek/b2_girdi_esitligi_rev04.patch), 4.633 bayt. SHA-256 4fe293a4ce92b5473529e6e4ca10599d1e099f5d2bc1e1b547bcf8df069f9759; Git blob 262739b37ee601c026b842751b1893d2b1637eee (yerel/uzak eşit).
- Taban özgün Git blob 5b288e00f9ecff7c7b6c1a088eaebb107968ac06; yama sonucu 9efea3d2f1189121621647b80c786bdeec70ba39. Yerel birebir kaynak kopyasında git apply --check, git apply ve sonuç karşılaştırması başarılı.
- Sentetik 15/15: eksiksiz manifest üretimi/eşitlik; eksik zorunlu dosya; değişen kaynak; boş/eksik dizin; eski şema; null hash; eksik/fazla anahtar; yanlış sayaç; geçersiz hash; tekrar anahtar; bozuk JSON; simgesel bağlantı dosyası. Yeni 2 JSON, doğrulayıcı testleri, doğrulayıcının kendisi ve üç zorunlu fikstür açık listede. Şema v2; eski v1 tarihsel kalır. Eksik aynı girdi iki tarafta da bulunmasa bile geçmez.
- Yama henüz canlı araçta veya Batu dalında uygulanmadı; sentetik test gerçek birleşik aday kabulü değildir. Neon'un yeni yardımcı kaynakları, gerçek tüm bağımlılık listesi ve holdout yeni pin/seed sözleşmesi teslimden sonra eklenir; eski pin ve gizli taahhüt korunur. Bu kaynak teslimi tek entegratörün birleştirme işine yöneliktir, yeni bağımsız geliştirme görevi değildir.

## 7. Yeniden üretilebilirlik kaydı

- Etkin girdi yamasının 15 senaryolu test kaynağı: [test_b2_girdi_esitligi_rev04.py](rev04_destek/test_b2_girdi_esitligi_rev04.py); Git blob cc4a43bca7c457420e830920edc9ae230bcde2ff. Yerel test 15/15, GitHub blob eşit. İzole ağaçta yama uygulandıktan sonra `python3 docs/B_KOORDINASYON/rev04_destek/test_b2_girdi_esitligi_rev04.py tools/kabul/b2_girdi_esitligi.py` ile çalıştırılır. Gerçek ürün koşusu değildir.
- Merkezi KS1 ve R29 v2 JSON tanımlarında 17/17 yapı ve karar tutarlılığı kontrolü geçti: kapsam, sayım, mutlak bant, yoğunluk, rol sınırları, örneklem, seçici, H1/Köz/XP, fren değişmezleri ve tekrar yasağı. Bu kontrol gerçek çalışan KS1 doğrulayıcı veya savaş sonucu değildir. Yeni teknik teslim, tam bağımlılık taraması ve muhafızın dondurması beklenir.
- Köz/S1/H1 teknik uyarlamasını bu GPT üstlendi; önceki ayrı GPT yönlendirmesi kullanıcı tarafından düzeltildi. Eski S1 deneyine devam edilmez; §3 aynı görev içindeki REV04 uyarlamasıdır.

## 8. Güncel Batu devir taslağı ve Tur 12 — salt okunur denetim

- Kaynak: `team-b/batu-devam @ 30b462ad5be6f6cdcb03c07b0a1c8bb75cf1874a`. Önceki devir kesiti 1166818'den 3 commit ileride; 18 dosya değişmiş. Mevcut dal incelendi, yazılmadı. Yeni B6_ARA_DEVIR_SERHLI.md (blob 39151dda2936aaae847c433582824b9787d06761) tarihsel taslaktır; §3.2 sonuç yer tutucusu boş, §2/5 eski Opus/S1/1,15 ve 0-ihlal kuralına atıflar içerir. Bu atıflar yürürlükteki REV04 kararıyla değiştirilmiştir; özgün Batu belgesi/kanıtı değiştirilmez. Opus yeniden açılmaz, S1 yeni deney yok.
- `docs/B_KOORDINASYON/kanit_fable/b3/tur12_puan.json` (blob 1e98ee191e45ee57d8bed953d3e4b852c555e1d0): 108 farklı ekran kaydı, ortalama 88,1388888889, 98/108 ≥85, 10/108 <85, minimum 82, kaydedilen zorunlu ret 0. 48 kayıt Tur12, 60 kayıt Tur11'den devralınmış. Sonuç geliştirici puanlarının aritmetik yeniden özeti; bağımsız görsel puanlama yapılmadı. Önceki Tur11 77/108, 2 ret. Gelişme +21 ekran. B3 açık, 85 altı ekranlar: Klan_Obasi_HUD_Kragmir 84; Kristal_Nobeti_Elentha 82; Kristal_Nobeti_Kragmir 84; Premium_Elentha 83; Premium_Kragmir 84; Savas_Oncesi_VS_Elentha 84; Savas_Oncesi_VS_Kragmir 84; Tas_Yemini_Kragmir 84; Yetenekler_Agac_Elentha 82; Yetenekler_Agac_Kragmir 83.
- `tur12_olcum_ozet.md` (blob 1b7ce5c305c709b5088ed2e4456cc42e740c4551): 440 ölçüm, TR/EN 220'şer, iki halk ve 880×406/667×375, bildirilen ihlal 0, ölçüm hatası 0. Ölçüm kodunun <43,5 px ihlal tanımı raporda açık; bunu 44px bağlayıcı hedefin bütün görünümlerde bağımsız ispatı sayma. 412×915, 17 doğru durum, 21 tarihsel çekim, 115 ses/animasyon ve 32 kapanış taslakta açık. Tur12'de 108 kayıt olması diğer kapsamın kapandığı anlamına gelmez.
- B6-Ara devir belgesi §2/§7: B4 prova FAIL, B5 başlamamış, B6-Ara Yapıt üretilmemiş olarak kayıtlı. Sonraki yerel çalışmalar ve gerçek özel Yapıt bağlantısı GitHub'dan doğrulanamaz. Batu'nun grafik ve şerhli özel teslim görevi aynen sürer; yeni mekanik görevi verilmez. Güncel devirde REV04 üstünlüğü ve iki izole teknik destek sonucu esas alınır.

## 9. Birleşik teslim öncesi mevcut bağımlılıklar

Neon'a REV04 talimatı gönderildi (kullanıcı teyidi); Köz teknik uyarlaması bu GPT'nin sorumluluğundadır. Yeni görev yok. İki teslimin gerçek SHA/manifesti, kaynak ve test kapsamı doğrulanmadan final kabul iddiası yok. Neon R28/R29 seçici+KS1 ve Köz GPT K1/K2+ekonomi araçları farklı kaynak alanlarıdır; ortak KS1 tanımı integration üzerindeki onaylı blob olarak korunur. Birleşimde aynı kaynak/manifest/çağıran değişirse üç yönlü fark incelemesi; koordinatörün hazırladığı girdi yaması tek entegratör tarafından uygulanır. Holdout pinleri gerçek yeni koşucu ve yardımcı dosyaları, seed kayıtları ve muhafız kapsam kararı sonrası dondurulur; gizli seed kullanılmaz. Tek aday/tek koşu kuralı ile iki tam geliştirici doğrulaması sınırı korunur. Başarılı eski işler tekrar edilmez. Bu koordinasyon kaydı yeni test veya görev paketi değildir.

## 10. Köz/H1/ekonomi teknik teslimi — 08.12.2026

**Sahiplik düzeltmesi:** Kullanıcının son talimatı uyarınca Köz/S1/H1/ekonomi teknik görevini bu GPT bizzat yürütür; ayrı yeni GPT görevi açılmaz. Koordinasyon ve katkı alanlarında bağımsızlık ayrımı korunur. S1 yeni geliştirme durduruldu; oyun motoru, ödeme formülü, XP/H1 eğrileri değiştirilmedi.

- İzole kaynak teslimi: [team-b/gpt-koz-rev04 @ f318e7e1593d8f2fc0460932d98b6efbfc23beaa](https://github.com/fatihkurnzz/korant-online-v51-team-b/commit/f318e7e1593d8f2fc0460932d98b6efbfc23beaa), taban Batu 30b462a. Karşılaştırma: 6 dosya, 0 ürün kaynağı değişikliği. Batu, Neon, main ve eski kanıtlar korunur.
- KS1 onaylı blob 7496042ec6e736cbc0627ff36f734ad9f86caa75; b2_koz_ozet.py e5c651d141737437228c1f7f477f15ad69d26051; b2_h1_gates.py a4022a5b53cc2e21056815c72128ca2bdd227554; b2_rev04_olcut.py 648f45399e5f2ddc305ea19b5ed755c99feb1a1c; b2_rev04_koz_test.py 9d2ddfdf8801409ed3a6e7cb5d760e68485bb77c. Bu beş blob yerelde kullanılan kopyalarla eşleşti. Eski testin yalnız gear sıfır payda durumu beklentisi BLOCKED olarak güncellendi (blob 18e405ce691298be0b691fee3824167c81d15969).
- K1 seviyeye özel tam GA, K2 genel/alt grup ayrımı, eksik/bozuk policy ve grid, negatif/nonfinite/yan ödeme, sıfır payda, exact integer/fraction ve Python -O için korumalar. N8 grid ve H1/XP kuralları aynen. 28/28 hedefli sentetik test geçti (gerçek test edilen iki doğrulayıcı özgün Git blob'ları ile, çağrılan iki bağımlılık sembolünün kaynak kesitleriyle yerel test). Kaynak yaması 5/5 dosyada git apply --check, git apply ve bayt eşitliği. Tam özel repo checkout ve eski tüm test suite çalıştırılmadı; bütün çağıranlar taraması birleşimde açık. Gerçek yeni savaş 0. Resmî H1 N64/defter/PvE/PG/holdout PASS değil.
- Tek kullanıcı ZIP'i: KORANT_V51_GPT_KOZ_H1_EKONOMI_REV04_TESLIM.zip, 25.940 bayt, SHA256 82dfff54de4550433229798a78c28862408cdb34e30ace60472e81f4d1de0ede, manifest 12/12, CRC temiz. ZIP sohbet eki; GitHub'da ZIP bayt kopyası değil, yukarıdaki doğrulanmış kaynak teslimi var.
- Birleşimde yeni helper/test (`test/pve/b2_rev04_olcut.py`, `test/pve/b2_rev04_koz_test.py`) etkin girdi DOSYALAR listesine alınır; Neon'un gerçek yeni bağımlılıkları da gelince holdout pin/seed sözleşmesi dondurulur. Onaylı KS1 blobu iki koldan çakışmasız aynen alınır. `python3 test/pve/b2_rev04_koz_test.py` ve eski `b2_h1_dogrulayici_test.py` tam birleşik repo üzerinde çalıştırılır. Kalan defter 6 profil/12 rota ve resmî H1/K1/K2 kanıtları etkin girdi eşitliğiyle tamamlanır; gereksiz S1/XP/Köz kalibrasyonu yok. Batu'ya yeni mekanik görevi verilmedi. Sonuç teknik kaynak teslimidir, B2 nihai kabul değildir.

## 11. B4 performans hedefi — son kullanıcı kararı (08.12.2026)

Kullanıcı: “Sıcak açılışta 10 soğukta 30 saniye olcak hedef”. Kesin uygulama: sıcak açılış medyanı ≤10 sn, soğuk açılış medyanı ≤30 sn; her biri üç gerçek ölçüm, 667×375 CDP 4× CPU, 1,6 Mbps/750 kbps/150 ms mevcut profil. Bu karar eski ortak <10 sn ve ideal <6 sn hedeflerinin yerine geçer. Hedefe ulaşıldığında sırf daha iyi sayı için yeni optimizasyon turu açılmaz. Gerçek ilk oynanabilir an, işlev regresyonu ve görsel/mekanik kalite korunur. Tarihsel REV04_SON belgesi bayt eşitliğiyle korunur; §8.6 performans hedefi ve eski planlardaki çelişen hedefler bu son kullanıcı kararıyla aşılır. Batu'nun mevcut grafik ve özel erken teslim yetkisi değişmez; yeni performans görevi şimdi başlatılmaz. B4 resmî ölçümü birleşik uygun adayda yapılır. Önceki gzip provası 57,2/11,2 sn resmî PASS değildir. Başka kabul ölçütü değiştirilmedi.

## 12. Enerji — düzeltilmiş son kullanıcı kararı (08.12.2026)

Seviye atlandığında mevcut enerjiye 120 eklenir (ör. 80 → 200); 120'ye doldurma, 120'de kırpma veya bonus kaldırma değildir. Önceki yanlış yorum geçersizdir. Normal enerji yenilenmesi ve diğer enerji kaynakları değişmez. Batu birleşik ürün aşamasında bonusu, TR/EN HUD/rehber metinlerini ve etkilenmiş testleri uyumlaştırır; eski kayıtlar keyfî azaltılmaz. XP/ekonomi üzerindeki gerçek etkisi doğrulanır; XP eğrisi kendiliğinden yeniden kalibre edilmez. Bu kayıt uygulama veya test PASS değildir.

## 13. Kullanıcının onayladığı kalan ürün kararları ve tek kapanış listesi (08.12.2026)

Kullanıcı önceki önerilerin tümünü onayladı; müzik lisanslarının zaten tamamlandığını bildirdi. Bu ek karar §11–12 ile birlikte önceki çelişen bekleyen kararları aşar. Müzik lisansı için yeni araştırma/üretim görevi açılmaz; mevcut lisans kayıtları korunur. Bu kullanıcı beyanı her ses dosyasının lisans kanıtının bu oturumda bağımsız denetlendiği anlamına gelmez. Limit nedeniyle kayıp riski ayrı geliştirme görevi değildir. Normal teslim/kanıt bütünlüğü korunur.

| Kimlik | Karar ve kapanış kanıtı | Sorumluluk |
|---|---|---|
| E-ENERJI | Seviye atlama bonusu +120 olarak mevcut enerjiye eklenir (§12); diğer enerji kaynakları, kayıtlar ve XP hedefleri korunur; TR/EN UI/rehber ve etkilenmiş ekonomi/replay testleri. | Batu, birleşik ürün aşaması; GPT ekonomi etkisi teknik destek |
| O-12 | Zafer/yenilgi ezgisi yalnız sunucu/otoriter savaş sonucu doğrulandıktan sonra bir kez çalar. Bandın erken gösterilmesi erken ezgi zorunluluğu değildir; mevcut doğru davranış korunur, çift çalma ve çıkış temizliği hedefli doğrulanır. | Batu |
| P7A-AL | Çevrimiçi sandık hazır/AL durumu gerçek otoriter ödül hakkına uyar; erken AL yok, çift ödeme yok; yeniden giriş ve zaman sınırı kontrolü. | Batu |
| P7A-LOCAL | Yerel çıkışta gereksiz ağ isteği ve 501 kaldırılır; gerçek uzak çıkış/kayıt işlevi korunur. | Batu |
| KADER | KIR metni ve seçim görünürlüğü gerçek durumla düzeltilir; yeni hak/ödül veya mekanik yok. | Batu |
| K-1/U-1 | Ustalık mevcut ekranı doğru durum ve mobil teknik şartlarla doğrula; yeni ustalık mekaniği yok. | Batu |
| K-12 | Çevrimiçi oyuncu listesi kapsam dışı; gerçek sohbet korunur, simüle karakterler gerçek oyuncu gibi gösterilmez; TR/EN canlı kontrol. | Batu |
| EN | Özel isimlerin tutarlılığı, gerçek çeviri kusurları; bayat anahtar raporu tek başına yeni kabul kapısı değildir. | Batu |
| B3-108 | Her ekran ≥85 ve zorunlu ret 0; geçerli başarılı ekranlar tekrar tasarlanmaz, yalnız etkilenen kanıt yenilenir. 108 takip satırı puan/kanıtla bağlanır. 412×915 hedefli kontrol, 17 doğru durum, 21 tarihsel çekim eşleşmesi ve varlık izlenebilirliği; mevcut uygun kanıt devralınır. | Batu, bağımsız kabul ayrı |
| AV-115/KAP-32 | 115 A/V ve 32 kapanış kaydını mevcut kanıtla eşleştir; yalnız eksik gerçek işlevi ve doğrulamayı tamamla. Hepsi kusur sayılmaz; açılış müziği korunur. | Batu, P8 katkısız denetçi |
| B2 | Opus mevcut sınırlı R28/R29 REV04 teknik çalışmasını tamamlar; Neon V4 + GPT araç teslimi korunur. GPT Köz/H1/ekonomi teknik sorumlusu. S1 geliştirmesi kapalı; H1/XP/Köz formülü yeniden kalibre edilmez. Tek entegratör Batu; birleşik etkin girdilerde doğrulama, eksik 6 profil/12 rota, PvE, NI-3, replay ve PG kanıtı. | Opus/GPT teknik destek, Batu entegrasyon |
| P7-A/B4 | Gerçek Örs işlemi ve ödül, kayıt, çıkış, iki halk kısa prova; B4 üçer ayrı medyan soğuk ≤30 sn/sıcak ≤10 sn, mevcut ağır profil, gerçek ilk oynanabilir an. PASS sonrası gereksiz optimizasyon yok. | Batu |
| B5 | Gerçek PG RC0 sıfır atlama, 1024 eski replay, iki halk uçtan uca ve 7/7 sandbox, temiz paket/import fail-closed, tazelik, ≤511 yayın dosyası, her ZIP ≤30.000.000 bayt. N1 sabit süre kalıntıları yalnız gerçek ilerleme/durgunluk gereksinimiyle giderilir. Özel Yapıt fiilen erişilebilir olmalı. | Batu |
| B6/P8–P10 | Mevcut erken şerhli teslim ayrı; birleşik temiz SHA, dört bağımsız denetim katkı çatışması olmadan bölüştürülür, aynı işi kör tekrar yok. P9 gerçek kusur, P9-R hedefli tekrar, P9-D muhafız holdout, P10 final. Zorunlu kapı, güvenlik, kayıt/eşya kaybı, istismar, ilerleme, yayın/harcama sınırları gevşetilmez. | Batu + mevcut bağımsız denetçiler/muhafız |

Kaynak durum: Batu 0dd79b1, Tur14 102/108 ≥85; 4 zorunlu ret (bunların 1'i ≥85); Tur15 düzeltme kaynakları var, yeni kabul henüz teyit edilmedi. Takip CSV'lerinde 115/115, 32/32, 108/108 açık; tamamlanmamış kanıt kaydı, tüm satırların fiilen kusurlu olduğu iddiası değil. Opus f7f25ea mevcut araç çalışması, final PASS değil. §13 karar kaydıdır; ürün kodu/teknik kabul değildir. Batu mevcut grafikleri ve erken teslimi bitirir, sonraki birleşik çalışmada yetki sırasına göre bu tek listeyi kullanır; şimdi yeni paralel görev/pilot/ara onay açılmaz.

## 14. İki eski yedek müzik — kullanıcı kararı (08.12.2026)

Kullanıcı, yeni V51 müzikleriyle ikame edilmiş eski arka-plan ve boss müziklerinin kaldırılmasını onayladı. Batu birleşik ürün aşamasında yalnız `audio/arka-plan.{ogg,mp3}` ve `audio/boss.{ogg,mp3}` yayın kopyalarını, bütün çağıranları ve yedek davranışını doğruladıktan sonra kaldırır. Mevcut V51 başkent/halk ve boss parçalarıyla yedeklemeyi sağlar; dosya kapalı/biçim hatası/normal akışta kırık URL, sessizleşme veya 404 bırakmaz; gerekirse mevcut sentez yedeğini korur. Tarihsel arşivler ve eski kanıtlar silinmez; paket tazeliği, ses eşleme ve hedefli testler güncellenir. Yeni müzik üretimi yok. Kullanıcı ayrıca özgün açılış ile Under the Crimson Eye parçalarının Gemini tarafından üretildiğini bildirdi; bu köken beyanıdır, belirli Lyria sürümü/üretim oturumu veya münhasır telif kanıtı değildir. Google'ın müzik üretim açıklaması https://support.google.com/gemini/answer/16901237 ve hizmet koşulları https://policies.google.com/terms referans; üretim tarihi/özellik ve geçerli bölgesel koşullar ile üçüncü taraf girdi hakları ayrı teyit edilir. Bu işlem yalnız iki eski yedeği kapsar; NPC veya diğer müzikler silinmez. Ürün dalına koordinatör yazmaz; silme uygulanmış sayılmaz. Mevcut §13 müzik araştırması önceliği ve diğer yetki sırası korunur.
